// Flocon de neige (hiver) : un Petal (wander + descente lente) avec le style CONFIG.winter.snow.
// Le vent de l’hiver le pousse (comportement « wind » de Petal, plus fort pour un flocon léger).
class Snowflake extends Petal {
  constructor(x, y) {
    super(x, y, false, CONFIG.winter.snow);
    this.size = random(2, 4.5);
  }

  // Petit disque blanc au contour bleuté (visible sur la neige comme dans la nuit).
  show() {
    push();
    stroke(120, 145, 185, 110);
    strokeWeight(0.6);
    const c = color(this.color);
    c.setAlpha(230);
    fill(c);
    circle(this.pos.x, this.pos.y, this.size);
    pop();
  }
}
