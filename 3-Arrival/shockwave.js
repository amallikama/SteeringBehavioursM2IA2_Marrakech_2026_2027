// Onde de choc de l'explosion au clic (tâche 9). Élément animé, donc Vehicle :
// elle reste immobile, son rayon grandit et elle s'efface en `duree` ms.
class Shockwave extends Vehicle {
  constructor(x, y, rayonMax, duree) {
    super(x, y);
    this.rayonMax = rayonMax;
    this.duree = duree;
    this.naissance = millis();
  }

  // Progression entre 0 et 1.
  progression() {
    return (millis() - this.naissance) / this.duree;
  }

  get finie() {
    return this.progression() >= 1;
  }

  show() {
    const t = constrain(this.progression(), 0, 1);
    push();
    noFill();
    stroke(255, 210, 120, 220 * (1 - t));
    strokeWeight(3 * (1 - t) + 1);
    // Ralentissement en fin d'expansion : 1 − (1 − t)².
    circle(this.pos.x, this.pos.y, 2 * this.rayonMax * (1 - (1 - t) * (1 - t)));
    pop();
  }
}
