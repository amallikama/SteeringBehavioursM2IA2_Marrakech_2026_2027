class RainbowGlow extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.hue = 0;
    this.radius = 150;
    this.opacity = 0.45;
    this.colorSpeed = 30;
  }

  update() {
    // La phase avance en degrés par seconde, indépendamment du débit d'images.
    this.hue = (this.hue + this.colorSpeed * deltaTime / 1000) % 360;
  }

  show() {
    if (this.opacity === 0) return;
    push();
    const gradient = drawingContext.createRadialGradient(
      this.pos.x, this.pos.y, 0, this.pos.x, this.pos.y, this.radius
    );
    // Six teintes de l'arc-en-ciel, puis une transition vers un bord transparent.
    for (let band = 0; band < 6; band++) {
      const hue = (this.hue + band * 60) % 360;
      gradient.addColorStop(band / 6, `hsla(${hue}, 100%, 64%, ${this.opacity})`);
    }
    gradient.addColorStop(1, `hsla(${this.hue}, 100%, 64%, 0)`);
    drawingContext.fillStyle = gradient;
    drawingContext.fillRect(this.pos.x - this.radius, this.pos.y - this.radius, this.radius * 2, this.radius * 2);
    pop();
  }
}
