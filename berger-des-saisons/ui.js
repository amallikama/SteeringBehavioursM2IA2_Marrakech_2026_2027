// Interface DOM construite une fois, superposée au terrain sans piloter le chien.
class UI {
  constructor(vehicle, debugView) {
    this.vehicle = vehicle;
    this.debugView = debugView;
    this.controls = document.getElementById('sliders');
    this.checkbox = document.getElementById('debug');
    this.active = document.getElementById('arrive-active');
    this.status = document.getElementById('status');
    this.mode = document.getElementById('mode');
    this.fps = document.getElementById('fps');
    this.count = document.getElementById('count');
    this.stamina = document.getElementById('stamina');
    this.staminaText = document.getElementById('stamina-text');
    this.chrono = document.getElementById('chrono');
    this.barkBar = document.getElementById('bark');
    this.barkText = document.getElementById('bark-text');
    this.personalityLegend = document.getElementById('personalities');
    this.banner = document.getElementById('victory');
    this.intro = document.getElementById('intro');
    this.welcome = document.getElementById('welcome');
    this.summary = document.getElementById('summary');
    this.cards = document.getElementById('season-cards');
    this.visionLegend = document.getElementById('vision-legend');
    // Menu « ? » (plein écran) : présentation, touches et images/s.
    const help = document.getElementById('help'), helpToggle = document.getElementById('help-toggle');
    helpToggle.addEventListener('click', () => {
      help.hidden = !help.hidden;
      helpToggle.setAttribute('aria-expanded', String(!help.hidden));
    });
    document.getElementById('start-round').addEventListener('click', () => startRound());
    document.getElementById('replay').addEventListener('click', () => restart());
    document.getElementById('next-season').addEventListener('click', () => goToNextSeason());
    // Accueil : l’année du berger, ou le choix d’une saison (4 cartes avec record et étoiles).
    document.getElementById('start-campaign').addEventListener('click', () => startCampaign());
    document.getElementById('choose-season').addEventListener('click', () => {
      this.cards.hidden = !this.cards.hidden;
      if (!this.cards.hidden) this.renderSeasonCards();
    });
    for (const id of ['home-from-intro', 'home-from-victory', 'summary-home']) {
      document.getElementById(id).addEventListener('click', () => showHome());
    }
    document.getElementById('summary-replay').addEventListener('click', () => startCampaign());
    this.fields = [];
    this.slider('Vitesse du chien', 'px / image', 0.5, 10, 0.1,
      () => CONFIG.dog.maxSpeed, v => CONFIG.dog.maxSpeed = v);
    this.slider('Force du chien', 'max.', 0.01, 1, 0.01,
      () => CONFIG.dog.maxForce, v => CONFIG.dog.maxForce = v);
    this.slider('Freinage', 'px', 30, 220, 1,
      () => CONFIG.vehicle.slowRadius, v => CONFIG.vehicle.slowRadius = v);
    this.slider('Arrivée', 'poids', 0, 3, 0.05,
      () => this.vehicle.behaviors.require('arrive').weight,
      v => { CONFIG.weights.arrive = v; this.vehicle.behaviors.changeWeight('arrive', v); });
    this.slider('Moutons', 'animaux', 10, 60, 1,
      () => CONFIG.sheep.count, v => setSheepCount(v));
    this.slider('Agneaux', 'animaux', 0, 10, 1,
      () => CONFIG.lamb.count, v => setLambCount(v));
    this.slider('Distance agneau', 'd px', 0, 60, 1,
      () => CONFIG.lamb.distance, v => CONFIG.lamb.distance = v);
    this.slider('Longueur des vecteurs', '×', 20, 300, 10,
      () => CONFIG.debug.scale, v => CONFIG.debug.scale = v);
    this.slider('Rayon de peur', 'px', 50, 280, 5,
      () => CONFIG.sheep.fearRadius, v => CONFIG.sheep.fearRadius = v);
    this.slider('Voisinage', 'px', 25, 120, 5,
      () => CONFIG.sheep.perceptionRadius, v => CONFIG.sheep.perceptionRadius = v);
    for (const [name, label] of [['separation', 'Séparation'], ['align', 'Alignement'],
      ['cohesion', 'Cohésion'], ['flee', 'Fuite'], ['boundaries', 'Confinement'],
      ['followLeader', 'Suivi du bélier'], ['evadeFront', 'Écart devant le bélier'], ['avoid', 'Évitement']]) {
      this.slider(label, 'poids', 0, 6, 0.1, () => CONFIG.flockWeights[name], v => {
        CONFIG.flockWeights[name] = v;
        this.applyFlockWeight(name, v);
      });
    }
    this.checkbox.addEventListener('change', () => {
      this.debugView.pinned = this.checkbox.checked;
      this.debugView.sync();
    });
    this.active.addEventListener('change', () => {
      this.vehicle.behaviors[this.active.checked ? 'activate' : 'deactivate']('arrive');
    });
    // Le chien et les moutons adultes ont chacun leur combinaison (clés de CONFIG.saveKeys,
    // changées à l’étape 3 : une ancienne combinaison sans « avoid » désactiverait l’évitement).
    // On enregistre le troupeau depuis un mouton encore libre : un mouton rentré n’a plus que
    // « place » d’actif.
    document.getElementById('save').addEventListener('click', () => {
      const chien = this.vehicle.behaviors.save(CONFIG.saveKeys.dog);
      // Un mouton qui broute a une séparation temporaire (CONFIG.flower.grazeSeparationWeight) :
      // on préfère un mouton libre qui ne broute pas, sinon on enregistre avec la séparation normale.
      const libre = sheep.find(s => !s.penned && !s.flower) || sheep.find(s => !s.penned);
      let temporaire = null;
      if (libre?.flower) {
        temporaire = libre.behaviors.require('separation').weight;
        libre.behaviors.changeWeight('separation', CONFIG.flockWeights.separation);
      }
      const troupeau = libre ? libre.behaviors.save(CONFIG.saveKeys.flock)
        : { ok: false, message: 'tous les moutons sont déjà rentrés.' };
      if (temporaire !== null) libre.behaviors.changeWeight('separation', temporaire);
      this.status.textContent = `Chien : ${chien.message} Troupeau : ${troupeau.message}`;
    });
    document.getElementById('load').addEventListener('click', () => {
      const chien = this.vehicle.behaviors.load(CONFIG.saveKeys.dog);
      CONFIG.weights.arrive = this.vehicle.behaviors.require('arrive').weight;
      // load valide tout avant de modifier : si le premier mouton libre refuse, aucun ne change.
      const libres = sheep.filter(s => !s.penned);
      const troupeau = libres.length ? libres[0].behaviors.load(CONFIG.saveKeys.flock)
        : { ok: false, message: 'tous les moutons sont déjà rentrés.' };
      if (troupeau.ok) {
        for (const animal of libres.slice(1)) animal.behaviors.load(CONFIG.saveKeys.flock);
        // Les poids restaurés deviennent ceux de tout le troupeau (bélier, agneaux, rentrés,
        // moutons créés ensuite) ; les états actifs ne changent que pour les moutons libres.
        for (const name of Object.keys(CONFIG.flockWeights)) {
          const behavior = libres[0].behaviors.getBehavior(name);
          if (!behavior) continue;
          CONFIG.flockWeights[name] = behavior.weight;
          this.applyFlockWeight(name, behavior.weight);
        }
      }
      this.status.textContent = `Chien : ${chien.message} Troupeau : ${troupeau.message}`;
      this.refresh();
    });
    // Calques de la vision IA : une case par calque, liée à CONFIG.debugLayers.
    const layers = document.getElementById('layers');
    for (const [name, label] of [['avoid', 'Évitement'], ['forces', 'Forces du troupeau'], ['fear', 'Peur et panique'],
      ['personalities', 'Personnalités'], ['leader', 'Suivi du bélier'], ['enclosure', 'Enclos et places'], ['wolves', 'Loups'],
      ['scenery', 'Décor animé']]) {
      const wrapper = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.id = `layer-${name}`;
      box.checked = CONFIG.debugLayers[name];
      box.addEventListener('change', () => { CONFIG.debugLayers[name] = box.checked; });
      wrapper.append(box, ` ${label}`);
      layers.append(wrapper);
    }
    // Efface le meilleur temps enregistré (par exemple un record obtenu avant la clôture solide).
    document.getElementById('clear-best').addEventListener('click', () => {
      round.clearBest();
      this.status.textContent = 'Record effacé.';
    });
    // Retire les obstacles posés au clic droit ; la clôture et les buissons des coins restent.
    document.getElementById('clear-obstacles').addEventListener('click', () => {
      clearPlayerObstacles();
      this.status.textContent = 'Obstacles retirés.';
    });
    this.refresh();
  }

  slider(label, unit, min, max, step, read, write) {
    const wrapper = document.createElement('label');
    const caption = document.createElement('span');
    const output = document.createElement('output');
    const input = document.createElement('input');
    caption.textContent = label;
    input.type = 'range';
    Object.assign(input, { min, max, step, value: read() });
    input.setAttribute('aria-label', label);
    const refresh = () => { input.value = read(); output.textContent = `${read()} ${unit}`; };
    input.addEventListener('input', () => { write(Number(input.value)); refresh(); });
    wrapper.append(caption, output, input);
    this.controls.append(wrapper);
    this.fields.push(refresh);
    refresh();
  }

  // Carte de départ : nom et objectif de la saison, rang dans l’année en campagne et troupeau
  // (survivants de la saison précédente) ; elle masque l’écran de victoire.
  showIntro(currentSeason) {
    document.getElementById('season-name').textContent = currentSeason.name.toLowerCase();
    this.intro.querySelector('#intro-eyebrow').textContent = campaign.active
      ? `L’année du berger · ${campaign.index(currentSeason.key)} / 4` : 'Saison';
    this.intro.querySelector('#intro-title').textContent = currentSeason.name;
    this.intro.querySelector('#intro-objective').textContent = `${currentSeason.objective}.`;
    this.intro.querySelector('#intro-herd').textContent = `Troupeau : ${herd.length} animaux` +
      (campaign.active && campaign.entering ? ' (les survivants de la saison précédente)' : '');
    // Pré trop encombré : message au joueur, « Commencer » désactivé.
    const warning = this.intro.querySelector('#intro-warning');
    warning.textContent = placementProblem || '';
    warning.hidden = !placementProblem;
    this.intro.querySelector('#start-round').disabled = Boolean(placementProblem);
    this.intro.hidden = false;
    this.banner.hidden = true;
  }

  // Accueil par-dessus le pré ; le meilleur bilan de l’année y est rappelé.
  showWelcome() {
    this.intro.hidden = true;
    this.banner.hidden = true;
    this.summary.hidden = true;
    this.welcome.hidden = false;
    this.cards.hidden = true;
    const best = Campaign.readBest();
    document.getElementById('best-summary').textContent = best
      ? `Meilleure année : ${best.saved} / ${best.initial} animaux sauvés en ${HerdRound.format(best.time)} · ${best.stars} / ${best.maxStars} étoiles` : '';
  }

  hideWelcome() { this.welcome.hidden = true; }
  hideSummary() { this.summary.hidden = true; }

  // Vrai si l’accueil ou le bilan couvre le pré (les touches de jeu attendent).
  overlayVisible() { return !this.welcome.hidden || !this.summary.hidden; }

  // Cartes « Choisir une saison » : nom, objectif, record et meilleures étoiles de chaque saison.
  renderSeasonCards() {
    this.cards.replaceChildren();
    CONFIG.campaign.order.forEach((key, i) => {
      const s = CONFIG.seasons[key];
      const stars = HerdRound.readNumber(Season.bestStarsKey(s)) || 0;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'season-card';
      button.dataset.season = key;
      const title = document.createElement('strong');
      title.textContent = `${i + 1} · ${s.name}`;
      const objective = document.createElement('span');
      objective.textContent = s.objective;
      const record = document.createElement('span');
      record.className = 'record';
      record.textContent = `Record ${HerdRound.format(HerdRound.readNumber(s.bestTimeKey))}`;
      const starLine = document.createElement('span');
      starLine.className = 'stars-small';
      starLine.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      starLine.setAttribute('aria-label', `${stars} étoile${stars > 1 ? 's' : ''} sur 3`);
      button.append(title, objective, record, starLine);
      button.addEventListener('click', () => playSeason(key));
      this.cards.append(button);
    });
  }

  // Bilan de l’année : une ligne par saison, puis le total ; meilleur bilan.
  showSummary(year) {
    this.banner.hidden = true;
    this.intro.hidden = true;
    const body = this.summary.querySelector('tbody');
    body.replaceChildren();
    const row = (cells, tag = 'td') => {
      const tr = document.createElement('tr');
      for (const c of cells) { const td = document.createElement(tag); td.textContent = c; tr.append(td); }
      return tr;
    };
    for (const r of year.results) {
      body.append(row([r.name, r.saved, r.lost, HerdRound.format(r.time), '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars)]));
    }
    const t = year.totals();
    const foot = this.summary.querySelector('tfoot');
    foot.replaceChildren(row(['Année', `${t.saved} / ${t.initial}`, t.lost, HerdRound.format(t.time), `${t.stars} / ${t.maxStars}`], 'th'));
    const best = Campaign.readBest();
    document.getElementById('summary-best').textContent = year.newBest ? 'Nouvelle meilleure année !'
      : best ? `Meilleure année : ${best.saved} / ${best.initial} sauvés en ${HerdRound.format(best.time)}` : '';
    this.summary.hidden = false;
  }

  // « Commencer » : la carte disparaît et le panneau de réglages se replie (il cache le haut de l’enclos).
  hideIntro() {
    this.intro.hidden = true;
    document.getElementById('controls').open = false;
  }

  // Un poids s’applique à tous les animaux qui possèdent ce comportement.
  applyFlockWeight(name, weight) {
    for (const animal of herd) {
      if (animal.behaviors.getBehavior(name)) animal.behaviors.changeWeight(name, weight);
    }
  }

  refresh() {
    this.fields.forEach(refresh => refresh());
    this.active.checked = this.vehicle.behaviors.require('arrive').active;
    this.checkbox.checked = this.debugView.pinned;
  }

  update(paused) {
    this.checkbox.checked = this.debugView.pinned;
    this.mode.textContent = paused ? 'En pause' : Vehicle.debug ? 'Vision IA' : 'À vous de guider';
    const penned = totalPenned();
    const losses = season.losses !== undefined ? ` · Pertes : ${season.losses}` : '';
    this.count.textContent = `Objectif : ${penned} / ${herd.length} dans l’enclos · ${herd.filter(a => a.fear > 0).length} alertés${losses}`;
    const phase = season.phaseLabel();
    this.chrono.textContent = `${phase ? phase + ' · ' : ''}Temps ${HerdRound.format(round.elapsed)} · Record ${HerdRound.format(round.best)}`;
    // Écran de victoire du niveau : temps, record de la saison, animaux rentrés et étoiles.
    // Jamais sous l’accueil ni sous le bilan de l’année.
    this.banner.hidden = (!round.won && !round.lost) || this.overlayVisible();
    if (this.overlayVisible()) { /* accueil ou bilan : rien à afficher sur l’écran de victoire */ } else if (round.lost) {
      // Défaite (automne) : trop de pertes.
      this.intro.hidden = true;
      this.banner.querySelector('#victory-title').textContent = season.defeatText();
      this.banner.querySelector('#victory-stars').textContent = '';
      this.banner.querySelector('#victory-time').textContent = HerdRound.format(round.elapsed);
      this.banner.querySelector('#victory-best').textContent = `Pertes : ${season.losses}`;
      this.banner.querySelector('#victory-animals').textContent = `${herd.length} survivants`;
      this.banner.querySelector('#next-season').disabled = true;
      this.banner.querySelector('#next-season').textContent = 'Saison suivante';
      this.banner.querySelector('#victory-hint').textContent = campaign.active
        ? 'Rejouez la saison pour continuer l’année.' : 'Rejouez pour mieux protéger le troupeau.';
    } else if (round.won) {
      this.intro.hidden = true; // L’écran de victoire n’est jamais superposé à la carte de départ.
      const stars = season.stars(round.elapsed);
      this.banner.querySelector('#victory-title').textContent = `${season.name} réussi !`;
      this.banner.querySelector('#victory-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      this.banner.querySelector('#victory-stars').setAttribute('aria-label', `${stars} étoile${stars > 1 ? 's' : ''} sur 3`);
      this.banner.querySelector('#victory-time').textContent = HerdRound.format(round.elapsed);
      this.banner.querySelector('#victory-best').textContent = round.newRecord
        ? 'Nouveau record !' : `Record : ${HerdRound.format(round.best)}`;
      this.banner.querySelector('#victory-animals').textContent = `${penned} / ${herd.length} animaux dans l’enclos` +
        (season.losses !== undefined ? ` · Pertes : ${season.losses}` : '');
      // « Saison suivante » : actif s’il y a une suite ; après l’hiver de l’année, « Bilan de l’année ».
      const hasNext = Boolean(season.settings.next);
      const yearDone = !hasNext && campaign.active && campaign.complete();
      const next = this.banner.querySelector('#next-season');
      next.disabled = !hasNext && !yearDone;
      next.textContent = yearDone ? 'Bilan de l’année' : 'Saison suivante';
      this.banner.querySelector('#victory-hint').textContent = hasNext || yearDone ? '' : season.nextSeasonHint();
    }
    this.stamina.value = this.vehicle.endurance;
    // Aboiement : barre pleine quand il est prêt, qui se remplit pendant la recharge.
    const cooldown = this.vehicle.barkCooldown;
    this.barkBar.value = 1 - cooldown / CONFIG.bark.cooldownSeconds;
    this.barkText.textContent = cooldown > 0 ? `Aboiement dans ${cooldown.toFixed(1)} s` : 'Aboiement prêt';
    // Légendes : seulement en vision IA (D / TAB), en haut à droite.
    this.visionLegend.hidden = !Vehicle.debug;
    // Légende des personnalités : calque « personnalités ».
    this.personalityLegend.hidden = !(Vehicle.debug && CONFIG.debugLayers.personalities);
    // Légende du sentier (été) : vision IA, calque « suivi du bélier ».
    document.getElementById('path-legend').hidden = !(Vehicle.debug && CONFIG.debugLayers.leader && season.path);
    this.staminaText.textContent = this.vehicle.exhausted ? 'Repos · relâchez Maj' :
      this.vehicle.sprinting ? 'Sprint' : `Endurance ${Math.round(this.vehicle.endurance * 100)} %`;
    // Mesure rafraîchie deux fois par seconde, sans multiplier les écritures DOM.
    if (frameCount % 30 === 0) this.fps.textContent = `${Math.round(frameRate())} images/s`;
  }
}
