// Piquet de la clôture : un Obstacle comme les autres (même position, même rayon, même évitement),
// qui ne redéfinit que son dessin. Le show() d’Obstacle reste celui du professeur pour les
// obstacles posés au clic droit.
class Post extends Obstacle {
  constructor(x, y, r, couleur) {
    super(x, y, r, couleur);
    this.next = null; // Piquet suivant sur le même côté : on dessine une planche jusqu’à lui.
    this.solid = true; // La contrainte de collision empêche les animaux de le traverser.
  }

  // Deux planches claires jusqu’au piquet suivant, puis la tête du piquet en bois vue du dessus.
  show() {
    push();
    if (this.next) {
      stroke('#b08a55');
      strokeWeight(3);
      const dx = this.next.pos.x - this.pos.x;
      const dy = this.next.pos.y - this.pos.y;
      const length = Math.hypot(dx, dy) || 1;
      // Décalage perpendiculaire de ±3 px : deux planches parallèles.
      const ox = (-dy / length) * 3;
      const oy = (dx / length) * 3;
      line(this.pos.x + ox, this.pos.y + oy, this.next.pos.x + ox, this.next.pos.y + oy);
      line(this.pos.x - ox, this.pos.y - oy, this.next.pos.x - ox, this.next.pos.y - oy);
    }
    noStroke();
    fill(45, 55, 32, 40);
    circle(this.pos.x + 1.5, this.pos.y + 2, this.r * 1.5); // Ombre au sol.
    fill(this.color);
    stroke('#5c4426');
    strokeWeight(1.5);
    rect(this.pos.x - this.r * 0.6, this.pos.y - this.r * 0.6, this.r * 1.2, this.r * 1.2, 2);
    noStroke();
    fill('#a07d4a');
    circle(this.pos.x, this.pos.y, this.r * 0.5); // Cerne du bois.
    pop();
  }
}
