// Bergerie dans le coin sous l’enclos : un Obstacle comme les autres (cercle de rayon r, solide), qui ne
// redéfinit que son dessin, un toit vu du dessus avec sa cheminée. Elle ne bouge pas ; sa fumée, elle,
// est faite de SmokePuff créés par le décor (Scenery) à la sortie de la cheminée.
class Sheepfold extends Obstacle {
  constructor(x, y, r, look) {
    super(x, y, r, '#9c5a3c');
    this.solid = true;
    this.snowy = look === 'winter'; // Toit enneigé en hiver.
  }

  // Sortie de la cheminée, d’où part la fumée.
  chimney() {
    const [cx, cy] = CONFIG.scenery.fold.chimney;
    return createVector(this.pos.x + cx, this.pos.y + cy);
  }

  // Ombre, toit à deux pans (faîtage horizontal), rangées de tuiles ou neige, cheminée.
  show() {
    const w = this.r * 1.8, h = this.r * 1.4;
    Light.shadow(this.pos.x + 3, this.pos.y + 5, 0, w + 6, h + 6);
    push();
    translate(this.pos.x, this.pos.y);
    rectMode(CENTER);
    stroke('#5c3a26');
    strokeWeight(2);
    fill(this.snowy ? '#eef3fa' : this.color);
    rect(0, 0, w, h, 10);
    stroke(this.snowy ? '#c3cfdf' : '#7d4630');
    strokeWeight(1);
    for (let y = -h / 2 + 8; y < h / 2 - 4; y += 8) line(-w / 2 + 6, y, w / 2 - 6, y);
    stroke('#5c3a26');
    strokeWeight(3);
    line(-w / 2 + 4, 0, w / 2 - 4, 0); // Faîtage.
    const [cx, cy] = CONFIG.scenery.fold.chimney;
    noStroke();
    fill('#6e6259');
    rect(cx, cy, 14, 14, 2);
    fill('#2f2924');
    rect(cx, cy, 8, 8, 1);
    pop();
  }
}
