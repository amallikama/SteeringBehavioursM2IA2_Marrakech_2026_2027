# Spécification 1

## Tâche 1 · Vaisseaux et debug

L’accordéon **Réglages** se trouve en haut du canvas. Son fond est semi-transparent. Les valeurs s’affichent à côté des libellés.

| Paramètre | Min. | Max. | Pas | Défaut |
| --- | ---: | ---: | ---: | ---: |
| Vaisseaux | 1 | 200 | 1 | 1 |
| Vitesse maximale (px/image) | 0 | 20 | 0,01 | 4 |
| Accélération maximale (px/image²) | 0 | 10 | 0,01 | 0,15 |

Les réglages de vitesse et d’accélération s’appliquent à l’ensemble de la flotte. La case **Debug** et la touche **D** contrôlent le même état. Les vecteurs de vitesse sont rouges et s’affichent uniquement lorsque le debug est actif.

## Tâche 2 · Dégradé radial

Un halo arc-en-ciel suit le pointeur dans le canvas. Les teintes évoluent dans le temps. L’accordéon permet de régler le rayon (20 à 400 px), l’intensité (0 à 100 %) et la vitesse des couleurs (0 à 180 degrés/s).

## Tâche 3 · Cible mobile et fuite

Les vaisseaux et la cible réapparaissent au bord opposé du canvas via `edges()` dès leur sortie complète, comme dans le cours.

La classe `Target`, dans `projet/target.js`, hérite de `Vehicle`. Elle dessine un cercle de rayon `r`, choisit une direction aléatoire et avance à vitesse constante. Les vaisseaux la suivent avec `seek`. Lorsqu’un centre de vaisseau est à une distance strictement inférieure à `target.r`, la cible se repositionne aléatoirement dans le canvas. Sa vitesse est conservée.

La case **Fuir la cible** sélectionne `flee` lorsqu’elle est cochée et `seek` lorsqu’elle est décochée. Le menu et la case restent synchronisés. `flee` inverse la vitesse désirée avant de soustraire la vitesse actuelle et de limiter la force à `maxForce`. Un commentaire explique la différence avec l’inversion de la force de `seek`.

## Règle de suivi

Mettre à jour [HANDOFF.md](HANDOFF.md) après chaque opération sur le projet.
