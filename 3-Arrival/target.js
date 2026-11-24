// Classe Target du professeur, déplacée depuis vehicle.js (une classe par fichier).
// Une cible est un Vehicle : elle peut se déplacer par update() avec sa vitesse.
class Target extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.vel = p5.Vector.random2D();
    this.vel.mult(5);
  }

  show() {
    // Une taille nulle rend la cible invisible (tâche 5 : cibles « très petites ou invisibles »).
    if (this.r <= 0) return;
    push();
    stroke(255);
    strokeWeight(2);
    fill("#F063A4");
    translate(this.pos.x, this.pos.y);
    circle(0, 0, this.r * 2);
    pop();
  }
}
