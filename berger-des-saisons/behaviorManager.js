// Gère les forces du modèle de Reynolds : F = limiter(Σ poids × force, maxForce).
class BehaviorManager {
  constructor(vehicle) {
    this.vehicle = vehicle; // Propriétaire auquel les fonctions sont liées.
    this.entries = new Map(); // Noms uniques et ordre de calcul stable.
    this.lastForces = new Map(); // Copies des contributions pour la vision IA.
    this.lastTotal = createVector(0, 0); // Résultante après limitation.
  }

  // Enregistre une fonction retournant une force ; aucun déplacement ici.
  add(name, fn, weight = 1) {
    if (!name || typeof fn !== 'function' || !Number.isFinite(weight) || weight < 0) {
      throw new TypeError('Comportement : nom, fonction et poids positif requis.');
    }
    this.entries.set(name, { name, fn, weight, active: true });
    return this;
  }

  // Retire aussi la contribution mémorisée pour ne pas garder un ancien vecteur.
  remove(name) {
    this.entries.delete(name);
    this.lastForces.delete(name);
    return this;
  }

  // Les changements d’état seront employés par les animaux aux étapes suivantes.
  activate(name) { this.require(name).active = true; return this; }
  deactivate(name) {
    this.require(name).active = false;
    this.lastForces.delete(name);
    return this;
  }

  changeWeight(name, weight) {
    if (!Number.isFinite(weight) || weight < 0) throw new TypeError('Poids invalide.');
    this.require(name).weight = weight;
    return this;
  }

  getBehavior(name) { return this.entries.get(name); }

  // Échoue explicitement en cas de faute de nom dans une combinaison.
  require(name) {
    const behavior = this.getBehavior(name);
    if (!behavior) throw new Error(`Comportement inconnu : ${name}`);
    return behavior;
  }

  getSteeringForce() {
    const sum = createVector(0, 0);
    this.lastForces.clear();
    for (const behavior of this.entries.values()) {
      if (!behavior.active) continue;
      // Les repères dessinés par les méthodes du cours ne s’affichent qu’en vision IA (DebugView.compute).
      const force = typeof DebugView !== 'undefined' ? DebugView.compute(behavior.name, () => behavior.fn.call(this.vehicle)) : behavior.fn.call(this.vehicle);
      if (!(force instanceof p5.Vector) || !Number.isFinite(force.x) || !Number.isFinite(force.y)) {
        throw new TypeError(`Force invalide : ${behavior.name}`);
      }
      // Une copie protège le vecteur d’origine de la pondération et du debug.
      const weighted = force.copy().mult(behavior.weight);
      this.lastForces.set(behavior.name, weighted);
      sum.add(weighted);
    }
    sum.limit(this.vehicle.maxForce); // Limite globale exigée, après pondération.
    this.lastTotal.set(sum);
    return sum;
  }

  // JSON ne sauvegarde que les poids et états, jamais du code ou des fonctions.
  save(name) {
    if (typeof name !== 'string' || !name.trim()) return { ok: false, message: 'Nom requis.' };
    const data = { version: 1, behaviors: Array.from(this.entries.values(),
      ({ name, weight, active }) => ({ name, weight, active })) };
    try {
      localStorage.setItem(CONFIG.storagePrefix + name, JSON.stringify(data));
      return { ok: true, message: 'Combinaison enregistrée.' };
    } catch {
      return { ok: false, message: 'Stockage local indisponible.' };
    }
  }

  load(name) {
    try {
      const raw = localStorage.getItem(CONFIG.storagePrefix + name);
      if (!raw) return { ok: false, message: 'Aucune combinaison enregistrée.' };
      const data = JSON.parse(raw);
      const seen = new Set();
      // Validation complète avant mutation : une mauvaise sauvegarde ne change rien.
      if (data.version !== 1 || !Array.isArray(data.behaviors) ||
          !data.behaviors.every(b => {
            if (!b || !this.entries.has(b.name) || seen.has(b.name) ||
                typeof b.active !== 'boolean' || !Number.isFinite(b.weight) || b.weight < 0) return false;
            seen.add(b.name);
            return true;
          })) return { ok: false, message: 'Combinaison incompatible ou invalide.' };
      for (const entry of this.entries.values()) entry.active = false;
      for (const saved of data.behaviors) {
        const entry = this.require(saved.name);
        entry.weight = saved.weight;
        entry.active = saved.active;
      }
      this.lastForces.clear();
      return { ok: true, message: 'Combinaison restaurée.' };
    } catch {
      return { ok: false, message: 'Lecture impossible : stockage ou JSON invalide.' };
    }
  }
}
