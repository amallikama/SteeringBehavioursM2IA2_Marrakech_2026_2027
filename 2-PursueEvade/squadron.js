// Coordinateur d'escadrille (non dessiné, ce n'est pas un Vehicle) : il crée le
// leader et ses ailiers, calcule les points du V et décide de l'état commun.
// Dès qu'un membre voit une cible dans son rayon : ATTAQUE pour tous. Plus
// aucune cible visible : FORMATION, chacun regagne sa place.
class Squadron {
  constructor(x, y) {
    this.state = "FORMATION";
    this.members = [];
    this.resize(CONFIG.squadronSize, x, y);
  }

  get leader() {
    return this.members[0];
  }

  // Ajoute ou retire des ailiers ; les nouveaux apparaissent à leur place.
  resize(size, x = this.leader.pos.x, y = this.leader.pos.y) {
    if (this.members.length === 0) this.members.push(new SquadronFighter(x, y, 0));
    this.members.length = Math.min(this.members.length, size);
    while (this.members.length < size) {
      const point = this.slotPoint(this.members.length, createVector());
      this.members.push(new SquadronFighter(point.x, point.y, this.members.length));
    }
  }

  // Point du V dans le repère du leader : rang k = ⌈i / 2⌉, côté ±1 alterné,
  // décalage local (−k × écart, ±0,8 × k × écart), tourné selon le cap du leader.
  slotPoint(index, out) {
    const leader = this.leader;
    const rank = Math.ceil(index / 2);
    const side = index % 2 === 1 ? -1 : 1;
    const heading = leader.vel.magSq() > 0.000001 ? leader.vel.heading() : leader.wanderHeading;
    const back = -rank * CONFIG.formationSpacing;
    const lateral = side * rank * CONFIG.formationSpacing * 0.8;
    return out.set(
      leader.pos.x + back * cos(heading) - lateral * sin(heading),
      leader.pos.y + back * sin(heading) + lateral * cos(heading)
    );
  }

  // Remplace point par sa copie la plus proche de from sur l'écran refermé
  // (périodes width + 2r et height + 2r, celles de Vehicle.edges).
  nearestImage(point, from, r) {
    const periodX = width + 2 * r;
    const periodY = height + 2 * r;
    point.x -= Math.round((point.x - from.x) / periodX) * periodX;
    point.y -= Math.round((point.y - from.y) / periodY) * periodY;
    return point;
  }

  applyBehaviors(candidates) {
    if (this.members.length !== CONFIG.squadronSize) this.resize(CONFIG.squadronSize);
    const spotted = this.members.some(member => {
      const nearest = cibleLaPlusProche(member, candidates);
      return nearest && member.pos.dist(nearest.pos) <= CONFIG.attackerDetection;
    });
    this.state = spotted ? "ATTAQUE" : "FORMATION";
    for (const member of this.members) member.applyBehaviors(this, candidates);
  }

  update() {
    for (const member of this.members) { member.update(); member.edges(); }
  }

  show() {
    for (const member of this.members) {
      member.showShadow();
      member.show();
      if (member.target) member.showInterception();
      if (CONFIG.debug) member.showDebug();
    }
  }
}
