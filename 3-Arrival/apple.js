// Pomme du jeu Snake (tâche 8). Elle est immobile mais animée (elle pulse) :
// comme tout élément animé du projet, c'est un Vehicle, de vitesse nulle.
class Apple extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.r = CONFIG.rayonPomme;
    this.naissance = millis();
    this.phase = random(TWO_PI); // Les pommes ne pulsent pas toutes ensemble.
  }

  // Rayon dessiné : apparition en 250 ms, puis pulsation de ±12 %.
  rayonAffiche() {
    const apparition = min((millis() - this.naissance) / 250, 1);
    return this.r * apparition * (1 + 0.12 * sin(millis() * 0.008 + this.phase));
  }

  // Contact quand la distance des centres est inférieure à la somme des rayons.
  touche(vehicle, rayonVehicule) {
    return this.pos.dist(vehicle.pos) < this.r + rayonVehicule;
  }

  show() {
    const R = this.rayonAffiche();
    push();
    translate(this.pos.x, this.pos.y);
    // Queue et feuille.
    stroke(110, 70, 30);
    strokeWeight(2);
    line(0, -R * 0.8, R * 0.15, -R * 1.35);
    noStroke();
    fill(80, 190, 70);
    ellipse(R * 0.45, -R * 1.2, R * 0.7, R * 0.35);
    // Fruit et reflet.
    fill(220, 35, 45);
    circle(0, 0, R * 2);
    fill(255, 255, 255, 110);
    circle(-R * 0.35, -R * 0.35, R * 0.5);
    pop();

    if (Vehicle.debug) {
      // Rayon de contact.
      push();
      noFill();
      stroke(255, 120, 120, 160);
      circle(this.pos.x, this.pos.y, this.r * 2);
      pop();
    }
  }
}
