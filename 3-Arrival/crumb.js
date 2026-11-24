// Miette de nourriture posée au clic (tâche 11). Elle coule lentement :
// sa vitesse désirée est verticale, (0, vitesseChuteMiette), et la force de
// pilotage habituelle l'y amène : force = limiter(désirée − vel, forceMiette).
class Crumb extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.r = 4;
    this.vel.set(random(-0.3, 0.3), 0);
  }

  applyBehaviors() {
    const desiredSpeed = createVector(0, CONFIG.vitesseChuteMiette);
    const force = p5.Vector.sub(desiredSpeed, this.vel);
    force.limit(CONFIG.forceMiette);
    this.applyForce(force);
  }

  // Sortie par le bas de l'écran : la miette est retirée.
  get sortie() {
    return this.pos.y > height + this.r;
  }

  show() {
    push();
    noStroke();
    fill(205, 160, 100);
    circle(this.pos.x, this.pos.y, this.r * 2);
    fill(255, 230, 180, 160);
    circle(this.pos.x - 1, this.pos.y - 1, this.r * 0.8);
    pop();
  }
}
