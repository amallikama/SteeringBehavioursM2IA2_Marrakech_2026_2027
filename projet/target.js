class Target extends Vehicle {
  constructor(x, y) {
    super(x, y, "#a5ec9c");
    this.r = 20;
    this.maxSpeed = 2.5;
    // Une direction uniforme sur le cercle, parcourue à vitesse constante.
    this.vel = p5.Vector.random2D().mult(this.maxSpeed);
  }

  update() {
    super.update();
    this.edges();
  }

  respawn() {
    // Le cercle entier réapparaît dans le canvas après une capture.
    // La direction et la vitesse sont conservées lors de ce repositionnement.
    this.pos.set(random(this.r, width - this.r), random(this.r, height - this.r));
  }

  show() {
    push();
    noStroke();
    fill(this.color);
    circle(this.pos.x, this.pos.y, this.r * 2);
    pop();
  }
}
