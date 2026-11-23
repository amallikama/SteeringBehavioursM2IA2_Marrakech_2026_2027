const vehicles = [];
let target;
let glow;
let selector;
let debugToggle;
// Les valeurs des curseurs sont aussi reprises par les prochains vaisseaux créés.
const vehicleSettings = {};
const selectedBehavior = { name: "seek", target: null, weight: 1 };
const behaviors = [selectedBehavior];

function setup() {
  createCanvas(1600, 900).parent("scene");
  selector = document.getElementById("behavior");
  debugToggle = document.getElementById("debug");
  target = new Vehicle(width * 0.7, height / 2, "#a5ec9c");
  target.maxSpeed = 2.5;
  glow = new RainbowGlow(width / 2, height / 2);

  bindVehicleRange("ship-speed", "maxSpeed");
  bindVehicleRange("ship-force", "maxForce");
  bindVehicleRange("ship-size", "r");
  bindVehicleRange("braking-radius", "brakingRadius");
  bindVehicleRange("prediction-frames", "predictionFrames");
  bindVehicleRange("wander-radius", "wanderRadius");
  bindVehicleRange("wander-distance", "wanderDistance");
  bindVehicleRange("wander-variation", "wanderVariation");
  bindRange("behavior-weight", value => { selectedBehavior.weight = value; });
  bindRange("ship-count", resizeFleet);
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

function placeVehicle(vehicle, index) {
  vehicle.pos.set(index === 0 ? width / 4 : random(vehicle.r, width - vehicle.r),
    index === 0 ? height / 2 : random(vehicle.r, height - vehicle.r));
  vehicle.vel.set(index === 0 ? 1 : cos(index), index === 0 ? 0 : sin(index)).limit(vehicle.maxSpeed);
  vehicle.acc.set(0, 0);
  vehicle.wanderTheta = -Math.PI / 2;
}

function resetScene() {
  vehicles.forEach(placeVehicle);
  target.pos.set(width * 0.7, height / 2);
  target.vel.set(2, -1);
}

function draw() {
  background("#182634");
  const behavior = selector.value;
  const movingTarget = behavior === "pursue" || behavior === "evade";
  if (mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) {
    glow.pos.set(mouseX, mouseY);
    if (!movingTarget) target.pos.set(mouseX, mouseY);
  }
  glow.update();
  glow.show();

  selectedBehavior.name = behavior;
  selectedBehavior.target = movingTarget ? target : target.pos;
  for (const vehicle of vehicles) {
    vehicle.applyBehaviors(behaviors);
    if (debugToggle.checked) vehicle.showDebug(behavior, selectedBehavior.target);
    vehicle.update();
    vehicle.edges();
    vehicle.show();
  }

  if (movingTarget) {
    // La cible rebondit pour rester visible lors des essais de prédiction.
    target.update();
    if (target.pos.x < target.r || target.pos.x > width - target.r) target.vel.x *= -1;
    if (target.pos.y < target.r || target.pos.y > height - target.r) target.vel.y *= -1;
    target.show();
  } else if (behavior !== "wander") {
    push();
    noStroke();
    fill(target.color);
    circle(target.pos.x, target.pos.y, target.r);
    pop();
  }
}

function keyPressed(event) {
  if (event.key.toLowerCase() === "d" && !event.repeat && !event.ctrlKey && !event.metaKey) {
    debugToggle.checked = !debugToggle.checked;
  }
}
