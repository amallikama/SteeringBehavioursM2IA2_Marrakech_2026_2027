// Rocher (tâche 15) : obstacle immobile, évité par les poissons et les requins
// avec avoid(). Comme tout élément du décor qui compte dans la simulation,
// c'est un Vehicle (de vitesse nulle). Sa forme irrégulière est tirée une fois.
class Obstacle extends Vehicle {
  constructor(x, y, r) {
    super(x, y);
    this.r = r;
    // Contour : 14 sommets à des rayons légèrement différents.
    this.contour = [];
    for (let i = 0; i < 14; i++) {
      const a = (TWO_PI * i) / 14;
      this.contour.push([a, r * random(0.85, 1.08)]);
    }
    this.teinte = random(70, 100);
  }

  show() {
    push();
    translate(this.pos.x, this.pos.y);
    noStroke();
    fill(this.teinte * 0.55, this.teinte * 0.6, this.teinte * 0.65);
    beginShape();
    for (const [a, rr] of this.contour) vertex(cos(a) * rr, sin(a) * rr);
    endShape(CLOSE);
    // Reflet de lumière venant de la surface.
    fill(255, 255, 255, 25);
    ellipse(-this.r * 0.2, -this.r * 0.45, this.r * 1.1, this.r * 0.45);
    pop();
    if (Vehicle.debug) {
      // Disque testé par avoid (élargi ensuite du rayon de chaque véhicule).
      push();
      noFill();
      stroke(255, 150, 80, 170);
      drawingContext.setLineDash([5, 5]);
      circle(this.pos.x, this.pos.y, this.r * 2);
      pop();
    }
  }
}
