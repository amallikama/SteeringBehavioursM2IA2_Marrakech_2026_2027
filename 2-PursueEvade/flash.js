// Éclair blanc, première couche d'une explosion : immobile, il grandit un peu et
// disparaît en flashLife ms.
class Flash extends Particle {
  constructor(x, y, size) {
    super(x, y);
    this.vel.set(0, 0);
    this.life = CONFIG.flashLife;
    this.r = 26 * size;
  }

  show() {
    const age = constrain((millis() - this.born) / this.life, 0, 1);
    push();
    noStroke();
    fill(255, 255, 245, 230 * (1 - age));
    circle(this.pos.x, this.pos.y, this.r * 2 * (1 + age * 0.6));
    pop();
  }
}
