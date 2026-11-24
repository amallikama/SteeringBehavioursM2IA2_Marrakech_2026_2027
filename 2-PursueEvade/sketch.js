let pursuer;
let targets = [];
let sliderVitesseMaxCible;
let debugCheckbox;
let particles = [];
let interceptions = 0;
let interceptionTotal = 0;
let shakeUntil = 0;
let comparison = null;
let clouds = [];
let vapors = [];
let bombers = [];
let missiles = [];

function setup() {
  createCanvas(windowWidth, windowHeight);
  clouds = Array.from({length: CONFIG.cloudCount}, () => new Cloud(random(width), random(height)));
  pursuer = new Attacker(random(width), random(height));
  bombers = [new Bomber(width * 0.55, height * 0.6)];
  sliderVitesseMaxCible = createControl("Vitesse max cible", "targetSpeed", 0, 15, 0.1);
  createControl("Vitesse max attaquant", "attackerSpeed", 0, 20, 0.1);
  createControl("Force max attaquant", "attackerForce", 0, 2, 0.01);
  createControl("Force max cible", "targetForce", 0, 2, 0.01);
  createControl("Rayon de détection cible (px)", "targetDetection", 20, 300, 1);
  createControl("Rayon de détection attaquant (px)", "attackerDetection", 50, 500, 1);
  createControl("Nombre de cibles", "targetCount", 1, 10, 1);
  createControl("Prédiction simple (images)", "predictionFrames", 0, 100, 1);
  createControl("Poids poursuite", "pursuitWeight", 0, 3, 0.01);
  createControl("Poids fuite", "evadeWeight", 0, 3, 0.01);
  createControl("Poids wander", "wanderWeight", 0, 3, 0.01);
  createControl("Boost vitesse fuite", "escapeSpeedBoost", 1, 3, 0.1);
  createControl("Boost force fuite", "escapeForceBoost", 1, 4, 0.1);
  createControl("Détection bombardier (px)", "bomberDetection", 50, 700, 1);
  createControl("Intervalle des largages (s)", "bomberFireInterval", 0.3, 5, 0.1);
  debugCheckbox = document.getElementById("debug");
  debugCheckbox.checked = CONFIG.debug;
  debugCheckbox.addEventListener("change", () => { CONFIG.debug = debugCheckbox.checked; });
  const perfectCheckbox = document.getElementById("perfect");
  perfectCheckbox.checked = CONFIG.perfectPursuit;
  perfectCheckbox.addEventListener("change", () => { CONFIG.perfectPursuit = perfectCheckbox.checked; });
  resizeTargets();
  document.getElementById("compare").addEventListener("change", event => {
    CONFIG.comparison = event.target.checked;
    restartComparison();
  });
}

function createControl(labelText, property, minimum, maximum, step) {
  const label = createElement("label", labelText);
  label.parent("sliders");
  label.attribute("for", property);
  const output = createElement("output", String(CONFIG[property]));
  output.attribute("for", property);
  output.parent(label);
  const slider = createSlider(minimum, maximum, CONFIG[property], step);
  slider.id(property);
  slider.parent(label);
  slider.input(() => {
    CONFIG[property] = Number(slider.value());
    output.html(String(CONFIG[property]));
    if (property === "targetCount") resizeTargets();
    if (CONFIG.comparison) restartComparison();
  });
  return slider;
}

function resizeTargets() {
  if (targets.length > CONFIG.targetCount) targets.length = CONFIG.targetCount;
  while (targets.length < CONFIG.targetCount) {
    targets.push(new PlaneTarget(random(width), random(height)));
  }
}

function draw() {
  // 1. Toutes les décisions lisent les positions de la même image.
  if (comparison) comparison.applyBehaviors();
  else pursuer.applyBehaviors(targets);
  for (const candidate of targets) candidate.applyBehaviors(comparison ? null : pursuer);
  for (const bomber of bombers) {
    bomber.applyBehaviors(comparison ? [] : targets);
    const drop = bomber.releaseIfReady();
    if (drop) missiles.push(drop);
  }
  // Aperçu non guidé : F = limit(vitesseDésiréeVersLeBas − vel, maxForce).
  for (const drop of missiles) {
    drop.lastForce.set(0, drop.maxSpeed).sub(drop.vel).limit(drop.maxForce);
    drop.applyForce(drop.lastForce);
  }
  // 2. Intégration, puis contacts. Aucune force ne dépend de l’ordre des dessins.
  for (const candidate of targets) { candidate.update(); candidate.edges(); }
  if (comparison) comparison.update();
  else { pursuer.update(); pursuer.edges(); checkInterceptions(); }

  for (const bomber of bombers) { bomber.update(); bomber.edges(); }
  for (const drop of missiles) drop.update();
  missiles = missiles.filter(drop => millis() - drop.born < CONFIG.dropLifetime && drop.pos.y < height + drop.r);

  // 3. Décor, effets et avions dans un repère commun pour la secousse.
  background(76, 137, 178);
  push();
  if (millis() < shakeUntil) translate(random(-CONFIG.shakeStrength, CONFIG.shakeStrength), random(-CONFIG.shakeStrength, CONFIG.shakeStrength));
  for (const cloud of clouds) { cloud.applyBehaviors(); cloud.update(); cloud.edges(); cloud.show(); }
  vapors = vapors.filter(v => millis() - v.born < v.life);
  for (const vapor of vapors) { vapor.applyBehaviors(); vapor.update(); vapor.show(); }
  for (const candidate of targets) {
    candidate.showShadow();
    candidate.show();
    if (CONFIG.debug) candidate.showDebug();
  }
  for (const bomber of bombers) {
    bomber.showShadow();
    bomber.show();
    if (CONFIG.debug) bomber.showDebug();
  }
  for (const drop of missiles) showDroppedMissile(drop);
  pursuer.showShadow();
  pursuer.showRadar();
  pursuer.show();
  if (!comparison || comparison.perfectTime === null) pursuer.showInterception();
  if (CONFIG.debug) pursuer.showDebug(pursuer.target);
  if (comparison) comparison.show();
  particles = particles.filter(p => millis() - p.born < p.life);
  for (const particle of particles) { particle.applyBehaviors(); particle.update(); particle.show(); }
  pop();

  // Les agents figés après leur mesure n’émettent plus de condensation.
  const planes = [...targets, ...bombers];
  if (!comparison || (!comparison.ended && comparison.perfectTime === null)) planes.push(pursuer);
  if (comparison && !comparison.ended && comparison.simpleTime === null) planes.push(comparison.ghost);
  for (const plane of planes) {
    if (plane.vel.magSq() > 0.1 && millis() - plane.lastTrail >= CONFIG.trailInterval) {
      vapors.push(new Vapor(plane));
      plane.lastTrail = millis();
    }
  }
  if (vapors.length > CONFIG.trailLimit) vapors.splice(0, vapors.length - CONFIG.trailLimit);
  document.getElementById("score").textContent = comparison ? comparison.summary() : `Interceptions : ${interceptions} · Temps moyen : ${interceptions ? (interceptionTotal / interceptions / 1000).toFixed(2) + " s" : "—"} · D : debug · R : relancer`;
}

function checkInterceptions() {
  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    if (millis() - target.spawnedAt < CONFIG.respawnGrace) continue;
    if (pursuer.pos.dist(target.pos) >= pursuer.r + target.r) continue;
    interceptions++;
    interceptionTotal += max(0, millis() - pursuer.attackStarted);
    emitExplosion(target);
    // Nouvelle instance : apparition demandée, sans téléporter un véhicule en mouvement.
    targets[i] = spawnTarget();
    pursuer.target = null;
    pursuer.state = "PATROUILLE";
    pursuer.lockUntil = 0;
  }
}

function spawnTarget() {
  let point;
  for (let attempt = 0; attempt < 30; attempt++) {
    point = createVector(random(width), random(height));
    if (!pursuer || point.dist(pursuer.pos) > CONFIG.attackerDetection) break;
  }
  return new PlaneTarget(point.x, point.y);
}

function cibleLaPlusProche(vehicle, targets) {
  let cibleProche = null;
  let distanceMin = Infinity;
  for (const target of targets) {
    const distance = p5.Vector.dist(vehicle.pos, target.pos);
    if (distance < distanceMin) {
      distanceMin = distance;
      cibleProche = target;
    }
  }
  return cibleProche;
}

function keyPressed(event) {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  const pressed = event.key.toLowerCase();
  if (pressed === "d") {
    CONFIG.debug = !CONFIG.debug;
    debugCheckbox.checked = CONFIG.debug;
  }
  if (pressed === "r") restartSimulation();
}

function restartSimulation() {
  // Relance par création d’agents : les réglages et les cases restent inchangés.
  pursuer = new Attacker(width * 0.25, height * 0.6);
  bombers = [new Bomber(width * 0.55, height * 0.6)];
  missiles = [];
  targets = [];
  resizeTargets();
  clouds = Array.from({length: CONFIG.cloudCount}, () => new Cloud(random(width), random(height)));
  particles = [];
  vapors = [];
  interceptions = 0;
  interceptionTotal = 0;
  shakeUntil = 0;
  restartComparison();
}

function mouseClicked(event) {
  // Le clic du cours est autorisé sur le canvas ; le panneau ne téléporte pas l’agent.
  if (event.target.tagName === "CANVAS") {
    pursuer.pos.set(mouseX, mouseY);
    pursuer.attackStarted = millis();
    if (CONFIG.comparison) restartComparison();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function emitExplosion(target) {
  for (let j = 0; j < CONFIG.particleCount; j++) particles.push(new Particle(target.pos.x, target.pos.y));
  shakeUntil = millis() + CONFIG.shakeDuration;
}

function restartComparison() {
  comparison = CONFIG.comparison && targets.length ? new Comparison() : null;
  const perfect = document.getElementById("perfect");
  perfect.disabled = !!comparison;
  perfect.checked = comparison ? true : CONFIG.perfectPursuit;
  document.getElementById("comparison-help").hidden = !comparison;
}

// Dessin provisoire des largages Vehicle ; remplacé par Missile.show à la tâche 10.
function showDroppedMissile(drop) {
  push();
  translate(drop.pos.x, drop.pos.y);
  rotate(drop.vel.heading());
  stroke("#263e47");
  fill("#edf2e7");
  rect(-8, -3, 13, 6, 2);
  triangle(5, -3, 10, 0, 5, 3);
  fill("#d48254");
  triangle(-5, 0, -9, -6, -9, 6);
  pop();
  if (CONFIG.debug) drop.showDebug();
}
