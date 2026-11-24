// Poisson du banc (tâche 11). Somme pondérée de trois comportements :
//   wArrive × arrive(nourriture)
// + wFlee   × flee(requin)          seulement si le requin est dans le rayon de peur
// + wSep    × separation(banc)      légère, pour que les poissons ne se superposent pas
class Fish extends Vehicle {
  static COULEURS = [[255, 160, 40], [255, 210, 60], [255, 120, 80], [120, 220, 255], [250, 250, 250]];

  constructor(x, y) {
    super(x, y);
    this.r = random(6, 9);
    this.couleur = color(random(Fish.COULEURS));
    this.vel = p5.Vector.random2D();
    this.dernierCap = this.vel.heading();
    this.phaseQueue = random(TWO_PI);
  }

  applyBehaviors(nourriture, requin, banc) {
    this.appliquerConfig();
    if (nourriture) {
      const arrivee = this.arrive(nourriture, 0);
      arrivee.mult(CONFIG.poidsArrivePoissons);
      this.applyForce(arrivee);
    }
    if (requin) {
      // flee renvoie une force nulle au-delà du rayon de peur.
      const fuite = this.flee(requin.pos, CONFIG.rayonPeur);
      fuite.mult(CONFIG.poidsFuitePoissons);
      this.applyForce(fuite);
    }
    const separation = this.separation(banc, CONFIG.rayonSeparation);
    separation.mult(CONFIG.poidsSeparation);
    this.applyForce(separation);
  }

  update() {
    super.update();
    // La queue ondule d'autant plus vite que le poisson nage vite.
    this.phaseQueue += CONFIG.ondulationQueue * this.vel.mag();
  }

  show() {
    const r = this.r;
    push();
    translate(this.pos.x, this.pos.y);
    if (this.vel.mag() > 0.2) this.dernierCap = this.vel.heading();
    rotate(this.dernierCap);
    scale(this.echellePulsation());
    noStroke();
    fill(this.couleur);
    // Queue : triangle articulé à l'arrière du corps, qui pivote en sinus.
    push();
    translate(-r * 1.1, 0);
    rotate(0.5 * sin(this.phaseQueue));
    triangle(0, 0, -r * 1.2, -r * 0.7, -r * 1.2, r * 0.7);
    pop();
    // Corps et œil (à l'avant, du côté du mouvement).
    ellipse(0, 0, r * 2.6, r * 1.4);
    fill(20);
    circle(r * 0.75, -r * 0.2, r * 0.35);
    pop();
  }

  showDebug() {
    super.showDebug();
    if (!Vehicle.debug) return;
    push();
    noFill();
    stroke(120, 220, 255, 60);
    circle(this.pos.x, this.pos.y, CONFIG.rayonPeur * 2);
    pop();
  }
}
