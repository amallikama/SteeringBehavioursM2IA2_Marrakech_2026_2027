// Une particule est un Vehicle : sa position évolue uniquement dans update().
class Particle extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.vel = p5.Vector.random2D().mult(random(2, 7));
    this.maxSpeed = 7;
    this.maxForce = 0.08;
    this.born = millis();
    this.life = CONFIG.particleLife;
    this.r = random(2, 5);
    this.tint = random(100, 220);
  }

  applyBehaviors() {
    // Freinage de Reynolds : F = limit(vitesseDésirée(0) − vel, maxForce).
    this.lastForce.set(this.vel).mult(-1).limit(this.maxForce);
    this.applyForce(this.lastForce);
  }

  show() {
    push();
    noStroke();
    fill(255, this.tint, 60, 255 * max(0, 1 - (millis() - this.born) / this.life));
    circle(this.pos.x, this.pos.y, this.r * 2);
    pop();
  }
}
