// Maison du village (ou église) : un Obstacle comme les autres (cercle de rayon r évité par
// avoidCorrige, solide pour la contrainte de collision), qui ne redéfinit que son dessin : murs de
// pierre et toit de chaume vus du dessus, cheminée ; toit enneigé et fenêtres éclairées en hiver ;
// clocher pour l’église. Le cercle couvre la maison : un animal ne passe jamais entre deux murs.
class Building extends Obstacle {
  constructor(x, y, r, look, church = false) {
    super(x, y, r, '#b9b2a6');
    this.solid = true;
    this.church = church;
    this.look = look;
    // Orientation du faîtage et taille tirées une fois (le dessin ne change pas d’une image à l’autre).
    this.angle = random([0, HALF_PI]) + random(-0.12, 0.12);
    this.chimneyAt = random([-1, 1]);
  }

  // Sortie de la cheminée (fumée du village), dans le repère du monde.
  chimney() {
    const s = this.r * 0.62;
    return createVector(this.pos.x + Math.cos(this.angle) * s * 0.55 * this.chimneyAt, this.pos.y + Math.sin(this.angle) * s * 0.55 * this.chimneyAt - 4);
  }

  show() {
    const p = Valley.palette(this.look), w = this.r * 1.45, h = this.r * (this.church ? 1.0 : 1.12);
    Light.shadow(this.pos.x + 4, this.pos.y + 6, this.angle, w + 10, h + 10);
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.angle);
    rectMode(CENTER);
    // Murs (débord de pierre) puis toit à deux pans, faîtage au milieu.
    noStroke();
    fill(p.stone);
    rect(0, 0, w + 6, h + 6, 4);
    // Façade légèrement inclinée : pierres, porte et fenêtres restent à l’intérieur du collider.
    fill('#82796b');
    rect(0, h * 0.36, w, h * 0.3, 2);
    stroke('#b8ad96');
    strokeWeight(1);
    for (let row = 0; row < 3; row++) {
      const y = h * 0.24 + row * 5;
      line(-w * 0.46, y, w * 0.46, y);
      for (let x = -w * 0.4 + (row % 2) * 6; x < w * 0.46; x += 12) line(x, y, x, y + 4);
    }
    noStroke();
    fill('#453a2c');
    rect(0, h * 0.4, w * 0.13, h * 0.22, 3);
    for (const side of [-1, 1]) {
      fill(this.look === 'winter' ? '#ffdf8b' : '#304a47');
      rect(side * w * 0.29, h * 0.36, w * 0.13, h * 0.13, 1);
      stroke('#dfc896');
      line(side * w * 0.29, h * 0.3, side * w * 0.29, h * 0.42);
      noStroke();
    }
    // Le toit décalé laisse voir la façade ; la géométrie physique n’est pas déplacée.
    push();
    translate(0, -h * 0.12);
    scale(1, 0.78);
    fill(p.roof);
    stroke(p.roofEdge);
    strokeWeight(1.5);
    rect(0, 0, w, h, 6);
    fill(57, 39, 20, 28);
    rect(0, h * 0.23, w - 3, h * 0.46, 3);
    stroke(p.roofLines);
    strokeWeight(1);
    for (let y = -h / 2 + 6; y < h / 2 - 3; y += 6) line(-w / 2 + 4, y, w / 2 - 4, y);
    stroke(p.roofEdge);
    strokeWeight(2.5);
    line(-w / 2 + 3, 0, w / 2 - 3, 0);
    noStroke();
    pop();
    if (this.church) {
      // Clocher : tour carrée et flèche vue du dessus.
      fill(p.stone);
      rect(-w / 2 - 4, 0, 30, 30, 2);
      fill(p.spire);
      quad(-w / 2 - 4, -15, -w / 2 + 11, 0, -w / 2 - 4, 15, -w / 2 - 19, 0);
      fill('#d9c27a');
      circle(-w / 2 - 4, 0, 5);
    } else {
      fill('#7a6e63');
      rect(this.chimneyAt * w * 0.3, -h * 0.18, 10, 10, 1);
      fill('#2f2924');
      rect(this.chimneyAt * w * 0.3, -h * 0.18, 5, 5, 1);
    }
    pop();
  }
}
