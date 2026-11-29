// Le mouton choisit et combine les méthodes de Vehicle, sans réécrire le flocking.
// Étape 2 : il suit le bélier (leader following de Reynolds) et rejoint une place dans l’enclos.
// Étape 3 : il évite les obstacles (avoidCorrige du dossier 6) et broute les fleurs quand il est calme.
// Étape 4 : il a une personnalité (paramètres), panique à l’aboiement et reçoit la peur de ses voisins.
// Étape 6 : il fuit aussi les abeilles, nage lentement dans le courant, et passe le pont en file indienne.
class Sheep extends Vehicle {
  constructor(x, y, dog, flock, leader = null) {
    super(x, y);
    this.dog = dog;
    this.flock = flock; // Référence au tableau de tout le troupeau, conservée quand l’effectif change.
    this.leader = leader; // Le bélier suivi ; null pour le bélier lui-même et les agneaux.
    this.r_pourDessin = CONFIG.sheep.radius;
    // Rayon d’évitement propre à l’espèce (paramètre) ; zone = r / 2 comme dans le dossier 6.
    this.r = CONFIG.sheep.avoidRadius;
    this.largeurZoneEvitementDevantVaisseau = this.r / 2;
    this.maxSpeed = CONFIG.sheep.maxSpeed;
    this.maxForce = CONFIG.sheep.maxForce;
    this.perceptionRadius = CONFIG.sheep.perceptionRadius;
    this.vel = p5.Vector.random2D().mult(CONFIG.sheep.initialSpeed);
    this.heading = this.vel.heading();
    this.fear = 0;
    // Case visée dans la formation du leader : getFormationSlot(0, 1.5) est la place unique
    // juste derrière le bélier (rang 0, colonne centrale des 4 colonnes du professeur).
    this.row = 0;
    this.col = 1.5;
    // Forces calculées une fois par image par la règle du soldat, lues par le gestionnaire.
    this.followLeaderForce = createVector(0, 0);
    this.evadeFrontForce = createVector(0, 0);
    this.penned = false; // Vrai une fois l’animal entré dans l’enclos.
    this.place = null; // Place attribuée dans l’enclos (p5.Vector).
    this.canGraze = true; // Le bélier et les agneaux ne broutent pas.
    this.flower = null; // Fleur choisie pour brouter.
    this.grazeTime = 0; // Secondes passées à brouter la fleur.
    this.seekTime = 0; // Secondes passées à rejoindre la fleur.
    this.setPersonality('normal'); // Le sketch attribue ensuite les personnalités des adultes.
    this.fearPrev = 0; // Peur de l’image précédente, lue par les voisins (propagation en deux passes).
    this.threat = dog; // Ce qu’il fuit (chien, abeille ou loup) ; la peur reçue garde sa menace.
    this.threatPrev = dog;
    this.crossesInFile = true; // Passe le pont en file indienne (le bélier, lui, suit le sentier).
    this.onBridge = false;
    this.panicTime = 0; // Secondes de panique restantes après un aboiement.
    const w = CONFIG.flockWeights;
    this.behaviors.add('separation', () => this.separation(this.flock), w.separation);
    this.behaviors.add('align', () => this.align(this.flock), w.align);
    this.behaviors.add('cohesion', () => this.cohesion(this.flock), w.cohesion);
    this.behaviors.add('flee', () => this.fleeDog().mult(this.traits.flee), w.flee);
    this.behaviors.add('boundaries',
      () => this.boundaries(0, 0, width, height, CONFIG.boundariesDistance), w.boundaries);
    this.behaviors.add('followLeader', () => this.followLeaderForce.copy().mult(this.traits.followLeader), w.followLeader);
    this.behaviors.add('evadeFront', () => this.evadeFrontForce, w.evadeFront);
    this.behaviors.add('place', () => this.arrive(this.place, 0), w.place);
    // obstacles : tableau global du sketch (piquets, buissons des coins, obstacles du joueur).
    this.behaviors.add('avoid', () => this.avoidCorrige(obstacles), w.avoid);
    this.behaviors.add('graze', () => this.arrive(this.flower.pos, 0), w.graze);
    // Cercle d’entrée : arrive (dossier 3) vers le fond de l’enclos.
    this.behaviors.add('enter', () => this.arrive(enclosure.backPoint(), 0), w.enter);
    this.entering = false; // Vrai tant que l’animal est dans le cercle d’entrée.
    this.suspended = new Set(); // Comportements éteints par le cercle, rallumés à sa sortie.
    // Pont (été) : arrive sur le point situé d px derrière l’animal qui le précède, dans l’axe du pont.
    // (arrive(précédent, d), essayé d’abord, laissait jusqu’à 5 moutons de front : variante décidée.)
    this.behaviors.add('bridge', () => this.arrive(this.bridgeTarget(), 0), w.bridge);
    // Rivière (été) : courant vers l’aval.
    this.behaviors.add('current', () => createVector(0, CONFIG.summer.current), w.current); // MODIF : courant de la rivière (force constante vers l’aval), absent du code du professeur.
    // Hiver : vent en rafales (season.wind), activé seulement quand la saison en a un.
    this.behaviors.add('wind', () => season.wind.copy(), w.wind); // MODIF : vent de l’hiver (force constante), absent du code du professeur.
    this.behaviors.deactivate('wind');
    this.behaviors.deactivate('bridge');
    this.behaviors.deactivate('current');
    this.behaviors.deactivate('flee');
    this.behaviors.deactivate('graze');
    this.behaviors.deactivate('evadeFront');
    this.behaviors.deactivate('place');
    this.behaviors.deactivate('enter');
    if (!leader) this.behaviors.deactivate('followLeader');
  }

  // Le cercle d’entrée s’applique-t-il ? Toujours pour un mouton ou un agneau (le bélier redéfinit).
  canEnter() { return true; }

  // Cercle d’entrée devant la porte ouverte : l’animal qui y entre rentre seul. Seuls « enter »
  // (arrive vers le fond de l’enclos), separation, avoid et boundaries restent ; fuite et peur sont
  // coupées. Marge de 20 px à la sortie pour éviter un va-et-vient sur le bord. Retourne vrai dedans.
  updateEntry() {
    const inside = season.gateOpen() && this.canEnter() && enclosure.inEntry(this.pos, this.entering ? 20 : 0);
    if (!inside) {
      if (this.entering) {
        this.behaviors.deactivate('enter'); // MODIF : activation des poids, l’animal sort du cercle d’entrée.
        for (const name of this.suspended) this.behaviors.activate(name); // MODIF : activation des poids, comportements d’avant le cercle rallumés.
        this.suspended.clear();
        this.entering = false;
      }
      return false;
    }
    if (!this.entering) { this.releaseFlower(); this.entering = true; }
    this.fear = 0;
    this.panicTime = 0;
    const kept = ['enter', 'separation', 'avoid', 'boundaries'];
    for (const behavior of this.behaviors.entries.values()) {
      if (!behavior.active || kept.includes(behavior.name)) continue;
      this.suspended.add(behavior.name);
      this.behaviors.deactivate(behavior.name); // MODIF : activation des poids, fuite, peur et troupeau coupés dans le cercle d’entrée.
    }
    this.behaviors.activate('enter'); // MODIF : activation des poids, arrive vers le fond de l’enclos.
    return true;
  }

  // Paramètres de l’espèce ; le bélier et l’agneau renvoient les leurs.
  settings() { return CONFIG.sheep; }

  // Personnalité : nom et multiplicateurs de paramètres lus dans CONFIG.personalities.
  setPersonality(name) {
    this.personality = name;
    this.traits = CONFIG.personalities[name];
  }

  // Aboiement reçu : panique pendant panicSeconds × personnalité.
  startPanic() {
    if (this.penned) return;
    this.panicTime = CONFIG.bark.panicSeconds * this.traits.panic;
    this.threat = this.dog;
  }

  // Plus grande peur transmise par un voisin, d’après les peurs de l’image précédente, avec la menace
  // que ce voisin fuyait (chien ou abeille) : on fuit la même chose que lui.
  receivedFear() {
    let received = 0;
    let threat = null;
    for (const other of this.flock) {
      if (other === this || other.penned || other.fearPrev <= 0) continue;
      if (this.pos.dist(other.pos) >= this.perceptionRadius) continue;
      const transmitted = other.fearPrev * CONFIG.fearPropagation * other.traits.fearTransmit; // MODIF : propagation de la peur entre voisins, absente du code du professeur.
      if (transmitted > received) { received = transmitted; threat = other.threatPrev; }
    }
    return { fear: received, threat };
  }

  // Cible sur le pont : le point situé d px derrière le « mouton précédent », dans l’axe du pont. Le
  // précédent est l’animal juste devant soi quand on range ceux du tablier par x décroissant (ex æquo
  // départagés par leur rang dans le troupeau) ; le premier vise la sortie du pont. Chaque animal a
  // un prédécesseur unique et une place unique dans l’axe : la file indienne.
  bridgeTarget() {
    const onBridge = this.flock.filter(a => !a.penned && season.terrainAt(a.pos) === 'bridge');
    onBridge.sort((a, b) => (b.pos.x - a.pos.x) || (this.flock.indexOf(a) - this.flock.indexOf(b)));
    const i = onBridge.indexOf(this);
    if (i <= 0) return season.bridgeExit;
    return createVector(onBridge[i - 1].pos.x - CONFIG.summer.bridgeSpacing, CONFIG.summer.bridge.y);
  }

  // Commutation du pont : en montant, le flocking s’éteint et « bridge » s’allume ; en descendant,
  // le comportement de troupeau revient. Évitement, fuite et contrainte des garde-corps restent.
  updateBridge(onBridge) {
    if (onBridge === this.onBridge) return;
    this.onBridge = onBridge;
    const flock = ['separation', 'align', 'cohesion', 'followLeader', 'evadeFront', 'graze', 'followMother'];
    if (onBridge) {
      this.releaseFlower();
      for (const name of flock) if (this.behaviors.getBehavior(name)) this.behaviors.deactivate(name);
      this.behaviors.activate('bridge');
    } else {
      this.behaviors.deactivate('bridge');
      for (const name of ['separation', 'align', 'cohesion', 'followMother']) {
        if (this.behaviors.getBehavior(name)) this.behaviors.activate(name);
      }
    }
  }

  // Sélection d’action de Reynolds, avant tout calcul de force de l’image :
  // menace dans R => activer flee ; calme => brouter une fleur proche ; sinon suivre le bélier.
  prepare(dt = 0) {
    const s = this.settings();
    const panicking = this.panicTime > 0;
    // Vitesse max : espèce × personnalité, × 1,3 pendant la panique seulement.
    this.maxSpeed = s.maxSpeed * this.traits.maxSpeed * (panicking ? CONFIG.bark.panicSpeedMultiplier : 1);
    this.maxForce = s.maxForce;
    this.perceptionRadius = CONFIG.sheep.perceptionRadius;
    if (this.penned) { this.fear = 0; this.panicTime = 0; return; } // Dans l’enclos, seul « place » reste actif.
    if (panicking) this.panicTime = Math.max(0, this.panicTime - dt);
    if (this.updateEntry()) return; // Dans le cercle d’entrée : il rentre seul.
    const dx = this.pos.x - this.dog.pos.x;
    const dy = this.pos.y - this.dog.pos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    // Peur = la plus grande de : proximité du chien (rayon × personnalité), proximité d’une abeille,
    // peur reçue des voisins, panique d’aboiement (peur maximale). On retient la menace correspondante.
    let fear = Math.max(0, 1 - distance / (CONFIG.sheep.fearRadius * this.traits.fearRadius));
    let threat = this.dog;
    for (const t of season.threats()) {
      const tFear = Math.max(0, 1 - this.pos.dist(t.pos) / (t.fearRadius * this.traits.fearRadius));
      if (tFear > fear) { fear = tFear; threat = t; }
    }
    const received = this.receivedFear();
    if (received.fear > fear) { fear = received.fear; threat = received.threat; }
    if (panicking) { fear = 1; threat = this.dog; }
    this.fear = Math.min(1, fear);
    this.threat = threat;
    this.behaviors[this.fear > 0 ? 'activate' : 'deactivate']('flee');
    // Terrain de la saison : dans l’eau, vitesse max × 0,5 et courant ; sur la glace, force max × 0,4 ;
    // dans une congère, vitesse max × 0,6 ; sur le pont, file indienne. Vent en hiver.
    const terrain = season.terrainAt(this.pos);
    const factors = season.terrainFactors(terrain);
    this.maxSpeed *= factors.speed;
    this.maxForce *= factors.force;
    this.behaviors[terrain === 'water' ? 'activate' : 'deactivate']('current');
    this.behaviors[season.wind ? 'activate' : 'deactivate']('wind');
    if (this.crossesInFile) {
      this.updateBridge(terrain === 'bridge');
      if (this.onBridge) return; // Sur le pont : ni broutage ni suivi du bélier.
    }
    this.updateGrazing(dt);
    // Séparation adoucie vers la fleur et pendant le broutage, normale sinon (BehaviorManager).
    if (this.behaviors.getBehavior('separation')) {
      this.behaviors.changeWeight('separation', this.flower ? CONFIG.flower.grazeSeparationWeight : CONFIG.flockWeights.separation);
    }
    if (this.flower) {
      // Commutation : il quitte le suivi du bélier pour brouter.
      this.behaviors.activate('graze');
      if (this.behaviors.getBehavior('followLeader')) this.behaviors.deactivate('followLeader').deactivate('evadeFront');
      return;
    }
    this.behaviors.deactivate('graze');
    if (!this.leader) return;
    // Hiver : un mouton qui ne voit pas le bélier dans la nuit ne le suit pas (il reste avec ses voisins).
    if (!season.followsLeader(this)) {
      this.behaviors.deactivate('followLeader').deactivate('evadeFront');
      return;
    }
    if (this.leader.penned && !CONFIG.sheep.followPennedLeader) {
      // Solution de secours : le bélier est rentré, on ne vise plus sa place ; le chien ramène le reste.
      this.behaviors.deactivate('followLeader').deactivate('evadeFront');
      return;
    }
    this.leaderFollowing(this.leader);
  }

  // Broutage : choisir la fleur libre la plus proche dans le rayon, la rejoindre (arrive),
  // la brouter grazeSeconds une fois assez près, puis elle repousse ailleurs.
  updateGrazing(dt) {
    const f = CONFIG.flower;
    if (!this.canGraze || this.fear > 0) { this.releaseFlower(); return; }
    if (!this.flower) {
      let best = null;
      let bestDistance = f.radius * this.traits.grazeRadius;
      for (const flower of flowers) {
        if (flower.claimedBy) continue;
        const d = this.pos.dist(flower.pos);
        if (d < bestDistance) { bestDistance = d; best = flower; }
      }
      if (!best) return;
      this.flower = best;
      best.claimedBy = this;
      this.grazeTime = 0;
      this.seekTime = 0;
      grazeStats.chosen++;
    }
    if (this.pos.dist(this.flower.pos) < f.eatDistance) {
      this.grazeTime += dt;
      this.flower.progress = Math.min(1, this.grazeTime / f.grazeSeconds);
      if (this.grazeTime >= f.grazeSeconds) {
        grazeStats.eaten++;
        grazeStats.secondsToEat += this.seekTime + this.grazeTime;
        onFlowerEaten(this.flower.pos.copy()); // Gerbe de pétales (saison).
        this.flower.regrow(freeFlowerSpot());
        this.flower = null;
      }
    } else {
      this.seekTime += dt;
      if (this.seekTime > f.giveUpSeconds) { grazeStats.gaveUp++; this.releaseFlower(); } // Fleur inaccessible : abandon.
    }
  }

  // Rend la fleur choisie (peur, entrée dans l’enclos, abandon).
  releaseFlower() {
    if (!this.flower) return;
    this.flower.claimedBy = null;
    this.flower.progress = 0;
    this.flower = null;
  }

  // flee du dossier 1 (chien, abeille) ou evade du dossier 2 (loup, point prédit), multiplié par la
  // peur = 1 − distance / R.
  // Le poids global de fuite est appliqué ensuite par BehaviorManager.
  fleeDog() {
    return (this.threat.isPredator ? this.evade(this.threat) : this.flee(this.threat.pos)).mult(this.fear); // MODIF : force proportionnelle à la proximité de la menace (flee du chien ou d’une abeille, evade d’un loup), demandée par le propriétaire ; absente du code du professeur.
  }

  // copié de prof-buffa/3-Arrival/cockroachSoldier.js (applyBehaviors)
  // Reynolds, leader following : fuir le cercle devant le leader si on y est, sinon arrive
  // sur la place derrière lui. Les branches serpent et arrêt du leader ne servent pas ici
  // (pas de serpent, le bélier ne s’arrête jamais) mais restent identiques au cours.
  leaderFollowing(leader, snakeHead = null) { // MODIF : nom distinct ; choisit le comportement actif au lieu d’appliquer la force.
    if (!leader) {
      return;
    }

    // Priorité 1 : fuir la tête du serpent si elle s'approche dans le rayon de détection (sans changer maxSpeed)
    if (snakeHead) {
      const sdx = snakeHead.pos.x - this.pos.x;
      const sdy = snakeHead.pos.y - this.pos.y;
      if (sdx * sdx + sdy * sdy <= this.snakeDetectionRadius * this.snakeDetectionRadius) {
        const fleeSnakeForce = this.flee(snakeHead.pos);
        this.applyForce(fleeSnakeForce);
        return;
      }
    }

    // Si le leader s'arrête, toute la formation s'arrête
    if (leader.isHalted) {
      this.vel.set(0, 0);
      this.acc.set(0, 0);
      return;
    }

    // Règle Leader Following : fuir la zone devant le leader si on s'y trouve
    const frontCenter = leader.getFrontExclusionCenter();
    const dx = this.pos.x - frontCenter.x;
    const dy = this.pos.y - frontCenter.y;
    const frontRadiusSq = leader.frontZoneRadius * leader.frontZoneRadius;

    if (dx * dx + dy * dy < frontRadiusSq) {
      const fleeForce = this.flee(frontCenter);
      fleeForce.mult(1.6);
      this.evadeFrontForce = fleeForce; // MODIF : force mémorisée puis retournée au BehaviorManager, au lieu de applyForce.
      this.behaviors.activate('evadeFront').deactivate('followLeader'); // MODIF : commutation de comportements au lieu d’appliquer la force.
      return;
    }

    // Sinon, rejoindre sa case dans la formation 4x4 derrière le leader
    const slotPos = leader.getFormationSlot(this.row, this.col);
    if (
      Math.abs(slotPos.x - this.pos.x) < 1.5 &&
      Math.abs(slotPos.y - this.pos.y) < 1.5 &&
      leader.isHalted &&
      this.vel.magSq() < 0.04
    ) {
      this.vel.set(0, 0);
      this.acc.set(0, 0);
      return;
    }

    const arriveForce = this.arrive(slotPos, 0);
    this.followLeaderForce = arriveForce; // MODIF : force mémorisée puis retournée au BehaviorManager, au lieu de applyForce.
    this.behaviors.activate('followLeader').deactivate('evadeFront'); // MODIF : commutation de comportements au lieu d’appliquer la force.
  }

  // Commutation à l’entrée de l’enclos : tous les comportements s’éteignent sauf « place »,
  // un arrive (dossier 3) vers la place attribuée. L’animal ne ressort plus.
  enterEnclosure(place) {
    this.releaseFlower();
    this.onBridge = false;
    this.penned = true;
    this.place = place;
    this.fear = 0;
    this.entering = false;
    this.suspended.clear();
    for (const behavior of this.behaviors.entries.values()) {
      if (behavior.name === 'place') this.behaviors.activate('place');
      else if (behavior.active) this.behaviors.deactivate(behavior.name);
    }
  }

  // Vision IA : le troupeau est l’état par défaut, sans étiquette. On écrit « fuite » (chien),
  // « écart » (cercle devant le bélier) ou « broute » seulement quand cette force pondérée domine.
  debugLabels() {
    let dominant = null;
    let best = 0;
    for (const [name, force] of this.behaviors.lastForces) {
      if (force.magSq() > best) { best = force.magSq(); dominant = name; }
    }
    if (this.panicTime > 0 && CONFIG.debugLayers.fear) return ['panique']; // Calque « peur et panique ».
    if (!CONFIG.debugLayers.forces) return []; // Comportement dominant : calque « forces ».
    const label = { flee: 'fuite', evadeFront: 'écart', graze: 'broute' }[dominant];
    return label ? [label] : [];
  }

  // Formes simples vues du dessus ; le cap provient de la simulation uniquement. Le courageux
  // a la laine sombre (le « mouton noir » têtu). En vision IA : halo rouge selon la peur et
  // marque de couleur de la personnalité.
  show() {
    if (Vehicle.debug && CONFIG.debugLayers.fear && !this.penned) {
      push();
      noStroke();
      if (this.fear > 0) {
        fill(216, 73, 64, 120 * this.fear);
        circle(this.pos.x, this.pos.y, this.r_pourDessin * 4);
      }
      pop();
    }
    const wool = this.personality === 'courageux' ? '#55574f' : '#fbf8e9';
    const r = this.r_pourDessin;
    Light.shadow(this.pos.x, this.pos.y, this.heading, r * 2.9, r * 2);
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.heading);
    noStroke();
    fill('#43483a');
    ellipse(-r * 0.3, -r * 0.65, 5, 7);
    ellipse(-r * 0.3, r * 0.65, 5, 7);
    fill(wool);
    ellipse(-r * 0.1, 0, r * 2.5, r * 1.9);
    circle(-r * 0.7, -r * 0.45, r);
    circle(-r * 0.7, r * 0.45, r);
    circle(r * 0.25, -r * 0.45, r);
    circle(r * 0.25, r * 0.45, r);
    fill('#454c3e');
    ellipse(r, 0, r * 1.1, r * 0.85);
    ellipse(r * 0.7, -r * 0.48, 4, 7);
    ellipse(r * 0.7, r * 0.48, 4, 7);
    fill('#fffaf1');
    circle(r * 1.2, -r * 0.18, 2);
    circle(r * 1.2, r * 0.18, 2);
    if (Vehicle.debug && CONFIG.debugLayers.personalities && this.traits.mark) {
      // Marque de personnalité : un losange cerné de blanc sur le dos (jamais un point, pour ne pas
      // la confondre avec les points rouges des repères d’avoidCorrige).
      fill(this.traits.mark);
      stroke(255);
      strokeWeight(1.5);
      const m = r * 0.55;
      quad(-r * 0.2 - m, 0, -r * 0.2, -m, -r * 0.2 + m, 0, -r * 0.2, m);
    }
    pop();
  }
}
