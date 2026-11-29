# Conformité pédagogique — état vérifié, pas certification du professeur

Les 22 éléments identiques et 16 adaptés concernent les 38 entrées du manifeste, et non 38 fichiers complets. Une annotation MODIF prouve la traçabilité, pas l’autorisation pédagogique. Aucun comportement n’est modifié par cet audit.

## Provenance et limites

Sources lues uniquement : `/Users/Apple/Documents/MASTER-M2/TP/Michel BUFFA/development/prof-buffa`. Les fichiers complets sont empreintés ci-dessous ; les extraits sont comparés sans normalisation des commentaires. Les deux lignes de provenance de Path sont exclues comme dans l’outil historique.

BehaviorManager : aucune déclaration `class BehaviorManager` retrouvée dans prof-buffa lors de la recherche locale. Le fichier du jeu est conservé ; son attribution au professeur reste non établie. Vehicle assemble plusieurs versions du cours et ne constitue pas une copie intégrale d’un seul fichier. Classes sources : Vehicle, Boid (7-Boids), Path, Obstacle, CockroachLeader et CockroachSoldier (voir déclarations exactes ci-dessous).

## Inventaire des fichiers sources

- `1-Seek/vehicle.js` — classes : Vehicle — SHA-256 `fec5016fbd4eba661b75b09a4da462087bad79d5f6bc429de2170a092d102d07`
- `2-PursueEvade/vehicle.js` — classes : Vehicle — SHA-256 `6e98455b08ead64bb33d775a644fb99c3350fce5379ac5ffda316416ba4acd4b`
- `3-Arrival/cockroachLeader.js` — classes : CockroachLeader — SHA-256 `09f22b2637f585c0ce8e87f59095d4176fd0a59c82bc4498bb1482159cf55f7e`
- `3-Arrival/cockroachSoldier.js` — classes : CockroachSoldier — SHA-256 `d5f77f850cded0af1f9e00f1830d6801faa3e2f0501c7c616ef581a3e344ec6d`
- `3-Arrival/vehicle.js` — classes : Vehicle — SHA-256 `8eafe999e32cb4c6449e441a211be0eff569162cf16ccaecded36729acba3b1b`
- `4-Wander/vehicle.js` — classes : Vehicle — SHA-256 `5a1a2e3706fef70415beb565cee41ad5c6171065f134a537b0ccd2a36a1a554b`
- `5-3-PathFollowingComplex/path.js` — classes : Path — SHA-256 `3f859584b75f9a7761d64a5affa840debf272f383b9a1f77e2b3d398b8d8dae5`
- `5-3-PathFollowingComplex/vehicle.js` — classes : class — SHA-256 `7d3594a1fb55dbb34803efffd5dc663940d3fcde6c201833686cc7adb0f5d78a`
- `6-ObstacleAvoidance/obstacle.js` — classes : Obstacle — SHA-256 `26027f6ce5b562a69c8e0d70ce9cf165ac2f1c6a0100bfe586cd51786aec51bc`
- `6-ObstacleAvoidance/vehicle.js` — classes : Vehicle, Target — SHA-256 `3bacf690044cc022c8797801c39884f7eec57c1ea678faddfbb0c2bd2c582013`
- `7-Boids/boids.js` — classes : Boid — SHA-256 `0753f62f8aefd9616d2d8109bf463462affa3c71f12e7825b71b413156809998`

## Utilisation réelle et code propre au projet

Dog compose arrive, avoidCorrige, separate et boundaries. Sheep compose les comportements de troupeau, flee/evade et le suivi du leader ; Ram et Lamb héritent de Sheep. Wolf compose wander, pursuePerfect, flee et seek. Les sous-classes décoratives emploient Vehicle. Les appels sont dans entities/ ; sketch.js orchestre préparation, forces et intégration. BehaviorManager pondère les forces sans deuxième implémentation des steering behaviors.

Fonctionnalités du projet : saisons, vent/courant, peur transmise, personnalités, ressources florales, collisions de dernier recours, victoire/défaite, campagne, UI, sauvegardes et décor. Les écarts hors extraits sont inventoriés dans verification/diffs-professeur.md. L’inventaire ne couvre pas une preuve exhaustive de provenance de chaque ligne du projet.

## Comparaisons et examen individuel

### vehicle.js — seekOriginal

Source : `1-Seek/vehicle.js`. SHA-256 extrait original : `e8603ba614d3f4e30f1a050da5ff325d19d69c64faeea7dd653625ef4048407b`.

Renommage pour réunir deux seek. Non indispensable au calcul ; restaurable en isolant les variantes dans leurs classes originales, sans écraser seek de Arrival.

Original :
```javascript
  seek(target) {
 
    // on calcule la direction vers la cible : la vitesse DESIREE
    // C'est l'ETAPE 1 (action : se diriger vers une cible)
    let desiredSpeed = p5.Vector.sub(target, this.pos);

    // Dessous c'est l'ETAPE 2 : le pilotage (comment on se dirige vers la cible)
    // on limite ce vecteur à la longueur maxSpeed
    desiredSpeed.setMag(this.maxSpeed);

    // Si on s'arrête ici, force = desiredSpeed

    // on calcule maintenant LA FORMULE MAGIQUE : force = desiredSpeed - currentSpeed
    let force = p5.Vector.sub(desiredSpeed, this.vel);

    // et on limite cette force à la longueur maxForce
    force.limit(this.maxForce);

    return force;
  }
```
Actuel :
```javascript
  seekOriginal(target) { // MODIF : nom distinct pour conserver les deux versions.
 
    // on calcule la direction vers la cible : la vitesse DESIREE
    // C'est l'ETAPE 1 (action : se diriger vers une cible)
    let desiredSpeed = p5.Vector.sub(target, this.pos);

    // Dessous c'est l'ETAPE 2 : le pilotage (comment on se dirige vers la cible)
    // on limite ce vecteur à la longueur maxSpeed
    desiredSpeed.setMag(this.maxSpeed);

    // Si on s'arrête ici, force = desiredSpeed

    // on calcule maintenant LA FORMULE MAGIQUE : force = desiredSpeed - currentSpeed
    let force = p5.Vector.sub(desiredSpeed, this.vel);

    // et on limite cette force à la longueur maxForce
    force.limit(this.maxForce);

    return force;
  }
```
Diff exact :
```diff
--- 1-Seek/vehicle.js
+++ vehicle.js
@@ -1,4 +1,4 @@
-  seek(target) {
+  seekOriginal(target) { // MODIF : nom distinct pour conserver les deux versions.
  
     // on calcule la direction vers la cible : la vitesse DESIREE
     // C'est l'ETAPE 1 (action : se diriger vers une cible)
```

### vehicle.js — flee

Source : `1-Seek/vehicle.js`. SHA-256 extrait original : `840fba25fb3a0588d0f306e54d5094bd901df6acc693247530ddaa0a27bb7838`.

Identique (diff vide).

### vehicle.js — arrive

Source : `3-Arrival/vehicle.js`. SHA-256 extrait original : `8a80b539eaad34ec715a1326aed64710f381f46b4b3341f7a7f46a541db02105`.

Identique (diff vide).

### vehicle.js — seek

Source : `3-Arrival/vehicle.js`. SHA-256 extrait original : `4d7be4ddfe122a0b53c4448a334f07d56064c38ed44f28def2ab6ec8ec3fa51b`.

Diamètre du cercle de freinage multiplié par deux. Non indispensable au calcul ; restauration possible, avec retour à la représentation originale.

Original :
```javascript
  seek(target, arrival = false, d=0) {
    let valueDesiredSpeed = this.maxSpeed;

    if (arrival) {
      // On définit un rayon de 100 pixels autour de la cible
      // si la distance entre le véhicule courant et la cible
      // est inférieure à ce rayon, on ralentit le véhicule
      // desiredSpeed devient inversement proportionnelle à la distance
      // si la distance est petite, force = grande
      // Vous pourrez utiliser la fonction P5 
      // distance = map(valeur, valeurMin, valeurMax, nouvelleValeurMin, nouvelleValeurMax)
      // qui prend une valeur entre valeurMin et valeurMax et la transforme en une valeur
      // entre nouvelleValeurMin et nouvelleValeurMax

      // 1 - dessiner le cercle de rayon 100 autour de la target
      if (Vehicle.debug) {
        push();
        stroke(255, 255, 255);
        noFill();
        circle(target.x, target.y, this.rayonZoneDeFreinage);
        pop();
      }

      // 2 - calcul de la distance entre la cible et le véhicule
      let distance = p5.Vector.dist(this.pos, target);

      // 3 - si distance < rayon du cercle, alors on modifie desiredSPeed
      // qui devient inversement proportionnelle à la distance.
      // si d = rayon alors desiredSpeed = maxSpeed
      // si d = 0 alors desiredSpeed = 0
      if (distance < this.rayonZoneDeFreinage) {
        valueDesiredSpeed = map(distance, d, this.rayonZoneDeFreinage, 0, this.maxSpeed);
      }
    }

    // Ici on calcule la force à appliquer au véhicule
    // pour aller vers la cible (avec ou sans arrivée)
    // un vecteur qui va vers la cible, c'est pour le moment la vitesse désirée
    let desiredSpeed = p5.Vector.sub(target, this.pos);
    desiredSpeed.setMag(valueDesiredSpeed);
   
    // Force = desiredSpeed - currentSpeed
    let force = p5.Vector.sub(desiredSpeed, this.vel);
    force.limit(this.maxForce);
    return force;
  }
```
Actuel :
```javascript
  seek(target, arrival = false, d=0) {
    let valueDesiredSpeed = this.maxSpeed;

    if (arrival) {
      // On définit un rayon de 100 pixels autour de la cible
      // si la distance entre le véhicule courant et la cible
      // est inférieure à ce rayon, on ralentit le véhicule
      // desiredSpeed devient inversement proportionnelle à la distance
      // si la distance est petite, force = grande
      // Vous pourrez utiliser la fonction P5 
      // distance = map(valeur, valeurMin, valeurMax, nouvelleValeurMin, nouvelleValeurMax)
      // qui prend une valeur entre valeurMin et valeurMax et la transforme en une valeur
      // entre nouvelleValeurMin et nouvelleValeurMax

      // 1 - dessiner le cercle de rayon 100 autour de la target
      if (Vehicle.debug) {
        push();
        stroke(255, 255, 255);
        noFill();
        circle(target.x, target.y, this.rayonZoneDeFreinage * 2); // MODIF : affichage seulement, l’algorithme ne change pas.
        pop();
      }

      // 2 - calcul de la distance entre la cible et le véhicule
      let distance = p5.Vector.dist(this.pos, target);

      // 3 - si distance < rayon du cercle, alors on modifie desiredSPeed
      // qui devient inversement proportionnelle à la distance.
      // si d = rayon alors desiredSpeed = maxSpeed
      // si d = 0 alors desiredSpeed = 0
      if (distance < this.rayonZoneDeFreinage) {
        valueDesiredSpeed = map(distance, d, this.rayonZoneDeFreinage, 0, this.maxSpeed);
      }
    }

    // Ici on calcule la force à appliquer au véhicule
    // pour aller vers la cible (avec ou sans arrivée)
    // un vecteur qui va vers la cible, c'est pour le moment la vitesse désirée
    let desiredSpeed = p5.Vector.sub(target, this.pos);
    desiredSpeed.setMag(valueDesiredSpeed);
   
    // Force = desiredSpeed - currentSpeed
    let force = p5.Vector.sub(desiredSpeed, this.vel);
    force.limit(this.maxForce);
    return force;
  }
```
Diff exact :
```diff
--- 3-Arrival/vehicle.js
+++ vehicle.js
@@ -17,7 +17,7 @@
         push();
         stroke(255, 255, 255);
         noFill();
-        circle(target.x, target.y, this.rayonZoneDeFreinage);
+        circle(target.x, target.y, this.rayonZoneDeFreinage * 2); // MODIF : affichage seulement, l’algorithme ne change pas.
         pop();
       }
 
```

### vehicle.js — pursue

Source : `2-PursueEvade/vehicle.js`. SHA-256 extrait original : `f2567e1392c524b169b334fc75a923e3972e2530f9ba5503b292731b5a953244`.

Dessins conditionnels, styles isolés et couleur explicite. Non indispensable au calcul ; restauration possible après adaptation externe de l’affichage et de drawVector.

Original :
```javascript
  pursue(target) {

    // On dessine le vecteur vitesse de la target
    this.drawVector(target.pos, target.vel.copy().mult(10));

    // TODO
    // 1 - calcul de la position future de la cible
    // on fait une copie de la vitesse de la target
    // (pour ne pas modifier la vitesse de la target)
    let targetAhead = target.vel.copy();

    // et on le multiplie par 10 (10 frames)
    // 2 - prediction dans 10 frames = 10 fois la longueur du vecteur
    // (on multiplie le vecteur vitesse par 10)
    // TODO
    targetAhead.mult(20);

    // 3 - on positionne  la target au bout de ce vecteur
    // (on ajoute ce vecteur à la position de la target)
    // TODO
    targetAhead.add(target.pos);

    // 4 -dessin du point devant la target
    fill("green");
    circle(targetAhead.x, targetAhead.y, 16); 

    // 6 - appel à seek avec ce point comme cible 
    let force = this.seek(targetAhead);

    // n'oubliez pas, on renvoie la force à appliquer au véhicule !
    return force;
  }
```
Actuel :
```javascript
  pursue(target) {

    // On dessine le vecteur vitesse de la target
    if (Vehicle.debug) { // MODIF : dessins uniquement en vision IA.
      push(); // MODIF : isoler les dessins du debug, sans changer la force.
      this.drawVector(target.pos, target.vel.copy().mult(10), "red"); // MODIF : couleur requise par drawVector du dossier 6.
      pop(); // MODIF : isoler les dessins du debug, sans changer la force.
    } // MODIF : isoler les dessins du debug, sans changer la force.

    // TODO
    // 1 - calcul de la position future de la cible
    // on fait une copie de la vitesse de la target
    // (pour ne pas modifier la vitesse de la target)
    let targetAhead = target.vel.copy();

    // et on le multiplie par 10 (10 frames)
    // 2 - prediction dans 10 frames = 10 fois la longueur du vecteur
    // (on multiplie le vecteur vitesse par 10)
    // TODO
    targetAhead.mult(20);

    // 3 - on positionne  la target au bout de ce vecteur
    // (on ajoute ce vecteur à la position de la target)
    // TODO
    targetAhead.add(target.pos);

    // 4 -dessin du point devant la target
    if (Vehicle.debug) { // MODIF : isolation du dessin de prédiction.
      push(); // MODIF : isoler les dessins du debug, sans changer la force.
      fill("green"); // MODIF : isoler les dessins du debug, sans changer la force.
      circle(targetAhead.x, targetAhead.y, 16); // MODIF : isoler les dessins du debug, sans changer la force.
      pop(); // MODIF : isoler les dessins du debug, sans changer la force.
    } // MODIF : isoler les dessins du debug, sans changer la force.

    // 6 - appel à seek avec ce point comme cible 
    let force = this.seek(targetAhead);

    // n'oubliez pas, on renvoie la force à appliquer au véhicule !
    return force;
  }
```
Diff exact :
```diff
--- 2-PursueEvade/vehicle.js
+++ vehicle.js
@@ -1,7 +1,11 @@
   pursue(target) {
 
     // On dessine le vecteur vitesse de la target
-    this.drawVector(target.pos, target.vel.copy().mult(10));
+    if (Vehicle.debug) { // MODIF : dessins uniquement en vision IA.
+      push(); // MODIF : isoler les dessins du debug, sans changer la force.
+      this.drawVector(target.pos, target.vel.copy().mult(10), "red"); // MODIF : couleur requise par drawVector du dossier 6.
+      pop(); // MODIF : isoler les dessins du debug, sans changer la force.
+    } // MODIF : isoler les dessins du debug, sans changer la force.
 
     // TODO
     // 1 - calcul de la position future de la cible
@@ -21,8 +25,12 @@
     targetAhead.add(target.pos);
 
     // 4 -dessin du point devant la target
-    fill("green");
-    circle(targetAhead.x, targetAhead.y, 16); 
+    if (Vehicle.debug) { // MODIF : isolation du dessin de prédiction.
+      push(); // MODIF : isoler les dessins du debug, sans changer la force.
+      fill("green"); // MODIF : isoler les dessins du debug, sans changer la force.
+      circle(targetAhead.x, targetAhead.y, 16); // MODIF : isoler les dessins du debug, sans changer la force.
+      pop(); // MODIF : isoler les dessins du debug, sans changer la force.
+    } // MODIF : isoler les dessins du debug, sans changer la force.
 
     // 6 - appel à seek avec ce point comme cible 
     let force = this.seek(targetAhead);
```

### vehicle.js — evade

Source : `2-PursueEvade/vehicle.js`. SHA-256 extrait original : `a9ad9209d57bd107dffc84f252f90ee0bf31c4de78fc3ce509e0d4c27c689149`.

Identique (diff vide).

### vehicle.js — computePerfectInterceptionPoint

Source : `2-PursueEvade/vehicle.js`. SHA-256 extrait original : `d51ea79b2bb1b5cc57a73596d38d630e473fb6b5762a8b3bf380a34093dffd12`.

Identique (diff vide).

### vehicle.js — pursuePerfect

Source : `2-PursueEvade/vehicle.js`. SHA-256 extrait original : `cd69928985787677dc91f2a65b0d2a38a423803592f98ef623474c088ecafab0`.

Ajout de Vehicle.debug à la condition de dessin. Non indispensable ; restauration possible en pilotant showInterception depuis les appelants.

Original :
```javascript
  pursuePerfect(vehicle, showInterception = true) {
    const interception = this.computePerfectInterceptionPoint(vehicle);

    if (showInterception) {
      push();
      noFill();
      if (Vehicle.debug) {
        stroke(74, 222, 128, 75);
        strokeWeight(1.5);
        line(this.pos.x, this.pos.y, interception.x, interception.y);
      }

      stroke(250, 204, 21, 220);
      strokeWeight(1.5);
      circle(interception.x, interception.y, 14);
      line(interception.x - 9, interception.y, interception.x + 9, interception.y);
      line(interception.x, interception.y - 9, interception.x, interception.y + 9);

      noStroke();
      fill(74, 222, 128);
      circle(interception.x, interception.y, 5);
      pop();
    }

    if (Vehicle.debug) {
      drawArrow(vehicle.pos, p5.Vector.mult(vehicle.vel, 15), "red");
    }

    return this.seek(interception);
  }
```
Actuel :
```javascript
  pursuePerfect(vehicle, showInterception = true) {
    const interception = this.computePerfectInterceptionPoint(vehicle);

    if (Vehicle.debug && showInterception) { // MODIF : respecter la vision IA.
      push();
      noFill();
      if (Vehicle.debug) {
        stroke(74, 222, 128, 75);
        strokeWeight(1.5);
        line(this.pos.x, this.pos.y, interception.x, interception.y);
      }

      stroke(250, 204, 21, 220);
      strokeWeight(1.5);
      circle(interception.x, interception.y, 14);
      line(interception.x - 9, interception.y, interception.x + 9, interception.y);
      line(interception.x, interception.y - 9, interception.x, interception.y + 9);

      noStroke();
      fill(74, 222, 128);
      circle(interception.x, interception.y, 5);
      pop();
    }

    if (Vehicle.debug) {
      drawArrow(vehicle.pos, p5.Vector.mult(vehicle.vel, 15), "red");
    }

    return this.seek(interception);
  }
```
Diff exact :
```diff
--- 2-PursueEvade/vehicle.js
+++ vehicle.js
@@ -1,7 +1,7 @@
   pursuePerfect(vehicle, showInterception = true) {
     const interception = this.computePerfectInterceptionPoint(vehicle);
 
-    if (showInterception) {
+    if (Vehicle.debug && showInterception) { // MODIF : respecter la vision IA.
       push();
       noFill();
       if (Vehicle.debug) {
```

### vehicle.js — evadePerfect

Source : `2-PursueEvade/vehicle.js`. SHA-256 extrait original : `c4a967b0dae8e2b0e5e6340dcfca11e3b92a94035dbe229d9e52aa0bbc3ad047`.

Identique (diff vide).

### vehicle.js — wander

Source : `4-Wander/vehicle.js`. SHA-256 extrait original : `3564d5c6be45d28c4ffa8027f8ee04ddbb30d9fd7daa6d693ea0184c6bbe11e7`.

Identique (diff vide).

### vehicle.js — drawWanderDebug

Source : `4-Wander/vehicle.js`. SHA-256 extrait original : `8a7cc196bc28a118cfaef6acac133dd83061fa7587e180721b111000394e82dc`.

Identique (diff vide).

### vehicle.js — drawArrow

Source : `4-Wander/vehicle.js`. SHA-256 extrait original : `b1acd3e7ca6b256be0a6b94f9d822afc3f87a8ceaa808acc378d76c369109425`.

Identique (diff vide).

### vehicle.js — follow

Source : `5-3-PathFollowingComplex/vehicle.js`. SHA-256 extrait original : `ac29cc3139020335ff2f2ff1e25cfe2e994f1ef2b9082f9f72e3d280ff109c01`.

Drapeau global debug remplacé par Vehicle.debug et styles isolés. Non indispensable au calcul ; restauration possible avec liaison externe du drapeau global.

Original :
```javascript
  follow(path) {
    // Position du véhicule dans 25 frames
    let predict = this.vel.copy();
    predict.normalize();
    predict.mult(25);
    let predictpos = p5.Vector.add(this.pos, predict);

    // On cherche la projection sur le chemin.
    // Comme le chemin est composé de plusieurs segments, 
    // on cherche la projection sur chaque segment
    // et on gardera la plus proche comme étant la bonne

    let normal = null;
    let target = null;
    let worldRecord = 1000000; // distance max difficile à battre :-) 
    // (on cherche la plus petite distance)

    // On parcourt les points du chemin
    for (let i = 0; i < path.points.length; i++) {
      // segment courant a
      // segment suivant b, si a est le dernier segment, 
      // b devient le premier segment
      let a = path.points[i];
      let b = path.points[(i + 1) % path.points.length]; // le chemin boucle. On utilise un modulo

      // Calcul du point projecté sur le segment
      let normalPoint = findProjection(predictpos, a, b);

      // Cas particulier où le point est en dehors du segment
      // dir = le vecteur qui correspond au segment
      let dir = p5.Vector.sub(b, a);
      // si c'est le cas, on prendra le point b comme point normal
      //if (da + db > line.mag()+1) {
      if (
        normalPoint.x < min(a.x, b.x) ||
        normalPoint.x > max(a.x, b.x) ||
        normalPoint.y < min(a.y, b.y) ||
        normalPoint.y > max(a.y, b.y)
      ) {
        normalPoint = b.copy();
        // Si on est vraiment à la fin, alors on prend a et b du segment suivant
        a = path.points[(i + 1) % path.points.length];
        b = path.points[(i + 2) % path.points.length];
        dir = p5.Vector.sub(b, a);
      }

      // A quelle distance est le point prédit du chemin, est-il sur la route ?
      let d = p5.Vector.dist(predictpos, normalPoint);
      // Est-ce que d est vraiment le plus petit, rappellez-vous qu'on calcule d pour tous les segments
      if (d < worldRecord) {
        // oui, d est plus petit que la précédente distance mesurée,
        // on garde ce point comme étant le plus proche du chemin
        worldRecord = d;
        normal = normalPoint;

        // On va regarder un peu plus loin devant le point projeté sur le segment
        // On normalise le vecteur directeur du segment, et on lui donne une longueur de 25
        // et on ajoute ce vecteur au point projeté
        dir.normalize();
        // ce 25 pourrait changer en fonction de la vitesse du véhicule, plus il va vite, plus on regarde loin
        dir.mult(25);
        // On ajoute ce vecteur au point projeté pour avoir un point plus loin sur le segment
        target = normal.copy();
        target.add(dir);
      }
    }

    // dessin des infos de debug
    if (debug) {
      // future position devant le vaisseau
      stroke(0);
      fill(0);
      line(this.pos.x, this.pos.y, predictpos.x, predictpos.y);
      ellipse(predictpos.x, predictpos.y, 4, 4);

      // Point projeté
      stroke(0);
      fill(0);
      ellipse(normal.x, normal.y, 4, 4);
      // Cible que l'on cherche à atteindre (va de la position du vaisseau à la position projetée)
      line(predictpos.x, predictpos.y, target.x, target.y);

      if (worldRecord > path.radius) fill(255, 0, 0);
      noStroke();
      ellipse(target.x, target.y, 8, 8);
    }

    // Si la distance entre le point projeté et le point normal est plus grande que le rayon du chemin
    // alors on cherche à se rapprocher du point normal
    // sinon on renvoie un vecteur nul (force nulle, on continue dans la direction actuelle)
    if (worldRecord > path.radius) {
      return this.seek(target);
    } else {
      return createVector(0, 0);
    }
  }
```
Actuel :
```javascript
  follow(path) {
    // Position du véhicule dans 25 frames
    let predict = this.vel.copy();
    predict.normalize();
    predict.mult(25);
    let predictpos = p5.Vector.add(this.pos, predict);

    // On cherche la projection sur le chemin.
    // Comme le chemin est composé de plusieurs segments, 
    // on cherche la projection sur chaque segment
    // et on gardera la plus proche comme étant la bonne

    let normal = null;
    let target = null;
    let worldRecord = 1000000; // distance max difficile à battre :-) 
    // (on cherche la plus petite distance)

    // On parcourt les points du chemin
    for (let i = 0; i < path.points.length; i++) {
      // segment courant a
      // segment suivant b, si a est le dernier segment, 
      // b devient le premier segment
      let a = path.points[i];
      let b = path.points[(i + 1) % path.points.length]; // le chemin boucle. On utilise un modulo

      // Calcul du point projecté sur le segment
      let normalPoint = findProjection(predictpos, a, b);

      // Cas particulier où le point est en dehors du segment
      // dir = le vecteur qui correspond au segment
      let dir = p5.Vector.sub(b, a);
      // si c'est le cas, on prendra le point b comme point normal
      //if (da + db > line.mag()+1) {
      if (
        normalPoint.x < min(a.x, b.x) ||
        normalPoint.x > max(a.x, b.x) ||
        normalPoint.y < min(a.y, b.y) ||
        normalPoint.y > max(a.y, b.y)
      ) {
        normalPoint = b.copy();
        // Si on est vraiment à la fin, alors on prend a et b du segment suivant
        a = path.points[(i + 1) % path.points.length];
        b = path.points[(i + 2) % path.points.length];
        dir = p5.Vector.sub(b, a);
      }

      // A quelle distance est le point prédit du chemin, est-il sur la route ?
      let d = p5.Vector.dist(predictpos, normalPoint);
      // Est-ce que d est vraiment le plus petit, rappellez-vous qu'on calcule d pour tous les segments
      if (d < worldRecord) {
        // oui, d est plus petit que la précédente distance mesurée,
        // on garde ce point comme étant le plus proche du chemin
        worldRecord = d;
        normal = normalPoint;

        // On va regarder un peu plus loin devant le point projeté sur le segment
        // On normalise le vecteur directeur du segment, et on lui donne une longueur de 25
        // et on ajoute ce vecteur au point projeté
        dir.normalize();
        // ce 25 pourrait changer en fonction de la vitesse du véhicule, plus il va vite, plus on regarde loin
        dir.mult(25);
        // On ajoute ce vecteur au point projeté pour avoir un point plus loin sur le segment
        target = normal.copy();
        target.add(dir);
      }
    }

    // dessin des infos de debug
    if (Vehicle.debug) { // MODIF : drapeau commun de vision IA.
      push(); // MODIF : isoler les styles du debug.
      // future position devant le vaisseau
      stroke(0);
      fill(0);
      line(this.pos.x, this.pos.y, predictpos.x, predictpos.y);
      ellipse(predictpos.x, predictpos.y, 4, 4);

      // Point projeté
      stroke(0);
      fill(0);
      ellipse(normal.x, normal.y, 4, 4);
      // Cible que l'on cherche à atteindre (va de la position du vaisseau à la position projetée)
      line(predictpos.x, predictpos.y, target.x, target.y);

      if (worldRecord > path.radius) fill(255, 0, 0);
      noStroke();
      ellipse(target.x, target.y, 8, 8);
      pop(); // MODIF : restaurer les styles du debug.
    }

    // Si la distance entre le point projeté et le point normal est plus grande que le rayon du chemin
    // alors on cherche à se rapprocher du point normal
    // sinon on renvoie un vecteur nul (force nulle, on continue dans la direction actuelle)
    if (worldRecord > path.radius) {
      return this.seek(target);
    } else {
      return createVector(0, 0);
    }
  }
```
Diff exact :
```diff
--- 5-3-PathFollowingComplex/vehicle.js
+++ vehicle.js
@@ -66,7 +66,8 @@
     }
 
     // dessin des infos de debug
-    if (debug) {
+    if (Vehicle.debug) { // MODIF : drapeau commun de vision IA.
+      push(); // MODIF : isoler les styles du debug.
       // future position devant le vaisseau
       stroke(0);
       fill(0);
@@ -83,6 +84,7 @@
       if (worldRecord > path.radius) fill(255, 0, 0);
       noStroke();
       ellipse(target.x, target.y, 8, 8);
+      pop(); // MODIF : restaurer les styles du debug.
     }
 
     // Si la distance entre le point projeté et le point normal est plus grande que le rayon du chemin
```

### vehicle.js — avoid

Source : `6-ObstacleAvoidance/vehicle.js`. SHA-256 extrait original : `913786a5362419950883fe7c7c4108182cdf7f7b940121c57e48197865ae15eb`.

Ajout du paramètre vehicules au lieu de la globale du TP. Non indispensable ; restauration possible si le contexte global original est fourni.

Original :
```javascript
  avoid(obstacles) {
    // TODO


    // il regarde par exemple 20 frames devant lui
    let ahead = this.vel.copy()
    ahead.mult(30);
    if (Vehicle.debug)
      // on le dessine avec ma méthode this.drawVector(pos vecteur, color)
      this.drawVector(this.pos, ahead, "yellow");

    // on calcule la distance entre le point au bout du vecteur ahead
    // et le centre de l'obstacle le plus proche
    let pointAuBoutDeAhead = p5.Vector.add(this.pos, ahead);

    if (Vehicle.debug) {
      // on dessine le point pour vérifier
      push()
      fill("red");
      circle(pointAuBoutDeAhead.x, pointAuBoutDeAhead.y, 10);
      pop();
    }
    // 1 - on duplique le vecteur vitesse
    // calcul d'un vecteur ahead devant le véhicule
    // ahead2 est deux fois plus petit
    let ahead2 = this.vel.copy()
    ahead2.mult(15);
    if (Vehicle.debug) {
      // on le dessine avec ma méthode this.drawVector(pos vecteur, color)
      this.drawVector(this.pos, ahead2, "purple");
    }
    // on calcule la distance entre le point au bout du vecteur ahead
    // et le centre de l'obstacle le plus proche
    let pointAuBoutDeAhead2 = p5.Vector.add(this.pos, ahead2);
    if (Vehicle.debug) {
      // on dessine le point pour vérifier
      push()
      fill("lightblue");
      circle(pointAuBoutDeAhead2.x, pointAuBoutDeAhead2.y, 10);
      pop();

      // on dessine la zone d'évitement
      push()
      stroke(255, 50)
      strokeWeight(this.largeurZoneEvitementDevantVaisseau * 2)
      line(this.pos.x, this.pos.y, pointAuBoutDeAhead.x, pointAuBoutDeAhead.y)
      pop()
    }
    // On cherche l'obstacle le plus proche
    let obstacleLePlusProche = this.getObstacleLePlusProche(obstacles);

    // on regarde aussi le vehicule le plus proche
    let vehiculeLePlusProche = this.getVehiculeLePlusProche(vehicules)
    let distance4 = 1000000;

    
    //if (vehiculeLePlusProche !== undefined) {
      // on calcule la distance4 entre le vaisseau et
      // ce vehicule
      //distance4 = this.pos.dist(vehiculeLePlusProche.pos);
    //}

    let distance = obstacleLePlusProche.pos.dist(pointAuBoutDeAhead);
    let distance2 = obstacleLePlusProche.pos.dist(pointAuBoutDeAhead2);
    let distance3 = obstacleLePlusProche.pos.dist(this.pos);

    let pointLePlusProche = pointAuBoutDeAhead;

    if (distance2 < distance) {
      distance = distance2;
      pointLePlusProche = pointAuBoutDeAhead2
    }

    if (distance3 < distance) {
      distance = distance3;
      pointLePlusProche = this.pos;
    }
    if (distance4 < distance) {
      // on a bien un vaisseau qui est plus près que l'obstacle le plus proche
      if (distance4 < 2 * this.r) {
        // il y a collision, on calcule la force
        let force = p5.Vector.sub(this.pos, vehiculeLePlusProche.pos);

        if (Vehicle.debug)
          this.drawVector(vehiculeLePlusProche.pos, force, "yellow");

        force.setMag(this.maxForce);
        return force;

      }
    } else {
      if (distance < obstacleLePlusProche.r + this.largeurZoneEvitementDevantVaisseau) {
        // on calcule le vecteur qui part du centre du cercle et qui va
        // jusqu'au point au bout de ahead
        let force = p5.Vector.sub(pointLePlusProche, obstacleLePlusProche.pos);

        if (Vehicle.debug)
          this.drawVector(obstacleLePlusProche.pos, force, "yellow");

        force.setMag(this.maxForce/2);
        return force;
      }
    }
    return createVector(0, 0);
  }
```
Actuel :
```javascript
  avoid(obstacles, vehicules = []) { // MODIF : véhicules passés explicitement, sans globale.
    // TODO


    // il regarde par exemple 20 frames devant lui
    let ahead = this.vel.copy()
    ahead.mult(30);
    if (Vehicle.debug)
      // on le dessine avec ma méthode this.drawVector(pos vecteur, color)
      this.drawVector(this.pos, ahead, "yellow");

    // on calcule la distance entre le point au bout du vecteur ahead
    // et le centre de l'obstacle le plus proche
    let pointAuBoutDeAhead = p5.Vector.add(this.pos, ahead);

    if (Vehicle.debug) {
      // on dessine le point pour vérifier
      push()
      fill("red");
      circle(pointAuBoutDeAhead.x, pointAuBoutDeAhead.y, 10);
      pop();
    }
    // 1 - on duplique le vecteur vitesse
    // calcul d'un vecteur ahead devant le véhicule
    // ahead2 est deux fois plus petit
    let ahead2 = this.vel.copy()
    ahead2.mult(15);
    if (Vehicle.debug) {
      // on le dessine avec ma méthode this.drawVector(pos vecteur, color)
      this.drawVector(this.pos, ahead2, "purple");
    }
    // on calcule la distance entre le point au bout du vecteur ahead
    // et le centre de l'obstacle le plus proche
    let pointAuBoutDeAhead2 = p5.Vector.add(this.pos, ahead2);
    if (Vehicle.debug) {
      // on dessine le point pour vérifier
      push()
      fill("lightblue");
      circle(pointAuBoutDeAhead2.x, pointAuBoutDeAhead2.y, 10);
      pop();

      // on dessine la zone d'évitement
      push()
      stroke(255, 50)
      strokeWeight(this.largeurZoneEvitementDevantVaisseau * 2)
      line(this.pos.x, this.pos.y, pointAuBoutDeAhead.x, pointAuBoutDeAhead.y)
      pop()
    }
    // On cherche l'obstacle le plus proche
    let obstacleLePlusProche = this.getObstacleLePlusProche(obstacles);

    // on regarde aussi le vehicule le plus proche
    let vehiculeLePlusProche = this.getVehiculeLePlusProche(vehicules)
    let distance4 = 1000000;

    
    //if (vehiculeLePlusProche !== undefined) {
      // on calcule la distance4 entre le vaisseau et
      // ce vehicule
      //distance4 = this.pos.dist(vehiculeLePlusProche.pos);
    //}

    let distance = obstacleLePlusProche.pos.dist(pointAuBoutDeAhead);
    let distance2 = obstacleLePlusProche.pos.dist(pointAuBoutDeAhead2);
    let distance3 = obstacleLePlusProche.pos.dist(this.pos);

    let pointLePlusProche = pointAuBoutDeAhead;

    if (distance2 < distance) {
      distance = distance2;
      pointLePlusProche = pointAuBoutDeAhead2
    }

    if (distance3 < distance) {
      distance = distance3;
      pointLePlusProche = this.pos;
    }
    if (distance4 < distance) {
      // on a bien un vaisseau qui est plus près que l'obstacle le plus proche
      if (distance4 < 2 * this.r) {
        // il y a collision, on calcule la force
        let force = p5.Vector.sub(this.pos, vehiculeLePlusProche.pos);

        if (Vehicle.debug)
          this.drawVector(vehiculeLePlusProche.pos, force, "yellow");

        force.setMag(this.maxForce);
        return force;

      }
    } else {
      if (distance < obstacleLePlusProche.r + this.largeurZoneEvitementDevantVaisseau) {
        // on calcule le vecteur qui part du centre du cercle et qui va
        // jusqu'au point au bout de ahead
        let force = p5.Vector.sub(pointLePlusProche, obstacleLePlusProche.pos);

        if (Vehicle.debug)
          this.drawVector(obstacleLePlusProche.pos, force, "yellow");

        force.setMag(this.maxForce/2);
        return force;
      }
    }
    return createVector(0, 0);
  }
```
Diff exact :
```diff
--- 6-ObstacleAvoidance/vehicle.js
+++ vehicle.js
@@ -1,4 +1,4 @@
-  avoid(obstacles) {
+  avoid(obstacles, vehicules = []) { // MODIF : véhicules passés explicitement, sans globale.
     // TODO
 
 
```

### vehicle.js — avoidCorrige

Source : `6-ObstacleAvoidance/vehicle.js`. SHA-256 extrait original : `c0bd97d4b2feba829bcda415a84bed3ad9fbed700f8d99997f7b44518be0bd36`.

Conditions de debug, styles, couleur et capteur affiché supplémentaires. Calcul de force conservé. Non indispensable au calcul ; restauration possible, mais les dessins inconditionnels doivent être pris en compte dans le rendu.

Original :
```javascript
  avoidCorrige(obstacles) {
    // calcul d'un vecteur ahead devant le véhicule
    // il regarde par exemple 50 frames devant lui
    let ahead = this.vel.copy();
    ahead.mult(30);
    //on calcue ahead2 deux fois plus petit
    let ahead2 = ahead.copy();
    ahead2.mult(0.5);

    // on le dessine avec ma méthode this.drawVector(pos vecteur, color)
    this.drawVector(this.pos, ahead, "yellow");

    // Calcul des coordonnées du point au bout de ahead
    let pointAuBoutDeAhead = this.pos.copy().add(ahead);
    let pointAuBoutDeAhead2 = this.pos.copy().add(ahead2);

    // Detection de l'obstacle le plus proche
    let obstacleLePlusProche = this.getObstacleLePlusProche(obstacles);

    // Si pas d'obstacle, on renvoie un vecteur nul
    if (obstacleLePlusProche == undefined) {
      return createVector(0, 0);
    }

    // On calcule la distance entre le cercle et le bout du vecteur ahead
    let distance1 = pointAuBoutDeAhead.dist(obstacleLePlusProche.pos);
    let distance2 = pointAuBoutDeAhead2.dist(obstacleLePlusProche.pos);
    let distance = min(distance1, distance2);


    // On dessine le point au bout du vecteur ahead pour debugger
    fill("red");
    circle(pointAuBoutDeAhead.x, pointAuBoutDeAhead.y, 10);
    fill("blue");
    circle(pointAuBoutDeAhead2.x, pointAuBoutDeAhead2.y, 10);

    // On dessine la zone d'évitement
    // Pour cela on trace une ligne large qui va de la position du vaisseau
    // jusqu'au point au bout de ahead
    stroke(100, 100);
    strokeWeight(this.largeurZoneEvitementDevantVaisseau);
    line(this.pos.x, this.pos.y, pointAuBoutDeAhead.x, pointAuBoutDeAhead.y);

    // si la distance est < rayon de l'obstacle
    // il y a collision possible et on dessine l'obstacle en rouge

    if (distance < obstacleLePlusProche.r + this.largeurZoneEvitementDevantVaisseau + this.r) {
      // collision possible 

      // calcul de la force d'évitement. C'est un vecteur qui va
      // du centre de l'obstacle vers le point au bout du vecteur ahead
      let force;
      if (distance1 < distance2) {
        force = p5.Vector.sub(pointAuBoutDeAhead, obstacleLePlusProche.pos);
      }
      else {
        force = p5.Vector.sub(pointAuBoutDeAhead2, obstacleLePlusProche.pos);
      }
      // on le dessine en jaune pour vérifier qu'il est ok (dans le bon sens etc)
      this.drawVector(obstacleLePlusProche.pos, force, "yellow");

      // Dessous c'est l'ETAPE 2 : le pilotage (comment on se dirige vers la cible)
      // on limite ce vecteur à la longueur maxSpeed
      // force est la vitesse désirée
      force.setMag(this.maxSpeed);
      // on calcule la force à appliquer pour atteindre la cible avec la formule
      // que vous commencez à connaitre : force = vitesse désirée - vitesse courante
      force.sub(this.vel);
      // on limite cette force à la longueur maxForce
      force.limit(this.maxForce);
      return force;
    } else {
      // pas de collision possible
      return createVector(0, 0);
    }
  }
```
Actuel :
```javascript
  avoidCorrige(obstacles) {
    // calcul d'un vecteur ahead devant le véhicule
    // il regarde par exemple 50 frames devant lui
    let ahead = this.vel.copy();
    ahead.mult(30);
    //on calcue ahead2 deux fois plus petit
    let ahead2 = ahead.copy();
    ahead2.mult(0.5);

    // on le dessine avec ma méthode this.drawVector(pos vecteur, color)
    if (Vehicle.debug && CONFIG.debugLayers.avoid) { // MODIF : isoler les dessins et ajouter le repère ahead2 demandé ; calque « évitement » de la vision IA.
      push(); // MODIF : isoler les dessins du debug, sans changer la force.
      this.drawVector(this.pos, ahead, "yellow"); // MODIF : isoler les dessins du debug, sans changer la force.
      this.drawVector(this.pos, ahead2, "purple"); // MODIF : adaptation visuelle.
      pop(); // MODIF : isoler les dessins du debug, sans changer la force.
    } // MODIF : isoler les dessins du debug, sans changer la force.

    // Calcul des coordonnées du point au bout de ahead
    let pointAuBoutDeAhead = this.pos.copy().add(ahead);
    let pointAuBoutDeAhead2 = this.pos.copy().add(ahead2);

    // Detection de l'obstacle le plus proche
    let obstacleLePlusProche = this.getObstacleLePlusProche(obstacles);

    // Si pas d'obstacle, on renvoie un vecteur nul
    if (obstacleLePlusProche == undefined) {
      return createVector(0, 0);
    }

    // On calcule la distance entre le cercle et le bout du vecteur ahead
    let distance1 = pointAuBoutDeAhead.dist(obstacleLePlusProche.pos);
    let distance2 = pointAuBoutDeAhead2.dist(obstacleLePlusProche.pos);
    let distance = min(distance1, distance2);


    // On dessine le point au bout du vecteur ahead pour debugger
    if (Vehicle.debug && CONFIG.debugLayers.avoid) { // MODIF : isoler les points et la zone du debug ; calque « évitement » de la vision IA.
      push(); // MODIF : isoler les dessins du debug, sans changer la force.
    fill("red");
    circle(pointAuBoutDeAhead.x, pointAuBoutDeAhead.y, 10);
    fill("lightblue"); // MODIF : adaptation visuelle demandée.
    circle(pointAuBoutDeAhead2.x, pointAuBoutDeAhead2.y, 10);

    // On dessine la zone d'évitement
    // Pour cela on trace une ligne large qui va de la position du vaisseau
    // jusqu'au point au bout de ahead
    stroke(100, 100);
    strokeWeight(this.largeurZoneEvitementDevantVaisseau);
    line(this.pos.x, this.pos.y, pointAuBoutDeAhead.x, pointAuBoutDeAhead.y);
      pop(); // MODIF : isoler les dessins du debug, sans changer la force.
    } // MODIF : isoler les dessins du debug, sans changer la force.

    // si la distance est < rayon de l'obstacle
    // il y a collision possible et on dessine l'obstacle en rouge

    if (distance < obstacleLePlusProche.r + this.largeurZoneEvitementDevantVaisseau + this.r) {
      // collision possible 

      // calcul de la force d'évitement. C'est un vecteur qui va
      // du centre de l'obstacle vers le point au bout du vecteur ahead
      let force;
      if (distance1 < distance2) {
        force = p5.Vector.sub(pointAuBoutDeAhead, obstacleLePlusProche.pos);
      }
      else {
        force = p5.Vector.sub(pointAuBoutDeAhead2, obstacleLePlusProche.pos);
      }
      // on le dessine en jaune pour vérifier qu'il est ok (dans le bon sens etc)
      if (Vehicle.debug && CONFIG.debugLayers.avoid) { // MODIF : force visible uniquement en vision IA, calque « évitement ».
        push(); // MODIF : isoler les dessins du debug, sans changer la force.
        this.drawVector(obstacleLePlusProche.pos, force, "yellow"); // MODIF : isoler les dessins du debug, sans changer la force.
        pop(); // MODIF : isoler les dessins du debug, sans changer la force.
      } // MODIF : isoler les dessins du debug, sans changer la force.

      // Dessous c'est l'ETAPE 2 : le pilotage (comment on se dirige vers la cible)
      // on limite ce vecteur à la longueur maxSpeed
      // force est la vitesse désirée
      force.setMag(this.maxSpeed);
      // on calcule la force à appliquer pour atteindre la cible avec la formule
      // que vous commencez à connaitre : force = vitesse désirée - vitesse courante
      force.sub(this.vel);
      // on limite cette force à la longueur maxForce
      force.limit(this.maxForce);
      return force;
    } else {
      // pas de collision possible
      return createVector(0, 0);
    }
  }
```
Diff exact :
```diff
--- 6-ObstacleAvoidance/vehicle.js
+++ vehicle.js
@@ -8,7 +8,12 @@
     ahead2.mult(0.5);
 
     // on le dessine avec ma méthode this.drawVector(pos vecteur, color)
-    this.drawVector(this.pos, ahead, "yellow");
+    if (Vehicle.debug && CONFIG.debugLayers.avoid) { // MODIF : isoler les dessins et ajouter le repère ahead2 demandé ; calque « évitement » de la vision IA.
+      push(); // MODIF : isoler les dessins du debug, sans changer la force.
+      this.drawVector(this.pos, ahead, "yellow"); // MODIF : isoler les dessins du debug, sans changer la force.
+      this.drawVector(this.pos, ahead2, "purple"); // MODIF : adaptation visuelle.
+      pop(); // MODIF : isoler les dessins du debug, sans changer la force.
+    } // MODIF : isoler les dessins du debug, sans changer la force.
 
     // Calcul des coordonnées du point au bout de ahead
     let pointAuBoutDeAhead = this.pos.copy().add(ahead);
@@ -29,9 +34,11 @@
 
 
     // On dessine le point au bout du vecteur ahead pour debugger
+    if (Vehicle.debug && CONFIG.debugLayers.avoid) { // MODIF : isoler les points et la zone du debug ; calque « évitement » de la vision IA.
+      push(); // MODIF : isoler les dessins du debug, sans changer la force.
     fill("red");
     circle(pointAuBoutDeAhead.x, pointAuBoutDeAhead.y, 10);
-    fill("blue");
+    fill("lightblue"); // MODIF : adaptation visuelle demandée.
     circle(pointAuBoutDeAhead2.x, pointAuBoutDeAhead2.y, 10);
 
     // On dessine la zone d'évitement
@@ -40,6 +47,8 @@
     stroke(100, 100);
     strokeWeight(this.largeurZoneEvitementDevantVaisseau);
     line(this.pos.x, this.pos.y, pointAuBoutDeAhead.x, pointAuBoutDeAhead.y);
+      pop(); // MODIF : isoler les dessins du debug, sans changer la force.
+    } // MODIF : isoler les dessins du debug, sans changer la force.
 
     // si la distance est < rayon de l'obstacle
     // il y a collision possible et on dessine l'obstacle en rouge
@@ -57,7 +66,11 @@
         force = p5.Vector.sub(pointAuBoutDeAhead2, obstacleLePlusProche.pos);
       }
       // on le dessine en jaune pour vérifier qu'il est ok (dans le bon sens etc)
-      this.drawVector(obstacleLePlusProche.pos, force, "yellow");
+      if (Vehicle.debug && CONFIG.debugLayers.avoid) { // MODIF : force visible uniquement en vision IA, calque « évitement ».
+        push(); // MODIF : isoler les dessins du debug, sans changer la force.
+        this.drawVector(obstacleLePlusProche.pos, force, "yellow"); // MODIF : isoler les dessins du debug, sans changer la force.
+        pop(); // MODIF : isoler les dessins du debug, sans changer la force.
+      } // MODIF : isoler les dessins du debug, sans changer la force.
 
       // Dessous c'est l'ETAPE 2 : le pilotage (comment on se dirige vers la cible)
       // on limite ce vecteur à la longueur maxSpeed
```

### vehicle.js — boundaries

Source : `6-ObstacleAvoidance/vehicle.js`. SHA-256 extrait original : `cebf52f77665cca285fde77ccdc9ecbbe2a739a6c1836ee2ff17c9fb51afd394`.

Identique (diff vide).

### vehicle.js — getObstacleLePlusProche

Source : `6-ObstacleAvoidance/vehicle.js`. SHA-256 extrait original : `19086317c9901472a4d167dfcea720b6f19dabbb74fb65c24c75c03bb60f0249`.

Identique (diff vide).

### vehicle.js — getVehiculeLePlusProche

Source : `6-ObstacleAvoidance/vehicle.js`. SHA-256 extrait original : `b21842796659d3fc05620feaa24e9b37b1f334185537e1d24899004f693e5e90`.

Identique (diff vide).

### vehicle.js — getClosestObstacle

Source : `6-ObstacleAvoidance/vehicle.js`. SHA-256 extrait original : `c47f8c305045c4497541c4352410495dec96cb3225a8f4cb8de0204a0a313acc`.

Identique (diff vide).

### vehicle.js — separate

Source : `6-ObstacleAvoidance/vehicle.js`. SHA-256 extrait original : `3893d434af3aa4765af9ac31a337c5e47cd203094aa3e0e363b394ca397038cd`.

maxspeed/velocity/maxforce remplacés par maxSpeed/vel/maxForce. Nécessaire avec les propriétés actuelles ; restauration envisageable avec des alias externes, à tester sans dupliquer le calcul.

Original :
```javascript
  separate(boids) {
    let desiredseparation = this.r;
    let steer = createVector(0, 0, 0);
    let count = 0;
    // On examine les autres boids pour voir s'ils sont trop près
    for (let i = 0; i < boids.length; i++) {
      let other = boids[i];
      let d = p5.Vector.dist(this.pos, other.pos);
      // Si la distance est supérieure à 0 et inférieure à une valeur arbitraire (0 quand on est soi-même)
      if (d > 0 && d < desiredseparation) {
        // Calculate vector pointing away from neighbor
        let diff = p5.Vector.sub(this.pos, other.pos);
        diff.normalize();
        diff.div(d); // poids en fonction de la distance. Plus le voisin est proche, plus le poids est grand
        steer.add(diff);
        count++; // On compte le nombre de voisins
      }
    }
    // On moyenne le vecteur steer en fonction du nombre de voisins
    if (count > 0) {
      steer.div(count);
    }

    // si la force de répulsion est supérieure à 0
    if (steer.mag() > 0) {
      // On implemente : Steering = Desired - Velocity
      steer.normalize();
      steer.mult(this.maxspeed);
      steer.sub(this.velocity);
      steer.limit(this.maxforce);
    }
    return steer;
  }
```
Actuel :
```javascript
  separate(boids) {
    let desiredseparation = this.r;
    let steer = createVector(0, 0, 0);
    let count = 0;
    // On examine les autres boids pour voir s'ils sont trop près
    for (let i = 0; i < boids.length; i++) {
      let other = boids[i];
      let d = p5.Vector.dist(this.pos, other.pos);
      // Si la distance est supérieure à 0 et inférieure à une valeur arbitraire (0 quand on est soi-même)
      if (d > 0 && d < desiredseparation) {
        // Calculate vector pointing away from neighbor
        let diff = p5.Vector.sub(this.pos, other.pos);
        diff.normalize();
        diff.div(d); // poids en fonction de la distance. Plus le voisin est proche, plus le poids est grand
        steer.add(diff);
        count++; // On compte le nombre de voisins
      }
    }
    // On moyenne le vecteur steer en fonction du nombre de voisins
    if (count > 0) {
      steer.div(count);
    }

    // si la force de répulsion est supérieure à 0
    if (steer.mag() > 0) {
      // On implemente : Steering = Desired - Velocity
      // MODIF : propriétés corrigées ci-dessous : maxspeed/velocity/maxforce → maxSpeed/vel/maxForce.
      steer.normalize();
      steer.mult(this.maxSpeed); // MODIF : corriger le nom de propriété du cours.
      steer.sub(this.vel); // MODIF : corriger le nom de propriété du cours.
      steer.limit(this.maxForce); // MODIF : corriger le nom de propriété du cours.
    }
    return steer;
  }
```
Diff exact :
```diff
--- 6-ObstacleAvoidance/vehicle.js
+++ vehicle.js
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

### vehicle.js — drawVector

Source : `6-ObstacleAvoidance/vehicle.js`. SHA-256 extrait original : `452f6619a5ce0d4e9006e118b5afd88ab09e6d8d3ce30c38dec1eb5648548a35`.

Identique (diff vide).

### vehicle.js — align

Source : `7-Boids/boids.js`. SHA-256 extrait original : `ac9573087cf622786c682f011105657737c2babf74def78822f02453139452b7`.

Identique (diff vide).

### vehicle.js — separation

Source : `7-Boids/boids.js`. SHA-256 extrait original : `025976f3f09614f8dfb2686d5c5ed88cb55148d764efdfff7815493f634fb1e1`.

Identique (diff vide).

### vehicle.js — cohesion

Source : `7-Boids/boids.js`. SHA-256 extrait original : `59af249a9191bcaa4aff37ec126faf0d9d6dd22629f134e204fa2f22d9c98fc5`.

Identique (diff vide).

### vehicle.js — flock

Source : `7-Boids/boids.js`. SHA-256 extrait original : `e5dc76965f6e37a0ae16742586fd37e49692336ba6bb8a8043fad6ccaade5e70`.

Les applyForce sont remplacés par une somme retournée et bornée. Modification de structure et de saturation, pas seulement cosmétique. Nécessaire au contrat actuel de composition si utilisé ; restauration possible uniquement en évitant toute double application des forces.

Original :
```javascript
  flock(boids, obstacles) {
    let avoid = this.avoid(obstacles);
    let alignment = this.align(boids);
    let cohesion = this.cohesion(boids);
    let separation = this.separation(boids);
    let boundaries = this.boundaries(this.boundariesX, this.boundariesY, this.boundariesWidth, this.boundariesHeight, this.boundariesDistance);
    //let boundaries = this.boundaries(100, 200, 800, 400, 25);

    avoid.mult(this.avoidWeight);
    alignment.mult(this.alignWeight);
    cohesion.mult(this.cohesionWeight);
    separation.mult(this.separationWeight);
    boundaries.mult(this.boundariesWeight);

    this.applyForce(alignment);
    this.applyForce(cohesion);
    this.applyForce(separation);
    this.applyForce(boundaries);
    this.applyForce(avoid);
  }
```
Actuel :
```javascript
  flock(boids, obstacles) {
    let avoid = this.avoid(obstacles);
    let alignment = this.align(boids);
    let cohesion = this.cohesion(boids);
    let separation = this.separation(boids);
    let boundaries = this.boundaries(this.boundariesX, this.boundariesY, this.boundariesWidth, this.boundariesHeight, this.boundariesDistance);
    //let boundaries = this.boundaries(100, 200, 800, 400, 25);

    avoid.mult(this.avoidWeight);
    alignment.mult(this.alignWeight);
    cohesion.mult(this.cohesionWeight);
    separation.mult(this.separationWeight);
    boundaries.mult(this.boundariesWeight);

    // MODIF : somme retournée, sans application ; orchestration par BehaviorManager.
    return alignment.add(cohesion).add(separation).add(boundaries).add(avoid).limit(this.maxForce); // MODIF : retourner la somme sans appliquer les forces.
  }
```
Diff exact :
```diff
--- 7-Boids/boids.js
+++ vehicle.js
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

### vehicle.js — applyForce

Source : `3-Arrival/vehicle.js`. SHA-256 extrait original : `4d23e8e8afe21680c11692dcd8e2e418b972a97beab6217159cdab33c0b0a0c3`.

Identique (diff vide).

### vehicle.js — update

Source : `3-Arrival/vehicle.js`. SHA-256 extrait original : `6765568d15a39f8c803a15994fc5f40e41703c6846585eb93abd9c6f7f4c8e9c`.

Identique (diff vide).

### vehicle.js — findProjection

Source : `5-3-PathFollowingComplex/vehicle.js`. SHA-256 extrait original : `45054ed0bcf990a00f7510de7122f8577af173d240b23f4563ed09842b7df27f`.

Identique (diff vide).

### vehicle.js — findProjectionObstacle

Source : `6-ObstacleAvoidance/vehicle.js`. SHA-256 extrait original : `feaf35d8a5d98dc868cd8c97ec9a817ffb2ed7812b1cc8e3105f6be192647916`.

Renommage pour éviter la collision entre deux fonctions de conventions différentes. Nécessaire au chargement global actuel ; restauration possible avec isolation des espaces de noms.

Original :
```javascript
function findProjection(pos, a, b) {
  let v1 = p5.Vector.sub(a, pos);
  let v2 = p5.Vector.sub(b, pos);
  v2.normalize();
  let sp = v1.dot(v2);
  v2.mult(sp);
  v2.add(pos);
  return v2;
}
```
Actuel :
```javascript
function findProjectionObstacle(pos, a, b) { // MODIF : nom distinct ; autre convention des arguments.
  let v1 = p5.Vector.sub(a, pos);
  let v2 = p5.Vector.sub(b, pos);
  v2.normalize();
  let sp = v1.dot(v2);
  v2.mult(sp);
  v2.add(pos);
  return v2;
}
```
Diff exact :
```diff
--- 6-ObstacleAvoidance/vehicle.js
+++ vehicle.js
@@ -1,4 +1,4 @@
-function findProjection(pos, a, b) {
+function findProjectionObstacle(pos, a, b) { // MODIF : nom distinct ; autre convention des arguments.
   let v1 = p5.Vector.sub(a, pos);
   let v2 = p5.Vector.sub(b, pos);
   v2.normalize();
```

### vehicle.js — constructor

Source : `6-ObstacleAvoidance/vehicle.js`. SHA-256 extrait original : `c135ac5b90e24dba6045eaf03988d59bc4a9df295ccc0b23f6a803bca8be8052`.

Initialisation commune ajoutée pour les méthodes de plusieurs TP et BehaviorManager. Nécessaire à l’assemblage actuel ; déplacement vers une sous-classe/adaptateur envisageable, pas de restauration isolée sûre.

Original :
```javascript
  constructor(x, y) {
    // position du véhicule
    this.pos = createVector(x, y);
    // vitesse du véhicule
    this.vel = createVector(0, 0);
    // accélération du véhicule
    this.acc = createVector(0, 0);
    // vitesse maximale du véhicule
    this.maxSpeed = 4;
    // force maximale appliquée au véhicule
    this.maxForce = 0.2;
    this.color = "white";
    // à peu près en secondes
    this.dureeDeVie = 5;

    this.r_pourDessin = 16;
    // rayon du véhicule pour l'évitement
    this.r = this.r_pourDessin * 3;

    // Pour évitement d'obstacle
    this.largeurZoneEvitementDevantVaisseau = this.r / 2;

    // chemin derrière vaisseaux
    this.path = [];
    this.pathMaxLength = 30;

   
  }
```
Actuel :
```javascript
  constructor(x, y) {
    // position du véhicule
    this.pos = createVector(x, y);
    // vitesse du véhicule
    this.vel = createVector(0, 0);
    // accélération du véhicule
    this.acc = createVector(0, 0);
    // vitesse maximale du véhicule
    this.maxSpeed = 4;
    // force maximale appliquée au véhicule
    this.maxForce = 0.2;
    this.color = "white";
    // à peu près en secondes
    this.dureeDeVie = 5;

    this.r_pourDessin = 16;
    // rayon du véhicule pour l'évitement
    this.r = this.r_pourDessin * 3;

    // Pour évitement d'obstacle
    this.largeurZoneEvitementDevantVaisseau = this.r / 2;

    // chemin derrière vaisseaux
    this.path = [];
    this.pathMaxLength = 30;

   
    // MODIF : état commun nécessaire aux méthodes réunies et au gestionnaire.
    this.rayonZoneDeFreinage = CONFIG.vehicle.slowRadius; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.distanceCercle = 150; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.wanderRadius = 50; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.wanderTheta = 0; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.displaceRange = 0.3; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.perceptionRadius = 25; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.alignWeight = 1.5; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.cohesionWeight = 1; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.separationWeight = 2; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.boundariesWeight = CONFIG.weights.boundaries; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.avoidWeight = CONFIG.weights.avoid; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.boundariesX = 0; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.boundariesY = 0; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.boundariesWidth = width; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.boundariesHeight = height; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.boundariesDistance = CONFIG.boundariesDistance; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.behaviors = new BehaviorManager(this); // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.maxSpeed = CONFIG.vehicle.maxSpeed; // MODIF : initialiser les dépendances réunies dans Vehicle.
    this.maxForce = CONFIG.vehicle.maxForce; // MODIF : initialiser les dépendances réunies dans Vehicle.
  }
```
Diff exact :
```diff
--- 6-ObstacleAvoidance/vehicle.js
+++ vehicle.js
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
+    this.boundariesWidth = width; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.boundariesHeight = height; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.boundariesDistance = CONFIG.boundariesDistance; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.behaviors = new BehaviorManager(this); // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.maxSpeed = CONFIG.vehicle.maxSpeed; // MODIF : initialiser les dépendances réunies dans Vehicle.
+    this.maxForce = CONFIG.vehicle.maxForce; // MODIF : initialiser les dépendances réunies dans Vehicle.
   }
```

### vehicle.js — drawArrow

Source : `2-PursueEvade/vehicle.js`. SHA-256 extrait original : `e390314ac8e323f0aaebcdc4454508852f847e325b194fa70d279e1ad5764a62`.

Identique (diff vide).

### path.js — path.js

Source : `5-3-PathFollowingComplex/path.js`. SHA-256 extrait original : `3f859584b75f9a7761d64a5affa840debf272f383b9a1f77e2b3d398b8d8dae5`.

Signature display étendue et retour du chemin dessiné en pointillés. Non indispensable à la navigation ; restauration possible avec dessin spécifique externe.

Original :
```javascript
class Path {
  constructor() {
    // Rayon arbitraire de 20 (c'est la demi-largeur de la route)
    this.radius = 20;
    this.points = [];
  }

  addPoint(x, y) {
    const point = createVector(x, y);
    this.points.push(point);
  }

  display() {
    push();
    strokeJoin(ROUND);

    // Route grise de largeur 2 * radius
    stroke(175);
    strokeWeight(this.radius * 2);
    noFill();
    beginShape();
    for (const v of this.points) {
      vertex(v.x, v.y);
    }
    endShape(CLOSE);

    // Ligne centrale noire
    stroke(0);
    strokeWeight(1);
    noFill();
    beginShape();
    for (const v of this.points) {
      vertex(v.x, v.y);
    }
    endShape(CLOSE);
    pop();
  }
}
```
Actuel :
```javascript
class Path {
  constructor() {
    // Rayon arbitraire de 20 (c'est la demi-largeur de la route)
    this.radius = 20;
    this.points = [];
  }

  addPoint(x, y) {
    const point = createVector(x, y);
    this.points.push(point);
  }

  display(returnFrom) { // MODIF : affichage seulement ; si returnFrom est donné, les segments qui suivent ce point (retour du chemin fermé) sont dessinés en pointillés gris.
    push();
    strokeJoin(ROUND);
    const shown = returnFrom === undefined ? this.points : this.points.slice(0, returnFrom + 1); // MODIF : affichage seulement, points du sentier visible.
    const close = returnFrom === undefined ? CLOSE : undefined; // MODIF : affichage seulement, sentier ouvert quand le retour est dessiné à part.

    // Route grise de largeur 2 * radius
    stroke(175);
    strokeWeight(this.radius * 2);
    noFill();
    beginShape();
    for (const v of shown) { // MODIF : affichage seulement (this.points sans returnFrom).
      vertex(v.x, v.y);
    }
    endShape(close); // MODIF : affichage seulement (CLOSE sans returnFrom).

    // Ligne centrale noire
    stroke(0);
    strokeWeight(1);
    noFill();
    beginShape();
    for (const v of shown) { // MODIF : affichage seulement (this.points sans returnFrom).
      vertex(v.x, v.y);
    }
    endShape(close); // MODIF : affichage seulement (CLOSE sans returnFrom).
    if (returnFrom !== undefined) { // MODIF : affichage seulement, segment de retour du chemin fermé (jamais suivi).
      drawingContext.setLineDash([4, 6]); // MODIF : affichage seulement, pointillés.
      stroke(120, 120, 120, 110); // MODIF : affichage seulement, gris discret.
      beginShape(); // MODIF : affichage seulement.
      for (let i = returnFrom; i <= this.points.length; i++) vertex(this.points[i % this.points.length].x, this.points[i % this.points.length].y); // MODIF : affichage seulement, retour jusqu’au premier point.
      endShape(); // MODIF : affichage seulement.
      drawingContext.setLineDash([]); // MODIF : affichage seulement, trait plein rétabli.
    } // MODIF : affichage seulement.
    pop();
  }
}
```
Diff exact :
```diff
--- 5-3-PathFollowingComplex/path.js
+++ path.js
@@ -10,29 +10,39 @@
     this.points.push(point);
   }
 
-  display() {
+  display(returnFrom) { // MODIF : affichage seulement ; si returnFrom est donné, les segments qui suivent ce point (retour du chemin fermé) sont dessinés en pointillés gris.
     push();
     strokeJoin(ROUND);
+    const shown = returnFrom === undefined ? this.points : this.points.slice(0, returnFrom + 1); // MODIF : affichage seulement, points du sentier visible.
+    const close = returnFrom === undefined ? CLOSE : undefined; // MODIF : affichage seulement, sentier ouvert quand le retour est dessiné à part.
 
     // Route grise de largeur 2 * radius
     stroke(175);
     strokeWeight(this.radius * 2);
     noFill();
     beginShape();
-    for (const v of this.points) {
+    for (const v of shown) { // MODIF : affichage seulement (this.points sans returnFrom).
       vertex(v.x, v.y);
     }
-    endShape(CLOSE);
+    endShape(close); // MODIF : affichage seulement (CLOSE sans returnFrom).
 
     // Ligne centrale noire
     stroke(0);
     strokeWeight(1);
     noFill();
     beginShape();
-    for (const v of this.points) {
+    for (const v of shown) { // MODIF : affichage seulement (this.points sans returnFrom).
       vertex(v.x, v.y);
     }
-    endShape(CLOSE);
+    endShape(close); // MODIF : affichage seulement (CLOSE sans returnFrom).
+    if (returnFrom !== undefined) { // MODIF : affichage seulement, segment de retour du chemin fermé (jamais suivi).
+      drawingContext.setLineDash([4, 6]); // MODIF : affichage seulement, pointillés.
+      stroke(120, 120, 120, 110); // MODIF : affichage seulement, gris discret.
+      beginShape(); // MODIF : affichage seulement.
+      for (let i = returnFrom; i <= this.points.length; i++) vertex(this.points[i % this.points.length].x, this.points[i % this.points.length].y); // MODIF : affichage seulement, retour jusqu’au premier point.
+      endShape(); // MODIF : affichage seulement.
+      drawingContext.setLineDash([]); // MODIF : affichage seulement, trait plein rétabli.
+    } // MODIF : affichage seulement.
     pop();
   }
 }
```

### entities/ram.js — getFrontExclusionCenter

Source : `3-Arrival/cockroachLeader.js`. SHA-256 extrait original : `e06983f0c3d9fd4d0248b606d521f24235460258aecceeb390680f7e2289291a`.

Identique (diff vide).

### entities/ram.js — getFormationSlot

Source : `3-Arrival/cockroachLeader.js`. SHA-256 extrait original : `737b14c2e5e8fd80b29aab965754c4c3abac6298a35ed98c4ca1cf6e287e752f`.

Identique (diff vide).

### entities/ram.js — update

Source : `3-Arrival/cockroachLeader.js`. SHA-256 extrait original : `c3d252530ee0c737218a79d853d3fe594c798fbd15d83bb1f022654edebc9aab`.

Identique (diff vide).

### entities/sheep.js — leaderFollowing

Source : `3-Arrival/cockroachSoldier.js`. SHA-256 extrait original : `ee803e1b52a9a86649e25ae1916d4fb0f40b478be89c09c575a7392a640e9743`.

applyBehaviors renommé ; forces mémorisées et activation dans BehaviorManager au lieu de applyForce. Nécessaire à l’orchestration actuelle ; restauration demande un adaptateur pour ne pas appliquer deux fois les forces.

Original :
```javascript
  applyBehaviors(leader, snakeHead = null) {
    if (!leader) {
      return;
    }

    // Priorité 1 : fuir la tête du serpent si elle s'approche dans le rayon de détection (sans changer maxSpeed)
    if (snakeHead) {
      const sdx = snakeHead.pos.x - this.pos.x;
      const sdy = snakeHead.pos.y - this.pos.y;
      if (sdx * sdx + sdy * sdy <= this.snakeDetectionRadius * this.snakeDetectionRadius) {
        const fleeSnakeForce = this.flee(snakeHead.pos);
        this.applyForce(fleeSnakeForce);
        return;
      }
    }

    // Si le leader s'arrête, toute la formation s'arrête
    if (leader.isHalted) {
      this.vel.set(0, 0);
      this.acc.set(0, 0);
      return;
    }

    // Règle Leader Following : fuir la zone devant le leader si on s'y trouve
    const frontCenter = leader.getFrontExclusionCenter();
    const dx = this.pos.x - frontCenter.x;
    const dy = this.pos.y - frontCenter.y;
    const frontRadiusSq = leader.frontZoneRadius * leader.frontZoneRadius;

    if (dx * dx + dy * dy < frontRadiusSq) {
      const fleeForce = this.flee(frontCenter);
      fleeForce.mult(1.6);
      this.applyForce(fleeForce);
      return;
    }

    // Sinon, rejoindre sa case dans la formation 4x4 derrière le leader
    const slotPos = leader.getFormationSlot(this.row, this.col);
    if (
      Math.abs(slotPos.x - this.pos.x) < 1.5 &&
      Math.abs(slotPos.y - this.pos.y) < 1.5 &&
      leader.isHalted &&
      this.vel.magSq() < 0.04
    ) {
      this.vel.set(0, 0);
      this.acc.set(0, 0);
      return;
    }

    const arriveForce = this.arrive(slotPos, 0);
    this.applyForce(arriveForce);
  }
```
Actuel :
```javascript
  leaderFollowing(leader, snakeHead = null) { // MODIF : nom distinct ; choisit le comportement actif au lieu d’appliquer la force.
    if (!leader) {
      return;
    }

    // Priorité 1 : fuir la tête du serpent si elle s'approche dans le rayon de détection (sans changer maxSpeed)
    if (snakeHead) {
      const sdx = snakeHead.pos.x - this.pos.x;
      const sdy = snakeHead.pos.y - this.pos.y;
      if (sdx * sdx + sdy * sdy <= this.snakeDetectionRadius * this.snakeDetectionRadius) {
        const fleeSnakeForce = this.flee(snakeHead.pos);
        this.applyForce(fleeSnakeForce);
        return;
      }
    }

    // Si le leader s'arrête, toute la formation s'arrête
    if (leader.isHalted) {
      this.vel.set(0, 0);
      this.acc.set(0, 0);
      return;
    }

    // Règle Leader Following : fuir la zone devant le leader si on s'y trouve
    const frontCenter = leader.getFrontExclusionCenter();
    const dx = this.pos.x - frontCenter.x;
    const dy = this.pos.y - frontCenter.y;
    const frontRadiusSq = leader.frontZoneRadius * leader.frontZoneRadius;

    if (dx * dx + dy * dy < frontRadiusSq) {
      const fleeForce = this.flee(frontCenter);
      fleeForce.mult(1.6);
      this.evadeFrontForce = fleeForce; // MODIF : force mémorisée puis retournée au BehaviorManager, au lieu de applyForce.
      this.behaviors.activate('evadeFront').deactivate('followLeader'); // MODIF : commutation de comportements au lieu d’appliquer la force.
      return;
    }

    // Sinon, rejoindre sa case dans la formation 4x4 derrière le leader
    const slotPos = leader.getFormationSlot(this.row, this.col);
    if (
      Math.abs(slotPos.x - this.pos.x) < 1.5 &&
      Math.abs(slotPos.y - this.pos.y) < 1.5 &&
      leader.isHalted &&
      this.vel.magSq() < 0.04
    ) {
      this.vel.set(0, 0);
      this.acc.set(0, 0);
      return;
    }

    const arriveForce = this.arrive(slotPos, 0);
    this.followLeaderForce = arriveForce; // MODIF : force mémorisée puis retournée au BehaviorManager, au lieu de applyForce.
    this.behaviors.activate('followLeader').deactivate('evadeFront'); // MODIF : commutation de comportements au lieu d’appliquer la force.
  }
```
Diff exact :
```diff
--- 3-Arrival/cockroachSoldier.js
+++ entities/sheep.js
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

### entities/obstacle.js — constructor

Source : `6-ObstacleAvoidance/obstacle.js`. SHA-256 extrait original : `35fb4083a2546b16e54ce6a8a57a3cedc99ee4c9c93a832b8a95c3dba4a3a13c`.

super et vitesse nulle ajoutés dans une classe devenue sous-classe de Vehicle. Nécessaire à la règle actuelle des objets Vehicle ; restauration possible par composition autour de l’Obstacle original, après validation de la règle d’héritage.

Original :
```javascript
  constructor(x, y, r, couleur) {
    this.pos = createVector(x, y);
    this.r = r;
    this.color = couleur;
  }
```
Actuel :
```javascript
  constructor(x, y, r, couleur) {
    super(x, y); // MODIF : Obstacle hérite de Vehicle, qui crée la position (createVector(x, y)).
    this.r = r;
    this.color = couleur;
    this.maxSpeed = 0; // MODIF : immobile tant qu’aucune force ne le déplace.
  }
```
Diff exact :
```diff
--- 6-ObstacleAvoidance/obstacle.js
+++ entities/obstacle.js
@@ -1,5 +1,6 @@
   constructor(x, y, r, couleur) {
-    this.pos = createVector(x, y);
+    super(x, y); // MODIF : Obstacle hérite de Vehicle, qui crée la position (createVector(x, y)).
     this.r = r;
     this.color = couleur;
+    this.maxSpeed = 0; // MODIF : immobile tant qu’aucune force ne le déplace.
   }
```

### entities/obstacle.js — show

Source : `6-ObstacleAvoidance/obstacle.js`. SHA-256 extrait original : `45b03912f5920dff045be46b940055faa084b2fa745e8239842e35c87f8b65a5`.

Identique (diff vide).

## Bilan

24 extraits identiques ; 14 adaptations examinées. flee et evade restaurés à l’identique avec autorisation explicite du propriétaire. Sauvegarde dans verification/avant-restauration. Les 16 adaptations historiques sont classées dans verification/analyse-vehicle.md ; seules 14 restent présentes. Toute autre restauration attend une autorisation.

## Contrôle après chaque phase

```sh
python3 tools/pedagogical_audit.py --check
python3 tools/compare_sources.py --check --audit
```
Le premier contrôle échoue si les fichiers sources, extraits ou décisions générées divergent du présent rapport. Ne régénérer la référence qu’après revue des écarts.

## Three.js

Rendu et synchronisation seulement : (x, y) IA vers (X, Z), altitude vers Y. Aucune nouvelle implémentation de steering. Toute modification du code original demande une autorisation préalable. Les règles spécifiques du professeur sur les assistants IA restent à confirmer dans les supports disponibles ; aucune autorisation du professeur n’est déduite de l’usage antérieur des assistants.
