// Été : la transhumance. Le troupeau part du pâturage de gauche, suit le sentier derrière le bélier
// (follow de 5-3), traverse la rivière par un pont étroit, en file indienne, puis entre dans l’enclos
// d’estive. L’eau ralentit et entraîne vers l’aval ; des abeilles butinent autour de deux ruches.
class Summer extends Season {
  constructor() {
    super(CONFIG.seasons.summer);
    const c = CONFIG.summer;
    // Sentier : Path du dossier 5-3. Les derniers points sont hors du pré : le segment de retour du
    // chemin fermé ne passe jamais dans la zone de jeu (follow reste identique au cours).
    this.path = new Path();
    this.path.radius = c.pathRadius;
    for (const [x, y] of c.path) this.path.addPoint(x, y);
    this.bees = [];
    // Garde-corps du pont : piquets Post de chaque côté du tablier, entre x1 et x2.
    const b = c.bridge;
    this.rails = [];
    for (const side of [-1, 1]) {
      let previous = null;
      for (let x = b.x1; x <= b.x2 + 0.1; x += b.railSpacing) {
        const post = new Post(x, b.y + side * b.halfWidth, b.railRadius, '#7a5a33');
        if (previous) previous.next = post;
        previous = post;
        this.rails.push(post);
      }
    }
    // Sortie du pont : cible du premier mouton de la file.
    this.bridgeExit = createVector(b.x2 + 60, b.y);
    // Roseaux le long des deux rives, sauf au pont (les garde-corps ferment ce passage) et au gué.
    const rv = c.river, rd = c.reeds;
    this.reeds = [];
    for (const x of [rv.x, rv.x + rv.w]) {
      for (let y = rd.spacing / 2; y < height; y += rd.spacing) {
        const atBridge = Math.abs(y - b.y) < b.halfWidth;
        const atFord = y > c.ford.y1 && y < c.ford.y2;
        if (!atBridge && !atFord) this.reeds.push(new Reed(x, y, rd.radius, rd.color));
      }
    }
    // Fin du sentier : le bélier s’y arrête et attend que le chien le fasse entrer.
    const [ex, ey] = c.path[c.pathEnd];
    this.pathEnd = createVector(ex, ey);
  }

  // Garde-corps du pont et roseaux : obstacles comme les autres (évitement et contrainte de collision).
  extraObstacles() { return [...super.extraObstacles(), ...this.rails, ...this.reeds]; }

  // Le troupeau part du pâturage de gauche, le chien derrière lui.
  spawnArea() { return CONFIG.summer.spawn; }
  dogStart() { return CONFIG.summer.dogStart; }

  // Terrain : « bridge » sur le tablier, « water » dans la rivière, null ailleurs.
  terrainAt(pos) {
    const b = CONFIG.summer.bridge, r = CONFIG.summer.river;
    if (pos.x >= b.x1 && pos.x <= b.x2 && Math.abs(pos.y - b.y) < b.halfWidth) return 'bridge';
    if (pos.x >= r.x && pos.x <= r.x + r.w) return 'water';
    return null;
  }

  // Pas de fleur dans l’eau ni sur le pont.
  allowsSpot(x, y) {
    const r = CONFIG.summer.river;
    return x < r.x - 40 || x > r.x + r.w + 40;
  }

  // Les abeilles font peur aux moutons.
  threats() { return this.bees; }

  // Le bélier suit le sentier au lieu d’errer ; à la fin du sentier, il attend (arrive) : commutation
  // follow → wait dans updateRam().
  setupRam(ram) {
    ram.behaviors.deactivate('wander');
    ram.behaviors.add('follow', () => ram.follow(this.path), CONFIG.summer.followWeight);
    ram.behaviors.add('wait', () => ram.arrive(this.pathEnd, 0), CONFIG.summer.waitWeight);
    ram.behaviors.deactivate('wait');
    ram.reachedPathEnd = false;
  }

  // Une fois arrivé à moins de waitRadius de la fin du sentier, le bélier cesse de le suivre et attend.
  updateRam(ram) {
    if (ram.penned || ram.reachedPathEnd || !ram.behaviors.getBehavior('follow')) return;
    if (ram.pos.dist(this.pathEnd) < CONFIG.summer.waitRadius) {
      ram.reachedPathEnd = true;
      ram.behaviors.deactivate('follow').activate('wait');
    }
  }

  setup() {
    super.setup();
    this.bees.length = 0;
    const c = CONFIG.summer;
    for (let i = 0; i < c.bees; i++) {
      const [hx, hy] = c.hives[i % c.hives.length];
      this.bees.push(new Bee(createVector(hx, hy)));
    }
  }

  update() {
    for (const bee of this.bees) bee.step();
  }

  show() {
    // Ruches, puis abeilles ; en vision IA (calque « suivi du bélier »), le Path du cours.
    push();
    for (const [hx, hy] of CONFIG.summer.hives) {
      Light.shadow(hx, hy, 0, 30, 18);
      noStroke();
      fill('#d9a74a');
      for (let k = 0; k < 3; k++) ellipse(hx, hy - k * 7, 26 - k * 6, 10);
      fill('#5a3d1e');
      circle(hx, hy + 2, 5);
    }
    pop();
    // Sentier visible en trait plein, segment de retour du chemin fermé en pointillés gris (jamais suivi).
    if (Vehicle.debug && CONFIG.debugLayers.leader) this.path.display(CONFIG.summer.pathEnd);
    for (const bee of this.bees) bee.show();
  }

  // Décor de l’été : herbe sèche, sentier poudreux, rivière avec lignes de courant, tablier du pont.
  drawBackground(g) {
    super.drawBackground(g);
    const p = this.settings.palette, c = CONFIG.summer;
    // Sentier : seulement les points du pré, jusqu’à sa fin (les points de retour sont hors du canvas).
    g.noFill();
    g.stroke(p.trail);
    g.strokeWeight(46);
    g.strokeJoin(ROUND);
    g.beginShape();
    for (const [x, y] of c.path.slice(0, c.pathEnd + 1)) g.vertex(x, y);
    g.endShape();
    // Rivière et lignes de courant vers le bas (l’aval).
    g.noStroke();
    g.fill(p.water);
    g.rect(c.river.x, 0, c.river.w, g.height);
    g.stroke(p.waterLines);
    g.strokeWeight(2);
    for (let y = 10; y < g.height; y += 34) {
      for (const dx of [16, 40, 62]) g.line(c.river.x + dx, y, c.river.x + dx - 3, y + 14);
    }
    // Tablier du pont : planches.
    const b = c.bridge;
    g.noStroke();
    g.fill(p.deck);
    g.rect(b.x1, b.y - b.halfWidth, b.x2 - b.x1, b.halfWidth * 2);
    g.stroke('#8a6a3d');
    g.strokeWeight(1);
    for (let x = b.x1; x <= b.x2; x += 8) g.line(x, b.y - b.halfWidth, x, b.y + b.halfWidth);
  }
}
