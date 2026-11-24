// Sapin-obstacle posé sur la piste. Il hérite de Vehicle pour partager pos et r
// avec les comportements (avoid lit obstacle.pos et obstacle.r) ; sa vitesse
// reste nulle. Son disque de collision a pour rayon r.
class Obstacle extends Vehicle {
  constructor(x, y, r = CONFIG.obstacles.r) {
    super(x, y, "#2f6b3a");
    this.r = r;
  }

  // Sapin vu de côté, centré sur (x, y), dessiné dans le contexte p5 g
  // (le canvas ou un p5.Graphics). Partagé avec les sapins du décor.
  static drawFir(g, x, y, size) {
    const half = size / 2;
    g.push();
    g.noStroke();
    g.fill(40, 70, 110, 45);
    g.ellipse(x + size * 0.08, y + half * 0.95, size * 0.8, size * 0.22);
    g.fill("#6b4423");
    g.rect(x - size * 0.06, y + half * 0.55, size * 0.12, size * 0.3);
    // Trois étages de branches, du plus large (bas) au plus étroit (haut),
    // chacun coiffé de neige.
    for (let level = 0; level < 3; level++) {
      const width = size * (0.95 - level * 0.22);
      const base = y + half * 0.62 - level * size * 0.27;
      const top = base - size * 0.45;
      g.fill(level % 2 === 0 ? "#2f6b3a" : "#3b7d46");
      g.triangle(x - width / 2, base, x + width / 2, base, x, top);
      g.fill(255, 255, 255, 220);
      g.triangle(x - width * 0.18, top + size * 0.13, x + width * 0.18, top + size * 0.13, x, top);
    }
    g.pop();
  }

  show() {
    Obstacle.drawFir(window, this.pos.x, this.pos.y, this.r * 2.6);
  }

  showDebug() {
    push();
    noFill();
    stroke(CONFIG.debugColors.velocity);
    circle(this.pos.x, this.pos.y, this.r * 2);
    pop();
  }
}
