// Débris : petits éclats sombres projetés, qui tournent et retombent.
// Leur mouvement vient d'une force de pilotage vers une vitesse de chute.
class Debris extends Particle {
  constructor(x, y, size) {
    super(x, y);
    this.vel = p5.Vector.random2D().mult(random(2, 6) * sqrt(size));
    this.life = CONFIG.debrisLife * random(0.7, 1.1);
    this.r = random(2, 4.5);
    this.maxSpeed = 8;
    this.maxForce = 0.12;
    this.angle = random(TWO_PI);
    this.turn = random(-0.3, 0.3);
  }

  // Chute : F = limit((0, 3) − vel, maxForce), ce qui courbe la trajectoire en arc.
  applyBehaviors() {
    this.lastForce.set(0, 3).sub(this.vel).limit(this.maxForce);
    this.applyForce(this.lastForce);
  }

  // La rotation de l'éclat n'anime que le dessin.
  show() {
    const age = constrain((millis() - this.born) / this.life, 0, 1);
    this.angle += this.turn;
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.angle);
    noStroke();
    fill(45, 45, 50, 255 * (1 - age));
    quad(-this.r, -this.r * 0.4, this.r * 0.6, -this.r, this.r, this.r * 0.5, -this.r * 0.4, this.r);
    pop();
  }
}
