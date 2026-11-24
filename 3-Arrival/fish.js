// Poisson du banc (tâches 11 et 12). Somme pondérée (flocking de Reynolds
// + nourriture + peur) :
//   wSep    × separation(banc, rayonSeparation)   ne pas se superposer
// + wAlign  × alignment(banc, rayonVoisinage)     nager dans le même sens
// + wCoh    × cohesion(banc, rayonVoisinage)      rester groupés
// + wArrive × arrive(nourriture)                  s'il y a de la nourriture,
//   sinon wWander × wander()                      le banc continue de nager
// + wFlee   × evade(requin)                       si un requin est dans le rayon de peur
//   (tâche 13 : fuite de la position future du requin le plus proche)
// + wAvoid  × avoid(rochers)                      (tâche 15)
// + wBords  × boundaries(aquarium)                (tâche 15 : containment, remplace edges)
// Chaque force est bornée à maxForce avant pondération ; la somme ne l'est pas
// (comme dans les exemples de Shiffman).
class Fish extends Vehicle {
  static COULEURS = [[255, 160, 40], [255, 210, 60], [255, 120, 80], [120, 220, 255], [250, 250, 250]];

  constructor(x, y) {
    super(x, y);
    this.r = random(6, 9);
    this.rNormal = this.r; // Taille adulte (tâche 14) : après la ponte, retour à cette taille.
    this.couleur = color(random(Fish.COULEURS));
    this.vel = p5.Vector.random2D();
    this.dernierCap = this.vel.heading();
    this.phaseQueue = random(TWO_PI);
    // Wander du cours à l'échelle d'un poisson (cercle plus proche et plus
    // petit que pour un véhicule), sans ses repères de debug (150 poissons).
    this.distanceCercle = CONFIG.wanderPoisson.distance;
    this.wanderRadius = CONFIG.wanderPoisson.rayon;
    this.displaceRange = CONFIG.wanderPoisson.variation;
    this.dessinerReperes = false;
    this.voisins = []; // Tableau réutilisé : voisins de l'image courante.
  }

  // Remplit this.voisins avec les poissons du banc à moins de `rayon` (distances
  // au carré). Un seul parcours du banc par poisson : séparation, alignement et
  // cohésion ne parcourent ensuite que ces quelques voisins (150 poissons à 60 i/s).
  chercherVoisins(banc, rayon) {
    this.voisins.length = 0;
    const r2 = rayon * rayon;
    for (const autre of banc) {
      if (autre === this) continue;
      const dx = autre.pos.x - this.pos.x;
      const dy = autre.pos.y - this.pos.y;
      if (dx * dx + dy * dy < r2) this.voisins.push(autre);
    }
    return this.voisins;
  }

  // Applique poids × force.
  appliquerPonderee(force, poids) {
    force.mult(poids);
    this.applyForce(force);
  }

  // Requin le plus proche à moins du rayon de peur, ou null.
  menace(requins) {
    let plusProche = null;
    let d2Min = CONFIG.rayonPeur * CONFIG.rayonPeur;
    for (const requin of requins) {
      const dx = requin.pos.x - this.pos.x;
      const dy = requin.pos.y - this.pos.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < d2Min) {
        d2Min = d2;
        plusProche = requin;
      }
    }
    return plusProche;
  }

  applyBehaviors(nourriture, requins, banc, rochers = []) {
    this.appliquerConfig();
    const R = CONFIG.rayonVoisinage;
    const voisins = this.chercherVoisins(banc, max(R, CONFIG.rayonSeparation));
    this.appliquerPonderee(this.separation(voisins, CONFIG.rayonSeparation), CONFIG.poidsSeparation);
    this.appliquerPonderee(this.alignment(voisins, R), CONFIG.poidsAlignement);
    this.appliquerPonderee(this.cohesion(voisins, R), CONFIG.poidsCohesion);
    if (nourriture) {
      this.appliquerPonderee(this.arrive(nourriture, 0), CONFIG.poidsArrivePoissons);
    } else {
      this.appliquerPonderee(this.wander(), CONFIG.poidsWanderPoissons);
    }
    const requin = this.menace(requins);
    if (requin) {
      // evade : flee de la position du requin prédite horizonEvasion images plus tard.
      this.appliquerPonderee(this.evade(requin, CONFIG.horizonEvasion), CONFIG.poidsFuitePoissons);
    }
    this.appliquerPonderee(this.avoid(rochers, CONFIG.vueEvitementPoisson), CONFIG.poidsEvitement);
    this.appliquerPonderee(this.resterDansAquarium(), CONFIG.poidsBords);
  }

  // Tâche 14 : un bébé grandit doucement jusqu'à sa taille adulte.
  // (La croissance due aux miettes est gérée par l'Aquarium.)
  grandirNaturellement() {
    if (this.r < this.rNormal) this.r = min(this.rNormal, this.r + CONFIG.croissanceNaturelle);
  }

  update() {
    super.update();
    this.grandirNaturellement();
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
