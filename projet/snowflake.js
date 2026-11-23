// Flocon de neige. Son déplacement est entièrement piloté par la somme pondérée :
// gravité constante + wander (le vent) + flee depuis la souris proche.
// Le dessin seul anime la rotation des grands flocons.
class Snowflake extends Vehicle {
  constructor() {
    const settings = CONFIG.snow;
    super(random(width), random(height), "#ffffff");
    // Profondeur d ∈ [0, 1] : 0 = lointain, 1 = proche. Tirée au carré pour avoir
    // davantage de petits flocons lointains que de gros flocons proches.
    this.depth = random() ** 2;
    this.r = lerp(settings.rMin, settings.rMax, this.depth);
    this.maxSpeed = lerp(settings.speedMin, settings.speedMax, this.depth);
    this.maxForce = settings.windForce;
    this.alpha = lerp(settings.alphaMin, settings.alphaMax, this.depth);
    this.gravityForce = createVector(0, lerp(settings.gravityMin, settings.gravityMax, this.depth));
    this.vel.set(0, this.maxSpeed * 0.5);
    this.wanderRadius = settings.wanderRadius;
    this.wanderDistance = settings.wanderDistance;
    this.wanderVariation = settings.wanderVariation;
    this.wanderTheta = random(TWO_PI);
    this.spin = random(TWO_PI);
    this.gravityBehavior = { name: "gravity", target: null, weight: 1 };
    this.windBehavior = { name: "wander", target: null, weight: 1 };
    this.fleeBehavior = { name: "flee", target: null, weight: 1 };
    this.calmBehaviors = [this.gravityBehavior, this.windBehavior];
    this.scaredBehaviors = [this.gravityBehavior, this.windBehavior, this.fleeBehavior];
  }

  // Gravité : force constante (0, g), plus forte pour les flocons proches.
  // Avec la limite maxSpeed, chaque flocon atteint une vitesse de chute terminale.
  gravity() {
    return this.gravityForce;
  }

  // mouse vaut null quand le pointeur est hors du canvas.
  // flee n'agit que dans le rayon mouseRadius : pilotage(V × unitaire(p − souris)).
  applyBehaviors(mouse) {
    const settings = CONFIG.snow;
    this.windBehavior.weight = settings.wind;
    let scared = false;
    if (mouse) {
      const dx = this.pos.x - mouse.x;
      const dy = this.pos.y - mouse.y;
      scared = dx * dx + dy * dy < settings.mouseRadius * settings.mouseRadius;
    }
    if (scared) {
      this.fleeBehavior.target = mouse;
      this.fleeBehavior.weight = settings.mouseWeight;
    }
    super.applyBehaviors(scared ? this.scaredBehaviors : this.calmBehaviors);
  }

  // Sortie en bas : réapparition en haut à une abscisse aléatoire.
  // Les bords gauche et droit se rejoignent comme dans edges().
  update() {
    super.update();
    if (this.pos.y > height + this.r) {
      this.pos.set(random(width), -this.r);
    } else if (this.pos.y < -height) {
      this.pos.y = -this.r;
    }
    if (this.pos.x > width + this.r) this.pos.x = -this.r;
    else if (this.pos.x < -this.r) this.pos.x = width + this.r;
  }

  show() {
    push();
    // Contour bleuté discret : un flocon blanc reste visible sur la piste claire.
    stroke(70, 105, 150, this.alpha * 110);
    fill(255, this.alpha * 255);
    if (this.r < 2.5) {
      strokeWeight(0.6);
      circle(this.pos.x, this.pos.y, this.r * 2);
    } else {
      // Grand flocon : étoile à six branches qui tourne lentement (animation du dessin).
      this.spin += 0.01 + this.depth * 0.01;
      translate(this.pos.x, this.pos.y);
      rotate(this.spin);
      strokeWeight(1.2);
      for (let branch = 0; branch < 3; branch++) {
        line(-this.r * 1.4, 0, this.r * 1.4, 0);
        rotate(PI / 3);
      }
      strokeWeight(0.6);
      circle(0, 0, this.r);
    }
    pop();
  }
}
