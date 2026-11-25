// Le chien combine les forces du cours ; le sprint ne change que ses paramètres.
// Étape 3 : il évite les obstacles et garde ses distances au troupeau (poids du dossier 6).
class Dog extends Vehicle {
  constructor(x, y, target) {
    super(x, y);
    this.target = target; // Repère souris partagé, en coordonnées du terrain.
    this.r_pourDessin = CONFIG.dog.radius;
    this.r = CONFIG.dog.avoidRadius; // Rayon d’évitement de l’espèce (paramètre), zone = r / 2.
    this.largeurZoneEvitementDevantVaisseau = this.r / 2;
    this.endurance = 1; // Réserve normalisée, pleine au départ.
    this.exhausted = false;
    this.sprinting = false;
    this.heading = 0; // Conserve le dernier cap lorsque le chien s’arrête.
    this.barkCooldown = 0; // Secondes avant de pouvoir aboyer de nouveau.
    // Même combinaison que applyBehaviors du dossier 6 : arrive 0.2, avoid 3, separate 0.2, boundaries 3.
    // avoid utilise avoidCorrige (version corrigée du dossier 6) ; separate garde ses distances au troupeau.
    this.behaviors.add('arrive', () => this.arrive(this.target, 0), CONFIG.weights.arrive);
    this.behaviors.add('avoid', () => this.avoidCorrige(obstacles), CONFIG.weights.avoid);
    this.behaviors.add('separate', () => this.separate(herd), CONFIG.weights.separate);
    this.behaviors.add('boundaries',
      () => this.boundaries(0, 0, width, height, CONFIG.boundariesDistance), CONFIG.weights.boundaries);
  }

  // Endurance en secondes ; la locomotion conserve les unités par image du cours.
  prepare(dt, sprintRequested) {
    this.barkCooldown = Math.max(0, this.barkCooldown - dt);
    if (!sprintRequested && this.endurance >= CONFIG.dog.recoveryThreshold) this.exhausted = false;
    this.sprinting = sprintRequested && !this.exhausted && this.endurance > 0;
    if (this.sprinting) {
      this.endurance = Math.max(0, this.endurance - dt / CONFIG.dog.sprintSeconds);
      if (this.endurance === 0) {
        this.exhausted = true; // Évite une alternance sprint/repos à chaque image.
        this.sprinting = false;
      }
    } else {
      this.endurance = Math.min(1, this.endurance + dt / CONFIG.dog.recoverySeconds);
    }
    this.maxSpeed = CONFIG.dog.maxSpeed * (this.sprinting ? CONFIG.dog.sprintMultiplier : 1);
    // Le terrain agit aussi sur le chien (eau, glace, congère), mais ni courant ni vent : c’est le
    // joueur qui le dirige.
    const factors = season.terrainFactors(season.terrainAt(this.pos));
    this.maxSpeed *= factors.speed;
    this.maxForce = CONFIG.dog.maxForce * factors.force;
    this.rayonZoneDeFreinage = CONFIG.vehicle.slowRadius;
  }

  // Rendu seul : aucune modification de position, vitesse ou force dans show().
  show() {
    const r = this.r_pourDessin;
    Light.shadow(this.pos.x, this.pos.y, this.heading, r * 3, r * 1.8); // Ombre au sol.
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.heading);
    stroke('#31342d');
    strokeWeight(4);
    line(-r, 0, -r * 1.7, -r * 0.4); // Queue.
    noStroke();
    fill('#f5ede0');
    ellipse(0, 0, r * 2.5, r * 1.5);
    fill('#343a32');
    ellipse(-r * 0.35, 0, r * 1.4, r * 1.5);
    ellipse(r, 0, r * 1.4, r * 1.2); // Tête sombre.
    triangle(r * 0.5, -r * 0.4, r * 0.65, -r, r * 1.1, -r * 0.45);
    triangle(r * 0.5, r * 0.4, r * 0.65, r, r * 1.1, r * 0.45);
    fill('#f5ede0');
    ellipse(r * 1.35, 0, r * 0.6, r * 0.55); // Museau.
    fill('#17261f');
    circle(r * 1.6, 0, 4);
    fill('#f3c358');
    rect(r * 0.38, -r * 0.65, 3, r * 1.3, 1); // Collier.
    pop();
    // Barre d’endurance attachée au chien, indépendante de son orientation.
    push();
    noStroke();
    fill('#53634b');
    rect(this.pos.x - 18, this.pos.y + 22, 36, 4, 2);
    fill(this.exhausted ? '#b16b42' : '#e9bd52');
    rect(this.pos.x - 18, this.pos.y + 22, 36 * this.endurance, 4, 2);
    pop();
  }
}
