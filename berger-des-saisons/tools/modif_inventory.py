#!/usr/bin/env python3
"""Régénère la section « Inventaire exact des lignes MODIF » d'ARCHITECTURE.md.

Chaque ligne du jeu qui porte `// MODIF` est listée avec son fichier et son numéro de ligne.
--check : échoue si la section enregistrée n'est plus à jour (lignes déplacées, ajoutées ou retirées).
"""
import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HEADING = '## Inventaire exact des lignes MODIF'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true')
args = parser.parse_args()

files = sorted(ROOT.glob('*.js')) + sorted((ROOT / 'entities').glob('*.js')) + sorted((ROOT / 'world').glob('*.js'))
lines = []
for path in files:
    for number, line in enumerate(path.read_text().splitlines(), 1):
        if '// MODIF' in line:
            lines.append(f'- `{path.relative_to(ROOT)}:{number}` — `{line.strip()}`')
section = (f'{HEADING}\n\nGénéré par `tools/modif_inventory.py` : {len(lines)} lignes.\n\n'
           + '\n'.join(lines) + '\n')

doc = ROOT / 'ARCHITECTURE.md'
text = doc.read_text()
start = text.index(HEADING)
end = text.find('\n## ', start + len(HEADING))
new = text[:start] + section + (text[end:] if end >= 0 else '')
if args.check:
    if new != text:
        raise SystemExit('ÉCHEC : inventaire MODIF d’ARCHITECTURE.md à régénérer (tools/modif_inventory.py).')
    print(f'OK : inventaire MODIF à jour ({len(lines)} lignes).')
else:
    doc.write_text(new)
    print(f'Inventaire écrit : {len(lines)} lignes MODIF.')
