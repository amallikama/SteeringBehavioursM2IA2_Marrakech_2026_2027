class Vehicle {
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
    this.wanderAngle = 0;
    this.wanderPhase = random(1000);
    this.wanderHeading = random(TWO_PI);
    this.wanderPoint = createVector();
    this.lastForce = createVector();
    this.interceptionPoint = createVector();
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

  // inverse de seek !
  flee(target, distanceDeDetection = Infinity) {
    return this.seek(target.pos, distanceDeDetection).mult(-1);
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
    // TODO : on inverse la logique de pursue
    let force = this.pursue(target).mult(-1);
    return force;
  }

  /**  Fonction de poursuite parfaite (avec le point devant la
  target qui se rapproche quand le poursuiveur se rapproche)
  */
  pursuePerfect(vehicle) {
    // Les contrôles autorisent une vitesse nulle. La prédiction de secours reste finie.
    const dist = this.pos.dist(vehicle.pos);
    const fallbackFrames = this.maxSpeed > 0 ? dist / this.maxSpeed : 0;
    if (this.maxSpeed === 0 || vehicle.vel.mag() === 0 || dist === 0) {
      return this.pursue(vehicle, fallbackFrames);
    }
    // Loi des sinus du cours, conservée pour les cas non dégénérés.
    const speed_ratio = vehicle.vel.mag() / this.maxSpeed;
    const target_angle = vehicle.vel.angleBetween(p5.Vector.sub(this.pos, vehicle.pos));
    const sine = sin(target_angle) * speed_ratio;
    if (speed_ratio > 1 || !Number.isFinite(sine) || Math.abs(sine) > 1) {
      return this.pursue(vehicle, fallbackFrames);
    }
    const my_angle = asin(sine);
    const denominator = sin(PI - my_angle - target_angle);
    if (Math.abs(denominator) < 0.000001) return this.pursue(vehicle, fallbackFrames);
    const prediction = dist * sin(my_angle) / denominator;
    if (!Number.isFinite(prediction) || prediction < 0) return this.pursue(vehicle, fallbackFrames);
    this.interceptionPoint.set(vehicle.vel).setMag(prediction).add(vehicle.pos);
    return this.seek(this.interceptionPoint);
  }

  wander() {
    // Wander de Reynolds : un point mobile sur un cercle projeté devant l’agent.
    // Le bruit fait varier l’angle sans changements brusques, en temps réel.
    const seconds = deltaTime / 1000;
    this.wanderPhase += CONFIG.wanderNoiseSpeed * seconds;
    this.wanderAngle += (noise(this.wanderPhase) * 2 - 1) * CONFIG.wanderTurnRate * seconds;
    // À l’arrêt, conserver le dernier cap pour pouvoir repartir sans saut d’orientation.
    if (this.vel.magSq() > 0.000001) this.wanderHeading = this.vel.heading();
    // q = pos + distance × unitaire(cap) + rayon × unitaire(cap + angle).
    this.wanderPoint.set(cos(this.wanderHeading), sin(this.wanderHeading))
      .mult(CONFIG.wanderDistance).add(this.pos);
    this.wanderPoint.add(
      CONFIG.wanderRadius * cos(this.wanderHeading + this.wanderAngle),
      CONFIG.wanderRadius * sin(this.wanderHeading + this.wanderAngle)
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
    pop();
  }

  // applyForce est une méthode qui permet d'appliquer une force au véhicule
  // en fait on additionne le vecteurr force au vecteur accélération
  applyForce(force) {
    this.acc.add(force);
  }

  update() {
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
    push();
    // formes fil de fer en blanc
    stroke(255);
    // épaisseur du trait = 2
    strokeWeight(2);

    // formes pleines en blanc
    fill(255);

    // sauvegarde du contexte graphique (couleur pleine, fil de fer, épaisseur du trait, 
    // position et rotation du repère de référence)
    push();
    // on déplace le repère de référence.
    translate(this.pos.x, this.pos.y);
    // et on le tourne. heading() renvoie l'angle du vecteur vitesse (c'est l'angle du véhicule)
    rotate(this.vel.heading());

    // Dessin d'un véhicule sous la forme d'un triangle. Comme s'il était droit, avec le 0, 0 en haut à gauche
    triangle(-this.r, -this.r / 2, -this.r, this.r / 2, this.r, 0);
    // Que fait cette ligne ?
    //this.edges();

    // draw velocity vector
    pop();
    pop();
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