// La vision effective est le verrou D/checkbox OU le maintien temporaire de TAB.
class DebugView {
  constructor() {
    this.pinned = false;
    this.held = false;
  }

  sync() { Vehicle.debug = this.pinned || this.held; }
  toggle() { this.pinned = !this.pinned; this.sync(); }
  hold(value) { this.held = value; this.sync(); }

  // Les méthodes du cours dessinent leurs repères pendant le calcul des forces.
  // Cette couche ajoute les contributions pondérées, sans recalculer les comportements.
  show(vehicle) {
    if (!Vehicle.debug) return;
    push();
    for (const [name, force] of vehicle.behaviors.lastForces) {
      const col = CONFIG.debug.colors[name] || CONFIG.debug.colors.flock;
      vehicle.drawVector(vehicle.pos, force.copy().mult(CONFIG.debug.scale), col);
    }
    const names = Array.from(vehicle.behaviors.entries.values())
      .filter(b => b.active).map(b => b.name).join(' + ') || 'aucun comportement';
    noStroke();
    fill(CONFIG.palette.ink);
    textAlign(CENTER);
    textSize(13);
    text(names, vehicle.pos.x, vehicle.pos.y - 30);
    pop();
  }
}
