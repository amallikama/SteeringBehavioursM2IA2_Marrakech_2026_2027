// Bombardier à quatre moteurs. Le guidage des munitions est réservé à la tâche 10.
class Bomber extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.r = CONFIG.bomberRadius;
    this.state = "PATROUILLE";
    this.target = null;
    this.acquiredAt = null;
    this.lastDropAt = null;
    this.nextDropAt = null;
    this.hatch = 0;
  }

  applyBehaviors(candidates, now = millis()) {
    this.maxSpeed = CONFIG.bomberSpeed;
    this.maxForce = CONFIG.bomberForce;
    this.rayonDetection = CONFIG.bomberDetection;
    const nearest = cibleLaPlusProche(this, candidates);
    this.target = nearest && this.pos.dist(nearest.pos) <= this.rayonDetection ? nearest : null;
    if (this.target) {
      // Le premier tir attend une cadence entière ; changer de cible ne réinitialise pas le tir.
      if (this.state === "PATROUILLE") {
        this.acquiredAt = now;
        this.lastDropAt = null;
      }
      this.state = "BOMBARDEMENT";
      this.nextDropAt = (this.lastDropAt ?? this.acquiredAt) + CONFIG.bomberFireInterval * 1000;
    } else {
      this.state = "PATROUILLE";
      this.acquiredAt = null;
      this.nextDropAt = null;
    }
    // F = poidsWander × limit(vitesseDésirée − vel, maxForce).
    // Il garde sa route pendant le bombardement, sans foncer sur la cible.
    this.lastForce.set(this.wander()).mult(CONFIG.wanderWeight);
    this.applyForce(this.lastForce);
    this.updateHatch(now);
  }

  updateHatch(now) {
    // Ouverture avant le tir, fermeture après ; progression en millisecondes.
    const opening = this.nextDropAt === null ? 0 : constrain(1 - (this.nextDropAt - now) / CONFIG.bomberHatchDuration, 0, 1);
    const closing = this.lastDropAt === null ? 0 : constrain(1 - (now - this.lastDropAt) / CONFIG.bomberHatchDuration, 0, 1);
    this.hatch = max(opening, closing);
  }

  releaseIfReady(now = millis()) {
    if (!this.target || this.nextDropAt === null || now < this.nextDropAt) return null;
    // Un seul largage par mise à jour, même après un retour d’onglet longtemps masqué.
    this.lastDropAt = now;
    this.nextDropAt = now + CONFIG.bomberFireInterval * 1000;
    this.updateHatch(now);
    // Socle provisoire : mouvement intégré et vitesse héritée. Missile viendra ensuite.
    const drop = new Vehicle(this.pos.x, this.pos.y);
    drop.vel.set(this.vel);
    drop.r = 5;
    drop.rayonDetection = 0; // Pas de détecteur avant la classe Missile.
    drop.maxSpeed = CONFIG.dropSpeed;
    drop.maxForce = CONFIG.dropForce;
    drop.born = now;
    drop.target = this.target;
    drop.state = "LARGUE";
    return drop;
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.magSq() > 0.000001 ? this.vel.heading() : this.wanderHeading);
    scale(this.r / 60);
    stroke("#c0cec4");
    strokeWeight(1.2);
    fill("#596b61");
    // Grande voilure, empennage et quatre nacelles : deux sur chaque aile.
    quad(12, -5, -9, -56, -22, -56, -12, -5);
    quad(12, 5, -9, 56, -22, 56, -12, 5);
    quad(-30, -4, -40, -22, -47, -22, -42, -4);
    quad(-30, 4, -40, 22, -47, 22, -42, 4);
    for (const y of [-38, -20, 20, 38]) {
      fill("#384b45");
      rect(-8, y - 4, 22, 8, 3);
      stroke("#d8e7e0");
      // Les hélices font partie du Vehicle dessiné, animation temporelle.
      const blade = 5 + 3 * abs(sin(millis() / 45 + y));
      line(15, y - blade, 15, y + blade);
    }
    fill("#84958b");
    ellipse(0, 0, 96, 17);
    fill("#b5e5ef");
    ellipse(31, 0, 10, 11);
    // Trappe sombre avec deux portes qui s’écartent latéralement.
    fill("#182d29");
    rect(-16, -5, 24, 10, 2);
    fill("#b3bcb0");
    rect(-16, -5 - this.hatch * 7, 24, 5, 1);
    rect(-16, this.hatch * 7, 24, 5, 1);
    pop();
  }
}
