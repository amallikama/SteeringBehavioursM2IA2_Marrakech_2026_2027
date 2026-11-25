// Feuille d’automne : un Petal (wander + descente) avec le style d’automne et son propre dessin.
// Rien n’est dupliqué : la dérive, la descente et la réapparition en haut sont celles de Petal.
class Leaf extends Petal {
  constructor(x, y) {
    super(x, y, false, CONFIG.autumn.leaves);
  }

  // Feuille en amande, avec une nervure, orientée selon la vitesse.
  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate((this.heading || 0) + Math.sin(frameCount * 0.05 + this.pos.x) * 0.5);
    noStroke();
    fill(this.color);
    ellipse(0, 0, 11, 6);
    stroke(90, 50, 20, 140);
    strokeWeight(1);
    line(-5, 0, 5, 0);
    pop();
  }
}
