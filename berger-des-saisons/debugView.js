// La vision effective est le verrou D/checkbox OU le maintien temporaire de TAB.
// Les méthodes copiées du cours (seek, pursue, pursuePerfect, follow, avoidCorrige, Path) sont restées
// identiques : elles dessinent leurs repères pendant le calcul des forces, comme chez le professeur.
// DebugView décide si ces dessins sont visibles : hors vision IA (ou calque masqué), les fonctions de
// dessin de p5 sont remplacées par des fonctions vides le temps du calcul d’un comportement (compute).
// Le drapeau global « debug » du dossier 5-3 (follow) est lu ici : c’est la vision IA, calque « suivi ».
// Rien ne change dans les forces : seuls les tracés sont rendus muets.
const P5_DRAWING = ['push', 'pop', 'fill', 'noFill', 'stroke', 'noStroke', 'strokeWeight', 'circle', 'ellipse', 'line',
  'rect', 'triangle', 'beginShape', 'vertex', 'endShape', 'text', 'textSize', 'textAlign', 'translate', 'rotate', 'point', 'arc'];
Object.defineProperty(window, 'debug', { configurable: true, get: () => Vehicle.debug && CONFIG.debugLayers.leader });
class DebugView {
  // Calque de la vision IA qui montre les repères d’un comportement (par son nom dans BehaviorManager).
  static layerOf(name) {
    return { avoid: 'avoid', follow: 'leader', hunt: 'wolves' }[name] || 'forces';
  }

  // Calcule fn ; ses dessins ne sont visibles qu’en vision IA, calque du comportement coché.
  static compute(name, fn) {
    if (Vehicle.debug && CONFIG.debugLayers[DebugView.layerOf(name)]) return fn();
    const saved = {};
    const noop = () => {};
    for (const k of P5_DRAWING) { saved[k] = window[k]; window[k] = noop; }
    try { return fn(); } finally { for (const k of P5_DRAWING) window[k] = saved[k]; }
  }

  // Sentier de l’été en vision IA : Path.display du cours (identique) pour la partie suivie, puis le
  // segment de retour du chemin fermé, jamais suivi, en pointillés gris (ce que faisait la version adaptée).
  static drawPath(path, returnFrom) {
    const visible = new Path();
    visible.radius = path.radius;
    for (const p of path.points.slice(0, returnFrom + 1)) visible.addPoint(p.x, p.y);
    push();
    stroke(175); strokeWeight(path.radius * 2); noFill(); strokeJoin(ROUND);
    beginShape(); for (const v of visible.points) vertex(v.x, v.y); endShape();
    stroke(0); strokeWeight(1);
    beginShape(); for (const v of visible.points) vertex(v.x, v.y); endShape();
    drawingContext.setLineDash([4, 6]);
    stroke(120, 120, 120, 110);
    beginShape();
    for (let i = returnFrom; i <= path.points.length; i++) vertex(path.points[i % path.points.length].x, path.points[i % path.points.length].y);
    endShape();
    drawingContext.setLineDash([]);
    pop();
  }

  constructor() {
    this.pinned = false;
    this.held = false;
    // Deux drawVector du cours partagent ce nom : celui du dossier 6 (pos, v, couleur), gardé dans Vehicle,
    // et celui du dossier 2 (pos, v), toujours rouge, qu’appelle pursue (identique). Un trait demandé
    // sans couleur prend donc le rouge du dossier 2 ; aucun des deux extraits n’est modifié.
    const p5Stroke = window.stroke;
    window.stroke = (...args) => (args.length === 1 && args[0] === undefined ? p5Stroke('red') : p5Stroke(...args));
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
