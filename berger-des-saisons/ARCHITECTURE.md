# Architecture — Le Berger des Saisons

## Périmètre et moteur

Étape 9 : JavaScript classique, p5.js en mode global, aucune compilation ni ressource réseau à l’exécution, aucune image externe (tout le décor est dessiné en p5.js). `index.html` charge les bibliothèques locales, CONFIG, BehaviorManager, Vehicle, Path, Dog, Obstacle, Post, Bush, Reed, Flower, BarkWave, Petal, Bee, Leaf, Raindrop, Snowflake, SmokePuff, FogBank, Sparkle, Tree, Sheepfold, Wolf, Sheep, Ram, Lamb, Enclosure, HerdRound, Light, Scenery, WolfPack, Season, Spring, Summer, Autumn, Winter, Campaign, DebugView, UI puis sketch. Un seul fichier déclare Vehicle. `entities/` contient Dog, Obstacle, Post, Bush, Reed, Tree, Sheepfold, Flower, BarkWave, Petal, Leaf, Raindrop, Snowflake, SmokePuff, FogBank, Sparkle, Bee, Wolf, Sheep, Ram et Lamb ; `world/` contient Enclosure, HerdRound, Light, Scenery, WolfPack, Season, Spring, Summer, Autumn, Winter et Campaign ; `assets/` reste réservé.

Le canvas logique mesure 1280 × 720 ; le CSS ajuste son affichage sans modifier le repère. Le fond est un dessin immobile pré-rendu, pas un ensemble d’objets mobiles. Le repère souris est une donnée de pilotage `p5.Vector`. Dog, Obstacle, Flower et Sheep héritent de Vehicle, Ram et Lamb héritent de Sheep ; les futurs animaux, obstacles, fleurs et particules suivront cette règle. Les éléments immobiles sans locomotion, tels que Path, Enclosure, HerdRound, UI et le gestionnaire de saison, ne sont pas des véhicules.

```mermaid
classDiagram
    Vehicle <|-- Dog
    Vehicle <|-- Sheep
    Vehicle <|-- Obstacle
    Obstacle <|-- Post
    Obstacle <|-- Bush
    Vehicle <|-- Flower
    Vehicle <|-- BarkWave
    Vehicle <|-- Petal
    Season <|-- Spring
    Season <|-- Summer
    Season <|-- Autumn
    Season <|-- Winter
    Petal <|-- Leaf
    Petal <|-- Raindrop
    Petal <|-- Snowflake
    Petal <|-- SmokePuff
    Vehicle <|-- FogBank
    Vehicle <|-- Sparkle
    Obstacle <|-- Tree
    Obstacle <|-- Sheepfold
    Season *-- Scenery : décor animé
    Scenery *-- Tree
    Scenery *-- Sheepfold
    Scenery *-- SmokePuff : fumée
    Scenery *-- FogBank : brouillard (automne)
    Autumn *-- WolfPack
    Winter *-- WolfPack
    Winter *-- Sparkle : reflets de la glace
    Campaign ..> Season : l’année (survivants d’une saison à l’autre)
    Vehicle <|-- Wolf
    WolfPack *-- Wolf : 3 rôles (automne), 1 prudent (hiver)
    Wolf ..> Sheep : pursuePerfect du mouton isolé
    Obstacle <|-- Reed
    Vehicle <|-- Bee
    Summer *-- Path : sentier du bélier
    Summer *-- Bee : abeilles
    Spring *-- Petal : pluie et gerbes
    Sheep <|-- Ram
    Sheep <|-- Lamb
    Sheep ..> Dog : perception de peur
    Sheep ..> Sheep : voisins du troupeau
    Sheep ..> Ram : suit sa place, évite son cercle avant
    Lamb ..> Sheep : arrive(mère.pos, d)
    Sheep ..> Enclosure : place attribuée
    HerdRound ..> Enclosure : animaux rentrés
    Enclosure *-- Post : piquets de la clôture
    Sheep ..> Obstacle : avoidCorrige
    Sheep ..> Flower : broute (arrive)
    Vehicle *-- BehaviorManager : behaviors
    Vehicle ..> Path : follow
    UI ..> Vehicle : réglages
    UI ..> DebugView : verrou D
    DebugView ..> Vehicle : forces mémorisées
    class Vehicle {
        +pos
        +vel
        +acc
        +maxSpeed
        +maxForce
        +behaviors
        +applyBehaviors()
        +applyForce(force)
        +update()
        +show()
    }
    class BehaviorManager {
        +add(name, fn, weight)
        +remove(name)
        +activate(name)
        +deactivate(name)
        +changeWeight(name, weight)
        +getBehavior(name)
        +getSteeringForce()
        +save(name)
        +load(name)
    }
    class Path {
        +points
        +radius
        +addPoint(x, y)
        +display()
    }
```

Les quatre saisons existent depuis l’étape 8 (Spring 5, Summer 6, Autumn 7, Winter 8). Light, Scenery, WolfPack et Campaign ne sont pas des véhicules (rien ne s’y déplace) : ils créent et font agir des véhicules. Une classe par fichier, en conservant les noms de fichiers explicitement demandés, notamment `behaviorManager.js` et `debugView.js`.

## Flux et gestionnaire dynamique

`draw()` dessine le fond, appelle `stepWorld(dt)`, puis dessine les agents, les forces mémorisées et le HUD. `stepWorld` prépare les états et paramètres de tous les agents, calcule **toutes** leurs forces avant de déplacer le premier, puis intègre tous les agents et actualise leurs caps. Les méthodes du cours produisent encore leurs dessins de debug pendant le calcul ; la séparation complète des renderers est prévue à l’étape 10. Le gestionnaire appelle chaque fonction active avec le véhicule comme `this`, copie sa force, la pondère, puis borne la somme :

`F = limiter(Σ wᵢ Fᵢ, maxForce)` → `applyForce(F)` → `acc += F` → `vel += acc` → `limiter(vel, maxSpeed)` → `pos += vel` → `acc = 0`.

Les vitesses et forces sont exprimées par image, comme dans le cours. La pause suspend le calcul et l’intégration. La désactivation d’un comportement ne freine pas magiquement le véhicule : sans force, il poursuit sa trajectoire. R replace le chien et la cible, recharge l’endurance et recrée le troupeau à l’effectif choisi, sans effacer les poids et paramètres.

`save(name)` écrit `{version: 1, behaviors: [{name, weight, active}]}`. `load(name)` valide tout le document avant de modifier les entrées existantes ; les comportements absents de la combinaison chargée sont désactivés. Aucun code n’est enregistré dans JSON. Stockage refusé, JSON invalide, doublons ou comportement inconnu donnent un résultat `{ok: false, message}`, sans mutation partielle. Les fonctions doivent être enregistrées au préalable avec `add`.

Le panneau enregistre deux combinaisons : `socle` pour le chien (clé de l’étape 0, conservée) et `troupeau` depuis le premier mouton, car tous les moutons partagent les mêmes poids. À la restauration, le premier mouton valide le document ; s’il est refusé, aucun mouton ne change. Sinon chaque mouton le charge, puis `CONFIG.flockWeights` est mis à jour pour que les moutons ajoutés ensuite reprennent les mêmes poids. L’état actif de `flee` restauré est réévalué dès l’image suivante par `prepare()` selon la distance du chien.

## Provenance et formules

Notation : p = position, v = vitesse, V = maxSpeed, F = maxForce, u = direction unitaire. La règle de copie prime sur les optimisations locales : les `dist()`, copies de vecteurs et constantes dans les méthodes du cours restent conservés.

| Méthodes / fonction | Source dans prof-buffa | Formule ou rôle |
| --- | --- | --- |
| seekOriginal | 1-Seek/vehicle.js | limiter(V × u(cible − p) − v, F) |
| flee | 1-Seek/vehicle.js | **Copie exacte** (restaurée le 25 novembre 2026) : F = −seek(cible) = vitesse − désirée |
| seek, arrive(target, d) | 3-Arrival/vehicle.js | arrive appelle seek avec arrival=true ; vitesse désirée = map(distance, d, rayonFreinage, 0, V) dans le rayon, sinon V ; force = désirée − v, limitée |
| pursue, evade | 2-PursueEvade/vehicle.js | q = cible.pos + 20 × cible.vel ; seek(q). **evade : copie exacte** (restaurée le 25 novembre 2026) : F = −pursue(cible) |
| computePerfectInterceptionPoint | 2-PursueEvade/vehicle.js | Loi des sinus : sin(angle poursuivant) = rapport des vitesses × sin(angle cible) ; anticipation avec replis et bornes d’origine |
| pursuePerfect, evadePerfect | 2-PursueEvade/vehicle.js | seek du point d’interception calculé, ou son opposé |
| wander | 4-Wander/vehicle.js | centre = p + distanceCercle × u(v) ; cible = centre + rayon × (cos θ, sin θ) ; limiter(cible − p, F), angle perturbé |
| drawWanderDebug, drawArrow (méthode) | 4-Wander/vehicle.js | Repères du cercle, cible, vitesse et force de wander ; aucun déplacement |
| follow | 5-3-PathFollowingComplex/vehicle.js | prediction = p + 25 × u(v) ; projection sur tous les segments du chemin fermé ; cible avancée de 25 px ; seek hors du couloir, zéro dedans |
| findProjection | 5-3-PathFollowingComplex/vehicle.js | a + u(b−a) × ((p−a) · u(b−a)) |
| Path | 5-3-PathFollowingComplex/path.js | Liste points, addPoint et affichage fermé ; radius = demi-largeur. `display(returnFrom)` (MODIF, affichage seulement, après l’étape 6) : le segment de retour du chemin fermé en pointillés gris |
| findProjectionObstacle | 6-ObstacleAvoidance/vehicle.js | pos + u(b−pos) × ((a−pos) · u(b−pos)), autre convention d’arguments |
| avoid | 6-ObstacleAvoidance/vehicle.js | ahead = 30v, ahead2 = 15v ; comparaison des distances aux points et au centre ; répulsion de norme F/2 dans la branche obstacle |
| avoidCorrige | 6-ObstacleAvoidance/vehicle.js | Deux points anticipés ; seuil obstacle.r + largeurZone + r ; limiter(V × u(point − obstacle.pos) − v, F) |
| boundaries | 6-ObstacleAvoidance/vehicle.js | Vitesse désirée réfléchie près des bords, limitée à F et retournée ; **ne retourne pas la force calculée**, conformément à la décision du propriétaire |
| separate | 6-ObstacleAvoidance/vehicle.js | Moyenne de u(p−voisin)/distance pour 0 < distance < r ; puis pilotage désirée − v |
| getObstacleLePlusProche, getVehiculeLePlusProche, getClosestObstacle | 6-ObstacleAvoidance/vehicle.js | Minimum de distance, avec exclusion de soi pour les véhicules |
| drawVector | 6-ObstacleAvoidance/vehicle.js | Segment orienté et triangle de flèche ; styles isolés |
| align | 7-Boids/boids.js | Piloter vers la moyenne des vitesses dans perceptionRadius |
| separation | 7-Boids/boids.js | Moyenne de (p−voisin)/distance², puis pilotage borné |
| cohesion | 7-Boids/boids.js | Piloter vers la position moyenne dans 2 × perceptionRadius |
| flock | 7-Boids/boids.js | Somme pondérée align, cohesion, separation, boundaries, avoid ; retour limité à F |
| applyForce, update | 3-Arrival/vehicle.js | Accumulation et intégration d’Euler, masse 1 |
| Ram.getFrontExclusionCenter | 3-Arrival/cockroachLeader.js | Centre du cercle avant = p + 85 × (cos a, sin a), a = direction du dernier déplacement |
| Ram.getFormationSlot | 3-Arrival/cockroachLeader.js | p − (48 + 30 × rang) × avant + (colonne − 1,5) × 34 × droite ; appelée avec (0, 1.5) : 48 px derrière |
| Ram.update | 3-Arrival/cockroachLeader.js | update de Vehicle, puis direction a = atan2 du déplacement s’il dépasse 0,2 px |
| Obstacle.constructor, Obstacle.show | 6-ObstacleAvoidance/obstacle.js | Disque de rayon r, contour noir, point noir central ; seule adaptation : `super(x, y)` et vitesse max 0 (Obstacle hérite de Vehicle) |
| Sheep.leaderFollowing | 3-Arrival/cockroachSoldier.js (applyBehaviors) | Dans le cercle avant : flee(centre) × 1,6 ; sinon arrive(place, 0). Forces mémorisées et commutation evadeFront / followLeader |
| drawArrow (fonction globale) | 2-PursueEvade/vehicle.js | Dépendance graphique exacte de pursuePerfect ; distincte de this.drawArrow |

## Choix entre versions

- `seek` principal est celui du dossier 3 pour que `arrive(target, d)` conserve son appel exact. Le `seek` du dossier 1 est conservé sous le nom `seekOriginal` ; `flee`, copie exacte du dossier 1, appelle `seek` (celui du dossier 3, même formule sans freinage hors du rayon).
- `separate` du dossier 6 et `separation` du dossier 7 coexistent ; aucun mélange de leurs calculs.
- `avoid` et `boundaries` sont ceux du dossier 6. `flock` les résout donc dans Vehicle ; son assemblage de forces est conservé, mais les variantes de ces deux méthodes du dossier 7 ne sont pas importées, conformément à la priorité des sources indiquées. L’évitement sera ajouté avec `avoidCorrige` à l’étape 3. Actuellement Sheep assemble les trois composantes du flocking séparément ; `flock()` n’est pas appelé par le jeu.
- Le Path à points, `follow` et sa fonction de projection viennent tous de **5-3**, conformément à la dernière décision. Le corps de `findProjection` est identique. La fonction du dossier 6 est également conservée sous `findProjectionObstacle`, sans utilisation par `follow`.
- Les propriétés géométriques et la traînée du constructeur du dossier 6 sont conservées exactement. Les propriétés nécessaires aux autres méthodes et `this.behaviors` sont ajoutées. La scène utilise `update` du dossier 3 ; elle ne dessine pas de traînée et n’active pas la durée de vie du dossier 6.
- Les paramètres réglables du socle, du chien et du troupeau sont dans CONFIG. Les constantes internes des méthodes copiées restent littérales pour respecter la priorité de fidélité.

## Vision IA

`Vehicle.debug = verrouD || tabMaintenue`. La checkbox représente le verrou D ; TAB ne le modifie pas. Perdre le focus libère TAB. Les touches D/P/R restent utilisables après un clic sur les contrôles ; TAB conserve la navigation clavier lorsque le panneau a le focus.

Les méthodes du professeur dessinent leurs repères au calcul ; DebugView ajoute les contributions pondérées mémorisées avant limitation de la somme, sans recalculer les comportements. Bleu : troupeau ; vert : arrive/leader ; rouge : fuite ; orange : évitement ; violet : chemin. Les forces sont multipliées uniquement pour leur représentation graphique. Les repères du cours gardent leurs couleurs, notamment la force jaune d’avoidCorrige. Pendant la pause, les contributions mémorisées restent affichables ; les repères calculés dans les méthodes ne sont pas recalculés.

## Adaptations nécessaires autorisées

Les diffs complets, avec empreintes des extraits sources, figurent dans [verification/diffs-professeur.md](verification/diffs-professeur.md). Aucun changement de calcul à `boundaries`, `seek`, `arrive`, `wander`, `follow` ou à la projection du chemin.

- Renommage seekOriginal et raccordement de flee.
- Initialisation dans le constructeur des propriétés requises par les méthodes réunies et du BehaviorManager.
- Paramètre explicite `vehicules` d’avoid en remplacement de sa dépendance globale.
- Correction des trois noms de propriétés dans separate.
- flock retourne sa somme bornée au lieu de l’appliquer.
- Dessins de pursue soumis au debug et isolés ; couleur rouge explicitée pour la signature drawVector du dossier 6.
- Dessin d’interception de pursuePerfect soumis au debug.
- `debug` global de follow remplacé par Vehicle.debug, avec isolation des styles uniquement.
- Debug d’avoidCorrige isolé ; ajout du vecteur ahead2 violet et passage du point bleu au bleu clair.
- Projection du dossier 6 renommée pour éviter une collision avec celle du chemin complexe.

## Limites des copies conservées

`avoid([])` suppose un obstacle et ne doit pas être appelé sur une liste vide ; `avoidCorrige([])` renvoie déjà zéro. Le `flock` importé appelle `avoid` : cette méthode combinée reste disponible pour comparaison avec un obstacle, tandis que les moutons composent leurs forces individuellement dans BehaviorManager. Le test de bibliothèque utilise un obstacle valide.

`separation` du dossier 7 ne protège pas explicitement les centres confondus. Le placement initial écarte les moutons (recherche bornée à 200 essais), et le test de simulation mesure leur distance minimale ; aucun changement de cette méthode n’a été introduit. Un Path doit comporter des segments valides avant l’appel de follow. `arrive(target, d)` conserve aussi l’interpolation non bornée du cours ; seul le diamètre du cercle de debug a été corrigé à `2 * rayonZoneDeFreinage` sur demande du propriétaire. Ces particularités sont documentées, sans correction silencieuse.

## Chien, troupeau et endurance

Dog compose `arrive(souris, 0)` et `boundaries`, via son BehaviorManager. Le sprint multiplie maxSpeed par 1,8 ; la force reste réglable et bornée. Avec E dans [0,1], Maj consomme `dt / 4` ; hors sprint, recharge `dt / 6`. À zéro, la vitesse normale revient et le sprint reste verrouillé jusqu’au relâchement de Maj et E ≥ 0,25. La pause gèle aussi l’endurance ; la perte de focus libère Maj et TAB. `dt` est plafonné à 0,1 s pour les retours d’onglet.

Sheep compose **separation, align, cohesion** copiés de 7-Boids, `flee` de 1-Seek et `boundaries` de 6. À chaque préparation : `peur = max(0, 1 − distance(chien, mouton) / rayonPeur)`. Le comportement flee est activé dans le rayon et désactivé hors du rayon. `fleeDog()` retourne `flee(chien.pos) × peur`, puis le gestionnaire applique le poids réglable de fuite. Cette multiplication par `(1 − d/R)` n’existe pas chez le professeur (son `flee` de 1-Seek est seulement `seek(...).mult(-1)`) : elle répond à la demande d’une force proportionnelle à la proximité et porte donc un `// MODIF`, listé dans l’inventaire. Aucun autre calcul de steering n’a été inventé. Le comportement de groupe est donc conservé pendant la fuite.

`setSheepCount` maintient le tableau partagé et ajoute/retire en fin de tableau, de 10 à 60. Les agents existants gardent leurs positions. Les poids du panneau sont appliqués à tous les moutons existants et repris par les suivants. La sauvegarde UI concerne explicitement le chien ; chaque mouton dispose aussi de save/load via son propre gestionnaire.

Les dessins de Dog et Sheep sont composés de formes simples. Ils utilisent un cap calculé après l’intégration ; show() ne modifie ni position ni vitesse. Les barres d’endurance appartiennent au dessin du chien et au HUD, sans agent mobile supplémentaire.

## Bélier, agneaux, enclos et manche (étape 2)

**Suivi du leader (Reynolds, GDC 1999).** Le bélier (Ram) erre avec `wander` du dossier 4, fuit le chien et garde `boundaries` ; il n’a ni `align`, ni `cohesion`, ni `separation`, et ne suit personne : ce sont les suiveurs qui gardent leurs distances avec lui (avec `separation`, le troupeau massé derrière lui pouvait le pousser hors du pré malgré `boundaries` ; mesuré : 0 sortie sur 12 manches de 30 s sans elle). Ses méthodes `getFrontExclusionCenter`, `getFormationSlot` et `update` sont copiées à l’identique de `prof-buffa/3-Arrival/cockroachLeader.js`. Chaque mouton adulte appelle dans `prepare()` la règle du soldat copiée de `cockroachSoldier.js` (`leaderFollowing`) : dans le cercle avant (85 px devant, rayon 75), il active `evadeFront` (= `flee(centre) × 1,6`) ; sinon `followLeader` (= `arrive(getFormationSlot(0, 1.5), 0)`, la place unique 48 px derrière le bélier). Les deux forces sont calculées une fois par image, mémorisées, puis lues par le BehaviorManager qui les pondère avec `separation`, `align`, `cohesion`, la fuite du chien et `boundaries` : c’est le flocking qui répartit le troupeau autour de la place. Les branches serpent et arrêt du leader de la méthode copiée restent présentes et inchangées, mais ne s’exécutent jamais (pas de serpent, `isHalted` toujours faux).

**Agneaux.** Lamb suit sa mère, tirée au hasard parmi les adultes, comme un anneau de serpent suit le précédent dans `3-Arrival_correction/snake.js` : `arrive(mère.pos, d)`, d = 20 px par défaut (curseur). Il garde `separation`, la fuite du chien et `boundaries`, sans `align` ni `cohesion`. Son rayon de freinage est de 30 px : derrière une mère qui marche à 1,8 px/image, `arrive` se stabilise où `map(distance, d, R, 0, 2,2) = 1,8`, soit d + 0,82 (R − d) ; avec R = 60 l’agneau restait vers 53 px, avec R = 30 il reste vers 28 px (médiane mesurée : 26 px).

**Enclos et commutation.** Enclosure est une classe simple, pas un Vehicle, comme Path : un rectangle fixe avec une porte au milieu du côté gauche et une grille de places (22 px). Son fond touche la bordure du pré, pour qu’aucun animal ne se coince dans un couloir derrière lui. À chaque image, un animal libre dont la position est dans le rectangle reçoit une place (colonne libre la plus au fond, puis la plus proche en hauteur) ; `enterEnclosure()` désactive tous ses comportements et active `place` = `arrive(place, 0)`. Il ne ressort plus. **Limite de l’étape 2 :** les murs sont dessinés mais pas solides ; un animal compte comme rentré même s’il passe par un mur, et le bélier peut entrer seul en errant, entraînant le troupeau. **Résolu à l’étape 3** : clôture faite d’Obstacle avec la porte comme seule entrée (voir la section suivante).

**Manche.** HerdRound compte le temps hors pause et déclare la victoire quand tous les animaux (bélier, moutons, agneaux) occupent une place. Le meilleur temps est conservé dans localStorage (`CONFIG.bestTimeKey`) et affiché avec le temps de la manche dans le bandeau de victoire. R relance la manche ; changer le nombre de moutons ou d’agneaux reconstruit le troupeau et relance aussi la manche. Enregistrer/Restaurer prend un mouton encore libre (un mouton rentré n’a plus que `place` d’actif) ; les poids restaurés s’appliquent à tout le troupeau, les états actifs seulement aux moutons libres.

## Clôture, obstacles, coins, fleurs et chien (étape 3)

**Obstacle extends Vehicle.** Le constructeur `(x, y, r, couleur)` et `show()` sont copiés de `6-ObstacleAvoidance/obstacle.js` ; `show()` est identique, le constructeur appelle `super(x, y)` et fixe une vitesse max à 0 (deux lignes `// MODIF`). Piquets de la clôture, buissons des coins et obstacles posés au clic droit sont tous des Obstacle, réunis dans le tableau global `obstacles`. Sur demande du propriétaire (après validation de l’étape 3), les piquets sont des **Post extends Obstacle** et les buissons des **Bush extends Obstacle** : ces deux sous-classes ne redéfinissent que `show()` (planches et piquets en bois ; touffes de buisson), avec la même position, le même rayon et le même évitement. Le `show()` d’Obstacle reste celui du professeur, utilisé par les obstacles du clic droit. Chaque Post est relié au piquet suivant du même côté pour dessiner les planches, jamais à travers la porte.

**Évitement.** Chien, bélier, moutons et agneaux ont un comportement `avoid` = `avoidCorrige(obstacles)` du dossier 6, **identique au professeur**, de poids 3. Les animaux rentrés n’ont plus que `place`.

**Rayons par espèce.** `avoidCorrige` réagit quand un point anticipé est à moins de `obstacle.r + largeurZoneEvitementDevantVaisseau + r` du centre de l’obstacle. Avec la convention du dossier 6, r = 3 × r_pourDessin (mouton : 27 px, zone 13,5 px) : avec des piquets de rayon 8, le seuil vaut 48,5 px de chaque côté de la porte, et une porte de 100 px était bouchée. Les rayons sont donc des **paramètres** de CONFIG (`avoidRadius`) : chien 18, bélier 16, mouton 12, agneau 8, zone = r / 2 comme dans le cours. Avec une porte de 120 px, il reste un passage de 68 px pour un mouton (120 − 2 × 26), 56 px pour le bélier et 50 px pour le chien. `avoidCorrige` n’est pas modifié : seules les valeurs qu’il lit changent.

**Clôture et contrainte de collision.** L’enclos crée 84 piquets Obstacle (rayon 8, tous les 12 px) sur ses côtés, la porte de 120 px restant la seule ouverture. `avoidCorrige` ne regarde que devant l’animal, le long de sa vitesse ; or les poussées latérales du troupeau (séparation, écart devant le bélier, agneau attiré par sa mère rentrée) collent les animaux aux piquets jusqu’à les traverser, souvent avec le chien à plus de 200 px. Mesures avec un chien scripté qui amène chaque animal devant la porte (4 manches de 180 s au plus) : **97 entrées par un mur sans contrainte, 0 avec**, 3 victoires sur 4 dans les deux cas. `separate` du dossier 6 appliqué aux piquets réduisait les traversées (119 → 28 avec un poids de 3, → 17 avec 6, sur 5 manches) sans les supprimer, et faisait baisser les victoires. D’où, sur décision du propriétaire, une **contrainte physique de collision**, du même type que `edges()` du cours : après l’intégration, en dernier recours, un animal libre qui chevauche un piquet est replacé à sa surface (`Enclosure.resolvePostCollisions`, ligne marquée `// MODIF`, listée dans l’inventaire). C’est le seul écart à la règle « le mouvement passe par des forces » ; `avoidCorrige` reste le comportement d’évitement normal.

**Solution de secours testée, laissée désactivée.** `CONFIG.sheep.followPennedLeader = false` fait désactiver `followLeader` aux suiveurs quand le bélier est rentré, le chien ramenant le reste. Mesurée sur 5 manches (chien scripté simple) : 2 victoires sans renfort de clôture, 0 avec `separate` sur les piquets (poids 3 ou 6), contre 4, 3 et 2 avec le suivi fidèle. Elle aggrave la jouabilité ; `followPennedLeader` reste à `true`.

**Coins.** `boundaries` du cours, conservé tel quel, ne corrige qu’un axe dans un coin (le test sur y remplace celui sur x). Quatre buissons Obstacle de rayon 45, centrés sur les coins, en éloignent les animaux par `avoidCorrige`.

**Clic droit.** Il retire l’obstacle du joueur sous la souris, sinon il en pose un de rayon `random(20, 100)` (comme `mousePressed` du dossier 6), sauf à moins de 40 px de l’enclos (porte comprise), pour ne jamais rendre la manche impossible. Le menu contextuel est bloqué sur le canvas seulement. R garde les obstacles posés ; le bouton « Retirer les obstacles » les efface (clôture et buissons restent).

**Fleurs.** Flower extends Vehicle, immobile. Un mouton adulte sans peur choisit la fleur libre la plus proche à moins de 80 px, quitte le suivi du bélier par commutation (`graze` actif, `followLeader` et `evadeFront` coupés), la rejoint avec `arrive(fleur, 0)`, la broute 2 s une fois à moins de 14 px, puis elle repousse ailleurs dans le pré (hors enclos et obstacles). La peur ou l’entrée dans l’enclos rend la fleur ; il abandonne après 6 s s’il ne l’atteint pas. Rayon, durée, distance et abandon sont dans `CONFIG.flower`. Le bélier et les agneaux ne broutent pas.

**Chien.** Comportements et poids de `applyBehaviors` du dossier 6 : arrive, avoid (`avoidCorrige`) 3, separate (avec le troupeau) 0,2, boundaries 3. **arrive vaut 0,5 et non 0,2** : le professeur règle 0,2 pour un véhicule de force max 0,2 ; notre chien a une force max de 0,4, et 0,5 × 0,4 = 0,2 redonne la même force d’arrivée. Mesures du chien seul : avec 0,2, demi-tour en 0,82 s et 186 px de retard derrière une souris qui tourne ; avec 0,5, 0,32 s et 80 px ; au-delà, presque aucun gain (1 : 0,17 s et 79 px). L’évitement reste 6 fois plus fort que l’arrivée.

**Records et sauvegardes.** Clé du meilleur temps `…meilleur-temps.etape-3` : les records obtenus avant la clôture solide ne sont plus lus. Les combinaisons enregistrées ont de nouvelles clés (`chien-etape-3`, `troupeau-etape-3`) : `load` désactive les comportements absents, et une ancienne combinaison sans `avoid` aurait coupé l’évitement.

**Limites du cours conservées.** `getObstacleLePlusProche` compare les distances aux centres : un gros obstacle proche peut perdre face à un petit piquet dont le centre est plus près. `avoidCorrige` ne considère que cet obstacle le plus proche.

## Aboiement, personnalités et propagation de la peur (étape 4)

**Aboiement.** Clic gauche dans le pré (jamais sur le panneau) ou Espace (sauf sur un bouton ou le titre du panneau, qu’Espace active). Si la recharge est finie, une onde `BarkWave extends Vehicle` part du chien (anneau qui grandit jusqu’à 220 px en 0,4 s puis s’efface) et chaque animal libre dans ce rayon, bélier et agneaux compris, panique : peur au maximum pendant 1 s × sa personnalité, et vitesse max × 1,3 pendant cette panique seulement. La fuite reste `fleeDog` (flee du dossier 1). Recharge de 3 s, affichée dans le HUD. Paramètres : `CONFIG.bark`.

**Personnalités.** À chaque manche, les moutons adultes reçoivent une personnalité selon `CONFIG.personalities.proportions` : 40 % normaux, 20 % courageux, 20 % peureux, 20 % paresseux (30 moutons : 12, 6, 6, 6) ; le bélier et les agneaux restent normaux. Ce sont des **multiplicateurs de paramètres**, appliqués hors des méthodes du cours : rayon de peur, force de fuite (dans la fonction du comportement `flee`), durée de panique, vitesse max, suivi du bélier (dans la fonction de `followLeader`), rayon de broutage et peur transmise.

| | Rayon de peur | Fuite | Panique | Vitesse max | Suivi du bélier | Broutage | Peur transmise |
| --- | --- | --- | --- | --- | --- | --- | --- |
| normal | ×1 | ×1 | 1 s | ×1 | ×1 | ×1 | ×1 |
| courageux | ×0,6 | ×0,7 | 0,5 s | ×1 | ×1 | ×1 | ×0,5 |
| peureux | ×1,4 | ×1,3 | 1,5 s | ×1,1 | ×1 | ×1 | ×1,3 |
| paresseux | ×1 | ×1 | 1 s | ×0,7 | ×0,6 | ×1,5 | ×1 |

Signe permanent : le courageux a la laine sombre (le « mouton noir » têtu). En vision IA seulement : marque colorée sur le dos (rouge courageux, bleu peureux, jaune paresseux), légende sous le pré, halo rouge proportionnel à la peur, étiquette « panique ».

**Propagation de la peur.** Peur d’un mouton = la plus grande de : proximité du chien `1 − d / (rayonPeur × personnalité)`, peur reçue, panique (1). Peur reçue = max sur les voisins libres à moins du rayon de perception (60 px) de `peurVoisin × 0,6 × peurTransmise(voisin)`. Calcul en deux passes : chaque mouton lit les peurs de l’image précédente (`fearPrev`), donc le résultat ne dépend pas de l’ordre du tableau. Le facteur étant inférieur à 1 (0,78 au plus pour un peureux), la peur s’atténue de voisin en voisin et s’éteint quand le chien s’éloigne. La peur reçue active `flee` comme la peur directe. Ce calcul est **absent du code du professeur** : ligne `// MODIF` de `Sheep.receivedFear`, listée dans l’inventaire. Il ne fait que moduler le poids de flee, comme `fleeDog`.

**Mesures.** File de 5 moutons espacés de 40 px, chien près du premier : peurs 0,714 ; 0,429 ; 0,257 ; 0,154 ; 0,093 (rapport 0,6 à chaque voisin, les deux derniers hors du rayon de peur) ; toutes à 0 après le départ du chien. Aboiement sur le troupeau regroupé, chien à 120 px à l’ouest de son centre (27 à 35 animaux touchés sur 35), à 1 s : direction moyenne de fuite alignée sur « loin du chien » (cosinus 0,91 à 1,0), cohérence des directions 0,67 à 0,96, 86 à 97 % des animaux qui s’éloignent, étalement × 1,0 à × 1,8, centre du troupeau déplacé de +61 à +106 px. Ensuite, les suiveurs plus rapides reviennent vers la place du bélier : à 3 s, le centre reste à +71 à +192 px du point de départ, et revient vers le chien quand le bélier est parti dans l’autre sens (suivi du leader).

## Printemps, saisons, pétales et victoire du niveau (étape 5)

**Saisons.** `Season` (`world/season.js`) décrit un niveau et n’est pas un Vehicle : nom, objectif, nombre de fleurs, clé du record, seuils d’étoiles et palette, lus dans `CONFIG.seasons`. Méthodes : `setup()` (nouvelle manche), `update(dt)`, `show()`, `onFlowerEaten(pos)`, `isWon(rentrés, total)`, `stars(secondes)` et `drawBackground(g)` (décor peint une fois dans un tampon). `Spring extends Season` (`world/spring.js`) : pré de printemps semé de touffes de fleurs (décor fixe), 12 fleurs à brouter (`flowerCount`, réglable), pluie de pétales. Le jeu démarre au printemps ; les autres saisons et le menu viendront aux étapes 6 à 9.

**Pétales.** `Petal extends Vehicle`. Pluie de 30 pétales (`CONFIG.spring.ambientPetals`) qui dérivent avec `wander` (dossier 4, cercle plus petit) et descendent par une **force constante** (`petalFall`, gravité absente du cours : ligne `// MODIF`, dans l’inventaire). Un pétale sorti par le bas repart du haut. Quand un mouton finit de brouter, une gerbe de 8 pétales part de la fleur, avec une vitesse initiale vers l’extérieur, puis s’efface en 1,5 s. Au plus 40 pétales en tout. Ils n’agissent sur aucun animal. Leurs repères de wander ne sont pas dessinés (`drawWanderDebug` vide dans Petal).

**Carte de départ et objectif.** Au début de chaque manche (chargement, R, Rejouer), une carte affiche la saison et son objectif ; la simulation et le chronomètre attendent « Commencer » (bouton ou Espace, qui n’aboie pas à ce moment-là). Le HUD affiche l’objectif en permanence : « Objectif : x / N dans l’enclos ».

**Victoire du niveau.** Écran « Printemps réussi ! » : étoiles (3 sous 90 s, 2 sous 150 s, 1 au-delà, seuils dans `CONFIG.seasons.spring.stars`), temps, record du printemps (clé `…meilleur-temps.printemps`, nouvelle), animaux rentrés, boutons « Rejouer (R) » et « Saison suivante » (désactivé : l’été arrive à l’étape 6). Il masque toujours la carte de départ.

**Broutage : séparation adoucie.** Un mouton qui va vers sa fleur ou la broute passe sa séparation à `CONFIG.flower.grazeSeparationWeight` = 0,3 (`changeWeight` du BehaviorManager), puis revient à `flockWeights.separation` quand il repart. Mesure sur 4 manches de 60 s, 12 fleurs, chien à l’écart : réussite 55 % → 97 %, abandons 15,5 → 0,8 par minute, fleurs mangées 19,3 → 24,5 par minute, temps du choix à la fin 4,5 → 4,2 s. Conséquence corrigée : « Enregistrer les réglages » prend un mouton libre qui ne broute pas, sinon enregistre avec la séparation normale (sans cela, la valeur 0,3 d’un brouteur devenait celle de tout le troupeau à la restauration).

**Difficulté.** Avec 12 fleurs, le troupeau se disperse davantage : le chien scripté du test ne gagne plus qu’une partie de ses manches de 180 s (0 sur 3 dans un passage, avec 24 à 34 animaux rentrés). Le nombre de fleurs et les seuils d’étoiles sont dans CONFIG, à ajuster après des parties réelles.

## Corrections après validation de l’étape 5

**Mode test.** Avec `?test` dans l’adresse, `config.js` suffixe les clés localStorage (records `….test`, réglages `berger-des-saisons.test.behaviors.`). Le test navigateur ouvre toujours la page avec `?test` et efface ces clés à la fin ; il tourne en plus dans un profil Chrome temporaire de Playwright, isolé du navigateur habituel. Un test ne peut donc jamais écrire dans les vrais records.

**Places dans l’enclos.** Vérifié en partie réelle (4 manches jouées par le chien scripté, puis 15 s) : chaque animal rentré est sur sa place (0 à plus de 3 px), places occupées sur toute la hauteur (y de 206 à 514) dans les 3 colonnes du fond. L’entassement visible sur l’ancienne capture venait du test, qui photographiait des animaux téléportés une image plus tôt ; la capture est maintenant prise après 10 s de simulation.

**Commencer replie le panneau** de réglages, qui cachait le haut de l’enclos.

**Historique : correction de `flee`, retirée le 25 novembre 2026 (retour à la copie exacte, sans régression mesurée : voir `verification/non-regression-flee-evade.json`).** `flee` de 1-Seek valait `seek(cible).mult(-1)`, soit `vitesse − désirée` : il inversait la **force**, pas la vitesse désirée. Pour un mouton qui court vers le chien à pleine vitesse, vitesse = désirée et la force de fuite était **nulle** (mesuré : 0,000 ; 0,2 s’il est immobile, de côté ou s’éloigne). `flee` calcule maintenant `désirée = maxSpeed × u(pos − cible)` puis `F = limiter(désirée − vitesse, maxForce)` (lignes `// MODIF`, inventaire). Mesures, 12 aboiements chacune, troupeau en marche :

| | Avant (force inversée) | Après (vitesse désirée inversée) |
| --- | --- | --- |
| Force de fuite d’un mouton qui court vers le chien | 0,000 | 0,2 (maximale), à l’opposé du chien |
| Force d’un mouton qui s’éloigne déjà à pleine vitesse | 0,2 | 0 (il a déjà sa vitesse désirée) |
| Recul à l’aboiement quand le troupeau marchait vers le chien | 41 à 77 px | 72 à 105 px |
| Recul dans les autres cas | 91 à 116 px | 39 à 120 px |

Troupeau au repos : 69 à 111 px avant, 46 à 112 px après. Jouabilité indicative (chien scripté, 3 manches par passage) : 0 victoire sur 3 avant, 3 sur 9 après.

**Test de fuite à l’aboiement.** Distribution sur 40 essais (troupeau en marche) : direction sur une fenêtre d’1 s min 0,32, médiane 0,92 ; cohérence min 0,59, médiane 0,81 ; étalement 56 à 244 px ; recul 26 à 128 px. Le test, troupeau mis au repos juste avant l’aboiement (pour isoler l’aboiement de l’élan et de la limite de `flee`), exige sur 8 essais : direction médiane > 0,65, recul médian > 50 px, cohérence moyenne > 0,5, et au moins 7 essais avec direction > 0,2, recul > 15 px, étalement < 300 px. Trois passages consécutifs : 8 essais conformes sur 8, direction médiane 0,98 à 0,99.

## L’Été : transhumance (étape 6)

**Saisons.** `setSeason(saison)` reconstruit les obstacles (clôture, buissons, obstacles de la saison ; ceux posés par le joueur sont retirés), repeint le décor, change de record et relance une manche. `Season` fournit des valeurs par défaut (celles du printemps) : zone de départ, départ du chien, terrain, places des fleurs, menaces, réglage du bélier, saison suivante. « Saison suivante » mène du printemps à l’été ; l’adresse `?saison=ete` ouvre l’été directement.

**Sentier (Path et follow de 5-3, identiques).** Le bélier suit le sentier (`follow`) au lieu d’errer ; le troupeau le suit par le suivi du leader. `follow` traite le chemin comme fermé : les points ajoutés après la fin du sentier font passer le retour au-delà du bord du pré (x = 1500, y = 950, x = −250). Le segment qui part de la fin du sentier traverse forcément le pré pour en sortir ; en vision IA, `Path.display(returnFrom)` le dessine en pointillés gris discrets, avec la légende « segment de retour du chemin fermé, jamais suivi » (lignes `// MODIF` d’affichage seulement ; `follow` ne change pas). Le bélier ne le suit jamais : arrivé à moins de 30 px de la fin, il passe de `follow` à `wait` = `arrive(fin, 0)` (commutation). Dans le couloir, `follow` ne pousse pas ; le rayon du sentier du bélier est donc de 6 px, pour que `follow` vise presque toujours le point 25 px plus loin. **Le sentier s’arrête 120 px avant la porte** : le bélier y attend, et c’est au chien de le faire entrer puis de ramener traînards et nageurs (aucune victoire sans le chien en 3 manches de 120 s).

**Rivière, roseaux et gué.** Bande d’eau verticale ; dans l’eau, vitesse max × 0,5 et courant vers l’aval (force constante, ligne `// MODIF`) ; le chien est ralenti aussi, sans courant. Les deux rives sont bordées de roseaux (`Reed extends Obstacle`, solides, contrainte de collision), sauf au pont et au **gué** en aval (y de 590 au bas du pré). Mesure (3 manches de 120 s, chien inactif) : 0 traversée ailleurs qu’au pont et au gué.

**Pont et file indienne.** Garde-corps en `Post` (solides). Sur le tablier, commutation : séparation, alignement, cohésion, suivi du bélier, écart, broutage et suivi de la mère s’éteignent, `bridge` s’allume ; évitement, fuite et contrainte des garde-corps restent ; en descendant, le comportement de troupeau revient. Le « mouton précédent » est l’animal juste devant soi quand on range ceux du tablier par x décroissant (ex æquo départagés par le rang dans le troupeau). `arrive(précédent, d)`, essayé d’abord (décision du propriétaire), laissait jusqu’à 5 moutons de front (2 manches sur 5) : selon la règle du propriétaire (plus de 4 de front), on est passé à la **variante** `arrive(point 22 px derrière le précédent dans l’axe du pont, 0)`. La demi-largeur du pont (22 px) laisse au centre d’un mouton ±7 px autour de l’axe ; à 19 px, le bélier restait bloqué devant (`avoidCorrige`). Mesures :

| | `arrive(précédent, d)` (5 manches) | Variante (5 manches) |
| --- | --- | --- |
| Animaux de front (max.) | 1 à 5 | 2 à 3 |
| Traversées par le pont / par le gué | 8 à 22 / 5 à 19 | 17 à 22 / 5 à 8 |

Avec la variante, 1 à 2 de front au plus sur le tablier intérieur (6 manches) ; aux extrémités, plusieurs moutons peuvent se présenter ensemble un instant (bouchon d’entrée, jusqu’à 9, de 0 à 14 % du temps où le pont est occupé). Traversée moyenne du pont : 1,7 à 2,1 s.

**Abeilles.** `Bee extends Vehicle` : `wander` (dossier 4) autour de deux ruches, retour par `arrive` au-delà de 90 px (commutation). Les moutons les fuient dans un rayon de 60 px (× personnalité). La peur garde sa menace : `Sheep.threat` est la position fuie (chien ou abeille) et la peur reçue d’un voisin apporte la menace de ce voisin ; `fleeDog()` fuit donc `this.threat`.

## L’Automne : les loups (étape 7)

**Historique : correction de `evade`, retirée le 25 novembre 2026 comme celle de `flee`.** Le cours valait `pursue(cible).mult(-1)` : force nulle pour un mouton qui court vers le point prédit du loup. `evade` calcule maintenant le point prédit comme `pursue` (20 images d’avance), `désirée = maxSpeed × u(pos − point)`, `F = limiter(désirée − vitesse, maxForce)`. Mesure : vers le point prédit 0,000 → 0,2 (à l’opposé) ; en s’éloignant à pleine vitesse 0,2 → 0. `evadePerfect`, inutilisé dans le jeu, n’est pas modifié.

**Saison.** `Autumn extends Season` : phase 1 « Protégez le troupeau » (compte à rebours de 120 s), la porte de l’enclos bouchée par une barrière de `Post` solides ; phase 2 « Rentrez le troupeau », barrière retirée, loups toujours en chasse. Pertes au HUD ; défaite quand elles atteignent `defeatShare` = 0,35 du troupeau de départ (13 sur 35) ; étoiles selon les pertes (3 sans perte, 2 jusqu’à 2, 1 au-delà), le temps sert de record. Feuilles : `Leaf extends Petal` (Petal reçoit un style ; rien n’est dupliqué).

**Loups.** Une seule classe `Wolf`, rôles dans `CONFIG.wolves.roles` (rayon de peur du chien, isolement minimal de la proie, distance minimale du chien à la proie, fuite après aboiement). Sélection d’action : absent → fuite (aboiement ou chien trop proche, `flee`) → chasse du mouton isolé (`pursuePerfect`, dossier 2) → errance (`wander`, dossier 4, identique : lignes 37 à 64 de `4-Wander/vehicle.js`, citées dans le rapport) → départ avec la proie (`seek` vers le bord), retour 30 s plus tard. Le mouton isolé est celui dont le voisin le plus proche est le plus loin ; jamais le bélier. Les loups subissent la contrainte des piquets et `Enclosure.keepOut` (ligne `// MODIF`) : ils n’entrent jamais dans l’enclos (0 image sur 120 s mesurées).

**Peur des loups.** La menace d’un mouton est désormais l’animal fui (chien, abeille ou loup), avec son rayon de peur ; la propagation existante transmet cette menace. `fleeDog()` fuit le chien et les abeilles avec `flee` et évite un loup avec `evade` (même ligne `// MODIF`, aucune copie).

**Le bélier n’entre que poussé par le chien** (toutes les saisons). Tant que le chien n’est pas dans son rayon de peur, `keepOut` le garde hors de l’enclos ; une fois entré, il est rentré. Sans chien, aucune victoire (test : 150 s en automne, phase 2, et au printemps : 0 image du bélier dans l’enclos).

**Équilibrage** (3 à 5 manches de 300 s au plus ; chien scripté qui s’interpose entre le loup le plus menaçant et sa proie, aboie à portée, puis en phase 2 pousse le bélier puis les traînards) :

| Réglage | Pertes avec chien scripté | Pertes sans chien |
| --- | --- | --- |
| Initial (vitesse 2,6, retour 15 s, peur 160 px) | 8 à 12 | 13 à 18 (2 défaites sur 3, seuil 18) |
| A : vitesse 2,2, retour 30 s, isolement 70/80/140, fuite 2/3/4 s | 4 à 7 | 9 à 10 |
| **B (retenu) : A + peur des loups 220 px, `defeatShare` 0,35, bélier poussé par le chien** | **1 à 5, médiane 2** (3 victoires sur 5) | **10 à 13** (1 défaite sur 4, aucune victoire) |

**Vision IA** (calque « Loups ») : cercle de wander, point prédit de `pursuePerfect` relié au mouton visé, rayon de peur du chien en pointillés avec le nom du rôle.

## Décor animé commun et Hiver (étape 8)

**Décor animé** (`world/scenery.js`, créé par chaque saison, dessiné en p5.js sans image). Tout élément animé est un Vehicle :

| Élément | Classe | Principe |
| --- | --- | --- |
| Arbres | `Tree extends Obstacle` | Vrais obstacles : cercle de rayon r évité par `avoidCorrige` (inchangé), solide pour la contrainte de collision. Le feuillage se balance avec `sin(frameCount)` (3 px), affichage seulement. Feuillage par saison (fleuri, vert, roux, branches nues enneigées). 4 ou 5 arbres par saison, loin des passages. |
| Bergerie | `Sheepfold extends Obstacle` | Toit vu du dessus, au-dessus de l’enclos, dans toutes les saisons ; cercle solide (rayon 45) qui laisse un passage de 49 px jusqu’à la clôture (voir l’étape 9 : tangente à la clôture, elle formait deux coins pièges). |
| Fumée | `SmokePuff extends Petal` | Le style donne une « descente » négative : la bouffée monte en dérivant (wander), grossit et s’efface en 4 s ; une toutes les 0,3 s, 20 au plus. Dessinée en dernier : visible même dans la nuit de l’hiver. |
| Pluie (automne) | `Raindrop extends Petal` | Style lourd et rapide (chute 0,6, vitesse 9), trait incliné ; 120 gouttes. |
| Brouillard (automne) | `FogBank extends Vehicle` | 6 nappes translucides très lentes en wander ; revient par le côté opposé (pas de `boundaries`, qui dessinerait son cadre en vision IA). |
| Neige (hiver) | `Snowflake extends Petal` | Chute lente ; 150 flocons, poussés par le vent. |
| Reflets (hiver) | `Sparkle extends Vehicle` | 18 reflets immobiles sur la glace qui scintillent (`sin`). |
| Ombres | `Light` (utilitaire) | Une seule fonction d’ombre pour tous : décalage dans le repère du pré (même direction de lumière pour tous), opacité et teinte par saison (`CONFIG.seasons.*.shadow`) : marquées en été, pâles en automne, très douces et bleutées en hiver. |

Le vent de l’hiver pousse flocons et fumée par un comportement `wind` ajouté une fois dans `Petal` (ligne `// MODIF`, force nulle hors de l’hiver). **Vision IA** : la case « Décor animé » (cochée par défaut) masque, décochée, fumée, pluie, neige, brouillard, pétales, feuilles, reflets et le balancement des arbres ; les obstacles restent dessinés. La nuit de l’hiver n’est **jamais** dessinée en vision IA.

**Hiver** (`Winter extends Season`, `?saison=hiver`, « Saison suivante » depuis l’automne). Le troupeau part du pâturage de gauche et doit rejoindre la bergerie (l’enclos, étiqueté « BERGERIE ») en traversant la rivière gelée.

- Terrain, centralisé dans `Season.terrainFactors()` et appliqué au mouton, au chien et au loup : glace = force max × 0,4 (on glisse, on tourne mal), congère = vitesse max × 0,6, eau de l’été = vitesse × 0,5 (inchangé).
- Vent en rafales : direction visée tirée toutes les 8 à 12 s, rotation d’au plus 0,6 rad/s, intensité 0,05 × (0,5 à 1, période 3 s). Comportement `wind` du troupeau (ligne `// MODIF`, comme le courant) ; le chien, guidé par le joueur, n’est pas poussé. Flèche et intensité dans le HUD.
- Nuit : calque sombre percé d’un halo de 220 px autour du chien et de 110 px autour d’une lanterne à la porte de la bergerie ; les animaux au loin restent à peine visibles, et un petit repère au bord du halo indique les secteurs (10°) où se trouvent des animaux hors de vue.
- Loup solitaire : `WolfPack` (extrait de l’automne sans changer son comportement) avec un seul Wolf de rôle « prudent », entré après 20 s. Dans la nuit, son corps n’est pas dessiné : seuls ses yeux brillent. Pertes, défaite à `defeatShare` comme en automne ; étoiles selon le temps (120 / 200 s), limitées par les pertes (comme en automne).

**Équilibrage de l’hiver** (chien scripté de l’automne en phase 2 : protège contre le loup, pousse le bélier puis les traînards ; manches de 300 s au plus avec chien, 150 s sans) :

| Loup entré après | Avec chien scripté | Sans chien |
| --- | --- | --- |
| 30 s (première série de 5, puis seconde série de 5) | 3 victoires puis 5 victoires (23 à 184 s), 0 perte | aucune victoire, 0 à 1 perte |
| **20 s (retenu)** | **5 victoires sur 5** (20 à 184 s, médiane 38 s), **0 à 1 perte** | **aucune victoire** (bélier jamais rentré), **0 à 1 perte** |
| 20 s, géométrie finale de l’étape 9 (bergerie déplacée, bande du fond bouchée, troupeau tenu dans le pré, coins solides) | **5 victoires sur 5** (20 à 29 s), **0 perte** | **aucune victoire**, 0 à 2 pertes |

Le chien scripté voit tout le pré : il ne subit pas la nuit, principale difficulté pour un joueur. Le vent peut aussi pousser une partie du troupeau dans l’enclos sans chien (jusqu’à 31 sur 35), mais jamais le bélier.

**Performances** (Chrome headless, rendu logiciel, 60 moutons + 10 agneaux + bélier, tous les effets, loups sur le pré, mesure sur 5 s de boucle réelle) :

| Saison | Images/s | Calcul par image (hors / en vision IA) |
| --- | --- | --- |
| Printemps | 60 | 3,4 / 4,6 ms |
| Été | 60 | 3,9 / 5,0 ms |
| Automne (120 gouttes, 6 nappes, loups) | 60 | 3,7 / 4,8 ms |
| Hiver (150 flocons, nuit, loup) | 60 | 3,7 / 4,9 ms |

(Mesure refaite avec la géométrie finale de l’étape 9 ; la première mesure de l’étape 8 donnait 3,2 à 3,9 ms et 4,8 à 5,4 ms.)

## Accueil, année du berger et bilan (étape 9)

- **Accueil** (sans `?saison` dans l’adresse) : titre, « L’année du berger » et « Choisir une saison » (4 cartes : objectif, record, meilleures étoiles). La scène reste animée derrière ; la simulation attend. Espace n’y démarre rien ; les touches de jeu attendent.
- **Touches 1 à 4** : printemps, été, automne, hiver, directement, avec le troupeau complet (partie libre). Elles marchent partout (sauf dans un champ de saisie).
- **L’année du berger** (`world/campaign.js`, pas un Vehicle) : les quatre saisons à la suite. Le troupeau de chaque saison est fait des survivants de la précédente (moutons et agneaux restants ; le bélier n’est jamais emporté). « Rejouer » reconstruit la saison avec son troupeau d’entrée ; une saison rejouée remplace son résultat. Changer l’effectif au panneau interrompt l’année (partie libre, message). La carte de départ indique « L’année du berger · 2 / 4 » et le troupeau.
- **Transitions** : fondu depuis le noir à l’entrée de chaque saison (animation CSS de 0,9 s, purement visuelle ; la saison change immédiatement, la souris n’est jamais bloquée).
- **Bilan de fin d’année** (après l’hiver, bouton « Bilan de l’année ») : une ligne par saison (sauvés, perdus, temps, étoiles), puis l’année (sauvés en fin d’année sur le troupeau de départ, pertes et temps cumulés, étoiles sur 12). Meilleur bilan (le plus de sauvés, puis le temps total le plus court) gardé dans localStorage, rappelé à l’accueil. Meilleures étoiles de chaque saison gardées sous la clé de son record (« meilleures-etoiles »). En mode `?test`, toutes ces clés sont suffixées `.test`.
- La victoire est signalée une seule fois au sketch (`round.reported`) : meilleures étoiles, puis résultat de l’année.

**Corrections du terrain trouvées en jouant l’année avec le chien scripté.** Une année complète jouée par le chien scripté a montré des animaux coincés hors de portée du chien :

1. La bergerie de l’étape 8, tangente à la clôture, formait deux coins pièges (3 manches sur 3 bloquées) : elle est remontée et réduite (centre y = 88, rayon 45), laissant un passage de 49 px.
2. La bande de 20 px entre le fond de l’enclos et le bord du pré (déjà à l’étape 7 : le même script échoue 4 fois sur 4 avec la version de l’étape 7, servie à part, animaux coincés là) : deux buissons solides bouchent ses deux bouts, et `Enclosure.keepInField` (ligne `// MODIF`, contrainte de position comme les piquets) garde le troupeau et le chien dans le pré, sans quoi ils contournaient les buissons par l’extérieur. Les loups, qui entrent et sortent par les bords, n’y sont pas soumis.
3. Les quatre buissons de coin deviennent solides : avec `keepInField`, deux moutons poussés dans un coin y étaient ramenés au même point et la séparation du cours divisait par zéro (686 avertissements p5 en une série, pile d’appels relevée dans `separation`). Après correction : 0 avertissement sur 19 manches.

Printemps avec le même script : 0 victoire sur 4 (version de l’étape 7) → 3 sur 5 (version finale) ; les traînards restants sont atteignables (agneau collé à la clôture près de sa mère rentrée, mouton contre un bord : le script le pousse du mauvais côté). L’été reste hors de portée de ce chien scripté basique (il ne sait pas faire traverser la rivière aux traînards) : le parcours complet de l’année est vérifié par le test navigateur.

**Automne remesuré** avec la géométrie finale : chien scripté 4 victoires sur 6, 1 à 6 pertes (médiane 2) ; sans chien 7 à 13 pertes, 1 défaite sur 4, aucune victoire ; 0 image de loup dans l’enclos. Sur les 17 manches avec chien mesurées depuis le changement de géométrie, la médiane reste 2 pertes ; une manche à 6 dépasse les 4 et 5 acceptés à l’étape 7.

## Panneau et lecture du debug

Le panneau est en position absolute dans le même conteneur que le canvas, en haut, avec fond à 70 % d’opacité (le troupeau reste visible à travers). Depuis le début de l’étape 3, il est compact : 6 colonnes de curseurs (4 sous 1100 px, 2 sous 760 px), libellé et valeur sur une ligne ; ouvert, il couvre environ 23 % de la hauteur du pré. Les contributions de force sont dessinées à `CONFIG.debug.scale` = 80 (curseur « Longueur des vecteurs », 20 à 300). L’accordéon est replié au départ. À faible largeur il défile dans une hauteur bornée, sans agrandir la zone de jeu. Les événements souris ne mettent la cible à jour que lorsqu’ils proviennent du canvas, jamais du panneau.

**Calques de la vision IA** (après validation de l’étape 4). Une ligne de cases sous les réglages, liée à `CONFIG.debugLayers` : évitement (repères d’`avoidCorrige`), forces du troupeau (vecteurs pondérés et étiquettes de comportement), peur et panique (halo, étiquette « panique »), personnalités (losanges et légende), suivi du bélier (cercle avant, place, trait agneau → mère), enclos et places. Tous sont visibles par défaut **sauf l’évitement**, activable. `avoidCorrige` n’est pas modifié : ses trois tests `Vehicle.debug` restent et reçoivent seulement la condition `&& CONFIG.debugLayers.avoid` (lignes `// MODIF` de l’inventaire). Les autres repères du professeur (cercle de freinage d’arrive, cercle de wander, cadre de boundaries) restent liés à `Vehicle.debug` seul. Les marques de personnalité sont des **losanges** cernés de blanc, pour ne plus se confondre avec les points rouges d’`avoidCorrige`.

**Limite de jeu observée** : un mouton entouré de voisins à moins de 60 px atteint mal sa fleur, car la séparation du dossier 7 pousse à pleine force alors que l’arrive freine près de la fleur ; il abandonne après 6 s et en choisit une autre.

Un agent peut fournir ses étiquettes par `debugLabels()`. Le mouton n’en affiche aucune tant qu’il suit le troupeau, son état par défaut ; il affiche « fuite » seulement quand la force de fuite pondérée est la plus grande de ses contributions (changement de comportement dominant). Le chien utilise les étiquettes par défaut de `DebugView.activeLabels()` : ses comportements actifs, « bords » seulement lorsque le confinement produit une force non nulle. Les contributions restent dessinées individuellement, en bleu pour le trio, rouge pour flee, vert pour arrive et orange pour boundaries.

## Étape 10 prévue : séparation simulation / rendu

Cette étape bonus est **planifiée uniquement**. Le monde conserve ses positions, vitesses, rayons, forces et décisions en coordonnées 2D. Deux renderers, Renderer2D et Renderer3D, liront cet état sans le modifier ; changer de vue ne changera aucun résultat de simulation. Les repères du professeur, actuellement dessinés pendant le calcul, devront être capturés dans une couche de dessin 2D projetée au sol, sans recalculer les comportements ni faire évoluer wander deux fois.

Renderer3D utilisera WEBGL, caméra inclinée à 55° avec suivi lissé du chien et zoom molette. Les dessins 2D du sol seront transformés via rotateX(HALF_PI) puis translate(-width/2, -height/2). Les animaux et obstacles seront des volumes simples orientés selon vel.heading(), avec éclairage ambiant/directionnel et ombres elliptiques. HUD superposé et police loadFont pour les textes WEBGL.

La souris donnera un rayon `r(t) = origine + t × direction`. Pour un plan de normale n passant par p0 : `t = dot(n, p0 − origine) / dot(n, direction)` ; traiter un dénominateur presque nul et une intersection derrière la caméra. Le point obtenu sera converti par l’inverse de la transformation du sol vers (x,y) du monde 2D, utilisé par arrive. Les détails seront commentés et testés à l’implémentation. Budget : ≥45 FPS pour 40 moutons ; simplifier les volumes si nécessaire. **Mise à jour du propriétaire (25 novembre 2026)** : l’étape 10 sera une version 3D dans un dossier séparé, décrite après l’étape 9 ; les touches 1 à 4 restent aux saisons, sans conflit.

## Comparaison systématique

`scripts/compare-prof.sh` extrait chaque méthode/fonction copiée selon `verification/sources.json`, compare avec le fichier de prof-buffa en lecture seule et imprime les vrais diffs sans filtrer les lignes supprimées. Il vérifie aussi l’égalité avec le rapport approuvé. Chaque ligne ajoutée/remplacée doit porter `// MODIF :` ; une suppression sans contrepartie est refusée. Un diff montre nécessairement aussi l’ancienne ligne retirée : cette ligne du professeur n’est pas modifiée pour lui ajouter un marqueur.

La correction de diamètre est purement visuelle. Les autres changements dans vehicle.js à l’étape 1 sont des annotations ligne par ligne des adaptations déjà autorisées à l’étape 0. Les lignes non annotées des méthodes copiées demeurent identiques.

## Cercle d’entrée devant la porte (finition)

`Enclosure.entryCenter()` est à `entryOffset` = 50 px devant le milieu de la porte, rayon `entryRadius` = 70 px (`CONFIG.enclosure`). À chaque préparation, `Sheep.updateEntry()` : si la porte est ouverte (`Season.gateOpen()`, fausse en automne pendant la protection) et que l’animal est dans le cercle (marge de 20 px pour en sortir), seuls `enter` = `arrive(enclosure.backPoint(), 0)` (dossier 3, fond de l’enclos face à la porte), `separation`, `avoid` et `boundaries` restent actifs ; la fuite, la peur et le troupeau sont coupés et rallumés à la sortie du cercle. Le déplacement reste fait par les forces (aucune téléportation) ; l’entrée dans le rectangle commute ensuite sur `place` comme avant. `Ram.canEnter()` limite le cercle au bélier poussé (chien dans son rayon de peur), comme la contrainte `keepOut`. Les lignes `// MODIF` ne portent que sur `activate`/`deactivate`. En vision IA (calque « enclos »), le cercle en pointillés et sa flèche vers le fond.

## Inventaire exact des lignes MODIF

Généré par `tools/modif_inventory.py` : 96 lignes.

- `path.js:15` — `display(returnFrom) { // MODIF : affichage seulement ; si returnFrom est donné, les segments qui suivent ce point (retour du chemin fermé) sont dessinés en pointillés gris.`
- `path.js:18` — `const shown = returnFrom === undefined ? this.points : this.points.slice(0, returnFrom + 1); // MODIF : affichage seulement, points du sentier visible.`
- `path.js:19` — `const close = returnFrom === undefined ? CLOSE : undefined; // MODIF : affichage seulement, sentier ouvert quand le retour est dessiné à part.`
- `path.js:26` — `for (const v of shown) { // MODIF : affichage seulement (this.points sans returnFrom).`
- `path.js:29` — `endShape(close); // MODIF : affichage seulement (CLOSE sans returnFrom).`
- `path.js:36` — `for (const v of shown) { // MODIF : affichage seulement (this.points sans returnFrom).`
- `path.js:39` — `endShape(close); // MODIF : affichage seulement (CLOSE sans returnFrom).`
- `path.js:40` — `if (returnFrom !== undefined) { // MODIF : affichage seulement, segment de retour du chemin fermé (jamais suivi).`
- `path.js:41` — `drawingContext.setLineDash([4, 6]); // MODIF : affichage seulement, pointillés.`
- `path.js:42` — `stroke(120, 120, 120, 110); // MODIF : affichage seulement, gris discret.`
- `path.js:43` — `beginShape(); // MODIF : affichage seulement.`
- `path.js:44` — `for (let i = returnFrom; i <= this.points.length; i++) vertex(this.points[i % this.points.length].x, this.points[i % this.points.length].y); // MODIF : affichage seulement, retour jusqu’au premier point.`
- `path.js:45` — `endShape(); // MODIF : affichage seulement.`
- `path.js:46` — `drawingContext.setLineDash([]); // MODIF : affichage seulement, trait plein rétabli.`
- `path.js:47` — `} // MODIF : affichage seulement.`
- `vehicle.js:20` — `function findProjectionObstacle(pos, a, b) { // MODIF : nom distinct ; autre convention des arguments.`
- `vehicle.js:78` — `// MODIF : état commun nécessaire aux méthodes réunies et au gestionnaire.`
- `vehicle.js:79` — `this.rayonZoneDeFreinage = CONFIG.vehicle.slowRadius; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:80` — `this.distanceCercle = 150; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:81` — `this.wanderRadius = 50; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:82` — `this.wanderTheta = 0; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:83` — `this.displaceRange = 0.3; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:84` — `this.perceptionRadius = 25; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:85` — `this.alignWeight = 1.5; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:86` — `this.cohesionWeight = 1; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:87` — `this.separationWeight = 2; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:88` — `this.boundariesWeight = CONFIG.weights.boundaries; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:89` — `this.avoidWeight = CONFIG.weights.avoid; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:90` — `this.boundariesX = 0; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:91` — `this.boundariesY = 0; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:92` — `this.boundariesWidth = width; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:93` — `this.boundariesHeight = height; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:94` — `this.boundariesDistance = CONFIG.boundariesDistance; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:95` — `this.behaviors = new BehaviorManager(this); // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:96` — `this.maxSpeed = CONFIG.vehicle.maxSpeed; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:97` — `this.maxForce = CONFIG.vehicle.maxForce; // MODIF : initialiser les dépendances réunies dans Vehicle.`
- `vehicle.js:102` — `seekOriginal(target) { // MODIF : nom distinct pour conserver les deux versions.`
- `vehicle.js:160` — `circle(target.x, target.y, this.rayonZoneDeFreinage * 2); // MODIF : affichage seulement, l’algorithme ne change pas.`
- `vehicle.js:193` — `if (Vehicle.debug) { // MODIF : dessins uniquement en vision IA.`
- `vehicle.js:194` — `push(); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:195` — `this.drawVector(target.pos, target.vel.copy().mult(10), "red"); // MODIF : couleur requise par drawVector du dossier 6.`
- `vehicle.js:196` — `pop(); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:197` — `} // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:217` — `if (Vehicle.debug) { // MODIF : isolation du dessin de prédiction.`
- `vehicle.js:218` — `push(); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:219` — `fill("green"); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:220` — `circle(targetAhead.x, targetAhead.y, 16); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:221` — `pop(); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:222` — `} // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:289` — `if (Vehicle.debug && showInterception) { // MODIF : respecter la vision IA.`
- `vehicle.js:490` — `if (Vehicle.debug) { // MODIF : drapeau commun de vision IA.`
- `vehicle.js:491` — `push(); // MODIF : isoler les styles du debug.`
- `vehicle.js:508` — `pop(); // MODIF : restaurer les styles du debug.`
- `vehicle.js:523` — `avoid(obstacles, vehicules = []) { // MODIF : véhicules passés explicitement, sans globale.`
- `vehicle.js:641` — `if (Vehicle.debug && CONFIG.debugLayers.avoid) { // MODIF : isoler les dessins et ajouter le repère ahead2 demandé ; calque « évitement » de la vision IA.`
- `vehicle.js:642` — `push(); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:643` — `this.drawVector(this.pos, ahead, "yellow"); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:644` — `this.drawVector(this.pos, ahead2, "purple"); // MODIF : adaptation visuelle.`
- `vehicle.js:645` — `pop(); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:646` — `} // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:667` — `if (Vehicle.debug && CONFIG.debugLayers.avoid) { // MODIF : isoler les points et la zone du debug ; calque « évitement » de la vision IA.`
- `vehicle.js:668` — `push(); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:671` — `fill("lightblue"); // MODIF : adaptation visuelle demandée.`
- `vehicle.js:680` — `pop(); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:681` — `} // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:699` — `if (Vehicle.debug && CONFIG.debugLayers.avoid) { // MODIF : force visible uniquement en vision IA, calque « évitement ».`
- `vehicle.js:700` — `push(); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:701` — `this.drawVector(obstacleLePlusProche.pos, force, "yellow"); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:702` — `pop(); // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:703` — `} // MODIF : isoler les dessins du debug, sans changer la force.`
- `vehicle.js:854` — `// MODIF : propriétés corrigées ci-dessous : maxspeed/velocity/maxforce → maxSpeed/vel/maxForce.`
- `vehicle.js:856` — `steer.mult(this.maxSpeed); // MODIF : corriger le nom de propriété du cours.`
- `vehicle.js:857` — `steer.sub(this.vel); // MODIF : corriger le nom de propriété du cours.`
- `vehicle.js:858` — `steer.limit(this.maxForce); // MODIF : corriger le nom de propriété du cours.`
- `vehicle.js:972` — `// MODIF : somme retournée, sans application ; orchestration par BehaviorManager.`
- `vehicle.js:973` — `return alignment.add(cohesion).add(separation).add(boundaries).add(avoid).limit(this.maxForce); // MODIF : retourner la somme sans appliquer les forces.`
- `entities/obstacle.js:7` — `super(x, y); // MODIF : Obstacle hérite de Vehicle, qui crée la position (createVector(x, y)).`
- `entities/obstacle.js:10` — `this.maxSpeed = 0; // MODIF : immobile tant qu’aucune force ne le déplace.`
- `entities/petal.js:21` — `this.behaviors.add('fall', () => createVector(0, c.petalFall), 1); // MODIF : descente constante des pétales (gravité), absente du code du professeur.`
- `entities/petal.js:23` — `this.behaviors.add('wind', () => (season.wind ? season.wind.copy().mult(c.windCarry || 0) : createVector(0, 0)), 1); // MODIF : vent de l’hiver (force constante), absent du code du professeur.`
- `entities/sheep.js:63` — `this.behaviors.add('current', () => createVector(0, CONFIG.summer.current), w.current); // MODIF : courant de la rivière (force constante vers l’aval), absent du code du professeur.`
- `entities/sheep.js:65` — `this.behaviors.add('wind', () => season.wind.copy(), w.wind); // MODIF : vent de l’hiver (force constante), absent du code du professeur.`
- `entities/sheep.js:87` — `this.behaviors.deactivate('enter'); // MODIF : activation des poids, l’animal sort du cercle d’entrée.`
- `entities/sheep.js:88` — `for (const name of this.suspended) this.behaviors.activate(name); // MODIF : activation des poids, comportements d’avant le cercle rallumés.`
- `entities/sheep.js:101` — `this.behaviors.deactivate(behavior.name); // MODIF : activation des poids, fuite, peur et troupeau coupés dans le cercle d’entrée.`
- `entities/sheep.js:103` — `this.behaviors.activate('enter'); // MODIF : activation des poids, arrive vers le fond de l’enclos.`
- `entities/sheep.js:131` — `const transmitted = other.fearPrev * CONFIG.fearPropagation * other.traits.fearTransmit; // MODIF : propagation de la peur entre voisins, absente du code du professeur.`
- `entities/sheep.js:282` — `return (this.threat.isPredator ? this.evade(this.threat) : this.flee(this.threat.pos)).mult(this.fear); // MODIF : force proportionnelle à la proximité de la menace (flee du chien ou d’une abeille, evade d’un loup), demandée par le propriétaire ; absente du code du professeur.`
- `entities/sheep.js:289` — `leaderFollowing(leader, snakeHead = null) { // MODIF : nom distinct ; choisit le comportement actif au lieu d’appliquer la force.`
- `entities/sheep.js:321` — `this.evadeFrontForce = fleeForce; // MODIF : force mémorisée puis retournée au BehaviorManager, au lieu de applyForce.`
- `entities/sheep.js:322` — `this.behaviors.activate('evadeFront').deactivate('followLeader'); // MODIF : commutation de comportements au lieu d’appliquer la force.`
- `entities/sheep.js:340` — `this.followLeaderForce = arriveForce; // MODIF : force mémorisée puis retournée au BehaviorManager, au lieu de applyForce.`
- `entities/sheep.js:341` — `this.behaviors.activate('followLeader').deactivate('evadeFront'); // MODIF : commutation de comportements au lieu d’appliquer la force.`
- `world/enclosure.js:102` — `animal.pos.set(post.pos.x + out.x, post.pos.y + out.y); // MODIF : contrainte de collision sur les piquets (écart à la règle « mouvement par forces seulement », comme edges()).`
- `world/enclosure.js:117` — `if (k === 0) p.x = left; else if (k === 1) p.x = right; else if (k === 2) p.y = top; else p.y = bottom; // MODIF : contrainte de position, les loups restent hors de l’enclos (écart à « mouvement par forces seulement », comme edges()).`
- `world/enclosure.js:126` — `vehicle.pos.set(constrain(vehicle.pos.x, r, width - r), constrain(vehicle.pos.y, r, height - r)); // MODIF : contrainte de position, le troupeau et le chien restent dans le pré (écart à « mouvement par forces seulement », comme edges()).`

## Restauration pédagogique autorisée — 25 novembre 2026
Seuls flee et evade ont été recopiés exactement depuis prof-buffa/1-Seek/vehicle.js et prof-buffa/2-PursueEvade/vehicle.js. Sauvegarde préalable : verification/avant-restauration/vehicle.js et rapport précédent. Comparaison : 60 groupes réussis avant, 60 après ; zéro erreur et avertissement après restauration. Suite existante sur Live Server : quatre saisons, agents, contrôles, campagne et stockage couverts ; ne prouve pas la jouabilité humaine de l’hiver. Audits : 24 extraits identiques, 14 adaptations restantes, SHA-256 conforme. Analyse des versions Vehicle et classement historique des 16 adaptations : verification/analyse-vehicle.md. BehaviorManager : provenance originale non confirmée. Aucun autre changement de code pédagogique autorisé ou réalisé. Prochaine action : tests déterministes de placement hivernal et équilibrage externe, sans changer les formules restaurées.

## Placement hivernal et série de référence — 25 novembre 2026
freeSpot sécurisé, dispersion circulaire et six groupes complets ou refus explicite. 30 simulations avec pilote et 30 sans : aucune victoire, toutes par tempête ; aucune erreur console. Non-régression : 60 groupes réussis. Résultats, définitions et limites dans verification/rapport-hiver-placement.md. L’hiver reste en cours, pas de migration 3D. Aucun extrait pédagogique modifié ; 24 identiques protégés par le contrôle existant. Recherche historique locale prof-buffa (-G class/function BehaviorManager) : aucun original retrouvé ; provenance non confirmée. Prochaine action : mesures de regroupement global et collisions puis variantes de pilote et paramètres externes.
