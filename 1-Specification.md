# Spécification 1

État des tâches : `[DONE]` validée, `[CURRENT]` livrée et en attente de validation par le propriétaire, `[TODO]` à faire.

## Tâche 1 · Vaisseaux et debug [DONE]

L’accordéon **Réglages** se trouve en haut du canvas. Son fond est semi-transparent. Les valeurs s’affichent à côté des libellés.

| Paramètre | Min. | Max. | Pas | Défaut |
| --- | ---: | ---: | ---: | ---: |
| Vaisseaux | 1 | 200 | 1 | 1 |
| Vitesse maximale (px/image) | 0 | 20 | 0,01 | 4 |
| Accélération maximale (px/image²) | 0 | 10 | 0,01 | 0,15 |

Les réglages de vitesse et d’accélération s’appliquent à l’ensemble de la flotte. La case **Debug** et la touche **D** contrôlent le même état. Les vecteurs de vitesse sont rouges et s’affichent uniquement lorsque le debug est actif.

### Réglages supplémentaires

Le menu des six modes et le poids unique du comportement actif ont été retirés avec les cibles multiples. Les comportements des vaisseaux dépendent désormais du scénario (tâche 6). Les réglages Wander des vaisseaux ont été retirés à la tâche 6, puisque la marche aléatoire les remplace.

| Paramètre | Min. | Max. | Pas | Défaut |
| --- | ---: | ---: | ---: | ---: |
| Taille des vaisseaux, rayon `r` (px) | 6 | 40 | 1 | 12 |
| Anticipation Pursue `n` (images) | 0 | 120 | 1 | 20 |

Les paramètres s’appliquent à toute la flotte, y compris aux vaisseaux ajoutés ensuite. Les poids des comportements sont décrits avec les cibles multiples. Un poids nul retire le comportement de la somme. Une anticipation nulle vise la position actuelle de la cible.

## Tâche 2 · Dégradé radial [DONE]

Un halo arc-en-ciel suit le pointeur dans le canvas. Les teintes évoluent dans le temps. L’accordéon permet de régler le rayon (20 à 400 px), l’intensité (0 à 100 %) et la vitesse des couleurs (0 à 180 degrés/s).

## Tâche 3 · Cible mobile et bascule seek/flee · annulée

Annulée à la demande du propriétaire (commit `e294d52`). Elle ne porte donc pas de marqueur.

## Tâche 4 · Cibles multiples [DONE]

Tous les paramètres par défaut sont regroupés dans l’objet `CONFIG` de `projet/config.js`. Les curseurs y lisent leur valeur initiale et y écrivent leurs changements.

### Population de cibles

Chaque cible est une instance de `Target`, sous-classe de `Vehicle` définie dans `target.js`. Son rayon est tiré entre 10 et 100 px et sa couleur dans des teintes claires. Une direction aléatoire est multipliée par une vitesse signée entre −7 et +7 px/image. La norme initiale, comprise entre 0 et 7, devient sa vitesse maximale de croisière. Les cibles rebondissent en tenant compte de leur rayon.

Le curseur permet une population de 0 à 20 cibles, avec 5 au démarrage. Le nombre de cibles vivantes et le nombre de cibles tuées sont affichés en haut à droite. Le curseur suit la population vivante. Augmenter le curseur ajoute des cibles avec une nouvelle vie et une endurance pleine.

### Comportements et somme pondérée

Toutes les forces sont combinées par la somme pondérée `Σ(poidsᵢ × forceᵢ)`, chaque poids étant réglable par curseur.

- **Vaisseaux.** Dans les scénarios 2 et 3, ils cherchent la cible dont le centre est le plus proche dans leur rayon de détection et utilisent `pursue`, qui vise `posCible + velCible × n`, avec `n` réglable. Sans cible détectée, ils se déplacent aléatoirement (tâche 6). La `separation` entre vaisseaux s’ajoute toujours.
- **Cibles.** Elles utilisent `evade` sur le vaisseau le plus proche pendant la fuite, seulement dans le scénario 3, et `wander` le reste du temps. `evade` applique `flee` à la position prédite du vaisseau, en inversant la vitesse désirée et non la force.

Le debug affiche les vitesses, les forces, les cercles de détection et de séparation, les points prédits et les cercles Wander.

### Contacts et invulnérabilité

Un contact a lieu lorsque la distance entre le centre d’un vaisseau et celui d’une cible est strictement inférieure au rayon de la cible. Chaque cible subit au plus un impact par image, même si plusieurs vaisseaux la touchent ensemble. L’impact retire un point de vie. Une cible survivante réapparaît aléatoirement dans le canvas, conserve ses points de vie et son endurance, puis reste invulnérable 0,5 s en clignotant.

### Fuite

Une cible détecte le vaisseau le plus proche et utilise `evade`. Elle augmente temporairement `maxSpeed` et `maxForce`, puis continue à fuir jusqu’à la distance de sécurité ou l’épuisement de son endurance. La distance est réévaluée par rapport au vaisseau actuellement le plus proche. Les limites de croisière sont rétablies à la fin de la fuite. En debug, la distance de sécurité apparaît en pointillés pendant la fuite.

| Paramètre | Min. | Max. | Pas | Défaut |
| --- | ---: | ---: | ---: | ---: |
| Cibles vivantes | 0 | 20 | 1 | 5 |
| Détection des vaisseaux (px) | 20 | 200 | 1 | 150 |
| Rayon de séparation des vaisseaux (px) | 0 | 150 | 1 | 40 |
| Poids Pursue, Separation des vaisseaux | 0 | 3 | 0,05 | 1, 1,5 |
| Prédiction Pursue `n` (images) | 0 | 120 | 1 | 20 |
| Détection des cibles (px) | 20 | 200 | 1 | 100 |
| Distance de sécurité (px) | 200 | 600 | 10 | 300 |
| Vitesse maximale de fuite (px/image) | 8 | 20 | 0,1 | 12 |
| Accélération maximale de fuite (px/image²) | 0,2 | 3 | 0,01 | 0,8 |
| Prédiction Evade `n` (images) | 0 | 60 | 1 | 10 |
| Poids Evade, Wander des cibles | 0 | 3 | 0,05 | 1, 1 |

Ces réglages s’appliquent aussi aux agents ajoutés ensuite. L’accélération maximale de croisière des cibles vaut 0,15.

### Automate d’endurance et points de vie

L’endurance est gérée par un automate à quatre états. La couleur de la barre dépend de l’état.

| État | Barre | Rôle | Transition |
| --- | --- | --- | --- |
| `NORMAL` | verte | Endurance pleine, `wander`. | Un vaisseau dans le rayon de détection mène à `FUITE`. |
| `FUITE` | bleue | `evade`, la barre se vide en 2 s. | Barre vide : `EPUISEE`. Distance de sécurité atteinte : `RECUPERATION`. |
| `EPUISEE` | rouge | Recharge après épuisement complet, en 1 s. | Barre pleine : `NORMAL`. |
| `RECUPERATION` | orange | Recharge partielle après une fuite réussie, au rythme d’une barre par seconde. | Barre pleine : `NORMAL`. |

La cible ne peut pas fuir dans les deux états de recharge. Tous les temps (endurance, invulnérabilité, particules) sont mesurés avec `deltaTime` en secondes, et non en nombre d’images.

Les points de vie initiaux sont des entiers aléatoires de 5 à 10, affichés en caractères sombres au centre du cercle clair. À zéro, la cible explose en particules, est retirée de la scène et le compteur de cibles tuées augmente.

### Bonus

- Chaque particule de l’explosion est un `Vehicle` (`Particle` dans `particle.js`) qui ralentit par frottement et s’efface en 0,5 à 0,9 s.
- Le compteur de cibles tuées s’affiche à côté du compteur de cibles vivantes.
- La touche **R** relance la partie : compteur à zéro, flotte replacée et population demandée recréée.

## Tâche 5 · Musique et effets sonores [CURRENT]

p5.sound 1.0.1 est chargée en local depuis `projet/libraries/p5.sound.min.js`, après p5.js. Il s’agit de la version embarquée par les exemples du cours. Les sons sont chargés dans `preload()` par `SoundManager` (`soundmanager.js`) et leurs réglages sont regroupés dans `CONFIG.sound`.

### Activation et musique

Les navigateurs bloquent la lecture audio sans interaction. Le bouton « Cliquez pour activer le son » reste affiché sur le canvas jusqu’au premier clic ou à la première touche, n’importe où dans la page. `userStartAudio()` réveille alors le contexte audio et la musique de fond démarre en boucle.

### Effets sonores

| Événement | Fichier |
| --- | --- |
| Touche d’une cible survivante | `hit.wav` |
| Mort d’une cible | `death.wav` |
| Début de fuite d’une cible (passage en `FUITE`) | `flee.wav` |

Chaque effet est lu à une vitesse tirée entre 0,9 et 1,1. Chaque effet dispose de 3 copies chargées et au plus 6 effets jouent simultanément. Un effet demandé sans copie libre ou au-delà du plafond est ignoré.

### Réglages

| Paramètre | Min. | Max. | Pas | Défaut |
| --- | ---: | ---: | ---: | ---: |
| Volume de la musique (%) | 0 | 100 | 1 | 40 |
| Volume des effets (%) | 0 | 100 | 1 | 70 |

La case **Couper le son** et la touche **M** contrôlent le même état de sourdine, qui coupe la musique et les effets.

### Fichiers

Les fichiers de `projet/assets/sounds/` sont créés par `projet/tools/generate_sounds.py`, sans échantillon externe, et placés sous licence CC0. Les crédits figurent dans le README.

## Tâche 6 · Scénarios [CURRENT]

Un menu déroulant **Scénario**, placé au-dessus du canvas, choisit le comportement de la scène. Une phrase sous le menu décrit le scénario actif. Le changement de scénario conserve l’état des cibles, la touche **R** relance la partie et le scénario 1 est actif au démarrage.

| Scénario | Vaisseaux | Cibles |
| --- | --- | --- |
| 1 · Les vaisseaux suivent la souris | `arrive` vers le pointeur, repéré par une croix, et `separation`. | `wander`, sans fuite. |
| 2 · Déplacement aléatoire et charge | Ils ignorent la souris. Marche aléatoire tant qu’aucune cible n’est détectée, puis `pursue` sur la cible détectée la plus proche. `separation` dans les deux cas. | `wander`, sans fuite. |
| 3 · Les cibles fuient | Comme au scénario 2. | Fuite avec `evade`, endurance et distance de sécurité (tâche 4). |

**Marche aléatoire.** Chaque vaisseau conserve un cap aléatoire et le remplace par un nouveau cap toutes les 4 secondes. La force vaut `pilotage(V × direction)`. Le minuteur utilise `deltaTime`, et le premier changement de chaque vaisseau a lieu à un instant aléatoire pour que la flotte ne tourne pas d’un bloc. Le debug montre le cap par un trait vert.

**Fuite des cibles.** Le scénario 3 réutilise la fuite de la tâche 4 sans la modifier. Dans les scénarios 1 et 2, l’automate ne passe plus en `FUITE`, et une fuite en cours lors du changement de scénario passe en `RECUPERATION`.

Les contacts, les points de vie, l’invulnérabilité, les explosions et les sons restent actifs dans les trois scénarios.

| Paramètre | Min. | Max. | Pas | Défaut |
| --- | ---: | ---: | ---: | ---: |
| Poids Arrive vers la souris (scénario 1) | 0 | 3 | 0,05 | 1 |
| Rayon de freinage Arrive (px) | 0 | 400 | 1 | 100 |
| Poids du déplacement aléatoire (scénarios 2 et 3) | 0 | 3 | 0,05 | 1 |
| Intervalle de changement de direction (s) | 0,5 | 10 | 0,5 | 4 |

## Règle de suivi

Mettre à jour [HANDOFF.md](HANDOFF.md) après chaque opération sur le projet.
