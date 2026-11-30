// Plante toxique (printemps et été, dossier 8 « Steering Evolution ») : un Vehicle immobile. Le gène
// de répulsion du mouton (dna[1]) décide s’il la fuit ou s’en approche (eat du dossier 8) ; manger la
// plante coûte de la santé, puis elle repousse ailleurs.
class ToxicPlant extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.maxSpeed = 0; // Immobile.
    this.r = 6;
    this.eaten = 0; // Nombre de fois mangée (mesure).
  }

  // Mangée : elle repousse à une autre place libre du pré.
  consume() {
    this.eaten++;
    const spot = freeFlowerSpot();
    this.pos.set(spot.x, spot.y);
  }

  // 2D (simulation) : touffe sombre à baies violettes.
  show() {
    push();
    noStroke();
    fill('#3f5b2a');
    circle(this.pos.x, this.pos.y, 12);
    fill('#7b2e8f');
    for (let i = 0; i < 4; i++) circle(this.pos.x + Math.cos(i * 1.6) * 4, this.pos.y + Math.sin(i * 1.6) * 4, 4);
    pop();
  }
}
