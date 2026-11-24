class Vehicle {
  static debug = false;

  constructor(x, y) {
    // position du véhicule
    this.pos = createVector(x, y);
    // vitesse du véhicule
    this.vel = createVector(0, 0);
    // accélération du véhicule
    this.acc = createVector(0, 0);
    // vitesse maximale du véhicule
    this.maxSpeed = 10;
    // force maximale appliquée au véhicule
    this.maxForce = 0.25;
    // rayon du véhicule
    this.r = 16;
    this.rayonDetection = CONFIG.attackerDetection;
    this.lastTrail = 0;
    this.wanderAngle = null;
    this.wanderPhase = random(1000);
    this.wanderHeading = random(TWO_PI);
    this.wanderPoint = createVector();
    this.lastForce = createVector();
    this.interceptionPoint = createVector();
    // Physique de vol (tâche 15), active seulement pour les avions (isAircraft).
    this.isAircraft = false;
    this.roll = 0;
    this.altitude = 0;
    this.cruiseAltitude = 0;
    this.frameLateral = 0;
    this.stalled = false;
  }

  /*
   seek est une méthode qui permet de faire se rapprocher le véhicule de la cible passée en paramètre
   */
    seek(target) {
    // on calcule la direction vers la cible
    // C'est l'ETAPE 1 (action : se diriger vers une cible)
    let force = p5.Vector.sub(target, this.pos);

    // Dessous c'est l'ETAPE 2 : le pilotage (comment on se dirige vers la cible)
    // on limite ce vecteur à la longueur maxSpeed
    force.setMag(this.maxSpeed);
    // on calcule la force à appliquer pour atteindre la cible
    force.sub(this.vel);
    // on limite cette force à la longueur maxForce
    force.limit(this.maxForce);
    // on applique la force au véhicule
    return force;
  }

  // Fuite : direction désirée opposée à celle de seek.
  flee(target, distanceDeDetection = Infinity) {
    const point = target.pos || target;
    if (this.pos.dist(point) > distanceDeDetection) return createVector();
    // Reynolds : on inverse la vitesse désirée, puis on soustrait la vitesse actuelle.
    // F = limit(maxSpeed × unitaire(pos − cible) − vel, maxForce).
    // −seek donnerait −vitesseDésirée + vel : cela accélérerait dans le mauvais sens.
    const desired = p5.Vector.sub(this.pos, point);
    if (desired.magSq() === 0) desired.set(cos(this.wanderHeading), sin(this.wanderHeading));
    return desired.setMag(this.maxSpeed).sub(this.vel).limit(this.maxForce);
  }

  /* Poursuite d'un point devant la target !
     cette methode renvoie la force à appliquer au véhicule
  */
  pursue(target, predictionFrames = CONFIG.predictionFrames) {
    // Projection linéaire du cours : q = posCible + velCible × n images.
    this.interceptionPoint.set(target.vel).mult(predictionFrames).add(target.pos);
    return this.seek(this.interceptionPoint);
  }

  /* inverse de pursue
     cette methode renvoie la force à appliquer au véhicule
  */
  evade(target) {
    // Point prédit q = posMenace + velMenace × horizon ; fuite de q, pas −pursue.
    this.interceptionPoint.set(target.vel).mult(CONFIG.predictionFrames).add(target.pos);
    return this.flee(this.interceptionPoint);
  }

  /**
   * Calcule le point d'interception parfait par la loi des sinus
   * (avec repli sécurisé pour éviter NaN lorsque les vecteurs sont colinéaires
   * ou lorsque la cible est plus rapide que le poursuiveur).
   */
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

  /**  Fonction de poursuite parfaite (avec le point devant la
  target qui se rapproche quand le poursuiveur se rapproche)
  */
<<<<<<< HEAD
  pursuePerfect(vehicle) {
    // Distance actuelle entre attaquant A et cible C : d = |C − A|.
    const dist = this.pos.dist(vehicle.pos);
    // Horizon de secours T = d / vitesseAttaquant (zéro si division impossible).
    const fallbackFrames = this.maxSpeed > 0 ? dist / this.maxSpeed : 0;
    // Sans déplacement ou sans distance, la géométrie du triangle est dégénérée.
    if (this.maxSpeed === 0 || vehicle.vel.mag() === 0 || dist === 0) {
      return this.pursue(vehicle, fallbackFrames);
    }
    // Rapport des côtés parcourus pendant le même temps : Vc / Va.
    const speed_ratio = vehicle.vel.mag() / this.maxSpeed;
    // Angle entre la vitesse de C et la direction C → A.
    const target_angle = vehicle.vel.angleBetween(p5.Vector.sub(this.pos, vehicle.pos));
    // Loi des sinus : sin(angleVisée) = sin(angleCible) × Vc / Va.
    const sine = sin(target_angle) * speed_ratio;
    // Cible plus rapide ou asin impossible : prédiction linéaire de secours.
    if (speed_ratio > 1 || !Number.isFinite(sine) || Math.abs(sine) > 1) {
      return this.pursue(vehicle, fallbackFrames);
    }
    // Angle que doit prendre l’attaquant pour rejoindre le point d’interception.
    const my_angle = asin(sine);
    // Le troisième angle du triangle vaut PI − angleVisée − angleCible.
    const denominator = sin(PI - my_angle - target_angle);
    // Un triangle aplati ne permet pas de diviser par ce sinus.
    if (Math.abs(denominator) < 0.000001) return this.pursue(vehicle, fallbackFrames);
    // Distance que parcourra C : dC = d × sin(angleVisée) / sin(troisièmeAngle).
    const prediction = dist * sin(my_angle) / denominator;
    // On exclut une interception dans le passé et tout résultat non fini.
    if (!Number.isFinite(prediction) || prediction < 0) return this.pursue(vehicle, fallbackFrames);
    // Point futur : I = C + unitaire(velCible) × dC, sans modifier la cible.
    this.interceptionPoint.set(vehicle.vel).setMag(prediction).add(vehicle.pos);
    // Pilotage de Reynolds vers I : F = limit(vitesseDésirée − vel, maxForce).
    return this.seek(this.interceptionPoint);
=======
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

  /**
   * Évasion parfaite : force opposée à pursuePerfect(vehicle).
   * Réutilisable par toute sous-classe de Vehicle.
   */
  evadePerfect(vehicle, showInterception = false) {
    return this.pursuePerfect(vehicle, showInterception).mult(-1);
>>>>>>> upstream/main
  }

  // Arrive (cours 3-Arrival) : seek qui ralentit dans le rayon de freinage.
  // vitesseDésirée = maxSpeed × min(1, d / rayon) ; F = limit(désirée − vel, maxForce).
  arrive(target, slowRadius = CONFIG.arriveRadius) {
    const desired = p5.Vector.sub(target, this.pos);
    const distance = desired.mag();
    if (distance === 0) return createVector();
    const speed = distance < slowRadius ? map(distance, 0, slowRadius, 0, this.maxSpeed) : this.maxSpeed;
    return desired.setMag(speed).sub(this.vel).limit(this.maxForce);
  }

  // Separation de Reynolds : somme des unitaire(p − pVoisin) / d pour les voisins
  // à moins de radius, puis F = limit(maxSpeed × unitaire(somme) − vel, maxForce).
  // Force nulle sans voisin proche.
  separation(others, radius = CONFIG.separationRadius) {
    const sum = createVector();
    for (const other of others) {
      if (other === this) continue;
      const d = this.pos.dist(other.pos);
      if (d > 0 && d < radius) sum.add(p5.Vector.sub(this.pos, other.pos).div(d * d));
    }
    if (sum.magSq() === 0) return sum;
    return sum.setMag(this.maxSpeed).sub(this.vel).limit(this.maxForce);
  }

  wander() {
    // Wander de Reynolds : un point mobile sur un cercle projeté devant l’agent.
    // L’angle du point sur le cercle est dans le repère MONDE.
    // Le réadditionner au cap courant à chaque image entretenait des petits cercles.
    if (this.wanderAngle === null) {
      this.wanderAngle = this.vel.magSq() > 0.000001 ? this.vel.heading() : this.wanderHeading;
    }
    // Le bruit fait varier cette direction doucement, en radians par seconde.
    const seconds = deltaTime / 1000;
    this.wanderPhase += CONFIG.wanderNoiseSpeed * seconds;
    this.wanderAngle += (noise(this.wanderPhase) * 2 - 1) * CONFIG.wanderTurnRate * seconds;
    // À l’arrêt, conserver le dernier cap pour pouvoir repartir sans saut d’orientation.
    if (this.vel.magSq() > 0.000001) this.wanderHeading = this.vel.heading();
    // q = pos + distance × unitaire(cap) + rayon × unitaire(angleMonde).
    this.wanderPoint.set(cos(this.wanderHeading), sin(this.wanderHeading))
      .mult(CONFIG.wanderDistance).add(this.pos);
    this.wanderPoint.add(
      CONFIG.wanderRadius * cos(this.wanderAngle),
      CONFIG.wanderRadius * sin(this.wanderAngle)
    );
    // F = limit(maxSpeed × unitaire(q − pos) − vel, maxForce).
    return this.seek(this.wanderPoint);
  }

  applyBehaviors(target) {
    // Somme pondérée à un terme pour la tâche 0 : F = poids × poursuite.
    const force = CONFIG.perfectPursuit ? this.pursuePerfect(target) : this.pursue(target);
    this.lastForce.set(force).mult(CONFIG.pursuitWeight);
    this.applyForce(this.lastForce);
  }

  // Ombre au sol : plus l'avion est haut, plus elle s'écarte (décalage
  // 8 + 0,25 × alt, 10 + 0,35 × alt), rétrécit (1 / (1 + alt / 150)) et pâlit.
  showShadow() {
    const altitude = this.altitude;
    push();
    translate(this.pos.x + 8 + altitude * 0.25, this.pos.y + 10 + altitude * 0.35);
    rotate(this.vel.magSq() ? this.vel.heading() : this.wanderHeading);
    scale(1 / (1 + altitude / 150));
    scale(1, Math.max(0.2, Math.cos(this.roll)));
    noStroke();
    fill(16, 50, 80, 45 - Math.min(25, altitude * 0.12));
    ellipse(0, 0, this.r * 2, 9);
    triangle(5, 0, -this.r * 0.5, -this.r, -this.r * 0.5, this.r);
    pop();
  }

  showDebug(target) {
    push();
    noFill();
    stroke("white");
    circle(this.pos.x, this.pos.y, this.rayonDetection * 2);
    this.drawVector(this.pos, this.vel.copy().mult(10));
    drawArrow(this.pos, this.lastForce.copy().mult(100), "orange");
    if (target) {
      drawArrow(target.pos, target.vel.copy().mult(20), "red");
      stroke("green");
      line(this.pos.x, this.pos.y, this.interceptionPoint.x, this.interceptionPoint.y);
      circle(this.interceptionPoint.x, this.interceptionPoint.y, 8);
    }
    // État de l’automate, lisible sur les nuages comme sur le ciel.
    if (this.state) {
      textAlign(CENTER);
      textSize(12);
      stroke("#17364c");
      strokeWeight(3);
      fill("white");
      text(this.state, this.pos.x, this.pos.y - this.r - 24);
    }
    // Physique de vol : roulis, altitude, vitesse, et alerte de décrochage.
    if (this.isAircraft) {
      textAlign(CENTER);
      textSize(10);
      stroke("#17364c");
      strokeWeight(3);
      fill(this.stalled ? "#ff6b6b" : "#d7f3ff");
      const flight = `roulis ${Math.round(degrees(this.roll))}° · alt ${Math.round(this.altitude)} · v ${this.vel.mag().toFixed(1)}`;
      text(flight + (this.stalled ? " · DÉCROCHAGE" : ""), this.pos.x, this.pos.y + this.r + 22);
    }
    noFill();
    if (this.state === "PATROUILLE" || this.state === "CROISIERE") {
      const center = p5.Vector.fromAngle(this.wanderHeading).mult(CONFIG.wanderDistance).add(this.pos);
      stroke("#b6f0ff");
      strokeWeight(1);
      circle(center.x, center.y, CONFIG.wanderRadius * 2);
      line(this.pos.x, this.pos.y, this.wanderPoint.x, this.wanderPoint.y);
      circle(this.wanderPoint.x, this.wanderPoint.y, 6);
    }
    if (this.state === "FUITE" || this.state === "ALERTE") {
      stroke("#ffca7d");
      circle(this.interceptionPoint.x, this.interceptionPoint.y, 12);
      line(this.pos.x, this.pos.y, this.interceptionPoint.x, this.interceptionPoint.y);
    }
    pop();
  }

  // applyForce est une méthode qui permet d'appliquer une force au véhicule
  // en fait on additionne le vecteurr force au vecteur accélération
  // Pour un avion, trois effets de vol s'ajoutent (tâche 15) :
  //  - décrochage : sous stallSpeedRatio × maxSpeed, la force est bornée à
  //    maxForce × stallForceFactor (les gouvernes n'ont plus assez d'air) ;
  //  - force latérale : composante de F perpendiculaire à la direction u,
  //    donnée par le produit vectoriel (2D) u × F = ux·Fy − uy·Fx. Positive
  //    pour un virage à droite (y vers le bas), négative à gauche ;
  //  - traînée de virage : −u × turnDrag × |u × F|. Plus le virage est serré,
  //    plus l'avion perd de vitesse.
  applyForce(force) {
    if (this.isAircraft) {
      const speed = this.vel.mag();
      this.stalled = speed < CONFIG.stallSpeedRatio * this.maxSpeed;
      if (this.stalled) force.limit(this.maxForce * CONFIG.stallForceFactor);
      if (speed > 0.000001) {
        const ux = this.vel.x / speed;
        const uy = this.vel.y / speed;
        const lateral = ux * force.y - uy * force.x;
        this.frameLateral += lateral;
        const drag = CONFIG.turnDrag * Math.abs(lateral);
        this.acc.add(-ux * drag, -uy * drag);
      }
    }
    this.acc.add(force);
  }

  // Roulis et altitude, lissés avec lerp à un taux indépendant des images :
  // k = 1 − (1 − taux)^(dt × 60). Roulis visé = maxRoll × latérale / maxForce,
  // borné à ±maxRoll.
  updateAttitude(dt) {
    const ratio = this.maxForce > 0 ? constrain(this.frameLateral / this.maxForce, -1, 1) : 0;
    this.roll = lerp(this.roll, ratio * CONFIG.maxRoll, 1 - Math.pow(1 - CONFIG.rollSmoothing, dt * 60));
    this.frameLateral = 0;
    this.altitude = lerp(this.altitude, this.targetAltitude(), 1 - Math.pow(1 - CONFIG.altitudeSmoothing, dt * 60));
  }

  // Altitude de croisière ; les sous-classes la modifient selon leur état.
  targetAltitude() {
    return this.cruiseAltitude;
  }

  // À appeler dans show() après rotate(cap) : un avion plus haut paraît un peu
  // plus grand, et le roulis aplatit le dessin sur l'axe des ailes (y local)
  // d'un facteur cos(roulis), borné à 0,2 pour ne jamais disparaître.
  applyAttitude() {
    scale(1 + this.altitude * CONFIG.altitudeScale);
    scale(1, Math.max(0.2, Math.cos(this.roll)));
  }

  update() {
    if (this.isAircraft) this.updateAttitude(deltaTime / 1000);
    // on ajoute l'accélération à la vitesse. L'accélération est un incrément de vitesse
    // (accélératiion = dérivée de la vitesse)
    this.vel.add(this.acc);
    // on contraint la vitesse à la valeur maxSpeed
    this.vel.limit(this.maxSpeed);
    // on ajoute la vitesse à la position. La vitesse est un incrément de position, 
    // (la vitesse est la dérivée de la position)
    this.pos.add(this.vel);

    // on remet l'accélération à zéro
    this.acc.set(0, 0);
  }

  // On dessine le véhicule
  show() {
<<<<<<< HEAD
    push();
    // formes fil de fer en blanc
    stroke(255);
    // épaisseur du trait = 2
    strokeWeight(2);

    // formes pleines en blanc
    fill(255);

    // sauvegarde du contexte graphique (couleur pleine, fil de fer, épaisseur du trait, 
=======
    // sauvegarde du contexte graphique (couleur pleine, fil de fer, épaisseur du trait,
>>>>>>> upstream/main
    // position et rotation du repère de référence)
    push();
    stroke(255);
    strokeWeight(2);
    fill(255);

    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading());

    // Dessin d'un véhicule sous la forme d'un triangle
    triangle(-this.r, -this.r / 2, -this.r, this.r / 2, this.r, 0);
    pop();
<<<<<<< HEAD
    pop();
=======

    if (Vehicle.debug) {
      this.drawVector(this.pos, this.vel.copy().mult(10));
    }
>>>>>>> upstream/main
  }

  drawVector(pos, v) {
    push();
    // Dessin du vecteur depuis pos comme origne
    strokeWeight(3);
    stroke("red");
    line(pos.x, pos.y, pos.x + v.x, pos.y + v.y);
    // dessine une petite fleche au bout du vecteur vitesse
    let arrowSize = 5;
    translate(pos.x + v.x , pos.y + v.y);
    rotate(v.heading());
    translate(-arrowSize / 2, 0);
    triangle(0, arrowSize / 2, 0, -arrowSize / 2, arrowSize, 0);
    pop();
  }

  // que fait cette méthode ?
  edges() {
    if (this.pos.x > width + this.r) {
      this.pos.x = -this.r;
    } else if (this.pos.x < -this.r) {
      this.pos.x = width + this.r;
    }
    if (this.pos.y > height + this.r) {
      this.pos.y = -this.r;
    } else if (this.pos.y < -this.r) {
      this.pos.y = height + this.r;
    }
  }
}

// draw an arrow for a vector at a given base position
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