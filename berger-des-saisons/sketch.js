// Étape 1 : chien piloté à la souris et troupeau autonome, simulation plane.
let dog, target, debugView, ui, field, gameCanvas;
const sheep = []; // Tableau stable partagé par tous les moutons.
let paused = false;
let sprintRequested = false;

function setup() {
  gameCanvas = createCanvas(CONFIG.width, CONFIG.height);
  gameCanvas.parent('terrain');
  pixelDensity(1);
  frameRate(60);
  target = createVector(310, height * 0.58);
  dog = new Dog(210, height * 0.58, target);
  setSheepCount(CONFIG.sheep.count);
  debugView = new DebugView();
  ui = new UI(dog, debugView);
  // Décor immobile pré-rendu, indépendant des agents et de leurs forces.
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
  field.text('LE PRÉ COMMUN  /  APPROCHEZ LE TROUPEAU EN DOUCEUR', 48, height - 72);
  // Une perte de focus ne doit laisser ni TAB ni Maj dans un état maintenu.
  window.addEventListener('blur', () => {
    sprintRequested = false;
    debugView.hold(false);
    ui.refresh();
  });
}

// Ajout/retrait en fin de tableau : les moutons existants gardent leur état.
function setSheepCount(count) {
  CONFIG.sheep.count = Math.max(CONFIG.sheep.minCount, Math.min(CONFIG.sheep.maxCount, Math.round(count)));
  if (sheep.length > CONFIG.sheep.count) sheep.length = CONFIG.sheep.count;
  while (sheep.length < CONFIG.sheep.count) {
    // Échantillonnage du placement initial seulement, pas un nouvel algorithme de pilotage.
    let x, y;
    for (let attempt = 0; attempt < 200; attempt++) {
      x = random(width * 0.45, width * 0.85);
      y = random(height * 0.30, height * 0.78);
      if (!sheep.some(s => (s.pos.x - x) ** 2 + (s.pos.y - y) ** 2 < 24 ** 2)) break;
    }
    sheep.push(new Sheep(x, y, dog, sheep));
  }
}

function stepWorld(dt) {
  dog.prepare(dt, sprintRequested);
  for (const animal of sheep) animal.prepare();
  // Toutes les forces sont calculées AVANT le déplacement du moindre agent.
  // Ainsi chaque mouton voit le même état du troupeau et la même position du chien.
  dog.applyBehaviors();
  for (const animal of sheep) animal.applyBehaviors();
  dog.update();
  for (const animal of sheep) animal.update();
  // Le cap est un état de simulation, le rendu ne le modifie pas.
  for (const animal of [dog, ...sheep]) {
    if (animal.vel.magSq() > 0.001) animal.heading = animal.vel.heading();
  }
}

function draw() {
  image(field, 0, 0);
  // Les méthodes copiées dessinent encore leur debug lors du calcul des forces.
  // À l’étape 10, cette couche sera projetée au sol sans toucher aux algorithmes.
  if (!paused) stepWorld(Math.min(deltaTime / 1000, 0.1));
  push();
  noFill();
  stroke('#687d51');
  strokeWeight(1.5);
  circle(target.x, target.y, 18);
  line(target.x - 15, target.y, target.x + 15, target.y);
  line(target.x, target.y - 15, target.x, target.y + 15);
  pop();
  for (const animal of sheep) animal.show();
  dog.show();
  for (const animal of sheep) debugView.show(animal);
  debugView.show(dog);
  ui.update(paused);
}

// p5 convertit les coordonnées du canvas affiché vers le repère logique 1280 × 720.
// Un mouvement au-dessus du panneau superposé ne doit jamais déplacer la cible.
function mouseMoved(event) {
  if (event?.target !== gameCanvas.elt) return;
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) target.set(mouseX, mouseY);
}
function mouseDragged(event) { mouseMoved(event); }

function restart() {
  dog.pos.set(210, height * 0.58);
  dog.vel.set(0, 0);
  dog.acc.set(0, 0);
  dog.heading = 0;
  dog.endurance = 1;
  dog.exhausted = false;
  dog.sprinting = false;
  sprintRequested = false;
  target.set(310, height * 0.58);
  dog.behaviors.lastForces.clear();
  sheep.length = 0;
  setSheepCount(CONFIG.sheep.count);
  paused = false;
}

function keyPressed(event) {
  // Préserver la saisie et la navigation native par TAB dans le panneau.
  const tag = event?.target?.tagName;
  if (['SELECT', 'TEXTAREA'].includes(tag) ||
      (tag === 'INPUT' && !['range', 'checkbox'].includes(event.target.type))) return;
  if (keyCode === TAB && ['INPUT', 'BUTTON', 'SUMMARY'].includes(tag)) return;
  if (keyCode === TAB) { debugView.hold(true); return false; }
  if (keyCode === SHIFT) { sprintRequested = true; return; }
  if (event?.repeat) return;
  if (key.toLowerCase() === 'd') { debugView.toggle(); ui.refresh(); }
  if (key.toLowerCase() === 'p') paused = !paused;
  if (key.toLowerCase() === 'r') restart();
}

function keyReleased() {
  if (keyCode === SHIFT) sprintRequested = false;
  if (keyCode === TAB) { debugView.hold(false); return false; }
}
