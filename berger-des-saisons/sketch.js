// Étape 0 uniquement : un Vehicle arrive vers la souris dans un pré de test.
let vehicle, target, debugView, ui;
let paused = false;
let field;

function setup() {
  const canvas = createCanvas(CONFIG.width, CONFIG.height);
  canvas.parent('terrain');
  pixelDensity(1);
  frameRate(60);
  target = createVector(width * 0.64, height * 0.5);
  vehicle = new Vehicle(width * 0.35, height * 0.5);
  vehicle.behaviors.add('arrive', () => vehicle.arrive(target, 0), CONFIG.weights.arrive);
  debugView = new DebugView();
  ui = new UI(vehicle, debugView);
  // Décor immobile pré-rendu : aucune particule ni animal des étapes suivantes.
  field = createGraphics(width, height);
  field.background(CONFIG.palette.field);
  field.noFill();
  field.stroke(153, 177, 113, 55);
  field.strokeWeight(1);
  for (let x = -height; x < width; x += 48) field.line(x, 0, x + height, height);
  field.stroke('#829868');
  field.strokeWeight(2);
  field.rect(28, 28, width - 56, height - 56, 18);
  field.noStroke();
  field.fill('#61764f');
  field.textSize(12);
  field.text('PRAIRIE D’ESSAI  /  1280 × 720', 48, height - 46);
  // Une perte de focus doit libérer TAB pour éviter un debug bloqué.
  window.addEventListener('blur', () => { debugView.hold(false); ui.refresh(); });
}

function draw() {
  image(field, 0, 0);
  // Les valeurs du panneau deviennent effectives sans reconstruire le véhicule.
  vehicle.maxSpeed = CONFIG.vehicle.maxSpeed;
  vehicle.maxForce = CONFIG.vehicle.maxForce;
  vehicle.rayonZoneDeFreinage = CONFIG.vehicle.slowRadius;
  push();
  noFill();
  stroke('#687d51');
  strokeWeight(1.5);
  circle(target.x, target.y, 18);
  line(target.x - 15, target.y, target.x + 15, target.y);
  line(target.x, target.y - 15, target.x, target.y + 15);
  pop();
  if (!paused) {
    vehicle.applyBehaviors();
    vehicle.update();
  }
  vehicle.show();
  debugView.show(vehicle);
  ui.update(paused);
}

// Le repère logique de p5 reste à 1280 × 720 même si le canvas est réduit en CSS.
function mouseMoved() {
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) target.set(mouseX, mouseY);
}
function mouseDragged() { mouseMoved(); }

function restart() {
  vehicle.pos.set(width * 0.35, height * 0.5);
  vehicle.vel.set(0, 0);
  vehicle.acc.set(0, 0);
  target.set(width * 0.64, height * 0.5);
  vehicle.behaviors.lastForces.clear();
  paused = false;
}

function keyPressed(event) {
  // Préserver la saisie et la navigation native par TAB dans le panneau.
  const tag = event?.target?.tagName;
  if (['SELECT', 'TEXTAREA'].includes(tag) ||
      (tag === 'INPUT' && !['range', 'checkbox'].includes(event.target.type))) return;
  if (keyCode === TAB && ['INPUT', 'BUTTON', 'SUMMARY'].includes(tag)) return;
  if (keyCode === TAB) { debugView.hold(true); return false; }
  if (event?.repeat) return;
  if (key.toLowerCase() === 'd') { debugView.toggle(); ui.refresh(); }
  if (key.toLowerCase() === 'p') paused = !paused;
  if (key.toLowerCase() === 'r') restart();
}

function keyReleased() {
  if (keyCode === TAB) { debugView.hold(false); return false; }
}
