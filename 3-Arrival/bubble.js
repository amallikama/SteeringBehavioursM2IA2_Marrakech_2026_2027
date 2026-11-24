// Bulle (tâche 11) : bulles d'ambiance qui montent du fond, et bulles lâchées
// quand le requin mange un poisson. Vitesse désirée verticale vers le haut,
// atteinte par la force de pilotage : force = limiter((0, −vMontee) − vel, 0,04).
class Bubble extends Vehicle {
  constructor(x, y, r, velInitiale = null) {
    super(x, y);
    this.r = r;
    this.vMontee = random(0.6, 1.6);
    if (velInitiale) this.vel.set(velInitiale);
    else this.vel.set(0, -this.vMontee);
    this.maxSpeed = 4;
    this.phase = random(TWO_PI);
  }

  applyBehaviors() {
    const desiredSpeed = createVector(0, -this.vMontee);
    const force = p5.Vector.sub(desiredSpeed, this.vel);
    force.limit(0.04);
    this.applyForce(force);
  }

  // Arrivée à la surface (haut de l'écran) : la bulle est retirée.
  get sortie() {
    return this.pos.y < -this.r;
  }

  show() {
    // Léger balancement latéral, seulement dans le dessin.
    const x = this.pos.x + 2 * sin(millis() * 0.004 + this.phase);
    push();
    noFill();
    stroke(220, 240, 255, 150);
    strokeWeight(1);
    circle(x, this.pos.y, this.r * 2);
    noStroke();
    fill(255, 255, 255, 140);
    circle(x - this.r * 0.35, this.pos.y - this.r * 0.35, this.r * 0.5);
    pop();
  }
}
