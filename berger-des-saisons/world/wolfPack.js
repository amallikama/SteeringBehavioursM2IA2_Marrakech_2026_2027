// Meute de loups d’une saison : trois rôles en automne, un loup solitaire (« prudent ») en hiver.
// Ce n’est pas un Vehicle : elle crée les Wolf (une seule classe, rôles dans CONFIG.wolves.roles),
// les fait agir, retire du troupeau les proies attrapées et transmet l’aboiement.
class WolfPack {
  constructor() {
    this.wolves = [];
  }

  // Nouvelle manche : un loup par rôle, entré dans le pré après entryTimes[i] secondes.
  reset(roles, entryTimes) {
    this.wolves = roles.map((role, i) => new Wolf(role, entryTimes[i]));
  }

  // Une image : chaque loup agit ; une proie atteinte est retirée du troupeau et emportée.
  // Retourne le nombre de captures de l’image.
  update(dt) {
    let captures = 0;
    for (const wolf of this.wolves) {
      wolf.step(dt, herd);
      if (wolf.state === 'hunting' && wolf.prey && wolf.pos.dist(wolf.prey.pos) < CONFIG.wolves.captureDistance) {
        const prey = wolf.prey;
        this.lastCapture = prey.pos.copy(); // Lieu de la capture (points des chiens qui apprennent).
        removeAnimal(prey);
        captures++;
        wolf.leaveWith(prey);
      }
    }
    return captures;
  }

  // Les loups sur le pré font peur aux moutons (evade, propagation de la peur).
  threats() { return this.wolves.filter(w => w.onField() && w.state !== 'leaving'); }

  // Prédateurs soumis à la contrainte des piquets et tenus hors de l’enclos.
  predators() { return this.wolves.filter(w => w.onField()); }

  // Aboiement : les loups dans le rayon fuient pendant la durée de leur rôle.
  onBark(pos) {
    for (const wolf of this.wolves) if (wolf.onField() && wolf.pos.dist(pos) < CONFIG.bark.radius) wolf.startFleeing();
  }

  show() {
    for (const wolf of this.wolves) wolf.show();
  }
}
