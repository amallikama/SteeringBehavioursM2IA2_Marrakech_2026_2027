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

function setup() {
  createCanvas(windowWidth, windowHeight);
  clouds = Array.from({length: CONFIG.cloudCount}, () => new Cloud(random(width), random(height)));
  pursuer = new Attacker(random(width), random(height));
  sliderVitesseMaxCible = createControl("Vitesse max cible", "targetSpeed", 0, 15, 0.1);
  createControl("Vitesse max attaquant", "attackerSpeed", 0, 20, 0.1);
  createControl("Force max attaquant", "attackerForce", 0, 2, 0.01);
  createControl("Force max cible", "targetForce", 0, 2, 0.01);
  createControl("Rayon de détection cible (px)", "targetDetection", 20, 300, 1);
  createControl("Rayon de détection attaquant (px)", "attackerDetection", 50, 500, 1);
  createControl("Nombre de cibles", "targetCount", 1, 10, 1);
  createControl("Boost vitesse fuite", "escapeSpeedBoost", 1, 3, 0.1);
  createControl("Boost force fuite", "escapeForceBoost", 1, 4, 0.1);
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
  background(76, 137, 178);
  for (const cloud of clouds) { cloud.applyBehaviors(); cloud.update(); cloud.edges(); cloud.show(); }
  vapors = vapors.filter(v => millis() - v.born < v.life);
  for (const vapor of vapors) { vapor.applyBehaviors(); vapor.update(); vapor.show(); }
  push();
  if (millis() < shakeUntil) translate(random(-CONFIG.shakeStrength, CONFIG.shakeStrength), random(-CONFIG.shakeStrength, CONFIG.shakeStrength));
  pursuer.maxSpeed = CONFIG.attackerSpeed;
  pursuer.maxForce = CONFIG.attackerForce;
  pursuer.rayonDetection = CONFIG.attackerDetection;
  if (comparison) comparison.applyBehaviors();
  else pursuer.applyBehaviors(targets);
  // Essai équitable : la cible erre sans fuir l’un des deux concurrents.
  for (const candidate of targets) candidate.applyBehaviors(comparison ? null : pursuer);

  if (!comparison) {
    pursuer.update();
    pursuer.edges();
  }
  pursuer.showShadow();
  pursuer.showRadar();
  pursuer.show();
  pursuer.showInterception();
  if (CONFIG.debug) pursuer.showDebug(pursuer.target);
  for (const candidate of targets) {
    candidate.update();
    candidate.edges();
    candidate.showShadow();
    candidate.show();
    if (CONFIG.debug) candidate.showDebug();
  }
  if (comparison) { comparison.update(); comparison.show(); }
  else checkInterceptions();
  particles = particles.filter(p => millis() - p.born < p.life);
  for (const particle of particles) {
    particle.applyBehaviors();
    particle.update();
    particle.show();
  }
  pop();
  const planes = [pursuer, ...targets, ...(comparison ? [comparison.ghost] : [])];
  for (const plane of planes) {
    if (plane.vel.magSq() > 0.1 && millis() - plane.lastTrail >= CONFIG.trailInterval) {
      vapors.push(new Vapor(plane));
      plane.lastTrail = millis();
    }
  }
  if (vapors.length > CONFIG.trailLimit) vapors.splice(0, vapors.length - CONFIG.trailLimit);
  document.getElementById("score").textContent = comparison ? comparison.summary() : `Interceptions : ${interceptions} · Temps moyen : ${interceptions ? (interceptionTotal / interceptions / 1000).toFixed(2) + " s" : "—"}`;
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
  if (event.key.toLowerCase() === "d" && !event.repeat && !event.ctrlKey && !event.metaKey) {
    CONFIG.debug = !CONFIG.debug;
    debugCheckbox.checked = CONFIG.debug;
  }
}

function mouseClicked(event) {
  // Le clic du cours déplace l'attaquant uniquement dans le canvas.
  if (event.target.tagName === "CANVAS") pursuer.pos.set(mouseX, mouseY);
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
}
