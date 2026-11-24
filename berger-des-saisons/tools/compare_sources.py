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
args = parser.parse_args()
project = Path(__file__).resolve().parents[1]
records = json.loads((project / 'verification/sources.json').read_text())


def extract(text, name, kind):
    # Les méthodes du cours se terminent par une accolade indentée de deux espaces.
    pattern = (r'^  ' + re.escape(name) + r'\([^\n]*\) \{.*?^  \}' if kind == 'method'
               else r'^function ' + re.escape(name) + r'\(.*?^\}')
    match = re.search(pattern, text, re.M | re.S)
    if not match:
        raise ValueError(f'Élément introuvable : {name}')
    return match.group() + '\n'


report = ['# Comparaison avec prof-buffa\n',
          'Rapport reproductible : `python3 berger-des-saisons/tools/compare_sources.py --check`.\n',
          'Les commentaires de provenance placés au-dessus des méthodes sont exclus de la comparaison. '
          'Tous les autres écarts, y compris les commentaires MODIF, sont affichés.\n']
identical = changed = 0
for record in records:
    source = (args.source / record['source']).read_text()
    target = (project / record.get('gameFile', 'vehicle.js')).read_text()
    if record['kind'] == 'file':
        original = source
        # Seules les deux lignes de provenance ajoutées avant la classe sont exclues.
        copied = target.split('\n', 2)[2]
        label = record['gameFile']
    else:
        original = extract(source, record['original'], record['kind'])
        copied = extract(target, record['game'], record['kind'])
        label = record['game'] + (' (fonction)' if record['kind'] == 'function' else '')
    diff = ''.join(difflib.unified_diff(original.splitlines(True), copied.splitlines(True),
                                      fromfile='prof-buffa/' + record['source'],
                                      tofile='berger-des-saisons/' + record.get('gameFile', 'vehicle.js')))
    report.append(f'## {label}\n\nSource : `{record["source"]}`. SHA-256 de l’extrait : '
                  f'`{hashlib.sha256(original.encode()).hexdigest()}`.\n')
    if diff:
        changed += 1
        report.append('```diff\n' + diff + '```\n')
    else:
        identical += 1
        report.append('**Identique — diff vide.**\n')
report.insert(3, f'Bilan : **{identical} éléments identiques**, **{changed} éléments adaptés**.\n')
content = '\n'.join(report)
output = project / 'verification/diffs-professeur.md'
if args.check:
    if not output.exists() or output.read_text() != content:
        raise SystemExit('ÉCHEC : sources ou copies différentes du rapport enregistré.')
    print(f'OK : {identical} identiques, {changed} adaptations conformes au rapport enregistré.')
else:
    output.write_text(content)
    print(f'Rapport écrit : {identical} identiques, {changed} adaptés.')
