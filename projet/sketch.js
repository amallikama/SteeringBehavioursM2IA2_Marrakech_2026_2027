const vehicles = [];
const targets = [];
let referenceTarget;
let glow;
let selector;
let debugToggle;
// Les valeurs des curseurs sont aussi reprises par les prochains vaisseaux créés.
const vehicleSettings = {};
const targetSettings = {};
const selectedBehavior = { name: "seek", target: null, weight: 1 };
const behaviors = [selectedBehavior];

function setup() {
  createCanvas(1600, 900).parent("scene");
  selector = document.getElementById("behavior");
  debugToggle = document.getElementById("debug");
  referenceTarget = new Vehicle(width * 0.7, height / 2, "#a5ec9c");
  referenceTarget.maxSpeed = 2.5;
  glow = new RainbowGlow(width / 2, height / 2);

  bindVehicleRange("ship-speed", "maxSpeed");
  bindVehicleRange("ship-force", "maxForce");
  bindVehicleRange("ship-size", "r");
  bindVehicleRange("ship-detection", "detectionRadius");
  bindVehicleRange("braking-radius", "brakingRadius");
  bindVehicleRange("prediction-frames", "predictionFrames");
  bindVehicleRange("wander-radius", "wanderRadius");
  bindVehicleRange("wander-distance", "wanderDistance");
  bindVehicleRange("wander-variation", "wanderVariation");
  bindRange("behavior-weight", value => { selectedBehavior.weight = value; });
  bindRange("ship-count", resizeFleet);
  bindTargetRange("target-detection", "detectionRadius");
  bindTargetRange("target-escape-distance", "escapeDistance");
  bindTargetRange("target-flee-speed", "fleeSpeed");
  bindTargetRange("target-flee-force", "fleeForce");
  bindRange("target-count", resizeTargets);
  bindRange("glow-radius", value => { glow.radius = value; });
  bindRange("glow-opacity", value => { glow.opacity = value / 100; });
  bindRange("glow-speed", value => { glow.colorSpeed = value; });
  selector.addEventListener("change", resetScene);
  resetScene();
}

function bindVehicleRange(id, property) {
  bindRange(id, value => {
    vehicleSettings[property] = value;
    for (const vehicle of vehicles) vehicle[property] = value;
  });
}

function bindTargetRange(id, property) {
  bindRange(id, value => {
    targetSettings[property] = value;
    for (const target of targets) target[property] = value;
  });
}

function bindRange(id, applyValue) {
  const slider = document.getElementById(id);
  const output = document.querySelector(`output[for="${id}"]`);
  function sync() {
    output.value = slider.value;
    applyValue(slider.valueAsNumber);
  }
  slider.addEventListener("input", sync);
  sync();
}

function resizeFleet(count) {
  if (count < vehicles.length) vehicles.length = count;

  while (vehicles.length < count) {
    const vehicle = new Vehicle(width / 4, height / 2);
    Object.assign(vehicle, vehicleSettings);
    placeVehicle(vehicle, vehicles.length);
    vehicles.push(vehicle);
  }
}

function resizeTargets(count) {
  if (count < targets.length) targets.length = count;
  while (targets.length < count) {
    const target = new Target();
    Object.assign(target, targetSettings);
    targets.push(target);
  }
  syncTargetCount();
}

function syncTargetCount() {
  // Le curseur indique la population vivante : une mort ne recrée pas de cible.
  document.getElementById("target-count").value = targets.length;
  document.querySelector('output[for="target-count"]').value = targets.length;
  document.getElementById("targets-alive").value = targets.length;
}

function placeVehicle(vehicle, index) {
  vehicle.pos.set(index === 0 ? width / 4 : random(vehicle.r, width - vehicle.r),
    index === 0 ? height / 2 : random(vehicle.r, height - vehicle.r));
  vehicle.vel.set(index === 0 ? 1 : cos(index), index === 0 ? 0 : sin(index)).limit(vehicle.maxSpeed);
  vehicle.acc.set(0, 0);
  vehicle.wanderTheta = -Math.PI / 2;
}

function resetScene() {
  vehicles.forEach(placeVehicle);
  referenceTarget.pos.set(width * 0.7, height / 2);
  referenceTarget.vel.set(2, -1);
}

function draw() {
  background("#182634");
  const behavior = selector.value;
  const movingTarget = behavior === "pursue" || behavior === "evade";
  if (mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) {
    glow.pos.set(mouseX, mouseY);
    if (!movingTarget) referenceTarget.pos.set(mouseX, mouseY);
  }
  glow.update();
  glow.show();

  const fallbackTarget = movingTarget ? referenceTarget : referenceTarget.pos;
  const elapsedSeconds = deltaTime / 1000;
  // Toutes les décisions utilisent les positions du début de l'image.
  for (const target of targets) target.applyBehaviors(vehicles, elapsedSeconds);
  for (const vehicle of vehicles) {
    vehicle.detectedTarget = vehicle.findNearest(targets);
    selectedBehavior.name = vehicle.detectedTarget ? "seek" : behavior;
    selectedBehavior.target = vehicle.detectedTarget ? vehicle.detectedTarget.pos : fallbackTarget;
    vehicle.applyBehaviors(behaviors);
  }
  for (const vehicle of vehicles) {
    vehicle.update();
    vehicle.edges();
  }
  for (const target of targets) target.update();

  // Un seul impact par cible et par image. Le parcours inverse permet de retirer
  // les morts sans sauter une cible, même lors de contacts simultanés.
  const previousTargetCount = targets.length;
  for (let index = targets.length - 1; index >= 0; index--) {
    const target = targets[index];
    if (target.findNearest(vehicles, 5)) {
      target.takeHit();
      if (target.health <= 0) targets.splice(index, 1);
    }
  }
  if (targets.length !== previousTargetCount) syncTargetCount();

  // Le repère en croix permet de continuer les essais du mode hors détection.
  if (movingTarget) {
    referenceTarget.update();
    referenceTarget.bounceEdges();
  }
  if (behavior !== "wander") {
    push();
    stroke("#a5ec9c");
    const x = referenceTarget.pos.x;
    const y = referenceTarget.pos.y;
    line(x - 7, y, x + 7, y);
    line(x, y - 7, x, y + 7);
    pop();
  }
  for (const target of targets) {
    if (debugToggle.checked) target.showDebug();
    target.show();
  }
  for (const vehicle of vehicles) {
    if (debugToggle.checked) {
      vehicle.showDebug(vehicle.detectedTarget ? "seek" : behavior, fallbackTarget);
    }
    vehicle.show();
  }
}

function keyPressed(event) {
  if (event.key.toLowerCase() === "d" && !event.repeat && !event.ctrlKey && !event.metaKey) {
    debugToggle.checked = !debugToggle.checked;
  }
}
