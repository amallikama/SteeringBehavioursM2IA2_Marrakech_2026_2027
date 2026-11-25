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
    // Calque « forces du troupeau » : contributions pondérées de chaque comportement.
    if (CONFIG.debugLayers.forces) {
      for (const [name, force] of vehicle.behaviors.lastForces) {
        const col = CONFIG.debug.colors[name] || CONFIG.debug.colors.flock;
        vehicle.drawVector(vehicle.pos, force.copy().mult(CONFIG.debug.scale), col);
      }
    }
    // Un agent peut choisir ses propres étiquettes (le mouton n’affiche que sa fuite) ;
    // sinon on liste ses comportements actifs.
    const labels = vehicle.debugLabels ? vehicle.debugLabels() : this.activeLabels(vehicle);
    if (labels.length === 0) { pop(); return; } // Rien à signaler : pas de texte.
    const names = labels.join('\n');
    noStroke();
    fill(CONFIG.palette.ink);
    textAlign(CENTER);
    textSize(10);
    textLeading(11);
    text(names, vehicle.pos.x, vehicle.pos.y - 24 - (labels.length - 1) * 11);
    pop();
  }

  // Étiquettes par défaut (le chien) : comportements actifs, avec leur nom en français.
  activeLabels(vehicle) {
    if (!CONFIG.debugLayers.forces) return []; // Étiquettes de comportements : calque « forces ».
    const labels = [];
    for (const behavior of vehicle.behaviors.entries.values()) {
      if (!behavior.active) continue;
      // Le confinement est inscrit seulement lorsqu’il produit effectivement une force.
      if (behavior.name === 'boundaries') {
        const force = vehicle.behaviors.lastForces.get('boundaries');
        if (!force || force.magSq() === 0) continue;
      }
      labels.push(({ boundaries: 'bords', arrive: 'arrive', flee: 'fuite' })[behavior.name] || behavior.name);
    }
    return labels.length ? labels : ['aucun'];
  }
}
