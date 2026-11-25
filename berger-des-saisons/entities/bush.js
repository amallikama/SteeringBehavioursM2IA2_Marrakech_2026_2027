// Buisson d’un coin du pré : un Obstacle comme les autres (même rayon, même évitement), qui ne
// redéfinit que son dessin. Le show() d’Obstacle reste celui du professeur.
class Bush extends Obstacle {
  constructor(x, y, r, couleur) {
    super(x, y, r, couleur);
    // Touffes fixes autour du centre, tirées une fois : le dessin ne bouge pas d’une image à l’autre.
    this.tufts = [];
    for (let i = 0; i < 9; i++) {
      const angle = random(TWO_PI);
      const distance = random(0.1, 0.6) * r;
      this.tufts.push({ x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, size: random(0.6, 0.95) * r });
    }
  }

  // Ombre, touffes vert foncé puis reflets plus clairs, et quelques baies.
  show() {
    Light.shadow(this.pos.x + 2, this.pos.y + 2, 0, this.r * 2, this.r * 2);
    push();
    translate(this.pos.x, this.pos.y);
    noStroke();
    fill(this.color);
    for (const t of this.tufts) circle(t.x, t.y, t.size);
    fill('#6c9a4c');
    for (const t of this.tufts) circle(t.x - t.size * 0.12, t.y - t.size * 0.12, t.size * 0.55);
    fill('#c2453b');
    for (const t of this.tufts.slice(0, 4)) circle(t.x + t.size * 0.2, t.y + t.size * 0.1, 4);
    pop();
  }
}
