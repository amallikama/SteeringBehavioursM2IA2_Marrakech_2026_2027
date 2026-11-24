// Véhicule rond (tâches 4 et 6) : même comportement que Vehicle, seul le
// dessin change. Il reprend le dessin en cercle laissé en commentaire dans
// Vehicle.show() par le professeur.
class RoundVehicle extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.r = CONFIG.rayonVehiculeRond;
    this.couleur = color(CONFIG.couleurVehiculeRond);
    this.couleurBase = this.couleur; // Couleur rendue quand l'arc-en-ciel est coupé.
  }

  show() {
    push();
    // on dessine le vehicule comme un cercle
    fill(this.couleur);
    stroke(255);
    strokeWeight(1);
    translate(this.pos.x, this.pos.y);
    scale(this.echellePulsation()); // Pulsation d'arrivée (tâche 6).
    circle(0, 0, this.r * 2);
    pop();
  }
}
