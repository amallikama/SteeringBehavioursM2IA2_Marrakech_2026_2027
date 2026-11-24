// Bouffée de fumée grise laissée par un missile : Particle → Vehicle.
// Elle dérive lentement, grossit et s'efface ; sa durée de vie est en millisecondes.
class Smoke extends Particle {
  constructor(x, y, drift) {
    super(x, y);
    // Légère dérive héritée du missile, plus un peu de turbulence.
    this.vel.set(drift).mult(-0.08).add(random(-0.3, 0.3), random(-0.3, 0.3));
    this.maxSpeed = 2;
    this.maxForce = 0.01;
    this.life = CONFIG.smokeLife * random(0.7, 1.1);
    this.r = random(2, 3.5);
    this.grey = random(150, 205);
  }

  // Le rayon passe de r à r + 9 px et l'opacité de 120 à 0 sur la durée de vie.
  show() {
    const age = constrain((millis() - this.born) / this.life, 0, 1);
    push();
    noStroke();
    fill(this.grey, 120 * (1 - age));
    circle(this.pos.x, this.pos.y, (this.r + age * 9) * 2);
    pop();
  }
}
