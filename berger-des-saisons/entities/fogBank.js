// Nappe de brouillard léger (automne) : un Vehicle très lent qui dérive avec wander (dossier 4). Elle
// n’agit sur aucun animal. Sortie d’un côté du pré, elle revient par le côté opposé (replacement,
// comme la réapparition des pétales en haut ; pas de boundaries, qui dessinerait son cadre en vision IA).
class FogBank extends Vehicle {
  constructor(x, y, style) {
    super(x, y);
    this.style = style; // CONFIG.autumn.fog
    this.maxSpeed = style.maxSpeed;
    this.maxForce = style.maxForce;
    this.size = random(style.size[0], style.size[1]);
    this.wanderRadius = 30; // Petit cercle de wander : la nappe change lentement de direction.
    this.distanceCercle = 80;
    this.vel = p5.Vector.random2D().mult(style.maxSpeed);
    this.behaviors.add('wander', () => this.wander(), 1);
  }

  // Les repères de wander ne sont pas dessinés pour le brouillard.
  drawWanderDebug() {}

  // Une image : force, intégration, puis retour par le côté opposé.
  step() {
    this.applyBehaviors();
    this.update();
    const m = this.size / 2;
    if (this.pos.x < -m) this.pos.x = CONFIG.world.width + m; else if (this.pos.x > CONFIG.world.width + m) this.pos.x = -m;
    if (this.pos.y < -m) this.pos.y = CONFIG.world.height + m; else if (this.pos.y > CONFIG.world.height + m) this.pos.y = -m;
  }

  // Trois ellipses blanches très transparentes qui se chevauchent.
  show() {
    push();
    noStroke();
    fill(244, 241, 234, this.style.alpha);
    const s = this.size;
    ellipse(this.pos.x, this.pos.y, s, s * 0.42);
    ellipse(this.pos.x - s * 0.22, this.pos.y + s * 0.05, s * 0.6, s * 0.3);
    ellipse(this.pos.x + s * 0.25, this.pos.y - s * 0.04, s * 0.55, s * 0.28);
    pop();
  }
}
