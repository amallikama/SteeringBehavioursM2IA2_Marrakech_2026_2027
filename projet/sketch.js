const vehicles = [];
const targets = [];
const particles = [];
const snowflakes = [];
const sprayParticles = [];
let glow;
let piste;
let skierSvg = null;
let scenery;
const obstacles = [];
let player;
let race;
// Coureurs de l'image courante : les skieurs IA, plus le joueur au scénario 5.
let racers = vehicles;
let trackProbe;
let effectsToggle;
let mouseInCanvas = false;
let path;
let totalLaps = 0;
let lapProjection;
let sounds;
let debugToggle;
let muteToggle;
let scenarioSelect;
let mouseTarget;
let kills = 0;

// Combinaisons des vaisseaux. separation reçoit la flotte entière comme voisins.
// Scénario 1 : arrive vers la souris.
// Scénarios 2 et 3 : pursue vers la cible détectée la plus proche, marche
// aléatoire sans cible.
const arriveBehavior = { name: "arrive", target: null, weight: 1 };
const pursueBehavior = { name: "pursue", target: null, weight: 1 };
const randomWalkBehavior = { name: "randomWalk", target: null, weight: 1 };
const separationBehavior = { name: "separation", target: vehicles, weight: 1 };
const followBehavior = { name: "follow", target: null, weight: 1 };
const avoidBehavior = { name: "avoid", target: obstacles, weight: 1 };
const followingBehaviors = [arriveBehavior, separationBehavior];
// Circuit (scénarios 4 et 5) : follow + avoid + separation, et pursue au scénario 5
// quand une cible est détectée.
const racingBehaviors = [followBehavior, avoidBehavior, separationBehavior];
const racingHuntBehaviors = [followBehavior, pursueBehavior, avoidBehavior, separationBehavior];
const huntingBehaviors = [pursueBehavior, separationBehavior];
const roamingBehaviors = [randomWalkBehavior, separationBehavior];

const SCENARIO_DESCRIPTIONS = {
  1: "Les vaisseaux suivent la souris avec arrive et gardent leurs distances avec separation. Les cibles errent sans fuir et perdent une vie si un vaisseau les touche.",
  2: "Les vaisseaux ignorent la souris. Ils changent de direction au hasard à intervalle fixe (4 s par défaut) et foncent avec pursue sur la première cible qu’ils voient. Les cibles errent sans fuir.",
  3: "Comme le scénario 2, mais les cibles fuient avec evade tant que leur endurance le permet, jusqu’à la distance de sécurité.",
  4: "Les skieurs suivent le circuit fermé avec follow, évitent les sapins avec avoid et gardent leurs distances avec separation. Chaque passage de la ligne en damier ajoute un tour. Un clic pose un nouveau sapin. Les cibles sont mises en pause.",
  5: "Course : guidez votre skieur magenta à la souris (arrive) et bouclez les tours avant les skieurs IA. Hors de la piste, la neige profonde divise la vitesse par 2. Les IA suivent le circuit, évitent les sapins et foncent sur les cibles proches, qui fuient. R relance la course.",
};

// Les scénarios 4 et 5 se déroulent sur le circuit.
function onCircuit() {
  return CONFIG.scenario >= 4;
}

// Propriétés de Vehicle recopiées depuis CONFIG.ships à chaque image.
const SHIP_SETTINGS = [
  "maxSpeed", "maxForce", "r", "detectionRadius", "separationRadius",
  "brakingRadius", "directionPeriod", "predictionFrames",
];

// Curseurs dont le changement demande plus qu'une écriture dans CONFIG.
const SETTING_ACTIONS = {
  "ships.count": count => resizeFleet(count),
  "targets.count": count => resizeTargets(count),
  "sound.musicVolume": () => sounds.applyVolumes(),
  "snow.count": count => resizeSnow(count),
  "race.laps": () => { if (CONFIG.scenario === 5) startRace(); },
};

// Les fichiers audio et le sprite du skieur sont chargés avant setup().
// Si le sprite manque, le rappel d'échec laisse le skieur en forme géométrique.
function preload() {
  sounds = new SoundManager();
  loadStrings(CONFIG.skier.sprite, lines => { skierSvg = lines.join("\n"); }, () => { skierSvg = null; });
}

function setup() {
  const canvas = createCanvas(CONFIG.canvas.width, CONFIG.canvas.height).parent("scene");
  // Clic sur le canvas uniquement (pas sur le panneau) : nouveau sapin sur le circuit.
  canvas.mousePressed(addObstacleAtMouse);
  debugToggle = document.getElementById("debug");
  muteToggle = document.getElementById("mute");
  Skier.prepareSprites(skierSvg, [...CONFIG.skier.palette, CONFIG.player.color]);
  player = new Player(0, 0);
  race = new Race();
  trackProbe = createVector();
  piste = createPiste();
  path = new Path(CONFIG.path.points, CONFIG.path.reference, CONFIG.path.radius);
  scenery = new Scenery(path);
  followBehavior.target = path;
  lapProjection = createVector();
  glow = new RainbowGlow(width / 2, height / 2);
  mouseTarget = createVector(width / 2, height / 2);
  arriveBehavior.target = mouseTarget;
  bindScenario();
  bindSettings();
  bindSound();
  bindWinterEffects();
  restart();
}

// Piste enneigée pré-rendue : dégradé bleu clair vers blanc et fines lignes de damage.
function createPiste() {
  const settings = CONFIG.winter;
  const buffer = createGraphics(width, height);
  const context = buffer.drawingContext;
  const gradient = context.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, settings.pisteTop);
  gradient.addColorStop(1, settings.pisteBottom);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);
  buffer.stroke(80, 120, 170, 255 * settings.groomingAlpha);
  buffer.strokeWeight(1);
  for (let y = 4; y < height; y += 6) {
    buffer.line(0, y + sin(y * 0.01) * 6, width, y + sin(y * 0.01 + 2) * 6);
  }
  return buffer;
}

// La case des effets d'hiver coupe la neige, les traces et les gerbes (performance).
function bindWinterEffects() {
  effectsToggle = document.getElementById("winter-effects");
  effectsToggle.checked = CONFIG.winter.effects;
  effectsToggle.addEventListener("change", () => {
    CONFIG.winter.effects = effectsToggle.checked;
    if (!CONFIG.winter.effects) sprayParticles.length = 0;
  });
}

function resizeSnow(count) {
  if (count < snowflakes.length) snowflakes.length = count;
  while (snowflakes.length < count) snowflakes.push(new Snowflake());
}

// Le menu déroulant choisit le scénario. Le changement conserve l'état des cibles.
function bindScenario() {
  scenarioSelect = document.getElementById("scenario");
  const description = document.getElementById("scenario-description");
  function sync() {
    CONFIG.scenario = Number(scenarioSelect.value);
    // Sur le circuit, les skieurs partent de la grille et le comptage des tours
    // repart de zéro. Au scénario 5, une nouvelle course commence.
    if (CONFIG.scenario === 5) startRace();
    else vehicles.forEach((vehicle, index) => placeVehicle(vehicle, index));
    description.textContent = SCENARIO_DESCRIPTIONS[CONFIG.scenario];
  }
  scenarioSelect.value = CONFIG.scenario;
  scenarioSelect.addEventListener("change", sync);
  sync();
}

// Le son démarre à la première interaction, comme l'exigent les navigateurs.
function bindSound() {
  muteToggle.checked = CONFIG.sound.muted;
  muteToggle.addEventListener("change", () => setMuted(muteToggle.checked));
  const hint = document.getElementById("sound-hint");
  function startAudio() {
    document.removeEventListener("pointerdown", startAudio);
    document.removeEventListener("keydown", startAudio);
    hint.hidden = true;
    sounds.start();
  }
  document.addEventListener("pointerdown", startAudio);
  document.addEventListener("keydown", startAudio);
}

function setMuted(muted) {
  CONFIG.sound.muted = muted;
  muteToggle.checked = muted;
  sounds.applyVolumes();
}

// Chaque curseur data-config="groupe.cle" reçoit sa valeur initiale de CONFIG,
// puis y écrit sa nouvelle valeur. CONFIG reste la seule source des défauts.
function bindSettings() {
  for (const slider of document.querySelectorAll("input[data-config]")) {
    const path = slider.dataset.config.split(".");
    const key = path.pop();
    const group = path.reduce((object, name) => object[name], CONFIG);
    const output = document.querySelector(`output[for="${slider.id}"]`);
    const action = SETTING_ACTIONS[slider.dataset.config];
    slider.value = group[key];
    output.value = slider.value;
    slider.addEventListener("input", () => {
      group[key] = slider.valueAsNumber;
      output.value = slider.value;
      if (action) action(group[key]);
    });
  }
}

function applyShipSettings(vehicle) {
  for (const property of SHIP_SETTINGS) vehicle[property] = CONFIG.ships[property];
}

function resizeFleet(count) {
  if (count < vehicles.length) vehicles.length = count;
  while (vehicles.length < count) {
    const vehicle = new Skier(width / 4, height / 2, vehicles.length);
    applyShipSettings(vehicle);
    placeVehicle(vehicle, vehicles.length);
    vehicles.push(vehicle);
  }
}

function resizeTargets(count) {
  if (count < targets.length) targets.length = count;
  while (targets.length < count) targets.push(new Target());
  syncCounters();
}

// Le curseur indique la population vivante : une mort ne recrée pas de cible.
function syncCounters() {
  document.getElementById("target-count").value = targets.length;
  document.querySelector('output[for="target-count"]').value = targets.length;
  document.getElementById("targets-alive").value = targets.length;
  document.getElementById("targets-killed").value = kills;
  document.getElementById("laps-total").value = totalLaps;
}

// Sur le circuit, grille de départ derrière la ligne : deux files décalées, un
// skieur tous les 45 px au plus (moins s'il faut répartir toute la flotte sur le
// circuit), lancé dans le sens de la course. Ailleurs, position
// aléatoire (le premier au quart gauche du canvas).
// Au scénario 5, départ arrêté : vitesse nulle, skieurs tournés vers la course,
// et le joueur occupe la place CONFIG.player.gridSlot sur la grille.
function placeVehicle(vehicle, index) {
  if (path && onCircuit()) {
    const racing = CONFIG.scenario === 5;
    const count = CONFIG.ships.count + (racing ? 1 : 0);
    const playerSlot = Math.min(CONFIG.player.gridSlot, vehicles.length);
    let slot = index;
    if (racing) slot = vehicle === player ? playerSlot : index + (index >= playerSlot ? 1 : 0);
    const spacing = Math.min(45, (path.length - 80) / Math.max(1, count));
    const along = path.startDistance - 40 - slot * spacing;
    path.pointAt(along, vehicle.pos);
    const tangent = path.tangentAt(along, createVector());
    const lateral = (slot % 2 === 0 ? 1 : -1) * path.radius * 0.4;
    vehicle.pos.add(-tangent.y * lateral, tangent.x * lateral);
    vehicle.vel.set(tangent).mult(racing ? 0 : 2);
    vehicle.lastHeading = tangent.heading();
  } else {
    vehicle.pos.set(index === 0 ? width / 4 : random(vehicle.r, width - vehicle.r),
      index === 0 ? height / 2 : random(vehicle.r, height - vehicle.r));
    vehicle.vel.set(index === 0 ? 1 : cos(index), index === 0 ? 0 : sin(index)).limit(vehicle.maxSpeed);
  }
  vehicle.acc.set(0, 0);
  vehicle.wanderTheta = -Math.PI / 2;
  vehicle.laps = 0;
  vehicle.lapProgress = null;
  vehicle.lapCheckpoint = false;
  vehicle.passedStart = false;
  vehicle.raceDistance = 0;
  vehicle.finishTime = null;
}

// Nouvelle course : grille de départ, compte à rebours, tours remis à zéro.
function startRace() {
  totalLaps = 0;
  vehicles.forEach((vehicle, index) => placeVehicle(vehicle, index));
  player.applySettings();
  placeVehicle(player, 0);
  race.reset();
  syncCounters();
}

// Touche R : remet la flotte en place et recrée la population de cibles demandée.
function restart() {
  kills = 0;
  totalLaps = 0;
  particles.length = 0;
  sprayParticles.length = 0;
  targets.length = 0;
  resizeFleet(CONFIG.ships.count);
  vehicles.forEach((vehicle, index) => placeVehicle(vehicle, index));
  resizeTargets(CONFIG.targets.count);
  resizeSnow(CONFIG.snow.count);
  resetObstacles();
  if (CONFIG.scenario === 5) startRace();
}

// Trois sapins posés sur la piste, au milieu de segments droits, décalés sur le
// côté pour laisser un passage.
function resetObstacles() {
  obstacles.length = 0;
  const point = createVector();
  const tangent = createVector();
  for (const { segment, t, offset } of CONFIG.obstacles.initial) {
    const distance = path.cumulative[segment] + t * path.segmentLengths[segment];
    path.pointAt(distance, point);
    path.tangentAt(distance, tangent);
    const lateral = offset * path.radius;
    obstacles.push(new Obstacle(point.x - tangent.y * lateral, point.y + tangent.x * lateral));
  }
}

// Clic sur le canvas aux scénarios 4 et 5 : nouveau sapin sous le pointeur.
// La position vient de l'événement, car mouseX n'est pas encore à jour quand
// l'écouteur du canvas s'exécute ; le canvas peut aussi être réduit par le CSS.
// Au-delà de maxCount, le plus ancien sapin ajouté disparaît.
function addObstacleAtMouse(event) {
  if (!onCircuit()) return;
  const box = event.target.getBoundingClientRect();
  const x = (event.clientX - box.left) * width / box.width;
  const y = (event.clientY - box.top) * height / box.height;
  obstacles.push(new Obstacle(x, y));
  if (obstacles.length > CONFIG.obstacles.maxCount) obstacles.splice(CONFIG.obstacles.initial.length, 1);
}

function explode(target) {
  for (let index = 0; index < CONFIG.particles.count; index++) {
    particles.push(new Particle(target.pos.x, target.pos.y, target.color, target.r));
  }
}

function draw() {
  // Les durées (endurance, invulnérabilité, particules) sont en secondes.
  const dt = deltaTime / 1000;
  mouseInCanvas = mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height;
  racers = CONFIG.scenario === 5 ? [player, ...vehicles] : vehicles;
  if (onCircuit()) scenery.showBackground();
  else image(piste, 0, 0);
  showGlow();
  decide(dt);
  move(dt);
  resolveContacts();
  render();
}

function showGlow() {
  // La cible souris garde sa dernière position quand le pointeur quitte le canvas.
  if (mouseInCanvas) {
    glow.pos.set(mouseX, mouseY);
    mouseTarget.set(mouseX, mouseY);
  }
  glow.radius = CONFIG.glow.radius;
  glow.opacity = CONFIG.glow.opacity / 100;
  glow.colorSpeed = CONFIG.glow.colorSpeed;
  glow.update();
  glow.show();
}

// 1. Décisions : tous les agents perçoivent les positions du début de l'image.
function decide(dt) {
  const scenario = CONFIG.scenario;
  const racing = onCircuit();
  path.radius = CONFIG.path.radius;
  // Au scénario 4, les cibles sont en pause. Elles fuient aux scénarios 3 et 5.
  for (const target of scenario === 4 ? [] : targets) {
    target.applyBehaviors(racers, dt, scenario === 3 || scenario === 5);
    if (target.startedFleeing) sounds.play("flee");
  }
  const weights = CONFIG.ships.weights;
  arriveBehavior.weight = weights.arrive;
  followBehavior.weight = weights.follow;
  avoidBehavior.weight = weights.avoid;
  pursueBehavior.weight = weights.pursue;
  randomWalkBehavior.weight = weights.randomWalk;
  separationBehavior.weight = weights.separation;
  separationBehavior.target = racers;
  // Départ arrêté : avant le GO, aucun coureur ne reçoit de force.
  const frozen = scenario === 5 && !race.running;
  if (scenario === 5 && !frozen) {
    player.applySettings();
    applyDeepSnow(player);
    player.applyBehaviors(mouseTarget);
  }
  for (const vehicle of vehicles) {
    applyShipSettings(vehicle);
    if (frozen) continue;
    if (scenario === 1) {
      vehicle.applyBehaviors(followingBehaviors);
      continue;
    }
    if (racing) {
      applyDeepSnow(vehicle);
      pursueBehavior.target = scenario === 5 ? vehicle.findNearest(targets) : null;
      vehicle.applyBehaviors(pursueBehavior.target ? racingHuntBehaviors : racingBehaviors);
      continue;
    }
    vehicle.updateRandomDirection(dt);
    pursueBehavior.target = vehicle.findNearest(targets);
    vehicle.applyBehaviors(pursueBehavior.target ? huntingBehaviors : roamingBehaviors);
  }
  if (CONFIG.winter.effects) {
    const mouse = mouseInCanvas ? mouseTarget : null;
    for (const flake of snowflakes) flake.applyBehaviors(mouse);
  }
}

// Neige profonde : hors de la piste (centre du skieur au-delà du rayon), la
// vitesse maximale est multipliée par offTrackFactor (½). update() borne alors
// la vitesse à cette nouvelle limite.
function applyDeepSnow(vehicle) {
  vehicle.offTrack = path.closest(vehicle.pos, trackProbe).distance > path.radius;
  if (vehicle.offTrack) vehicle.maxSpeed *= CONFIG.race.offTrackFactor;
}

// 2. Déplacements.
function move(dt) {
  for (const vehicle of racers) {
    vehicle.update();
    vehicle.edges();
  }
  if (onCircuit()) countLaps(racers);
  if (CONFIG.scenario === 5) race.update(dt, racers, player);
  if (CONFIG.scenario !== 4) for (const target of targets) target.update();
  for (const particle of particles) particle.update(dt);
  for (const vehicle of racers) vehicle.updateSteeringComponents();
  if (!CONFIG.winter.effects) return;
  for (const flake of snowflakes) flake.update();
  for (const grain of sprayParticles) grain.update(dt);
  // Gerbe : les skieurs en virage serré ou en freinage soulèvent de la neige.
  for (const vehicle of racers) {
    if (vehicle.carvingRatio > CONFIG.spray.threshold) vehicle.emitSpray(sprayParticles);
  }
}

// Tours. r = (s − sDépart) mod L est la distance parcourue depuis la ligne de départ,
// où s est la distance le long du circuit jusqu'au point le plus proche du skieur
// et L la longueur du circuit. Franchir la ligne dans le sens de la course fait
// passer r d'une valeur proche de L à une valeur proche de 0. Un tour ne compte
// que si le skieur est passé par la mi-parcours (point de contrôle entre 0,4 L et
// 0,6 L) depuis le dernier tour : des allers-retours sur la ligne ne comptent pas,
// et le premier passage depuis la position de départ non plus.
// Distance de course (classement) : laps × L + r une fois la ligne franchie au
// départ, r − L avant (le skieur est encore derrière la ligne, sur la grille).
function countLaps(list) {
  const length = path.length;
  for (const vehicle of list) {
    const { along } = path.closest(vehicle.pos, lapProjection);
    const progress = (((along - path.startDistance) % length) + length) % length;
    if (vehicle.lapProgress === null) {
      vehicle.lapCheckpoint = false;
    } else if (vehicle.lapProgress > 0.75 * length && progress < 0.25 * length) {
      if (vehicle.lapCheckpoint) {
        vehicle.laps++;
        totalLaps++;
        syncCounters();
      }
      vehicle.passedStart = true;
      vehicle.lapCheckpoint = false;
    }
    if (progress > 0.4 * length && progress < 0.6 * length) vehicle.lapCheckpoint = true;
    vehicle.lapProgress = progress;
    vehicle.raceDistance = vehicle.laps * length + (vehicle.passedStart ? progress : progress - length);
  }
}

// Retire les éléments morts en place, en conservant l'ordre, sans splice répété.
function removeDead(list) {
  let kept = 0;
  for (const item of list) if (!item.dead) list[kept++] = item;
  list.length = kept;
}

// 3. Contacts : un vaisseau touche une cible quand distance(centres) < rayon de la cible.
// Un seul impact par cible et par image. Le parcours inverse permet de retirer
// les mortes sans sauter de cible.
function resolveContacts() {
  // Au scénario 4, les cibles sont en pause : aucun contact n'est testé.
  const start = CONFIG.scenario === 4 ? -1 : targets.length - 1;
  for (let index = start; index >= 0; index--) {
    const target = targets[index];
    if (target.invulnerable || !target.findNearest(racers, target.r)) continue;
    target.takeHit();
    if (target.health > 0) {
      sounds.play("hit");
    } else {
      sounds.play("death");
      explode(target);
      targets.splice(index, 1);
      kills++;
      syncCounters();
    }
  }
  removeDead(particles);
  removeDead(sprayParticles);
}

// 4. Rendu, du fond vers l'avant : traces, flocons lointains, cibles, explosions,
// gerbes, skieurs, puis flocons proches. La profondeur des flocons donne du relief.
function render() {
  const debug = debugToggle.checked;
  const effects = CONFIG.winter.effects;
  const racing = onCircuit();
  if (racing) {
    path.show();
    scenery.showFlags();
    if (debug) path.showDebug();
  }
  if (effects) {
    const now = millis() / 1000;
    for (const vehicle of racers) vehicle.showTracks(now);
    for (const flake of snowflakes) if (flake.depth < 0.5) flake.show();
  }
  if (CONFIG.scenario === 1) {
    // Repère en croix de la cible suivie par les vaisseaux.
    push();
    stroke(CONFIG.debugColors.behavior);
    strokeWeight(2);
    line(mouseTarget.x - 7, mouseTarget.y, mouseTarget.x + 7, mouseTarget.y);
    line(mouseTarget.x, mouseTarget.y - 7, mouseTarget.x, mouseTarget.y + 7);
    pop();
  }
  for (const target of CONFIG.scenario === 4 ? [] : targets) {
    if (debug) target.showDebug();
    target.show();
  }
  if (racing) {
    for (const obstacle of obstacles) {
      if (debug) obstacle.showDebug();
      obstacle.show();
    }
  }
  for (const particle of particles) particle.show();
  if (effects) for (const grain of sprayParticles) grain.show();
  for (const vehicle of racers) {
    if (debug) vehicle.showDebug();
    vehicle.show();
  }
  if (effects) for (const flake of snowflakes) if (flake.depth >= 0.5) flake.show();
  if (CONFIG.scenario === 5) {
    race.showHud(racers, player);
    race.showCountdown();
    race.showEndScreen(player);
  }
}

function keyPressed(event) {
  if (event.repeat || event.ctrlKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  if (key === CONFIG.keys.debug) debugToggle.checked = !debugToggle.checked;
  else if (key === CONFIG.keys.restart) restart();
  else if (key === CONFIG.keys.mute) setMuted(!CONFIG.sound.muted);
}
