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
    document.getElementById('start-round').addEventListener('click', () => startRound());
    document.getElementById('replay').addEventListener('click', () => restart());
    document.getElementById('next-season').addEventListener('click', () => {
      const next = season.nextSeason();
      if (next) setSeason(next);
    });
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

  // Carte de départ : nom et objectif de la saison ; elle masque l’écran de victoire.
  showIntro(currentSeason) {
    document.getElementById('season-name').textContent = currentSeason.name.toLowerCase();
    this.intro.querySelector('#intro-title').textContent = currentSeason.name;
    this.intro.querySelector('#intro-objective').textContent = `${currentSeason.objective}.`;
    this.intro.hidden = false;
    this.banner.hidden = true;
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
    const penned = enclosure.pennedCount();
    const losses = season.losses !== undefined ? ` · Pertes : ${season.losses}` : '';
    this.count.textContent = `Objectif : ${penned} / ${herd.length} dans l’enclos · ${herd.filter(a => a.fear > 0).length} alertés${losses}`;
    const phase = season.phaseLabel();
    this.chrono.textContent = `${phase ? phase + ' · ' : ''}Temps ${HerdRound.format(round.elapsed)} · Record ${HerdRound.format(round.best)}`;
    // Écran de victoire du niveau : temps, record de la saison, animaux rentrés et étoiles.
    this.banner.hidden = !round.won && !round.lost;
    if (round.lost) {
      // Défaite (automne) : trop de pertes.
      this.intro.hidden = true;
      this.banner.querySelector('#victory-title').textContent = `${season.name} perdu : trop de moutons emportés`;
      this.banner.querySelector('#victory-stars').textContent = '';
      this.banner.querySelector('#victory-time').textContent = HerdRound.format(round.elapsed);
      this.banner.querySelector('#victory-best').textContent = `Pertes : ${season.losses}`;
      this.banner.querySelector('#victory-animals').textContent = `${herd.length} survivants`;
      this.banner.querySelector('#next-season').disabled = true;
      this.banner.querySelector('#victory-hint').textContent = 'Rejouez pour mieux protéger le troupeau.';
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
      // « Saison suivante » : actif s’il y a une suite (printemps → été), sinon un message.
      const hasNext = Boolean(season.settings.next);
      this.banner.querySelector('#next-season').disabled = !hasNext;
      this.banner.querySelector('#victory-hint').textContent = hasNext ? '' : season.nextSeasonHint();
    }
    this.stamina.value = this.vehicle.endurance;
    // Aboiement : barre pleine quand il est prêt, qui se remplit pendant la recharge.
    const cooldown = this.vehicle.barkCooldown;
    this.barkBar.value = 1 - cooldown / CONFIG.bark.cooldownSeconds;
    this.barkText.textContent = cooldown > 0 ? `Aboiement dans ${cooldown.toFixed(1)} s` : 'Aboiement prêt';
    // Légende des personnalités : seulement en vision IA (D / TAB).
    this.personalityLegend.hidden = !(Vehicle.debug && CONFIG.debugLayers.personalities);
    // Légende du sentier (été) : vision IA, calque « suivi du bélier ».
    document.getElementById('path-legend').hidden = !(Vehicle.debug && CONFIG.debugLayers.leader && season.path);
    this.staminaText.textContent = this.vehicle.exhausted ? 'Repos · relâchez Maj' :
      this.vehicle.sprinting ? 'Sprint' : `Endurance ${Math.round(this.vehicle.endurance * 100)} %`;
    // Mesure rafraîchie deux fois par seconde, sans multiplier les écritures DOM.
    if (frameCount % 30 === 0) this.fps.textContent = `${Math.round(frameRate())} images/s`;
  }
}
