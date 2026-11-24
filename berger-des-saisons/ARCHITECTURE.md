# Architecture — Le Berger des Saisons

## Périmètre et moteur

Étape 0 : JavaScript classique, p5.js en mode global, aucune compilation ni ressource réseau à l’exécution. `index.html` charge les bibliothèques locales, CONFIG, BehaviorManager, Vehicle, Path, DebugView, UI puis sketch. Un seul fichier déclare Vehicle. Les dossiers `world/`, `entities/` et `assets/` sont réservés aux étapes suivantes.

Le canvas logique mesure 1280 × 720 ; le CSS ajuste son affichage sans modifier le repère. Le fond est un dessin immobile pré-rendu, pas un ensemble d’objets mobiles. Le repère souris est une donnée de pilotage `p5.Vector`. Tous les futurs animaux, obstacles, fleurs et particules seront des Vehicle ou sous-classes. Les éléments immobiles sans locomotion, tels que Path, UI et le gestionnaire de saison, ne sont pas des véhicules.

```mermaid
classDiagram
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

Classes prévues, **non implémentées à l’étape 0** : Dog, Sheep, Wolf, Bee, Obstacle, Flower héritent de Vehicle ; Ram et Lamb héritent de Sheep. Spring, Summer, Autumn, Winter héritent de Season. Une classe par fichier, en conservant les noms de fichiers explicitement demandés, notamment `behaviorManager.js` et `debugView.js`.

## Flux et gestionnaire dynamique

`draw()` dessine le fond et le repère, met à jour les réglages, appelle `vehicle.applyBehaviors()` puis `update()`, et dessine le véhicule et ses forces mémorisées. Le gestionnaire appelle chaque fonction active avec le véhicule comme `this`, copie sa force, la pondère, puis borne la somme :

`F = limiter(Σ wᵢ Fᵢ, maxForce)` → `applyForce(F)` → `acc += F` → `vel += acc` → `limiter(vel, maxSpeed)` → `pos += vel` → `acc = 0`.

Les vitesses et forces sont exprimées par image, comme dans le cours. La pause suspend le calcul et l’intégration. La désactivation d’un comportement ne freine pas magiquement le véhicule : sans force, il poursuit sa trajectoire. R réinitialise la position, la vitesse et la cible, sans effacer les réglages.

`save(name)` écrit `{version: 1, behaviors: [{name, weight, active}]}`. `load(name)` valide tout le document avant de modifier les entrées existantes ; les comportements absents de la combinaison chargée sont désactivés. Aucun code n’est enregistré dans JSON. Stockage refusé, JSON invalide, doublons ou comportement inconnu donnent un résultat `{ok: false, message}`, sans mutation partielle. Les fonctions doivent être enregistrées au préalable avec `add`.

## Provenance et formules

Notation : p = position, v = vitesse, V = maxSpeed, F = maxForce, u = direction unitaire. La règle de copie prime sur les optimisations locales : les `dist()`, copies de vecteurs et constantes dans les méthodes du cours restent conservés.

| Méthodes / fonction | Source dans prof-buffa | Formule ou rôle |
| --- | --- | --- |
| seekOriginal | 1-Seek/vehicle.js | limiter(V × u(cible − p) − v, F) |
| flee | 1-Seek/vehicle.js | −seekOriginal(cible), inversion exacte du cours |
| seek, arrive(target, d) | 3-Arrival/vehicle.js | arrive appelle seek avec arrival=true ; vitesse désirée = map(distance, d, rayonFreinage, 0, V) dans le rayon, sinon V ; force = désirée − v, limitée |
| pursue, evade | 2-PursueEvade/vehicle.js | q = cible.pos + 20 × cible.vel ; seek(q), puis inversion pour evade |
| computePerfectInterceptionPoint | 2-PursueEvade/vehicle.js | Loi des sinus : sin(angle poursuivant) = rapport des vitesses × sin(angle cible) ; anticipation avec replis et bornes d’origine |
| pursuePerfect, evadePerfect | 2-PursueEvade/vehicle.js | seek du point d’interception calculé, ou son opposé |
| wander | 4-Wander/vehicle.js | centre = p + distanceCercle × u(v) ; cible = centre + rayon × (cos θ, sin θ) ; limiter(cible − p, F), angle perturbé |
| drawWanderDebug, drawArrow (méthode) | 4-Wander/vehicle.js | Repères du cercle, cible, vitesse et force de wander ; aucun déplacement |
| follow | 5-3-PathFollowingComplex/vehicle.js | prediction = p + 25 × u(v) ; projection sur tous les segments du chemin fermé ; cible avancée de 25 px ; seek hors du couloir, zéro dedans |
| findProjection | 5-3-PathFollowingComplex/vehicle.js | a + u(b−a) × ((p−a) · u(b−a)) |
| Path | 5-3-PathFollowingComplex/path.js | Liste points, addPoint et affichage fermé ; radius = demi-largeur |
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
| drawArrow (fonction globale) | 2-PursueEvade/vehicle.js | Dépendance graphique exacte de pursuePerfect ; distincte de this.drawArrow |

## Choix entre versions

- `seek` principal est celui du dossier 3 pour que `arrive(target, d)` conserve son appel exact. Le `seek` du dossier 1 est nommé `seekOriginal` et `flee` y est raccordé.
- `separate` du dossier 6 et `separation` du dossier 7 coexistent ; aucun mélange de leurs calculs.
- `avoid` et `boundaries` sont ceux du dossier 6. `flock` les résout donc dans Vehicle ; son assemblage de forces est conservé, mais les variantes de ces deux méthodes du dossier 7 ne sont pas importées, conformément à la priorité des sources indiquées. Les futurs animaux utiliseront explicitement `avoidCorrige` dans leur gestionnaire.
- Le Path à points, `follow` et sa fonction de projection viennent tous de **5-3**, conformément à la dernière décision. Le corps de `findProjection` est identique. La fonction du dossier 6 est également conservée sous `findProjectionObstacle`, sans utilisation par `follow`.
- Les propriétés géométriques et la traînée du constructeur du dossier 6 sont conservées exactement. Les propriétés nécessaires aux autres méthodes et `this.behaviors` sont ajoutées. La scène utilise `update` du dossier 3 ; elle ne dessine pas de traînée et n’active pas la durée de vie du dossier 6.
- Les paramètres réglables du socle sont dans CONFIG. Les constantes internes des méthodes copiées restent littérales pour respecter la priorité de fidélité.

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

`avoid([])` suppose un obstacle et ne doit pas être appelé sur une liste vide ; `avoidCorrige([])` renvoie déjà zéro. Le `flock` importé appelle `avoid` : cette méthode combinée reste disponible pour comparaison avec un obstacle, tandis que les futurs moutons composeront leurs forces individuellement dans BehaviorManager. Le test de bibliothèque utilise un obstacle valide.

`separation` du dossier 7 ne protège pas explicitement les centres confondus ; cette situation demandera une vérification lors de l’étape 1, sans réécriture anticipée. Un Path doit comporter des segments valides avant l’appel de follow. `arrive(target, d)` conserve aussi l’interpolation non bornée du cours et le cercle de debug dessiné avec le rayon passé comme diamètre. Ces particularités sont documentées, sans correction silencieuse.

## Inventaire exact des lignes MODIF

- `vehicle.js:20` — `function findProjectionObstacle(pos, a, b) { // MODIF : nom distinct ; autre convention des arguments.`
- `vehicle.js:78` — `// MODIF : état commun nécessaire aux méthodes réunies et au gestionnaire.`
- `vehicle.js:102` — `seekOriginal(target) { // MODIF : nom distinct pour conserver les deux versions.`
- `vehicle.js:127` — `return this.seekOriginal(target).mult(-1); // MODIF : raccordement au seek original du dossier 1.`
- `vehicle.js:193` — `if (Vehicle.debug) { // MODIF : dessins uniquement en vision IA.`
- `vehicle.js:195` — `this.drawVector(target.pos, target.vel.copy().mult(10), "red"); // MODIF : couleur requise par drawVector du dossier 6.`
- `vehicle.js:217` — `if (Vehicle.debug) { // MODIF : isolation du dessin de prédiction.`
- `vehicle.js:289` — `if (Vehicle.debug && showInterception) { // MODIF : respecter la vision IA.`
- `vehicle.js:490` — `if (Vehicle.debug) { // MODIF : drapeau commun de vision IA.`
- `vehicle.js:491` — `push(); // MODIF : isoler les styles du debug.`
- `vehicle.js:508` — `pop(); // MODIF : restaurer les styles du debug.`
- `vehicle.js:523` — `avoid(obstacles, vehicules = []) { // MODIF : véhicules passés explicitement, sans globale.`
- `vehicle.js:641` — `if (Vehicle.debug) { // MODIF : isoler les dessins et ajouter le repère ahead2 demandé.`
- `vehicle.js:644` — `this.drawVector(this.pos, ahead2, "purple"); // MODIF : adaptation visuelle.`
- `vehicle.js:667` — `if (Vehicle.debug) { // MODIF : isoler les points et la zone du debug.`
- `vehicle.js:671` — `fill("lightblue"); // MODIF : adaptation visuelle demandée.`
- `vehicle.js:699` — `if (Vehicle.debug) { // MODIF : force visible uniquement en vision IA.`
- `vehicle.js:854` — `// MODIF : propriétés corrigées ci-dessous : maxspeed/velocity/maxforce → maxSpeed/vel/maxForce.`
- `vehicle.js:972` — `// MODIF : somme retournée, sans application ; orchestration par BehaviorManager.`
