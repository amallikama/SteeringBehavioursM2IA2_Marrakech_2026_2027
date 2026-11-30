// Chiens qui apprennent : neuro-évolution avec le code du cours (dossier 9b).
//   - cerveau : NeuralNetwork du prof (ai/NeuralNetwork.js, copie identique), predict / copy / mutate ;
//   - sélection : tournamentSelection du prof (ai/genetic.js, copie, taille du tournoi réglable).
// Le cerveau ne calcule jamais de force : il choisit une CIBLE (angle et distance autour du centre du
// troupeau libre) et décide d’aboyer ; le chien va vers la cible avec arrive (dossier 3) et garde
// avoidCorrige, separate et boundaries (dossier 6).
// Ce n’est pas un Vehicle : il observe la simulation, compte les points et fait évoluer les cerveaux.
//
// Repère canonique : les angles d’entrée et l’angle de sortie sont mesurés par rapport à l’axe
// « centre du troupeau → cercle d’entrée de l’enclos ». Une même consigne (« se placer derrière le
// troupeau ») vaut alors dans toute la vallée : c’est ce qui rend l’apprentissage possible en quelques
// générations (décision notée dans HANDOFF.md).
//
// Points (fitness) : +10 par animal entré dans l’enclos pour le chien le plus proche de lui s’il est
// dans son rayon de peur ; +1 par seconde où la distance moyenne troupeau → porte diminue, pour chaque
// chien alors à portée de peur d’un animal libre ; −5 par animal emporté par un loup, pour le chien le
// plus proche de la capture (à moins de lossRadius px).
class DogTrainer {
  constructor() {
    this.mode = 'play'; // 'play' (Jouer), 'train' (Entraîner), 'observe' (Observer).
    this.generation = 1;
    this.history = []; // { generation, best, mean, leader } par génération terminée.
    this.timer = 0; // Secondes écoulées dans la génération.
    this.progressTimer = 0;
    this.lastMeanDist = null;
    this.best = null; // Meilleur cerveau rencontré : { fitness, brain, generation }.
    this.leaderName = null;
    this.messages = []; // Messages en jeu : { text, time }.
    this.fresh = false; // Vrai : cerveaux vierges (Entraîner avec un cerveau vierge).
  }

  ready() { return typeof tf !== 'undefined' && typeof NeuralNetwork !== 'undefined'; }

  // En Entraîner et Observer, tous les chiens sont pilotés par leur cerveau.
  allAI() { return this.mode === 'train' || this.mode === 'observe'; }

  aiDogs() { return dogs.filter(d => d.activeMode() === 'ai'); }

  // Libère le cerveau d’un chien retiré (TensorFlow garde les poids en mémoire).
  release(d) {
    if (d.brain && (!this.best || d.brain !== this.best.brain)) { try { d.brain.dispose(); } catch (e) { /* déjà libéré */ } }
    d.brain = null;
  }

  newBrain() {
    const l = CONFIG.learning;
    return new NeuralNetwork(l.inputs, l.hidden, l.outputs);
  }

  // Un chien IA sans cerveau reçoit une copie du meilleur (mutée, sauf en Observer), sinon un cerveau vierge.
  ensureBrain(d) {
    if (d.brain) return;
    if (this.best && !this.fresh) {
      d.brain = this.best.brain.copy();
      if (this.mode !== 'observe') d.brain.mutate(CONFIG.learning.mutationRate);
    } else d.brain = this.newBrain();
    d.brainIn = new Array(CONFIG.learning.inputs).fill(0);
    d.brainOut = [0.5, 0.5, 0];
  }

  // Animaux libres, centre du troupeau libre, cercle d’entrée de l’enclos et axe centre → entrée.
  frame() {
    const free = herd.filter(a => !a.penned);
    if (!free.length) { const entry = enclosure.entryCenter(); return { free, entry, centre: entry.copy(), axis: 0 }; }
    const centre = free.reduce((s, a) => s.add(a.pos), createVector(0, 0)).div(free.length);
    const entry = nearestEnclosure(centre).entryCenter(); // Cercle d’entrée de l’enclos le plus proche.
    return { free, entry, centre, axis: Math.atan2(entry.y - centre.y, entry.x - centre.x) };
  }

  // Angle d’un vecteur par rapport à l’axe, ramené dans [0, 1] (0,5 : dans le sens de l’axe).
  relAngle(dx, dy, axis) {
    const a = Math.atan2(dy, dx) - axis;
    return (((a + PI) % TWO_PI) + TWO_PI) % TWO_PI / TWO_PI;
  }

  // Les 9 entrées normalisées du cerveau d’un chien.
  inputs(d, f = this.frame()) {
    const diag = Math.hypot(CONFIG.world.width, CONFIG.world.height);
    let far = null, farD = -1;
    for (const a of f.free) { const dd = a.pos.dist(f.entry); if (dd > farD) { farD = dd; far = a; } }
    const farPos = far ? far.pos : f.entry;
    let other = Infinity;
    for (const o of dogs) if (o !== d) other = Math.min(other, o.pos.dist(d.pos));
    const rel = p => this.relAngle(p.x - d.pos.x, p.y - d.pos.y, f.axis);
    return [
      rel(f.centre), Math.min(1, d.pos.dist(f.centre) / 800),
      rel(farPos), Math.min(1, d.pos.dist(farPos) / 800),
      rel(f.entry), Math.min(1, d.pos.dist(f.entry) / diag),
      Math.min(1, d.vel.mag() / (CONFIG.dog.maxSpeed * CONFIG.dog.sprintMultiplier)),
      herd.length ? totalPenned() / herd.length : 1,
      Math.min(1, other / 400)
    ];
  }

  // Sorties → cible : angle (sortie 0) et distance (sortie 1) autour du centre du troupeau. L’angle est
  // mesuré depuis l’arrière du troupeau (0,5 : à l’opposé de la porte) : une sortie sigmoïde vaut 0,5
  // au départ, et un cerveau vierge visait sinon l’avant du troupeau, qu’il repoussait (mesuré).
  // Éventail : avec un cerveau partagé, les chiens IA choisiraient le même point et s’agglutineraient
  // (mesuré : une équipe de cerveaux copiés marquait moins qu’une équipe de cerveaux vierges variés).
  // Chaque chien s’écarte donc de fanAngle radians par rang autour de la cible de l’équipe.
  fan(d, ai) {
    const k = ai.indexOf(d), n = ai.length;
    return (k - (n - 1) / 2) * CONFIG.learning.fanAngle;
  }

  targetFrom(out, f, offset = 0) {
    const l = CONFIG.learning, fl = CONFIG.valley.field;
    const a = f.axis + PI + (out[0] - 0.5) * TWO_PI + offset, r = l.targetMin + out[1] * (l.targetMax - l.targetMin);
    return [constrain(f.centre.x + Math.cos(a) * r, fl.x0 + 15, fl.x1 - 15), constrain(f.centre.y + Math.sin(a) * r, fl.y0 + 15, fl.y1 - 15)];
  }

  // Décisions des chiens IA, avant le calcul des forces (une décision toutes les thinkEvery images,
  // décalée selon le chien).
  think() {
    const ai = this.aiDogs();
    if (!ai.length || !this.ready()) return;
    const f = this.frame();
    for (const d of ai) {
      this.ensureBrain(d);
      if ((worldSteps + d.index) % CONFIG.learning.thinkEvery !== 0) continue;
      d.brainIn = this.inputs(d, f);
      d.brainOut = Array.from(d.brain.predict(d.brainIn));
      d.aiTarget.set(...this.targetFrom(d.brainOut, f, this.fan(d, ai)));
      if (d.brainOut[2] > CONFIG.learning.barkThreshold && d.barkCooldown === 0 &&
          f.free.some(a => a.pos.dist(d.pos) < CONFIG.bark.radius)) bark(d);
    }
  }

  // Un animal vient d’entrer dans l’enclos : +10 au chien le plus proche s’il est dans son rayon de peur,
  // sinon au dernier chien qui l’a eu dans son rayon de peur (moins de 15 s avant) : l’animal finit
  // souvent seul, attiré par le cercle d’entrée, le chien resté en arrière (mesuré : sans cette règle,
  // presque aucun +10 n’était attribué et les chiens apprenaient seulement à rester près du troupeau).
  onPenned(animal) {
    const d = nearestDog(animal.pos);
    if (d && d.pos.dist(animal.pos) < CONFIG.sheep.fearRadius) d.score += CONFIG.learning.pointsPenned;
    else if (animal.lastScarer && dogs.includes(animal.lastScarer) && worldSteps - animal.lastScaredAt < 15 * 60) animal.lastScarer.score += CONFIG.learning.pointsPenned;
  }

  // Un animal emporté par un loup : −5 au chien le plus proche de la capture.
  onLoss(pos) {
    if (!pos) return;
    const d = nearestDog(pos);
    if (d && d.pos.dist(pos) < CONFIG.learning.lossRadius) d.score += CONFIG.learning.pointsLoss;
  }

  // Nouvelle manche : la mesure du progrès repart de zéro (les points restent ceux de la génération).
  roundStarted() {
    this.lastMeanDist = null;
    this.progressTimer = 0;
    if (!this.aiDogs().length) for (const d of dogs) d.score = 0;
  }

  // Une image : progrès du troupeau (+1 par seconde), fin de génération.
  tick(dt) {
    this.progressTimer += dt;
    if (this.progressTimer >= 1) {
      this.progressTimer -= 1;
      const f = this.frame();
      if (f.free.length) {
        const mean = f.free.reduce((s, a) => s + a.pos.dist(f.entry), 0) / f.free.length;
        if (this.lastMeanDist !== null && mean < this.lastMeanDist - 0.5) {
          for (const d of dogs) if (f.free.some(a => a.pos.dist(d.pos) < CONFIG.sheep.fearRadius)) d.score += CONFIG.learning.pointsProgress;
        }
        this.lastMeanDist = mean;
      }
    }
    for (const m of this.messages) m.time -= dt;
    this.messages = this.messages.filter(m => m.time > 0);
    if (!this.aiDogs().length) return;
    this.timer += dt;
    if (this.timer >= CONFIG.learning.generationSeconds || round.won || round.lost) this.nextGeneration();
  }

  say(text) { this.messages.push({ text, time: 4 }); }

  // Fin de génération (structure de nextGeneration du dossier 9b) : fitness = points de chaque chien ;
  // tournamentSelection (code du prof) désigne le meilleur chien de la génération, qui devient le leader.
  // Son cerveau remplace le cerveau champion seulement si l’équipe a fait au moins aussi bien que
  // l’équipe du champion (les chiens jouent ensemble : les points d’un chien dépendent des cerveaux des
  // autres ; mesuré, sans cette règle les points baissaient de génération en génération). Puis tous les
  // chiens IA reçoivent une copie du champion, mutée (mutate du prof) ; le leader garde la copie exacte.
  // En Entraîner, toutes les générations d’une session jouent la même disposition de départ (graine de
  // session) : les équipes sont comparées à armes égales. En Observer, aucune mutation.
  nextGeneration() {
    const pop = this.aiDogs();
    if (!pop.length) return;
    for (const d of pop) d.fitness = d.score;
    const team = pop.reduce((s, d) => s + d.fitness, 0);
    const mean = team / pop.length;
    if (this.mode !== 'observe') {
      const parent = tournamentSelection(pop);
      const improved = !this.best || team >= this.bestTeam;
      if (improved) {
        if (this.best) this.best.brain.dispose();
        this.best = { fitness: parent.fitness, brain: parent.brain.copy(), generation: this.generation };
        this.bestTeam = team;
      }
      this.history.push({ generation: this.generation, best: parent.fitness, mean: +mean.toFixed(1), team, champion: this.bestTeam, leader: parent.name, improved });
      pop.forEach((d, i) => {
        const b = this.best.brain.copy();
        if (!(d === parent && pop.length > 1)) b.mutate(CONFIG.learning.mutationRate);
        d.brain.dispose();
        d.brain = b;
      });
      if (parent.name !== this.leaderName) this.say(`${parent.name} devient leader !`);
      this.say(`Génération ${this.generation} — meilleur chien : ${parent.name}, ${parent.fitness} points` + (improved ? '' : ' (le champion reste en place)'));
      this.leaderName = parent.name;
      for (const d of dogs) d.isLeader = d === parent;
      this.generation++;
      this.fresh = false;
    }
    for (const d of dogs) d.score = 0;
    this.timer = 0;
    if (this.allAI() && typeof newTrainingRound === 'function') newTrainingRound();
  }

  // Change de mode : Jouer, Entraîner (cerveau entraîné ou vierge), Observer (meilleur cerveau, sans mutation).
  setMode(mode, freshBrain = false) {
    this.mode = mode;
    this.seed = Math.floor(Math.random() * 1e6); // Graine de session : même disposition à chaque génération.
    this.timer = 0;
    for (const d of dogs) { d.score = 0; this.release(d); d.isLeader = false; }
    if (freshBrain) {
      this.fresh = true;
      this.generation = 1;
      this.history = [];
      this.leaderName = null;
      if (this.best) { this.best.brain.dispose(); this.best = null; }
      this.bestTeam = -Infinity;
    }
  }

  // Cerveau → objet JSON (poids et formes, lus avec getWeights du modèle du prof).
  static serialize(brain, extra = {}) {
    return { inputs: brain.input_nodes, hidden: brain.hidden_nodes, outputs: brain.output_nodes,
      weights: brain.model.getWeights().map(t => ({ shape: t.shape, values: Array.from(t.dataSync()) })), ...extra };
  }

  // Objet JSON → cerveau (setWeights du modèle tf.sequential du prof).
  static deserialize(data) {
    const brain = new NeuralNetwork(data.inputs, data.hidden, data.outputs);
    const tensors = data.weights.map(w => tf.tensor(w.values, w.shape));
    brain.model.setWeights(tensors);
    tensors.forEach(t => t.dispose());
    return brain;
  }

  // Le meilleur cerveau (ou celui du leader) en JSON, avec la génération et les points.
  exportBest() {
    const leader = dogs.find(d => d.isLeader && d.brain) || this.aiDogs().find(d => d.brain);
    const brain = this.best ? this.best.brain : leader && leader.brain;
    if (!brain) return null;
    return DogTrainer.serialize(brain, { generation: this.best ? this.best.generation : this.generation,
      fitness: this.best ? this.best.fitness : 0, history: this.history });
  }

  // Charge un cerveau : il devient le meilleur, et tous les chiens IA en reçoivent une copie.
  importBest(data) {
    const brain = DogTrainer.deserialize(data);
    if (this.best) this.best.brain.dispose();
    this.best = { fitness: data.fitness || 0, brain, generation: data.generation || 1 };
    this.bestTeam = -Infinity; // Un cerveau chargé est comparé à nouveau sur la disposition de la session.
    this.history = data.history || [];
    this.generation = (data.generation || 1) + 1;
    this.fresh = false;
    for (const d of dogs) this.release(d);
  }

  saveLocal() {
    const data = this.exportBest();
    if (!data) return false;
    try { localStorage.setItem(CONFIG.learning.storageKey, JSON.stringify(data)); return true; } catch { return false; }
  }

  loadLocal() {
    try {
      const raw = localStorage.getItem(CONFIG.learning.storageKey);
      if (!raw) return false;
      this.importBest(JSON.parse(raw));
      return true;
    } catch { return false; }
  }
}
