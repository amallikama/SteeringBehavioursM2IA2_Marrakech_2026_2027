// Une manche : chronomètre, victoire quand tout le troupeau est rentré, meilleur temps
// conservé dans le navigateur (localStorage). Aucune force ni déplacement ici.
class HerdRound {
  constructor(storageKey) {
    this.storageKey = storageKey;
    this.best = this.readBest();
    this.reset();
  }

  reset() {
    this.elapsed = 0; // Secondes de jeu, hors pause.
    this.won = false;
    this.lost = false;
    this.newRecord = false;
    this.reported = false; // Vrai une fois la victoire signalée au sketch (étoiles, campagne).
  }

  // Appelée à chaque image non figée : avance le chronomètre, puis applique la victoire ou la défaite
  // décidées par la saison (tous les animaux rentrés ; pertes en automne).
  tick(dt, won, lost = false) {
    if (this.won || this.lost) return;
    this.elapsed += dt;
    if (lost) { this.lost = true; return; }
    if (won) {
      this.won = true;
      if (this.best === null || this.elapsed < this.best) {
        this.best = this.elapsed;
        this.newRecord = true;
        try { localStorage.setItem(this.storageKey, String(this.best)); } catch { /* stockage refusé : record de session */ }
      }
    }
  }


  // Oublie le meilleur temps, dans la page et dans le navigateur.
  clearBest() {
    this.best = null;
    this.newRecord = false;
    try { localStorage.removeItem(this.storageKey); } catch { /* stockage refusé : rien à effacer */ }
  }

  // Lecture prudente : une valeur absente ou invalide ne donne pas de record.
  readBest() {
    try {
      const value = Number.parseFloat(localStorage.getItem(this.storageKey));
      return Number.isFinite(value) && value > 0 ? value : null;
    } catch {
      return null;
    }
  }

  // Lecture prudente d’un nombre enregistré (record ou étoiles d’une autre saison) : null si absent.
  static readNumber(key) {
    try {
      const value = Number.parseFloat(localStorage.getItem(key));
      return Number.isFinite(value) && value > 0 ? value : null;
    } catch {
      return null;
    }
  }

  // 83.4 s → « 01:23.4 ».
  static format(seconds) {
    if (seconds === null) return '—';
    const minutes = Math.floor(seconds / 60);
    const rest = seconds - minutes * 60;
    return `${String(minutes).padStart(2, '0')}:${rest.toFixed(1).padStart(4, '0')}`;
  }
}
