// Chasseur : patrouille errante, puis poursuite de la cible détectée la plus proche.
class Attacker extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.r = 23;
    this.state = "PATROUILLE";
    this.target = null;
    this.lockUntil = 0;
    this.attackStarted = millis();
  }

  applyBehaviors(candidates) {
    this.maxSpeed = CONFIG.attackerSpeed;
    this.maxForce = CONFIG.attackerForce;
    this.rayonDetection = CONFIG.attackerDetection;
    const nearest = cibleLaPlusProche(this, candidates);
    const detected = nearest && this.pos.dist(nearest.pos) <= this.rayonDetection ? nearest : null;
    if (detected !== this.target) {
      this.attackStarted = millis();
      this.lockUntil = millis() + CONFIG.lockDuration;
    }
    this.target = detected;
    this.state = detected ? "ATTAQUE" : "PATROUILLE";
    // F = poidsPoursuite × poursuite, ou poidsWander × wander en patrouille.
    const force = detected
      ? (CONFIG.perfectPursuit ? this.pursuePerfect(detected) : this.pursue(detected))
      : this.wander();
    this.lastForce.set(force).mult(detected ? CONFIG.pursuitWeight : CONFIG.wanderWeight);
    this.applyForce(this.lastForce);
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.magSq() ? this.vel.heading() : this.wanderHeading);
    stroke("#ffc5b7");
    strokeWeight(1);
    fill("#872d40");
    // Ailes en flèche, fuselage et empennage du chasseur, nez vers +x.
    quad(7, 0, -16, -23, -20, -18, -8, 0);
    quad(7, 0, -16, 23, -20, 18, -8, 0);
    triangle(25, 0, -21, -5, -21, 5);
    triangle(-12, 0, -24, -12, -24, 12);
    fill("#bceaff");
    ellipse(7, 0, 12, 5);
    pop();
  }
}
