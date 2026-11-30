// Adaptateur chargé dans la page de simulation 2D (iframe cachée) : aucun comportement n’est recopié
// ou recalculé ici. La 3D lit des instantanés ; elle ne fait avancer la simulation que par stepWorld(1/60)
// et ne lui donne que des CIBLES (souris, clavier) pour l’arrive du chien contrôlé.
// MODIF : commandes 3D (clic, clavier) converties en cible 2D ; seule stepWorld intègre la simulation.
(() => {
  noLoop(); // Le renderer 3D devient l’unique horloge ; la boucle p5 ne doit plus avancer.
  let ticks = 0;
  const events = []; // Aboiements, animaux rentrés, captures : sons et messages de la 3D.
  const uids = new WeakMap();
  let nextUid = 1;
  const uid = a => { if (!uids.has(a)) uids.set(a, nextUid++); return uids.get(a); };
  const defaults = JSON.parse(JSON.stringify(CONFIG)); // Valeurs par défaut des réglages.
  // Noms des moutons (affichage seulement) et caractère tiré de leur personnalité existante :
  // peureux → peureux, courageux → têtu, paresseux → gourmand, normal → calme ou curieux.
  const NAMES = ['Biscotte', 'Pâquerette', 'Noisette', 'Flocon', 'Caramel', 'Praline', 'Marguerite', 'Cannelle', 'Grisou', 'Plume',
    'Mirabelle', 'Brioche', 'Câline', 'Pomponne', 'Réglisse', 'Myrtille', 'Coquelicot', 'Muscade', 'Nuage', 'Bergamote',
    'Clochette', 'Framboise', 'Guimauve', 'Lavande', 'Mélisse', 'Nougat', 'Olive', 'Pistache', 'Quenotte', 'Rosée',
    'Sésame', 'Tartine', 'Vanille', 'Violette', 'Zinnia', 'Agathe', 'Bastille', 'Capucine', 'Dragée', 'Églantine'];
  const name = (a, id) => a === ram ? 'Hector, le bélier' : NAMES[(id - 1) % NAMES.length] + (id > NAMES.length ? ` ${Math.ceil(id / NAMES.length)}` : '');
  const character = (a, id) => a === ram ? 'têtu' : a instanceof Lamb ? 'curieux'
    : ({ peureux: 'peureux', courageux: 'têtu', paresseux: 'gourmand' }[a.personality] || (id % 2 ? 'calme' : 'curieux'));

  // Graine (preuve de déterminisme, tools/test-3d.cjs) : p5.random et Math.random reproductibles.
  function seedAll(seed) {
    let m = seed >>> 0;
    Math.random = () => { m = (m + 0x6d2b79f5) >>> 0; let t = Math.imul(m ^ (m >>> 15), 1 | m);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    randomSeed(seed);
    noiseSeed(seed);
  }

  // Les aboiements (joueur ou cerveau d’un chien IA) sont notés pour le son de la 3D.
  const originalBark = window.bark;
  window.bark = function (by = dog) {
    const done = originalBark(by);
    if (done) events.push({ type: 'bark', x: by.pos.x, y: by.pos.y, dog: dogs.indexOf(by) });
    return done;
  };

  function start(options = {}) {
    const o = { season: 'spring', mode: 'play', fresh: false, campaign: false, seed: null, ...options };
    if (o.seed !== null) {
      // Graine : mêmes tirages ET mêmes horloges qu’une page neuve (décisions des cerveaux, décalages).
      seedAll(o.seed);
      worldSteps = 0;
      neuroCounter = 0;
      if (neuro.heirBrain) { try { neuro.heirBrain.dispose(); } catch (e) { /* déjà libéré */ } }
      neuro.heirBrain = null;
      neuro.generation = 1;
    }
    trainer.setMode(o.mode, o.fresh);
    if (o.campaign) startCampaign(); else playSeason(o.season);
    startRound();
    paused = false;
    ticks = 0;
    events.length = 0;
    return snapshot();
  }

  // Cible du chien contrôlé : point visé (clic, raycasting) ou direction du clavier (80 px devant lui).
  function steer(input) {
    if (!input) return;
    if (input.dir && (input.dir.x || input.dir.y)) {
      const l = Math.hypot(input.dir.x, input.dir.y);
      target.set(dog.pos.x + (input.dir.x / l) * 80, dog.pos.y + (input.dir.y / l) * 80);
    } else if (input.target) target.set(input.target.x, input.target.y);
    sprintRequested = !!input.sprint;
  }

  // n pas fixes de 1/60 s (n > 1 : vitesse ×n en Entraîner).
  function step(input, n = 1) {
    for (let k = 0; k < n; k++) {
      if (round.won || round.lost) break;
      steer(input);
      const penned = totalPenned(), losses = season.losses || 0;
      stepWorld(1 / 60);
      ticks++;
      if (totalPenned() > penned) events.push({ type: 'penned', count: totalPenned() - penned });
      if ((season.losses || 0) > losses && season.pack && season.pack.lastCapture) events.push({ type: 'capture', x: season.pack.lastCapture.x, y: season.pack.lastCapture.y });
    }
    return snapshot();
  }

  // État lisible par la 3D (copies de nombres : rien n’est partagé par référence).
  function snapshot() {
    const pack = a => ({ id: uid(a), x: a.pos.x, y: a.pos.y, vx: a.vel.x, vy: a.vel.y, heading: a.heading || 0 });
    const label = a => {
      let best = null, m = 0;
      for (const [name, f] of a.behaviors.lastForces) { const v = f.magSq(); if (v > m) { m = v; best = name; } }
      return best;
    };
    return {
      ticks, season: season.key, seasonName: season.name, objective: season.objective, phase: season.phaseLabel(),
      mode: trainer.mode, generation: trainer.generation, history: trainer.history.slice(-60),
      messages: trainer.messages.map(m => m.text), campaign: campaign.active ? campaign.index(season.key) : 0,
      saved: totalPenned(), total: herd.length, won: round.won, lost: round.lost, elapsed: round.elapsed,
      best: round.best, losses: season.losses || 0, stars: round.won ? season.stars(round.elapsed) : 0,
      defeat: round.lost ? season.defeatText() : '', nextSeason: season.settings.next || null,
      storm: season.stormLeft ?? null, night: season.key === 'winter',
      wind: season.wind ? { x: season.wind.x, y: season.wind.y } : null, gateOpen: season.gateOpen(),
      dogs: dogs.map((d, i) => ({ ...pack(d), index: i, name: d.name, mode: d.activeMode(), ownMode: d.mode, controlled: d === dog,
        leader: d.isLeader, score: d.score, endurance: d.endurance, barkCooldown: d.barkCooldown, sprinting: d.sprinting })),
      animals: herd.map(a => ({ ...pack(a), name: name(a, uid(a)), character: character(a, uid(a)), kind: a === ram ? 'ram' : a instanceof Lamb ? 'lamb' : 'sheep', penned: !!a.penned,
        grazing: !!(a.flower && a.pos.dist(a.flower.pos) < CONFIG.flower.eatDistance), fear: a.fear, heir: !!a.isHeir,
        health: a.health ?? 1, label: label(a), personality: a.personality })),
      wolves: (season.wolves || []).filter(w => w.onField()).map(w => ({ ...pack(w), state: w.state, carrying: !!w.carried })),
      flowers: flowers.map(f => ({ x: f.pos.x, y: f.pos.y, progress: f.progress })),
      toxic: toxicPlants.map(p => ({ x: p.pos.x, y: p.pos.y })),
      bees: (season.bees || []).map(b => ({ x: b.pos.x, y: b.pos.y })),
      target: { x: target.x, y: target.y },
      events: events.splice(0),
      placementProblem
    };
  }

  // Géographie fixe de la saison (pour construire la vallée 3D aux mêmes positions).
  function map() {
    const circle = o => ({ x: o.pos.x, y: o.pos.y, r: o.r });
    const v = CONFIG.valley;
    return {
      world: CONFIG.world, valley: JSON.parse(JSON.stringify(v)), season: season.key,
      palette: Valley.palette(season.key === 'spring' ? 'spring' : season.key),
      enclosures: enclosures.map(e => ({ x: e.x, y: e.y, w: e.w, h: e.h, gateX: e.gateX, gateTop: e.gateTop, gateBottom: e.gateBottom, out: e.out,
        entry: { x: e.entryCenter().x, y: e.entryCenter().y }, posts: e.posts.map(p => ({ ...circle(p), next: p.next ? { x: p.next.pos.x, y: p.next.pos.y } : null })) })),
      gatePosts: (season.gatePosts || []).map(circle),
      buildings: season.valley.buildings.map(b => ({ ...circle(b), angle: b.angle, church: b.church })),
      rocks: obstacles.filter(o => o instanceof Rock).map(circle),
      trees: season.scenery.trees.map(circle), fold: circle(season.scenery.fold),
      banks: season.valley.banks.map(circle), rails: season.valley.rails.map(circle),
      colliders: obstacles.filter(o => o.solid || o.placedByPlayer).map(circle),
      hives: season.key === 'summer' ? CONFIG.summer.hives : [], drifts: season.key === 'winter' ? CONFIG.winter.drifts : [],
      path: season.path ? CONFIG.summer.path.slice(0, CONFIG.summer.pathEnd + 1) : v.path
    };
  }

  // Vision IA : forces pondérées de chaque agent (BehaviorManager.lastForces) et vecteur « ahead »
  // d’avoidCorrige (vitesse × 30), lus après le pas ; rien n’est recalculé.
  function debug() {
    const agent = a => ({ x: a.pos.x, y: a.pos.y, ahead: { x: a.vel.x * 30, y: a.vel.y * 30 }, r: a.r, vel: { x: a.vel.x, y: a.vel.y },
      perception: a.perceptionRadius || null,
      forces: [...a.behaviors.lastForces].map(([n, f]) => [n, f.x, f.y]) });
    // Loups : cercle de wander (projeté devant eux, dossier 4) et proie visée (pursuePerfect).
    const wolf = w => {
      const o = agent(w), h = w.vel.magSq() > 1e-4 ? w.vel.heading() : 0;
      const cx = w.pos.x + Math.cos(h) * w.distanceCercle, cy = w.pos.y + Math.sin(h) * w.distanceCercle;
      o.wander = { x: cx, y: cy, r: w.wanderRadius, px: cx + w.wanderRadius * Math.cos(w.wanderTheta + h), py: cy + w.wanderRadius * Math.sin(w.wanderTheta + h) };
      o.prey = w.prey ? { x: w.prey.pos.x, y: w.prey.pos.y } : null;
      return o;
    };
    return { dogs: dogs.map(agent), herd: herd.filter(a => !a.penned).map(agent), wolves: (season.wolves || []).filter(w => w.onField()).map(wolf),
      targets: dogs.map(d => ({ x: d.goal().x, y: d.goal().y })), entries: enclosures.map(e => ({ x: e.entryCenter().x, y: e.entryCenter().y, r: CONFIG.enclosure.entryRadius })) };
  }

  // Poids d’un cerveau (getWeights du modèle du prof), mis en cache par cerveau.
  const weightCache = new WeakMap();
  function weights(brain) {
    if (!weightCache.has(brain)) weightCache.set(brain, brain.model.getWeights().map(t => Array.from(t.dataSync())));
    return weightCache.get(brain);
  }
  function brainView(brain, input, output, extra) {
    return { inputs: brain.input_nodes, hidden: brain.hidden_nodes, outputs: brain.output_nodes, weights: weights(brain),
      input: input ? Array.from(input) : [], output: output ? Array.from(output) : [], ...extra };
  }
  // Cerveau d’un chien (le leader par défaut).
  function dogBrain(index) {
    const d = dogs[index] ?? dogs.find(x => x.isLeader) ?? dogs.find(x => x.brain);
    if (!d || !d.brain) return null;
    return brainView(d.brain, d.brainIn, d.brainOut, { name: d.name, index: dogs.indexOf(d), leader: d.isLeader,
      inputLabels: ['Troupeau (angle)', 'Troupeau (dist.)', 'Plus loin (angle)', 'Plus loin (dist.)', 'Entrée (angle)', 'Entrée (dist.)', 'Vitesse', 'Rentrés', 'Autre chien'],
      outputLabels: ['Angle cible', 'Distance cible', 'Aboyer'] });
  }
  // Cerveau d’un mouton (ai/neuroEvolution.js) par son identifiant.
  function sheepBrain(id) {
    const a = herd.find(x => uid(x) === id && x.brain) || herd.find(x => x.brain && x.isHeir) || herd.find(x => x.brain);
    if (!a) return null;
    return brainView(a.brain, a.brainIn, a.brainOut, { id: uid(a), generation: a.generation || 1, heir: !!a.isHeir,
      dna: a.dna, health: a.health, inputLabels: NEURO.inputLabels, outputLabels: NEURO.outputLabels });
  }

  // Réglages : lecture et écriture d’un chemin de CONFIG (« sheep.maxSpeed ») ; certains demandent de
  // reconstruire le troupeau ou la saison (appliqués aussitôt, la manche recommence).
  function getSetting(path) { return path.split('.').reduce((o, k) => o?.[k], CONFIG); }
  function getDefault(path) { return path.split('.').reduce((o, k) => o?.[k], defaults); }
  function setSetting(path, value) {
    const keys = path.split('.'), last = keys.pop(), obj = keys.reduce((o, k) => o[k], CONFIG);
    obj[last] = value;
    if (path.startsWith('flockWeights.')) ui.applyFlockWeight(last, value);
    if (path === 'weights.arrive') for (const d of dogs) d.behaviors.changeWeight('arrive', value);
    if (path === 'sheep.count') { setSheepCount(value); startRound(); }
    if (path === 'lamb.count') { setLambCount(value); startRound(); }
    if (path === 'dogs.count') setDogCount(value);
    if (path === 'enclosures.count' || path === 'wolves.count') { setSeason(Season.create(season.key)); startRound(); }
    return snapshot();
  }

  window.berger3D = {
    start, step, snapshot, map, debug, dogBrain, sheepBrain, getSetting, setSetting, getDefault,
    bark() { return bark(dog); },
    restart() { if (trainer.allAI()) newTrainingRound(); else { restart(); startRound(); } events.length = 0; return snapshot(); },
    nextSeason() { goToNextSeason(); if (!ui.overlayVisible()) startRound(); return snapshot(); },
    summary() { return campaign.complete() ? { results: campaign.results, totals: campaign.totals() } : null; },
    setControlled(i) { setControlledDog(i); return snapshot(); },
    setDogMode(i, mode) { if (dogs[i]) dogs[i].mode = mode; return snapshot(); },
    setDogCount(n) { setDogCount(n); return snapshot(); },
    setTrainerMode(mode, fresh) { trainer.setMode(mode, fresh); if (trainer.allAI()) newTrainingRound(); return snapshot(); },
    exportBrain() { return trainer.exportBest(); },
    importBrain(data) { trainer.importBest(data); return true; },
    saveBrain() { return trainer.saveLocal(); },
    loadBrain() { return trainer.loadLocal(); },
    hasBrain() { return !!trainer.best; },
    // Contrôle de non-mutation : les vues ne doivent jamais écrire dans ces états.
    fingerprint() { return JSON.stringify([...dogs, ...herd].map(a => [a.pos.x, a.pos.y, a.vel.x, a.vel.y, a.acc.x, a.acc.y])); }
  };
})();
