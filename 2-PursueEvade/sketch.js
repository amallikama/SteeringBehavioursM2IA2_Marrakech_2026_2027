let pursuer;
let targets = [];
let sliderVitesseMaxCible;
let debugCheckbox;

function setup() {
  createCanvas(windowWidth, windowHeight);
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
  background(0);
  pursuer.maxSpeed = CONFIG.attackerSpeed;
  pursuer.maxForce = CONFIG.attackerForce;
  pursuer.rayonDetection = CONFIG.attackerDetection;
  pursuer.applyBehaviors(targets);
  for (const candidate of targets) candidate.applyBehaviors(pursuer);

  pursuer.update();
  pursuer.edges();
  pursuer.show();
  pursuer.showInterception();
  if (CONFIG.debug) pursuer.showDebug(pursuer.target);
  for (const candidate of targets) {
    candidate.update();
    candidate.edges();
    candidate.show();
    if (CONFIG.debug) candidate.showDebug();
  }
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
