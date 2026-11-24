// L’enclos est fixe, comme Path : ce n’est pas un Vehicle. Il possède une grille de places,
// cibles de l’arrive des animaux rentrés. À l’étape 3, sa clôture sera faite d’Obstacle
// (sous-classes de Vehicle) avec la porte comme seule entrée ; d’ici là les murs sont dessinés
// mais pas solides : un animal compte comme rentré dès qu’il est dans le rectangle.
class Enclosure {
  constructor({ x, y, w, h, gateWidth, spacing }) {
    Object.assign(this, { x, y, w, h, gateWidth, spacing });
    // La porte est au milieu du côté gauche, face au pré.
    this.gateTop = y + (h - gateWidth) / 2;
    this.gateBottom = this.gateTop + gateWidth;
    // Grille de places à distance de la clôture ; chacune garde l’animal qui l’occupe.
    this.places = [];
    const margin = 16;
    for (let px = x + w - margin; px >= x + margin; px -= spacing) {
      for (let py = y + margin; py <= y + h - margin; py += spacing) {
        this.places.push({ pos: createVector(px, py), animal: null });
      }
    }
  }

  // Vrai si la position est à l’intérieur du rectangle de l’enclos.
  contains(pos) {
    return pos.x > this.x && pos.x < this.x + this.w && pos.y > this.y && pos.y < this.y + this.h;
  }

  // On remplit depuis le fond (colonne la plus à droite) pour laisser la porte dégagée ;
  // dans cette colonne, on prend la place libre la plus proche de l’animal en hauteur.
  assignPlace(animal) {
    const free = this.places.filter(p => !p.animal);
    if (free.length === 0) return null;
    const deepest = Math.max(...free.map(p => p.pos.x));
    let chosen = null;
    for (const p of free) {
      if (p.pos.x !== deepest) continue;
      if (!chosen || Math.abs(p.pos.y - animal.pos.y) < Math.abs(chosen.pos.y - animal.pos.y)) chosen = p;
    }
    chosen.animal = animal;
    return chosen.pos;
  }

  // Libère toutes les places (nouvelle manche).
  reset() {
    for (const p of this.places) p.animal = null;
  }

  // Combien d’animaux occupent une place.
  pennedCount() {
    return this.places.filter(p => p.animal).length;
  }

  // Clôture en bois avec une ouverture à gauche ; en vision IA, les places libres et occupées.
  show() {
    push();
    noStroke();
    fill(190, 168, 112, 60);
    rect(this.x, this.y, this.w, this.h, 6);
    stroke('#8a6a3d');
    strokeWeight(5);
    strokeCap(ROUND);
    const { x, y, w, h } = this;
    line(x, y, x + w, y);
    line(x + w, y, x + w, y + h);
    line(x + w, y + h, x, y + h);
    line(x, y, x, this.gateTop); // Côté gauche, au-dessus de la porte.
    line(x, this.gateBottom, x, y + h); // Côté gauche, au-dessous de la porte.
    noStroke();
    fill('#61764f');
    textSize(12);
    textAlign(CENTER);
    text('ENCLOS', x + w / 2, y - 10);
    if (Vehicle.debug) {
      for (const p of this.places) {
        fill(p.animal ? 'rgba(57,126,72,0.7)' : 'rgba(37,59,49,0.25)');
        circle(p.pos.x, p.pos.y, 4);
      }
    }
    pop();
  }
}
