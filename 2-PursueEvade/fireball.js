// Boule de feu : particules projetées qui passent du jaune à l'orange puis au
// rouge sombre en s'effaçant. Le freinage hérité de Particle les ralentit.
class Fireball extends Particle {
  constructor(x, y, size) {
    super(x, y);
    this.vel = p5.Vector.random2D().mult(random(1, 4.5) * sqrt(size));
    this.life = CONFIG.fireballLife * random(0.6, 1.1);
    this.r = random(5, 11) * size;
    this.maxForce = 0.06;
  }

  show() {
    const age = constrain((millis() - this.born) / this.life, 0, 1);
    push();
    noStroke();
    // Couleur : jaune (255, 230, 120) → orange → rouge (160, 40, 20).
    fill(255 - 95 * age, 230 - 190 * age, 120 - 100 * age, 230 * (1 - age));
    circle(this.pos.x, this.pos.y, this.r * 2 * (1 + age * 0.5));
    pop();
    if (CONFIG.night) drawGlow(this.pos.x, this.pos.y, this.r * 3, [255, 150, 60], 0.35 * (1 - age));
  }
}
