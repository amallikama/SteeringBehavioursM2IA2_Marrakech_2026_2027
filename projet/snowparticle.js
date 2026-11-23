// Grain de neige d'une gerbe soulevée par un skieur dans un virage serré ou un
// freinage. Il hérite de Vehicle ; sa seule force est un frottement.
class SnowParticle extends Vehicle {
  // (vx, vy) : vitesse initiale calculée par le skieur.
  constructor(x, y, vx, vy) {
    const settings = CONFIG.spray;
    super(x, y, "#ffffff");
    this.vel.set(vx, vy);
    this.maxSpeed = settings.speedMax * 2;
    this.r = random(settings.rMin, settings.rMax);
    this.lifetime = settings.lifetime * random(0.6, 1);
    this.age = 0;
    this.drag = createVector();
  }

  get dead() {
    return this.age >= this.lifetime;
  }

  // Frottement : F = −k × vel. L'âge est en secondes (dt = deltaTime / 1000).
  update(dt) {
    this.applyForce(this.drag.set(this.vel).mult(-CONFIG.spray.drag));
    super.update();
    this.age += dt;
  }

  // L'opacité décroît linéairement ; le grain grossit un peu en retombant.
  show() {
    const life = Math.max(0, 1 - this.age / this.lifetime);
    push();
    stroke(110, 145, 185, life * 160);
    strokeWeight(0.7);
    fill(255, life * 255);
    circle(this.pos.x, this.pos.y, this.r * (2.4 - life * 0.6));
    pop();
  }
}
