// Une saison décrit un niveau : nom, objectif, décor, fleurs, record et étoiles. Elle n’est pas
// un Vehicle (rien ne s’y déplace) ; les éléments animés qu’elle crée, eux, en sont.
// Les sous-classes (Spring, Summer, Autumn, Winter) redéfinissent ce qui les distingue.
// Toutes ont un décor animé (Scenery : arbres, bergerie et sa fumée, météo).
class Season {
  constructor(settings) {
    this.settings = settings; // Entrée de CONFIG.seasons (nom, objectif, fleurs, record, étoiles…).
    this.name = settings.name;
    this.objective = settings.objective;
    // Une seule vallée pour les quatre saisons (décision du 30 novembre : la 3D la reconstruit à
    // l’identique ; la carte illustrée du printemps, IllustratedValley, reste sur le disque, inutilisée).
    this.valley = new Valley(settings.scenery.look);
    this.enclosure = this.valley.illustrated ? new IllustratedEnclosure() : new Enclosure(CONFIG.enclosure);
    // Enclos supplémentaires (1 à 3 en tout, CONFIG.enclosures.count), contre le bord est.
    const extra = CONFIG.enclosures.extra.slice(0, Math.max(0, CONFIG.enclosures.count - 1));
    this.enclosures = [this.enclosure, ...extra.map(e => new Enclosure({ ...CONFIG.enclosure, ...e, closeBehind: false }))];
    this.extraRocks = extra.flatMap(e => e.rocks.map(([x, y, r]) => new Rock(x, y, r, settings.scenery.look)));
    this.scenery = new Scenery({...settings.scenery, illustrated: !!this.valley.illustrated}); // Géographie commune (objectif B), couleurs de la saison.
    this.wind = null; // Vent (p5.Vector) en hiver ; null ailleurs.
  }

  // Nombre de fleurs à brouter dans le pré.
  flowerCount() { return this.settings.flowerCount; }

  // Clé localStorage du meilleur temps de cette saison.
  bestTimeKey() { return this.settings.bestTimeKey; }

  // Clé localStorage des meilleures étoiles (même clé que le record, « meilleures-etoiles »).
  static bestStarsKey(settings) { return settings.bestTimeKey.replace('meilleur-temps', 'meilleures-etoiles'); }

  // Enregistre les étoiles obtenues si elles battent les meilleures de la saison.
  saveBestStars(stars) {
    const key = Season.bestStarsKey(this.settings);
    if (stars > (HerdRound.readNumber(key) || 0)) {
      try { localStorage.setItem(key, String(stars)); } catch { /* stockage refusé */ }
    }
  }

  // Nouvelle manche (après buildHerd) : le décor animé repart (météo, fumée).
  setup() { this.scenery.reset(); }

  // Obstacles propres à la saison : arbres et bergerie du décor, berges, pont, maisons et rochers de la
  // vallée (les sous-classes ajoutent les leurs).
  extraObstacles() { return [...this.scenery.obstacles(), ...this.valley.obstacles(), ...this.extraRocks]; }

  // Zone de départ du troupeau (settings.spawn de la saison).
  spawnArea() { return this.settings.spawn; }

  // Terrain sous une position : 'water', 'bridge', 'ice', 'snow' ou null (pré ordinaire). Par défaut,
  // celui de la vallée : le bras de la rivière et son pont.
  terrainAt(pos) { return this.valley.terrainAt(pos); }

  // Effet d’un terrain sur les paramètres d’un animal : multiplicateurs de vitesse max et de force max
  // (eau : vitesse × 0,5 ; glace : force × 0,4, on glisse ; congère : vitesse × 0,6).
  terrainFactors(terrain) {
    const factors = {
      water: { speed: CONFIG.summer.waterSpeed, force: 1 },
      ice: { speed: 1, force: CONFIG.winter.iceForce },
      snow: { speed: CONFIG.winter.driftSpeed, force: 1 }
    };
    return factors[terrain] || { speed: 1, force: 1 };
  }

  // Vrai si la position est plongée dans la nuit (hiver, hors du rayon de vision du chien) : faux par défaut.
  inDarkness(pos) { return false; }

  // Une fleur peut-elle pousser ici ? Pas dans la rivière, le village ni sur le chemin.
  allowsSpot(x, y) { return this.valley.allowsSpot(x, y); }

  // Autres menaces que le chien (abeilles en été, loups en automne) : aucune par défaut. Chaque menace
  // a une position (pos), un rayon de peur (fearRadius) et, pour un prédateur, isPredator et vel.
  threats() { return []; }

  // Prédateurs soumis aux piquets et tenus hors de l’enclos (loups) : aucun par défaut.
  predators() { return []; }

  // Aboiement : réaction propre à la saison (les loups fuient) ; rien par défaut.
  onBark(pos) {}

  // Défaite propre à la saison (pertes) : jamais par défaut.
  isLost() { return false; }

  // Titre de l’écran de défaite.
  defeatText() { return `${this.name} perdu : trop de moutons emportés`; }

  // Porte de l’enclos ouverte ? Toujours par défaut (fermée en automne pendant la protection).
  gateOpen() { return true; }

  // Un mouton suit-il le bélier ? Toujours par défaut (en hiver, seulement s’il le voit).
  followsLeader(animal) { return true; }

  // Texte de phase pour le HUD (automne) : aucun par défaut.
  phaseLabel() { return null; }

  // Réglage du bélier propre à la saison (il suit le sentier en été) : rien par défaut.
  setupRam(ram) {}
  // Sélection d’action du bélier à chaque image (fin du sentier en été) : rien par défaut.
  updateRam(ram) {}

  // Départ du chien (settings.dogStart de la saison).
  dogStart() { return this.settings.dogStart; }

  // Message de l’écran de victoire quand il n’y a pas de saison suivante.
  nextSeasonHint() { return this.settings.nextHint || ''; }

  // Fabrique une saison à partir de son nom de CONFIG.seasons ; key garde ce nom (campagne, touches).
  static create(name) {
    const created = { spring: () => new Spring(), summer: () => new Summer(), autumn: () => new Autumn(), winter: () => new Winter() }[name]();
    created.key = name;
    return created;
  }

  // Une image de simulation : rien par défaut.
  update(dt) {}

  // Dessin au sol, sous les animaux (reflets de la glace en hiver) : rien par défaut.
  showGround() {}

  // Dessin des éléments propres à la saison, au-dessus du pré : rien par défaut.
  show() {}

  // Nuit, par-dessus tout le reste (hiver, jamais en vision IA) : rien par défaut.
  showNight() {}

  // Un mouton vient de finir une fleur : rien par défaut.
  onFlowerEaten(pos) {}

  // Victoire : tous les animaux du troupeau occupent une place dans l’enclos.
  isWon(penned, total) { return total > 0 && penned >= total; }

  // Étoiles selon le temps : 3 sous le premier seuil, 2 sous le second, 1 au-delà.
  stars(seconds) {
    const [three, two] = this.settings.stars;
    return seconds < three ? 3 : seconds < two ? 2 : 1;
  }

  // Décor immobile peint une fois dans un tampon (createGraphics) : la vallée aux couleurs de la saison.
  drawBackground(g) {
    this.valley.draw(g);
  }
}
