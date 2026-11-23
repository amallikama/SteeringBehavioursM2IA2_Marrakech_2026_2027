class Vehicle {
  constructor(x, y, color = "#5dd9ee") {
    this.pos = createVector(x, y);
    this.vel = createVector();
    this.acc = createVector();
    this.maxSpeed = 4;
    this.maxForce = 0.15;
    this.r = 12;
    this.color = color;
    this.brakingRadius = 100;
    this.predictionFrames = 20;
    this.wanderRadius = 50;
    this.wanderDistance = 100;
    this.wanderTheta = -Math.PI / 2;
    this.wanderVariation = 0.25;
    this.steering = createVector();
    this.lastForce = createVector();
    this.prediction = createVector();
    this.wanderCenter = createVector();
    this.wanderTarget = createVector();
  }

  // Le vecteur de travail est consommé avant le prochain calcul de comportement.
  applyBehaviors(behaviors) {
    this.lastForce.set(0, 0);
    for (const { name, target, weight } of behaviors) {
      const force = this[name](target);
      this.lastForce.add(force.x * weight, force.y * weight);
    }
    this.applyForce(this.lastForce);
  }

  // Pilotage de Reynolds : vitesse désirée moins vitesse actuelle, borné à maxForce.
  steer(direction, speed) {
    return direction.setMag(speed).sub(this.vel).limit(this.maxForce);
  }

  // Seek : Reynolds oriente la vitesse désirée de pos vers la cible.
  seek(target) {
    return this.steer(this.steering.set(target).sub(this.pos), this.maxSpeed);
  }

  // Flee de Reynolds : inverser la vitesse désirée u, puis calculer -u - vel.
  // Inverser la force de seek donnerait -(u - vel) = -u + vel avant limitation,
  // ce qui renforcerait la vitesse actuelle au lieu de la corriger vers la fuite.
  flee(target) {
    const desiredVelocity = this.steering.set(target).sub(this.pos).setMag(this.maxSpeed);
    desiredVelocity.mult(-1);
    return desiredVelocity.sub(this.vel).limit(this.maxForce);
  }

  predict(target) {
    return this.prediction.set(target.vel).mult(this.predictionFrames).add(target.pos);
  }

  // Pursue : seek vers posCible + velCible × n images, comme dans le cours.
  pursue(target) {
    return this.seek(this.predict(target));
  }

  // Evade : Reynolds applique flee à la position prédite du poursuivant.
  evade(target) {
    return this.flee(this.predict(target));
  }

  // Arrive : la vitesse désirée décroît linéairement dans le rayon de freinage.
  arrive(target) {
    const direction = this.steering.set(target).sub(this.pos);
    const speed = this.brakingRadius > 0
      ? map(direction.mag(), 0, this.brakingRadius, 0, this.maxSpeed, true)
      : this.maxSpeed;
    return this.steer(direction, speed);
  }

  // Wander : l'angle sur le cercle de Reynolds varie peu d'une image à l'autre.
  // Comme dans 4-Wander, la force pointe vers le point du cercle et a pour norme maxForce.
  wander() {
    this.wanderCenter.set(this.vel).setMag(this.wanderDistance).add(this.pos);
    const theta = this.vel.heading() + this.wanderTheta;
    this.wanderTarget.set(cos(theta), sin(theta)).mult(this.wanderRadius).add(this.wanderCenter);
    this.wanderTheta += random(-this.wanderVariation, this.wanderVariation);
    return this.steering.set(this.wanderTarget).sub(this.pos).setMag(this.maxForce);
  }

  applyForce(force) {
    this.acc.add(force);
  }

  update() {
    this.vel.add(this.acc).limit(this.maxSpeed);
    this.pos.add(this.vel);
    this.acc.set(0, 0);
  }

  // Comme dans le cours, attendre la sortie complète (marge r), puis réapparaître
  // au bord opposé en conservant la vitesse et donc la direction de déplacement.
  edges() {
    if (this.pos.x > width + this.r) this.pos.x = -this.r;
    else if (this.pos.x < -this.r) this.pos.x = width + this.r;
    if (this.pos.y > height + this.r) this.pos.y = -this.r;
    else if (this.pos.y < -this.r) this.pos.y = height + this.r;
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading());
    noStroke();
    fill(this.color);
    triangle(this.r, 0, -this.r, -this.r / 2, -this.r, this.r / 2);
    pop();
  }

  showDebug(behavior, target) {
    push();
    const x = this.pos.x;
    const y = this.pos.y;
    stroke("#ff4545");
    line(x, y, x + this.vel.x * 12, y + this.vel.y * 12);
    stroke("#f8be65");
    line(x, y, x + this.lastForce.x * 150, y + this.lastForce.y * 150);
    noFill();
    stroke("#a5ec9c");
    if (behavior === "arrive") circle(target.x, target.y, this.brakingRadius * 2);
    if (behavior === "pursue" || behavior === "evade") {
      line(target.pos.x, target.pos.y, this.prediction.x, this.prediction.y);
      circle(this.prediction.x, this.prediction.y, 10);
    }
    if (behavior === "wander") {
      circle(this.wanderCenter.x, this.wanderCenter.y, this.wanderRadius * 2);
      line(x, y, this.wanderTarget.x, this.wanderTarget.y);
      circle(this.wanderTarget.x, this.wanderTarget.y, 8);
    }
    pop();
  }
}
