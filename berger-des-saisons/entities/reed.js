// Touffe de roseaux sur une rive de la rivière (été) : un Obstacle comme les autres (même rayon, même
// évitement) qui ne redéfinit que son dessin. Comme les piquets, elle est « solide » : la contrainte de
// collision empêche les animaux de la traverser. Les rives en sont bordées, sauf au pont et au gué.
class Reed extends Obstacle {
  constructor(x, y, r, couleur) {
    super(x, y, r, couleur);
    this.solid = true;
    this.sway = random(TWO_PI); // Décalage de l’ondulation, purement visuel.
  }

  // Quelques tiges vertes qui ondulent, avec un épi brun.
  show() {
    const bend = Math.sin(frameCount * 0.03 + this.sway) * 1.5;
    push();
    translate(this.pos.x, this.pos.y);
    stroke(this.color);
    strokeWeight(2);
    for (const dx of [-3, 0, 3]) line(dx, this.r, dx + bend, -this.r);
    noStroke();
    fill('#7a5a33');
    ellipse(bend, -this.r, 3, 6);
    pop();
  }
}
