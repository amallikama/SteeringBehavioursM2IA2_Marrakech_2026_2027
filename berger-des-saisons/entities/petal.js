// Pétale de printemps : élément animé, donc un Vehicle. Il dérive avec wander (dossier 4) et
// descend doucement ; il n’agit sur aucun animal. Un pétale de gerbe part d’une fleur mangée,
// avec une vitesse initiale vers l’extérieur, puis s’efface.
class Petal extends Vehicle {
  // style : réglages (couleurs, vitesse, descente, durée des gerbes) ; CONFIG.spring par défaut,
  // CONFIG.autumn.leaves pour les feuilles (Leaf).
  constructor(x, y, burst, style = CONFIG.spring) {
    super(x, y);
    const c = style;
    this.style = style;
    this.burst = burst; // Vrai : pétale de gerbe, de durée de vie limitée.
    this.age = 0;
    this.maxSpeed = c.petalMaxSpeed;
    this.maxForce = c.petalMaxForce;
    this.r = 4;
    this.wanderRadius = 20; // Cercle de wander plus petit que celui des moutons : dérive légère.
    this.distanceCercle = 40;
    this.color = random(c.petalColors);
    this.vel = burst ? p5.Vector.random2D().mult(random(1, 2.2)) : createVector(random(-0.3, 0.3), random(0.2, 0.6));
    this.behaviors.add('wander', () => this.wander(), 1);
    this.behaviors.add('fall', () => createVector(0, c.petalFall), 1); // MODIF : descente constante des pétales (gravité), absente du code du professeur.
    // Vent de l’hiver (season.wind, nul dans les autres saisons) × windCarry du style (flocons, fumée).
    this.behaviors.add('wind', () => (season.wind ? season.wind.copy().mult(c.windCarry || 0) : createVector(0, 0)), 1); // MODIF : vent de l’hiver (force constante), absent du code du professeur.
  }

  // Les repères de wander ne sont pas dessinés pour les pétales (40 cercles masqueraient le jeu).
  drawWanderDebug() {}

  // Une image : forces (wander + descente), intégration, cap et âge.
  step(dt) {
    this.applyBehaviors();
    this.update();
    if (this.vel.magSq() > 0.0001) this.heading = this.vel.heading();
    this.age += dt;
  }

  // La pluie continue : un pétale sorti par le bas repart du haut, ailleurs.
  respawnAtTop() {
    this.pos.set(random(CONFIG.world.width), random(-40, -10));
    this.vel.set(random(-0.3, 0.3), random(0.2, 0.6));
    this.age = 0;
  }

  // Petite ellipse orientée selon la vitesse ; le pétale de gerbe s’efface avec l’âge.
  show() {
    const fade = this.burst ? Math.max(0, 1 - this.age / this.style.burstSeconds) : 1;
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.heading || 0);
    noStroke();
    const c = color(this.color);
    c.setAlpha(220 * fade);
    fill(c);
    ellipse(0, 0, 7, 4);
    pop();
  }
}
