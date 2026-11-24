// Poisson du banc (tâches 11 et 12). Somme pondérée (flocking de Reynolds
// + nourriture + peur) :
//   wSep    × separation(banc, rayonSeparation)   ne pas se superposer
// + wAlign  × alignment(banc, rayonVoisinage)     nager dans le même sens
// + wCoh    × cohesion(banc, rayonVoisinage)      rester groupés
// + wArrive × arrive(nourriture)                  s'il y a de la nourriture,
//   sinon wWander × wander()                      le banc continue de nager
// + wFlee   × flee(requin)                        si le requin est dans le rayon de peur
// Chaque force est bornée à maxForce avant pondération ; la somme ne l'est pas
// (comme dans les exemples de Shiffman).
class Fish extends Vehicle {
  static COULEURS = [[255, 160, 40], [255, 210, 60], [255, 120, 80], [120, 220, 255], [250, 250, 250]];

  constructor(x, y) {
    super(x, y);
    this.r = random(6, 9);
    this.couleur = color(random(Fish.COULEURS));
    this.vel = p5.Vector.random2D();
    this.dernierCap = this.vel.heading();
    this.phaseQueue = random(TWO_PI);
    // Wander du cours à l'échelle d'un poisson (cercle plus proche et plus
    // petit que pour un véhicule), sans ses repères de debug (150 poissons).
    this.distanceCercle = CONFIG.wanderPoisson.distance;
    this.wanderRadius = CONFIG.wanderPoisson.rayon;
    this.displaceRange = CONFIG.wanderPoisson.variation;
    this.dessinerWander = false;
  }

  // Applique poids × force.
  appliquerPonderee(force, poids) {
    force.mult(poids);
    this.applyForce(force);
  }

  applyBehaviors(nourriture, requin, banc) {
    this.appliquerConfig();
    const R = CONFIG.rayonVoisinage;
    this.appliquerPonderee(this.separation(banc, CONFIG.rayonSeparation), CONFIG.poidsSeparation);
    this.appliquerPonderee(this.alignment(banc, R), CONFIG.poidsAlignement);
    this.appliquerPonderee(this.cohesion(banc, R), CONFIG.poidsCohesion);
    if (nourriture) {
      this.appliquerPonderee(this.arrive(nourriture, 0), CONFIG.poidsArrivePoissons);
    } else {
      this.appliquerPonderee(this.wander(), CONFIG.poidsWanderPoissons);
    }
    if (requin) {
      // flee renvoie une force nulle au-delà du rayon de peur.
      this.appliquerPonderee(this.flee(requin.pos, CONFIG.rayonPeur), CONFIG.poidsFuitePoissons);
    }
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
