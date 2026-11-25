// L’agneau suit sa mère comme un anneau de serpent suit le précédent dans la correction
// du professeur (3-Arrival_correction/snake.js) : arrive(mère.pos, d), d réglable.
class Lamb extends Sheep {
  constructor(x, y, dog, flock, mother) {
    super(x, y, dog, flock, null);
    this.mother = mother;
    this.r_pourDessin = CONFIG.lamb.radius;
    this.r = CONFIG.lamb.avoidRadius; // Rayon d’évitement de l’espèce (paramètre), zone = r / 2.
    this.largeurZoneEvitementDevantVaisseau = this.r / 2;
    this.canGraze = false; // L’agneau reste avec sa mère.
    this.rayonZoneDeFreinage = CONFIG.lamb.slowRadius; // Freinage plus court : il reste collé à sa mère.
    // Pas d’alignement ni de cohésion : l’agneau ne regarde que sa mère.
    this.behaviors.remove('align').remove('cohesion').remove('followLeader').remove('evadeFront');
    this.behaviors.add('followMother', () => this.arrive(this.mother.pos, CONFIG.lamb.distance),
      CONFIG.flockWeights.followMother);
  }

  settings() { return CONFIG.lamb; }

  // En vision IA, un trait relie l’agneau à sa mère tant qu’il la suit.
  show() {
    if (Vehicle.debug && CONFIG.debugLayers.leader && !this.penned) { // Calque « suivi du bélier ».
      push();
      stroke(57, 126, 72, 120);
      strokeWeight(1);
      line(this.pos.x, this.pos.y, this.mother.pos.x, this.mother.pos.y);
      pop();
    }
    super.show();
  }
}
