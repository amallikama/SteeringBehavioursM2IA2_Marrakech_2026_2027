// Été : la transhumance. Le troupeau part du pâturage du sud, suit le sentier derrière le bélier
// (follow de 5-3), traverse le bras de la rivière par le pont de pierre, en file indienne, monte par le
// village et les lacets, puis entre dans l’enclos. L’eau (gué) ralentit et entraîne vers l’aval ; des
// abeilles butinent autour de deux ruches. Rivière, berges, gué et pont : ceux de la vallée (Valley).
class Summer extends Season {
  constructor() {
    super(CONFIG.seasons.summer);
    const c = CONFIG.summer, v = CONFIG.valley;
    // Sentier : Path du dossier 5-3. Les derniers points sont hors du pré : le segment de retour du
    // chemin fermé ne passe jamais dans la zone de jeu (follow reste identique au cours).
    this.path = new Path();
    this.path.radius = c.pathRadius;
    for (const [x, y] of c.path) this.path.addPoint(x, y);
    this.bees = [];
    // Sortie du pont : cible du premier mouton de la file, 60 px au-delà de la rive nord.
    this.bridgeExit = createVector(v.bridge.x, v.river.y - 60);
    // Fin du sentier : le bélier s’y arrête et attend que le chien le fasse entrer.
    const [ex, ey] = c.path[c.pathEnd];
    this.pathEnd = createVector(ex, ey);
  }

  // Le troupeau part du pâturage du sud, le chien derrière lui.
  spawnArea() { return CONFIG.summer.spawn; }
  dogStart() { return CONFIG.summer.dogStart; }

  // Les abeilles font peur aux moutons.
  threats() { return this.bees; }

  // Le bélier suit le sentier au lieu d’errer ; à la fin du sentier, il attend (arrive) : commutation
  // follow → wait dans updateRam().
  setupRam(ram) {
    ram.behaviors.deactivate('wander');
    ram.behaviors.add('follow', () => ram.follow(this.path), CONFIG.summer.followWeight);
    ram.behaviors.add('wait', () => ram.arrive(this.pathEnd, 0), CONFIG.summer.waitWeight);
    ram.behaviors.deactivate('wait');
    ram.reachedPathEnd = false;
  }

  // Une fois arrivé à moins de waitRadius de la fin du sentier, le bélier cesse de le suivre et attend.
  updateRam(ram) {
    if (ram.penned || ram.reachedPathEnd || !ram.behaviors.getBehavior('follow')) return;
    if (ram.pos.dist(this.pathEnd) < CONFIG.summer.waitRadius) {
      ram.reachedPathEnd = true;
      ram.behaviors.deactivate('follow').activate('wait');
    }
  }

  setup() {
    super.setup();
    this.bees.length = 0;
    const c = CONFIG.summer;
    for (let i = 0; i < c.bees; i++) {
      const [hx, hy] = c.hives[i % c.hives.length];
      this.bees.push(new Bee(createVector(hx, hy)));
    }
  }

  update() {
    for (const bee of this.bees) bee.step();
  }

  show() {
    // Ruches, puis abeilles ; en vision IA (calque « suivi du bélier »), le Path du cours.
    push();
    for (const [hx, hy] of CONFIG.summer.hives) {
      Light.shadow(hx, hy, 0, 30, 18);
      noStroke();
      fill('#d9a74a');
      for (let k = 0; k < 3; k++) ellipse(hx, hy - k * 7, 26 - k * 6, 10);
      fill('#5a3d1e');
      circle(hx, hy + 2, 5);
    }
    pop();
    // Sentier visible en trait plein, segment de retour du chemin fermé en pointillés gris (jamais suivi).
    if (Vehicle.debug && CONFIG.debugLayers.leader) DebugView.drawPath(this.path, CONFIG.summer.pathEnd);
    for (const bee of this.bees) bee.show();
  }
}
