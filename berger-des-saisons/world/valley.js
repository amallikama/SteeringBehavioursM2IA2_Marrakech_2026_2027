// La vallée (objectif B) : la même géographie pour les quatre saisons, d’après les images de
// assets/reference/vallee/ (montagnes et forêt en haut, enclos en haut à gauche, village au centre,
// rivière de l’est, bras ouest de la rivière en bas avec son pont de pierre et son gué, chemin de terre
// du bas à gauche jusqu’à l’enclos). Ce n’est pas un Vehicle : elle crée les obstacles fixes (berges,
// garde-corps, maisons, rochers), qui en sont, dit le terrain sous une position et peint le décor
// immobile de la saison dans le tampon du pré. Elle n’agit sur aucune force.
class Valley {
  // look : clé de la saison (spring, summer, autumn, winter) pour les couleurs.
  constructor(look) {
    const v = CONFIG.valley, rv = v.river, b = v.bridge, f = v.ford;
    this.look = look;
    // Berges du bras ouest : une rangée de cercles solides sur chaque rive, sauf au pont et au gué ;
    // de part et d’autre du gué, une rangée en travers de la rivière ferme le bassin du gué (le courant
    // n’emporte pas un animal le long du bras, hors d’atteinte du chien).
    this.banks = [];
    const s = v.bankSpacing, r = v.bankRadius;
    for (const y of [rv.y, rv.y + rv.h]) {
      for (let x = s / 2; x < v.field.x1; x += s) {
        const atBridge = Math.abs(x - b.x) < b.halfWidth + r * 0.5;
        const atFord = x > f.x1 && x < f.x2;
        if (!atBridge && !atFord) this.banks.push(new BankStone(x, y, r));
      }
    }
    for (const x of [f.x1, f.x2]) {
      for (let y = rv.y + s; y < rv.y + rv.h; y += s) this.banks.push(new BankStone(x, y, r));
    }
    // Murets en biais : rangées de cercles solides (mêmes colliders que les berges), peints dans le décor.
    for (const [x1, y1, x2, y2] of v.walls) {
      const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / v.wallSpacing);
      for (let i = 0; i <= n; i++) this.banks.push(new BankStone(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, v.wallRadius));
    }
    // Garde-corps du pont : piquets Post de chaque côté du tablier, d’une rive à l’autre.
    this.rails = [];
    for (const side of [-1, 1]) {
      let previous = null;
      for (let y = rv.y - 6; y <= rv.y + rv.h + 6.1; y += b.railSpacing) {
        const post = new Post(b.x + side * b.halfWidth, y, b.railRadius, '#8f887c');
        if (previous) previous.next = post;
        previous = post;
        this.rails.push(post);
      }
    }
    // Village, église et rochers des coins.
    this.buildings = v.houses.map(([x, y, rr]) => new Building(x, y, rr, look));
    const [cx, cy, cr] = v.church;
    this.buildings.push(new Building(cx, cy, cr, look, true));
    this.rocks = v.rocks.map(([x, y, rr]) => new Rock(x, y, rr, look));
  }

  // Partie praticable du pré [x, y, largeur, hauteur], pour boundaries (même convention que le cours).
  static fieldRect() {
    const f = season?.valley?.field || CONFIG.valley.field;
    return [f.x0, f.y0, f.x1 - f.x0, f.y1 - f.y0];
  }

  // Couleurs d’une saison : celles du printemps, complétées ou remplacées par celles de la saison.
  static palette(look) {
    const p = CONFIG.valley.palettes;
    return { ...p.spring, ...(p[look] || {}) };
  }

  // Obstacles fixes de la vallée (évités par avoidCorrige, solides pour la contrainte de collision).
  obstacles() { return [...this.banks, ...this.rails, ...this.buildings, ...this.rocks]; }

  // Terrain : « bridge » sur le tablier, « water » dans le bras ouest, null ailleurs.
  terrainAt(pos) {
    const v = CONFIG.valley, rv = v.river, b = v.bridge;
    if (Math.abs(pos.x - b.x) < b.halfWidth && pos.y > rv.y - 12 && pos.y < rv.y + rv.h + 12) return 'bridge';
    if (pos.y > rv.y && pos.y < rv.y + rv.h && pos.x < v.field.x1) return 'water';
    return null;
  }

  // Une fleur (ou un groupe de départ) peut-elle être ici ? Pas dans la rivière ni sur ses berges,
  // pas dans le village ni sur le chemin.
  allowsSpot(x, y) {
    const v = CONFIG.valley, rv = v.river;
    if (y > rv.y - 40 && y < rv.y + rv.h + 40) return false;
    if (v.houses.some(([hx, hy, hr]) => (hx - x) ** 2 + (hy - y) ** 2 < (hr + 40) ** 2)) return false;
    return Valley.distanceToPath(x, y) > v.pathWidth;
  }

  // Distance d’un point au chemin de terre (polyligne de CONFIG.valley.path).
  static distanceToPath(x, y) {
    const pts = CONFIG.valley.path;
    let best = Infinity;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const dx = bx - ax, dy = by - ay, t = constrain(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
      best = Math.min(best, Math.hypot(ax + t * dx - x, ay + t * dy - y));
    }
    return best;
  }

  // Générateur à graine (mulberry32) du décor : la vallée est la même à chaque partie, et le décor ne
  // consomme aucun tirage de random() (placements et simulation inchangés).
  static rng(seed) {
    let m = seed >>> 0;
    return () => {
      m = (m + 0x6d2b79f5) >>> 0;
      let t = Math.imul(m ^ (m >>> 15), 1 | m);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Décor immobile de la saison, peint une fois dans le tampon du pré (vue du dessus).
  draw(g) {
    const v = CONFIG.valley, p = Valley.palette(this.look), R = Valley.rng(11);
    const rnd = (a, b) => a + (b - a) * R();
    const W = g.width, H = g.height, rv = v.river;
    g.push();
    g.noStroke();
    // Herbe et pâturages (grandes taches plus claires, rayures de fauche).
    g.background(p.grass);
    for (const [x, y, w, h] of v.pastures) {
      g.fill(p.pasture);
      // Prairies aux contours souples ; ce relief peint ne change pas la surface praticable.
      g.ellipse(x + w * 0.5, y + h * 0.5, w * 1.08, h * 1.04);
    }
    g.stroke(p.stripes);
    g.strokeWeight(3);
    for (const [x, y, w, h] of v.pastures) {
      for (let k = x - h; k < x + w; k += 38) {
        const x1 = Math.max(x + 20, k), y1 = y + 20 + (x1 - k), x2 = Math.min(x + w - 20, k + h), y2 = y + 20 + (x2 - k);
        if (x2 > x1 && y1 < y + h - 20) g.line(x1, y1, x2, Math.min(y2, y + h - 20));
      }
    }
    g.noStroke();
    for (let i = 0; i < 900; i++) {
      g.fill(R() < 0.5 ? p.grassDark : p.grassLight);
      g.circle(rnd(0, W), rnd(v.field.y0, H), rnd(2, 5));
    }
    if (p.arcPasture) this.drawArcPasture(g, p);
    // Montagnes (haut) : crêtes rocheuses vues d’en haut, neige sur les sommets.
    g.fill(p.mountainDark);
    g.rect(0, 0, W, v.mountains);
    for (let x = -40; x < W + 80; x += rnd(70, 120)) {
      const w = rnd(140, 240), h = rnd(120, 200), top = rnd(-30, 30);
      g.fill(p.mountain);
      g.triangle(x - w / 2, v.mountains + 10, x, top, x + w / 2, v.mountains + 10);
      g.fill(p.mountainDark);
      g.triangle(x, top, x + w / 2, v.mountains + 10, x + w * 0.1, v.mountains + 10);
      g.fill(p.snow);
      g.beginShape();
      g.vertex(x, top);
      g.vertex(x + w * 0.22, top + h * 0.47);
      g.vertex(x + w * 0.09, top + h * 0.32);
      g.vertex(x + w * 0.04, top + h * 0.51);
      g.vertex(x - w * 0.03, top + h * 0.27);
      g.vertex(x - w * 0.13, top + h * 0.41);
      g.vertex(x - w * 0.2, top + h * 0.4);
      g.endShape(CLOSE);
      // Arêtes enneigées descendant dans les creux, sans triangles répétés de taille identique.
      g.stroke(p.snow);
      g.strokeWeight(1.5);
      g.line(x - w * 0.03, top + h * 0.27, x - w * 0.12, v.mountains - 12);
      g.noStroke();
    }
    // Forêt de sapins au pied des montagnes, avec ses trouées (sentiers des loups).
    g.fill(p.forestFloor);
    g.rect(0, v.forestTop, W, v.field.y0 - v.forestTop + 8);
    const gap = x => v.forestGaps.some(c => Math.abs(x - c) < v.gapWidth / 2);
    for (const c of v.forestGaps) {
      g.fill(p.path);
      g.rect(c - 18, v.forestTop, 36, v.field.y0 - v.forestTop + 10, 10);
    }
    for (let y = v.forestTop + 4; y < v.field.y0 + 6; y += 26) {
      for (let x = rnd(-10, 10); x < v.eastRiver.x + 40; x += rnd(22, 32)) {
        if (gap(x)) continue;
        this.fir(g, p, x + rnd(-6, 6), y + rnd(-6, 6), rnd(14, 22));
      }
    }
    // Rivière de l’est (décor) : rapides, écume et rochers ; rive est en pâturage, clôture de bois.
    const ex = v.eastRiver.x, ew = v.eastRiver.w;
    g.fill(p.pasture);
    g.rect(ex + ew, v.forestTop + 60, W - ex - ew, H);
    g.fill(p.water);
    g.beginShape();
    for (let y = v.forestTop; y <= H; y += 40) g.vertex(ex + 4 * Math.sin(y * 0.02), y);
    for (let y = H; y >= v.forestTop; y -= 40) g.vertex(ex + ew + 5 * Math.sin(y * 0.017 + 1), y);
    g.endShape(CLOSE);
    this.waterLines(g, p, R, ex + 8, v.forestTop, ew - 16, H - v.forestTop, true);
    for (let y = v.forestTop + 30; y < H; y += rnd(60, 110)) {
      g.fill(p.rockDark);
      g.circle(ex + rnd(10, ew - 10), y, rnd(10, 18));
    }
    g.stroke(p.fence);
    g.strokeWeight(3);
    g.line(ex + ew + 16, v.forestTop + 80, ex + ew + 16, H);
    g.strokeWeight(2);
    g.line(ex + ew + 16 + 5, v.forestTop + 80, ex + ew + 16 + 5, H);
    g.noStroke();
    g.fill(p.fence);
    for (let y = v.forestTop + 80; y < H; y += 30) g.rect(ex + ew + 13, y, 10, 6, 1);
    // Bras ouest : eau, lignes de courant vers l’ouest, berges (muret au nord, roseaux au sud).
    g.fill(p.water);
    g.rect(0, rv.y, ex + 6, rv.h);
    this.waterLines(g, p, R, 0, rv.y + 8, ex, rv.h - 16, false);
    g.fill(p.ford);
    g.rect(v.ford.x1, rv.y - 4, v.ford.x2 - v.ford.x1, rv.h + 8, 8);
    for (let k = 0; k < 9; k++) {
      g.fill(p.rock);
      g.circle(rnd(v.ford.x1 + 14, v.ford.x2 - 14), rnd(rv.y + 10, rv.y + rv.h - 10), rnd(10, 16));
    }
    for (let x = 0; x < ex; x += 16) {
      if (Math.abs(x - v.bridge.x) < v.bridge.halfWidth + 10 || (x > v.ford.x1 - 8 && x < v.ford.x2 + 8)) continue;
      g.fill(p.bankWall);
      g.rect(x, rv.y - 9, 15, 11, 3);
      g.fill(p.bankWallDark);
      g.rect(x + 2, rv.y - 3, 12, 4, 2);
      g.fill(p.reeds);
      for (let k = 0; k < 2; k++) g.ellipse(x + rnd(2, 14), rv.y + rv.h + rnd(-2, 6), rnd(5, 8), rnd(10, 16));
    }
    // Murets en biais de l’enclos : pierres sèches.
    for (const [x1, y1, x2, y2] of v.walls) {
      const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 8);
      for (let i = 0; i <= n; i++) {
        const x = x1 + ((x2 - x1) * i) / n, y = y1 + ((y2 - y1) * i) / n;
        g.fill(p.bankWallDark);
        g.circle(x + 1, y + 2, v.wallRadius * 1.9);
        g.fill(p.bankWall);
        g.circle(x + rnd(-2, 2), y + rnd(-2, 2), v.wallRadius * rnd(1.4, 1.8));
      }
    }
    // Chemin de terre (jusqu’à la porte de l’enclos), plus clair au milieu.
    g.noFill();
    g.strokeJoin(ROUND);
    g.strokeCap(ROUND);
    for (const [col, wid] of [[p.pathEdge, v.pathWidth + 8], [p.path, v.pathWidth], [p.pathLight, v.pathWidth * 0.35]]) {
      g.stroke(col);
      g.strokeWeight(wid);
      g.beginShape();
      for (const [x, y] of v.path) g.vertex(x, y);
      g.endShape();
    }
    // Pont de pierre : tablier et voûte, d’une rive à l’autre.
    const b = v.bridge;
    g.noStroke();
    g.fill(p.bridgeShadow);
    g.rect(b.x - b.halfWidth - 10, rv.y - 16, b.halfWidth * 2 + 20, rv.h + 32, 10);
    g.fill(p.deck);
    g.rect(b.x - b.halfWidth, rv.y - 14, b.halfWidth * 2, rv.h + 28, 6);
    g.stroke(p.deckLines);
    g.strokeWeight(1);
    for (let y = rv.y - 10; y < rv.y + rv.h + 14; y += 9) g.line(b.x - b.halfWidth + 4, y, b.x + b.halfWidth - 4, y);
    g.noStroke();
    // Jardins du village : carrés de fleurs autour des maisons, murets bas.
    for (const [hx, hy, hr] of v.houses) {
      const ox = rnd(-1, 1) > 0 ? 1 : -1;
      g.fill(p.gardenGround);
      g.rect(hx + ox * hr * 0.6 - 28, hy + hr * 0.55, 56, 30, 4);
      for (let k = 0; k < 14; k++) {
        g.fill(p.garden[k % p.garden.length]);
        g.circle(hx + ox * hr * 0.6 + rnd(-24, 24), hy + hr * 0.55 + rnd(4, 26), rnd(4, 7));
      }
    }
    // Petites fleurs (ou feuilles, ou neige) sur les pâturages.
    for (let i = 0; i < 500; i++) {
      const x = rnd(0, ex), y = rnd(v.field.y0 + 10, H);
      if (!this.allowsSpot(x, y)) continue;
      g.fill(p.tufts[i % p.tufts.length]);
      g.circle(x, y, rnd(3, 6));
    }
    g.pop();
  }

  // Lignes de courant (ou fissures de la glace) dans un rectangle d’eau ; vertical : vers le bas.
  waterLines(g, p, R, x, y, w, h, vertical) {
    g.stroke(p.waterLines);
    g.strokeWeight(2);
    const n = Math.floor((w * h) / 2200);
    for (let i = 0; i < n; i++) {
      const px = x + R() * w, py = y + R() * h, l = 8 + R() * 14;
      if (vertical) g.line(px, py, px - 2, py + l); else g.line(px, py, px - l, py + 1);
    }
    g.noStroke();
  }

  // Sapin légèrement incliné : ombre, tronc et trois étages de branches. Décor pré-rendu.
  fir(g, p, x, y, r) {
    g.fill(24, 47, 32, 38);
    g.ellipse(x + r * 0.4, y + r * 0.35, r * 2, r * 0.8);
    g.fill(p.fence);
    g.rect(x - 2, y - r * 0.2, 4, r * 0.6);
    for (let tier = 0; tier < 3; tier++) {
      const width = r * (1 - tier * 0.22), base = y - tier * r * 0.43;
      g.fill(p.forest);
      g.triangle(x - width, base, x, base - r * 1.3, x + width, base);
      g.fill(p.forestLight);
      g.triangle(x - width, base, x, base - r * 1.3, x - width * 0.08, base - r * 0.1);
      if (p.firSnow) {
        g.fill(p.firSnow);
        g.triangle(x - width * 0.53, base - r * 0.55, x, base - r * 1.3, x + width * 0.53, base - r * 0.55);
      }
    }
  }

  // Hiver : le grand pâturage reste vert, clôturé en arc (décor ; la clôture n’est pas un obstacle).
  drawArcPasture(g, p) {
    const [cx, cy, rx, ry] = CONFIG.valley.arcPasture;
    g.fill(p.arcPasture);
    g.ellipse(cx, cy, rx * 2, ry * 2);
    g.noFill();
    g.stroke(p.fence);
    g.strokeWeight(3);
    g.arc(cx, cy, rx * 2, ry * 2, -HALF_PI * 0.2, PI * 0.95);
    g.noStroke();
    g.fill(p.fence);
    for (let a = -HALF_PI * 0.2; a < PI * 0.95; a += 0.06) g.circle(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 6);
  }
}
