#!/usr/bin/env python3
"""Compare les copies aux sources en lecture seule ; --check vérifie le rapport enregistré."""
from pathlib import Path
import argparse
import difflib
import hashlib
import json
import re

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--source', type=Path, default=Path(__file__).resolve().parents[3] / 'prof-buffa')
parser.add_argument('--check', action='store_true')
parser.add_argument('--audit', action='store_true', help='Refuser tout ajout/remplacement sans annotation MODIF.')
parser.add_argument('--print-diffs', action='store_true', help='Afficher les diffs réels, sans filtrer leurs lignes.')
args = parser.parse_args()
project = Path(__file__).resolve().parents[1]
records = json.loads((project / 'verification/sources.json').read_text())


def extract(text, name, kind, lines=False):
    # Les méthodes du cours se terminent par une accolade indentée de deux espaces.
    pattern = (r'^  ' + re.escape(name) + r'\([^\n]*\) \{.*?^  \}' if kind == 'method'
               else r'^function ' + re.escape(name) + r'\(.*?^\}')
    match = re.search(pattern, text, re.M | re.S)
    if not match:
        raise ValueError(f'Élément introuvable : {name}')
    if lines:
        # Lignes de l’extrait dans le fichier source (numérotées à partir de 1), citées dans le rapport.
        first = text.count('\n', 0, match.start()) + 1
        return match.group() + '\n', first, first + match.group().count('\n')
    return match.group() + '\n'


report = ['# Comparaison avec prof-buffa\n',
          'Rapport reproductible : `python3 berger-des-saisons/tools/compare_sources.py --check`.\n',
          'Les commentaires de provenance placés au-dessus des méthodes sont exclus de la comparaison. '
          'Tous les autres écarts, y compris les commentaires MODIF, sont affichés.\n']
identical = changed = 0
audit_errors = []
for record in records:
    source = (args.source / record['source']).read_text()
    target = (project / record.get('gameFile', 'vehicle.js')).read_text()
    if record['kind'] == 'file':
        original = source
        # Seules les deux lignes de provenance ajoutées avant la classe sont exclues.
        copied = target.split('\n', 2)[2]
        label = record['gameFile']
    else:
        original, first, last = extract(source, record['original'], record['kind'], lines=True)
        record['lines'] = f'lignes {first} à {last}'
        copied = extract(target, record['game'], record['kind'])
        label = record['game'] + (' (fonction)' if record['kind'] == 'function' else '')
        # Méthodes copiées hors de vehicle.js : le fichier distingue par exemple deux « constructor ».
        if record.get('gameFile', 'vehicle.js') != 'vehicle.js':
            label += f" — {record['gameFile']}"
    diff = ''.join(difflib.unified_diff(original.splitlines(True), copied.splitlines(True),
                                      fromfile='prof-buffa/' + record['source'],
                                      tofile='berger-des-saisons/' + record.get('gameFile', 'vehicle.js')))
    # Une suppression pure est refusée : un remplacement doit montrer sa contrepartie MODIF.
    # Les lignes retirées restent visibles dans le diff ; elles ne sont jamais masquées.
    if args.audit and record['kind'] != 'file':
        for tag, a, b, c, d in difflib.SequenceMatcher(None, original.splitlines(), copied.splitlines(), autojunk=False).get_opcodes():
            if tag == 'delete':
                audit_errors.append(f'{label} : suppression sans contrepartie MODIF ({a + 1}..{b})')
            elif tag in ('insert', 'replace'):
                for offset, line in enumerate(copied.splitlines()[c:d], c + 1):
                    if '// MODIF :' not in line:
                        audit_errors.append(f'{label}:{offset} : différence sans MODIF : {line}')
    if args.print_diffs:
        print(f'=== {label} ===')
        print(diff if diff else 'IDENTIQUE (diff vide)')
    where = f', {record["lines"]}' if 'lines' in record else ''
    report.append(f'## {label}\n\nSource : `{record["source"]}`{where}. SHA-256 de l’extrait : '
                  f'`{hashlib.sha256(original.encode()).hexdigest()}`.\n')
    if diff:
        changed += 1
        report.append('```diff\n' + diff + '```\n')
    else:
        identical += 1
        report.append('**Identique — diff vide.**\n')
report.insert(3, f'Bilan : **{identical} éléments identiques**, **{changed} éléments adaptés**.\n')
# Les sous-classes (entities/) ne sont pas des copies, mais leurs écarts au cours
# doivent aussi être tracés : on liste chaque ligne marquée MODIF, avec son numéro.
entity_lines = []
for path in sorted((project / 'entities').glob('*.js')) + sorted((project / 'world').glob('*.js')):
    for number, line in enumerate(path.read_text().splitlines(), 1):
        if '// MODIF' in line:
            entity_lines.append(f'- `{path.parent.name}/{path.name}:{number}` — `{line.strip()}`')
report.append('## Écarts au cours hors des méthodes copiées\n\n'
              'Lignes `// MODIF` de `entities/` et `world/` (calculs absents du code du professeur, '
              'dont la contrainte de collision de la clôture).\n\n'
              + ('\n'.join(entity_lines) if entity_lines else 'Aucune.') + '\n')
if audit_errors:
    raise SystemExit('ÉCHEC de la traçabilité :\n' + '\n'.join(audit_errors))
if args.audit:
    print('AUDIT OK : chaque ligne ajoutée/remplacée est marquée // MODIF ; aucune suppression isolée.')
content = '\n'.join(report)
output = project / 'verification/diffs-professeur.md'
if args.check:
    if not output.exists() or output.read_text() != content:
        raise SystemExit('ÉCHEC : sources ou copies différentes du rapport enregistré.')
    print(f'OK : {identical} identiques, {changed} adaptations conformes au rapport enregistré.')
else:
    output.write_text(content)
    print(f'Rapport écrit : {identical} identiques, {changed} adaptés.')
