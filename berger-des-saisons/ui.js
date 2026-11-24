// Interface DOM construite une fois, superposée au terrain sans piloter le chien.
class UI {
  constructor(vehicle, debugView) {
    this.vehicle = vehicle;
    this.debugView = debugView;
    this.controls = document.getElementById('sliders');
    this.checkbox = document.getElementById('debug');
    this.active = document.getElementById('arrive-active');
    this.status = document.getElementById('status');
    this.mode = document.getElementById('mode');
    this.fps = document.getElementById('fps');
    this.count = document.getElementById('count');
    this.stamina = document.getElementById('stamina');
    this.staminaText = document.getElementById('stamina-text');
    this.fields = [];
    this.slider('Vitesse du chien', 'px / image', 0.5, 10, 0.1,
      () => CONFIG.dog.maxSpeed, v => CONFIG.dog.maxSpeed = v);
    this.slider('Force du chien', 'max.', 0.01, 1, 0.01,
      () => CONFIG.dog.maxForce, v => CONFIG.dog.maxForce = v);
    this.slider('Freinage', 'px', 30, 220, 1,
      () => CONFIG.vehicle.slowRadius, v => CONFIG.vehicle.slowRadius = v);
    this.slider('Arrivée', 'poids', 0, 3, 0.05,
      () => this.vehicle.behaviors.require('arrive').weight,
      v => { CONFIG.weights.arrive = v; this.vehicle.behaviors.changeWeight('arrive', v); });
    this.slider('Moutons', 'animaux', 10, 60, 1,
      () => CONFIG.sheep.count, v => setSheepCount(v));
    this.slider('Rayon de peur', 'px', 50, 280, 5,
      () => CONFIG.sheep.fearRadius, v => CONFIG.sheep.fearRadius = v);
    this.slider('Voisinage', 'px', 25, 120, 5,
      () => CONFIG.sheep.perceptionRadius, v => CONFIG.sheep.perceptionRadius = v);
    for (const [name, label] of [['separation', 'Séparation'], ['align', 'Alignement'],
      ['cohesion', 'Cohésion'], ['flee', 'Fuite'], ['boundaries', 'Confinement']]) {
      this.slider(label, 'poids', 0, 6, 0.1, () => CONFIG.flockWeights[name], v => {
        CONFIG.flockWeights[name] = v;
        for (const animal of sheep) animal.behaviors.changeWeight(name, v);
      });
    }
    this.checkbox.addEventListener('change', () => {
      this.debugView.pinned = this.checkbox.checked;
      this.debugView.sync();
    });
    this.active.addEventListener('change', () => {
      this.vehicle.behaviors[this.active.checked ? 'activate' : 'deactivate']('arrive');
    });
    // Le chien garde la clé « socle » de l’étape 0 ; tous les moutons partagent
    // la même combinaison, enregistrée une fois depuis le premier mouton.
    document.getElementById('save').addEventListener('click', () => {
      const chien = this.vehicle.behaviors.save('socle');
      const troupeau = sheep[0].behaviors.save('troupeau');
      this.status.textContent = `Chien : ${chien.message} Troupeau : ${troupeau.message}`;
    });
    document.getElementById('load').addEventListener('click', () => {
      const chien = this.vehicle.behaviors.load('socle');
      CONFIG.weights.arrive = this.vehicle.behaviors.require('arrive').weight;
      // load valide tout avant de modifier : si le premier mouton refuse, aucun ne change.
      const troupeau = sheep[0].behaviors.load('troupeau');
      if (troupeau.ok) {
        for (const animal of sheep.slice(1)) animal.behaviors.load('troupeau');
        // Les moutons ajoutés plus tard par le curseur reprennent ces poids depuis CONFIG.
        for (const name of Object.keys(CONFIG.flockWeights)) {
          CONFIG.flockWeights[name] = sheep[0].behaviors.require(name).weight;
        }
      }
      this.status.textContent = `Chien : ${chien.message} Troupeau : ${troupeau.message}`;
      this.refresh();
    });
    this.refresh();
  }

  slider(label, unit, min, max, step, read, write) {
    const wrapper = document.createElement('label');
    const caption = document.createElement('span');
    const output = document.createElement('output');
    const input = document.createElement('input');
    caption.textContent = label;
    input.type = 'range';
    Object.assign(input, { min, max, step, value: read() });
    input.setAttribute('aria-label', label);
    const refresh = () => { input.value = read(); output.textContent = `${read()} ${unit}`; };
    input.addEventListener('input', () => { write(Number(input.value)); refresh(); });
    wrapper.append(caption, output, input);
    this.controls.append(wrapper);
    this.fields.push(refresh);
    refresh();
  }

  refresh() {
    this.fields.forEach(refresh => refresh());
    this.active.checked = this.vehicle.behaviors.require('arrive').active;
    this.checkbox.checked = this.debugView.pinned;
  }

  update(paused) {
    this.checkbox.checked = this.debugView.pinned;
    this.mode.textContent = paused ? 'En pause' : Vehicle.debug ? 'Vision IA' : 'À vous de guider';
    this.count.textContent = `${sheep.length} moutons · ${sheep.filter(s => s.fear > 0).length} alertés`;
    this.stamina.value = this.vehicle.endurance;
    this.staminaText.textContent = this.vehicle.exhausted ? 'Repos · relâchez Maj' :
      this.vehicle.sprinting ? 'Sprint' : `Endurance ${Math.round(this.vehicle.endurance * 100)} %`;
    // Mesure rafraîchie deux fois par seconde, sans multiplier les écritures DOM.
    if (frameCount % 30 === 0) this.fps.textContent = `${Math.round(frameRate())} images/s`;
  }
}
