// Chasseur : patrouille errante, puis poursuite de la cible détectée la plus proche.
class Attacker extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.r = 23;
    this.state = "PATROUILLE";
    this.target = null;
    this.lockUntil = 0;
    this.attackStarted = millis();
    this.bodyColor = "#872d40";
    this.isAircraft = true;
    this.cruiseAltitude = CONFIG.altitudes.attacker;
    this.altitude = this.cruiseAltitude;
  }

  // En attaque, le chasseur pique vers sa cible : altitude visée plus basse.
  targetAltitude() {
    return this.state === "ATTAQUE" ? CONFIG.altitudes.attackerDive : this.cruiseAltitude;
  }

  applyBehaviors(candidates, forcedTarget = null, perfect = CONFIG.perfectPursuit) {
    this.maxSpeed = CONFIG.attackerSpeed;
    this.maxForce = CONFIG.attackerForce;
    this.rayonDetection = CONFIG.attackerDetection;
    const nearest = cibleLaPlusProche(this, candidates);
    const detected = forcedTarget || (nearest && this.pos.dist(nearest.pos) <= this.rayonDetection ? nearest : null);
    if (detected !== this.target) {
      this.attackStarted = millis();
      this.lockUntil = millis() + CONFIG.lockDuration;
    }
    this.target = detected;
    this.state = detected ? "ATTAQUE" : "PATROUILLE";
    // F = poidsPoursuite × poursuite, ou poidsWander × wander en patrouille.
    const force = detected
      ? (perfect ? this.pursuePerfect(detected) : this.pursue(detected))
      : this.wander();
    this.lastForce.set(force).mult(detected ? CONFIG.pursuitWeight : CONFIG.wanderWeight);
    this.applyForce(this.lastForce);
  }

  showRadar() {
    if (this.state !== "PATROUILLE") return;
    push();
    translate(this.pos.x, this.pos.y);
    noFill();
    stroke(120, 255, 210, 65);
    circle(0, 0, this.rayonDetection * 2);
    rotate(millis() / 900);
    stroke(120, 255, 210, 150);
    line(0, 0, this.rayonDetection, 0);
    pop();
  }

  showInterception() {
    if (!this.target) return;
    push();
    const point = this.interceptionPoint;
    // Pulsation temporelle (millisecondes), indépendante du nombre d’images.
    const radius = 9 + 3 * sin(millis() / 180);
    noFill();
    stroke("#83ffc1");
    strokeWeight(1.5);
    line(this.pos.x, this.pos.y, point.x, point.y);
    circle(point.x, point.y, radius * 2);
    line(point.x - 15, point.y, point.x + 15, point.y);
    line(point.x, point.y - 15, point.x, point.y + 15);
    drawArrow(this.target.pos, this.target.vel.copy().mult(20), "red");
    if (millis() < this.lockUntil) {
      noStroke();
      fill("#83ffc1");
      textAlign(CENTER);
      textSize(13);
      text("LOCK ON", this.target.pos.x, this.target.pos.y - this.target.r - 12);
    }
    pop();
  }

  show() {
    push();
    if (this.isGhost) drawingContext.globalAlpha = 0.45;
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.magSq() ? this.vel.heading() : this.wanderHeading);
    this.applyAttitude();
    // Post-combustion pulsante : plus longue en attaque, temps basé sur millis.
    noStroke();
    fill("#ffae45");
    const flame = (this.state === "ATTAQUE" ? 22 : 9) + 3 * sin(millis() / 70);
    triangle(-20, -4, -20 - flame, 0, -20, 4);
    fill("#fff3be");
    triangle(-20, -2, -20 - flame * 0.6, 0, -20, 2);
    // De nuit, la post-combustion éclaire le ciel.
    if (CONFIG.night) drawGlow(-20 - flame * 0.5, 0, 18 + flame, [255, 160, 60], 0.55);
    stroke("#ffc5b7");
    strokeWeight(1);
    fill(this.isGhost ? "#65cfff" : this.bodyColor);
    // Ailes en flèche, fuselage et empennage du chasseur, nez vers +x.
    quad(7, 0, -16, -23, -20, -18, -8, 0);
    quad(7, 0, -16, 23, -20, 18, -8, 0);
    triangle(25, 0, -21, -5, -21, 5);
    triangle(-12, 0, -24, -12, -24, 12);
    fill("#bceaff");
    ellipse(7, 0, 12, 5);
    pop();
  }
}
