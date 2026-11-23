let vehicle;
let target;
let selector;
let debug = false;
const selectedBehavior = { name: "seek", target: null, weight: 1 };
const behaviors = [selectedBehavior];

function setup() {
  createCanvas(820, 440).parent("scene");
  selector = document.getElementById("behavior");
  vehicle = new Vehicle(width / 4, height / 2);
  target = new Vehicle(width * 0.7, height / 2, "#a5ec9c");
  target.maxSpeed = 2.5;
  selector.addEventListener("change", resetScene);
  resetScene();
}

function resetScene() {
  vehicle.pos.set(width / 4, height / 2);
  vehicle.vel.set(1, 0);
  vehicle.wanderTheta = -Math.PI / 2;
  target.pos.set(width * 0.7, height / 2);
  target.vel.set(2, -1);
}

function draw() {
  background("#182634");
  const behavior = selector.value;
  const movingTarget = behavior === "pursue" || behavior === "evade";
  if (!movingTarget && mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height) {
    target.pos.set(mouseX, mouseY);
  }

  selectedBehavior.name = behavior;
  selectedBehavior.target = movingTarget ? target : target.pos;
  vehicle.applyBehaviors(behaviors);
  if (debug) vehicle.showDebug(behavior, selectedBehavior.target);
  vehicle.update();
  vehicle.edges();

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
  vehicle.show();
}

function keyPressed(event) {
  if (event.key.toLowerCase() === "d" && !event.repeat) debug = !debug;
}
