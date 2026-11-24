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

## Tâche 7 · Thème hiver, neige et ski [CURRENT]

**Règle.** Les animations ne modifient que le dessin (`show()`). Le déplacement reste piloté par les steering behaviors. Tout élément animé est un `Vehicle` ou une sous-classe, à raison d’une classe par fichier.

### Piste

Le fond est une piste enneigée pré-rendue : dégradé du bleu clair (haut) vers le blanc (bas) et fines lignes de damage. Les couleurs du debug sont assombries pour rester lisibles sur ce fond.

### Neige · `Snowflake` (`snowflake.js`)

- La somme pondérée combine une gravité constante vers le bas, `wander` pour le vent et `flee` depuis la souris à moins de 90 px.
- Une profondeur tirée au hasard règle la taille, la vitesse maximale, la gravité et l’opacité : les petits flocons sont plus lents et plus transparents. Les petits flocons sont dessinés derrière les agents, les gros devant.
- Un flocon qui sort en bas réapparaît en haut à une abscisse aléatoire. Les bords gauche et droit se rejoignent.
- Les grands flocons sont des étoiles à six branches qui tournent dans `show()`.

### Ski · `Skier` (`skier.js`)

- Les vaisseaux sont des `Skier`. Le sprite vu de dessus (`assets/images/skier.svg`) est orienté selon `vel.heading()`. Si l’image manque, une forme géométrique équivalente le remplace.
- L’inclinaison est proportionnelle à la composante latérale de la force de pilotage, `u × f` avec `u = unitaire(vel)`, rapportée à `maxForce` et bornée à 0,35 rad. Elle est lissée et rendue par une rotation vers l’intérieur du virage et une compression latérale.
- Les traces de skis forment deux lignes parallèles, échantillonnées toutes les 0,04 s, qui s’effacent en 2,5 s. Un passage d’un bord à l’autre coupe la trace.
- La gerbe de neige (`SnowParticle`, `snowparticle.js`) se déclenche quand `max(|latérale|, −longitudinale) / maxForce` dépasse le seuil, au-delà de 1 px/image. La composante latérale correspond aux virages serrés, la longitudinale négative au freinage. Les grains partent à l’opposé de la force, ralentissent par frottement et s’effacent en 0,6 s au plus. Ils sont limités à 800.

### Réglages

| Paramètre | Min. | Max. | Pas | Défaut |
| --- | ---: | ---: | ---: | ---: |
| Flocons | 0 | 500 | 1 | 150 |
| Force du vent (poids Wander) | 0 | 3 | 0,05 | 1 |
| Seuil de la gerbe (× `maxForce`) | 0,2 | 1,5 | 0,05 | 0,8 |

La case **Effets d’hiver** active ou désactive la neige, les traces et les gerbes pour alléger le rendu. La piste et le skieur restent affichés.

### Images

Le sprite du skieur a été dessiné pour le projet (SVG, licence CC0). Les crédits figurent dans le README. Un sprite de Kenney.nl ou d’OpenGameArt.org pourra le remplacer, avec l’accord du propriétaire pour le téléchargement.

## Tâche 8 · Circuit fermé [CURRENT]

Le scénario 4 du menu, « Circuit fermé », fait suivre un circuit aux skieurs. Les cibles y sont mises en pause : elles ne bougent plus, ne sont plus dessinées et ne subissent plus de contact. Elles retrouvent leur état au changement de scénario.

### Classe `Path` (`path.js`)

- Le circuit est fermé, comme un circuit de Formule 1 : le dernier point est relié au premier. Les 13 points sont donnés pour un canvas de 1 280 × 720 et mis à l’échelle du canvas de 1 600 × 900 (× 1,25, même rapport 16/9) : (170, 285), (600, 262), (1050, 275), (1200, 350), (1195, 520), (1070, 640), (860, 680), (700, 550), (540, 560), (440, 680), (220, 680), (85, 590), (85, 440).
- Le tracé comporte une grande ligne droite en haut, des virages à droite et à gauche et une chicane en bas. Sa longueur est de 3 547 px sur le canvas.
- Le rayon (demi-largeur) est réglable de 15 à 44 px, 36 par défaut. À 44 px, bordure comprise, la piste touche le bas du canvas. Deux portions non voisines ne se chevaucheraient qu’au-delà de 93 px.
- `show()` dessine une bande blanche bordée de bleu clair avec `strokeJoin(ROUND)`, puis la ligne de départ/arrivée en damier sur le sommet (600, 262), au milieu de la grande ligne droite.

### Comportement `follow(path)` de `Vehicle`

1. Prédire `q = pos + unitaire(vel) × 25`.
2. Projeter `q` sur le segment le plus proche par projection scalaire : `t = ((q − a) · (b − a)) / |b − a|²`, borné à `[0, 1]`, puis `n = a + t × (b − a)`.
3. Viser le point du circuit situé 40 px plus loin dans le sens de la course. La distance parcourue est prise modulo la longueur totale, ce qui relie le dernier segment au premier.
4. Si `|q − n| < rayon`, appliquer une force faible (`0,1 × seek`). Sinon, appliquer `seek` vers le point visé. Les valeurs ont été révisées à la tâche 9.

La somme pondérée vaut `wFollow × follow + wSep × separation`. Le poids Follow est réglable de 0 à 3 (1 par défaut).

### Tours

Le compteur **Tours**, en haut à droite, totalise les tours de tous les skieurs. Un tour compte quand un skieur franchit la ligne dans le sens de la course après être passé par la mi-parcours du circuit. Les allers-retours sur la ligne et le premier passage depuis la position de départ ne comptent pas. La touche **R** remet le compteur à zéro.

### Debug

La case **Debug** et la touche **D** affichent la ligne centrale en pointillés et, pour chaque skieur, la position prédite (verte sur la piste, rouge en dehors), le point projeté et le point visé.

## Tâche 9 · Corrections du circuit, décor, obstacles et course complète [CURRENT]

### Suivi du circuit

- La prédiction devient `q = pos + vel × n`, avec `n` réglable de 5 à 40 images (20 par défaut) : elle s’allonge avec la vitesse.
- Le point visé est placé de 20 à 100 px après le point projeté (50 par défaut).
- La force complète s’applique dès que `q` s’écarte de plus de 50 % du rayon. En deçà, elle reste faible (`0,1 × seek`).
- Le poids Follow passe à 2,5 par défaut.
- Mesures avec 15 skieurs pendant 40 s : 0,3 % des positions hors de la piste, et un écart maximal de 41,6 px du centre pour une piste de 36 px de rayon plus 5 px de bordure. Le centre des skieurs ne dépasse donc jamais la bordure bleue. Les dépassements résiduels viennent de l’évitement des sapins et de la séparation dans la chicane.

### Skieurs

- 15 skieurs par défaut, curseur de 1 à 200, chacun avec sa couleur de veste (palette de 15 couleurs appliquée au sprite).
- Sur le circuit, ils partent d’une grille derrière la ligne, en deux files décalées.
- Avec 15 skieurs, la séparation empêche toute superposition : distance minimale de 25 px entre centres, aucune image avec deux skieurs à moins de 24 px.

### Décor (`Scenery`, `scenery.js`)

- Ciel en dégradé, deux chaînes de montagnes aux sommets enneigés et neige au sol.
- 90 sapins autour du circuit et dans l’espace intérieur. Ils sont tirés par rejet hors de la piste élargie à son rayon maximal, bordure et marge comprises : ils ne touchent jamais la piste, quel que soit son rayon.
- Fanions rouges et bleus alternés tous les 110 px sur les deux bords. Ils sont recalculés quand le rayon change et écartés s’ils empiètent sur la piste.

### Sapins-obstacles (`Obstacle extends Vehicle`, `obstacle.js`)

- 3 sapins posés sur des portions droites, décalés de 0,55 rayon pour laisser un passage.
- Un clic sur le canvas ajoute un sapin sous le pointeur (30 au plus).
- Les skieurs les évitent avec `avoid`, d’après Reynolds :
  - `ahead = pos + vel × n` et `ahead2 = pos + vel × n / 2`, avec `n` = 15 images ;
  - la menace est l’obstacle le plus proche dont le disque élargi du rayon du skieur contient `ahead`, `ahead2` ou la position ;
  - la force vaut `pilotage(V × unitaire(point de détection − centre))` ;
  - poids 2 et anticipation réglables.

### Scénario 5 · Course complète

Circuit, décor, obstacles, cibles qui fuient, contacts, points de vie, explosions et sons. Chaque skieur combine `follow`, `avoid`, `separation`, et `pursue` quand une cible est détectée.

| Paramètre | Min. | Max. | Pas | Défaut |
| --- | ---: | ---: | ---: | ---: |
| Prédiction Follow (images) | 5 | 40 | 1 | 20 |
| Distance visée Follow (px) | 20 | 100 | 1 | 50 |
| Poids Follow | 0 | 3 | 0,05 | 2,5 |
| Poids Avoid | 0 | 6 | 0,1 | 2 |
| Anticipation Avoid (images) | 5 | 60 | 1 | 15 |

## Rendre le jeu amusant · règles communes

Une classe par fichier. Tout élément animé est un `Vehicle` ou une sous-classe. Tous les déplacements viennent des steering behaviors, combinés par somme pondérée. Les temps sont mesurés avec `millis()` ou `deltaTime`. Les paramètres sont dans `CONFIG`, le code est commenté en français, et le mode debug comme les curseurs sont conservés. Les parties sont réalisées une par une, chacune validée par le propriétaire avant la suivante, avec un commit par partie.

## Tâche 10 · Partie 1 · Le joueur et la course [CURRENT]

- Classe `Player extends Vehicle`, de couleur unique et bien visible, avec une petite flèche au-dessus. Le joueur est piloté par `arrive` vers la position de la souris.
- Hors de la piste, la `maxSpeed` est divisée par 2 (neige profonde), pour le joueur comme pour les skieurs IA.
- Course de 3 tours (réglable) contre les skieurs IA. Départ arrêté sur la ligne en damier, avec un compte à rebours 3, 2, 1, GO.
- Affichage du chronomètre, du tour actuel (par exemple 2/3) et de la position dans la course (1er, 2e…).
- Écran de fin avec classement, temps et score. Le meilleur temps est sauvegardé dans `localStorage`.

**Réalisation.** La course se joue au scénario 5, « Course contre les IA ».

- `Player` (`player.js`) hérite de `Skier`, donc de `Vehicle`. Il partage ainsi le sprite, l’inclinaison, les traces et la gerbe des skieurs. Il porte une veste magenta absente de la palette des IA et une flèche flottante au-dessus de lui. Sa somme de forces se limite à `arrive` vers la souris.
- `Race` (`race.js`) gère les états `COUNTDOWN`, `RUNNING` et `FINISHED`, le chronomètre en secondes (`deltaTime`), le classement, le score et le meilleur temps (`localStorage`, une clé par nombre de tours, accès protégés).
- Départ arrêté : les coureurs sont placés sur la grille derrière le damier, vitesse nulle, et aucune force n’est appliquée avant le GO. Le joueur part en 5e place.
- Neige profonde : hors de la piste (centre au-delà du rayon), `maxSpeed` est multipliée par 0,5 pour le joueur et pour les IA, aux scénarios 4 et 5.
- Classement : les arrivés par ordre d’arrivée, puis les autres par distance de course (`tours × L + r`, ou `r − L` avant le premier passage de la ligne).
- Score = (nombre de coureurs − position + 1) × 100 + 10 points par seconde d’avance sur `tours × 16 s`.
- Affichage : chrono, tour actuel (« Tour 2/3 »), position (« 1er / 16 ») et meilleur temps en haut à gauche. Compte à rebours 3, 2, 1, GO au centre. Écran d’arrivée avec classement, temps, score détaillé et record.

| Paramètre | Min. | Max. | Pas | Défaut |
| --- | ---: | ---: | ---: | ---: |
| Nombre de tours | 1 | 10 | 1 | 3 |
| Vitesse max. du joueur (px/image) | 2 | 8 | 0,1 | 4,5 |
| Accélération max. du joueur | 0,05 | 1 | 0,01 | 0,3 |

## Tâche 11 · Partie 2 · Les balles qui rapportent [TODO]

- Chaque balle touchée rapporte des points, davantage si elle était en fuite.
- Combo : plusieurs balles touchées en moins de 2 s multiplient les points (×2, ×3…), avec affichage du multiplicateur.
- Texte « +points » (`FloatingText extends Vehicle`) qui monte et s’efface.
- Balle dorée rare (`GoldenBall extends Ball`) : plus rapide, meilleure endurance, rapporte ×10, avec un halo scintillant.

## Tâche 12 · Partie 3 · Les bonus [TODO]

- `PowerUp extends Vehicle`, posé sur la piste, qui tourne sur lui-même. Il réapparaît ailleurs quelques secondes après avoir été ramassé.
- Turbo : `maxSpeed` × 1,5 pendant 3 s, avec une traînée colorée derrière le skieur.
- Aimant : pendant 5 s, les balles proches font `seek` vers le joueur.
- Bouclier : pendant 5 s, pas de chute contre les sapins (cercle bleu autour du joueur).
- Gel : pendant 3 s, la `maxSpeed` des skieurs IA est divisée par 2 (ils deviennent bleutés).
- Icône et barre de durée du bonus actif à l’écran.

## Tâche 13 · Partie 4 · Les dangers [TODO]

- Toucher un sapin fait tomber le skieur pendant 1 s (animation de chute, petite gerbe de neige).
- Bonshommes de neige (`Snowman extends Vehicle`, fixes) au bord de la piste. De temps en temps, ils lancent une boule de neige (`Snowball extends Vehicle`) qui fait `pursue` sur le joueur, avec une durée de vie de 3 s. Touché, le joueur ralentit pendant 1 s.
- Avalanche aléatoire annoncée 2 s avant par un message : une vague traverse l’écran, et pendant ce temps tous les skieurs font `flee` de la vague vers l’intérieur du circuit.

## Tâche 14 · Partie 5 · Les adversaires [TODO]

Sous-classes de `Skier`, chacune avec sa couleur et ses poids :

- Champion : très rapide, poids de `follow` élevé, trajectoire propre.
- Bourrin : fait `pursue` sur le joueur pour le bousculer quand il est proche.
- Peloton : un leader et ses suiveurs, avec le suivi de leader du cours. Les suiveurs font `arrive` sur un point derrière le leader, `evade` si l’un d’eux entre dans un cercle devant le leader, et `separation` entre eux.
- Tous gardent `avoid` des sapins et `separation`.
- En debug, le type et le comportement dominant de chaque IA s’affichent au-dessus d’elle.

## Tâche 15 · Partie 6 · La progression et la météo [TODO]

- Écran d’accueil : titre, « Cliquer pour jouer » (qui active aussi le son) et choix du niveau.
- 3 niveaux, facile, moyen et difficile, qui règlent le nombre d’IA, le nombre de sapins sur la piste, la largeur de la piste et la fréquence des boules de neige.
- Météo changeante pendant la course : beau temps, puis neige, puis tempête. En tempête : plus de flocons, vent plus fort (légère force latérale sur les skieurs et les flocons), visibilité réduite.
- Écran de fin avec classement, score, meilleur score et bouton « Rejouer » (touche R aussi).

## Règle de suivi

Mettre à jour [HANDOFF.md](HANDOFF.md) après chaque opération sur le projet.
