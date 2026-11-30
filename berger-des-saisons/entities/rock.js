// Rocher : un Obstacle comme les autres (cercle de rayon r, solide), qui ne redéfinit que son dessin.
// Rochers des coins rentrants du pré (CONFIG.valley.rocks) : ils remplacent un angle droit, où un
// animal poussé restait coincé, par deux angles obtus.
class Rock extends Obstacle {
  constructor(x, y, r, look) {
    super(x, y, r, '#8d8a80');
    this.solid = true;
    this.look = look;
    // Pierres fixes tirées une fois autour du centre.
    this.stones = [];
    for (let i = 0; i < 6; i++) {
      const a = random(TWO_PI), d = random(0.1, 0.45) * r;
      this.stones.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, size: random(0.55, 0.9) * r });
    }
  }

  show() {
    const p = Valley.palette(this.look);
    Light.shadow(this.pos.x + 3, this.pos.y + 4, 0, this.r * 2.1, this.r * 1.9);
    push();
    translate(this.pos.x, this.pos.y);
    noStroke();
    fill(p.rockDark);
    for (const s of this.stones) circle(s.x, s.y, s.size * 1.05);
    fill(p.rock);
    for (const s of this.stones) circle(s.x - s.size * 0.08, s.y - s.size * 0.1, s.size * 0.9);
    if (p.rockSnow) {
      fill(p.rockSnow);
      for (const s of this.stones.slice(0, 3)) circle(s.x - s.size * 0.15, s.y - s.size * 0.2, s.size * 0.45);
    }
    pop();
  }
}
