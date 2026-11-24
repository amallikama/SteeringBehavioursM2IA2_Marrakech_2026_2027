// Chasseur d'escadrille, leader ou ailier. Il hérite d'Attacker (dessin,
// post-combustion, point d'interception) ; ses forces dépendent de l'état de
// l'escadrille, décidé par Squadron.
//   FORMATION : le leader erre (wander) à vitesse de croisière ; chaque ailier
//               fait arrive sur son point du V et separation avec les autres ;
//   ATTAQUE   : chacun poursuit (pursuePerfect) la cible détectée la plus
//               proche de lui, avec separation : la formation se disperse.
class SquadronFighter extends Attacker {
  constructor(x, y, slot) {
    super(x, y);
    this.slot = slot; // 0 = leader, puis 1, 2… alternés à gauche et à droite.
    this.isLeader = slot === 0;
    this.bodyColor = this.isLeader ? "#3c2f73" : "#5a4a9c";
    this.slotPoint = createVector();
    this.state = "FORMATION";
    this.cruiseAltitude = CONFIG.altitudes.squadron;
    this.altitude = this.cruiseAltitude;
  }

  targetAltitude() {
    return this.state === "ATTAQUE" ? CONFIG.altitudes.attackerDive : this.cruiseAltitude;
  }

  applyBehaviors(squadron, candidates) {
    this.rayonDetection = CONFIG.attackerDetection;
    this.maxForce = CONFIG.attackerForce;
    const separate = this.separation(squadron.members).mult(CONFIG.separationWeight);
    if (squadron.state === "ATTAQUE") {
      const nearest = cibleLaPlusProche(this, candidates);
      if (nearest !== this.target) {
        this.attackStarted = millis();
        this.lockUntil = millis() + CONFIG.lockDuration;
      }
      this.target = nearest;
      this.state = "ATTAQUE";
      this.maxSpeed = CONFIG.attackerSpeed;
      // F = poidsPoursuite × pursuePerfect + poidsSéparation × separation.
      this.lastForce.set(this.pursuePerfect(nearest)).mult(CONFIG.pursuitWeight).add(separate);
    } else {
      this.target = null;
      this.state = "FORMATION";
      if (this.isLeader) {
        this.maxSpeed = CONFIG.squadronCruiseSpeed;
        this.lastForce.set(this.wander()).mult(CONFIG.wanderWeight);
      } else {
        // Les ailiers vont plus vite que le leader pour rattraper leur place.
        this.maxSpeed = CONFIG.attackerSpeed * 0.6;
        squadron.slotPoint(this.slot, this.slotPoint);
        // Le point du V avance avec le leader. Arrive vers un point fixe s'arrête
        // là où la vitesse freinée égale celle du leader, soit un retard de
        // rayon × vLeader / vMax. On vise donc le point anticipé de
        // vLeader × (rayon / vMax) images (offset pursuit de Reynolds) :
        // à cap constant, l'équilibre tombe exactement sur la place.
        const radius = CONFIG.formationArriveRadius;
        this.slotPoint.add(p5.Vector.mult(squadron.leader.vel, radius / this.maxSpeed));
        // edges() referme l'écran sur lui-même (période largeur + 2r) : quand le
        // leader traverse un bord, on vise l'image du point la plus proche,
        // et l'ailier passe le bord à son tour au lieu de traverser tout l'écran.
        squadron.nearestImage(this.slotPoint, this.pos, this.r);
        // F = poidsFormation × arrive(point anticipé) + poidsSéparation × separation.
        this.lastForce.set(this.arrive(this.slotPoint, radius)).mult(CONFIG.formationWeight).add(separate);
      }
    }
    this.applyForce(this.lastForce);
  }

  // Debug : point de formation visé par l'ailier.
  showDebug() {
    super.showDebug(this.target);
    if (this.state !== "FORMATION" || this.isLeader) return;
    push();
    stroke("#c9b8ff");
    noFill();
    drawingContext.setLineDash([3, 4]);
    line(this.pos.x, this.pos.y, this.slotPoint.x, this.slotPoint.y);
    circle(this.slotPoint.x, this.slotPoint.y, 10);
    pop();
  }
}
