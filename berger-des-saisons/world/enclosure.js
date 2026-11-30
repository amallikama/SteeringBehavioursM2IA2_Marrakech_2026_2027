// L’enclos est fixe, comme Path : ce n’est pas un Vehicle. Il possède une grille de places,
// cibles de l’arrive des animaux rentrés, et une clôture faite de piquets Post (Obstacle, sous-classes
// de Vehicle) que tous les animaux évitent avec avoidCorrige. La porte, au milieu du côté gauche
// (gateSide 'west') ou droit ('east', vallée de l’objectif B), est la seule ouverture : un animal ne
// peut entrer dans le rectangle que par là.
class Enclosure {
  constructor({ x, y, w, h, gateWidth, spacing, postRadius, postSpacing, postColor, closeBehind, gateSide = 'west' }) {
    Object.assign(this, { x, y, w, h, gateWidth, spacing });
    // Côté de la porte : gateX (abscisse de ce côté), out (sens vers le pré : -1 à l’ouest, +1 à l’est),
    // backX (côté du fond, opposé à la porte).
    this.out = gateSide === 'east' ? 1 : -1;
    this.gateX = this.out > 0 ? x + w : x;
    this.backX = this.out > 0 ? x : x + w;
    // La porte est au milieu de son côté, face au pré.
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
    // Piquets de la clôture : haut, droite, bas, puis le côté gauche en deux morceaux autour de
    // la porte. Les deux piquets qui bordent la porte sont à gateTop et gateBottom.
    // Chaque piquet est relié au suivant du même côté (planches dessinées par Post), jamais
    // à travers la porte.
    this.posts = [];
    const byKey = new Map(); // Un coin partagé par deux côtés ne reçoit qu’un piquet.
    const addSegment = (x1, y1, x2, y2) => {
      const length = Math.hypot(x2 - x1, y2 - y1);
      const n = Math.max(1, Math.ceil(length / postSpacing));
      let previous = null;
      for (let i = 0; i <= n; i++) {
        const px = x1 + ((x2 - x1) * i) / n;
        const py = y1 + ((y2 - y1) * i) / n;
        const key = `${Math.round(px)},${Math.round(py)}`;
        let post = byKey.get(key);
        if (!post) {
          post = new Post(px, py, postRadius, postColor);
          byKey.set(key, post);
          this.posts.push(post);
        }
        if (previous) previous.next = post;
        previous = post;
      }
    };
    const gx = this.gateX, bx = this.backX;
    addSegment(gx, y, bx, y);
    addSegment(bx, y, bx, y + h);
    addSegment(bx, y + h, gx, y + h);
    addSegment(gx, this.gateTop, gx, y); // Sens inversé : le coin haut du côté de la porte garde sa planche vers le haut.
    addSegment(gx, this.gateBottom, gx, y + h);
    // Clôture prolongée jusqu’aux bords du pré (closeBehind) : posée depuis le bord, pour que le coin
    // de l’enclos garde sa planche vers le fond.
    this.closeBehind = closeBehind;
    if (closeBehind) {
      addSegment(gx, 0, gx, y);
      addSegment(gx, CONFIG.world.height, gx, y + h);
    }
  }

  // Point à `d` px devant le milieu de la porte, côté pré (négatif : dans l’enclos).
  gateFront(d) {
    return createVector(this.gateX + this.out * d, (this.gateTop + this.gateBottom) / 2);
  }

  // Vrai si la position est du côté du pré par rapport à la ligne de la porte (au-delà de `margin` px).
  inFront(pos, margin = 0) { return (pos.x - this.gateX) * this.out > margin; }

  // Vrai si la position est à l’intérieur du rectangle de l’enclos.
  contains(pos) {
    return pos.x > this.x && pos.x < this.x + this.w && pos.y > this.y && pos.y < this.y + this.h;
  }

  // Vrai si la position est dans l’ouverture de la porte (bande verticale autour du côté gauche).
  inGate(pos, depth = 30) {
    return Math.abs(pos.x - this.gateX) < depth && pos.y > this.gateTop && pos.y < this.gateBottom;
  }

  // Centre du cercle d’entrée, entryOffset px devant le milieu de la porte.
  entryCenter() {
    return this.gateFront(CONFIG.enclosure.entryOffset);
  }

  // Vrai si la position est dans le cercle d’entrée (élargi de `margin` px).
  inEntry(pos, margin = 0) {
    const c = this.entryCenter(), r = CONFIG.enclosure.entryRadius + margin;
    return (pos.x - c.x) ** 2 + (pos.y - c.y) ** 2 < r * r;
  }

  // Cible de l’arrive des animaux du cercle : le fond de l’enclos, face à la porte.
  backPoint() {
    return createVector(this.backX + this.out * CONFIG.enclosure.backOffset, (this.gateTop + this.gateBottom) / 2);
  }

  // Vrai si un disque (centre, rayon) passe à moins de `margin` px de l’enclos : sert à refuser
  // un obstacle du joueur qui boucherait la clôture ou la porte.
  overlapsCircle(center, radius, margin) {
    const left = this.x - margin;
    const top = this.y - margin;
    const right = this.x + this.w + margin;
    const bottom = this.y + this.h + margin;
    const nx = Math.max(left, Math.min(center.x, right));
    const ny = Math.max(top, Math.min(center.y, bottom));
    return (center.x - nx) ** 2 + (center.y - ny) ** 2 < radius * radius;
  }

  // Contrainte physique de collision, appliquée APRÈS le déplacement et en dernier recours, comme
  // edges() du cours : avoidCorrige ne regarde que devant l’animal, et les poussées latérales du
  // troupeau le collent aux piquets jusqu’à les traverser (97 traversées sur 4 manches mesurées
  // sans contrainte, 0 avec). Un animal libre qui chevauche un piquet est replacé à sa surface.
  // `posts` : piquets de l’enclos par défaut ; le sketch passe tous les obstacles solides (piquets,
  // garde-corps du pont, roseaux des rives).
  resolvePostCollisions(animals, posts = this.posts) {
    for (const animal of animals) {
      if (animal.penned) continue;
      for (const post of posts) {
        const d = animal.pos.dist(post.pos);
        const min = post.r + animal.r_pourDessin;
        if (d > 0 && d < min) {
          const out = p5.Vector.sub(animal.pos, post.pos).setMag(min);
          animal.pos.set(post.pos.x + out.x, post.pos.y + out.y); // MODIF : contrainte de collision sur les piquets (écart à la règle « mouvement par forces seulement », comme edges()).
        }
      }
    }
  }

  // Les loups n’entrent jamais, et le bélier seulement poussé par le chien : un animal dans le rectangle
  // (marge comprise) est ramené au bord le plus proche, dehors. Même nature que la contrainte des
  // piquets (position, en dernier recours).
  keepOut(vehicle, margin = 10) {
    const left = this.x - margin, right = this.x + this.w + margin, top = this.y - margin, bottom = this.y + this.h + margin;
    const p = vehicle.pos;
    if (p.x <= left || p.x >= right || p.y <= top || p.y >= bottom) return;
    const d = [p.x - left, right - p.x, p.y - top, bottom - p.y];
    const k = d.indexOf(Math.min(...d));
    if (k === 0) p.x = left; else if (k === 1) p.x = right; else if (k === 2) p.y = top; else p.y = bottom; // MODIF : contrainte de position, les loups restent hors de l’enclos (écart à « mouvement par forces seulement », comme edges()).
  }

  // Le troupeau et le chien restent dans le pré (partie praticable de la vallée, CONFIG.valley.field) :
  // boundaries n’est qu’une force, et un animal poussé
  // au-delà d’un bord pouvait contourner les buissons des coins par l’extérieur (mesuré, dès l’étape 7).
  // Même nature que keepOut (position, en dernier recours) ; les loups, qui entrent et sortent par les
  // bords, n’y sont pas soumis.
  keepInField(vehicle) {
    const r = vehicle.r_pourDessin;
    const f = season?.valley?.field || CONFIG.valley.field;
    vehicle.pos.set(constrain(vehicle.pos.x, f.x0 + r, f.x1 - r), constrain(vehicle.pos.y, f.y0 + r, f.y1 - r)); // MODIF : contrainte de position, le troupeau et le chien restent dans le pré (écart à « mouvement par forces seulement », comme edges()).
  }

  // On remplit depuis le fond (colonne la plus éloignée de la porte) pour laisser la porte dégagée ;
  // dans cette colonne, on prend la place libre la plus proche de l’animal en hauteur.
  assignPlace(animal) {
    const free = this.places.filter(p => !p.animal);
    if (free.length === 0) return null;
    const xs = free.map(p => p.pos.x), deepest = this.out > 0 ? Math.min(...xs) : Math.max(...xs);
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

  // Sol de l’enclos et nom ; les piquets sont dessinés avec les autres obstacles (show du
  // professeur). En vision IA, les places libres et occupées.
  show() {
    push();
    noStroke();
    fill(190, 168, 112, 60);
    rect(this.x, this.y, this.w, this.h, 6);
    fill('#61764f');
    textSize(12);
    textAlign(CENTER);
    text(season.settings.enclosureLabel || 'ENCLOS', this.x + this.w / 2, this.y + this.h + 24); // « BERGERIE » en hiver.
    if (Vehicle.debug && CONFIG.debugLayers.enclosure) { // Calque « enclos et places ».
      if (season.gateOpen()) { // Cercle d’entrée, seulement porte ouverte.
        const c = this.entryCenter(), back = this.backPoint();
        noFill();
        stroke(57, 126, 72, 170);
        strokeWeight(1.5);
        drawingContext.setLineDash([6, 5]);
        circle(c.x, c.y, CONFIG.enclosure.entryRadius * 2);
        drawingContext.setLineDash([]);
        line(c.x, c.y, back.x, back.y);
        noStroke();
        fill(57, 126, 72, 200);
        text('entrée', c.x, c.y - CONFIG.enclosure.entryRadius - 6);
      }
      for (const p of this.places) {
        fill(p.animal ? 'rgba(57,126,72,0.7)' : 'rgba(37,59,49,0.25)');
        circle(p.pos.x, p.pos.y, 4);
      }
    }
    pop();
  }
}
