// Bouffée de fumée de la bergerie : un Petal (wander + force constante) dont la « descente » est
// négative (CONFIG.scenery.smoke.petalFall < 0) : elle monte en dérivant, grossit puis s’efface après
// burstSeconds. Le vent de l’hiver la pousse comme les flocons (comportement « wind » de Petal).
class SmokePuff extends Petal {
  constructor(x, y) {
    super(x, y, true, CONFIG.scenery.smoke);
    this.vel = createVector(random(-0.15, 0.15), random(-0.5, -0.2)); // Départ lent vers le haut.
    this.size = random(8, 12);
  }

  // Disque gris qui grossit avec l’âge et devient transparent.
  show() {
    const life = Math.min(1, this.age / this.style.burstSeconds);
    push();
    noStroke();
    const c = color(this.color);
    c.setAlpha(150 * (1 - life));
    fill(c);
    circle(this.pos.x, this.pos.y, this.size * (1 + life * 2.5));
    pop();
  }
}
