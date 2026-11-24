<<<<<<< HEAD
let pursuer;
let targets = [];
let sliderVitesseMaxCible;
let debugCheckbox;
let particles = [];
let interceptions = 0;
let interceptionTotal = 0;
let shakeUntil = 0;
let shakeStrength = 0;
let comparison = null;
let clouds = [];
let vapors = [];
let bombers = [];
let missiles = [];
let smokes = [];
let missileHits = 0;
let missilesDodged = 0;
let flares = [];
let flaresLaunched = 0;
let crashes = 0;
let stars = [];
let squadron;
let escorts = [];
let escortKills = 0;
// Mode jeu (tâche 14). mode : MENU, DEMO, SURVIE ou FIN ; session : "demo" ou
// "survival" (la simulation de démo tourne derrière l'écran d'accueil).
let mode = "MENU";
let session = "demo";
let player = null;
let mouseTarget;
let survivalElapsed = 0;
let lastBomberAt = 0;
let finalScore = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  clouds = Array.from({length: CONFIG.cloudCount}, () => new Cloud(random(width), random(height)));
  pursuer = new Attacker(random(width), random(height));
  // Étoiles fixes du ciel de nuit, en fractions de l'écran (elles ne bougent pas).
  stars = Array.from({length: CONFIG.starCount}, () => ({ x: random(), y: random(), r: random(0.6, 1.8), a: random(90, 230) }));
  bombers = [new Bomber(width * 0.55, height * 0.6)];
  squadron = new Squadron(width * 0.2, height * 0.3);
  escorts = createEscorts();
  mouseTarget = createVector(width / 2, height / 2);
  bindGameMode();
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
  createControl("Cadence de tir des missiles (s)", "bomberFireInterval", 0.3, 5, 0.1);
  createControl("Vitesse max missile", "missileSpeed", 2, 15, 0.1);
  createControl("Force max missile", "missileForce", 0.01, 1, 0.01);
  createControl("Carburant missile (s)", "missileFuel", 0.5, 8, 0.1);
  createControl("Taille de l'escadrille", "squadronSize", 3, 5, 1);
  createControl("Vitesse de décrochage (× vitesse max)", "stallSpeedRatio", 0, 0.8, 0.01);
  createControl("Perte de vitesse en virage", "turnDrag", 0, 1.5, 0.01);
  debugCheckbox = document.getElementById("debug");
  debugCheckbox.checked = CONFIG.debug;
  debugCheckbox.addEventListener("change", () => { CONFIG.debug = debugCheckbox.checked; });
  const nightCheckbox = document.getElementById("night");
  nightCheckbox.checked = CONFIG.night;
  nightCheckbox.addEventListener("change", () => { CONFIG.night = nightCheckbox.checked; });
  for (const [id, key] of [["squadron", "squadron"], ["escort", "escort"]]) {
    const box = document.getElementById(id);
    box.checked = CONFIG[key];
    box.addEventListener("change", () => { CONFIG[key] = box.checked; });
  }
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
  const dt = deltaTime / 1000;
  // Une cible en vrille est déjà abattue : chasseur, bombardiers et missiles l'ignorent.
  const aliveTargets = targets.filter(target => target.state !== "VRILLE");
  const survival = session === "survival";
  if (mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) mouseTarget.set(mouseX, mouseY);
  if (survival && mode === "SURVIE") updateSurvival(dt);
  // 1. Toutes les décisions lisent les positions de la même image.
  // En survie, il n'y a ni chasseur rouge, ni escadrille, ni escorte.
  if (comparison) comparison.applyBehaviors();
  else if (!survival) pursuer.applyBehaviors(aliveTargets);
  for (const candidate of targets) {
    if (candidate === player) candidate.applyBehaviors(mouseTarget, missiles, dt);
    else candidate.applyBehaviors(comparison ? null : pursuer, comparison ? [] : missiles, dt);
    const salvo = candidate.releaseFlares();
    flaresLaunched += salvo.length;
    flares.push(...salvo);
  }
  for (const flare of flares) flare.applyBehaviors(dt);
  // Escadrille ennemie et escorte alliée (hors comparaison, pour ne pas fausser l'essai).
  const squadronActive = CONFIG.squadron && !comparison && !survival;
  if (squadronActive) squadron.applyBehaviors(aliveTargets);
  const escortActive = CONFIG.escort && !comparison && !survival;
  const protectedTarget = aliveTargets.includes(targets[0]) ? targets[0] : aliveTargets[0];
  if (escortActive) for (const escort of escorts) escort.applyBehaviors(protectedTarget, missiles);
  for (const bomber of bombers) {
    bomber.applyBehaviors(comparison ? [] : aliveTargets);
    const missile = bomber.releaseIfReady();
    if (missile) missiles.push(missile);
  }
  // Missiles : poursuite tant qu'il reste du carburant, puis chute.
  for (const missile of missiles) missile.applyBehaviors(comparison ? [] : aliveTargets, dt, flares);
  // 2. Intégration, puis contacts. Aucune force ne dépend de l’ordre des dessins.
  for (const candidate of targets) { candidate.update(); candidate.edges(); }
  if (comparison) comparison.update();
  else if (!survival) { pursuer.update(); pursuer.edges(); checkInterceptions(); }

  for (const bomber of bombers) { bomber.update(); bomber.edges(); }
  if (squadronActive) squadron.update();
  if (escortActive) for (const escort of escorts) { escort.update(); escort.edges(); }
  for (const missile of missiles) missile.update();
  for (const flare of flares) flare.update();
  if (!comparison) checkMissileHits();
  if (escortActive) checkEscortKills();
  checkCrashes();
  for (const candidate of targets) candidate.emitSmoke(smokes);
  flares = flares.filter(flare => !flare.dead);
  // Un missile qui explose sans toucher (carburant épuisé) compte comme esquivé.
  for (const missile of missiles) {
    if (missile.exploded && !missile.hit) {
      missilesDodged++;
      emitExplosion(missile, CONFIG.explosionSizes.dud);
    }
    missile.emitSmoke(smokes);
  }
  // Retrait du tableau après explosion.
  missiles = missiles.filter(missile => !missile.exploded);
  smokes = smokes.filter(smoke => millis() - smoke.born < smoke.life);
  if (smokes.length > CONFIG.smokeLimit) smokes.splice(0, smokes.length - CONFIG.smokeLimit);

  // 3. Décor, effets et avions dans un repère commun pour la secousse.
  drawSky();
  push();
  if (millis() < shakeUntil) translate(random(-shakeStrength, shakeStrength), random(-shakeStrength, shakeStrength));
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
  for (const smoke of smokes) { smoke.applyBehaviors(); smoke.update(); smoke.show(); }
  if (squadronActive) squadron.show();
  if (escortActive) {
    for (const escort of escorts) {
      escort.showShadow();
      escort.show();
      if (CONFIG.debug) escort.showDebug();
    }
  }
  for (const flare of flares) flare.show();
  for (const missile of missiles) {
    missile.show();
    if (CONFIG.debug) missile.showDebug();
  }
  if (!survival) {
    pursuer.showShadow();
    pursuer.showRadar();
    pursuer.show();
    if (!comparison || comparison.perfectTime === null) pursuer.showInterception();
    if (CONFIG.debug) pursuer.showDebug(pursuer.target);
  }
  if (comparison) comparison.show();
  particles = particles.filter(p => millis() - p.born < p.life);
  for (const particle of particles) { particle.applyBehaviors(); particle.update(); particle.show(); }
  pop();

  // Les agents figés après leur mesure n’émettent plus de condensation.
  const planes = [...targets, ...bombers, ...(squadronActive ? squadron.members : []), ...(escortActive ? escorts : [])];
  if (!survival && (!comparison || (!comparison.ended && comparison.perfectTime === null))) planes.push(pursuer);
  if (comparison && !comparison.ended && comparison.simpleTime === null) planes.push(comparison.ghost);
  for (const plane of planes) {
    if (plane.vel.magSq() > 0.1 && millis() - plane.lastTrail >= CONFIG.trailInterval) {
      vapors.push(new Vapor(plane));
      plane.lastTrail = millis();
    }
  }
  if (vapors.length > CONFIG.trailLimit) vapors.splice(0, vapors.length - CONFIG.trailLimit);
  if (survival) {
    document.getElementById("score").textContent = survivalHud();
    return;
  }
  document.getElementById("score").textContent = comparison ? comparison.summary() : `Interceptions : ${interceptions} · Temps moyen : ${interceptions ? (interceptionTotal / interceptions / 1000).toFixed(2) + " s" : "—"} · Missiles au but : ${missileHits} · esquivés : ${missilesDodged} · Leurres : ${flaresLaunched} · Abattues : ${crashes}${CONFIG.escort ? ` · Escorte : ${escortKills} missiles abattus` : ""} · D : debug · R : relancer`;
}

// Interception par un chasseur ennemi (le chasseur rouge ou un membre de
// l'escadrille) : distance < somme des rayons.
function checkInterceptions() {
  const fighters = [pursuer, ...(CONFIG.squadron ? squadron.members : [])];
  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    if (target.state === "VRILLE" || millis() - target.spawnedAt < CONFIG.respawnGrace) continue;
    const hunter = fighters.find(fighter => fighter.pos.dist(target.pos) < fighter.r + target.r);
    if (!hunter) continue;
    interceptions++;
    interceptionTotal += max(0, millis() - hunter.attackStarted);
    emitExplosion(target, CONFIG.explosionSizes.interception);
    // Nouvelle instance : apparition demandée, sans téléporter un véhicule en mouvement.
    targets[i] = spawnTarget();
    for (const fighter of fighters) {
      if (fighter.target !== target) continue;
      fighter.target = null;
      fighter.lockUntil = 0;
    }
    if (pursuer.state === "ATTAQUE" && !pursuer.target) pursuer.state = "PATROUILLE";
  }
}

// Un chasseur d'escorte qui touche un missile en vol le détruit
// (distance < somme des rayons) ; le missile compte comme esquivé.
function checkEscortKills() {
  for (const missile of missiles) {
    if (missile.exploded) continue;
    if (escorts.some(escort => escort.pos.dist(missile.pos) < escort.r + missile.r)) {
      missile.explode(false);
      escortKills++;
    }
  }
}

function createEscorts() {
  const base = targets[0] ? targets[0].pos : createVector(width / 2, height / 2);
  return Array.from({length: CONFIG.escortCount}, (_, index) => new Escort(base.x + (index % 2 ? -80 : 80), base.y, index % 2 ? -1 : 1));
}

// Impacts (distance < somme des rayons) :
//  - missile qui atteint son leurre : il explose sans dégât (compté esquivé) ;
//  - missile qui atteint une cible en vol : elle perd un point de vie.
function checkMissileHits() {
  for (const missile of missiles) {
    if (missile.exploded) continue;
    if (missile.decoy && missile.pos.dist(missile.decoy.pos) < missile.r + missile.decoy.r) {
      missile.explode(false);
      continue;
    }
    for (const target of targets) {
      if (target.state === "VRILLE" || millis() - target.spawnedAt < CONFIG.respawnGrace) continue;
      if (missile.pos.dist(target.pos) >= missile.r + target.r) continue;
      missile.explode(true);
      missileHits++;
      target.takeMissileHit();
      emitExplosion(missile, CONFIG.explosionSizes.missile);
      break;
    }
  }
}

// Fin de vrille : l'avion s'écrase, grosse explosion, puis une nouvelle cible.
function checkCrashes() {
  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    if (!target.crashed) continue;
    crashes++;
    emitExplosion(target, CONFIG.explosionSizes.crash);
    if (target === player) {
      // Le joueur s'est écrasé : fin de partie, il n'est pas remplacé.
      targets.splice(i, 1);
      i--;
      endSurvival();
      continue;
    }
    targets[i] = spawnTarget();
    if (pursuer.target === target) {
      pursuer.target = null;
      pursuer.state = "PATROUILLE";
      pursuer.lockUntil = 0;
    }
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
  if (pressed === "r") {
    if (session === "survival") startSurvival();
    else if (mode !== "MENU") restartSimulation();
  }
  // Espace : leurres du joueur ; return false empêche le défilement de la page.
  if (event.key === " " && mode === "SURVIE" && player) {
    player.flareRequested = true;
    return false;
  }
}

function restartSimulation() {
  // Relance par création d’agents : les réglages et les cases restent inchangés.
  pursuer = new Attacker(width * 0.25, height * 0.6);
  bombers = [new Bomber(width * 0.55, height * 0.6)];
  squadron = new Squadron(width * 0.2, height * 0.3);
  escortKills = 0;
  missiles = [];
  smokes = [];
  missileHits = 0;
  missilesDodged = 0;
  flares = [];
  flaresLaunched = 0;
  crashes = 0;
  targets = [];
  resizeTargets();
  escorts = createEscorts();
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
  // En survie, le clic gauche ne déplace pas le chasseur (absent).
  if (session === "demo" && event.target.tagName === "CANVAS") {
    pursuer.pos.set(mouseX, mouseY);
    pursuer.attackStarted = millis();
    if (CONFIG.comparison) restartComparison();
=======
let attackers = [];
let targetPlanes = [];
let battlePlanes = [];
let missiles = [];
let flares = [];
let explosionParticles = [];
let smokePuffs = [];
let controls;
let currentScenario = "scenario1";
let battleWinner = null;

const simulationSettings = {
  attackerCount: 1,
  targetCount: 1,
  battlePlaneCount: 8,
  detectionRadius: 400,
  unlockDelaySec: 5,
  missileSpeedMultiplier: 1.5,
  missileMaxForce: 0.45,
  missileLifeSec: 5,
  maxMissilesPerAttacker: 2,
  targetMissileDetectionRadius: 150,
  targetMissileSafeDistance: 300,
  targetFleeMaxSpeed: 9,
  targetFleeMaxForce: 0.7
};

function setup() {
  createCanvas(windowWidth, windowHeight);

  controls = createControls();
  resetSimulation();
}

function resetSimulation() {
  attackers = [];
  targetPlanes = [];
  battlePlanes = [];
  missiles = [];
  flares = [];
  explosionParticles = [];
  smokePuffs = [];
  battleWinner = null;

  if (currentScenario === "scenario1") {
    setAttackerCount(simulationSettings.attackerCount);
    setTargetCount(simulationSettings.targetCount);
  } else {
    spawnBattleRoyale(simulationSettings.battlePlaneCount);
  }
  applySimulationSettings();
}

function spawnBattleRoyale(count) {
  battlePlanes = [];
  battleWinner = null;
  for (let i = 0; i < count; i++) {
    const angle = (TWO_PI * i) / count;
    const radiusX = Math.min(width, height) * 0.34;
    const x = width * 0.5 + Math.cos(angle) * radiusX + random(-30, 30);
    const y = height * 0.5 + Math.sin(angle) * radiusX + random(-30, 30);
    const plane = new BattlePlane(
      constrain(x, 40, width - 40),
      constrain(y, 40, height - 40),
      i + 1
    );
    applyBattlePlaneSettings(plane);
    battlePlanes.push(plane);
  }
}

function setAttackerCount(count) {
  if (currentScenario !== "scenario1") {
    return;
  }
  while (attackers.length < count) {
    const isFirst = attackers.length === 0 && count === 1;
    const x = isFirst ? width * 0.35 : random(width * 0.1, width * 0.9);
    const y = isFirst ? height * 0.5 : random(height * 0.1, height * 0.9);
    attackers.push(new AttackerPlane(x, y));
  }
  while (attackers.length > count) {
    const removed = attackers.pop();
    removed.clearLock();
  }
  applySimulationSettings();
}

function setTargetCount(count) {
  if (currentScenario !== "scenario1") {
    return;
  }
  while (targetPlanes.length < count) {
    const isFirst = targetPlanes.length === 0 && count === 1;
    const x = isFirst ? width * 0.65 : random(width * 0.1, width * 0.9);
    const y = isFirst ? height * 0.5 : random(height * 0.1, height * 0.9);
    targetPlanes.push(new TargetPlane(x, y));
  }
  while (targetPlanes.length > count) {
    const removed = targetPlanes.pop();
    attackers.forEach((attackerPlane) => {
      if (attackerPlane.lockedTarget === removed) {
        attackerPlane.clearLock();
      }
    });
  }
  applySimulationSettings();
}

function draw() {
  background(8, 12, 24);

  const dtMs = Math.min(typeof deltaTime === "number" ? deltaTime : 16.67, 100);

  if (currentScenario === "scenario1") {
    updateAndDrawScenario1(dtMs);
  } else {
    updateAndDrawBattleRoyale(dtMs);
  }

  // Mise à jour et rendu des explosions d'impact et fumées d'expiration
  updateAndDrawExplosions();
  updateAndDrawSmokePuffs();

  // HUD en haut à gauche
  drawHud();

  if (currentScenario === "scenario2" && battleWinner) {
    drawWinnerBanner(battleWinner);
  }
}

function updateAndDrawScenario1(dtMs) {
  // Largage des flares, puis déplacement des avions cibles
  targetPlanes.forEach((plane) => {
    const releasedFlares = plane.tryReleaseFlares(missiles, dtMs);
    if (releasedFlares.length > 0) {
      for (let i = 0; i < releasedFlares.length; i++) {
        flares.push(releasedFlares[i]);
      }
    }
    plane.applyBehaviors(missiles);
    plane.update();
    plane.edges();
  });

  // Mise à jour et rendu des flares (durée de vie 3 s)
  updateAndDrawFlares();

  // Déplacement des avions attaquants et gestion des verrous / tirs
  attackers.forEach((attackerPlane) => {
    attackerPlane.applyBehaviors();
    attackerPlane.update();
    attackerPlane.edges();

    const activeMissiles = countActiveMissilesForAttacker(attackerPlane);
    const canFire = activeMissiles < simulationSettings.maxMissilesPerAttacker;
    const fireTarget = attackerPlane.updateLock(targetPlanes, dtMs, canFire);
    if (fireTarget) {
      fireMissileSalvo(attackerPlane, fireTarget);
    }
  });

  // Rendu des avions
  targetPlanes.forEach((plane) => {
    plane.show();
  });
  attackers.forEach((attackerPlane) => {
    attackerPlane.show();
  });

  // Missiles (respawn 1 pour 1 en scénario 1 + ciblage des flares)
  updateAndDrawMissiles(targetPlanes, attackers, true, true);
}

function updateAndDrawFlares() {
  for (let i = flares.length - 1; i >= 0; i--) {
    const flare = flares[i];
    flare.applyBehaviors();
    flare.update();
    flare.edges();
    if (flare.isExpired()) {
      flares.splice(i, 1);
    } else {
      flare.show();
    }
  }
}

function updateAndDrawBattleRoyale(dtMs) {
  // Déplacement et verrouillage de tous les avions du Battle Royale
  battlePlanes.forEach((plane) => {
    plane.applyBehaviors(missiles);
    plane.update();
    plane.edges();

    const activeMissiles = countActiveMissilesForAttacker(plane);
    const canFire = activeMissiles < simulationSettings.maxMissilesPerAttacker;
    const fireTarget = plane.updateLock(battlePlanes, dtMs, canFire);
    if (fireTarget) {
      fireMissileSalvo(plane, fireTarget);
    }
  });

  // Rendu de tous les avions
  battlePlanes.forEach((plane) => {
    plane.show();
  });

  // Missiles (pas de régénération en Battle Royale)
  updateAndDrawMissiles(battlePlanes, battlePlanes, false);

  // Vérification du vainqueur unique
  if (!battleWinner && battlePlanes.length === 1 && simulationSettings.battlePlaneCount >= 2) {
    battleWinner = battlePlanes[0];
    battleWinner.isWinner = true;
    battleWinner.clearLock();
    battleWinner.setLocked(false, null);
  }
}

function countActiveMissilesForAttacker(attackerPlane) {
  let count = 0;
  for (let i = 0; i < missiles.length; i++) {
    if (missiles[i].owner === attackerPlane) {
      count += 1;
    }
  }
  return count;
}

function fireMissileSalvo(attackerPlane, targetPlane) {
  const activeCount = countActiveMissilesForAttacker(attackerPlane);
  const availableSlots = simulationSettings.maxMissilesPerAttacker - activeCount;
  if (availableSlots <= 0) {
    return;
  }

  const heading = attackerPlane.vel.heading();
  const wingOffset = attackerPlane.r * 0.9;
  const sideAngles = [heading + HALF_PI, heading - HALF_PI];
  const missilesToFire = Math.min(2, availableSlots);

  for (let i = 0; i < missilesToFire; i++) {
    const launchAngle = sideAngles[i];
    const spawnX = attackerPlane.pos.x + Math.cos(launchAngle) * wingOffset;
    const spawnY = attackerPlane.pos.y + Math.sin(launchAngle) * wingOffset;
    missiles.push(
      new Missile(
        spawnX,
        spawnY,
        targetPlane,
        simulationSettings.missileSpeedMultiplier,
        attackerPlane.maxSpeed,
        launchAngle,
        simulationSettings.missileMaxForce,
        simulationSettings.missileLifeSec * 1000,
        attackerPlane
      )
    );
  }
}

function updateAndDrawMissiles(targetList, attackerList, respawnTarget, useFlares = false) {
  for (let i = missiles.length - 1; i >= 0; i--) {
    const missile = missiles[i];
    const initialTargetIndex = targetList.indexOf(missile.initialTarget);
    if (initialTargetIndex === -1) {
      spawnSmokePuff(missile.pos.x, missile.pos.y, missile.vel);
      missiles.splice(i, 1);
      continue;
    }

    if (useFlares) {
      missile.selectTarget(flares);
    }

    missile.applyBehaviors();
    missile.update();
    missile.edges();

    if (missile.isExpired()) {
      spawnSmokePuff(missile.pos.x, missile.pos.y, missile.vel);
      missiles.splice(i, 1);
      continue;
    }

    if (missile.hasHitTarget()) {
      // Impact sur un flare : le missile et le flare meurent, l'avion cible survit
      if (missile.target instanceof Flare) {
        const flareIndex = flares.indexOf(missile.target);
        if (flareIndex !== -1) {
          flares.splice(flareIndex, 1);
        }
        spawnExplosion(missile.pos.x, missile.pos.y, 14);
        missiles.splice(i, 1);
        continue;
      }

      const hitTarget = targetList[initialTargetIndex];
      spawnExplosion(hitTarget.pos.x, hitTarget.pos.y);

      // Si la cible détruite avait elle-même un verrou (Battle Royale), le libérer
      if (typeof hitTarget.clearLock === "function") {
        hitTarget.clearLock();
      }

      attackerList.forEach((attackerPlane) => {
        if (attackerPlane.lockedTarget === hitTarget) {
          attackerPlane.clearLock();
        }
      });

      targetList.splice(initialTargetIndex, 1);
      missiles.splice(i, 1);

      if (respawnTarget) {
        const respawned = new TargetPlane(
          random(width * 0.1, width * 0.9),
          random(height * 0.1, height * 0.9)
        );
        applyTargetSettings(respawned);
        targetList.push(respawned);
      }
    } else {
      missile.show();
    }
  }
}

function drawHud() {
  push();
  const label =
    currentScenario === "scenario1"
      ? `Attaquants : ${attackers.length} · Cibles : ${targetPlanes.length}`
      : `Battle Royale · Survivants : ${battlePlanes.length}`;
  textSize(15);
  textStyle(BOLD);
  textAlign(LEFT, CENTER);

  const paddingX = 14;
  const boxHeight = 34;
  const boxWidth = textWidth(label) + paddingX * 2;
  const boxX = 12;
  const boxY = 12;

  fill(15, 15, 25, 210);
  stroke(255, 255, 255, 100);
  strokeWeight(1);
  rect(boxX, boxY, boxWidth, boxHeight, 8);

  noStroke();
  fill(255);
  text(label, boxX + paddingX, boxY + boxHeight / 2);
  pop();
}

function drawWinnerBanner(winner) {
  push();
  const titleText = `VAINQUEUR : AVION #${winner.id}`;
  const subText = "Cliquez sur « Relancer la simulation » pour une nouvelle partie";

  textSize(24);
  textStyle(BOLD);
  const titleW = textWidth(titleText);

  textSize(13);
  textStyle(NORMAL);
  const subW = textWidth(subText);

  const boxWidth = Math.max(titleW, subW) + 48;
  const boxHeight = 76;
  const boxX = (width - boxWidth) * 0.5;
  const boxY = 64;

  fill(15, 20, 35, 225);
  stroke(250, 204, 21, 220);
  strokeWeight(2);
  rect(boxX, boxY, boxWidth, boxHeight, 12);

  noStroke();
  textAlign(CENTER, CENTER);
  fill(250, 204, 21);
  textSize(24);
  textStyle(BOLD);
  text(titleText, width * 0.5, boxY + 28);

  fill(226, 232, 240);
  textSize(13);
  textStyle(NORMAL);
  text(subText, width * 0.5, boxY + 56);
  pop();
}

function spawnExplosion(x, y, particleCount = 32) {
  for (let i = 0; i < particleCount; i++) {
    explosionParticles.push(new ExplosionParticle(x, y));
  }
}

function updateAndDrawExplosions() {
  for (let i = explosionParticles.length - 1; i >= 0; i--) {
    const particle = explosionParticles[i];
    particle.applyBehaviors();
    particle.update();
    if (particle.isFinished()) {
      explosionParticles.splice(i, 1);
    } else {
      particle.show();
    }
  }
}

function spawnSmokePuff(x, y, baseVel = null, puffCount = 14) {
  for (let i = 0; i < puffCount; i++) {
    smokePuffs.push(new SmokePuff(x, y, baseVel));
  }
}

function updateAndDrawSmokePuffs() {
  for (let i = smokePuffs.length - 1; i >= 0; i--) {
    const puff = smokePuffs[i];
    puff.applyBehaviors();
    puff.update();
    if (puff.isFinished()) {
      smokePuffs.splice(i, 1);
    } else {
      puff.show();
    }
  }
}

function createControls() {
  const panel = createDiv();
  panel.addClass("controls");

  const header = createDiv();
  header.addClass("controls__header");
  header.parent(panel);

  const title = createElement("h1", "Paramètres radar & missiles");
  title.parent(header);

  const toggleButton = createButton("Masquer");
  toggleButton.addClass("controls__toggle");
  toggleButton.attribute("aria-expanded", "true");
  toggleButton.parent(header);

  const content = createDiv();
  content.addClass("controls__content");
  content.parent(panel);

  toggleButton.mousePressed(() => {
    const isOpen = !panel.elt.classList.toggle("controls--collapsed");
    toggleButton.html(isOpen ? "Masquer" : "Afficher");
    toggleButton.attribute("aria-expanded", String(isOpen));
  });

  const scenarioRow = createDiv();
  scenarioRow.addClass("controls__row controls__row--select");
  scenarioRow.parent(content);

  const scenarioLabel = createElement("label", "Scénario");
  scenarioLabel.parent(scenarioRow);

  const scenarioSelect = createSelect();
  scenarioSelect.addClass("controls__select");
  scenarioSelect.option("Scénario 1 : Attaquants vs Cibles", "scenario1");
  scenarioSelect.option("Scénario 2 : Battle Royale", "scenario2");
  scenarioSelect.selected(currentScenario);
  scenarioSelect.parent(scenarioRow);
  scenarioSelect.changed(() => {
    currentScenario = scenarioSelect.value();
    resetSimulation();
  });

  const attackerCount = createSliderControl(
    content,
    "Nombre d'attaquants (Scén. 1)",
    1,
    15,
    simulationSettings.attackerCount,
    1,
    (value) => {
      simulationSettings.attackerCount = value;
      setAttackerCount(value);
    }
  );

  const targetCount = createSliderControl(
    content,
    "Nombre de cibles (Scén. 1)",
    1,
    20,
    simulationSettings.targetCount,
    1,
    (value) => {
      simulationSettings.targetCount = value;
      setTargetCount(value);
    }
  );

  const battlePlaneCount = createSliderControl(
    content,
    "Avions (Battle Royale)",
    2,
    20,
    simulationSettings.battlePlaneCount,
    1,
    (value) => {
      simulationSettings.battlePlaneCount = value;
      if (currentScenario === "scenario2") {
        resetSimulation();
      }
    }
  );

  const detectionRadius = createSliderControl(
    content,
    "Rayon de détection",
    50,
    600,
    simulationSettings.detectionRadius,
    1,
    (value) => {
      simulationSettings.detectionRadius = value;
      applySimulationSettings();
    }
  );

  const unlockDelay = createSliderControl(
    content,
    "Temps de délock (s)",
    0.5,
    15,
    simulationSettings.unlockDelaySec,
    0.5,
    (value) => {
      simulationSettings.unlockDelaySec = value;
      applySimulationSettings();
    }
  );

  const missileSpeed = createSliderControl(
    content,
    "Vitesse missile (× avion)",
    1,
    4,
    simulationSettings.missileSpeedMultiplier,
    0.1,
    (value) => {
      simulationSettings.missileSpeedMultiplier = value;
      applySimulationSettings();
    }
  );

  const missileForce = createSliderControl(
    content,
    "Accélération max missile",
    0.05,
    3,
    simulationSettings.missileMaxForce,
    0.05,
    (value) => {
      simulationSettings.missileMaxForce = value;
      applySimulationSettings();
    }
  );

  const missileLife = createSliderControl(
    content,
    "Durée de vie missile (s)",
    1,
    15,
    simulationSettings.missileLifeSec,
    0.5,
    (value) => {
      simulationSettings.missileLifeSec = value;
      applySimulationSettings();
    }
  );

  const maxMissilesPerAttacker = createSliderControl(
    content,
    "Missiles max / attaquant",
    1,
    10,
    simulationSettings.maxMissilesPerAttacker,
    1,
    (value) => {
      simulationSettings.maxMissilesPerAttacker = value;
    }
  );

  const targetFleeTitle = createElement("h2", "Fuite des cibles (missiles)");
  targetFleeTitle.addClass("controls__section-title");
  targetFleeTitle.parent(content);

  const targetMissileDetect = createSliderControl(
    content,
    "Rayon détection missiles",
    50,
    400,
    simulationSettings.targetMissileDetectionRadius,
    1,
    (value) => {
      simulationSettings.targetMissileDetectionRadius = value;
      applySimulationSettings();
    }
  );

  const targetMissileSafe = createSliderControl(
    content,
    "Distance sécurité missiles",
    100,
    600,
    simulationSettings.targetMissileSafeDistance,
    1,
    (value) => {
      simulationSettings.targetMissileSafeDistance = value;
      applySimulationSettings();
    }
  );

  const targetFleeSpeed = createSliderControl(
    content,
    "Vitesse max fuite cible",
    5,
    20,
    simulationSettings.targetFleeMaxSpeed,
    0.1,
    (value) => {
      simulationSettings.targetFleeMaxSpeed = value;
      applySimulationSettings();
    }
  );

  const targetFleeForce = createSliderControl(
    content,
    "Accél. max fuite cible",
    0.1,
    3,
    simulationSettings.targetFleeMaxForce,
    0.05,
    (value) => {
      simulationSettings.targetFleeMaxForce = value;
      applySimulationSettings();
    }
  );

  const debugCheckbox = createCheckbox("Debug (touche D)", false);
  debugCheckbox.addClass("controls__checkbox");
  debugCheckbox.parent(content);
  debugCheckbox.changed(() => {
    Vehicle.debug = debugCheckbox.checked();
  });

  const resetButton = createButton("Relancer la simulation");
  resetButton.addClass("controls__toggle");
  resetButton.parent(content);
  resetButton.mousePressed(() => {
    resetSimulation();
  });

  return {
    scenarioSelect,
    attackerCount: { slider: attackerCount.slider },
    targetCount: { slider: targetCount.slider },
    battlePlaneCount: { slider: battlePlaneCount.slider },
    detectionRadius: { slider: detectionRadius.slider },
    unlockDelay: { slider: unlockDelay.slider },
    missileSpeed: { slider: missileSpeed.slider },
    missileForce: { slider: missileForce.slider },
    missileLife: { slider: missileLife.slider },
    maxMissilesPerAttacker: { slider: maxMissilesPerAttacker.slider },
    debugCheckbox,
    resetButton
  };
}

function createSliderControl(parent, labelText, min, max, initial, step, onInput) {
  const row = createDiv();
  row.addClass("controls__row");
  row.parent(parent);

  const label = createElement("label", labelText);
  label.parent(row);

  const slider = createSlider(min, max, initial, step);
  slider.parent(row);

  const valueDisplay = createSpan(formatControlValue(initial, step));
  valueDisplay.addClass("controls__value");
  valueDisplay.parent(row);

  slider.input(() => {
    const value = Number(slider.value());
    valueDisplay.html(formatControlValue(value, step));
    onInput(value);
  });

  return { slider, valueDisplay };
}

function formatControlValue(value, step) {
  if (step < 0.1) {
    return Number(value).toFixed(2);
  }
  return step < 1 ? Number(value).toFixed(1) : String(value);
}

function applyTargetSettings(plane) {
  plane.missileDetectionRadius = simulationSettings.targetMissileDetectionRadius;
  plane.missileSafeDistance = simulationSettings.targetMissileSafeDistance;
  plane.fleeMaxSpeed = simulationSettings.targetFleeMaxSpeed;
  plane.fleeMaxForce = simulationSettings.targetFleeMaxForce;
}

function applyBattlePlaneSettings(plane) {
  plane.detectionRadius = simulationSettings.detectionRadius;
  plane.unlockDelayMs = simulationSettings.unlockDelaySec * 1000;
  applyTargetSettings(plane);
}

function applySimulationSettings() {
  attackers.forEach((attackerPlane) => {
    attackerPlane.detectionRadius = simulationSettings.detectionRadius;
    attackerPlane.unlockDelayMs = simulationSettings.unlockDelaySec * 1000;
  });
  targetPlanes.forEach((plane) => {
    applyTargetSettings(plane);
  });
  battlePlanes.forEach((plane) => {
    applyBattlePlaneSettings(plane);
  });
  missiles.forEach((missile) => {
    missile.setSpeedMultiplier(simulationSettings.missileSpeedMultiplier);
    missile.maxForce = simulationSettings.missileMaxForce;
    missile.maxLifeMs = simulationSettings.missileLifeSec * 1000;
  });
}

function keyPressed() {
  if (key === "d" || key === "D") {
    Vehicle.debug = !Vehicle.debug;
    controls.debugCheckbox.checked(Vehicle.debug);
>>>>>>> upstream/main
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
<<<<<<< HEAD
}

// Explosion en couches autour de source.pos, de taille t :
//   flash blanc, onde de choc (rayon ∝ t), boule de feu, fumée et débris
//   (nombres ∝ t), tous des Particle → Vehicle ;
//   secousse d'amplitude shakePerSize × t pendant shakeBase + 140 × t ms.
// Une explosion plus forte qu'une secousse en cours la remplace.
function emitExplosion(source, size = 1) {
  const { x, y } = source.pos;
  particles.push(new Flash(x, y, size), new Shockwave(x, y, size));
  for (let j = 0; j < Math.round(CONFIG.fireballCount * size); j++) particles.push(new Fireball(x, y, size));
  for (let j = 0; j < Math.round(CONFIG.debrisCount * size); j++) particles.push(new Debris(x, y, size));
  for (let j = 0; j < Math.round(CONFIG.smokeBurstCount * size); j++) {
    const puff = new Smoke(x, y, p5.Vector.random2D().mult(-random(4, 12) * size));
    puff.r *= 1 + size;
    puff.life *= 1.6;
    puff.grey = random(70, 130);
    smokes.push(puff);
  }
  const strength = CONFIG.shakePerSize * size;
  if (millis() >= shakeUntil || strength >= shakeStrength) {
    shakeStrength = strength;
    shakeUntil = millis() + CONFIG.shakeBase + 140 * size;
  }
}

// Ciel : bleu de jour ; de nuit, bleu nuit et étoiles fixes.
function drawSky() {
  if (!CONFIG.night) {
    background(76, 137, 178);
    return;
  }
  background(11, 22, 48);
  push();
  noStroke();
  for (const star of stars) {
    fill(235, 240, 255, star.a);
    circle(star.x * width, star.y * height, star.r * 2);
  }
  pop();
}

// Lueur additive (mode « lighter ») : dégradé radial de la couleur rgb vers le
// transparent. Les coordonnées suivent le repère courant (translate/rotate).
function drawGlow(x, y, radius, rgb, alpha = 0.6) {
  const context = drawingContext;
  context.save();
  context.globalCompositeOperation = "lighter";
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`);
  gradient.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function restartComparison() {
  comparison = CONFIG.comparison && targets.length ? new Comparison() : null;
  const perfect = document.getElementById("perfect");
  perfect.disabled = !!comparison;
  perfect.checked = comparison ? true : CONFIG.perfectPursuit;
  document.getElementById("comparison-help").hidden = !comparison;
}

// ——— Mode jeu ———

function bindGameMode() {
  document.getElementById("play-demo").addEventListener("click", startDemo);
  document.getElementById("play-survival").addEventListener("click", startSurvival);
  document.getElementById("replay").addEventListener("click", startSurvival);
  document.getElementById("menu").addEventListener("click", showMenu);
  // Clic droit sur le canvas : leurres en survie, sans menu contextuel.
  document.querySelector("canvas").addEventListener("contextmenu", event => {
    event.preventDefault();
    if (mode === "SURVIE" && player) player.flareRequested = true;
  });
  showMenu();
}

function showMenu() {
  mode = "MENU";
  if (session === "survival") {
    session = "demo";
    restartSimulation();
  }
  document.getElementById("home-best").textContent = `Meilleur score en survie : ${loadBestScore() ?? "—"}`;
  document.getElementById("home").hidden = false;
  document.getElementById("end").hidden = true;
}

function startDemo() {
  session = "demo";
  mode = "DEMO";
  player = null;
  restartSimulation();
  document.getElementById("home").hidden = true;
  document.getElementById("end").hidden = true;
}

// Survie : un seul avion, celui du joueur, au centre ; un bombardier au départ,
// puis un de plus toutes les survivalBomberInterval secondes.
function startSurvival() {
  session = "survival";
  mode = "SURVIE";
  restartSimulation();
  comparison = null;
  player = new PlayerPlane(width / 2, height / 2);
  targets = [player];
  bombers = [spawnBomber()];
  survivalElapsed = 0;
  lastBomberAt = 0;
  document.getElementById("controls").open = false;
  document.getElementById("home").hidden = true;
  document.getElementById("end").hidden = true;
}

// Chronomètre de survie (deltaTime) et arrivée des nouveaux bombardiers.
function updateSurvival(dt) {
  survivalElapsed += dt;
  if (survivalElapsed - lastBomberAt >= CONFIG.survivalBomberInterval && bombers.length < CONFIG.survivalMaxBombers) {
    lastBomberAt = survivalElapsed;
    bombers.push(spawnBomber());
  }
}

// Nouveau bombardier sur un bord de l'écran, loin du joueur.
function spawnBomber() {
  let point = createVector(0, 0);
  for (let attempt = 0; attempt < 20; attempt++) {
    const side = floor(random(4));
    point = side === 0 ? createVector(random(width), -40)
      : side === 1 ? createVector(width + 40, random(height))
      : side === 2 ? createVector(random(width), height + 40)
      : createVector(-40, random(height));
    if (!player || point.dist(player.pos) > 400) break;
  }
  return new Bomber(point.x, point.y);
}

// Score = 10 points par seconde de survie + 50 par missile esquivé.
function survivalScore() {
  return Math.floor(survivalElapsed) * CONFIG.survivalPointsPerSecond + missilesDodged * CONFIG.survivalPointsPerDodge;
}

function endSurvival() {
  mode = "FIN";
  finalScore = survivalScore();
  const best = loadBestScore();
  const record = best === null || finalScore > best;
  if (record) saveBestScore(finalScore);
  document.getElementById("end-summary").textContent =
    `Survie ${survivalElapsed.toFixed(1)} s · ${missilesDodged} missiles esquivés · Score ${finalScore}`;
  document.getElementById("end-best").textContent = record ? "Nouveau meilleur score !" : `Meilleur score : ${best}`;
  document.getElementById("end").hidden = false;
}

function survivalHud() {
  if (mode === "FIN") return `Partie terminée · Score ${finalScore} · R : rejouer`;
  const ready = player ? player.flaresReadyIn() : 0;
  return `Survie · ${survivalElapsed.toFixed(1)} s · Score ${survivalScore()} · PV ${player ? player.health : 0}/${CONFIG.targetHealth}`
    + ` · Leurres ${ready > 0 ? `dans ${ready.toFixed(1)} s` : "prêts"} · Bombardiers ${bombers.length}`
    + ` · Esquivés ${missilesDodged} · Record ${loadBestScore() ?? "—"} · Espace ou clic droit : leurres · R : rejouer`;
}

// localStorage peut être indisponible : accès protégés, le jeu continue sans.
function loadBestScore() {
  try {
    const value = parseInt(localStorage.getItem(CONFIG.survivalStorageKey), 10);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

function saveBestScore(score) {
  try {
    localStorage.setItem(CONFIG.survivalStorageKey, String(score));
  } catch {
    // Sauvegarde impossible : le score reste affiché pour cette partie.
  }
=======
>>>>>>> upstream/main
}
