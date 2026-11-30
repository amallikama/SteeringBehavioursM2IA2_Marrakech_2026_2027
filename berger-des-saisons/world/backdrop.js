// Fond de l’accueil, du bilan et des transitions : la vallée du berger dessinée en p5.js (montagnes
// enneigées, forêt de sapins, rivière et pont de pierre, village à toits de chaume et église,
// pâturage et troupeau), aux couleurs de la saison. Aucune image n’est chargée ici ; les photos de
// assets/reference/ (CREDITS.md) remplaceront ce fond à l’accueil, aux transitions et au bilan (objectif B).
// Ce n’est pas un Vehicle : un simple dessin, calculé une fois par saison puis gardé en mémoire.
// Ses tirages viennent d’un générateur local à graine : ils ne consomment jamais le hasard de p5
// (random, noise), dont dépendent les parties.
class Backdrop {
  constructor() {
    this.cache = new Map(); // Un dessin par saison.
    this.key = 'spring';
    this.fadeLeft = 0; // Secondes restantes du fondu vers le pré.
  }

  // Générateur pseudo-aléatoire local (mulberry32), même graine à chaque dessin.
  static rng(seed) {
    let m = seed >>> 0;
    return () => {
      m = (m + 0x6d2b79f5) >>> 0;
      let t = Math.imul(m ^ (m >>> 15), 1 | m);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Dessin de la saison (calculé à la première demande).
  image(key = this.key) {
    if (!this.cache.has(key)) this.cache.set(key, this.render(key));
    return this.cache.get(key);
  }

  // Fondu d’entrée dans une saison : la vallée s’efface et laisse voir le pré.
  startFade(key) {
    this.key = key;
    this.fadeLeft = CONFIG.backdrop.fadeSeconds;
  }

  // Accueil ou bilan : la vallée couvre le pré, avec la fumée des cheminées.
  show(key = this.key) {
    image(this.image(key), 0, 0, width, height);
    this.showSmoke();
  }

  // Fondu en cours : la vallée par-dessus le pré, de plus en plus transparente.
  showFade(dt) {
    if (this.fadeLeft <= 0) return;
    this.fadeLeft = Math.max(0, this.fadeLeft - dt);
    push();
    tint(255, 255 * this.fadeLeft / CONFIG.backdrop.fadeSeconds);
    image(this.image(), 0, 0, width, height);
    pop();
  }

  // Fumée animée au-dessus des cheminées (cercles qui montent et pâlissent).
  showSmoke() {
    const t = millis() / 1000;
    const sx = width / CONFIG.backdrop.width, sy = height / CONFIG.backdrop.height;
    push();
    noStroke();
    for (const [x, y] of CONFIG.backdrop.chimneys) {
      for (let i = 0; i < 6; i++) {
        const k = (t * 0.35 + i / 6) % 1; // Âge de la bouffée, de 0 à 1.
        fill(235, 232, 225, 150 * (1 - k));
        circle((x + 14 * k + 4 * Math.sin(t + i)) * sx, (y - 60 * k) * sy, (5 + 12 * k) * sx);
      }
    }
    pop();
  }

  // Dessin complet de la vallée dans un calque à la taille de référence de CONFIG.backdrop.
  render(key) {
    // Palette : celle du printemps, complétée ou remplacée par celle de la saison.
    const c = CONFIG.backdrop, p = { ...c.palettes.spring, ...(c.palettes[key] || {}) };
    const g = createGraphics(c.width, c.height);
    g.pixelDensity(1);
    const rand = Backdrop.rng(c.seed);
    const W = c.width, H = c.height;
    // Ciel : dégradé vertical.
    for (let y = 0; y < 320; y += 2) {
      g.stroke(lerpColor(color(p.sky[0]), color(p.sky[1]), y / 320));
      g.line(0, y, W, y);
    }
    // Montagnes : deux chaînes, la plus lointaine plus pâle ; neige au-dessus de la ligne de neige.
    this.range(g, 300, 230, 0.006, p.farRock, p.snow, 175, 11);
    this.range(g, 345, 150, 0.009, p.nearRock, p.snow, 232, 29);
    // Pâturages : collines qui descendent jusqu’au bas de l’écran.
    g.noStroke();
    const hills = [[330, p.hills[0], 0.004, 18], [380, p.hills[1], 0.005, 22], [450, p.grass, 0.003, 14]];
    for (const [base, col, f, amp] of hills) {
      g.fill(col);
      g.beginShape();
      g.vertex(0, H);
      for (let x = 0; x <= W; x += 10) g.vertex(x, base - amp * Math.sin(x * f * 6.28) - amp * 0.5 * Math.sin(x * f * 15));
      g.vertex(W, H);
      g.endShape(CLOSE);
    }
    // Rayures d’herbe.
    g.stroke(p.stripes);
    g.strokeWeight(2);
    for (let y = 470; y < H; y += 16) for (let x = 0; x < W; x += 60) g.line(x + rand() * 20, y, x + 30 + rand() * 20, y + 2);
    // Forêt de sapins au pied des montagnes (entrée des loups).
    const firs = [];
    for (let i = 0; i < 140; i++) firs.push([rand() * W * 0.62, 318 + rand() * 56, 12 + rand() * 12]);
    firs.sort((a, b) => a[1] - b[1]); // Du fond vers l’avant.
    for (const [x, y, s] of firs) this.fir(g, x, y, s, p);
    this.river(g, p);
    this.path(g, p);
    this.bridge(g, p);
    this.village(g, p, rand);
    // Arbres de saison dans le pré (cerisiers, arbres verts, orange, nus).
    for (const [x, y, r] of c.trees) this.tree(g, x, y, r, p, rand);
    this.pasture(g, p, rand);
    return g;
  }

  // Chaîne de montagnes : crête en somme de sinus, neige au-dessus de snowLine (épaisseur variable).
  range(g, base, height, f, rock, snow, snowLine, phase) {
    const W = CONFIG.backdrop.width;
    const ridge = x => base - height * (0.55 + 0.3 * Math.sin(x * f + phase) + 0.15 * Math.sin(x * f * 2.7 + phase * 2) + 0.1 * Math.abs(Math.sin(x * f * 5.3)));
    g.noStroke();
    g.fill(rock);
    g.beginShape();
    g.vertex(0, base + 40);
    for (let x = 0; x <= W; x += 6) g.vertex(x, ridge(x));
    g.vertex(W, base + 40);
    g.endShape(CLOSE);
    g.fill(snow);
    g.beginShape();
    for (let x = 0; x <= W; x += 6) g.vertex(x, ridge(x));
    for (let x = W; x >= 0; x -= 6) g.vertex(x, Math.max(ridge(x), Math.min(ridge(x) + 34 + 10 * Math.sin(x * 0.05), snowLine)));
    g.endShape(CLOSE);
  }

  // Sapin vu de trois quarts : trois étages de triangles, neige en hiver.
  fir(g, x, y, s, p) {
    g.noStroke();
    g.fill(p.trunk);
    g.rect(x - s * 0.08, y, s * 0.16, s * 0.35);
    for (let k = 0; k < 3; k++) {
      const w = s * (0.75 - k * 0.17), top = y - s * (0.35 + k * 0.45);
      g.fill(p.fir);
      g.triangle(x - w, top + s * 0.55, x + w, top + s * 0.55, x, top - s * 0.25);
      if (p.firSnow) { g.fill(p.firSnow); g.triangle(x - w * 0.45, top + s * 0.1, x + w * 0.45, top + s * 0.1, x, top - s * 0.25); }
    }
  }

  // Rivière sinueuse, plus large vers le bas ; rapides (traits blancs) ou glace fissurée en hiver.
  river(g, p) {
    const pts = CONFIG.backdrop.river, left = [], right = [];
    const n = 80;
    for (let i = 0; i <= n; i++) {
      const t = i / n, seg = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1)));
      const u = t * (pts.length - 1) - seg, a = pts[seg], b = pts[seg + 1];
      const x = a[0] + (b[0] - a[0]) * u + 22 * Math.sin(t * 9), y = a[1] + (b[1] - a[1]) * u;
      const w = 6 + 34 * t;
      left.push([x - w, y]);
      right.push([x + w, y]);
    }
    g.noStroke();
    g.fill(p.bank);
    g.beginShape();
    for (const [x, y] of left) g.vertex(x - 5, y);
    for (const [x, y] of right.reverse()) g.vertex(x + 5, y);
    g.endShape(CLOSE);
    right.reverse();
    g.fill(p.water);
    g.beginShape();
    for (const [x, y] of left) g.vertex(x, y);
    for (let i = right.length - 1; i >= 0; i--) g.vertex(...right[i]);
    g.endShape(CLOSE);
    g.stroke(p.waterLines);
    g.strokeWeight(1.5);
    for (let i = 4; i < left.length; i += 5) {
      const [lx, y] = left[i], rx = right[i][0], m = (lx + rx) / 2, w = (rx - lx) / 2;
      if (p.frozen) { g.line(m - w * 0.6, y, m - w * 0.1, y + 6); g.line(m - w * 0.1, y + 6, m + w * 0.5, y + 2); }
      else if (i > 25 && i < 45) { g.line(m - w * 0.7, y, m - w * 0.3, y - 3); g.line(m + w * 0.1, y + 3, m + w * 0.6, y); } // Rapides.
      else g.line(m - w * 0.4, y, m + w * 0.2, y);
    }
  }

  // Chemin de terre du pâturage au village, par le pont.
  path(g, p) {
    g.noFill();
    g.stroke(p.path);
    g.strokeWeight(12);
    g.strokeCap(ROUND);
    const [a, b, c, d] = CONFIG.backdrop.pathCurve;
    g.bezier(...a, ...b, ...c, ...d);
    g.strokeCap(ROUND);
  }

  // Pont de pierre voûté : tablier, parapets et arche sombre au-dessus de l’eau.
  bridge(g, p) {
    const [x, y, w] = CONFIG.backdrop.bridge;
    g.noStroke();
    g.fill(p.stoneDark);
    g.arc(x, y + 14, w * 0.7, 30, PI, TWO_PI);
    g.fill(p.stone);
    g.rect(x - w / 2, y - 8, w, 14, 4);
    g.fill(p.stoneDark);
    g.rect(x - w / 2, y - 12, w, 4, 2);
    g.rect(x - w / 2, y + 6, w, 4, 2);
    g.fill(20, 30, 40, 90);
    g.arc(x, y + 22, w * 0.5, 22, PI, TWO_PI);
  }

  // Village : maisons de pierre à toit de chaume (neige en hiver), cheminées, église à clocher.
  village(g, p, rand) {
    const c = CONFIG.backdrop;
    for (const [x, y, w] of c.houses) {
      const h = w * 0.55;
      g.noStroke();
      g.fill(0, 0, 0, 40);
      g.ellipse(x + 4, y + h + 2, w * 1.1, 10);
      g.fill(p.stone);
      g.rect(x - w / 2, y, w, h, 2);
      g.stroke(p.stoneDark);
      g.strokeWeight(1);
      for (let k = 0; k < 5; k++) g.point(x - w / 2 + 4 + rand() * (w - 8), y + 4 + rand() * (h - 8));
      g.noStroke();
      g.fill(p.window);
      g.rect(x - w * 0.25, y + h * 0.35, w * 0.14, h * 0.3);
      g.rect(x + w * 0.12, y + h * 0.35, w * 0.14, h * 0.3);
      g.fill(p.roof);
      g.quad(x - w / 2 - 6, y + 2, x + w / 2 + 6, y + 2, x + w * 0.3, y - h * 0.7, x - w * 0.3, y - h * 0.7);
      g.stroke(p.roofLines);
      g.strokeWeight(1);
      for (let k = 1; k < 4; k++) g.line(x - w / 2 - 6 + k * 3, y + 2 - k * h * 0.17, x + w / 2 + 6 - k * 3, y + 2 - k * h * 0.17);
      g.noStroke();
    }
    for (const [x, y] of c.chimneys) { g.fill(p.stoneDark); g.rect(x - 4, y, 8, 12); }
    // Église : nef, clocher et flèche.
    const [ex, ey] = c.church;
    g.fill(p.stone);
    g.rect(ex - 34, ey, 68, 38, 2);
    g.rect(ex + 18, ey - 40, 24, 78, 2);
    g.fill(p.churchRoof);
    g.quad(ex - 38, ey + 2, ex + 20, ey + 2, ex + 12, ey - 18, ex - 30, ey - 18);
    g.fill(p.spire);
    g.triangle(ex + 16, ey - 40, ex + 44, ey - 40, ex + 30, ey - 82);
    g.fill(p.window);
    g.arc(ex + 30, ey - 20, 10, 16, PI, TWO_PI);
    g.rect(ex + 25, ey - 20, 10, 8);
    g.stroke(p.stoneDark);
    g.strokeWeight(2);
    g.line(ex + 30, ey - 82, ex + 30, ey - 94);
    g.line(ex + 25, ey - 89, ex + 35, ey - 89);
    g.noStroke();
  }

  // Arbre de saison : feuillage rond (cerisier en fleurs, vert, orange) ou branches nues enneigées.
  tree(g, x, y, r, p, rand) {
    g.noStroke();
    g.fill(0, 0, 0, 35);
    g.ellipse(x + 6, y + r * 0.9, r * 1.8, r * 0.5);
    g.fill(p.trunk);
    g.rect(x - r * 0.12, y, r * 0.24, r * 0.9);
    if (p.bareTrees) {
      g.stroke(p.trunk);
      g.strokeWeight(2);
      for (let k = 0; k < 5; k++) { const a = -PI / 2 + (k - 2) * 0.45; g.line(x, y + 4, x + Math.cos(a) * r, y + 4 + Math.sin(a) * r); }
      g.stroke(p.firSnow);
      g.strokeWeight(3);
      for (let k = 0; k < 5; k++) { const a = -PI / 2 + (k - 2) * 0.45; g.point(x + Math.cos(a) * r, y + 4 + Math.sin(a) * r - 2); }
      g.noStroke();
      return;
    }
    g.fill(p.foliage[0]);
    g.circle(x, y - r * 0.2, r * 1.6);
    g.fill(p.foliage[1]);
    g.circle(x - r * 0.25, y - r * 0.45, r * 0.9);
    if (p.blossoms) for (let k = 0; k < 14; k++) {
      g.fill(p.blossoms[k % p.blossoms.length]);
      g.circle(x + (rand() - 0.5) * r * 1.4, y - r * 0.2 + (rand() - 0.5) * r * 1.3, 4);
    }
  }

  // Pâturage : muret de pierre, clôture de bois et petit troupeau.
  pasture(g, p, rand) {
    const c = CONFIG.backdrop;
    g.noStroke();
    for (let x = c.wall[0]; x < c.wall[1]; x += 13) { g.fill(p.stone); g.ellipse(x, c.wall[2] + Math.sin(x * 0.07) * 2, 14, 9); }
    g.stroke(p.trunk);
    g.strokeWeight(3);
    const [fx1, fx2, fy] = c.fence;
    for (let x = fx1; x <= fx2; x += 26) g.line(x, fy, x, fy - 14);
    g.strokeWeight(2);
    g.line(fx1, fy - 10, fx2, fy - 10);
    g.line(fx1, fy - 4, fx2, fy - 4);
    g.noStroke();
    const [sx, sy, n] = c.flock;
    for (let i = 0; i < n; i++) {
      const x = sx + (rand() - 0.5) * 220, y = sy + (rand() - 0.5) * 70;
      g.fill(0, 0, 0, 30);
      g.ellipse(x + 2, y + 5, 18, 6);
      g.fill('#fbf8ee');
      g.ellipse(x, y, 18, 12);
      g.fill('#3b342d');
      g.ellipse(x + 9, y - 1, 6, 6);
    }
    // Le chien et le bélier.
    g.fill('#5a3d2b');
    g.ellipse(sx - 140, sy + 20, 16, 9);
    g.fill('#d9ccb1');
    g.ellipse(sx + 20, sy - 6, 22, 15);
  }
}
