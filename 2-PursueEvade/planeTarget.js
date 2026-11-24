// L’avion de ligne garde l’héritage Target → Vehicle et ses diagnostics.
class PlaneTarget extends Target {
  constructor(x, y) {
    super(x, y);
    this.r = CONFIG.planeRadius;
    this.spawnedAt = millis();
    this.state = "CROISIERE";
    this.isAircraft = true;
    this.cruiseAltitude = CONFIG.altitudes.target;
    this.altitude = this.cruiseAltitude;
    this.health = CONFIG.targetHealth;
    this.lastFlares = -Infinity;
    this.lastSmoke = 0;
    this.chasers = [];
    this.missileThreat = null;
    this.hitFlashUntil = 0;
  }

  // threat : le chasseur ; missiles : tous les missiles en vol.
  // Priorité de l'automate : VRILLE > ALERTE (missile à ses trousses) > FUITE
  // (chasseur proche) > CROISIERE.
  applyBehaviors(threat, missiles = [], dt = deltaTime / 1000) {
    this.rayonDetection = CONFIG.targetDetection;
    if (this.state === "VRILLE") return this.spin(dt);
    // Missiles qui poursuivent cette cible ; le plus proche est la menace.
    this.chasers = missiles.filter(missile => missile.state === "GUIDAGE" && missile.target === this);
    this.missileThreat = cibleLaPlusProche(this, this.chasers);
    if (this.missileThreat) {
      this.state = "ALERTE";
      this.maxSpeed = CONFIG.targetSpeed * CONFIG.escapeSpeedBoost;
      this.maxForce = CONFIG.targetForce * CONFIG.escapeForceBoost;
      // evade inverse la VITESSE DÉSIRÉE (voir Vehicle.flee) : il fuit la position
      // future du missile, q = posMissile + velMissile × n.
      this.lastForce.set(this.evade(this.missileThreat)).mult(CONFIG.missileEvadeWeight);
      this.applyForce(this.lastForce);
      return;
    }
    // Hystérésis : entrer dans le cercle déclenche la fuite ; sortir plus loin la termine.
    const threshold = this.rayonDetection * (this.state === "FUITE" ? CONFIG.escapeReleaseRatio : 1);
    this.state = threat && this.pos.dist(threat.pos) < threshold ? "FUITE" : "CROISIERE";
    const fleeing = this.state === "FUITE";
    this.maxSpeed = CONFIG.targetSpeed * (fleeing ? CONFIG.escapeSpeedBoost : 1);
    this.maxForce = CONFIG.targetForce * (fleeing ? CONFIG.escapeForceBoost : 1);
    // Somme pondérée : F = poidsEvade × evade ou poidsWander × wander.
    this.lastForce.set(fleeing ? this.evade(threat) : this.wander())
      .mult(fleeing ? CONFIG.evadeWeight : CONFIG.wanderWeight);
    this.applyForce(this.lastForce);
  }

  // Leurres : une salve de flareCount quand le missile menaçant est à moins de
  // flareTriggerDistance px, puis rechargement de flareReload secondes.
  releaseFlares(now = millis()) {
    if (this.state !== "ALERTE" || !this.missileThreat) return [];
    if (this.pos.dist(this.missileThreat.pos) >= CONFIG.flareTriggerDistance) return [];
    if (now - this.lastFlares < CONFIG.flareReload * 1000) return [];
    this.lastFlares = now;
    return Array.from({length: CONFIG.flareCount}, (_, index) => new Flare(this, index % 2 === 0 ? 1 : -1, index));
  }

  // Un missile au but retire un point de vie ; à zéro, la cible part en vrille.
  takeMissileHit() {
    this.health = Math.max(0, this.health - 1);
    this.hitFlashUntil = millis() + 200;
    if (this.health === 0) {
      this.state = "VRILLE";
      this.crashTime = 0;
      this.spinAngle = this.vel.heading();
    }
  }

  // Vrille : la direction désirée tourne de spinRate rad/s et pique vers le bas,
  // d = (cos θ, sin θ) × v + (0, 2). Le pilotage suit cette direction tournante.
  spin(dt) {
    this.crashTime += dt;
    this.spinAngle += CONFIG.spinRate * dt;
    this.maxSpeed = CONFIG.targetSpeed * 1.2;
    this.maxForce = 0.6;
    this.lastForce.set(cos(this.spinAngle), sin(this.spinAngle)).mult(this.maxSpeed).add(0, 2)
      .sub(this.vel).limit(this.maxForce);
    this.applyForce(this.lastForce);
  }

  // En vrille, l'avion tombe : son altitude visée devient nulle.
  targetAltitude() {
    return this.state === "VRILLE" ? 0 : this.cruiseAltitude;
  }

  get crashed() {
    return this.state === "VRILLE" && this.crashTime >= CONFIG.crashDuration;
  }

  // Fumée noire pendant la vrille, grise après un impact.
  emitSmoke(smokes, now = millis()) {
    if (this.state !== "VRILLE" && this.health === CONFIG.targetHealth) return;
    const interval = this.state === "VRILLE" ? 25 : 90;
    if (now - this.lastSmoke < interval) return;
    this.lastSmoke = now;
    const puff = new Smoke(this.pos.x, this.pos.y, this.vel);
    if (this.state === "VRILLE") puff.grey = random(40, 80);
    smokes.push(puff);
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    // Le nez pointe vers +x dans le dessin, puis suit le cap de la vitesse.
    // En vrille, l'avion tourne en plus sur lui-même et rapetisse (chute).
    const heading = this.vel.magSq() > 0.000001 ? this.vel.heading() : this.wanderHeading;
    if (this.state === "VRILLE") {
      rotate(heading + this.crashTime * 9);
      scale(1 - 0.45 * this.crashTime / CONFIG.crashDuration);
    } else {
      rotate(heading);
    }
    this.applyAttitude();
    scale(this.r / 32);
    stroke("#7893a4");
    strokeWeight(1);
    fill("#d5eaf5");
    // Ailes principales symétriques, légèrement en flèche.
    quad(8, -4, -10, -31, -18, -31, -7, -4);
    quad(8, 4, -10, 31, -18, 31, -7, 4);
    // Empennage horizontal à l’arrière du fuselage.
    quad(-20, -3, -28, -14, -32, -14, -29, -3);
    quad(-20, 3, -28, 14, -32, 14, -29, 3);
    // Réacteurs sous les ailes, puis fuselage clair au premier plan.
    fill("#a8c9dc");
    rect(-7, -19, 12, 5, 2);
    rect(-7, 14, 12, 5, 2);
    fill("#f1f8fc");
    ellipse(0, 0, 62, 11);
    // Dérive vue du dessus et pare-brise contrasté.
    fill("#78b9dd");
    triangle(-18, 0, -31, -2, -29, 2);
    fill("#294c68");
    ellipse(22, 0, 5, 7);
    // Hublots répartis sur les deux côtés du fuselage.
    noStroke();
    for (let x = -12; x <= 14; x += 5) {
      circle(x, -3, 1.8);
      circle(x, 3, 1.8);
    }
    // De nuit : feux de navigation, rouge à gauche, vert à droite, blanc à l'arrière.
    if (CONFIG.night) {
      drawGlow(-14, -31, 10, [255, 60, 60], 0.9);
      drawGlow(-14, 31, 10, [60, 255, 120], 0.9);
      drawGlow(-31, 0, 8, [255, 255, 255], 0.7);
    }
    // Alerte missile ou impact : voile rouge clignotant (période de 250 ms).
    const blinking = this.state === "ALERTE" && Math.floor(millis() / 125) % 2 === 0;
    if (blinking || millis() < this.hitFlashUntil || this.state === "VRILLE") {
      fill(255, 40, 40, this.state === "VRILLE" ? 90 : 140);
      ellipse(0, 0, 66, 66);
    }
    pop();
    this.showStatus();
  }

  // Debug : en ALERTE, cercle de déclenchement des leurres et lien vers le missile.
  showDebug() {
    super.showDebug();
    if (this.state !== "ALERTE" || !this.missileThreat) return;
    push();
    noFill();
    stroke("#ff6b6b");
    drawingContext.setLineDash([6, 5]);
    circle(this.pos.x, this.pos.y, CONFIG.flareTriggerDistance * 2);
    line(this.pos.x, this.pos.y, this.missileThreat.pos.x, this.missileThreat.pos.y);
    pop();
  }

  // Barre de vie et avertissement « ⚠ MISSILE » au-dessus de l'avion.
  showStatus() {
    if (this.state === "VRILLE") return;
    push();
    const x = this.pos.x - 22;
    const y = this.pos.y - this.r - 14;
    noStroke();
    fill(15, 23, 42, 190);
    rect(x, y, 44, 6, 2);
    fill(this.health === 1 ? "#ff5a5a" : this.health === 2 ? "#ffb347" : "#5ee08a");
    rect(x + 1, y + 1, 42 * this.health / CONFIG.targetHealth, 4, 2);
    if (this.state === "ALERTE" && Math.floor(millis() / 125) % 2 === 0) {
      textAlign(CENTER);
      textStyle(BOLD);
      textSize(13);
      stroke("#3b0a0a");
      strokeWeight(3);
      fill("#ff4d4d");
      text("⚠ MISSILE", this.pos.x, y - 6);
    }
    pop();
  }
}
