class Target extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.vel = p5.Vector.random2D();
    this.vel.mult(CONFIG.targetSpeed);
    this.direction = this.vel.copy();
    if (this.direction.magSq() === 0) this.direction = p5.Vector.random2D();
    this.direction.normalize();
    this.cruisePoint = createVector();
    this.rayonDetection = CONFIG.targetDetection;
  }

  applyBehaviors() {
    this.maxSpeed = CONFIG.targetSpeed;
    this.maxForce = CONFIG.targetForce;
    this.rayonDetection = CONFIG.targetDetection;
    // Seek vers un point devant la cible maintient son cap. Le pilotage
    // F = vitesse désirée - vel permet aussi de repartir après une vitesse à zéro.
    this.cruisePoint.set(this.pos).add(this.direction);
    this.lastForce.set(this.seek(this.cruisePoint));
    this.applyForce(this.lastForce);
  }

  show() {
    push();
    stroke("white");
    strokeWeight(2);
    fill("pink");
    circle(this.pos.x, this.pos.y, this.r * 2);
    pop();
  }
}
