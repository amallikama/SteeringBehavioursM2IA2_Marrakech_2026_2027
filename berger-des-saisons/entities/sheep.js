// Le mouton choisit et combine les méthodes de Vehicle, sans réécrire le flocking.
class Sheep extends Vehicle {
  constructor(x, y, dog, flock) {
    super(x, y);
    this.dog = dog;
    this.flock = flock; // Référence au tableau conservée quand l’effectif change.
    this.r_pourDessin = CONFIG.sheep.radius;
    this.r = this.r_pourDessin * 3;
    this.largeurZoneEvitementDevantVaisseau = this.r / 2;
    this.maxSpeed = CONFIG.sheep.maxSpeed;
    this.maxForce = CONFIG.sheep.maxForce;
    this.perceptionRadius = CONFIG.sheep.perceptionRadius;
    this.vel = p5.Vector.random2D().mult(CONFIG.sheep.initialSpeed);
    this.heading = this.vel.heading();
    this.fear = 0;
    this.behaviors.add('separation', () => this.separation(this.flock), CONFIG.flockWeights.separation);
    this.behaviors.add('align', () => this.align(this.flock), CONFIG.flockWeights.align);
    this.behaviors.add('cohesion', () => this.cohesion(this.flock), CONFIG.flockWeights.cohesion);
    this.behaviors.add('flee', () => this.fleeDog(), CONFIG.flockWeights.flee);
    this.behaviors.add('boundaries',
      () => this.boundaries(0, 0, width, height, CONFIG.boundariesDistance), CONFIG.flockWeights.boundaries);
    this.behaviors.deactivate('flee');
  }

  // Sélection d’action de Reynolds : menace dans R => activer flee, sinon le couper.
  prepare() {
    this.maxSpeed = CONFIG.sheep.maxSpeed;
    this.maxForce = CONFIG.sheep.maxForce;
    this.perceptionRadius = CONFIG.sheep.perceptionRadius;
    const dx = this.pos.x - this.dog.pos.x;
    const dy = this.pos.y - this.dog.pos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    this.fear = Math.max(0, 1 - distance / CONFIG.sheep.fearRadius);
    this.behaviors[this.fear > 0 ? 'activate' : 'deactivate']('flee');
  }

  // flee du dossier 1, inchangé, multiplié par la peur = 1 − distance / R.
  // Le poids global de fuite est appliqué ensuite par BehaviorManager.
  fleeDog() {
    return this.flee(this.dog.pos).mult(this.fear); // MODIF : force proportionnelle à la proximité du chien, demandée par le propriétaire ; absente du code du professeur.
  }

  // Vision IA : le troupeau est l’état par défaut, sans étiquette. On écrit « fuite »
  // seulement quand la force de fuite pondérée devient la plus grande contribution.
  debugLabels() {
    const fuite = this.behaviors.lastForces.get('flee');
    if (!fuite) return [];
    for (const [name, force] of this.behaviors.lastForces) {
      if (name !== 'flee' && force.magSq() > fuite.magSq()) return [];
    }
    return ['fuite'];
  }

  // Formes simples vues du dessus ; le cap provient de la simulation uniquement.
  show() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.heading);
    const r = this.r_pourDessin;
    noStroke();
    fill(45, 55, 32, 28);
    ellipse(1, 3, r * 2.9, r * 2);
    fill('#43483a');
    ellipse(-r * 0.3, -r * 0.65, 5, 7);
    ellipse(-r * 0.3, r * 0.65, 5, 7);
    fill('#fbf8e9');
    ellipse(-r * 0.1, 0, r * 2.5, r * 1.9);
    circle(-r * 0.7, -r * 0.45, r);
    circle(-r * 0.7, r * 0.45, r);
    circle(r * 0.25, -r * 0.45, r);
    circle(r * 0.25, r * 0.45, r);
    fill('#454c3e');
    ellipse(r, 0, r * 1.1, r * 0.85);
    ellipse(r * 0.7, -r * 0.48, 4, 7);
    ellipse(r * 0.7, r * 0.48, 4, 7);
    fill('#fffaf1');
    circle(r * 1.2, -r * 0.18, 2);
    circle(r * 1.2, r * 0.18, 2);
    pop();
  }
}
