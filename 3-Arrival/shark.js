// Requin (tâche 11). Automate à deux états :
//   RODE   : wander() du cours, à vitesse de croisière (lente) ;
//   CHASSE : arrive() sur le poisson le plus proche dans le rayon de détection,
//            à vitesse de chasse (vitesse de croisière × facteurChasseRequin).
// RODE → CHASSE dès qu'un poisson entre dans le rayon ; CHASSE → RODE quand il
// n'y a plus de poisson dans le rayon (proie mangée ou partie).
class Shark extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.r = CONFIG.rayonRequin;
    this.etat = "RODE";
    this.proie = null;
    this.vel = p5.Vector.random2D();
    this.dernierCap = this.vel.heading();
    this.phaseQueue = 0;
  }

  // Poisson le plus proche dans le rayon de détection (distances au carré), ou null.
  poissonLePlusProche(poissons) {
    let meilleur = null;
    let meilleureD2 = CONFIG.rayonDetectionRequin * CONFIG.rayonDetectionRequin;
    for (const poisson of poissons) {
      const dx = poisson.pos.x - this.pos.x;
      const dy = poisson.pos.y - this.pos.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < meilleureD2) {
        meilleureD2 = d2;
        meilleur = poisson;
      }
    }
    return meilleur;
  }

  applyBehaviors(poissons) {
    this.proie = this.poissonLePlusProche(poissons);
    this.etat = this.proie ? "CHASSE" : "RODE";
    if (this.etat === "CHASSE") {
      this.maxSpeed = CONFIG.vitesseRequin * CONFIG.facteurChasseRequin;
      this.maxForce = CONFIG.forceRequin * CONFIG.facteurChasseRequin;
      // Petit rayon de freinage : le requin ne ralentit qu'au tout dernier moment.
      this.rayonZoneDeFreinage = CONFIG.rayonFreinageRequin;
      this.applyForce(this.arrive(this.proie.pos, 0));
    } else {
      this.maxSpeed = CONFIG.vitesseRequin;
      this.maxForce = CONFIG.forceRequin;
      this.applyForce(this.wander());
    }
  }

  // La gueule est à l'avant : contact quand le poisson touche ce point.
  peutManger(poisson) {
    const gx = this.pos.x + cos(this.dernierCap) * this.r * 0.8;
    const gy = this.pos.y + sin(this.dernierCap) * this.r * 0.8;
    return dist(gx, gy, poisson.pos.x, poisson.pos.y) < this.r * 0.45 + poisson.r;
  }

  update() {
    super.update();
    this.phaseQueue += CONFIG.ondulationQueue * 0.6 * this.vel.mag();
  }

  show() {
    const r = this.r;
    push();
    translate(this.pos.x, this.pos.y);
    if (this.vel.mag() > 0.2) this.dernierCap = this.vel.heading();
    rotate(this.dernierCap);
    noStroke();
    fill(CONFIG.couleurRequin);
    // Queue en croissant, qui ondule.
    push();
    translate(-r * 1.3, 0);
    rotate(0.35 * sin(this.phaseQueue));
    triangle(0, 0, -r * 0.9, -r * 0.8, -r * 0.5, 0);
    triangle(0, 0, -r * 0.5, 0, -r * 0.8, r * 0.6);
    pop();
    // Nageoires pectorales, corps fuselé, ventre clair.
    triangle(r * 0.1, -r * 0.3, -r * 0.5, -r * 0.95, -r * 0.3, -r * 0.2);
    triangle(r * 0.1, r * 0.3, -r * 0.5, r * 0.95, -r * 0.3, r * 0.2);
    ellipse(0, 0, r * 2.9, r * 1.1);
    fill(200, 215, 225);
    ellipse(r * 0.2, r * 0.18, r * 1.9, r * 0.45);
    // Aileron dorsal (vu de dessus : un trait sombre) et œil.
    fill(60, 80, 100);
    triangle(r * 0.1, 0, -r * 0.5, -r * 0.12, -r * 0.5, r * 0.12);
    fill(10);
    circle(r * 0.95, -r * 0.25, r * 0.16);
    pop();
  }

  showDebug() {
    super.showDebug();
    if (!Vehicle.debug) return;
    push();
    noFill();
    stroke(this.etat === "CHASSE" ? color(255, 90, 90, 180) : color(255, 255, 255, 110));
    circle(this.pos.x, this.pos.y, CONFIG.rayonDetectionRequin * 2);
    if (this.proie) line(this.pos.x, this.pos.y, this.proie.pos.x, this.proie.pos.y);
    noStroke();
    fill(255);
    textAlign(CENTER, BOTTOM);
    textSize(13);
    text(this.etat, this.pos.x, this.pos.y - this.r - 8);
    pop();
  }
}
