const vehicles = [];
const targets = [];
const particles = [];
let glow;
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
const followingBehaviors = [arriveBehavior, separationBehavior];
const huntingBehaviors = [pursueBehavior, separationBehavior];
const roamingBehaviors = [randomWalkBehavior, separationBehavior];

const SCENARIO_DESCRIPTIONS = {
  1: "Les vaisseaux suivent la souris avec arrive et gardent leurs distances avec separation. Les cibles errent sans fuir et perdent une vie si un vaisseau les touche.",
  2: "Les vaisseaux ignorent la souris. Ils changent de direction au hasard à intervalle fixe (4 s par défaut) et foncent avec pursue sur la première cible qu’ils voient. Les cibles errent sans fuir.",
  3: "Comme le scénario 2, mais les cibles fuient avec evade tant que leur endurance le permet, jusqu’à la distance de sécurité.",
};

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
};

// Les fichiers audio sont chargés avant setup().
function preload() {
  sounds = new SoundManager();
}

function setup() {
  createCanvas(CONFIG.canvas.width, CONFIG.canvas.height).parent("scene");
  debugToggle = document.getElementById("debug");
  muteToggle = document.getElementById("mute");
  glow = new RainbowGlow(width / 2, height / 2);
  mouseTarget = createVector(width / 2, height / 2);
  arriveBehavior.target = mouseTarget;
  bindScenario();
  bindSettings();
  bindSound();
  restart();
}

// Le menu déroulant choisit le scénario. Le changement conserve l'état des cibles.
function bindScenario() {
  scenarioSelect = document.getElementById("scenario");
  const description = document.getElementById("scenario-description");
  function sync() {
    CONFIG.scenario = Number(scenarioSelect.value);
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
    const vehicle = new Vehicle(width / 4, height / 2, CONFIG.ships.color);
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
}

function placeVehicle(vehicle, index) {
  vehicle.pos.set(index === 0 ? width / 4 : random(vehicle.r, width - vehicle.r),
    index === 0 ? height / 2 : random(vehicle.r, height - vehicle.r));
  vehicle.vel.set(index === 0 ? 1 : cos(index), index === 0 ? 0 : sin(index)).limit(vehicle.maxSpeed);
  vehicle.acc.set(0, 0);
  vehicle.wanderTheta = -Math.PI / 2;
}

// Touche R : remet la flotte en place et recrée la population de cibles demandée.
function restart() {
  kills = 0;
  particles.length = 0;
  targets.length = 0;
  resizeFleet(CONFIG.ships.count);
  vehicles.forEach((vehicle, index) => placeVehicle(vehicle, index));
  resizeTargets(CONFIG.targets.count);
}

function explode(target) {
  for (let index = 0; index < CONFIG.particles.count; index++) {
    particles.push(new Particle(target.pos.x, target.pos.y, target.color, target.r));
  }
}

function draw() {
  // Les durées (endurance, invulnérabilité, particules) sont en secondes.
  const dt = deltaTime / 1000;
  background(CONFIG.canvas.background);
  showGlow();
  decide(dt);
  move(dt);
  resolveContacts();
  render();
}

function showGlow() {
  // La cible souris garde sa dernière position quand le pointeur quitte le canvas.
  if (mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) {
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
  for (const target of targets) {
    target.applyBehaviors(vehicles, dt, scenario === 3);
    if (target.startedFleeing) sounds.play("flee");
  }
  const weights = CONFIG.ships.weights;
  arriveBehavior.weight = weights.arrive;
  pursueBehavior.weight = weights.pursue;
  randomWalkBehavior.weight = weights.randomWalk;
  separationBehavior.weight = weights.separation;
  for (const vehicle of vehicles) {
    applyShipSettings(vehicle);
    if (scenario === 1) {
      vehicle.applyBehaviors(followingBehaviors);
      continue;
    }
    vehicle.updateRandomDirection(dt);
    pursueBehavior.target = vehicle.findNearest(targets);
    vehicle.applyBehaviors(pursueBehavior.target ? huntingBehaviors : roamingBehaviors);
  }
}

// 2. Déplacements.
function move(dt) {
  for (const vehicle of vehicles) {
    vehicle.update();
    vehicle.edges();
  }
  for (const target of targets) target.update();
  for (const particle of particles) particle.update(dt);
}

// 3. Contacts : un vaisseau touche une cible quand distance(centres) < rayon de la cible.
// Un seul impact par cible et par image. Le parcours inverse permet de retirer
// les mortes sans sauter de cible.
function resolveContacts() {
  for (let index = targets.length - 1; index >= 0; index--) {
    const target = targets[index];
    if (target.invulnerable || !target.findNearest(vehicles, target.r)) continue;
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
  for (let index = particles.length - 1; index >= 0; index--) {
    if (particles[index].dead) particles.splice(index, 1);
  }
}

// 4. Rendu : cibles, particules puis vaisseaux au premier plan.
function render() {
  const debug = debugToggle.checked;
  if (CONFIG.scenario === 1) {
    // Repère en croix de la cible suivie par les vaisseaux.
    push();
    stroke("#a5ec9c");
    line(mouseTarget.x - 7, mouseTarget.y, mouseTarget.x + 7, mouseTarget.y);
    line(mouseTarget.x, mouseTarget.y - 7, mouseTarget.x, mouseTarget.y + 7);
    pop();
  }
  for (const target of targets) {
    if (debug) target.showDebug();
    target.show();
  }
  for (const particle of particles) particle.show();
  for (const vehicle of vehicles) {
    if (debug) vehicle.showDebug();
    vehicle.show();
  }
}

function keyPressed(event) {
  if (event.repeat || event.ctrlKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  if (key === CONFIG.keys.debug) debugToggle.checked = !debugToggle.checked;
  else if (key === CONFIG.keys.restart) restart();
  else if (key === CONFIG.keys.mute) setMuted(!CONFIG.sound.muted);
}
