// Arbre du pré : un Obstacle comme les autres (cercle de rayon r évité par avoidCorrige, solide pour
// la contrainte de collision), qui ne redéfinit que son dessin. Son feuillage se balance avec sin :
// effet d’affichage seulement, la position et le rayon de l’obstacle ne bougent jamais. Le feuillage
// dépend de la saison (look) : vert fleuri, vert sombre, roux, ou branches nues enneigées.
class Tree extends Obstacle {
  constructor(x, y, r, look) {
    const style = CONFIG.scenery.trees[look];
    super(x, y, r, style.leaves);
    this.solid = true;
    this.style = style;
    this.phase = random(TWO_PI); // Chaque arbre se balance à son rythme.
    // Touffes (ou branches) fixes tirées une fois : le dessin ne change pas d’une image à l’autre.
    this.tufts = [];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * TWO_PI + random(-0.3, 0.3);
      const distance = random(0.35, 0.6) * r;
      this.tufts.push({ x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, size: random(0.75, 1) * r, angle });
    }
  }

  // Ombre, tronc, puis feuillage décalé par le balancement (nul si le décor animé est masqué).
  show() {
    const s = this.style;
    const sway = Scenery.animated() ? Math.sin(frameCount * 0.03 + this.phase) * CONFIG.scenery.treeSway : 0;
    Light.shadow(this.pos.x + 4, this.pos.y + 6, 0, this.r * 2.2, this.r * 2);
    push();
    translate(this.pos.x, this.pos.y);
    noStroke();
    fill(s.trunk);
    circle(0, 0, this.r * 0.5);
    if (s.bare) {
      // Hiver : branches nues, dont les pointes bougent, et un peu de neige posée.
      stroke(s.trunk);
      strokeWeight(3);
      for (const t of this.tufts) line(0, 0, t.x * 1.5 + sway, t.y * 1.5);
      strokeWeight(1.5);
      for (const t of this.tufts) line(t.x * 1.5 + sway, t.y * 1.5, t.x * 1.9 + sway * 1.3, t.y * 1.9 + 4);
      noStroke();
      fill(s.snow);
      for (const t of this.tufts) circle(t.x * 1.2 + sway, t.y * 1.2, 5);
    } else {
      fill(s.leaves);
      for (const t of this.tufts) circle(t.x + sway, t.y, t.size);
      fill(s.light);
      for (const t of this.tufts) circle(t.x - t.size * 0.12 + sway * 1.2, t.y - t.size * 0.12, t.size * 0.5);
      if (s.blossoms) {
        for (let i = 0; i < this.tufts.length; i++) {
          const t = this.tufts[i];
          fill(s.blossoms[i % s.blossoms.length]);
          circle(t.x + t.size * 0.2 + sway * 1.2, t.y + t.size * 0.1, 4);
        }
      }
    }
    pop();
  }
}
