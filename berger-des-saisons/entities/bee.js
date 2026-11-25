// Abeille de l’été : un Vehicle qui erre (wander du dossier 4) autour de sa ruche. Si elle s’en
// éloigne de plus de beeRange, elle y revient par arrive (dossier 3) : commutation wander / retour.
// Les moutons la fuient (Sheep.prepare la compte parmi les menaces).
class Bee extends Vehicle {
  constructor(hive) {
    super(hive.x + random(-30, 30), hive.y + random(-30, 30));
    const c = CONFIG.summer;
    this.hive = hive.copy();
    this.fearRadius = c.beeFearRadius; // Rayon de peur des moutons pour une abeille (× personnalité).
    this.maxSpeed = c.beeMaxSpeed;
    this.maxForce = c.beeMaxForce;
    this.r = 4;
    this.wanderRadius = 25; // Petits cercles de wander : vol nerveux autour de la ruche.
    this.distanceCercle = 30;
    this.vel = p5.Vector.random2D().mult(c.beeMaxSpeed);
    this.behaviors.add('wander', () => this.wander(), 1);
    this.behaviors.add('home', () => this.arrive(this.hive, 0), 1.5);
    this.behaviors.deactivate('home');
  }

  // Les repères de wander ne sont pas dessinés pour les abeilles (vue lisible).
  drawWanderDebug() {}

  // Sélection d’action : trop loin de la ruche => retour, sinon errance.
  step() {
    const away = this.pos.dist(this.hive) > CONFIG.summer.beeRange;
    this.behaviors[away ? 'activate' : 'deactivate']('home');
    this.applyBehaviors();
    this.update();
    if (this.vel.magSq() > 0.0001) this.heading = this.vel.heading();
  }

  // Corps rayé jaune et noir, deux ailes translucides.
  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.heading || 0);
    noStroke();
    fill(255, 255, 255, 150);
    ellipse(-1, -4, 6, 5);
    ellipse(-1, 4, 6, 5);
    fill('#f2c230');
    ellipse(0, 0, 9, 6);
    fill('#2d2a20');
    rect(-1.5, -3, 1.5, 6);
    rect(1.5, -3, 1.5, 6);
    pop();
  }
}
