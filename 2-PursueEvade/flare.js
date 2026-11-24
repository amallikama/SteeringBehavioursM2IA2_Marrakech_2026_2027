// Leurre thermique lâché par une cible menacée. Il part sur le côté avec une
// partie de la vitesse de l'avion, puis une force de pilotage vers une vitesse
// verticale le fait retomber en arc. Il brille pendant flareLife secondes.
class Flare extends Vehicle {
  // side = −1 ou +1 : côté de l'éjection, perpendiculaire au cap de l'avion.
  constructor(plane, side, index) {
    super(plane.pos.x, plane.pos.y);
    const heading = plane.vel.magSq() > 0.000001 ? plane.vel.heading() : plane.wanderHeading;
    const spread = random(1.5, 3) + index * 0.6;
    // v0 = 0,4 × vAvion + spread × normale(cap) × côté.
    this.vel.set(plane.vel).mult(0.4)
      .add(cos(heading + HALF_PI * side) * spread, sin(heading + HALF_PI * side) * spread);
    this.r = CONFIG.flareRadius;
    this.maxSpeed = 6;
    this.maxForce = CONFIG.flareForce;
    this.age = 0;
    this.state = "LEURRE";
    this.rayonDetection = 0;
  }

  get dead() {
    return this.age >= CONFIG.flareLife;
  }

  // Chute en arc : F = limit((0, vChute) − vel, forceLeurre). dt en secondes.
  applyBehaviors(dt = deltaTime / 1000) {
    this.age += dt;
    this.lastForce.set(0, CONFIG.flareFallSpeed).sub(this.vel).limit(this.maxForce);
    this.applyForce(this.lastForce);
  }

  // Lueur pulsée qui faiblit en fin de combustion (animation du dessin seul).
  show() {
    const life = constrain(1 - this.age / CONFIG.flareLife, 0, 1);
    const pulse = 1 + 0.25 * sin(millis() / 45 + this.pos.x);
    push();
    noStroke();
    const glow = drawingContext.createRadialGradient(this.pos.x, this.pos.y, 0, this.pos.x, this.pos.y, 22 * pulse);
    glow.addColorStop(0, `rgba(255, 245, 200, ${0.9 * life})`);
    glow.addColorStop(0.35, `rgba(255, 190, 70, ${0.5 * life})`);
    glow.addColorStop(1, "rgba(255, 120, 30, 0)");
    drawingContext.fillStyle = glow;
    circle(this.pos.x, this.pos.y, 44 * pulse);
    fill(255, 255, 235, 255 * life);
    circle(this.pos.x, this.pos.y, this.r * 1.4);
    pop();
    // De nuit, le leurre éclaire largement autour de lui.
    if (CONFIG.night) drawGlow(this.pos.x, this.pos.y, 60 * pulse, [255, 200, 110], 0.5 * life);
  }
}
