// Automne : protéger le troupeau pendant protectSeconds contre trois loups (un par rôle), porte de
// l’enclos fermée par une barrière de Post ; puis la porte s’ouvre et il faut rentrer le troupeau,
// les loups chassant toujours. Pertes comptées ; défaite si elles atteignent defeatShare du troupeau.
// Décor : feuilles qui tombent, pluie fine et brouillard léger (Scenery).
class Autumn extends Season {
  constructor() {
    super(CONFIG.seasons.autumn);
    this.pack = new WolfPack(); // Trois loups, un par rôle.
    this.leaves = [];
    this.losses = 0;
    this.phase = 1;
    this.protectLeft = CONFIG.autumn.protectSeconds;
    this.initialCount = 0;
    // Barrière de piquets qui bouche la porte en phase 1 (Post solides, comme la clôture).
    const g = CONFIG.autumn.gate;
    // Une barrière par enclos (1 à 3 enclos).
    this.gatePosts = [];
    for (const enclosure of this.enclosures) {
      let previous = null;
      for (let y = enclosure.gateTop; y <= enclosure.gateBottom + 0.1; y += g.spacing) {
        const post = new Post(enclosure.gateX, y, g.postRadius, '#7a5a33');
        if (previous) previous.next = post;
        previous = post;
        this.gatePosts.push(post);
      }
    }
  }

  // Loups de la meute.
  get wolves() { return this.pack.wolves; }

  // Arbres et bergerie ; barrière fermée en phase 1 (retirée des obstacles à l’ouverture).
  extraObstacles() { return [...super.extraObstacles(), ...(this.phase === 1 ? this.gatePosts : [])]; }

  // Nouvelle manche : phase 1, barrière remise, pertes à zéro, loups hors du pré, feuilles, pluie.
  setup() {
    super.setup();
    this.phase = 1;
    this.protectLeft = CONFIG.autumn.protectSeconds;
    this.losses = 0;
    this.initialCount = herd.length;
    for (const post of this.gatePosts) if (!obstacles.includes(post)) obstacles.push(post);
    // Nombre de loups réglable (CONFIG.wolves.count) : les rôles se répètent, entrées espacées de 15 s.
    const roles = Object.keys(CONFIG.wolves.roles), n = CONFIG.wolves.count;
    this.pack.reset(Array.from({ length: n }, (_, i) => roles[i % roles.length]),
      Array.from({ length: n }, (_, i) => CONFIG.wolves.entryTimes[i] ?? CONFIG.wolves.entryTimes[0] + 15 * i));
    this.leaves = [];
    for (let i = 0; i < CONFIG.autumn.leaves.ambientPetals; i++) this.leaves.push(new Leaf(random(CONFIG.world.width), random(-CONFIG.world.height, CONFIG.world.height)));
  }

  // Une image : compte à rebours, ouverture de la porte, loups, captures, feuilles.
  update(dt) {
    if (this.phase === 1) {
      this.protectLeft -= dt;
      if (this.protectLeft <= 0) {
        this.protectLeft = 0;
        this.phase = 2;
        for (const post of this.gatePosts) { const i = obstacles.indexOf(post); if (i >= 0) obstacles.splice(i, 1); }
      }
    }
    this.losses += this.pack.update(dt);
    for (const leaf of this.leaves) {
      leaf.step(dt);
      if (leaf.pos.y > CONFIG.world.height + 10) leaf.respawnAtTop();
    }
  }

  // Menaces, prédateurs et aboiement : ceux de la meute.
  threats() { return this.pack.threats(); }
  predators() { return this.pack.predators(); }
  onBark(pos) { this.pack.onBark(pos); }

  // Porte fermée par la barrière en phase 1.
  gateOpen() { return this.phase === 2; }

  // Victoire seulement en phase 2, quand tous les survivants sont dans l’enclos.
  isWon(penned, total) { return this.phase === 2 && total > 0 && penned >= total; }

  // Défaite : les pertes atteignent defeatShare du troupeau de départ.
  isLost() { return this.losses >= Math.ceil(CONFIG.wolves.defeatShare * this.initialCount); }

  // Étoiles selon les pertes : 3 sans perte, 2 jusqu’à lossStars[1], 1 au-delà.
  stars() {
    const [three, two] = this.settings.lossStars;
    return this.losses <= three ? 3 : this.losses <= two ? 2 : 1;
  }

  // Texte de phase pour le HUD.
  phaseLabel() {
    if (this.phase === 1) {
      const s = Math.ceil(this.protectLeft);
      return `Protégez le troupeau : ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }
    return 'Rentrez le troupeau';
  }

  show() {
    if (Scenery.animated()) for (const leaf of this.leaves) leaf.show();
    this.pack.show();
  }

  // Décor d’automne : herbe rousse et feuilles tombées (décor fixe).
  drawBackground(g) {
    super.drawBackground(g);
    const colors = this.settings.palette.fallen;
    g.noStroke();
    for (let i = 0; i < 600; i++) {
      g.fill(colors[i % colors.length]);
      g.push();
      const f = CONFIG.valley.field;
      g.translate(random(f.x0 + 40, f.x1 - 40), random(f.y0 + 40, f.y1 - 40));
      g.rotate(random(TWO_PI));
      g.ellipse(0, 0, random(6, 10), random(3, 5));
      g.pop();
    }
  }
}
