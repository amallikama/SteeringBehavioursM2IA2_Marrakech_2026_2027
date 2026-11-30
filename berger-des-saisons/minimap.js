// Mini-carte (objectif B), en bas à droite de l’écran : le décor de la saison réduit (copié une fois
// par saison), l’enclos, le troupeau (points), les loups, le chien et le cadre de la caméra.
class Minimap {
  constructor() {
    this.layer = null; // Décor réduit (createGraphics), refait à chaque changement de saison.
  }

  // Taille et position à l’écran.
  rect() {
    const c = CONFIG.minimap, w = c.width, h = w * CONFIG.world.height / CONFIG.world.width;
    return { x: width - w - c.margin, y: height - h - c.margin, w, h };
  }

  // Copie réduite du décor peint (tampon `field`).
  rebuild(field) {
    const r = this.rect();
    if (!this.layer) { this.layer = createGraphics(Math.round(r.w), Math.round(r.h)); this.layer.pixelDensity(1); }
    this.layer.clear();
    this.layer.image(field, 0, 0, this.layer.width, this.layer.height);
  }

  // Dessin à l’écran (hors caméra).
  show(cam) {
    if (!this.layer) return;
    const r = this.rect(), s = r.w / CONFIG.world.width;
    push();
    noStroke();
    fill(43, 42, 34, 140);
    rect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 6);
    image(this.layer, r.x, r.y, r.w, r.h);
    translate(r.x, r.y);
    scale(s);
    noFill();
    stroke('#7a5a33');
    strokeWeight(2 / s);
    rect(enclosure.x, enclosure.y, enclosure.w, enclosure.h);
    noStroke();
    for (const a of herd) {
      fill(a === ram ? '#5b4636' : a.penned ? '#a7a08c' : '#fbf8ee');
      circle(a.pos.x, a.pos.y, (a === ram ? 7 : 5) / s);
    }
    fill('#4b4f57');
    for (const w of season.predators()) circle(w.pos.x, w.pos.y, 7 / s);
    fill('#c0392b');
    circle(dog.pos.x, dog.pos.y, 8 / s);
    const v = cam.view();
    noFill();
    stroke('#fffdf2');
    strokeWeight(1.5 / s);
    rect(Math.max(0, v.x), Math.max(0, v.y), Math.min(v.w, CONFIG.world.width), Math.min(v.h, CONFIG.world.height));
    pop();
  }

  // Vrai si un point de l’écran est sur la mini-carte (le clic n’y aboie pas).
  contains(sx, sy) {
    const r = this.rect();
    return sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h;
  }
}
