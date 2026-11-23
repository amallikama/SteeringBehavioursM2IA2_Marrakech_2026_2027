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

## Nouvelles tâches · Cibles multiples

### Population de cibles

Chaque cible est une instance de `Target`, sous-classe de `Vehicle`. Son rayon est tiré entre 10 et 100 px et sa couleur dans des teintes claires. Une direction aléatoire est multipliée par une vitesse signée entre −7 et +7 px/image. La norme initiale est donc comprise entre 0 et 7. Les cibles rebondissent en tenant compte de leur rayon.

Le curseur permet une population de 0 à 20 cibles, avec 5 au démarrage. Le nombre affiché en haut à droite et le curseur suivent la population vivante. Augmenter le curseur ajoute des cibles avec une nouvelle vie et une endurance pleine.

### Détection et contacts

Les vaisseaux cherchent la cible dont le centre est le plus proche à l’intérieur de leur rayon de détection. Ils utilisent `seek` sur cette cible. Hors détection, ils utilisent le comportement choisi dans le menu avec le repère en croix, piloté par la souris ou mobile selon le mode. Le debug affiche les cercles de perception.

Une distance centre à centre strictement inférieure à 5 px entraîne un impact. Chaque cible subit au plus un impact par image, même si plusieurs vaisseaux la touchent ensemble. L’impact retire un point de vie. Une cible survivante est replacée aléatoirement dans le canvas et conserve ses points de vie et son endurance restants.

### Fuite

Une cible détecte le vaisseau le plus proche et utilise `flee`. Elle augmente temporairement `maxSpeed` et `maxForce`, puis continue à fuir jusqu’à la distance de sécurité ou l’épuisement de son endurance. La distance est réévaluée par rapport au vaisseau actuellement le plus proche. Les limites de croisière sont rétablies à la fin de la fuite. En debug, la distance de sécurité apparaît en pointillés pendant la fuite.

| Paramètre | Min. | Max. | Pas | Défaut |
| --- | ---: | ---: | ---: | ---: |
| Cibles vivantes | 0 | 20 | 1 | 5 |
| Détection des vaisseaux (px) | 20 | 200 | 1 | 150 |
| Détection des cibles (px) | 20 | 200 | 1 | 100 |
| Distance de sécurité (px) | 200 | 600 | 10 | 300 |
| Vitesse maximale de fuite (px/image) | 8 | 20 | 0,1 | 12 |
| Accélération maximale de fuite (px/image²) | 0,2 | 3 | 0,01 | 0,8 |

Ces réglages s’appliquent aussi aux agents ajoutés ensuite. La vitesse maximale de croisière correspond à la norme initiale et l’accélération maximale de croisière vaut 0,15.

### Endurance et points de vie

La barre d’endurance se vide sur 2 secondes de fuite. La recharge représente une barre complète par seconde, soit 1 seconde après épuisement et une durée proportionnelle pour une recharge partielle. La cible doit avoir retrouvé toute son endurance pour fuir à nouveau. Le temps est mesuré avec `deltaTime` en secondes. La barre est verte pendant la disponibilité ou la fuite et orange pendant la récupération.

Les points de vie initiaux sont des entiers aléatoires de 5 à 10, affichés en caractères sombres au centre du cercle clair. À zéro, la cible est retirée de la scène et le compteur diminue. Le changement de mode conserve l’état des cibles.

## Règle de suivi

Mettre à jour [HANDOFF.md](HANDOFF.md) après chaque opération sur le projet.
