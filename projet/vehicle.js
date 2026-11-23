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
    this.separationRadius = 40;
    this.directionPeriod = 4;
    // Le premier changement survient à un instant aléatoire pour que la flotte
    // ne tourne pas d'un bloc toutes les directionPeriod secondes.
    this.directionTimer = random(this.directionPeriod);
    this.randomDirection = p5.Vector.random2D();
    this.arriveTarget = null;
    this.activeBehaviors = [];
    this.predictionSource = null;
    this.steering = createVector();
    this.separationSum = createVector();
    this.lastForce = createVector();
    this.prediction = createVector();
    this.wanderCenter = createVector();
    this.wanderTarget = createVector();
  }

  // Somme pondérée de Reynolds : force = Σ(poidsᵢ × forceᵢ), puis applyForce.
  // Le vecteur de travail est consommé avant le prochain calcul de comportement.
  applyBehaviors(behaviors) {
    this.activeBehaviors = behaviors;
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

  // Prédiction linéaire du cours : q = posCible + velCible × n images.
  predict(target) {
    this.predictionSource = target;
    return this.prediction.set(target.vel).mult(this.predictionFrames).add(target.pos);
  }

  // Pursue : seek vers posCible + velCible × n images, comme dans le cours.
  pursue(target) {
    return this.seek(this.predict(target));
  }

  // Evade : Reynolds applique flee à la position prédite du poursuivant.
  // flee inverse la VITESSE DÉSIRÉE : pilotage(V × unitaire(p − q)) = limiter(−u − vel, F),
  // et non l'opposé de la force de seek, −(u − vel), comme dans 2-PursueEvade.
  evade(target) {
    return this.flee(this.predict(target));
  }

  // Arrive : la vitesse désirée décroît linéairement dans le rayon de freinage.
  arrive(target) {
    this.arriveTarget = target;
    const direction = this.steering.set(target).sub(this.pos);
    const speed = this.brakingRadius > 0
      ? map(direction.mag(), 0, this.brakingRadius, 0, this.maxSpeed, true)
      : this.maxSpeed;
    return this.steer(direction, speed);
  }

  // Marche aléatoire : la direction désirée est conservée pendant directionPeriod
  // secondes, puis tirée de nouveau au hasard. Force = pilotage(V × direction).
  // Contrairement à wander, qui fait varier l'angle un peu à chaque image,
  // le cap reste fixe entre deux tirages.
  randomWalk() {
    return this.steer(this.steering.set(this.randomDirection), this.maxSpeed);
  }

  // Le minuteur est en secondes (dt = deltaTime / 1000), indépendant du débit d'images.
  updateRandomDirection(dt) {
    this.directionTimer -= dt;
    if (this.directionTimer <= 0) {
      this.directionTimer = this.directionPeriod;
      const angle = random(TWO_PI);
      this.randomDirection.set(cos(angle), sin(angle));
    }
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

  // Separation de Reynolds : chaque voisin à moins de separationRadius repousse
  // l'agent de unitaire(p − pVoisin) / d = (p − pVoisin) / d². Les voisins proches
  // pèsent donc davantage. La somme donne la direction de la vitesse désirée :
  // pilotage(V × unitaire(somme)). Force nulle sans voisin dans le rayon.
  separation(neighbors) {
    const sum = this.separationSum.set(0, 0);
    const radiusSquared = this.separationRadius * this.separationRadius;
    for (const other of neighbors) {
      if (other === this) continue;
      const dx = this.pos.x - other.pos.x;
      const dy = this.pos.y - other.pos.y;
      const distanceSquared = dx * dx + dy * dy;
      if (distanceSquared >= radiusSquared) continue;
      if (distanceSquared === 0) {
        // Positions confondues : la division par d² est impossible.
        // Une direction aléatoire suffit à séparer les deux agents.
        const angle = random(TWO_PI);
        sum.add(cos(angle), sin(angle));
      } else {
        sum.add(dx / distanceSquared, dy / distanceSquared);
      }
    }
    if (sum.x === 0 && sum.y === 0) return sum;
    return this.steer(sum, this.maxSpeed);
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

  // Le debug dessine les repères des comportements utilisés à cette image.
  showDebug() {
    push();
    const x = this.pos.x;
    const y = this.pos.y;
    const colors = CONFIG.debugColors;
    stroke(colors.velocity);
    line(x, y, x + this.vel.x * 12, y + this.vel.y * 12);
    stroke(colors.force);
    line(x, y, x + this.lastForce.x * 150, y + this.lastForce.y * 150);
    noFill();
    stroke(colors.detection);
    circle(x, y, this.detectionRadius * 2);
    for (const { name } of this.activeBehaviors) {
      stroke(colors.behavior);
      if ((name === "pursue" || name === "evade") && this.predictionSource) {
        const source = this.predictionSource.pos;
        line(source.x, source.y, this.prediction.x, this.prediction.y);
        circle(this.prediction.x, this.prediction.y, 10);
      } else if (name === "wander") {
        circle(this.wanderCenter.x, this.wanderCenter.y, this.wanderRadius * 2);
        line(x, y, this.wanderTarget.x, this.wanderTarget.y);
        circle(this.wanderTarget.x, this.wanderTarget.y, 8);
      } else if (name === "arrive" && this.arriveTarget) {
        circle(this.arriveTarget.x, this.arriveTarget.y, this.brakingRadius * 2);
      } else if (name === "randomWalk") {
        line(x, y, x + this.randomDirection.x * 40, y + this.randomDirection.y * 40);
      } else if (name === "separation") {
        stroke(colors.separation);
        circle(x, y, this.separationRadius * 2);
      }
    }
    pop();
  }
}
