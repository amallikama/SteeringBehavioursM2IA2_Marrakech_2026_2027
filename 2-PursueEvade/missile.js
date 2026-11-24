// Missile à tête chercheuse largué par un bombardier.
// Automate : GUIDAGE (poursuite tant qu'il reste du carburant) → CHUTE (moteur
// éteint, il tombe) → EXPLOSE (retiré du tableau par sketch.js).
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
    this.rayonDetection = 0;
  }

  // dt en secondes (deltaTime / 1000) ; candidates : cibles encore en vol.
  applyBehaviors(candidates, dt = deltaTime / 1000) {
    this.maxSpeed = CONFIG.missileSpeed;
    this.maxForce = CONFIG.missileForce;
    if (this.state === "GUIDAGE") {
      this.fuel -= dt;
      // Cible détruite ou remplacée : la tête chercheuse reprend la plus proche.
      if (!candidates.includes(this.target)) this.target = cibleLaPlusProche(this, candidates);
      if (this.fuel <= 0 || !this.target) {
        this.fuel = 0;
        this.state = "CHUTE";
      }
    }
    if (this.state === "GUIDAGE") {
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
    // Flamme du moteur en GUIDAGE, pulsée selon millis.
    if (this.state === "GUIDAGE") {
      noStroke();
      fill("#ffb347");
      const flame = 7 + 3 * sin(millis() / 40);
      triangle(-9, -2, -9 - flame, 0, -9, 2);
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
    push();
    noStroke();
    fill(20, 40, 55, 180);
    rect(this.pos.x - 12, this.pos.y + 10, 24, 4);
    fill(this.state === "GUIDAGE" ? "#ffd166" : "#ff6b6b");
    rect(this.pos.x - 12, this.pos.y + 10, 24 * this.fuel / CONFIG.missileFuel, 4);
    pop();
  }
}
