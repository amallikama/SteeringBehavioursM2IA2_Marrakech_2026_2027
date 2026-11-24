// L’avion de ligne garde l’héritage Target → Vehicle et ses diagnostics.
class PlaneTarget extends Target {
  constructor(x, y) {
    super(x, y);
    this.r = CONFIG.planeRadius;
    this.spawnedAt = millis();
    this.state = "CROISIERE";
  }

  applyBehaviors(threat) {
    this.rayonDetection = CONFIG.targetDetection;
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

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    // Le nez pointe vers +x dans le dessin, puis suit le cap de la vitesse.
    rotate(this.vel.magSq() > 0.000001 ? this.vel.heading() : this.wanderHeading);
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
    pop();
  }
}
