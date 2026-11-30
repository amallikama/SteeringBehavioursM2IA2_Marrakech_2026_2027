// Printemps : rentrer tout le troupeau dans un pré fleuri. Le décor (Valley) est semé de touffes de
// fleurs, et des pétales tombent : une pluie continue, plus une gerbe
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
      this.petals.push(new Petal(random(CONFIG.world.width), random(-CONFIG.world.height, CONFIG.world.height), false));
    }
  }

  // Les pétales calculent leurs forces puis se déplacent ; la pluie est entretenue, les pétales
  // de gerbe disparaissent après leur durée de vie.
  update(dt) {
    for (const petal of this.petals) petal.step(dt);
    for (let i = this.petals.length - 1; i >= 0; i--) {
      const petal = this.petals[i];
      if (petal.burst && petal.age > CONFIG.spring.burstSeconds) this.petals.splice(i, 1);
      else if (!petal.burst && petal.pos.y > CONFIG.world.height + 10) petal.respawnAtTop();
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

}
