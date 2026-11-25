// Obstacle circulaire du dossier 6, devenu sous-classe de Vehicle : immobile, mais un véhicule
// comme l’exige le cours (même les éléments fixes susceptibles de bouger). Piquets de la clôture,
// buissons des coins et obstacles posés au clic droit sont tous des Obstacle.
class Obstacle extends Vehicle {
  // copié de prof-buffa/6-ObstacleAvoidance/obstacle.js
  constructor(x, y, r, couleur) {
    super(x, y); // MODIF : Obstacle hérite de Vehicle, qui crée la position (createVector(x, y)).
    this.r = r;
    this.color = couleur;
    this.maxSpeed = 0; // MODIF : immobile tant qu’aucune force ne le déplace.
  }

  // copié de prof-buffa/6-ObstacleAvoidance/obstacle.js
  // Disque de rayon r, contour noir, point noir au centre.
  show() {
    push();
    fill(this.color);
    stroke(0)
    strokeWeight(3);
    ellipse(this.pos.x, this.pos.y, this.r * 2);
    fill(0);
    ellipse(this.pos.x, this.pos.y, 10);
    pop();
  }
}
