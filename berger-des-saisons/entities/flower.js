// Fleur du pré : un Vehicle immobile que les moutons calmes viennent brouter (arrive), puis
// qui repousse ailleurs. Elle ne pilote rien : c’est le mouton qui la choisit et la mange.
class Flower extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.maxSpeed = 0; // Immobile.
    this.r = 6;
    this.claimedBy = null; // Mouton qui l’a choisie (une fleur pour un mouton à la fois).
    this.progress = 0; // Part broutée, de 0 à 1 (la fleur rapetisse).
    this.hue = random(['#e86f8f', '#f2c14e', '#b48ee0', '#ffffff']);
    this.phase = random(TWO_PI); // Décalage de l’ondulation, purement visuel.
  }

  // Repousse ailleurs, intacte, à la place libre choisie par le sketch.
  regrow(spot) {
    this.pos.set(spot.x, spot.y);
    this.claimedBy = null;
    this.progress = 0;
  }

  // Tige qui ondule et cinq pétales ; la fleur rétrécit pendant qu’on la broute.
  show() {
    const size = 1 - 0.7 * this.progress;
    const sway = Math.sin(frameCount * 0.05 + this.phase) * 2;
    push();
    translate(this.pos.x, this.pos.y);
    stroke('#5b8a3c');
    strokeWeight(2);
    line(0, 6, sway, -2);
    translate(sway, -2);
    noStroke();
    fill(this.hue);
    for (let i = 0; i < 5; i++) {
      const a = (TWO_PI * i) / 5;
      circle(Math.cos(a) * 4 * size, Math.sin(a) * 4 * size, 6 * size);
    }
    fill('#f7d046');
    circle(0, 0, 4 * size);
    pop();
  }
}
