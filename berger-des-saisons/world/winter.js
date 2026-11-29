// Hiver : une nuit de neige. Le troupeau part du pâturage de gauche et doit rejoindre la bergerie
// (l’enclos, éclairé par une lanterne à sa porte), en traversant la rivière gelée. Difficultés :
//   la glace (force max × iceForce : les animaux glissent et tournent mal),
//   le vent en rafales (force constante sur le troupeau, la neige et la fumée ; direction changeant
//   toutes les 8 à 12 s),
//   les congères (vitesse max × driftSpeed),
//   la nuit (on ne voit bien qu’autour du chien),
//   un loup solitaire (classe Wolf, rôle « prudent ») dont on ne voit que les yeux dans la nuit,
//   un troupeau dispersé dans tout le pré, dont chaque mouton ne suit le bélier que s’il le voit,
//   la tempête : défaite si le troupeau n’est pas rentré avant stormSeconds.
// La nuit n’est jamais dessinée en vision IA.
class Winter extends Season {
  constructor() {
    super(CONFIG.seasons.winter);
    const c = CONFIG.winter;
    this.pack = new WolfPack();
    this.losses = 0;
    this.initialCount = 0;
    this.wind = createVector(0, 0);
    this.windAngle = 0; // Direction actuelle du vent (radians).
    this.windTarget = 0; // Direction vers laquelle il tourne.
    this.windTimer = 0; // Secondes avant le prochain changement de direction.
    this.gust = 1; // Intensité de la rafale (0,5 à 1).
    this.time = 0;
    // Reflets de la glace : des Vehicle immobiles qui scintillent.
    this.sparkles = [];
    for (let i = 0; i < c.sparkles; i++) this.sparkles.push(new Sparkle(random(c.river.x + 6, c.river.x + c.river.w - 6), random(20, height - 20)));
    // Calque de la nuit, redessiné à chaque image (obscurité percée autour du chien et de la lanterne).
    this.nightLayer = createGraphics(width, height);
    this.nightLayer.pixelDensity(1);
  }

  // Loups de la meute (un seul).
  get wolves() { return this.pack.wolves; }

  // Départ dispersé : groups centres de petits groupes tirés dans tout le pré, au moins groupSpacing px
  // entre eux (échantillonnage du placement initial seulement) ; le bélier part du premier groupe.
  spawnArea(sheepCount) {
    const c = CONFIG.winter;
    // Rayon d’un groupe : au moins groupRadius, agrandi pour que n animaux espacés de 24 px y tiennent
    // largement (environ 1250 px² chacun, soit r = 20 √n), quel que soit l’effectif choisi au panneau.
    const r = Math.max(c.groupRadius, 20 * Math.sqrt(Math.ceil(sheepCount / c.groups) + 1));
    // Disques entièrement dégagés ; plusieurs tirages complets évitent un dernier groupe impossible.
    for (let restart = 0; restart < 100; restart++) {
      const groups = [];
      for (let attempt = 0; attempt < 500 && groups.length < c.groups; attempt++) {
        const p = [random(c.spawn.x[0], c.spawn.x[1]), random(c.spawn.y[0], c.spawn.y[1])];
        if (!insideObstacle(p[0], p[1], r + 12) &&
            groups.every(g => (g[0] - p[0]) ** 2 + (g[1] - p[1]) ** 2 >= c.groupSpacing ** 2)) groups.push(p);
      }
      if (groups.length === c.groups) {
        this.spawnGroups = groups;
        return { ...c.spawn, groups, groupRadius: r, ram: groups[0] };
      }
    }
    // Une carte saturée ne doit jamais démarrer silencieusement avec moins de groupes.
    throw new Error('Six groupes impossibles : retirez les obstacles ajoutés au pré.');
  }

  dogStart() { return CONFIG.winter.dogStart; }

  // Terrain : « ice » sur la rivière gelée, « snow » dans une congère (ellipse), null ailleurs.
  terrainAt(pos) {
    const c = CONFIG.winter;
    if (pos.x >= c.river.x && pos.x <= c.river.x + c.river.w) return 'ice';
    for (const [cx, cy, rx, ry] of c.drifts) {
      if (((pos.x - cx) / rx) ** 2 + ((pos.y - cy) / ry) ** 2 < 1) return 'snow';
    }
    return null;
  }

  // Nouvelle manche : neige, pertes à zéro, loup hors du pré, nouvelle direction du vent.
  setup() {
    super.setup();
    const c = CONFIG.winter;
    this.losses = 0;
    this.initialCount = herd.length;
    this.time = 0;
    this.stormLeft = c.stormSeconds; // Compte à rebours de la tempête.
    this.pack.reset([c.wolfRole], [c.wolfEntry]);
    this.windAngle = this.windTarget = random(TWO_PI);
    this.windTimer = random(c.wind.minSeconds, c.wind.maxSeconds);
    this.updateWind(0);
  }

  // Vent en rafales : la direction visée change toutes les minSeconds à maxSeconds ; la direction
  // tourne vers elle d’au plus turnRate radians par seconde ; l’intensité pulse entre 50 et 100 %.
  updateWind(dt) {
    const w = CONFIG.winter.wind;
    this.time += dt;
    this.windTimer -= dt;
    if (this.windTimer <= 0) {
      this.windTarget = random(TWO_PI);
      this.windTimer = random(w.minSeconds, w.maxSeconds);
    }
    const diff = Math.atan2(Math.sin(this.windTarget - this.windAngle), Math.cos(this.windTarget - this.windAngle));
    this.windAngle += constrain(diff, -w.turnRate * dt, w.turnRate * dt);
    this.gust = 0.75 + 0.25 * Math.sin((this.time * TWO_PI) / w.gustSeconds);
    this.wind = p5.Vector.fromAngle(this.windAngle, w.strength * this.gust);
  }

  // Une image : tempête, vent, loup et captures.
  update(dt) {
    this.stormLeft = Math.max(0, this.stormLeft - dt);
    this.updateWind(dt);
    this.losses += this.pack.update(dt);
  }

  // Un mouton ne suit le bélier que s’il le voit dans la nuit (à moins de leaderSight px).
  followsLeader(animal) {
    return animal.pos.dist(animal.leader.pos) < CONFIG.winter.leaderSight;
  }

  threats() { return this.pack.threats(); }
  predators() { return this.pack.predators(); }
  onBark(pos) { this.pack.onBark(pos); }

  // Défaite : la tempête arrive avant que le troupeau soit rentré, ou les pertes atteignent
  // defeatShare du troupeau de départ (comme en automne).
  isLost() { return this.stormLeft <= 0 || this.losses >= Math.ceil(CONFIG.wolves.defeatShare * this.initialCount); }

  defeatText() {
    return this.stormLeft <= 0 ? 'Hiver perdu : la tempête est arrivée avant la fin' : super.defeatText();
  }

  // Étoiles selon le temps, limitées par les pertes (3 sans perte, 2 jusqu’à lossStars[1], 1 au-delà).
  stars(seconds) {
    const [three, two] = this.settings.lossStars;
    const byLosses = this.losses <= three ? 3 : this.losses <= two ? 2 : 1;
    return Math.min(super.stars(seconds), byLosses);
  }

  // HUD : compte à rebours de la tempête, direction (flèche vers où souffle le vent) et rafale.
  phaseLabel() {
    const arrows = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
    const k = Math.round(((this.windAngle % TWO_PI) + TWO_PI) % TWO_PI / (TWO_PI / 8)) % 8;
    const s = Math.ceil(this.stormLeft);
    return `Tempête dans ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · Vent ${arrows[k]} ${Math.round(this.gust * 100)} %`;
  }

  // Nuit : hors du rayon de vision du chien, sauf en vision IA.
  inDarkness(pos) {
    return !Vehicle.debug && pos.dist(dog.pos) > CONFIG.winter.visionRadius;
  }

  // Reflets de la glace, au sol (décor animé).
  showGround() {
    if (Scenery.animated()) for (const s of this.sparkles) s.show();
  }

  // Le loup (il ne se dessine pas dans la nuit : on n’y voit que ses yeux, dans showNight).
  show() {
    this.pack.show();
  }

  // Nuit, jamais en vision IA : obscurité percée d’un halo autour du chien et de la lanterne de la
  // porte, puis la lanterne, les yeux du loup dans le noir et un repère pour les animaux hors de vue.
  showNight() {
    if (Vehicle.debug) return;
    const c = CONFIG.winter;
    const g = this.nightLayer;
    const ctx = g.drawingContext;
    g.clear();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(10, 16, 36, ${c.darkness})`;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'destination-out';
    const lantern = this.lanternPos();
    for (const [p, r] of [[dog.pos, c.visionRadius], [lantern, c.lanternRadius]]) {
      const halo = ctx.createRadialGradient(p.x, p.y, r * 0.55, p.x, p.y, r * 1.15);
      halo.addColorStop(0, 'rgba(0, 0, 0, 1)');
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 1.15, 0, TWO_PI);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    image(g, 0, 0);
    push();
    noStroke();
    // Lanterne à la porte de la bergerie : lueur chaude.
    fill(255, 196, 92, 60);
    circle(lantern.x, lantern.y, 34);
    fill('#ffd27a');
    circle(lantern.x, lantern.y, 9);
    // Yeux du loup dans la nuit.
    for (const wolf of this.pack.predators()) {
      if (!this.inDarkness(wolf.pos)) continue;
      const a = wolf.heading || 0, e = wolf.r_pourDessin * 1.7;
      const fx = wolf.pos.x + Math.cos(a) * e, fy = wolf.pos.y + Math.sin(a) * e;
      const ox = -Math.sin(a) * 4, oy = Math.cos(a) * 4;
      fill(255, 220, 90, 70);
      circle(fx + ox, fy + oy, 9);
      circle(fx - ox, fy - oy, 9);
      fill('#ffe680');
      circle(fx + ox, fy + oy, 3.5);
      circle(fx - ox, fy - oy, 3.5);
    }
    // Animaux libres hors de vue : un petit repère sur le bord du halo, dans leur direction (un par
    // secteur de 10°), pour savoir où chercher le reste du troupeau.
    const sectors = new Set();
    for (const animal of herd) {
      if (animal.penned || !this.inDarkness(animal.pos)) continue;
      sectors.add(Math.round(Math.atan2(animal.pos.y - dog.pos.y, animal.pos.x - dog.pos.x) / (PI / 18)));
    }
    fill(235, 240, 255, 170);
    for (const k of sectors) {
      const a = k * (PI / 18), r = c.visionRadius + 6;
      push();
      translate(dog.pos.x + Math.cos(a) * r, dog.pos.y + Math.sin(a) * r);
      rotate(a);
      triangle(6, 0, -3, -4, -3, 4);
      pop();
    }
    pop();
  }

  // Lanterne accrochée au piquet haut de la porte de la bergerie.
  lanternPos() {
    return createVector(enclosure.x - 10, enclosure.gateTop - 6);
  }

  // Décor d’hiver : pré enneigé, rivière gelée avec ses fissures, congères ombrées.
  drawBackground(g) {
    super.drawBackground(g);
    const c = CONFIG.winter, p = this.settings.palette;
    // Rivière gelée : glace bleutée, bords plus sombres, fissures.
    g.noStroke();
    g.fill(p.ice);
    g.rect(c.river.x, 0, c.river.w, g.height);
    g.fill(p.iceEdge);
    g.rect(c.river.x, 0, 5, g.height);
    g.rect(c.river.x + c.river.w - 5, 0, 5, g.height);
    g.stroke(p.cracks);
    g.strokeWeight(1);
    for (let y = 20; y < g.height; y += 46) {
      let x = c.river.x + random(12, c.river.w - 12), yy = y;
      for (let k = 0; k < 3; k++) {
        const nx = constrain(x + random(-16, 16), c.river.x + 6, c.river.x + c.river.w - 6), ny = yy + random(8, 18);
        g.line(x, yy, nx, ny);
        x = nx; yy = ny;
      }
    }
    // Congères : ellipses blanches, ombre bleue en bas à droite.
    g.noStroke();
    for (const [cx, cy, rx, ry] of c.drifts) {
      g.fill(p.driftShadow);
      g.ellipse(cx + 6, cy + 6, rx * 2, ry * 2);
      g.fill(p.drift);
      g.ellipse(cx, cy, rx * 2, ry * 2);
      g.fill(255, 255, 255, 160);
      g.ellipse(cx - rx * 0.25, cy - ry * 0.3, rx, ry * 0.7);
    }
    // Quelques traces de neige fraîche sur le pré.
    g.fill(255, 255, 255, 120);
    for (let i = 0; i < 120; i++) g.circle(random(40, g.width - 40), random(40, g.height - 40), random(2, 5));
  }
}
