// Coordinateur d’essai, non dessiné : les deux agents restent des Attacker/Vehicle.
class Comparison {
  constructor() {
    this.target = targets[0];
    this.started = millis();
    this.perfectTime = null;
    this.simpleTime = null;
    this.ended = false;
    // Même position, même vitesse, mêmes limites ; seule la prédiction diffère.
    this.ghost = new Attacker(pursuer.pos.x, pursuer.pos.y);
    this.ghost.vel.set(pursuer.vel);
    this.ghost.isGhost = true;
    pursuer.acc.set(0, 0);
    pursuer.target = null;
  }

  applyBehaviors() {
    if (this.ended) return;
    if (this.perfectTime === null) pursuer.applyBehaviors([this.target], this.target, true);
    if (this.simpleTime === null) this.ghost.applyBehaviors([this.target], this.target, false);
  }

  update() {
    if (this.ended) return;
    const elapsed = millis() - this.started;
    if (this.perfectTime === null) {
      pursuer.update();
      pursuer.edges();
      if (pursuer.pos.dist(this.target.pos) < pursuer.r + this.target.r) {
        this.perfectTime = elapsed;
        emitExplosion(this.target);
      }
    }
    if (this.simpleTime === null) {
      this.ghost.update();
      this.ghost.edges();
      if (this.ghost.pos.dist(this.target.pos) < this.ghost.r + this.target.r) this.simpleTime = elapsed;
    }
    // On garde la même cible après le premier contact pour mesurer le second temps.
    this.ended = (this.perfectTime !== null && this.simpleTime !== null) || elapsed >= CONFIG.comparisonTimeout;
  }

  show() {
    this.ghost.showShadow();
    this.ghost.show();
    if (CONFIG.debug) this.ghost.showDebug(this.ghost.target);
  }

  summary() {
    const format = time => time === null ? (this.ended ? "non interceptée" : "en cours") : (time / 1000).toFixed(2) + " s";
    return `Comparaison · parfaite : ${format(this.perfectTime)} · simple : ${format(this.simpleTime)} · R : nouvel essai`;
  }
}
