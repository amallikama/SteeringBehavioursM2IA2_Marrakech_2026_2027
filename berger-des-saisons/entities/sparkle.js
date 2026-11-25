// Reflet sur la rivière gelée (hiver) : un Vehicle immobile qui scintille (sin du temps).
// Effet d’affichage seulement ; il n’agit sur rien.
class Sparkle extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.maxSpeed = 0; // Immobile.
    this.phase = random(TWO_PI);
    this.speed = random(0.04, 0.09); // Rythme du scintillement (radians par image).
  }

  // Petite croix blanche dont l’éclat suit sin ; invisible la moitié du temps.
  show() {
    const a = Math.sin(frameCount * this.speed + this.phase);
    if (a < 0.05) return;
    const s = 2 + 4 * a;
    push();
    stroke(255, 255, 255, 230 * a);
    strokeWeight(1.5);
    line(this.pos.x - s, this.pos.y, this.pos.x + s, this.pos.y);
    line(this.pos.x, this.pos.y - s, this.pos.x, this.pos.y + s);
    pop();
  }
}
