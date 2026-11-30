// Étape 9 : accueil, l’année du berger (les quatre saisons à la suite, troupeau = survivants de la
// saison précédente), choix d’une saison (touches 1 à 4), fondus et bilan de fin d’année.
// Chaque saison : chien piloté à la souris, troupeau mené par le bélier, enclos à clôture solide,
// obstacles, fleurs, aboiement, carte de départ, victoire ; en été, sentier (follow), pont en file
// indienne, rivière et abeilles ; en automne, loups ; en hiver, glace, vent, congères, nuit et loup
// solitaire. Décor animé commun : arbres, bergerie et fumée, météo.
// Plusieurs chiens : dogs (1 à CONFIG.dogs.max) ; dog est le chien contrôlé par le joueur.
const dogs = [];
let worldSteps = 0; // Pas de simulation écoulés (horloge des décisions, même sans boucle p5).
function worldStepsNow() { return worldSteps; }
let dog, target, debugView, ui, field, gameCanvas, ram, enclosure, round, season, campaign, backdrop;
// Objectif B : caméra (cam, pas « camera », fonction WEBGL de p5) et mini-carte ; pointeur sur le canvas.
let cam, minimap, pointerInside = false;
let enclosures = []; // Tous les enclos de la saison (le premier est enclosure).
let trainer; // DogTrainer : cerveaux, points et générations des chiens IA.
let started = false; // La simulation et le chronomètre attendent « Commencer ».
let placementProblem = null; // Message au joueur si le troupeau ne tient pas dans le pré (manche bloquée).
const herd = []; // Tout le troupeau (bélier, moutons, agneaux) : tableau stable partagé.
const sheep = []; // Moutons adultes, suiveurs du bélier et mères possibles des agneaux.
const lambs = [];
const obstacles = []; // Tous les Obstacle évités par avoidCorrige : piquets, buissons, obstacles du joueur.
const flowers = []; // Fleurs du pré.
const toxicPlants = []; // Plantes toxiques (printemps et été, dossier 8).
const waves = []; // Ondes d’aboiement en cours d’affichage.
// Mesure du broutage : fleurs choisies, mangées, abandonnées, et secondes du choix à la fin.
const grazeStats = { chosen: 0, eaten: 0, gaveUp: 0, secondsToEat: 0 };

// Une fleur vient d’être mangée : la saison peut réagir (gerbe de pétales au printemps).
function onFlowerEaten(pos) {
  if (typeof season !== 'undefined' && season) season.onFlowerEaten(pos);
}
// Mesure de contrôle : par où les animaux sont entrés dans l’enclos (la porte doit être la seule voie).
const entries = { gate: 0, wall: 0 };
let paused = false;
let sprintRequested = false;

function preload() {
  IllustratedValley.image = loadImage('assets/concepts/vallee-printemps-v1.png');
}

function setup() {
  gameCanvas = createCanvas(windowWidth, windowHeight); // Plein écran (objectif B) : la caméra montre une partie du monde.
  gameCanvas.parent('terrain');
  pixelDensity(1);
  frameRate(60);
  neuroSetup(); // Neuro-évolution : réseau du prof (dossier 9b) sur TensorFlow.js.
  cam = new Camera();
  minimap = new Minimap();
  // Le suivi de la souris s’arrête quand le pointeur quitte le canvas (panneau, menu, autre fenêtre).
  gameCanvas.elt.addEventListener('mouseenter', () => { pointerInside = true; });
  gameCanvas.elt.addEventListener('mouseleave', () => { pointerInside = false; });
  target = createVector(0, 0); // Placés au départ de la saison, plus bas.
  dog = new Dog(0, 0, target);
  dogs.push(dog);
  trainer = new DogTrainer(); // Chiens qui apprennent (réseau et algorithme génétique du dossier 9b).
  enclosure = new Enclosure(CONFIG.enclosure);
  campaign = new Campaign(); // Inactive tant que « L’année du berger » n’est pas choisie.
  backdrop = new Backdrop(); // Vallée dessinée de l’accueil, du bilan et des fondus.
  // Le clic droit pose ou retire un obstacle : pas de menu contextuel sur le terrain.
  gameCanvas.elt.addEventListener('contextmenu', event => event.preventDefault());
  debugView = new DebugView();
  field = createGraphics(CONFIG.world.width, CONFIG.world.height);
  // Saison de départ : le printemps, ou celle de l’adresse (« ?saison=ete », « automne » ou « hiver »).
  const asked = new URLSearchParams(location.search).get('saison');
  setSeason(Season.create({ ete: 'summer', automne: 'autumn', hiver: 'winter' }[asked] || 'spring'), false);
  const [dogX, dogY] = season.dogStart();
  dog.pos.set(dogX, dogY);
  target.set(dogX + 100, dogY);
  cam.centerOn(dog.pos);
  ui = new UI(dog, debugView);
  // Accueil, sauf si l’adresse demande une saison : on arrive alors directement sur sa carte de départ.
  if (asked) { ui.hideWelcome(); ui.showIntro(season); } else ui.showWelcome();
  // Une perte de focus ne doit laisser ni TAB ni Maj dans un état maintenu.
  window.addEventListener('blur', () => {
    sprintRequested = false;
    debugView.hold(false);
    ui.refresh();
  });
}

// Change de saison : obstacles (clôture, buissons des coins, obstacles de la saison ; ceux posés par
// le joueur sont retirés), décor, record, puis nouvelle manche avec sa carte de départ.
function setSeason(newSeason, showCard = true) {
  season = newSeason;
  enclosure = season.enclosure;
  enclosures = season.enclosures; // 1 à 3 enclos ; enclosure est le principal.
  obstacles.length = 0;
  for (const e of enclosures) obstacles.push(...e.posts);
  // Coins rentrants du pré : rochers solides de la vallée (CONFIG.valley.rocks, dans extraObstacles),
  // à la place des 4 buissons des coins de l’ancienne carte (même raison : boundaries du cours ne corrige
  // qu’un axe dans un coin, et un animal poussé dans un angle droit y restait coincé).
  obstacles.push(...season.extraObstacles());
  season.drawBackground(field);
  minimap.rebuild(field);
  round = new HerdRound(season.bestTimeKey());
  if (showCard) restart(); else buildHerd();
}

// Accueil : la scène reste derrière (décor animé), la simulation attend ; la campagne s’arrête.
function showHome() {
  campaign.stop();
  started = false;
  paused = false;
  ui.showWelcome();
}

// Une saison seule (touches 1 à 4, cartes « Choisir une saison ») : troupeau complet.
function playSeason(name) {
  campaign.stop();
  enterSeason(name);
}

// « L’année du berger » : du printemps à l’hiver, avec le troupeau complet au départ.
function startCampaign() {
  campaign.start();
  enterSeason('spring');
}

// Entrée dans une saison, avec un fondu : en campagne, son troupeau est celui des survivants.
function enterSeason(name) {
  if (campaign.active) campaign.enter();
  ui.hideWelcome();
  ui.hideSummary();
  backdrop.startFade(name); // La vallée de la saison s’efface et laisse voir le pré.
  setSeason(Season.create(name));
}

// Bouton « Saison suivante », ou « Bilan de l’année » après l’hiver de la campagne.
function goToNextSeason() {
  const next = season.settings.next;
  if (next) enterSeason(next);
  else if (campaign.active && campaign.complete()) ui.showSummary(campaign);
}

// Victoire signalée une seule fois : meilleures étoiles de la saison et, en campagne, résultat et
// survivants (moutons et agneaux restants ; le bélier n’est jamais emporté).
function seasonWon() {
  const stars = season.stars(round.elapsed);
  season.saveBestStars(stars);
  if (!campaign.active) return;
  // L’agneau héritier (ai/neuroEvolution.js) naît pendant la manche : il ne compte ni dans les sauvés
  // ni dans les survivants de l’année, qui mesurent le troupeau de départ.
  const heirs = herd.filter(a => a.isHeir).length;
  campaign.record({ key: season.key, name: season.name, saved: totalPenned() - heirs, lost: season.losses || 0, time: round.elapsed, stars },
    { sheep: sheep.length, lambs: lambs.filter(l => !l.isHeir).length });
}

// Position de départ tirée dans le pré, à l’écart des animaux déjà placés et de l’enclos.
// Échantillonnage du placement initial seulement, pas un algorithme de pilotage.
function freeSpot(minX, maxX, minY, maxY, disk = null) {
  // Placement initial uniquement : aucun changement des forces de Reynolds.
  const f = season.valley.field || CONFIG.valley.field;
  const valid = (x, y) => x >= f.x0 + 20 && x <= f.x1 - 20 && y >= f.y0 + 20 && y <= f.y1 - 20 &&
    (!disk || (x - disk[0]) ** 2 + (y - disk[1]) ** 2 <= disk[2] ** 2) &&
    !herd.some(a => (a.pos.x - x) ** 2 + (a.pos.y - y) ** 2 < 24 ** 2) && !insideObstacle(x, y, 10);
  for (let attempt = 0; attempt < 200; attempt++) {
    // sqrt(U) donne une densité uniforme sur la surface du disque.
    const angle = disk ? random(TWO_PI) : 0, radius = disk ? disk[2] * Math.sqrt(random()) : 0;
    const x = disk ? disk[0] + Math.cos(angle) * radius : random(minX, maxX);
    const y = disk ? disk[1] + Math.sin(angle) * radius : random(minY, maxY);
    if (valid(x, y)) return [x, y];
  }
  // Recherche déterministe de secours ; jamais de candidat invalide retourné.
  for (let y = minY; y <= maxY; y += 2) {
    for (let x = minX; x <= maxX; x += 2) if (valid(x, y)) return [x, y];
  }
  return null; // Zone pleine : l’appelant élargit la zone ou signale l’échec.
}

// Place près de (x, y) : carré de ±40 px, élargi (80, 160 px) s’il est plein (agneau dans un groupe serré).
function freeSpotNear(x, y) {
  for (const r of [40, 80, 160]) {
    const spot = freeSpot(x - r, x + r, y - r, y + r);
    if (spot) return spot;
  }
  return null;
}

// Échec de placement : la carte est trop encombrée pour le troupeau demandé. L’erreur est marquée
// pour que buildHerd l’attrape et la montre au joueur, au lieu d’une erreur dans la console.
function placementFailed() {
  const error = new Error('Le pré est trop encombré pour placer tout le troupeau. Retirez des obstacles ' +
    '(clic droit dessus) ou réduisez l’effectif dans les réglages, puis recommencez (R).');
  error.placement = true;
  throw error;
}

// Vrai si le point est à moins de `margin` px d’un obstacle.
function insideObstacle(x, y, margin) {
  return obstacles.some(o => (o.pos.x - x) ** 2 + (o.pos.y - y) ** 2 < (o.r + margin) ** 2);
}

// Place libre pour une fleur : dans le pré, hors de l’enclos et loin des obstacles.
function freeFlowerSpot() {
  let x, y;
  for (let attempt = 0; attempt < 200; attempt++) {
    const f = season.valley.field || CONFIG.valley.field; // Partie praticable de la vallée.
    x = random(f.x0 + 70, f.x1 - 70);
    y = random(f.y0 + 70, f.y1 - 70);
    if (!enclosures.some(e => e.overlapsCircle(createVector(x, y), 10, 40)) && !insideObstacle(x, y, 20) && season.allowsSpot(x, y)) break;
  }
  return createVector(x, y);
}

// Obstacles posés au clic droit (les piquets et buissons ne sont jamais retirés).
function playerObstacles() {
  return obstacles.filter(o => o.placedByPlayer);
}

// Clic droit : retire l’obstacle du joueur sous la souris, sinon en pose un de rayon
// random(20, 100) comme le mousePressed du dossier 6, sauf contre l’enclos ou sa porte.
function rightClick(x, y) {
  const here = createVector(x, y);
  const mine = playerObstacles().find(o => o.pos.dist(here) < o.r);
  if (mine) {
    obstacles.splice(obstacles.indexOf(mine), 1);
    return 'removed';
  }
  const c = CONFIG.playerObstacles;
  const r = random(c.minRadius, c.maxRadius);
  if (enclosures.some(e => e.overlapsCircle(here, r, c.enclosureMargin))) return 'refused';
  const obstacle = new Obstacle(x, y, r, c.color);
  obstacle.placedByPlayer = true;
  obstacles.push(obstacle);
  return 'added';
}

function clearPlayerObstacles() {
  for (const o of playerObstacles()) obstacles.splice(obstacles.indexOf(o), 1);
}

// Aboiement : onde visible depuis le chien ; chaque animal libre dans le rayon panique.
// Ignoré pendant la recharge. Retourne vrai si le chien a aboyé. by : le chien qui aboie (le chien
// contrôlé par défaut ; un chien IA aboie par la décision de son cerveau).
function bark(by = dog) {
  if (by.barkCooldown > 0) return false;
  by.barkCooldown = CONFIG.bark.cooldownSeconds;
  waves.push(new BarkWave(by.pos.x, by.pos.y));
  for (const animal of herd) {
    if (!animal.penned && animal.pos.dist(by.pos) < CONFIG.bark.radius) { animal.dog = by; animal.startPanic(); }
  }
  season.onBark(by.pos); // En automne, les loups proches fuient.
  return true;
}

// Enclos qui contient une position (ou undefined), nombre d’animaux rentrés dans tous les enclos, enclos
// dont le cercle d’entrée est le plus proche d’une position.
function enclosureContaining(pos) { return enclosures.find(e => e.contains(pos)); }
function totalPenned() { return enclosures.reduce((s, e) => s + e.pennedCount(), 0); }
function nearestEnclosure(pos) {
  return enclosures.reduce((a, b) => (b.entryCenter().dist(pos) < a.entryCenter().dist(pos) ? b : a));
}

// Chien le plus proche d’une position (les moutons et les loups réagissent à celui-là).
function nearestDog(pos) {
  let best = dog, bestD = Infinity;
  for (const d of dogs) {
    const dd = (d.pos.x - pos.x) ** 2 + (d.pos.y - pos.y) ** 2;
    if (dd < bestD) { bestD = dd; best = d; }
  }
  return best;
}

// Nombre de chiens (1 à CONFIG.dogs.max) : les chiens ajoutés prennent le mode par défaut et une place
// autour du départ de la saison ; le chien contrôlé reste le même s’il existe encore.
function setDogCount(count) {
  const n = Math.max(1, Math.min(CONFIG.dogs.max, Math.round(count)));
  CONFIG.dogs.count = n;
  while (dogs.length > n) { const d = dogs.pop(); trainer.release(d); }
  while (dogs.length < n) dogs.push(new Dog(0, 0, target, dogs.length));
  if (!dogs.includes(dog)) dog = dogs[0];
  placeDogs();
}

// Places de départ des chiens : le chien 0 au départ de la saison, les autres sur une ligne derrière.
function placeDogs() {
  const [x0, y0] = season.dogStart();
  const f = CONFIG.valley.field;
  [dog, ...dogs.filter(d => d !== dog)].forEach((d, i) => {
    const x = constrain(x0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * CONFIG.dogs.spacing * 0.7, f.x0 + 20, f.x1 - 20);
    const y = constrain(y0 + Math.ceil(i / 2) * CONFIG.dogs.spacing * 0.7, f.y0 + 20, f.y1 - 20);
    d.pos.set(x, y); d.vel.set(0, 0); d.acc.set(0, 0); d.home.set(x, y); d.aiTarget.set(x, y);
    d.heading = 0; d.endurance = 1; d.exhausted = false; d.sprinting = false; d.barkCooldown = 0;
    d.behaviors.lastForces.clear();
  });
}

// Entraîner, Observer : une génération (ou une manche) terminée relance une manche, aussitôt commencée.
function newTrainingRound() {
  if (trainer.mode === 'train' && trainer.seed !== undefined) randomSeed(trainer.seed); // même disposition à chaque génération
  restart();
  startRound();
}

// Le joueur prend le contrôle d’un autre chien (touches 1 à 8 en 3D, liste des chiens).
function setControlledDog(index) {
  if (!dogs[index] || dogs[index] === dog) return;
  dog = dogs[index];
  target.set(dog.pos.x, dog.pos.y);
  if (ui) ui.vehicle = dog;
}

// Retire un animal emporté par un loup : troupeau, listes, et nouvelle mère pour ses agneaux.
function removeAnimal(animal) {
  for (const list of [herd, sheep, lambs]) {
    const i = list.indexOf(animal);
    if (i >= 0) list.splice(i, 1);
  }
  for (const lamb of lambs) {
    if (lamb.mother !== animal) continue;
    let closest = ram;
    for (const s of sheep) if (s.pos.dist(lamb.pos) < closest.pos.dist(lamb.pos)) closest = s;
    lamb.mother = closest;
  }
}

// Clic gauche dans le pré : aboiement ; clic droit : obstacle. Le panneau n’est jamais concerné.
function mousePressed(event) {
  if (event?.target !== gameCanvas.elt) return;
  if (minimap.contains(mouseX, mouseY)) return false; // La mini-carte n’est pas le pré.
  const p = cam.toWorld(mouseX, mouseY); // MODIF : souris convertie de l’écran vers le monde (caméra).
  if (mouseButton === RIGHT) rightClick(p.x, p.y);
  else if (mouseButton === LEFT && started) bark();
  return false;
}

// Personnalités des moutons adultes selon les proportions de CONFIG, réparties au hasard.
function assignPersonalities() {
  const proportions = CONFIG.personalities.proportions;
  const names = [];
  for (const [name, share] of Object.entries(proportions)) {
    if (name === 'normal') continue;
    for (let i = 0; i < Math.round(share * sheep.length); i++) names.push(name);
  }
  while (names.length < sheep.length) names.push('normal');
  names.length = sheep.length;
  shuffle(names, true);
  sheep.forEach((animal, i) => animal.setPersonality(names[i]));
}

// Nouvelle manche : le bélier, les moutons, puis les agneaux près de leur mère tirée au hasard.
// Changer l’effectif reconstruit le troupeau et relance la manche (places et chronomètre).
// En campagne, l’effectif est celui des survivants de la saison précédente.
function buildHerd() {
  const counts = campaign && campaign.active && campaign.entering;
  const sheepCount = counts ? counts.sheep : CONFIG.sheep.count;
  const lambCount = counts ? counts.lambs : CONFIG.lamb.count;
  neuroDisposeHerd(herd); // Libère les cerveaux de l’ancien troupeau.
  herd.length = 0;
  sheep.length = 0;
  lambs.length = 0;
  for (const e of enclosures) e.reset();
  round.reset();
  entries.gate = 0;
  entries.wall = 0;
  for (const k in grazeStats) grazeStats[k] = 0;
  // Nouvelles fleurs à chaque manche (nombre fixé par la saison) ; les obstacles posés restent.
  flowers.length = 0;
  for (let i = 0; i < season.flowerCount(); i++) {
    const spot = freeFlowerSpot();
    flowers.push(new Flower(spot.x, spot.y));
  }
  // Plantes toxiques de la saison (CONFIG.dna.toxicPlants), dans des places libres comme les fleurs.
  toxicPlants.length = 0;
  for (let i = 0; i < (CONFIG.dna.toxicPlants[season.key] || 0); i++) {
    const spot = freeFlowerSpot();
    toxicPlants.push(new ToxicPlant(spot.x, spot.y));
  }
  placementProblem = null;
  try {
    placeAnimals(sheepCount, lambCount);
  } catch (error) {
    if (!error.placement) throw error;
    // Troupeau incomplet : la manche ne peut pas commencer, la carte de départ explique pourquoi.
    placementProblem = error.message;
    started = false;
  }
  assignPersonalities();
  if (trainer) trainer.roundStarted();
  waves.length = 0;
  season.setup();
  if (placementProblem) ui.showIntro(season);
}

// Placement initial : le bélier, les moutons, puis les agneaux près de leur mère tirée au hasard.
// Lève une erreur marquée (placementFailed) si la zone de départ est pleine.
function placeAnimals(sheepCount, lambCount) {
  // Zone de départ de la saison ; le bélier part du milieu de cette zone (en été, du début du sentier).
  const area = season.spawnArea(sheepCount);
  const [cx, cy] = area.ram || [(area.x[0] + area.x[1]) / 2, (area.y[0] + area.y[1]) / 2];
  ram = new Ram(...(freeSpotNear(cx, cy) || placementFailed()), dog, herd);
  season.setupRam(ram);
  herd.push(ram);
  for (let i = 0; i < sheepCount; i++) {
    // Zone de départ, ou petits groupes répartis dans le pré (hiver) : chaque mouton près du centre de son groupe.
    const g = area.groups && area.groups[i % area.groups.length], gr = area.groupRadius;
    const spot = (g ? freeSpot(g[0] - gr, g[0] + gr, g[1] - gr, g[1] + gr, [g[0], g[1], gr]) : freeSpot(area.x[0], area.x[1], area.y[0], area.y[1])) ||
      placementFailed();
    const animal = new Sheep(...spot, dog, herd, ram);
    sheep.push(animal);
    herd.push(animal);
  }
  for (let i = 0; i < (sheep.length ? lambCount : 0); i++) {
    const mother = random(sheep);
    const lamb = new Lamb(...(freeSpotNear(mother.pos.x, mother.pos.y) || placementFailed()), dog, herd, mother);
    lambs.push(lamb);
    herd.push(lamb);
  }
  neuroAssignBrains(herd); // Chaque mouton reçoit un cerveau (celui de l’héritier s’il existe).
}

// « Commencer » (bouton de la carte ou Espace) : la simulation et le chronomètre démarrent.
function startRound() {
  if (placementProblem) return; // Troupeau incomplet : la carte de départ reste affichée.
  started = true;
  ui.hideWelcome();
  ui.hideIntro();
}

// Changer l’effectif pendant l’année du berger l’interrompt : la partie devient libre.
function leaveCampaignForCount() {
  if (!campaign.active) return;
  campaign.stop();
  ui.status.textContent = 'Effectif modifié : l’année du berger est interrompue (partie libre).';
}

function setSheepCount(count) {
  CONFIG.sheep.count = Math.max(CONFIG.sheep.minCount, Math.min(CONFIG.sheep.maxCount, Math.round(count)));
  leaveCampaignForCount();
  buildHerd();
}

function setLambCount(count) {
  CONFIG.lamb.count = Math.max(CONFIG.lamb.minCount, Math.min(CONFIG.lamb.maxCount, Math.round(count)));
  leaveCampaignForCount();
  buildHerd();
}

function stepWorld(dt) {
  worldSteps++;
  for (const d of dogs) d.prepare(dt, d === dog && sprintRequested);
  // Propagation en deux passes : chaque mouton lit la peur de ses voisins à l’image précédente,
  // pour que le résultat ne dépende pas de l’ordre du tableau.
  for (const animal of herd) { animal.fearPrev = animal.fear; animal.threatPrev = animal.threat; }
  for (const wave of waves) wave.tick(dt);
  for (let i = waves.length - 1; i >= 0; i--) if (waves[i].finished()) waves.splice(i, 1);
  season.updateRam(ram);
  // Le bélier se prépare d’abord : les suiveurs lisent ensuite sa zone avant et sa place.
  for (const animal of herd) animal.prepare(dt);
  for (const animal of herd) neuroThink(animal); // Le cerveau règle les poids de separation, cohesion, flee.
  trainer.think(dt); // Chiens IA : leur cerveau choisit une cible (et l’aboiement), jamais une force.
  // Toutes les forces sont calculées AVANT le déplacement du moindre agent.
  // Ainsi chaque mouton voit le même état du troupeau et la même position du chien.
  for (const d of dogs) d.applyBehaviors();
  for (const animal of herd) animal.applyBehaviors();
  const before = herd.map(a => a.pos.copy());
  for (const d of dogs) d.update();
  for (const animal of herd) animal.update();
  // Dernier recours après l’intégration : aucun animal ne traverse un piquet de la clôture.
  // Piquets, garde-corps, berges, maisons, rochers, barrière : aussi pour les loups, tenus de plus hors de
  // l’enclos, et pour le chien (vallée, objectif B) : sans elle, il passait les berges et restait coincé
  // dans la rivière (mesuré au printemps) ; il ne la traverse que par le pont ou le gué.
  enclosure.resolvePostCollisions([...dogs, ...herd, ...season.predators()], obstacles.filter(o => o.solid));
  for (const wolf of season.predators()) for (const e of enclosures) e.keepOut(wolf);
  for (const animal of [...dogs, ...herd]) enclosure.keepInField(animal); // Jamais hors du pré.
  // Le bélier n’entre dans l’enclos que poussé par le chien : tant que le chien n’est pas dans son
  // rayon de peur, la même contrainte que pour les loups le garde dehors. Sans chien, pas de victoire.
  if (!ram.penned && ram.pos.dist(nearestDog(ram.pos).pos) >= CONFIG.sheep.fearRadius * ram.traits.fearRadius) for (const e of enclosures) e.keepOut(ram);
  // Le cap est un état de simulation, le rendu ne le modifie pas.
  for (const animal of [...dogs, ...herd]) {
    if (animal.vel.magSq() > 0.001) animal.heading = animal.vel.heading();
  }
  // Commutation : un animal entré dans l’enclos reçoit une place et n’en ressort plus.
  herd.forEach((animal, i) => {
    const pen = !animal.penned && enclosureContaining(animal.pos);
    if (pen) {
      // Contrôle : l’animal venait-il de la porte ou a-t-il franchi un mur ?
      entries[pen.inGate(before[i]) || pen.inGate(animal.pos) ? 'gate' : 'wall']++;
      const place = pen.assignPlace(animal);
      if (place) { animal.enterEnclosure(place); trainer.onPenned(animal); neuroOnPenned(animal); } // Points du chien ; premier sauvé : agneau héritier.
    }
  });
  const lossesBefore = season.losses || 0;
  season.update(dt);
  if ((season.losses || 0) > lossesBefore) trainer.onLoss(season.pack.lastCapture);
  trainer.tick(dt);
  round.tick(dt, season.isWon(totalPenned(), herd.length), season.isLost());
  if (round.won && !round.reported) { round.reported = true; seasonWon(); }
}

function draw() {
  // Accueil ou bilan : la vallée dessinée (Backdrop) couvre le pré ; la simulation attend.
  if (ui.overlayVisible()) {
    backdrop.show(season.key);
    ui.update(paused);
    return;
  }
  const dt = Math.min(deltaTime / 1000, 0.1);
  // Caméra : elle suit le chien ; si elle a bougé, le point du monde sous la souris immobile a changé,
  // la cible du chien suit donc ce point (la souris garde son sens : « le chien va là où je montre »).
  if (!paused && started) cam.follow(dog.pos, dt);
  if (cam.moved && pointerInside && started) aimAtMouse();
  background(CONFIG.camera.letterbox); // Bandes autour du monde quand on dézoome.
  cam.begin(); // Tout le monde est dessiné dans son repère (px du monde), y compris la vision IA.
  image(field, 0, 0);
  season.showGround(); // Reflets de la glace en hiver.
  // Les méthodes copiées dessinent encore leur debug lors du calcul des forces.
  if (!paused && started) stepWorld(dt);
  // Le décor animé vit aussi avant « Commencer » (fumée, météo) ; il n’agit sur aucun animal.
  if (!paused) season.scenery.update(dt);
  push();
  noFill();
  stroke('#687d51');
  strokeWeight(1.5);
  circle(target.x, target.y, 18);
  line(target.x - 15, target.y, target.x + 15, target.y);
  line(target.x, target.y - 15, target.x, target.y + 15);
  pop();
  for (const e of enclosures) e.show();
  for (const flower of flowers) flower.show();
  for (const plant of toxicPlants) plant.show();
  // Planches et piquets d’abord (les planches passent sous les têtes), puis les autres obstacles.
  for (const obstacle of obstacles) if (obstacle instanceof Post) obstacle.show();
  for (const obstacle of obstacles) if (!(obstacle instanceof Post)) obstacle.show();
  for (const animal of herd) animal.show();
  for (const wave of waves) wave.show();
  for (const d of dogs) d.show();
  season.show(); // Pétales, feuilles, abeilles, loups au-dessus des animaux.
  season.showNight(); // Nuit de l’hiver (jamais en vision IA).
  season.scenery.showWeather(); // Pluie, neige, brouillard : la neige reste visible dans la nuit.
  season.scenery.showSmoke(); // Fumée de la bergerie, visible même la nuit.
  for (const animal of herd) debugView.show(animal);
  for (const d of dogs) debugView.show(d);
  neuroShowWorld(); // Couronne de l’agneau héritier.
  cam.end();
  minimap.show(cam); // À l’écran, hors caméra.
  backdrop.showFade(dt); // Entrée dans une saison : fondu depuis la vallée.
  neuroShowPanel(dt); // Message de naissance et, en vision IA, le réseau de neurones.
  ui.update(paused);
}

// Cible du chien : le point du monde sous la souris, borné au monde.
function aimAtMouse() {
  const p = cam.toWorld(mouseX, mouseY); // MODIF : souris convertie de l’écran vers le monde (caméra).
  target.set(constrain(p.x, 0, CONFIG.world.width), constrain(p.y, 0, CONFIG.world.height));
}

// Un mouvement au-dessus du panneau superposé ne doit jamais déplacer la cible ; ni sur la mini-carte.
function mouseMoved(event) {
  if (event?.target !== gameCanvas.elt) return;
  pointerInside = true;
  if (!minimap.contains(mouseX, mouseY)) aimAtMouse();
}
function mouseDragged(event) { mouseMoved(event); }

// Molette sur le pré : zoom autour du point sous la souris ; la page ne défile pas.
function mouseWheel(event) {
  if (event?.target !== gameCanvas.elt) return;
  cam.zoomAt(-Math.sign(event.delta), mouseX, mouseY);
  return false;
}

// Fenêtre redimensionnée : le canvas reste plein écran, la caméra et la mini-carte s’adaptent.
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  cam.clamp();
  minimap.layer = null;
  minimap.rebuild(field);
}

function restart() {
  const [dogX, dogY] = season.dogStart();
  placeDogs(); // Le chien contrôlé au départ de la saison, les autres derrière lui.
  sprintRequested = false;
  target.set(dogX + 100, dogY);
  cam.centerOn(dog.pos); // Nouvelle manche : la caméra part du chien.
  buildHerd();
  paused = false;
  // Nouvelle manche : la carte de départ revient, la simulation attend « Commencer ».
  started = false;
  ui.showIntro(season);
}

function keyPressed(event) {
  // Préserver la saisie et la navigation native par TAB dans le panneau.
  const tag = event?.target?.tagName;
  if (['SELECT', 'TEXTAREA'].includes(tag) ||
      (tag === 'INPUT' && !['range', 'checkbox'].includes(event.target.type))) return;
  if (keyCode === TAB && ['INPUT', 'BUTTON', 'SUMMARY'].includes(tag)) return;
  if (keyCode === TAB) { debugView.hold(true); return false; }
  if (keyCode === SHIFT) { sprintRequested = true; return; }
  if (event?.repeat) return;
  // Touches 1 à 4 : une saison directement (printemps, été, automne, hiver), troupeau complet.
  const digit = ['1', '2', '3', '4'].indexOf(key);
  if (digit >= 0) { playSeason(CONFIG.campaign.order[digit]); return false; }
  // Accueil ou bilan affiché : les autres touches de jeu attendent.
  if (ui.overlayVisible()) return;
  // Espace : « Commencer » sur la carte de départ, sinon aboiement, sauf sur un bouton ou le
  // titre du panneau (Espace les active).
  if (key === ' ') {
    if (['BUTTON', 'SUMMARY'].includes(tag)) return;
    if (!started) startRound(); else bark();
    return false; // Empêche le défilement de la page.
  }
  if (key.toLowerCase() === 'd') { debugView.toggle(); ui.refresh(); }
  if (key.toLowerCase() === 'p') paused = !paused;
  if (key.toLowerCase() === 'r') restart();
}

function keyReleased() {
  if (keyCode === SHIFT) sprintRequested = false;
  if (keyCode === TAB) { debugView.hold(false); return false; }
}
