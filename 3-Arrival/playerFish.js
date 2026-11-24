// Poisson du joueur (tâche 16). Il hérite de Fish pour le dessin (corps, queue
// qui ondule), mais il ne suit pas le banc : sa force est
//   arrive(souris) + wAvoid × avoid(rochers) + wBords × boundaries
// Il est plus gros, magenta, et clignote quand il est invulnérable.
class PlayerFish extends Fish {
  constructor(x, y) {
    super(x, y);
    this.r = CONFIG.rayonJoueur;
    this.rNormal = this.r;
    this.couleur = color(CONFIG.couleurJoueur);
    this.vel.set(0, 0);
    this.invulnerableJusqua = 0;
  }

  get invulnerable() {
    return millis() < this.invulnerableJusqua;
  }

  // Réapparition : position sûre, vitesse nulle, invulnérable quelques secondes.
  reapparaitre(x, y) {
    this.pos.set(x, y);
    this.vel.set(0, 0);
    this.invulnerableJusqua = millis() + CONFIG.dureeInvulnerabilite;
  }

  applyBehaviors(cible, rochers) {
    this.maxSpeed = CONFIG.vitesseJoueur;
    this.maxForce = CONFIG.forceJoueur;
    this.rayonZoneDeFreinage = CONFIG.rayonZoneDeFreinage;
    this.applyForce(this.arrive(cible, 0));
    this.appliquerPonderee(this.avoid(rochers, CONFIG.vueEvitementPoisson), CONFIG.poidsEvitement);
    this.appliquerPonderee(this.resterDansAquarium(), CONFIG.poidsBords);
  }

  show() {
    // Clignotement pendant l'invulnérabilité (une image sur deux toutes les 100 ms).
    if (this.invulnerable && floor(millis() / 100) % 2 === 0) return;
    super.show();
    // Contour et repère au-dessus pour le distinguer du banc.
    push();
    noFill();
    stroke(255);
    strokeWeight(2);
    circle(this.pos.x, this.pos.y, this.r * 3.2);
    noStroke();
    fill(255);
    const y = this.pos.y - this.r * 2.4;
    triangle(this.pos.x - 6, y - 8, this.pos.x + 6, y - 8, this.pos.x, y);
    pop();
  }
}
