// Nuage mobile : le vent est une vitesse désirée, appliquée par une force de pilotage.
class Cloud extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.r = random(65, 110);
    this.maxSpeed = random(0.15, 0.45);
    this.maxForce = 0.02;
  }

  applyBehaviors() {
    // F = limit((vitesseVent, 0) − vel, maxForce), sans changer pos.
    this.applyForce(createVector(this.maxSpeed, 0).sub(this.vel).limit(this.maxForce));
  }

  show() {
    push();
    noStroke();
    // Nuages plus sombres et plus discrets la nuit.
    if (CONFIG.night) fill(120, 140, 175, 40);
    else fill(245, 251, 255, 65);
    ellipse(this.pos.x, this.pos.y, this.r * 2, this.r * 0.65);
    ellipse(this.pos.x - this.r * 0.3, this.pos.y - this.r * 0.2, this.r, this.r * 0.75);
    ellipse(this.pos.x + this.r * 0.25, this.pos.y - this.r * 0.1, this.r * 1.1, this.r * 0.65);
    pop();
  }
}
