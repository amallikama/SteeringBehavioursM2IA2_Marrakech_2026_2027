// Neuro-évolution du troupeau.
// Le réseau de neurones est celui du professeur, copié à l'identique :
// prof-buffa/9b - Voiture suit circuit version 2/js/NeuralNetwork.js (TensorFlow.js).
// La mutation est sa méthode mutate(rate) ; la copie est sa méthode copy().
//
// Règle du jeu (choix du projet) : le PREMIER mouton sauvé (entré dans l'enclos) a la
// meilleure fitness de la manche. Il donne naissance à un agneau qui hérite de son cerveau
// (copy + mutate). À la manche ou à la saison suivante, tout le troupeau part de ce cerveau
// (génération + 1) : c'est la sélection naturelle de la série 9 du cours.
//
// Le cerveau ne calcule aucune force : il choisit seulement les POIDS de trois comportements du
// professeur (separation, cohesion, flee) via le BehaviorManager. Les algorithmes restent intacts.

const NEURO = {
  inputs: 6,   // ce que le mouton perçoit
  hidden: 8,
  outputs: 3,  // poids de separation, cohesion, flee
  mutationRate: 0.1,
  thinkEvery: 6, // une décision toutes les 6 images (décalée selon le mouton)
  // Amplitude de la modulation : poids × (1 − span … 1 + span). ±20 % (au lieu de ±50 %) : le troupeau
  // reste celui du cours (mesuré : à ±50 %, des cerveaux aléatoires dispersaient le troupeau).
  span: 0.2,
  inputLabels: ['Peur', 'Menace', 'Chien', 'Troupeau', 'Bélier', 'Porte'],
  outputLabels: ['separation', 'cohesion', 'flee'],
};

const neuro = {
  generation: 1,
  heirBrain: null,   // cerveau du dernier premier sauvé (pour la manche suivante)
  heirBorn: false,   // un seul héritier par manche
  heir: null,        // l'agneau héritier de la manche
  message: '',
  messageTime: 0,
};

let neuroCounter = 0;

function neuroReady() { return typeof tf !== 'undefined' && typeof NeuralNetwork !== 'undefined'; }

// Petits réseaux : le CPU est plus rapide que WebGL et évite les blocages de dataSync().
function neuroSetup() {
  if (!neuroReady()) return;
  try { tf.setBackend('cpu'); } catch (e) { /* backend par défaut */ }
}

// Libère les cerveaux de l'ancien troupeau (TensorFlow garde les poids en mémoire).
function neuroDisposeHerd(animals) {
  for (const a of animals) {
    if (a.brain && a.brain !== neuro.heirBrain) { try { a.brain.dispose(); } catch (e) {} }
    a.brain = null;
  }
  neuro.heirBorn = false;
  neuro.heir = null;
}

// Nouvelle manche : chaque mouton et agneau reçoit un cerveau.
// S'il existe un héritier, ils partent tous de son cerveau, avec mutation : nouvelle génération.
function neuroAssignBrains(animals) {
  if (!neuroReady()) return;
  if (neuro.heirBrain) neuro.generation++;
  for (const a of animals) {
    if (a === ram) continue; // le bélier reste guidé par le chien
    if (neuro.heirBrain) {
      a.brain = neuro.heirBrain.copy();
      a.brain.mutate(NEURO.mutationRate);
    } else {
      a.brain = new NeuralNetwork(NEURO.inputs, NEURO.hidden, NEURO.outputs);
    }
    a.generation = neuro.generation;
    a.thinkOffset = neuroCounter++ % NEURO.thinkEvery;
    a.brainOut = [0.5, 0.5, 0.5];
    a.brainIn = new Array(NEURO.inputs).fill(0);
  }
}

// Entrées normalisées entre 0 et 1.
function neuroInputs(a) {
  const W = Math.hypot(CONFIG.world.width, CONFIG.world.height);
  let cx = 0, cy = 0, n = 0;
  for (const o of herd) if (!o.penned && o !== a) { cx += o.pos.x; cy += o.pos.y; n++; }
  const toFlock = n ? Math.hypot(cx / n - a.pos.x, cy / n - a.pos.y) : 0;
  const threat = a.threat || dog;
  const entry = nearestEnclosure(a.pos).entryCenter();
  return [
    a.fear || 0,
    Math.min(1, a.pos.dist(threat.pos) / 400),
    Math.min(1, a.pos.dist(dog.pos) / 400),
    Math.min(1, toFlock / 400),
    Math.min(1, a.pos.dist(ram.pos) / 600),
    Math.min(1, a.pos.dist(entry) / W),
  ];
}

// Après prepare() : le cerveau règle les poids (facteur 1 − span à 1 + span du poids de base).
function neuroThink(a) {
  if (!a.brain || a.penned || a.entering) return;
  if ((worldSteps + a.thinkOffset) % NEURO.thinkEvery === 0) { // Pas de simulation (la 3D arrête la boucle p5).
    a.brainIn = neuroInputs(a);
    a.brainOut = Array.from(a.brain.predict(a.brainIn));
  }
  const w = CONFIG.flockWeights, o = a.brainOut, bm = a.behaviors;
  if (bm.getBehavior('separation')) {
    const base = a.flower ? CONFIG.flower.grazeSeparationWeight : w.separation;
    bm.changeWeight('separation', base * neuroFactor(o[0]));
  }
  if (bm.getBehavior('cohesion')) bm.changeWeight('cohesion', w.cohesion * neuroFactor(o[1]));
  if (bm.getBehavior('flee')) bm.changeWeight('flee', w.flee * neuroFactor(o[2]));
}

// Sortie du réseau (0 à 1) → facteur appliqué au poids de base.
function neuroFactor(o) {
  return 1 - NEURO.span + 2 * NEURO.span * o;
}

// Un animal vient d'entrer dans l'enclos. Le premier mouton sauvé donne un agneau héritier.
function neuroOnPenned(animal) {
  if (neuro.heirBorn || !neuroReady() || !animal.brain) return;
  if (animal === ram || animal instanceof Lamb) return;
  neuro.heirBorn = true;
  const lamb = new Lamb(animal.pos.x, animal.pos.y, dog, herd, animal);
  lamb.brain = animal.brain.copy();
  lamb.brain.mutate(NEURO.mutationRate);
  lamb.generation = (animal.generation || neuro.generation) + 1;
  lamb.thinkOffset = 0;
  lamb.brainOut = animal.brainOut.slice();
  lamb.brainIn = animal.brainIn.slice();
  lamb.isHeir = true;
  const place = (enclosureContaining(animal.pos) || enclosure).assignPlace(lamb);
  if (place) {
    lamb.enterEnclosure(place);
    lambs.push(lamb);
    herd.push(lamb);
  }
  if (neuro.heirBrain) { try { neuro.heirBrain.dispose(); } catch (e) {} }
  neuro.heirBrain = animal.brain.copy(); // le troupeau suivant partira de ce cerveau
  neuro.heir = lamb;
  neuro.message = `Premier mouton sauvé ! Un agneau naît avec son cerveau (génération ${lamb.generation}).`;
  neuro.messageTime = 5;
}

// Couronne dorée autour de l'agneau héritier (dans le repère du monde).
function neuroShowWorld() {
  const h = neuro.heir;
  if (!h || herd.indexOf(h) < 0) return;
  push();
  noFill();
  stroke(222, 170, 40);
  strokeWeight(2);
  circle(h.pos.x, h.pos.y, 26 + 3 * Math.sin(frameCount * 0.1));
  pop();
}

// Poids du réseau lus une fois (getWeights du modèle TensorFlow du professeur).
function neuroWeights(brain) {
  if (!brain._cache) brain._cache = brain.model.getWeights().map(t => Array.from(t.dataSync()));
  return brain._cache; // [W1 (in×hid), b1, W2 (hid×out), b2]
}

// Animal dont on montre le cerveau : l'héritier, sinon le mouton libre le plus proche de la souris.
function neuroSubject() {
  if (neuro.heir && herd.indexOf(neuro.heir) >= 0 && !Vehicle.debug) return neuro.heir;
  const p = cam.toWorld(mouseX, mouseY);
  let best = null, bd = Infinity;
  for (const a of herd) {
    if (!a.brain) continue;
    const d = Math.hypot(a.pos.x - p.x, a.pos.y - p.y);
    if (d < bd) { bd = d; best = a; }
  }
  return best;
}

// Panneau à l'écran (vision IA) : entrées, couche cachée, sorties = poids des comportements.
function neuroShowPanel(dt) {
  if (neuro.messageTime > 0) {
    neuro.messageTime -= dt;
    push();
    textAlign(CENTER, TOP);
    textSize(16);
    noStroke();
    fill(40, 30, 10, 200);
    rect(width / 2 - 300, 14, 600, 30, 8);
    fill(250, 230, 160);
    text(neuro.message, width / 2, 21);
    pop();
  }
  if (!Vehicle.debug) return;
  const a = neuroSubject();
  if (!a || !a.brain) return;
  const [W1, b1, W2, b2] = neuroWeights(a.brain);
  const nI = NEURO.inputs, nH = NEURO.hidden, nO = NEURO.outputs;
  const x = a.brainIn;
  const sig = v => 1 / (1 + Math.exp(-v));
  const h = [];
  for (let j = 0; j < nH; j++) { let s = b1[j]; for (let i = 0; i < nI; i++) s += x[i] * W1[i * nH + j]; h.push(sig(s)); }
  const o = a.brainOut;
  const px = 16, py = 16, pw = 360, ph = 250;
  push();
  noStroke();
  fill(250, 245, 230, 235);
  rect(px, py, pw, ph, 10);
  fill(50, 40, 20);
  textSize(13);
  textAlign(LEFT, TOP);
  text(`Cerveau ${a.isHeir ? 'de l’agneau héritier' : 'du mouton'} — génération ${a.generation || 1}`, px + 12, py + 8);
  const colX = [px + 85, px + 185, px + 270];
  const yOf = (k, n) => py + 50 + (k + 0.5) * ((ph - 60) / n);
  const strokeW = v => { const c = v > 0 ? [29, 158, 117] : [216, 90, 48]; stroke(c[0], c[1], c[2], 60 + Math.min(195, Math.abs(v) * 160)); strokeWeight(Math.min(4, 0.4 + Math.abs(v) * 2)); };
  for (let i = 0; i < nI; i++) for (let j = 0; j < nH; j++) { strokeW(W1[i * nH + j]); line(colX[0], yOf(i, nI), colX[1], yOf(j, nH)); }
  for (let j = 0; j < nH; j++) for (let k = 0; k < nO; k++) { strokeW(W2[j * nO + k]); line(colX[1], yOf(j, nH), colX[2], yOf(k, nO)); }
  const node = (cx, cy, v) => { stroke(90, 70, 40); strokeWeight(1); fill(255, 255 - v * 120, 255 - v * 220); circle(cx, cy, 14); };
  noStroke();
  textSize(11);
  for (let i = 0; i < nI; i++) { node(colX[0], yOf(i, nI), x[i]); noStroke(); fill(50, 40, 20); textAlign(RIGHT, CENTER); text(NEURO.inputLabels[i], colX[0] - 12, yOf(i, nI)); }
  for (let j = 0; j < nH; j++) node(colX[1], yOf(j, nH), h[j]);
  for (let k = 0; k < nO; k++) { node(colX[2], yOf(k, nO), o[k]); noStroke(); fill(50, 40, 20); textAlign(LEFT, CENTER); text(`${NEURO.outputLabels[k]} ×${neuroFactor(o[k]).toFixed(2)}`, colX[2] + 12, yOf(k, nO)); }
  pop();
}
