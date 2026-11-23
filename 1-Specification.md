# Spécification 1

## Tâche 1 · Vaisseaux et debug

L’accordéon **Réglages** se trouve en haut du canvas. Son fond est semi-transparent. Les valeurs s’affichent à côté des libellés.

| Paramètre | Min. | Max. | Pas | Défaut |
| --- | ---: | ---: | ---: | ---: |
| Vaisseaux | 1 | 200 | 1 | 1 |
| Vitesse maximale (px/image) | 0 | 20 | 0,01 | 4 |
| Accélération maximale (px/image²) | 0 | 10 | 0,01 | 0,15 |

Les réglages de vitesse et d’accélération s’appliquent à l’ensemble de la flotte. La case **Debug** et la touche **D** contrôlent le même état. Les vecteurs de vitesse sont rouges et s’affichent uniquement lorsque le debug est actif.

### Réglages supplémentaires

| Paramètre | Min. | Max. | Pas | Défaut |
| --- | ---: | ---: | ---: | ---: |
| Taille des vaisseaux, rayon `r` (px) | 6 | 40 | 1 | 12 |
| Poids du comportement actif | 0 | 3 | 0,05 | 1 |
| Rayon de freinage Arrive (px) | 0 | 400 | 1 | 100 |
| Anticipation Pursue/Evade (images) | 0 | 120 | 1 | 20 |
| Rayon du cercle Wander (px) | 0 | 200 | 1 | 50 |
| Distance du cercle Wander (px) | 0 | 300 | 1 | 100 |
| Variation angulaire Wander (rad/image) | 0 | 1 | 0,01 | 0,25 |

Les paramètres s’appliquent à toute la flotte, y compris aux vaisseaux ajoutés ensuite, et sont conservés pendant les changements de mode. Le poids multiplie la force retournée par le comportement. À zéro, le vaisseau conserve son élan. Un rayon de freinage nul désactive le ralentissement à distance. Une anticipation nulle vise la position actuelle de la cible. Une variation Wander nulle conserve l’angle sur le cercle.

## Tâche 2 · Dégradé radial

Un halo arc-en-ciel suit le pointeur dans le canvas. Les teintes évoluent dans le temps. L’accordéon permet de régler le rayon (20 à 400 px), l’intensité (0 à 100 %) et la vitesse des couleurs (0 à 180 degrés/s).

## Tâche 3

À venir.

## Règle de suivi

Mettre à jour [HANDOFF.md](HANDOFF.md) après chaque opération sur le projet.
