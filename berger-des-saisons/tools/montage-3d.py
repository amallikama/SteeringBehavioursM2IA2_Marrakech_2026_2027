#!/usr/bin/env python3
"""Captures 3D de chaque saison à côté de l'image de référence de la vallée (assets/reference/vallee/).
Les montages vont dans verification/archives/ (dossier non publié) ; ils servent à comparer à l'œil."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'verification/archives/3d-comparaisons'
OUT.mkdir(parents=True, exist_ok=True)
for key, name in [('spring', 'printemps'), ('summer', 'ete'), ('autumn', 'automne'), ('winter', 'hiver')]:
    shot = ROOT / f'verification/3d-{key}-vallee.png'
    ref = ROOT / f'assets/reference/vallee/{name}.png'
    if not shot.exists():
        print('capture absente :', shot.name); continue
    a, b = Image.open(shot).convert('RGB'), Image.open(ref).convert('RGB')
    h = 700
    a = a.resize((round(a.width * h / a.height), h)); b = b.resize((round(b.width * h / b.height), h))
    m = Image.new('RGB', (a.width + b.width + 20, h), (31, 51, 36))
    m.paste(a, (0, 0)); m.paste(b, (a.width + 20, 0))
    m.save(OUT / f'{name}-3d-et-reference.jpg', quality=88)
    print('montage :', OUT / f'{name}-3d-et-reference.jpg')
