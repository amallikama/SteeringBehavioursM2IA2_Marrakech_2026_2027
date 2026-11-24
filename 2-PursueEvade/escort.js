// Chasseur d'escorte allié (bleu). Il protège une cible et abat les missiles.
//   PROTECTION   : arrive sur un point de garde à côté de la cible protégée ;
//   INTERCEPTION : pursuePerfect sur le missile le plus proche de la cible
//                  dans un rayon escortDetection.
class Escort extends Attacker {
  // side = −1 ou +1 : poste de garde à gauche ou à droite de la cible.
  constructor(x, y, side) {
    super(x, y);
    this.side = side;
    this.bodyColor = "#2f6fd6";
    this.guardPoint = createVector();
    this.state = "PROTECTION";
    this.cruiseAltitude = CONFIG.altitudes.escort;
    this.altitude = this.cruiseAltitude;
  }

  applyBehaviors(protectedTarget, missiles) {
    this.maxSpeed = CONFIG.escortSpeed;
    this.maxForce = CONFIG.escortForce;
    this.rayonDetection = CONFIG.escortDetection;
    if (!protectedTarget) {
      this.state = "PROTECTION";
      this.target = null;
      this.lastForce.set(this.wander());
      this.applyForce(this.lastForce);
      return;
    }
    // Menace : missile en vol le plus proche de la cible protégée, dans le rayon.
    const live = missiles.filter(missile => !missile.exploded && missile.state !== "CHUTE");
    const threat = cibleLaPlusProche(protectedTarget, live);
    if (threat && threat.pos.dist(protectedTarget.pos) <= this.rayonDetection) {
      this.state = "INTERCEPTION";
      this.target = threat;
      this.lastForce.set(this.pursuePerfect(threat));
    } else {
      this.state = "PROTECTION";
      this.target = null;
      // Poste de garde : 70 px sur le côté et 30 px en arrière de la cible.
      const target = protectedTarget;
      const heading = target.vel.magSq() > 0.000001 ? target.vel.heading() : target.wanderHeading;
      this.guardPoint.set(
        target.pos.x - 30 * cos(heading) - this.side * 70 * sin(heading),
        target.pos.y - 30 * sin(heading) + this.side * 70 * cos(heading)
      );
      this.lastForce.set(this.arrive(this.guardPoint));
    }
    this.applyForce(this.lastForce);
  }

  showDebug() {
    super.showDebug(this.target);
    if (this.state !== "PROTECTION") return;
    push();
    stroke("#8fc2ff");
    noFill();
    circle(this.guardPoint.x, this.guardPoint.y, 10);
    pop();
  }
}
