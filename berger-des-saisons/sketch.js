// Étape 9 : accueil, l’année du berger (les quatre saisons à la suite, troupeau = survivants de la
// saison précédente), choix d’une saison (touches 1 à 4), fondus et bilan de fin d’année.
// Chaque saison : chien piloté à la souris, troupeau mené par le bélier, enclos à clôture solide,
// obstacles, fleurs, aboiement, carte de départ, victoire ; en été, sentier (follow), pont en file
// indienne, rivière et abeilles ; en automne, loups ; en hiver, glace, vent, congères, nuit et loup
// solitaire. Décor animé commun : arbres, bergerie et fumée, météo.
let dog, target, debugView, ui, field, gameCanvas, ram, enclosure, round, season, campaign;
let started = false; // La simulation et le chronomètre attendent « Commencer ».
let placementProblem = null; // Message au joueur si le troupeau ne tient pas dans le pré (manche bloquée).
const herd = []; // Tout le troupeau (bélier, moutons, agneaux) : tableau stable partagé.
const sheep = []; // Moutons adultes, suiveurs du bélier et mères possibles des agneaux.
const lambs = [];
const obstacles = []; // Tous les Obstacle évités par avoidCorrige : piquets, buissons, obstacles du joueur.
const flowers = []; // Fleurs du pré.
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

function setup() {
  gameCanvas = createCanvas(CONFIG.width, CONFIG.height);
  gameCanvas.parent('terrain');
  pixelDensity(1);
  frameRate(60);
  target = createVector(310, height * 0.58);
  dog = new Dog(210, height * 0.58, target);
  enclosure = new Enclosure(CONFIG.enclosure);
  campaign = new Campaign(); // Inactive tant que « L’année du berger » n’est pas choisie.
  // Le clic droit pose ou retire un obstacle : pas de menu contextuel sur le terrain.
  gameCanvas.elt.addEventListener('contextmenu', event => event.preventDefault());
  debugView = new DebugView();
  field = createGraphics(width, height);
  // Saison de départ : le printemps, ou celle de l’adresse (« ?saison=ete », « automne » ou « hiver »).
  const asked = new URLSearchParams(location.search).get('saison');
  setSeason(Season.create({ ete: 'summer', automne: 'autumn', hiver: 'winter' }[asked] || 'spring'), false);
  const [dogX, dogY] = season.dogStart();
  dog.pos.set(dogX, dogY);
  target.set(dogX + 100, dogY);
  ui = new UI(dog, debugView);
  // Accueil, sauf si l’adresse demande une saison : on arrive alors directement sur sa carte de départ.
  if (asked) ui.showIntro(season); else ui.showWelcome();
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
  obstacles.length = 0;
  obstacles.push(...enclosure.posts);
  // Buissons centrés sur les 4 coins : avoidCorrige en éloigne les animaux, là où boundaries
  // du cours ne corrige qu’un axe (le test sur y remplace celui sur x).
  // Solides (étape 9) : avec keepInField, un animal poussé dans un coin y restait coincé, et deux
  // animaux ramenés au même point du coin faisaient diviser la séparation par zéro (mesuré).
  for (const [cx, cy] of [[0, 0], [width, 0], [0, height], [width, height]]) {
    const bush = new Bush(cx, cy, CONFIG.corners.radius, CONFIG.corners.color);
    bush.solid = true;
    obstacles.push(bush);
  }
  // Deux buissons bouchent la bande étroite derrière l’enclos (aucun animal coincé hors de portée du chien) ;
  // avec la contrainte keepInField, elle devient inaccessible.
  for (const [bx, by] of CONFIG.corners.backStrip) {
    const bush = new Bush(bx, by, CONFIG.corners.backStripRadius, CONFIG.corners.color);
    bush.solid = true;
    obstacles.push(bush);
  }
  obstacles.push(...season.extraObstacles());
  season.drawBackground(field);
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
  ui.fade();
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
  campaign.record({ key: season.key, name: season.name, saved: enclosure.pennedCount(), lost: season.losses || 0, time: round.elapsed, stars },
    { sheep: sheep.length, lambs: lambs.length });
}

// Position de départ tirée dans le pré, à l’écart des animaux déjà placés et de l’enclos.
// Échantillonnage du placement initial seulement, pas un algorithme de pilotage.
function freeSpot(minX, maxX, minY, maxY, disk = null) {
  // Placement initial uniquement : aucun changement des forces de Reynolds.
  const valid = (x, y) => x >= 20 && x <= width - 20 && y >= 20 && y <= height - 20 &&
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
    x = random(70, width - 70);
    y = random(70, height - 70);
    if (!enclosure.overlapsCircle(createVector(x, y), 10, 40) && !insideObstacle(x, y, 20) && season.allowsSpot(x, y)) break;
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
  if (enclosure.overlapsCircle(here, r, c.enclosureMargin)) return 'refused';
  const obstacle = new Obstacle(x, y, r, c.color);
  obstacle.placedByPlayer = true;
  obstacles.push(obstacle);
  return 'added';
}

function clearPlayerObstacles() {
  for (const o of playerObstacles()) obstacles.splice(obstacles.indexOf(o), 1);
}

// Aboiement : onde visible depuis le chien ; chaque animal libre dans le rayon panique.
// Ignoré pendant la recharge. Retourne vrai si le chien a aboyé.
function bark() {
  if (dog.barkCooldown > 0) return false;
  dog.barkCooldown = CONFIG.bark.cooldownSeconds;
  waves.push(new BarkWave(dog.pos.x, dog.pos.y));
  for (const animal of herd) {
    if (!animal.penned && animal.pos.dist(dog.pos) < CONFIG.bark.radius) animal.startPanic();
  }
  season.onBark(dog.pos); // En automne, les loups proches fuient.
  return true;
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
  if (mouseButton === RIGHT) rightClick(mouseX, mouseY);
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
  herd.length = 0;
  sheep.length = 0;
  lambs.length = 0;
  enclosure.reset();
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
  dog.prepare(dt, sprintRequested);
  // Propagation en deux passes : chaque mouton lit la peur de ses voisins à l’image précédente,
  // pour que le résultat ne dépende pas de l’ordre du tableau.
  for (const animal of herd) { animal.fearPrev = animal.fear; animal.threatPrev = animal.threat; }
  for (const wave of waves) wave.tick(dt);
  for (let i = waves.length - 1; i >= 0; i--) if (waves[i].finished()) waves.splice(i, 1);
  season.updateRam(ram);
  // Le bélier se prépare d’abord : les suiveurs lisent ensuite sa zone avant et sa place.
  for (const animal of herd) animal.prepare(dt);
  // Toutes les forces sont calculées AVANT le déplacement du moindre agent.
  // Ainsi chaque mouton voit le même état du troupeau et la même position du chien.
  dog.applyBehaviors();
  for (const animal of herd) animal.applyBehaviors();
  const before = herd.map(a => a.pos.copy());
  dog.update();
  for (const animal of herd) animal.update();
  // Dernier recours après l’intégration : aucun animal ne traverse un piquet de la clôture.
  // Piquets, garde-corps, roseaux, barrière : aussi pour les loups, tenus de plus hors de l’enclos.
  enclosure.resolvePostCollisions([...herd, ...season.predators()], obstacles.filter(o => o.solid));
  for (const wolf of season.predators()) enclosure.keepOut(wolf);
  for (const animal of [dog, ...herd]) enclosure.keepInField(animal); // Jamais hors du pré (bande derrière l’enclos).
  // Le bélier n’entre dans l’enclos que poussé par le chien : tant que le chien n’est pas dans son
  // rayon de peur, la même contrainte que pour les loups le garde dehors. Sans chien, pas de victoire.
  if (!ram.penned && ram.pos.dist(dog.pos) >= CONFIG.sheep.fearRadius * ram.traits.fearRadius) enclosure.keepOut(ram);
  // Le cap est un état de simulation, le rendu ne le modifie pas.
  for (const animal of [dog, ...herd]) {
    if (animal.vel.magSq() > 0.001) animal.heading = animal.vel.heading();
  }
  // Commutation : un animal entré dans l’enclos reçoit une place et n’en ressort plus.
  herd.forEach((animal, i) => {
    if (!animal.penned && enclosure.contains(animal.pos)) {
      // Contrôle : l’animal venait-il de la porte ou a-t-il franchi un mur ?
      entries[enclosure.inGate(before[i]) || enclosure.inGate(animal.pos) ? 'gate' : 'wall']++;
      const place = enclosure.assignPlace(animal);
      if (place) animal.enterEnclosure(place);
    }
  });
  season.update(dt);
  round.tick(dt, season.isWon(enclosure.pennedCount(), herd.length), season.isLost());
  if (round.won && !round.reported) { round.reported = true; seasonWon(); }
}

function draw() {
  image(field, 0, 0);
  season.showGround(); // Reflets de la glace en hiver.
  // Les méthodes copiées dessinent encore leur debug lors du calcul des forces.
  const dt = Math.min(deltaTime / 1000, 0.1);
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
  enclosure.show();
  for (const flower of flowers) flower.show();
  // Planches et piquets d’abord (les planches passent sous les têtes), puis les autres obstacles.
  for (const obstacle of obstacles) if (obstacle instanceof Post) obstacle.show();
  for (const obstacle of obstacles) if (!(obstacle instanceof Post)) obstacle.show();
  for (const animal of herd) animal.show();
  for (const wave of waves) wave.show();
  dog.show();
  season.show(); // Pétales, feuilles, abeilles, loups au-dessus des animaux.
  season.showNight(); // Nuit de l’hiver (jamais en vision IA).
  season.scenery.showWeather(); // Pluie, neige, brouillard : la neige reste visible dans la nuit.
  season.scenery.showSmoke(); // Fumée de la bergerie, visible même la nuit.
  for (const animal of herd) debugView.show(animal);
  debugView.show(dog);
  ui.update(paused);
}

// p5 convertit les coordonnées du canvas affiché vers le repère logique 1280 × 720.
// Un mouvement au-dessus du panneau superposé ne doit jamais déplacer la cible.
function mouseMoved(event) {
  if (event?.target !== gameCanvas.elt) return;
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) target.set(mouseX, mouseY);
}
function mouseDragged(event) { mouseMoved(event); }

function restart() {
  const [dogX, dogY] = season.dogStart();
  dog.pos.set(dogX, dogY);
  dog.vel.set(0, 0);
  dog.acc.set(0, 0);
  dog.heading = 0;
  dog.endurance = 1;
  dog.exhausted = false;
  dog.sprinting = false;
  sprintRequested = false;
  target.set(dogX + 100, dogY);
  dog.behaviors.lastForces.clear();
  dog.barkCooldown = 0;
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
