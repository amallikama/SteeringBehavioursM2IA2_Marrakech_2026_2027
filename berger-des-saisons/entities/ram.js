// Le bélier est le leader du troupeau : il erre (wander du dossier 4), fuit le chien comme
// les autres, et porte la zone avant et la place de formation du leader du professeur.
class Ram extends Sheep {
  constructor(x, y, dog, flock) {
    super(x, y, dog, flock, null);
    this.r_pourDessin = CONFIG.ram.radius;
    this.r = CONFIG.ram.avoidRadius; // Rayon d’évitement de l’espèce (paramètre), zone = r / 2.
    this.largeurZoneEvitementDevantVaisseau = this.r / 2;
    this.canGraze = false; // Le leader erre sans s’arrêter pour brouter.
    this.crossesInFile = false; // En été, le bélier suit le sentier et ouvre la marche sur le pont.
    // Repris du constructeur de cockroachLeader.js : direction du dernier déplacement
    // et cercle d’exclusion devant le leader (distance 85 px, rayon 75 px).
    this.moveDirectionAngle = this.heading;
    this.prevPos = this.pos.copy();
    this.frontZoneDistance = 85;
    this.frontZoneRadius = 75;
    this.isHalted = false; // Le bélier ne s’arrête jamais ; la règle du soldat lit cette propriété.
    // Le leader ne suit personne et ne s’aligne pas sur le groupe : il erre. Il ne s’écarte pas
    // non plus de ses suiveurs (ce sont eux qui gardent leurs distances) : sinon le troupeau
    // massé derrière lui pouvait le pousser hors du pré malgré boundaries.
    this.behaviors.remove('align').remove('cohesion').remove('separation')
      .remove('followLeader').remove('evadeFront');
    this.behaviors.add('wander', () => this.wander(), CONFIG.flockWeights.wander);
  }

  settings() { return CONFIG.ram; }

  // Le bélier n’entre que poussé : cercle d’entrée seulement si le chien est dans son rayon de peur.
  canEnter() { return this.pos.dist(this.dog.pos) < CONFIG.sheep.fearRadius * this.traits.fearRadius; }

  // copié de prof-buffa/3-Arrival/cockroachLeader.js
  // Centre du cercle placé à frontZoneDistance devant le leader, dans sa direction de marche.
  getFrontExclusionCenter() {
    return createVector(
      this.pos.x + Math.cos(this.moveDirectionAngle) * this.frontZoneDistance,
      this.pos.y + Math.sin(this.moveDirectionAngle) * this.frontZoneDistance
    );
  }

  // copié de prof-buffa/3-Arrival/cockroachLeader.js
  // Place (rang, colonne) derrière le leader, calculée dans son repère : avant (fx, fy), droite (rx, ry).
  getFormationSlot(row, col) {
    const spacingX = 34;
    const spacingY = 30;
    const backOffset = 48 + row * spacingY;
    const sideOffset = (col - 1.5) * spacingX;

    const fx = Math.cos(this.moveDirectionAngle);
    const fy = Math.sin(this.moveDirectionAngle);
    const rx = -fy;
    const ry = fx;

    return createVector(
      this.pos.x - fx * backOffset + rx * sideOffset,
      this.pos.y - fy * backOffset + ry * sideOffset
    );
  }

  // copié de prof-buffa/3-Arrival/cockroachLeader.js
  // Intégration de Vehicle, puis direction de marche mise à jour si le déplacement dépasse 0,2 px.
  update() {
    if (!this.isHalted) {
      this.prevPos.set(this.pos.x, this.pos.y);
      super.update();
      const dx = this.pos.x - this.prevPos.x;
      const dy = this.pos.y - this.prevPos.y;
      if (dx * dx + dy * dy > 0.04) {
        this.moveDirectionAngle = Math.atan2(dy, dx);
        this.heading = this.moveDirectionAngle;
      }
    }
  }

  // Mouton plus gros, tête plus sombre et cornes enroulées ; en vision IA, le cercle avant
  // (rouge) et la place visée par les suiveurs (verte).
  show() {
    if (Vehicle.debug && CONFIG.debugLayers.leader && !this.penned) { // Calque « suivi du bélier ».
      const front = this.getFrontExclusionCenter();
      const slot = this.getFormationSlot(0, 1.5);
      push();
      noFill();
      stroke(194, 65, 12, 150);
      strokeWeight(1.5);
      circle(front.x, front.y, this.frontZoneRadius * 2);
      line(this.pos.x, this.pos.y, front.x, front.y);
      noStroke();
      fill(57, 126, 72, 200);
      circle(slot.x, slot.y, 8);
      pop();
    }
    super.show();
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.heading);
    const r = this.r_pourDessin;
    noFill();
    stroke('#8a6a3d');
    strokeWeight(3);
    arc(r * 0.85, -r * 0.55, r * 0.8, r * 0.8, PI * 0.9, PI * 2.2);
    arc(r * 0.85, r * 0.55, r * 0.8, r * 0.8, -PI * 0.2, PI * 1.1);
    pop();
  }
}
