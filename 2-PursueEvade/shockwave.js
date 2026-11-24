// Onde de choc : cercle immobile dont le rayon grandit de 0 à
// shockwaveRadius × taille en shockwaveLife ms, en s'effaçant.
class Shockwave extends Particle {
  constructor(x, y, size) {
    super(x, y);
    this.vel.set(0, 0);
    this.life = CONFIG.shockwaveLife;
    this.maxRadius = CONFIG.shockwaveRadius * size;
  }

  show() {
    const age = constrain((millis() - this.born) / this.life, 0, 1);
    push();
    noFill();
    stroke(255, 245, 225, 200 * (1 - age));
    strokeWeight(1 + 4 * (1 - age));
    // Croissance rapide puis ralentie : rayon = R × (1 − (1 − âge)²).
    circle(this.pos.x, this.pos.y, 2 * this.maxRadius * (1 - (1 - age) ** 2));
    pop();
  }
}
