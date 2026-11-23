class Vehicle {
  constructor(x, y, color = "#5dd9ee") {
    this.pos = createVector(x, y);
    this.vel = createVector();
    this.acc = createVector();
    this.maxSpeed = 4;
    this.maxForce = 0.15;
    this.r = 12;
    this.detectionRadius = 150;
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

  // Flee : Reynolds inverse la direction désirée avant de soustraire vel.
  flee(target) {
    return this.steer(this.steering.set(this.pos).sub(target), this.maxSpeed);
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

  // La perception sélectionne le centre le plus proche dans le rayon donné.
  // Comparer les distances au carré évite une racine carrée pour chaque voisin.
  findNearest(agents, radius = this.detectionRadius) {
    let nearest = null;
    let nearestDistanceSquared = radius * radius;
    for (const agent of agents) {
      if (agent === this) continue;
      const dx = agent.pos.x - this.pos.x;
      const dy = agent.pos.y - this.pos.y;
      const distanceSquared = dx * dx + dy * dy;
      if (distanceSquared < nearestDistanceSquared) {
        nearest = agent;
        nearestDistanceSquared = distanceSquared;
      }
    }
    return nearest;
  }

  update() {
    this.vel.add(this.acc).limit(this.maxSpeed);
    this.pos.add(this.vel);
    this.acc.set(0, 0);
  }

  edges() {
    if (this.pos.x > width + this.r) this.pos.x = -this.r;
    else if (this.pos.x < -this.r) this.pos.x = width + this.r;
    if (this.pos.y > height + this.r) this.pos.y = -this.r;
    else if (this.pos.y < -this.r) this.pos.y = height + this.r;
  }

  // Replacer le cercle au contact du bord et orienter sa vitesse vers l'intérieur.
  bounceEdges() {
    if (this.pos.x < this.r) {
      this.pos.x = this.r;
      this.vel.x = Math.abs(this.vel.x);
    } else if (this.pos.x > width - this.r) {
      this.pos.x = width - this.r;
      this.vel.x = -Math.abs(this.vel.x);
    }
    if (this.pos.y < this.r) {
      this.pos.y = this.r;
      this.vel.y = Math.abs(this.vel.y);
    } else if (this.pos.y > height - this.r) {
      this.pos.y = height - this.r;
      this.vel.y = -Math.abs(this.vel.y);
    }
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
    stroke("#5dd9ee");
    circle(x, y, this.detectionRadius * 2);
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
