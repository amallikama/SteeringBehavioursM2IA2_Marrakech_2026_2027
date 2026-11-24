// Interface DOM construite une fois ; les contrôles restent hors du terrain.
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
    this.fields = [];
    this.slider('Vitesse', 'px / image', 0.5, 10, 0.1,
      () => CONFIG.vehicle.maxSpeed, v => CONFIG.vehicle.maxSpeed = v);
    this.slider('Force', 'max.', 0.01, 1, 0.01,
      () => CONFIG.vehicle.maxForce, v => CONFIG.vehicle.maxForce = v);
    this.slider('Freinage', 'px', 30, 220, 1,
      () => CONFIG.vehicle.slowRadius, v => CONFIG.vehicle.slowRadius = v);
    this.slider('Arrivée', 'poids', 0, 3, 0.05,
      () => this.vehicle.behaviors.require('arrive').weight,
      v => { CONFIG.weights.arrive = v; this.vehicle.behaviors.changeWeight('arrive', v); });
    this.checkbox.addEventListener('change', () => {
      this.debugView.pinned = this.checkbox.checked;
      this.debugView.sync();
    });
    this.active.addEventListener('change', () => {
      this.vehicle.behaviors[this.active.checked ? 'activate' : 'deactivate']('arrive');
    });
    document.getElementById('save').addEventListener('click', () => {
      this.status.textContent = this.vehicle.behaviors.save('socle').message;
    });
    document.getElementById('load').addEventListener('click', () => {
      this.status.textContent = this.vehicle.behaviors.load('socle').message;
      CONFIG.weights.arrive = this.vehicle.behaviors.require('arrive').weight;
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
    // Mesure rafraîchie deux fois par seconde, sans multiplier les écritures DOM.
    if (frameCount % 30 === 0) this.fps.textContent = `${Math.round(frameRate())} images/s`;
  }
}
