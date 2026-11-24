// Avion piloté par le joueur en mode survie. Il hérite de PlaneTarget (dessin,
// points de vie, alerte, vrille et fumée) mais remplace l'automate de fuite :
//   PILOTE : arrive vers la souris (vitesse freinée dans playerArriveRadius) ;
//   ALERTE : même pilotage, avec l'avertissement « ⚠ MISSILE » ;
//   VRILLE : héritée, la partie se termine à l'écrasement.
// Les leurres partent à la demande (clic droit ou Espace), avec la recharge de 5 s.
class PlayerPlane extends PlaneTarget {
  constructor(x, y) {
    super(x, y);
    this.vel.set(0, 0);
    this.state = "PILOTE";
    this.cruiseAltitude = CONFIG.altitudes.player;
    this.altitude = this.cruiseAltitude;
    this.flareRequested = false;
  }

  applyBehaviors(mouse, missiles = [], dt = deltaTime / 1000) {
    this.rayonDetection = CONFIG.targetDetection;
    if (this.state === "VRILLE") return this.spin(dt);
    this.chasers = missiles.filter(missile => missile.state === "GUIDAGE" && missile.target === this);
    this.missileThreat = cibleLaPlusProche(this, this.chasers);
    this.state = this.missileThreat ? "ALERTE" : "PILOTE";
    this.maxSpeed = CONFIG.playerSpeed;
    this.maxForce = CONFIG.playerForce;
    // Arrive (Reynolds) : F = limit(vitesseDésirée − vel, maxForce), la vitesse
    // désirée décroissant linéairement dans le rayon de freinage.
    this.lastForce.set(this.arrive(mouse, CONFIG.playerArriveRadius));
    this.applyForce(this.lastForce);
  }

  // Secondes avant la prochaine salve possible (0 : prête).
  flaresReadyIn(now = millis()) {
    return Math.max(0, CONFIG.flareReload - (now - this.lastFlares) / 1000);
  }

  releaseFlares(now = millis()) {
    if (!this.flareRequested) return [];
    this.flareRequested = false;
    if (this.state === "VRILLE" || this.flaresReadyIn(now) > 0) return [];
    this.lastFlares = now;
    return Array.from({length: CONFIG.flareCount}, (_, index) => new Flare(this, index % 2 === 0 ? 1 : -1, index));
  }

  // Anneau doré sous l'avion du joueur pour le repérer d'un coup d'œil.
  show() {
    push();
    noFill();
    stroke(255, 205, 60, 200);
    strokeWeight(2);
    circle(this.pos.x, this.pos.y, this.r * 2.6);
    pop();
    super.show();
  }
}
