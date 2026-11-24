<<<<<<< HEAD
// Missile à tête chercheuse largué par un bombardier.
// Automate : GUIDAGE (poursuite tant qu'il reste du carburant) ⇄ LEURRE (seek
// vers un leurre plus proche que la cible) → CHUTE (moteur éteint, il tombe)
// → EXPLOSE (retiré du tableau par sketch.js).
// Tous ses mouvements passent par applyForce : aucune modification directe de pos.
class Missile extends Vehicle {
  // pos et vel du lanceur : le missile part avec la vitesse du bombardier.
  constructor(launcher, target) {
    super(launcher.pos.x, launcher.pos.y);
    this.vel.set(launcher.vel);
    this.r = CONFIG.missileRadius;
    this.target = target;
    this.state = "GUIDAGE";
    this.fuel = CONFIG.missileFuel;
    this.fallTime = 0;
    this.exploded = false;
    this.hit = false;
    this.lastSmoke = 0;
    this.rayonDetection = CONFIG.missileDecoyDetection;
    this.decoy = null;
  }

  // dt en secondes (deltaTime / 1000) ; candidates : cibles encore en vol ;
  // flares : leurres allumés.
  applyBehaviors(candidates, dt = deltaTime / 1000, flares = []) {
    this.maxSpeed = CONFIG.missileSpeed;
    this.maxForce = CONFIG.missileForce;
    this.rayonDetection = CONFIG.missileDecoyDetection;
    if (this.state === "GUIDAGE" || this.state === "LEURRE") {
      this.fuel -= dt;
      // Cible détruite ou remplacée : la tête chercheuse reprend la plus proche.
      if (!candidates.includes(this.target)) this.target = cibleLaPlusProche(this, candidates);
      // Leurre : le plus proche dans le rayon de détection, s'il est plus proche
      // que la cible. Un leurre éteint libère le missile, qui reprend sa cible.
      if (this.decoy && this.decoy.dead) this.decoy = null;
      const flare = cibleLaPlusProche(this, flares);
      const flareDistance = flare ? this.pos.dist(flare.pos) : Infinity;
      const targetDistance = this.target ? this.pos.dist(this.target.pos) : Infinity;
      if (flare && flareDistance <= this.rayonDetection && flareDistance < targetDistance) this.decoy = flare;
      this.state = this.decoy ? "LEURRE" : "GUIDAGE";
      if (this.fuel <= 0 || (!this.target && !this.decoy)) {
        this.fuel = 0;
        this.state = "CHUTE";
      }
    }
    if (this.state === "LEURRE") {
      // Seek de Reynolds vers le leurre : F = limit(V × unitaire(leurre − p) − vel, F).
      this.lastForce.set(this.seek(this.decoy.pos));
      this.interceptionPoint.set(this.decoy.pos);
    } else if (this.state === "GUIDAGE") {
      // pursuePerfect calcule le point d'interception par la loi des sinus et se
      // replie lui-même sur pursue (T = distance / maxSpeed) si le calcul échoue.
      this.lastForce.set(this.pursuePerfect(this.target)).mult(CONFIG.pursuitWeight);
    } else if (this.state === "CHUTE") {
      // Moteur éteint : vitesse désirée verticale (0, vChute), pilotage borné,
      // ce qui courbe la trajectoire vers le sol. Explosion après fallDuration.
      this.fallTime += dt;
      if (this.fallTime >= CONFIG.missileFallDuration) this.explode();
      this.maxForce = CONFIG.missileFallForce;
      this.lastForce.set(0, CONFIG.missileFallSpeed).sub(this.vel).limit(this.maxForce);
    }
    if (!this.exploded) this.applyForce(this.lastForce);
  }

  explode(hit = false) {
    this.exploded = true;
    this.hit = hit;
    this.state = "EXPLOSE";
  }

  // Une bouffée toutes les smokeInterval ms, plus épaisse pendant la chute.
  emitSmoke(smokes, now = millis()) {
    if (this.exploded || now - this.lastSmoke < CONFIG.smokeInterval) return;
    this.lastSmoke = now;
    const tail = this.vel.copy().setMag(-this.r * 1.5);
    smokes.push(new Smoke(this.pos.x + tail.x, this.pos.y + tail.y, this.vel));
    if (this.state === "CHUTE") smokes.push(new Smoke(this.pos.x, this.pos.y, this.vel));
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.magSq() > 0.000001 ? this.vel.heading() : HALF_PI);
    // Flamme du moteur en vol propulsé, pulsée selon millis.
    if (this.state === "GUIDAGE" || this.state === "LEURRE") {
      noStroke();
      fill("#ffb347");
      const flame = 7 + 3 * sin(millis() / 40);
      triangle(-9, -2, -9 - flame, 0, -9, 2);
      if (CONFIG.night) drawGlow(-9 - flame * 0.5, 0, 16 + flame, [255, 170, 70], 0.6);
    }
    stroke("#33454f");
    strokeWeight(1);
    fill("#eef2ee");
    rect(-9, -2.5, 15, 5, 1.5);
    fill("#c8323c");
    triangle(6, -2.5, 11, 0, 6, 2.5);
    fill("#5d6f78");
    triangle(-9, -2.5, -12, -6, -5, -2.5);
    triangle(-9, 2.5, -12, 6, -5, 2.5);
    pop();
  }

  // Debug : état, carburant restant et, en GUIDAGE, le point d'interception visé.
  showDebug() {
    super.showDebug(this.state === "GUIDAGE" ? this.target : null);
    if (this.state === "LEURRE") {
      push();
      stroke("#ffd166");
      drawingContext.setLineDash([4, 4]);
      line(this.pos.x, this.pos.y, this.decoy.pos.x, this.decoy.pos.y);
      pop();
    }
    push();
    noStroke();
    fill(20, 40, 55, 180);
    rect(this.pos.x - 12, this.pos.y + 10, 24, 4);
    fill(this.state === "GUIDAGE" ? "#ffd166" : "#ff6b6b");
    rect(this.pos.x - 12, this.pos.y + 10, 24 * this.fuel / CONFIG.missileFuel, 4);
    pop();
=======
class Missile extends Vehicle {
  constructor(
    x,
    y,
    targetPlane,
    speedMultiplier = 1.5,
    basePlaneSpeed = 4.5,
    launchAngle = null,
    maxForce = 0.45,
    maxLifeMs = 5000,
    owner = null
  ) {
    super(x, y);

    this.initialTarget = targetPlane;
    this.target = targetPlane;
    this.owner = owner;
    this.r = 8;
    this.basePlaneSpeed = basePlaneSpeed;
    this.maxSpeed = basePlaneSpeed * speedMultiplier;
    this.maxForce = maxForce;

    // Phase d'éjection perpendiculaire pendant 0,3 s avant pursuePerfect
    this.launchPhaseDurationMs = 300;
    this.launchElapsedMs = 0;

    // Durée de vie maximale du missile (5 s par défaut)
    this.maxLifeMs = maxLifeMs;
    this.ageMs = 0;

    // Impulsion initiale : à ±90° des ailes si launchAngle est fourni, sinon vers la cible
    let dir;
    if (typeof launchAngle === "number") {
      dir = createVector(Math.cos(launchAngle), Math.sin(launchAngle));
    } else if (targetPlane) {
      dir = p5.Vector.sub(targetPlane.pos, this.pos);
    } else {
      dir = p5.Vector.random2D();
    }
    if (dir.magSq() === 0) {
      dir.set(1, 0);
    }
    this.launchDirection = dir.copy().normalize();
    dir.setMag(this.maxSpeed);
    this.vel = dir;

    this.trail = [];
    this.maxTrailLength = 16;
  }

  setSpeedMultiplier(multiplier) {
    this.maxSpeed = this.basePlaneSpeed * multiplier;
  }

  selectTarget(flares = []) {
    if (!this.initialTarget) {
      return;
    }

    let bestTarget = this.initialTarget;
    const dxInit = this.initialTarget.pos.x - this.pos.x;
    const dyInit = this.initialTarget.pos.y - this.pos.y;
    let bestDistSq = dxInit * dxInit + dyInit * dyInit;

    for (let i = 0; i < flares.length; i++) {
      const flare = flares[i];
      if (flare.owner !== this.initialTarget) {
        continue;
      }
      const dx = flare.pos.x - this.pos.x;
      const dy = flare.pos.y - this.pos.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < bestDistSq) {
        bestDistSq = distSq;
        bestTarget = flare;
      }
    }

    this.target = bestTarget;
  }

  applyBehaviors() {
    if (this.launchElapsedMs < this.launchPhaseDurationMs) {
      // Avance perpendiculairement à l'avion pendant 0,3 s (steering pur)
      const desiredSpeed = p5.Vector.mult(this.launchDirection, this.maxSpeed);
      const force = p5.Vector.sub(desiredSpeed, this.vel);
      force.limit(this.maxForce);
      this.applyForce(force);
      return;
    }

    if (!this.target) {
      return;
    }
    const force = this.pursuePerfect(this.target, true);
    this.applyForce(force);
  }

  update() {
    const dtMs = Math.min(typeof deltaTime === "number" ? deltaTime : 16.67, 100);
    this.launchElapsedMs += dtMs;
    this.ageMs += dtMs;

    this.trail.push({ x: this.pos.x, y: this.pos.y });
    if (this.trail.length > this.maxTrailLength) {
      this.trail.shift();
    }
    super.update();
  }

  isExpired() {
    return this.ageMs >= this.maxLifeMs;
  }

  hasHitTarget() {
    if (!this.target) {
      return false;
    }
    const dx = this.target.pos.x - this.pos.x;
    const dy = this.target.pos.y - this.pos.y;
    const hitDist = this.r + this.target.r;
    return dx * dx + dy * dy <= hitDist * hitDist;
  }

  show() {
    // Traînée de fumée / flamme
    push();
    noFill();
    for (let i = 1; i < this.trail.length; i++) {
      const alpha = (i / this.trail.length) * 180;
      stroke(251, 146, 60, alpha);
      strokeWeight(2 + (i / this.trail.length) * 2.5);
      line(
        this.trail[i - 1].x,
        this.trail[i - 1].y,
        this.trail[i].x,
        this.trail[i].y
      );
    }
    pop();

    // Corps du missile
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading());

    // Flamme arrière
    noStroke();
    fill(253, 224, 71, 220);
    triangle(-this.r * 1.1, -3, -this.r * 1.1, 3, -this.r * 2.3, 0);

    // Fuselage
    stroke(255);
    strokeWeight(1);
    fill(248, 250, 252);
    beginShape();
    vertex(this.r * 1.4, 0);
    vertex(this.r * 0.4, -3.5);
    vertex(-this.r * 1.1, -3.5);
    vertex(-this.r * 1.1, 3.5);
    vertex(this.r * 0.4, 3.5);
    endShape(CLOSE);

    // Ogive rouge
    noStroke();
    fill(239, 68, 68);
    triangle(this.r * 1.4, 0, this.r * 0.5, -3.2, this.r * 0.5, 3.2);
    pop();

    if (Vehicle.debug) {
      this.drawVector(this.pos, this.vel.copy().mult(6));
    }
>>>>>>> upstream/main
  }
}
