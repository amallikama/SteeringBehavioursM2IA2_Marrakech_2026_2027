// Fragment de condensation : Particle → Vehicle, vie limitée en millisecondes.
class Vapor extends Particle {
  constructor(plane) {
    const direction = plane.vel.copy().normalize().mult(-plane.r);
    super(plane.pos.x + direction.x, plane.pos.y + direction.y);
    this.vel.set(plane.vel).mult(-0.03);
    this.life = CONFIG.trailLife;
    this.r = 2;
    this.maxForce = 0.01;
  }

  show() {
    const age = constrain((millis() - this.born) / this.life, 0, 1);
    push();
    noStroke();
    fill(235, 249, 255, 100 * (1 - age));
    circle(this.pos.x, this.pos.y, 3 + age * 7);
    pop();
  }
}
