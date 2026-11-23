// Particule de l'explosion d'une cible. Elle hérite de Vehicle pour réutiliser
// pos, vel, acc, applyForce() et update(). Sa seule force est un frottement.
class Particle extends Vehicle {
  constructor(x, y, particleColor, spreadRadius) {
    const settings = CONFIG.particles;
    super(x, y, particleColor);
    // Départ en un point du disque de la cible, vitesse dans une direction aléatoire.
    const angle = random(TWO_PI);
    const offset = random(spreadRadius);
    this.pos.add(cos(angle) * offset, sin(angle) * offset);
    this.vel = p5.Vector.random2D().mult(random(settings.speedMin, settings.speedMax));
    this.maxSpeed = settings.speedMax;
    this.r = random(settings.rMin, settings.rMax);
    this.lifetime = settings.lifetime * random(0.6, 1);
    this.age = 0;
    this.drag = createVector();
  }

  get dead() {
    return this.age >= this.lifetime;
  }

  // Frottement : F = −k × vel. La particule ralentit sans changer de direction.
  // L'âge est mesuré en secondes avec dt = deltaTime / 1000.
  update(dt) {
    this.applyForce(this.drag.set(this.vel).mult(-CONFIG.particles.drag));
    super.update();
    this.age += dt;
  }

  // L'opacité décroît linéairement de 1 à 0 sur la durée de vie.
  show() {
    push();
    drawingContext.globalAlpha = Math.max(0, 1 - this.age / this.lifetime);
    noStroke();
    fill(this.color);
    circle(this.pos.x, this.pos.y, this.r * 2);
    pop();
  }
}
