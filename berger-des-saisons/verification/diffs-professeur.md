# Comparaison avec prof-buffa

Rapport reproductible : `python3 berger-des-saisons/tools/compare_sources.py --check`.

Les commentaires de provenance placés au-dessus des méthodes sont exclus de la comparaison. Tous les autres écarts, y compris les commentaires MODIF, sont affichés.

Bilan : **31 éléments identiques**, **10 éléments adaptés**.

## seekOriginal

Source : `1-Seek/vehicle.js`, lignes 86 à 105. SHA-256 de l’extrait : `e8603ba614d3f4e30f1a050da5ff325d19d69c64faeea7dd653625ef4048407b`.

```diff
--- prof-buffa/1-Seek/vehicle.js
+++ berger-des-saisons/vehicle.js
@@ -1,4 +1,4 @@
-  seek(target) {
+  seekOriginal(target) { // MODIF : nom distinct pour conserver les deux versions.
  
     // on calcule la direction vers la cible : la vitesse DESIREE
     // C'est l'ETAPE 1 (action : se diriger vers une cible)
```

## flee

Source : `1-Seek/vehicle.js`, lignes 108 à 111. SHA-256 de l’extrait : `840fba25fb3a0588d0f306e54d5094bd901df6acc693247530ddaa0a27bb7838`.

**Identique — diff vide.**

## arrive

Source : `3-Arrival/vehicle.js`, lignes 177 à 182. SHA-256 de l’extrait : `8a80b539eaad34ec715a1326aed64710f381f46b4b3341f7a7f46a541db02105`.

**Identique — diff vide.**

## seek

Source : `3-Arrival/vehicle.js`, lignes 188 à 233. SHA-256 de l’extrait : `4d7be4ddfe122a0b53c4448a334f07d56064c38ed44f28def2ab6ec8ec3fa51b`.

**Identique — diff vide.**

## pursue

Source : `2-PursueEvade/vehicle.js`, lignes 46 à 77. SHA-256 de l’extrait : `f2567e1392c524b169b334fc75a923e3972e2530f9ba5503b292731b5a953244`.

**Identique — diff vide.**

## evade

Source : `2-PursueEvade/vehicle.js`, lignes 82 à 86. SHA-256 de l’extrait : `a9ad9209d57bd107dffc84f252f90ee0bf31c4de78fc3ce509e0d4c27c689149`.

**Identique — diff vide.**

## computePerfectInterceptionPoint

Source : `2-PursueEvade/vehicle.js`, lignes 93 à 134. SHA-256 de l’extrait : `d51ea79b2bb1b5cc57a73596d38d630e473fb6b5762a8b3bf380a34093dffd12`.

**Identique — diff vide.**

## pursuePerfect

Source : `2-PursueEvade/vehicle.js`, lignes 139 à 168. SHA-256 de l’extrait : `cd69928985787677dc91f2a65b0d2a38a423803592f98ef623474c088ecafab0`.

**Identique — diff vide.**

## evadePerfect

Source : `2-PursueEvade/vehicle.js`, lignes 174 à 176. SHA-256 de l’extrait : `c4a967b0dae8e2b0e5e6340dcfca11e3b92a94035dbe229d9e52aa0bbc3ad047`.

**Identique — diff vide.**

## wander

Source : `4-Wander/vehicle.js`, lignes 37 à 64. SHA-256 de l’extrait : `3564d5c6be45d28c4ffa8027f8ee04ddbb30d9fd7daa6d693ea0184c6bbe11e7`.

**Identique — diff vide.**

## drawWanderDebug

Source : `4-Wander/vehicle.js`, lignes 66 à 109. SHA-256 de l’extrait : `8a7cc196bc28a118cfaef6acac133dd83061fa7587e180721b111000394e82dc`.

**Identique — diff vide.**

## drawArrow

Source : `4-Wander/vehicle.js`, lignes 111 à 126. SHA-256 de l’extrait : `b1acd3e7ca6b256be0a6b94f9d822afc3f87a8ceaa808acc378d76c369109425`.

**Identique — diff vide.**

## follow

Source : `5-3-PathFollowingComplex/vehicle.js`, lignes 80 à 175. SHA-256 de l’extrait : `ac29cc3139020335ff2f2ff1e25cfe2e994f1ef2b9082f9f72e3d280ff109c01`.

**Identique — diff vide.**

## avoid

Source : `6-ObstacleAvoidance/vehicle.js`, lignes 69 à 173. SHA-256 de l’extrait : `913786a5362419950883fe7c7c4108182cdf7f7b940121c57e48197865ae15eb`.

```diff
--- prof-buffa/6-ObstacleAvoidance/vehicle.js
+++ berger-des-saisons/vehicle.js
@@ -1,4 +1,4 @@
-  avoid(obstacles) {
+  avoid(obstacles, vehicules = []) { // MODIF : véhicules passés explicitement, sans globale.
     // TODO
 
 
```

## avoidCorrige

Source : `6-ObstacleAvoidance/vehicle.js`, lignes 175 à 250. SHA-256 de l’extrait : `c0bd97d4b2feba829bcda415a84bed3ad9fbed700f8d99997f7b44518be0bd36`.

**Identique — diff vide.**

## boundaries

Source : `6-ObstacleAvoidance/vehicle.js`, lignes 295 à 341. SHA-256 de l’extrait : `cebf52f77665cca285fde77ccdc9ecbbe2a739a6c1836ee2ff17c9fb51afd394`.

**Identique — diff vide.**

## getObstacleLePlusProche

Source : `6-ObstacleAvoidance/vehicle.js`, lignes 344 à 359. SHA-256 de l’extrait : `19086317c9901472a4d167dfcea720b6f19dabbb74fb65c24c75c03bb60f0249`.

**Identique — diff vide.**

## getVehiculeLePlusProche

Source : `6-ObstacleAvoidance/vehicle.js`, lignes 361 à 377. SHA-256 de l’extrait : `b21842796659d3fc05620feaa24e9b37b1f334185537e1d24899004f693e5e90`.

**Identique — diff vide.**

## getClosestObstacle

Source : `6-ObstacleAvoidance/vehicle.js`, lignes 380 à 392. SHA-256 de l’extrait : `c47f8c305045c4497541c4352410495dec96cb3225a8f4cb8de0204a0a313acc`.

**Identique — diff vide.**

## separate

Source : `6-ObstacleAvoidance/vehicle.js`, lignes 441 à 473. SHA-256 de l’extrait : `3893d434af3aa4765af9ac31a337c5e47cd203094aa3e0e363b394ca397038cd`.

```diff
--- prof-buffa/6-ObstacleAvoidance/vehicle.js
+++ berger-des-saisons/vehicle.js
@@ -24,10 +24,11 @@
     // si la force de répulsion est supérieure à 0
     if (steer.mag() > 0) {
       // On implemente : Steering = Desired - Velocity
+      // MODIF : propriétés corrigées ci-dessous : maxspeed/velocity/maxforce → maxSpeed/vel/maxForce.
       steer.normalize();
-      steer.mult(this.maxspeed);
-      steer.sub(this.velocity);
-      steer.limit(this.maxforce);
+      steer.mult(this.maxSpeed); // MODIF : corriger le nom de propriété du cours.
+      steer.sub(this.vel); // MODIF : corriger le nom de propriété du cours.
+      steer.limit(this.maxForce); // MODIF : corriger le nom de propriété du cours.
     }
     return steer;
   }
```

## drawVector

Source : `6-ObstacleAvoidance/vehicle.js`, lignes 576 à 590. SHA-256 de l’extrait : `452f6619a5ce0d4e9006e118b5afd88ab09e6d8d3ce30c38dec1eb5648548a35`.

**Identique — diff vide.**

## align

Source : `7-Boids/boids.js`, lignes 213 à 232. SHA-256 de l’extrait : `ac9573087cf622786c682f011105657737c2babf74def78822f02453139452b7`.

**Identique — diff vide.**

## separation

Source : `7-Boids/boids.js`, lignes 234 à 256. SHA-256 de l’extrait : `025976f3f09614f8dfb2686d5c5ed88cb55148d764efdfff7815493f634fb1e1`.

**Identique — diff vide.**

## cohesion

Source : `7-Boids/boids.js`, lignes 258 à 280. SHA-256 de l’extrait : `59af249a9191bcaa4aff37ec126faf0d9d6dd22629f134e204fa2f22d9c98fc5`.

**Identique — diff vide.**

## flock

Source : `7-Boids/boids.js`, lignes 69 à 88. SHA-256 de l’extrait : `e5dc76965f6e37a0ae16742586fd37e49692336ba6bb8a8043fad6ccaade5e70`.

```diff
--- prof-buffa/7-Boids/boids.js
+++ berger-des-saisons/vehicle.js
@@ -12,9 +12,6 @@
     separation.mult(this.separationWeight);
     boundaries.mult(this.boundariesWeight);
 
-    this.applyForce(alignment);
-    this.applyForce(cohesion);
-    this.applyForce(separation);
-    this.applyForce(boundaries);
-    this.applyForce(avoid);
+    // MODIF : somme retournée, sans application ; orchestration par BehaviorManager.
+    return alignment.add(cohesion).add(separation).add(boundaries).add(avoid).limit(this.maxForce); // MODIF : retourner la somme sans appliquer les forces.
   }
```

## applyForce

Source : `3-Arrival/vehicle.js`, lignes 235 à 237. SHA-256 de l’extrait : `4d23e8e8afe21680c11692dcd8e2e418b972a97beab6217159cdab33c0b0a0c3`.

**Identique — diff vide.**

## update

Source : `3-Arrival/vehicle.js`, lignes 239 à 244. SHA-256 de l’extrait : `6765568d15a39f8c803a15994fc5f40e41703c6846585eb93abd9c6f7f4c8e9c`.

**Identique — diff vide.**

## findProjection (fonction)

Source : `5-3-PathFollowingComplex/vehicle.js`, lignes 350 à 360. SHA-256 de l’extrait : `45054ed0bcf990a00f7510de7122f8577af173d240b23f4563ed09842b7df27f`.

**Identique — diff vide.**

## findProjectionObstacle (fonction)

Source : `6-ObstacleAvoidance/vehicle.js`, lignes 7 à 15. SHA-256 de l’extrait : `feaf35d8a5d98dc868cd8c97ec9a817ffb2ed7812b1cc8e3105f6be192647916`.

```diff
--- prof-buffa/6-ObstacleAvoidance/vehicle.js
+++ berger-des-saisons/vehicle.js
@@ -1,4 +1,4 @@
-function findProjection(pos, a, b) {
+function findProjectionObstacle(pos, a, b) { // MODIF : nom distinct ; autre convention des arguments.
   let v1 = p5.Vector.sub(a, pos);
   let v2 = p5.Vector.sub(b, pos);
   v2.normalize();
```

## constructor

Source : `6-ObstacleAvoidance/vehicle.js`, lignes 20 à 47. SHA-256 de l’extrait : `c135ac5b90e24dba6045eaf03988d59bc4a9df295ccc0b23f6a803bca8be8052`.

```diff
--- prof-buffa/6-ObstacleAvoidance/vehicle.js
+++ berger-des-saisons/vehicle.js
@@ -25,4 +25,24 @@
     this.pathMaxLength = 30;
 
    
+    // MODIF : état commun nécessaire aux méthodes réunies et au gestionnaire.
+    this.rayonZoneDeFreinage = CONFIG.vehicle.slowRadius; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.distanceCercle = 150; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.wanderRadius = 50; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.wanderTheta = 0; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.displaceRange = 0.3; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.perceptionRadius = 25; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.alignWeight = 1.5; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.cohesionWeight = 1; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.separationWeight = 2; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.boundariesWeight = CONFIG.weights.boundaries; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.avoidWeight = CONFIG.weights.avoid; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.boundariesX = 0; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.boundariesY = 0; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.boundariesWidth = CONFIG.world.width; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.boundariesHeight = CONFIG.world.height; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.boundariesDistance = CONFIG.boundariesDistance; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.behaviors = new BehaviorManager(this); // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.maxSpeed = CONFIG.vehicle.maxSpeed; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.maxForce = CONFIG.vehicle.maxForce; // MODIF : initialiser les dépendances réunies dans Vehicle.
   }
```

## drawArrow (fonction)

Source : `2-PursueEvade/vehicle.js`, lignes 251 à 263. SHA-256 de l’extrait : `e390314ac8e323f0aaebcdc4454508852f847e325b194fa70d279e1ad5764a62`.

**Identique — diff vide.**

## path.js

Source : `5-3-PathFollowingComplex/path.js`. SHA-256 de l’extrait : `3f859584b75f9a7761d64a5affa840debf272f383b9a1f77e2b3d398b8d8dae5`.

**Identique — diff vide.**

## getFrontExclusionCenter — entities/ram.js

Source : `3-Arrival/cockroachLeader.js`, lignes 34 à 39. SHA-256 de l’extrait : `e06983f0c3d9fd4d0248b606d521f24235460258aecceeb390680f7e2289291a`.

**Identique — diff vide.**

## getFormationSlot — entities/ram.js

Source : `3-Arrival/cockroachLeader.js`, lignes 41 à 56. SHA-256 de l’extrait : `737b14c2e5e8fd80b29aab965754c4c3abac6298a35ed98c4ca1cf6e287e752f`.

**Identique — diff vide.**

## update — entities/ram.js

Source : `3-Arrival/cockroachLeader.js`, lignes 117 à 128. SHA-256 de l’extrait : `c3d252530ee0c737218a79d853d3fe594c798fbd15d83bb1f022654edebc9aab`.

**Identique — diff vide.**

## leaderFollowing — entities/sheep.js

Source : `3-Arrival/cockroachSoldier.js`, lignes 16 à 67. SHA-256 de l’extrait : `ee803e1b52a9a86649e25ae1916d4fb0f40b478be89c09c575a7392a640e9743`.

```diff
--- prof-buffa/3-Arrival/cockroachSoldier.js
+++ berger-des-saisons/entities/sheep.js
@@ -1,4 +1,4 @@
-  applyBehaviors(leader, snakeHead = null) {
+  leaderFollowing(leader, snakeHead = null) { // MODIF : nom distinct ; choisit le comportement actif au lieu d’appliquer la force.
     if (!leader) {
       return;
     }
@@ -30,7 +30,8 @@
     if (dx * dx + dy * dy < frontRadiusSq) {
       const fleeForce = this.flee(frontCenter);
       fleeForce.mult(1.6);
-      this.applyForce(fleeForce);
+      this.evadeFrontForce = fleeForce; // MODIF : force mémorisée puis retournée au BehaviorManager, au lieu de applyForce.
+      this.behaviors.activate('evadeFront').deactivate('followLeader'); // MODIF : commutation de comportements au lieu d’appliquer la force.
       return;
     }
 
@@ -48,5 +49,6 @@
     }
 
     const arriveForce = this.arrive(slotPos, 0);
-    this.applyForce(arriveForce);
+    this.followLeaderForce = arriveForce; // MODIF : force mémorisée puis retournée au BehaviorManager, au lieu de applyForce.
+    this.behaviors.activate('followLeader').deactivate('evadeFront'); // MODIF : commutation de comportements au lieu d’appliquer la force.
   }
```

## constructor — entities/obstacle.js

Source : `6-ObstacleAvoidance/obstacle.js`, lignes 2 à 6. SHA-256 de l’extrait : `35fb4083a2546b16e54ce6a8a57a3cedc99ee4c9c93a832b8a95c3dba4a3a13c`.

```diff
--- prof-buffa/6-ObstacleAvoidance/obstacle.js
+++ berger-des-saisons/entities/obstacle.js
@@ -1,5 +1,6 @@
   constructor(x, y, r, couleur) {
-    this.pos = createVector(x, y);
+    super(x, y); // MODIF : Obstacle hérite de Vehicle, qui crée la position (createVector(x, y)).
     this.r = r;
     this.color = couleur;
+    this.maxSpeed = 0; // MODIF : immobile tant qu’aucune force ne le déplace.
   }
```

## show — entities/obstacle.js

Source : `6-ObstacleAvoidance/obstacle.js`, lignes 8 à 17. SHA-256 de l’extrait : `45b03912f5920dff045be46b940055faa084b2fa745e8239842e35c87f8b65a5`.

**Identique — diff vide.**

## eat

Source : `8-EvolutionarySteeringBehavior/vehicle.js`, lignes 130 à 165. SHA-256 de l’extrait : `2628f29ec67a8ac599bb9b0875509e495a05d3b90b4d219cc422fdd459a376fc`.

```diff
--- prof-buffa/8-EvolutionarySteeringBehavior/vehicle.js
+++ berger-des-saisons/vehicle.js
@@ -5,7 +5,7 @@
     // on parcourt la liste des éléments à manger
     // on cherche le plus proche
     for (let i = list.length - 1; i >= 0; i--) {
-      const d = this.pos.dist(list[i]);
+      const d = this.pos.dist(list[i].pos); // MODIF : la liste contient des plantes (Vehicle), on lit leur position.
 
       // si l'élément est à portée
       // on le mange et on gagne de la vie ou on en perd
@@ -14,7 +14,7 @@
       // à partir de laquelle on mange l'élément. On aurait pu
       // definir une nouvelle variable
       if (d < 5) {
-        list.splice(i, 1);
+        list[i].consume(); // MODIF : la plante repousse ailleurs (consume) au lieu d’être retirée de la liste.
         this.health += nutrition;
       } else {
         // si l'élément n'est pas à portée, 
@@ -29,7 +29,7 @@
 
     // This is the moment of eating!
     if (closest != null) {
-      return this.seek(closest);
+      return this.seek(closest.pos); // MODIF : position de la plante (seek du dossier 3 dans Vehicle).
     }
 
     return createVector(0, 0);
```

## tournamentSelection (fonction) — ai/genetic.js

Source : `9b - Voiture suit circuit version 2/js/Genetic.js`, lignes 59 à 72. SHA-256 de l’extrait : `e35910e35e5ed851f3ca866042a3fa735f292d8636d3952c037fb9bc3ad026e2`.

```diff
--- prof-buffa/9b - Voiture suit circuit version 2/js/Genetic.js
+++ berger-des-saisons/ai/genetic.js
@@ -1,5 +1,5 @@
 function tournamentSelection(population) {
-    const TOURNAMENT_SIZE = 5;
+    const TOURNAMENT_SIZE = CONFIG.learning.tournamentSize; // MODIF : taille du tournoi réglable (5 dans le cours).
     let best = null;
 
     for (let i = 0; i < TOURNAMENT_SIZE; i++) {
```

## ai/NeuralNetwork.js

Source : `9b - Voiture suit circuit version 2/js/NeuralNetwork.js`. SHA-256 de l’extrait : `c7b31fc426d0371076da3095256dc95d040bbbbc4475c5d3db2c4f35aae35da2`.

**Identique — diff vide.**

## Écarts au cours hors des méthodes copiées

Lignes `// MODIF` de `entities/` et `world/` (calculs absents du code du professeur, dont la contrainte de collision de la clôture).

- `entities/obstacle.js:7` — `super(x, y); // MODIF : Obstacle hérite de Vehicle, qui crée la position (createVector(x, y)).`
- `entities/obstacle.js:10` — `this.maxSpeed = 0; // MODIF : immobile tant qu’aucune force ne le déplace.`
- `entities/petal.js:21` — `this.behaviors.add('fall', () => createVector(0, c.petalFall), 1); // MODIF : descente constante des pétales (gravité), absente du code du professeur.`
- `entities/petal.js:23` — `this.behaviors.add('wind', () => (season.wind ? season.wind.copy().mult(c.windCarry || 0) : createVector(0, 0)), 1); // MODIF : vent de l’hiver (force constante), absent du code du professeur.`
- `entities/sheep.js:66` — `this.behaviors.add('current', () => createVector(...CONFIG.valley.river.flow).mult(CONFIG.summer.current), w.current); // MODIF : courant de la rivière (force constante vers l’aval), absent du code du professeur.`
- `entities/sheep.js:68` — `this.behaviors.add('wind', () => season.wind.copy(), w.wind); // MODIF : vent de l’hiver (force constante), absent du code du professeur.`
- `entities/sheep.js:116` — `this.behaviors.deactivate('enter'); // MODIF : activation des poids, l’animal sort du cercle d’entrée.`
- `entities/sheep.js:117` — `for (const name of this.suspended) this.behaviors.activate(name); // MODIF : activation des poids, comportements d’avant le cercle rallumés.`
- `entities/sheep.js:130` — `this.behaviors.deactivate(behavior.name); // MODIF : activation des poids, fuite, peur et troupeau coupés dans le cercle d’entrée.`
- `entities/sheep.js:132` — `this.behaviors.activate('enter'); // MODIF : activation des poids, arrive vers le fond de l’enclos.`
- `entities/sheep.js:160` — `const transmitted = other.fearPrev * CONFIG.fearPropagation * other.traits.fearTransmit; // MODIF : propagation de la peur entre voisins, absente du code du professeur.`
- `entities/sheep.js:216` — `if (typeof dogs !== 'undefined' && dogs.includes(this.dog)) this.dog = nearestDog(this.pos); // MODIF : plusieurs chiens, le mouton réagit au chien le plus proche.`
- `entities/sheep.js:331` — `return (this.threat.isPredator ? this.evade(this.threat) : this.flee(this.threat.pos)).mult(this.fear); // MODIF : force proportionnelle à la proximité de la menace (flee du chien ou d’une abeille, evade d’un loup), demandée par le propriétaire ; absente du code du professeur.`
- `entities/sheep.js:338` — `leaderFollowing(leader, snakeHead = null) { // MODIF : nom distinct ; choisit le comportement actif au lieu d’appliquer la force.`
- `entities/sheep.js:370` — `this.evadeFrontForce = fleeForce; // MODIF : force mémorisée puis retournée au BehaviorManager, au lieu de applyForce.`
- `entities/sheep.js:371` — `this.behaviors.activate('evadeFront').deactivate('followLeader'); // MODIF : commutation de comportements au lieu d’appliquer la force.`
- `entities/sheep.js:389` — `this.followLeaderForce = arriveForce; // MODIF : force mémorisée puis retournée au BehaviorManager, au lieu de applyForce.`
- `entities/sheep.js:390` — `this.behaviors.activate('followLeader').deactivate('evadeFront'); // MODIF : commutation de comportements au lieu d’appliquer la force.`
- `entities/wolf.js:30` — `this.behaviors.add('flee', () => this.flee(nearestDog(this.pos).pos), w.flee); // MODIF : plusieurs chiens, le loup fuit le plus proche.`
- `entities/wolf.js:89` — `if (nearestDog(a.pos).pos.dist(a.pos) < this.traits.dogFarFromTarget) continue; // MODIF : plusieurs chiens, le plus proche de la proie.`
- `entities/wolf.js:108` — `const dogNear = this.pos.dist(nearestDog(this.pos).pos) < this.traits.dogFearRadius; // MODIF : plusieurs chiens, le plus proche du loup.`
- `world/enclosure.js:124` — `animal.pos.set(post.pos.x + out.x, post.pos.y + out.y); // MODIF : contrainte de collision sur les piquets (écart à la règle « mouvement par forces seulement », comme edges()).`
- `world/enclosure.js:139` — `if (k === 0) p.x = left; else if (k === 1) p.x = right; else if (k === 2) p.y = top; else p.y = bottom; // MODIF : contrainte de position, les loups restent hors de l’enclos (écart à « mouvement par forces seulement », comme edges()).`
- `world/enclosure.js:150` — `vehicle.pos.set(constrain(vehicle.pos.x, f.x0 + r, f.x1 - r), constrain(vehicle.pos.y, f.y0 + r, f.y1 - r)); // MODIF : contrainte de position, le troupeau et le chien restent dans le pré (écart à « mouvement par forces seulement », comme edges()).`
