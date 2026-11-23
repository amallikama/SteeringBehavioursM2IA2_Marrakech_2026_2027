const vehicles = [];
let target;
let glow;
let selector;
let debugToggle;
let fleeToggle;
let shipSpeed = 4;
let shipForce = 0.15;
const selectedBehavior = { name: "seek", target: null, weight: 1 };
const behaviors = [selectedBehavior];

function setup() {
  createCanvas(1600, 900).parent("scene");
  selector = document.getElementById("behavior");
  debugToggle = document.getElementById("debug");
  fleeToggle = document.getElementById("flee");
  target = new Target(width * 0.7, height / 2);
  glow = new RainbowGlow(width / 2, height / 2);

  bindRange("ship-count", resizeFleet);
  bindRange("ship-speed", value => {
    shipSpeed = value;
    for (const vehicle of vehicles) vehicle.maxSpeed = value;
  });
  bindRange("ship-force", value => {
    shipForce = value;
    for (const vehicle of vehicles) vehicle.maxForce = value;
  });
  bindRange("glow-radius", value => { glow.radius = value; });
  bindRange("glow-opacity", value => { glow.opacity = value / 100; });
  bindRange("glow-speed", value => { glow.colorSpeed = value; });
  selector.addEventListener("change", () => {
    fleeToggle.checked = selector.value === "flee";
    resetScene();
  });
  fleeToggle.addEventListener("change", () => {
    // Le changement de force se fait à la prochaine image, en conservant l'élan.
    selector.value = fleeToggle.checked ? "flee" : "seek";
  });
  resetScene();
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
    vehicle.maxSpeed = shipSpeed;
    vehicle.maxForce = shipForce;
    placeVehicle(vehicle, vehicles.length);
    vehicles.push(vehicle);
  }
}

function placeVehicle(vehicle, index) {
  vehicle.pos.set(index === 0 ? width / 4 : random(20, width - 20),
    index === 0 ? height / 2 : random(20, height - 20));
  vehicle.vel.set(index === 0 ? 1 : cos(index), index === 0 ? 0 : sin(index)).limit(shipSpeed);
  vehicle.acc.set(0, 0);
  vehicle.wanderTheta = -Math.PI / 2;
}

function resetScene() {
  vehicles.forEach(placeVehicle);
  target.pos.set(width * 0.7, height / 2);
  target.vel.set(p5.Vector.random2D()).mult(target.maxSpeed);
}

function draw() {
  background("#182634");
  const behavior = selector.value;
  const movingTarget = behavior !== "arrive" && behavior !== "wander";
  if (mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) {
    glow.pos.set(mouseX, mouseY);
    if (behavior === "arrive") target.pos.set(mouseX, mouseY);
  }
  glow.update();
  glow.show();

  if (movingTarget) target.update();
  selectedBehavior.name = behavior;
  selectedBehavior.target = behavior === "pursue" || behavior === "evade" ? target : target.pos;
  for (const vehicle of vehicles) {
    vehicle.applyBehaviors(behaviors);
    if (debugToggle.checked) vehicle.showDebug(behavior, selectedBehavior.target);
    vehicle.update();
    vehicle.edges();
    vehicle.show();
  }

  // Une capture correspond au centre d'un vaisseau strictement dans le rayon
  // de la cible. Tester après le déplacement de toute la flotte permet un seul
  // repositionnement par image, même si plusieurs vaisseaux l'atteignent ensemble.
  if (movingTarget && vehicles.some(vehicle => vehicle.pos.dist(target.pos) < target.r)) {
    target.respawn();
  }
  if (behavior !== "wander") {
    if (debugToggle.checked && movingTarget) target.showDebug();
    target.show();
  }
}

function keyPressed(event) {
  if (event.key.toLowerCase() === "d" && !event.repeat && !event.ctrlKey && !event.metaKey) {
    debugToggle.checked = !debugToggle.checked;
  }
}
