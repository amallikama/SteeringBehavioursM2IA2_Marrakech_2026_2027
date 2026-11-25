// Printemps : rentrer tout le troupeau dans un pré fleuri. Le décor est semé de touffes de
// fleurs (peintes une fois), et des pétales tombent : une pluie continue, plus une gerbe
// chaque fois qu’un mouton finit de brouter une fleur. Au plus CONFIG.spring.maxPetals pétales.
class Spring extends Season {
  constructor() {
    super(CONFIG.seasons.spring);
    this.petals = [];
  }

  // Nouvelle manche : la pluie de pétales repart de zéro, répartie sur toute la hauteur.
  setup() {
    super.setup();
    this.petals.length = 0;
    for (let i = 0; i < CONFIG.spring.ambientPetals; i++) {
      this.petals.push(new Petal(random(width), random(-height, height), false));
    }
  }

  // Les pétales calculent leurs forces puis se déplacent ; la pluie est entretenue, les pétales
  // de gerbe disparaissent après leur durée de vie.
  update(dt) {
    for (const petal of this.petals) petal.step(dt);
    for (let i = this.petals.length - 1; i >= 0; i--) {
      const petal = this.petals[i];
      if (petal.burst && petal.age > CONFIG.spring.burstSeconds) this.petals.splice(i, 1);
      else if (!petal.burst && petal.pos.y > height + 10) petal.respawnAtTop();
    }
  }

  // Gerbe : quelques pétales partent de la fleur mangée, dans la limite de maxPetals.
  onFlowerEaten(pos) {
    const room = CONFIG.spring.maxPetals - this.petals.length;
    for (let i = 0; i < Math.min(CONFIG.spring.burstPetals, room); i++) {
      this.petals.push(new Petal(pos.x, pos.y, true));
    }
  }

  show() {
    if (Scenery.animated()) for (const petal of this.petals) petal.show();
  }

  // Pré de printemps : herbe tendre, puis petites touffes de fleurs semées au hasard (décor fixe).
  drawBackground(g) {
    super.drawBackground(g);
    const colors = this.settings.palette.tufts;
    g.noStroke();
    for (let i = 0; i < 140; i++) {
      const x = random(40, g.width - 40);
      const y = random(40, g.height - 40);
      g.fill(colors[i % colors.length]);
      for (let k = 0; k < 3; k++) g.circle(x + random(-5, 5), y + random(-4, 4), random(2, 4));
    }
  }
}
