// Classe Target du professeur, déplacée depuis vehicle.js (une classe par fichier).
// Une cible est un Vehicle : elle peut se déplacer par update() avec sa vitesse.
class Target extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.vel = p5.Vector.random2D();
    this.vel.mult(5);
  }

  // Variante de la tâche 5 : la cible reçoit une vitesse aléatoire puis avance
  // avec update(), sans force : mouvement rectiligne qui la fait sortir de l'écran.
  launch() {
    this.vel = p5.Vector.random2D();
    this.vel.mult(random(CONFIG.vitesseLancementMin, CONFIG.vitesseLancementMax));
    // update() borne la vitesse à maxSpeed : on la relève pour garder la vitesse tirée.
    this.maxSpeed = CONFIG.vitesseLancementMax;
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
