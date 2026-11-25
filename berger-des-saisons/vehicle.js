// Bibliothèque du cours réunie pour Le Berger des Saisons.
// Les différences autorisées sont répertoriées dans ARCHITECTURE.md.

// copié de prof-buffa/5-3-PathFollowingComplex/vehicle.js
// Projection : a + unitaire(b − a) × ((p − a) · unitaire(b − a)).
function findProjection(p, a, b) {
  // Vector from a to p
  let ap = p5.Vector.sub(p, a);
  // Vector from a to b
  let ab = p5.Vector.sub(b, a);
  ab.normalize(); // Normalize the line
  // Project vector "diff" onto line by using the dot product
  ab.mult(ap.dot(ab));
  let normalPoint = p5.Vector.add(a, ab);
  return normalPoint;
}

// copié de prof-buffa/6-ObstacleAvoidance/vehicle.js
// Projection depuis pos sur la direction b − pos ; convention distincte.
function findProjectionObstacle(pos, a, b) { // MODIF : nom distinct ; autre convention des arguments.
  let v1 = p5.Vector.sub(a, pos);
  let v2 = p5.Vector.sub(b, pos);
  v2.normalize();
  let sp = v1.dot(v2);
  v2.mult(sp);
  v2.add(pos);
  return v2;
}

// copié de prof-buffa/2-PursueEvade/vehicle.js
// Dessine le vecteur utilisé par le debug de l’interception parfaite.
function drawArrow(base, vec, myColor) {
  push();
  stroke(myColor);
  strokeWeight(3);
  fill(myColor);
  translate(base.x, base.y);
  line(0, 0, vec.x, vec.y);
  rotate(vec.heading());
  let arrowSize = 7;
  translate(vec.mag() - arrowSize, 0);
  triangle(0, arrowSize / 2, 0, -arrowSize / 2, arrowSize, 0);
  pop();
}

class Vehicle {
  static debug = false;

  // copié de prof-buffa/6-ObstacleAvoidance/vehicle.js
  // Rayons du cours : r = 3 × r_pourDessin, zone = r / 2.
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

  // copié de prof-buffa/1-Seek/vehicle.js
  // Reynolds : F = limiter(maxSpeed × direction(cible − pos) − vel, maxForce).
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

  // copié de prof-buffa/1-Seek/vehicle.js
  // Reynolds : vitesse désirée = maxSpeed dans la direction opposée à la cible, puis F = désirée − vel.
  // Le cours inverse la force du seek (vel − désirée) : nulle pour un véhicule qui fonce déjà sur la
  // cible. Correction des slides (« implémentation correcte ») : on inverse la vitesse désirée.
  flee(target) {
    // inverse de seek !
    let vitesseDesiree = p5.Vector.sub(this.pos, target); // MODIF : implémentation correcte des slides, on inverse la VITESSE DÉSIRÉE et non la force.
    vitesseDesiree.setMag(this.maxSpeed); // MODIF : vitesse désirée de norme maxSpeed, à l’opposé de la cible.
    let force = p5.Vector.sub(vitesseDesiree, this.vel); // MODIF : pilotage de Reynolds, désirée − vitesse.
    force.limit(this.maxForce); // MODIF : force limitée à maxForce.
    return force; // MODIF : force de fuite corrigée (non nulle quand le véhicule court vers la cible).
  }

  // copié de prof-buffa/3-Arrival/vehicle.js
  // Reynolds : vitesse désirée interpolée entre d et le rayon de freinage, puis F = désirée − vel.
  arrive(target, d=0) {
    // 2nd argument true enables the arrival behavior
    // 3rd argument d is the distance behind the target
    // for "snake" behavior
    return this.seek(target, true, d);
  }

  // copié de prof-buffa/3-Arrival/vehicle.js
  // Reynolds : vitesse désirée interpolée entre d et le rayon de freinage, puis F = désirée − vel.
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

  // copié de prof-buffa/2-PursueEvade/vehicle.js
  // Reynolds : anticipation de la cible, puis seek ; evade inverse la force. Interception parfaite par la loi des sinus.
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

  // copié de prof-buffa/2-PursueEvade/vehicle.js
  // Reynolds : point prédit de la cible (comme pursue), puis vitesse désirée opposée à ce point.
  // Le cours inversait la force de pursue : nulle pour un véhicule qui fonce vers le point prédit.
  evade(target) {
    // TODO : on inverse la logique de pursue
    let pointPredit = target.vel.copy().mult(20).add(target.pos); // MODIF : implémentation correcte (comme flee) : point prédit de pursue, 20 images d’avance.
    let vitesseDesiree = p5.Vector.sub(this.pos, pointPredit).setMag(this.maxSpeed); // MODIF : on inverse la VITESSE DÉSIRÉE vers le point prédit, pas la force.
    let force = p5.Vector.sub(vitesseDesiree, this.vel).limit(this.maxForce); // MODIF : pilotage de Reynolds (désirée − vitesse) au lieu de pursue(target).mult(-1).
    return force;
  }

  // copié de prof-buffa/2-PursueEvade/vehicle.js
  // Reynolds : anticipation de la cible, puis seek ; evade inverse la force. Interception parfaite par la loi des sinus.
  computePerfectInterceptionPoint(vehicle) {
    const targetSpeed = vehicle.vel.mag();
    if (targetSpeed < 1e-4 || this.maxSpeed < 1e-4) {
      return vehicle.pos.copy();
    }

    const toMe = p5.Vector.sub(this.pos, vehicle.pos);
    const dist = toMe.mag();
    if (dist < 1e-4) {
      return vehicle.pos.copy();
    }

    const speedRatio = targetSpeed / this.maxSpeed;
    const targetAngle = vehicle.vel.angleBetween(toMe);
    const sinMyAngle = Math.sin(targetAngle) * speedRatio;

    let prediction;
    if (Math.abs(sinMyAngle) < 1) {
      const myAngle = Math.asin(sinMyAngle);
      const denom = Math.sin(PI - myAngle - targetAngle);
      if (Math.abs(denom) > 1e-4) {
        prediction = (dist * Math.sin(myAngle)) / denom;
      } else {
        // Trajectoire colinéaire : estimation linéaire du temps d'interception
        prediction = (dist / (this.maxSpeed + targetSpeed)) * targetSpeed;
      }
    } else {
      // Cible plus rapide que le poursuiveur : anticipation bornée
      prediction = Math.min(dist * 0.75, targetSpeed * 15);
    }

    if (!Number.isFinite(prediction) || prediction < 0) {
      prediction = 0;
    } else {
      prediction = Math.min(prediction, dist * 2);
    }

    const interception = vehicle.vel.copy();
    interception.setMag(prediction);
    interception.add(vehicle.pos);
    return interception;
  }

  // copié de prof-buffa/2-PursueEvade/vehicle.js
  // Reynolds : anticipation de la cible, puis seek ; evade inverse la force. Interception parfaite par la loi des sinus.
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

  // copié de prof-buffa/2-PursueEvade/vehicle.js
  // Reynolds : anticipation de la cible, puis seek ; evade inverse la force. Interception parfaite par la loi des sinus.
  evadePerfect(vehicle, showInterception = false) {
    return this.pursuePerfect(vehicle, showInterception).mult(-1);
  }

  // copié de prof-buffa/4-Wander/vehicle.js
  // Reynolds : cible sur un cercle projeté ; force directe cible − pos, bornée, et angle perturbé aléatoirement.
  wander() {
    // 1. Centre du cercle projeté à distanceCercle devant le vaisseau
    const forward = this.vel.magSq() > 1e-4
      ? this.vel.copy().normalize()
      : createVector(1, 0);
    const pointDevant = p5.Vector.mult(forward, this.distanceCercle).add(this.pos);

    // 2. Point cible sur le cercle de rayon wanderRadius
    const heading = this.vel.magSq() > 1e-4 ? this.vel.heading() : 0;
    const theta = this.wanderTheta + heading;
    const pointSurLeCercle = createVector(
      pointDevant.x + this.wanderRadius * Math.cos(theta),
      pointDevant.y + this.wanderRadius * Math.sin(theta)
    );

    // 3. Perturbation aléatoire bornée de l'angle pour la frame suivante
    this.wanderTheta += random(-this.displaceRange, this.displaceRange);

    // 4. Force de steering directe : vecteur du vaisseau vers le point sur le cercle, borné par maxForce
    const force = p5.Vector.sub(pointSurLeCercle, this.pos);
    force.limit(this.maxForce);

    if (Vehicle.debug) {
      this.drawWanderDebug(pointDevant, pointSurLeCercle, force);
    }

    return force;
  }

  // copié de prof-buffa/4-Wander/vehicle.js
  // Reynolds : cible sur un cercle projeté ; force directe cible − pos, bornée, et angle perturbé aléatoirement.
  drawWanderDebug(pointDevant, pointSurLeCercle, steeringForce) {
    push();

    // Ligne pointillée de distance vers le centre du cercle
    stroke(255, 255, 255, 110);
    strokeWeight(1.5);
    drawingContext.setLineDash([5, 8]);
    line(this.pos.x, this.pos.y, pointDevant.x, pointDevant.y);
    drawingContext.setLineDash([]);

    // Cercle de Wander
    noFill();
    stroke(255, 255, 255, 180);
    strokeWeight(1.5);
    circle(pointDevant.x, pointDevant.y, this.wanderRadius * 2);

    // Centre du cercle (rouge)
    noStroke();
    fill(239, 68, 68);
    circle(pointDevant.x, pointDevant.y, 8);

    // Rayon interne du cercle vers le point cible
    stroke(148, 163, 184, 180);
    strokeWeight(1);
    line(pointDevant.x, pointDevant.y, pointSurLeCercle.x, pointSurLeCercle.y);

    // Vecteur direction désirée (vaisseau -> point sur le cercle)
    stroke(250, 204, 21, 180);
    strokeWeight(1.5);
    line(this.pos.x, this.pos.y, pointSurLeCercle.x, pointSurLeCercle.y);

    // Point cible sur le cercle (vert)
    noStroke();
    fill(34, 197, 94);
    circle(pointSurLeCercle.x, pointSurLeCercle.y, 12);

    // Vecteur vitesse (cyan)
    this.drawArrow(this.pos, p5.Vector.mult(this.vel, 10), color(56, 189, 248));

    // Vecteur force de steering résultante (orange)
    this.drawArrow(this.pos, p5.Vector.mult(steeringForce, 180), color(251, 146, 60));

    pop();
  }

  // copié de prof-buffa/4-Wander/vehicle.js
  // Reynolds : cible sur un cercle projeté ; force directe cible − pos, bornée, et angle perturbé aléatoirement.
  drawArrow(base, vec, col) {
    if (vec.magSq() < 1e-3) {
      return;
    }
    push();
    stroke(col);
    strokeWeight(2.5);
    fill(col);
    translate(base.x, base.y);
    line(0, 0, vec.x, vec.y);
    rotate(vec.heading());
    const arrowSize = 6;
    translate(vec.mag() - arrowSize, 0);
    triangle(0, arrowSize * 0.5, 0, -arrowSize * 0.5, arrowSize, 0);
    pop();
  }

  // copié de prof-buffa/5-3-PathFollowingComplex/vehicle.js
  // Reynolds : projection scalaire sur chaque segment ; seek vers la projection avancée de 25 px si hors du couloir.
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

  // copié de prof-buffa/6-ObstacleAvoidance/vehicle.js
  // Reynolds : anticipation à 30 et 15 images, répulsion de l’obstacle menaçant.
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

  // copié de prof-buffa/6-ObstacleAvoidance/vehicle.js
  // Reynolds : désirée orientée depuis l’obstacle vers le point anticipé, puis F = limiter(désirée − vel).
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

  // copié de prof-buffa/6-ObstacleAvoidance/vehicle.js
  // Reynolds : confinement, voisinage ou séparation suivant la méthode ; boundaries conserve le retour original de vitesseDesiree.
  boundaries(bx, by, bw, bh, d) {
    let vitesseDesiree = null;

    const xBordGauche = bx + d;
    const xBordDroite = bx + bw - d;
    const yBordHaut = by + d;
    const yBordBas = by + bh - d;

    // si le véhicule est trop à gauche ou trop à droite
    if (this.pos.x < xBordGauche) {
      // 
      vitesseDesiree = createVector(this.maxSpeed, this.vel.y);
    } else if (this.pos.x > xBordDroite) {
      vitesseDesiree = createVector(-this.maxSpeed, this.vel.y);
    }

    if (this.pos.y < yBordHaut) {
      vitesseDesiree = createVector(this.vel.x, this.maxSpeed);
    } else if (this.pos.y > yBordBas) {
      vitesseDesiree = createVector(this.vel.x, -this.maxSpeed);
    }

    if (vitesseDesiree !== null) {
      vitesseDesiree.setMag(this.maxSpeed);
      const force = p5.Vector.sub(vitesseDesiree, this.vel);
      vitesseDesiree.limit(this.maxForce);
      return vitesseDesiree;
    }

    if (Vehicle.debug) {
      // dessin du cadre de la zone
      push();

      noFill();
      stroke("white");
      rect(bx, by, bw, bh);

      // et du rectangle intérieur avec une bordure rouge de d pixels
      stroke("red");
      rect(bx + d, by + d, bw - 2 * d, bh - 2 * d);

      pop();
    }

    // si on est pas près du bord (vitesse désirée nulle), on renvoie un vecteur nul
    return createVector(0, 0);
  }

  // copié de prof-buffa/6-ObstacleAvoidance/vehicle.js
  // Reynolds : confinement, voisinage ou séparation suivant la méthode ; boundaries conserve le retour original de vitesseDesiree.
  getObstacleLePlusProche(obstacles) {
    let plusPetiteDistance = 100000000;
    let obstacleLePlusProche = undefined;

    obstacles.forEach(o => {
      // Je calcule la distance entre le vaisseau et l'obstacle
      const distance = this.pos.dist(o.pos);

      if (distance < plusPetiteDistance) {
        plusPetiteDistance = distance;
        obstacleLePlusProche = o;
      }
    });

    return obstacleLePlusProche;
  }

  // copié de prof-buffa/6-ObstacleAvoidance/vehicle.js
  // Reynolds : confinement, voisinage ou séparation suivant la méthode ; boundaries conserve le retour original de vitesseDesiree.
  getVehiculeLePlusProche(vehicules) {
    let plusPetiteDistance = Infinity;
    let vehiculeLePlusProche = undefined;

    vehicules.forEach(v => {
      if (v != this) {
        // Je calcule la distance entre le vaisseau et le vehicule
        const distance = this.pos.dist(v.pos);
        if (distance < plusPetiteDistance) {
          plusPetiteDistance = distance;
          vehiculeLePlusProche = v;
        }
      }
    });

    return vehiculeLePlusProche;
  }

  // copié de prof-buffa/6-ObstacleAvoidance/vehicle.js
  // Reynolds : confinement, voisinage ou séparation suivant la méthode ; boundaries conserve le retour original de vitesseDesiree.
  getClosestObstacle(pos, obstacles) {
    // on parcourt les obstacles et on renvoie celui qui est le plus près du véhicule
    let closestObstacle = null;
    let closestDistance = 1000000000;
    for (let obstacle of obstacles) {
      let distance = pos.dist(obstacle.pos);
      if (closestObstacle == null || distance < closestDistance) {
        closestObstacle = obstacle;
        closestDistance = distance;
      }
    }
    return closestObstacle;
  }

  // copié de prof-buffa/6-ObstacleAvoidance/vehicle.js
  // Reynolds : confinement, voisinage ou séparation suivant la méthode ; boundaries conserve le retour original de vitesseDesiree.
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

  // copié de prof-buffa/6-ObstacleAvoidance/vehicle.js
  // Reynolds : confinement, voisinage ou séparation suivant la méthode ; boundaries conserve le retour original de vitesseDesiree.
  drawVector(pos, v, color) {
    push();
    // Dessin du vecteur vitesse
    // Il part du centre du véhicule et va dans la direction du vecteur vitesse
    strokeWeight(3);
    stroke(color);
    line(pos.x, pos.y, pos.x + v.x, pos.y + v.y);
    // dessine une petite fleche au bout du vecteur vitesse
    let arrowSize = 5;
    translate(pos.x + v.x, pos.y + v.y);
    rotate(v.heading());
    translate(-arrowSize / 2, 0);
    triangle(0, arrowSize / 2, 0, -arrowSize / 2, arrowSize, 0);
    pop();
  }

  // copié de prof-buffa/7-Boids/boids.js
  // Reynolds : moyenne des vitesses (align), positions (cohesion), répulsion en 1/d² (separation), somme pondérée (flock).
  align(boids) {
    let perceptionRadius = this.perceptionRadius;

    let steering = createVector();
    let total = 0;
    for (let other of boids) {
      let d = dist(this.pos.x, this.pos.y, other.pos.x, other.pos.y);
      if (other != this && d < perceptionRadius) {
        steering.add(other.vel);
        total++;
      }
    }
    if (total > 0) {
      steering.div(total);
      steering.setMag(this.maxSpeed);
      steering.sub(this.vel);
      steering.limit(this.maxForce);
    }
    return steering;
  }

  // copié de prof-buffa/7-Boids/boids.js
  // Reynolds : moyenne des vitesses (align), positions (cohesion), répulsion en 1/d² (separation), somme pondérée (flock).
  separation(boids) {
    let perceptionRadius = this.perceptionRadius;

    let steering = createVector();
    let total = 0;

    for (let other of boids) {
      let d = dist(this.pos.x, this.pos.y, other.pos.x, other.pos.y);
      if (other != this && d < perceptionRadius) {
        let diff = p5.Vector.sub(this.pos, other.pos);
        diff.div(d * d);
        steering.add(diff);
        total++;
      }
    }
    if (total > 0) {
      steering.div(total);
      steering.setMag(this.maxSpeed);
      steering.sub(this.vel);
      steering.limit(this.maxForce);
    }
    return steering;
  }

  // copié de prof-buffa/7-Boids/boids.js
  // Reynolds : moyenne des vitesses (align), positions (cohesion), répulsion en 1/d² (separation), somme pondérée (flock).
  cohesion(boids) {
    let perceptionRadius = 2 * this.perceptionRadius;

    let steering = createVector();
    let total = 0;

    for (let other of boids) {
      let d = dist(this.pos.x, this.pos.y, other.pos.x, other.pos.y);
      if (other != this && d < perceptionRadius) {
        steering.add(other.pos);
        total++;
      }
    }
    if (total > 0) {
      steering.div(total);

      steering.sub(this.pos);
      steering.setMag(this.maxSpeed);
      steering.sub(this.vel);
      steering.limit(this.maxForce);
    }
    return steering;
  }

  // copié de prof-buffa/7-Boids/boids.js
  // Reynolds : moyenne des vitesses (align), positions (cohesion), répulsion en 1/d² (separation), somme pondérée (flock).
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

  // copié de prof-buffa/3-Arrival/vehicle.js
  // Intégration du modèle de Reynolds, masse 1 : acc += force ; vel += acc ; pos += vel ; remise à zéro de acc.
  applyForce(force) {
    this.acc.add(force);
  }

  // copié de prof-buffa/3-Arrival/vehicle.js
  // Intégration du modèle de Reynolds, masse 1 : acc += force ; vel += acc ; pos += vel ; remise à zéro de acc.
  update() {
    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    this.pos.add(this.vel);
    this.acc.set(0, 0);
  }

  // Applique une seule fois la somme pondérée calculée par le gestionnaire.
  applyBehaviors() {
    this.applyForce(this.behaviors.getSteeringForce());
  }

  // Scène de test : triangle orienté dans le sens du mouvement, isolé graphiquement.
  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading());
    fill(CONFIG.palette.vehicle);
    stroke(CONFIG.palette.ink);
    strokeWeight(2);
    triangle(-this.r_pourDessin, -this.r_pourDessin / 2,
      -this.r_pourDessin, this.r_pourDessin / 2, this.r_pourDessin, 0);
    pop();
  }
}
