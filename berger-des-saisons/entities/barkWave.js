// Onde de l’aboiement : un anneau qui part du chien, grandit jusqu’au rayon d’aboiement puis
// s’efface. Élément animé, donc un Vehicle (immobile) ; il ne pilote rien, l’effet sur les
// animaux est appliqué au moment de l’aboiement (sketch.js, bark()).
class BarkWave extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.maxSpeed = 0; // L’onde reste là où le chien a aboyé.
    this.age = 0; // Secondes depuis l’aboiement.
  }

  // Avance l’âge de l’onde ; elle grandit pendant waveSeconds puis s’efface pendant autant.
  tick(dt) {
    this.age += dt;
  }

  finished() {
    return this.age > CONFIG.bark.waveSeconds * 2;
  }

  // Deux anneaux concentriques dont le rayon suit l’âge et l’opacité décroît.
  show() {
    const grow = Math.min(1, this.age / CONFIG.bark.waveSeconds);
    const fade = 1 - Math.max(0, (this.age - CONFIG.bark.waveSeconds) / CONFIG.bark.waveSeconds);
    const r = CONFIG.bark.radius * grow;
    push();
    noFill();
    stroke(232, 180, 60, 200 * fade);
    strokeWeight(4);
    circle(this.pos.x, this.pos.y, r * 2);
    stroke(232, 180, 60, 110 * fade);
    strokeWeight(2);
    circle(this.pos.x, this.pos.y, r * 1.4);
    pop();
  }
}
