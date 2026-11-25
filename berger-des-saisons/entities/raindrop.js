// Goutte de pluie fine (automne) : un Petal (wander + descente) avec le style CONFIG.autumn.rain,
// beaucoup plus rapide et plus lourd. Rien n’est dupliqué : la dérive, la chute et la réapparition en
// haut sont celles de Petal ; seul le dessin change.
class Raindrop extends Petal {
  constructor(x, y) {
    super(x, y, false, CONFIG.autumn.rain);
  }

  // Trait fin, incliné selon la vitesse.
  show() {
    push();
    const c = color(this.color);
    c.setAlpha(150);
    stroke(c);
    strokeWeight(1);
    line(this.pos.x, this.pos.y, this.pos.x - this.vel.x * 1.6, this.pos.y - this.vel.y * 1.6);
    pop();
  }
}
