// L’année du berger : les quatre saisons à la suite. Le troupeau de chaque saison est fait des
// survivants de la précédente (les pertes de l’automne manquent en hiver). Ce n’est pas un Vehicle :
// la campagne ne garde que des comptes (résultats par saison, troupeau d’entrée, meilleur bilan).
class Campaign {
  constructor() {
    this.stop();
  }

  // Nouvelle année : aucun résultat, troupeau complet au printemps.
  start() {
    this.active = true;
    this.results = []; // { key, name, saved, lost, time, stars } par saison gagnée, dans l’ordre.
    this.entering = null; // Troupeau d’entrée de la saison en cours ({ sheep, lambs }) ; null = complet.
    this.survivors = null; // Troupeau à la fin de la dernière saison gagnée.
    this.newBest = false;
  }

  // Partie libre (une saison choisie, ou effectif modifié) : plus de campagne.
  stop() {
    this.active = false;
    this.results = [];
    this.entering = null;
    this.survivors = null;
    this.newBest = false;
  }

  // Entrée dans une saison : son troupeau est celui des survivants de la précédente.
  // « Rejouer » reconstruit la saison avec ce même troupeau d’entrée.
  enter() {
    this.entering = this.survivors;
  }

  // Rang de la saison dans l’année (1 à 4).
  index(key) {
    return CONFIG.campaign.order.indexOf(key) + 1;
  }

  // Victoire d’une saison : son résultat (remplacé si elle est rejouée) et les survivants. Quand les
  // quatre saisons sont gagnées, le bilan est comparé au meilleur enregistré.
  record(entry, survivors) {
    const i = this.results.findIndex(r => r.key === entry.key);
    if (i >= 0) this.results[i] = entry; else this.results.push(entry);
    this.survivors = survivors;
    if (this.complete()) this.newBest = this.saveBest();
  }

  // Vrai quand les quatre saisons de l’année sont gagnées.
  complete() {
    return CONFIG.campaign.order.every(key => this.results.some(r => r.key === key));
  }

  // Bilan : sauvés à la fin de l’année (dernière saison), pertes et temps cumulés, étoiles cumulées,
  // troupeau de départ (printemps : sauvés + perdus).
  totals() {
    const first = this.results[0], last = this.results[this.results.length - 1];
    return {
      initial: first ? first.saved + first.lost : 0,
      saved: last ? last.saved : 0,
      lost: this.results.reduce((s, r) => s + r.lost, 0),
      time: this.results.reduce((s, r) => s + r.time, 0),
      stars: this.results.reduce((s, r) => s + r.stars, 0),
      maxStars: 3 * this.results.length
    };
  }

  // Meilleur bilan : le plus d’animaux sauvés, puis le temps total le plus court. Retourne vrai si
  // celui-ci le bat (il est alors enregistré).
  saveBest() {
    const t = this.totals(), best = Campaign.readBest();
    const better = !best || t.saved > best.saved || (t.saved === best.saved && t.time < best.time);
    if (better) {
      try { localStorage.setItem(CONFIG.campaign.bestKey, JSON.stringify(t)); } catch { /* stockage refusé : bilan de session */ }
    }
    return better;
  }

  // Lecture prudente du meilleur bilan (absent ou invalide : null).
  static readBest() {
    try {
      const value = JSON.parse(localStorage.getItem(CONFIG.campaign.bestKey));
      return value && Number.isFinite(value.saved) && Number.isFinite(value.time) ? value : null;
    } catch {
      return null;
    }
  }
}
