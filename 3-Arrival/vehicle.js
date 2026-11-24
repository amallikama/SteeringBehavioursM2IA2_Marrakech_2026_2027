class Vehicle {
  static debug = false;

  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = createVector(0, 0);
    this.acc = createVector(0, 0);
    this.maxSpeed = 4;
    this.maxForce = 0.2;
    this.r = 16;
    this.rayonZoneDeFreinage = 100;

    // pour comportement wander
    // pour comportement wander
    this.distanceCercle = 150;
    this.wanderRadius = 50;
    this.wanderTheta = -Math.PI / 2;
    this.displaceRange = 0.3;

    // Ajouts du chantier Arrival.
    // Couleur de remplissage du triangle (le leader de la formation est coloré).
    this.couleur = 255;
    // Dernier cap valide : à l'arrêt, le véhicule garde son orientation
    // au lieu de pointer vers la droite.
    this.dernierCap = 0;
    // Écart |distance − d| à la dernière cible d'arrive (pulsation de la tâche 6).
    this.distanceCible = Infinity;

    // Tâche 6 : traînée dans un tampon circulaire (alloué au premier enregistrement)
    // et pulsation d'arrivée.
    this.traineeX = null;
    this.traineeY = null;
    this.traineeV = null; // Vitesse relative v / maxSpeed, entre 0 et 1, de chaque point.
    this.traineeTete = 0;
    this.traineeNb = 0;
    this.estArrive = false;
    this.debutPulsation = -Infinity;
    // Tâches 12 à 15 : les repères de debug dessinés pendant le calcul (wander,
    // pursue, boundaries) peuvent être coupés par véhicule, pour 150 poissons.
    this.dessinerReperes = true;
  }

  // ---------------------------------------------------------------------------
  // Animations (tâche 6). Elles ne modifient que le dessin, jamais pos ou vel.
  // ---------------------------------------------------------------------------

  // Ajoute la position courante en tête du tampon circulaire : pas d'allocation
  // par image, et la longueur est bornée par CONFIG.longueurMaxTrainee.
  enregistrerTrainee() {
    const N = CONFIG.longueurMaxTrainee;
    if (this.traineeX === null) {
      this.traineeX = new Float32Array(N);
      this.traineeY = new Float32Array(N);
      this.traineeV = new Float32Array(N);
    }
    this.traineeTete = (this.traineeTete + 1) % N;
    this.traineeX[this.traineeTete] = this.pos.x;
    this.traineeY[this.traineeTete] = this.pos.y;
    this.traineeV[this.traineeTete] = this.maxSpeed > 0 ? min(this.vel.mag() / this.maxSpeed, 1) : 0;
    this.traineeNb = min(this.traineeNb + 1, N);
  }

  // Couleur d'un segment : bleu quand le véhicule était lent, orange quand il
  // était rapide ; plus transparent quand le point est ancien. Les chaînes
  // "rgba(…)" sont pré-calculées (16 niveaux de vitesse × 8 d'opacité) pour
  // éviter de créer des couleurs à chaque segment.
  static couleurTrainee(vitesse, opacite) {
    if (!Vehicle.paletteTrainee) {
      Vehicle.paletteTrainee = [];
      const [lent, rapide] = [CONFIG.couleurLent, CONFIG.couleurRapide];
      for (let i = 0; i < 16; i++) {
        const t = i / 15;
        const rgb = lent.map((c, k) => Math.round(c + (rapide[k] - c) * t));
        const ligne = [];
        for (let j = 0; j < 8; j++) ligne.push(`rgba(${rgb[0]},${rgb[1]},${rgb[2]},${((j + 1) / 8).toFixed(3)})`);
        Vehicle.paletteTrainee.push(ligne);
      }
    }
    return Vehicle.paletteTrainee[Math.round(vitesse * 15)][Math.min(7, Math.floor(opacite * 8))];
  }

  // Dessine les CONFIG.longueurTrainee derniers points, du plus récent au plus
  // ancien, directement avec le contexte 2D du canvas (plus rapide que line()).
  showTrail() {
    const N = CONFIG.longueurMaxTrainee;
    const n = min(this.traineeNb, CONFIG.longueurTrainee);
    if (n < 2) return;
    const ctx = drawingContext;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineWidth = CONFIG.epaisseurTrainee;
    for (let k = 0; k < n - 1; k++) {
      const i = (this.traineeTete - k + N) % N;
      const j = (i - 1 + N) % N;
      const dx = this.traineeX[i] - this.traineeX[j];
      const dy = this.traineeY[i] - this.traineeY[j];
      const d2 = dx * dx + dy * dy;
      // Immobile : pas de point. Saut de plus de 100 px : passage d'un bord à
      // l'autre par edges(), on ne trace pas de trait à travers l'écran.
      if (d2 < 0.01 || d2 > 10000) continue;
      ctx.strokeStyle = Vehicle.couleurTrainee(this.traineeV[i], 1 - k / (n - 1));
      ctx.beginPath();
      ctx.moveTo(this.traineeX[i], this.traineeY[i]);
      ctx.lineTo(this.traineeX[j], this.traineeY[j]);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Détecte l'arrivée : proche de la cible d'arrive ET presque arrêté. La
  // pulsation démarre au passage « pas arrivé » → « arrivé ». Hystérésis : il
  // faut s'éloigner de 3 × le seuil pour pouvoir pulser à nouveau.
  majPulsation() {
    const seuil = CONFIG.seuilPulsationDistance;
    const arrive = this.distanceCible < seuil && this.vel.mag() < CONFIG.seuilPulsationVitesse;
    if (arrive && !this.estArrive) {
      this.estArrive = true;
      this.debutPulsation = millis();
    } else if (this.distanceCible > 3 * seuil) {
      this.estArrive = false;
    }
  }

  // Progression de la pulsation entre 0 et 1, ou −1 hors pulsation.
  progressionPulsation() {
    if (!CONFIG.pulsation) return -1;
    const t = (millis() - this.debutPulsation) / CONFIG.dureePulsation;
    return t >= 0 && t < 1 ? t : -1;
  }

  // Facteur d'échelle du dessin : 1 → 1 + amplitude → 1 (demi-sinus).
  echellePulsation() {
    const t = this.progressionPulsation();
    return t < 0 ? 1 : 1 + CONFIG.amplitudePulsation * sin(PI * t);
  }

  // Onde qui s'élargit et s'efface autour du véhicule qui vient d'arriver.
  showPulse() {
    const t = this.progressionPulsation();
    if (t < 0) return;
    push();
    noFill();
    stroke(255, 255, 255, 200 * (1 - t));
    strokeWeight(2);
    circle(this.pos.x, this.pos.y, this.r * 2 * (1 + 2 * t));
    pop();
  }

  // Recopie les réglages communs de CONFIG (curseurs du panneau).
  // facteurVitesse multiplie vitesse et force max, par exemple pour les anneaux
  // du serpent qui doivent aller plus vite que la tête pour garder l'écart d.
  appliquerConfig(facteurVitesse = 1) {
    this.maxSpeed = CONFIG.maxSpeed * facteurVitesse;
    this.maxForce = CONFIG.maxForce * facteurVitesse;
    this.rayonZoneDeFreinage = CONFIG.rayonZoneDeFreinage;
  }

  // Permet de rester dans les limites d'une zone rectangulaire.
  // Lorsque le véhicule s'approche d'un bord vertical ou horizontal
  // on calcule la vitesse désirée dans la direction "réfléchie" par
  // rapport au bord (comme au billard).
  // Par exemple, si le véhicule s'approche du bord gauche à moins de 
  // 25 pixels (valeur par défaut de la variable d),
  // on calcule la vitesse désirée en gardant le x du vecteur vitesse
  // et en mettant son y positif. x vaut maxSpeed et y vaut avant une valeur
  // négative (puisque le véhicule va vers la gauche), on lui donne un y positif
  // ça c'est pour la direction à prendre (vitesse désirée). Une fois la direction
  // calculée on lui donne une norme égale à maxSpeed, puis on calcule la force
  // normalement : force = vitesseDesiree - vitesseActuelle
  // paramètres = un rectangle (bx, by, bw, bh) et une distance d
  boundaries(bx, by, bw, bh, d) {
    let vitesseDesiree = null;

    const xBordGauche = bx + d;
    const xBordDroite = bx + bw - d;
    const yBordHaut = by + d;
    const yBordBas = by + bh - d;

    // si le véhicule est trop à gauche ou trop à droite
    if (this.pos.x < xBordGauche) {
      // 
      vitesseDesiree = createVector(this.maxSpeed, this.vel.y);
    } else if (this.pos.x > xBordDroite) {
      vitesseDesiree = createVector(-this.maxSpeed, this.vel.y);
    }

    // Correction (tâche 15) : dans un coin, on garde la composante x déjà
    // corrigée au lieu de l'écraser par vel.x.
    if (this.pos.y < yBordHaut) {
      vitesseDesiree = createVector(vitesseDesiree ? vitesseDesiree.x : this.vel.x, this.maxSpeed);
    } else if (this.pos.y > yBordBas) {
      vitesseDesiree = createVector(vitesseDesiree ? vitesseDesiree.x : this.vel.x, -this.maxSpeed);
    }

    if (vitesseDesiree !== null) {
      vitesseDesiree.setMag(this.maxSpeed);
      const force = p5.Vector.sub(vitesseDesiree, this.vel);
      force.limit(this.maxForce);
      // Correction (tâche 15) : le cours renvoyait vitesseDesiree au lieu de la force.
      return force;
    }

    if (Vehicle.debug && this.dessinerReperes) {
      // dessin du cadre de la zone
      push();

      noFill();
      stroke("white");
      strokeWeight(2);
      rect(bx, by, bw, bh);

      // et du rectangle intérieur avec une bordure rouge de d pixels
      stroke("red");
      rect(bx + d, by + d, bw - 2 * d, bh - 2 * d);

      pop();
    }

    // si on est pas près du bord (vitesse désirée nulle), on renvoie un vecteur nul
    return createVector(0, 0);
  }

  
  wander() {
    // point devant le véhicule, centre du cercle
    let pointDevant = this.vel.copy();
    pointDevant.setMag(this.distanceCercle);
    pointDevant.add(this.pos);

    push();
    if (Vehicle.debug && this.dessinerReperes) {
      // on dessine le cercle en rouge
      // on le dessine sous la forme d'une petit cercle rouge
      fill("red");
      noStroke();
      circle(pointDevant.x, pointDevant.y, 8);

      // on dessine le cercle autour
      // Cercle autour du point
      noFill();
      stroke(255);
      circle(pointDevant.x, pointDevant.y, this.wanderRadius * 2);

      // on dessine une ligne qui relie le vaisseau à ce point
      // c'est la ligne blanche en face du vaisseau
      strokeWeight(2);
      // ligne en pointillés
      stroke(255, 255, 255, 80);
      drawingContext.setLineDash([5, 15]);
      stroke(255, 255, 255, 80);
      line(this.pos.x, this.pos.y, pointDevant.x, pointDevant.y);

    }

    // On va s'occuper de calculer le point vert SUR LE CERCLE
    // il fait un angle wanderTheta avec le centre du cercle
    // l'angle final par rapport à l'axe des X c'est l'angle du vaisseau
    // + cet angle
    let theta = this.wanderTheta + this.vel.heading();
    let pointSurLeCercle = createVector(0, 0);
    pointSurLeCercle.x = this.wanderRadius * cos(theta);
    pointSurLeCercle.y = this.wanderRadius * sin(theta);

    // on rajoute ces distances au point rouge au centre du cercle
    pointSurLeCercle.add(pointDevant);

    if (Vehicle.debug && this.dessinerReperes) {
      // on le dessine sous la forme d'un cercle vert
      fill("green");
      noStroke();
      circle(pointSurLeCercle.x, pointSurLeCercle.y, 16);

      // on dessine le vecteur qui va du centre du vaisseau
      // à ce point vert sur le cercle
      stroke("yellow");
      strokeWeight(1);
      // pas en pointillés mais une ligne pleine
      drawingContext.setLineDash([]);
      line(this.pos.x, this.pos.y, pointSurLeCercle.x, pointSurLeCercle.y);
    }

    // entre chaque image on va déplacer aléatoirement
    // le point vert en changeant un peu son angle...
    this.wanderTheta += random(-this.displaceRange, this.displaceRange);

    // D'après l'article, la force est égale au vecteur qui va du
    // centre du vaisseau, à ce point vert. On va aussi la limiter
    // à this.maxForce
    // REMPLACER LA LIGNE SUIVANTE !
    let force = p5.Vector.sub(pointSurLeCercle, this.pos);
    // On met la force à maxForce
    force.setMag(this.maxForce);

    pop();

    // et on la renvoie au cas où....
    return force;
  }

  // Évasion (tâche 13) : fuite de la position FUTURE du poursuivant,
  //   q = posPoursuivant + velPoursuivant × horizon,   force = flee(q)
  // Écart signalé : la version du cours inversait la force de pursue
  // (−(désirée − vel)) ; comme pour flee, on inverse la vitesse désirée.
  evade(vehicle, horizon = 10) {
    const futur = p5.Vector.add(vehicle.pos, p5.Vector.mult(vehicle.vel, horizon));
    return this.flee(futur);
  }

  // Poursuite : seek vers la position prédite de la cible,
  //   q = posCible + velCible × horizon   (10 images dans le cours).
  // Correction : le point prédit n'est dessiné qu'en debug, dans push/pop
  // (le cours le dessinait à chaque appel et modifiait le fill courant).
  pursue(vehicle, horizon = 10) {
    let target = vehicle.pos.copy();
    let prediction = vehicle.vel.copy();
    prediction.mult(horizon);
    target.add(prediction);
    if (Vehicle.debug && this.dessinerReperes) {
      push();
      fill(0, 255, 0);
      noStroke();
      circle(target.x, target.y, 16);
      stroke(0, 255, 0, 150);
      line(this.pos.x, this.pos.y, target.x, target.y);
      pop();
    }
    return this.seek(target);
  }

  arrive(target, d=0) {
    // 2nd argument true enables the arrival behavior
    // 3rd argument d is the distance behind the target
    // for "snake" behavior
    return this.seek(target, true, d);
  }

<<<<<<< HEAD
  // Fuite de Reynolds : c'est la VITESSE DÉSIRÉE qu'on inverse, pas la force.
  //   vitesseDésirée = maxSpeed × unitaire(pos − cible)   (au lieu de cible − pos)
  //   force = limiter(vitesseDésirée − vel, maxForce)
  // Inverser la force de seek donnerait −(désirée − vel) = vel − désirée : le
  // véhicule viserait alors une vitesse qui dépend de sa vitesse actuelle.
  // rayonFuite (optionnel) : au-delà de cette distance, pas de fuite (force nulle).
  flee(target, rayonFuite = Infinity) {
    let desiredSpeed = p5.Vector.sub(this.pos, target);
    if (desiredSpeed.magSq() > rayonFuite * rayonFuite) {
      return createVector(0, 0);
    }
    desiredSpeed.setMag(this.maxSpeed);

    let force = p5.Vector.sub(desiredSpeed, this.vel);
    force.limit(this.maxForce);
    return force;
  }

  // Containment dans l'aquarium du scénario 7 (tâche 15) : boundaries du cours
  // sur le canvas, sans le sable, avec la marge CONFIG.margeAquarium.
  resterDansAquarium() {
    return this.boundaries(0, 0, width, height - CONFIG.hauteurSable, CONFIG.margeAquarium);
  }

  // Évitement d'obstacles de Reynolds (tâche 15). On projette deux points devant
  // le véhicule, d'autant plus loin qu'il va vite :
  //   ahead  = pos + unitaire(vel) × distanceVue × |vel| / maxSpeed
  //   ahead2 = pos + unitaire(vel) × distanceVue × |vel| / maxSpeed / 2
  // Un obstacle menace si ahead, ahead2 ou pos est dans son disque élargi du
  // rayon du véhicule. Pour la menace la plus proche, la vitesse désirée part
  // du centre de l'obstacle vers le point détecté :
  //   force = limiter(maxSpeed × unitaire(point − centre) − vel, maxForce)
  // Force nulle sans menace. ahead et ahead2 sont gardés pour le debug.
  avoid(obstacles, distanceVue) {
    const v = this.vel.mag();
    if (!this.ahead) {
      this.ahead = createVector();
      this.ahead2 = createVector();
    }
    // pos + vel × (distanceVue / maxSpeed) = pos + unitaire(vel) × distanceVue × |vel| / maxSpeed
    const k = v > 0.0001 ? distanceVue / max(this.maxSpeed, 0.0001) : 0;
    this.ahead.set(this.pos.x + this.vel.x * k, this.pos.y + this.vel.y * k);
    this.ahead2.set(this.pos.x + this.vel.x * k / 2, this.pos.y + this.vel.y * k / 2);
    let menace = null;
    let point = null;
    let dMin = Infinity;
    for (const o of obstacles) {
      const R = o.r + this.r;
      // Point détecté le plus proche du véhicule d'abord : pos, puis ahead2, puis ahead.
      const candidat = [this.pos, this.ahead2, this.ahead].find(p => p.dist(o.pos) <= R);
      if (!candidat) continue;
      const d = this.pos.dist(o.pos);
      if (d < dMin) {
        dMin = d;
        menace = o;
        point = candidat;
      }
    }
    this.obstacleMenacant = menace; // (nom distinct de Fish.menace())
    if (!menace) return createVector(0, 0);
    const desiredSpeed = p5.Vector.sub(point, menace.pos);
    desiredSpeed.setMag(this.maxSpeed);
    const force = p5.Vector.sub(desiredSpeed, this.vel);
    force.limit(this.maxForce);
    return force;
  }

  // Debug de avoid : ligne vers ahead, points ahead et ahead2, en rouge si menace.
  showAvoidDebug() {
    if (!this.ahead) return;
    push();
    stroke(this.obstacleMenacant ? color(255, 80, 80) : color(255, 255, 255, 150));
    line(this.pos.x, this.pos.y, this.ahead.x, this.ahead.y);
    noStroke();
    fill(this.obstacleMenacant ? color(255, 80, 80) : color(255));
    circle(this.ahead.x, this.ahead.y, 6);
    circle(this.ahead2.x, this.ahead2.y, 4);
    pop();
  }

  // Séparation de Reynolds (tâche 11) : chaque voisin à moins de `rayon`
  // repousse le véhicule, d'autant plus qu'il est proche :
  //   somme = Σ (pos − posVoisin) / d²      (unitaire / d)
  //   force = limiter(maxSpeed × unitaire(somme) − vel, maxForce)
  // Force nulle sans voisin. Les distances sont comparées au carré.
  separation(voisins, rayon) {
    let sx = 0;
    let sy = 0;
    let n = 0;
    const r2 = rayon * rayon;
    for (const voisin of voisins) {
      if (voisin === this) continue;
      const dx = this.pos.x - voisin.pos.x;
      const dy = this.pos.y - voisin.pos.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= r2) continue;
      if (d2 < 0.0001) {
        // Superposition exacte : direction au hasard pour pouvoir se séparer.
        sx += random(-1, 1);
        sy += random(-1, 1);
      } else {
        sx += dx / d2;
        sy += dy / d2;
      }
      n++;
    }
    if (n === 0) return createVector(0, 0);
    const desiredSpeed = createVector(sx, sy);
    desiredSpeed.setMag(this.maxSpeed);
    const force = p5.Vector.sub(desiredSpeed, this.vel);
    force.limit(this.maxForce);
    return force;
  }

  // Alignement de Reynolds (tâche 12) : le véhicule cherche à prendre la
  // vitesse moyenne de ses voisins à moins de `rayon` :
  //   force = limiter(maxSpeed × unitaire(moyenne des vel voisines) − vel, maxForce)
  // Force nulle sans voisin (ou si les vitesses voisines s'annulent).
  alignment(voisins, rayon) {
    let vx = 0;
    let vy = 0;
    let n = 0;
    const r2 = rayon * rayon;
    for (const voisin of voisins) {
      if (voisin === this) continue;
      const dx = voisin.pos.x - this.pos.x;
      const dy = voisin.pos.y - this.pos.y;
      if (dx * dx + dy * dy >= r2) continue;
      vx += voisin.vel.x;
      vy += voisin.vel.y;
      n++;
    }
    if (n === 0 || vx * vx + vy * vy < 1e-8) return createVector(0, 0);
    const desiredSpeed = createVector(vx / n, vy / n);
    desiredSpeed.setMag(this.maxSpeed);
    const force = p5.Vector.sub(desiredSpeed, this.vel);
    force.limit(this.maxForce);
    return force;
  }

  // Cohésion de Reynolds (tâche 12) : le véhicule va vers le centre (position
  // moyenne) de ses voisins à moins de `rayon`, avec le seek du cours :
  //   force = seek(moyenne des positions voisines)
  // Force nulle sans voisin.
  cohesion(voisins, rayon) {
    let cx = 0;
    let cy = 0;
    let n = 0;
    const r2 = rayon * rayon;
    for (const voisin of voisins) {
      if (voisin === this) continue;
      const dx = voisin.pos.x - this.pos.x;
      const dy = voisin.pos.y - this.pos.y;
      if (dx * dx + dy * dy >= r2) continue;
      cx += voisin.pos.x;
      cy += voisin.pos.y;
      n++;
    }
    if (n === 0) return createVector(0, 0);
    return this.seek(createVector(cx / n, cy / n));
=======
  flee(target) {
    return this.seek(target).mult(-1);
>>>>>>> upstream/main
  }

  seek(target, arrival = false, d=0) {
    let valueDesiredSpeed = this.maxSpeed;

    if (arrival) {
      // Garde (écart signalé) : map(distance, d, rayon, 0, maxSpeed) divise par
      // zéro si d = rayon (position NaN, le véhicule disparaît) et inverse le
      // freinage si d > rayon. On garde donc au moins CONFIG.margeFreinage pixels
      // de zone de freinage au-delà de d. Avec les réglages usuels (d petit
      // devant le rayon), rayon vaut exactement rayonZoneDeFreinage.
      const rayon = max(this.rayonZoneDeFreinage, d + CONFIG.margeFreinage);

      // On définit un rayon de 100 pixels autour de la cible
      // si la distance entre le véhicule courant et la cible
      // est inférieure à ce rayon, on ralentit le véhicule
      // desiredSpeed devient inversement proportionnelle à la distance
      // si la distance est petite, force = grande
      // Vous pourrez utiliser la fonction P5 
      // distance = map(valeur, valeurMin, valeurMax, nouvelleValeurMin, nouvelleValeurMax)
      // qui prend une valeur entre valeurMin et valeurMax et la transforme en une valeur
      // entre nouvelleValeurMin et nouvelleValeurMax

      // 1 - dessiner le cercle de rayon 100 autour de la target
      if (Vehicle.debug) {
        push();
        stroke(255, 255, 255, 140);
        noFill();
        // Bug corrigé : circle() prend un DIAMÈTRE, donc 2 × rayon.
        circle(target.x, target.y, rayon * 2);
        pop();
      }

      // 2 - calcul de la distance entre la cible et le véhicule
      let distance = p5.Vector.dist(this.pos, target);
      // Mémorisé pour la pulsation d'arrivée (tâche 6).
      this.distanceCible = abs(distance - d);

      // 3 - si distance < rayon du cercle, alors on modifie desiredSPeed
      // qui devient inversement proportionnelle à la distance.
      // si d = rayon alors desiredSpeed = maxSpeed
      // si d = 0 alors desiredSpeed = 0
      // Si distance < d, map renvoie une vitesse NÉGATIVE : la vitesse désirée
      // s'éloigne de la cible et le véhicule recule jusqu'à la distance d.
      // C'est ce qui permet au serpent de garder l'écart entre ses anneaux.
      if (distance < rayon) {
        valueDesiredSpeed = map(distance, d, rayon, 0, this.maxSpeed);
      }
    }

    // Ici on calcule la force à appliquer au véhicule
    // pour aller vers la cible (avec ou sans arrivée)
    // un vecteur qui va vers la cible, c'est pour le moment la vitesse désirée
    let desiredSpeed = p5.Vector.sub(target, this.pos);
    desiredSpeed.setMag(valueDesiredSpeed);
   
    // Force = desiredSpeed - currentSpeed
    let force = p5.Vector.sub(desiredSpeed, this.vel);
    force.limit(this.maxForce);
    return force;
  }

  applyForce(force) {
    this.acc.add(force);
  }

  update() {
    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    this.pos.add(this.vel);
    this.acc.set(0, 0);
  }

  show() {
    // Styles placés dans push/pop pour ne pas déborder sur les autres dessins.
    push();
    fill(this.couleur);
    stroke(0);
    strokeWeight(2);
    translate(this.pos.x, this.pos.y);
    // À vitesse quasi nulle, on garde le dernier cap au lieu de revenir à 0 rad.
    if (this.vel.mag() > 0.2) this.dernierCap = this.vel.heading();
    rotate(this.dernierCap);
    scale(this.echellePulsation()); // Pulsation d'arrivée (tâche 6).

    triangle(-this.r, -this.r / 2, -this.r, this.r / 2, this.r, 0);
    pop();
    /*
   push();
   // on dessine le vehicule comme un cercle
   fill("blue");
   stroke("white");
   strokeWeight(2);
   translate(this.pos.x, this.pos.y);
   circle(0, 0, this.r * 2);  
   pop();
   */
  }

  // Debug : vecteur vitesse en rouge (×10 pour être lisible), avec une pointe.
  // La zone de freinage, elle, est dessinée dans seek() comme dans le cours.
  showDebug() {
    if (!Vehicle.debug || this.vel.magSq() < 0.0001) return;
    const k = CONFIG.echelleVecteurVitesse;
    const bx = this.pos.x + this.vel.x * k;
    const by = this.pos.y + this.vel.y * k;
    push();
    stroke(CONFIG.couleurVitesse);
    strokeWeight(2);
    line(this.pos.x, this.pos.y, bx, by);
    translate(bx, by);
    rotate(this.vel.heading());
    noStroke();
    fill(CONFIG.couleurVitesse);
    triangle(0, 0, -7, -3.5, -7, 3.5);
    pop();
  }

  edges() {
    if (this.pos.x > width + this.r) {
      this.pos.x = -this.r;
    } else if (this.pos.x < -this.r) {
      this.pos.x = width + this.r;
    }
    if (this.pos.y > height + this.r) {
      this.pos.y = -this.r;
    } else if (this.pos.y < -this.r) {
      this.pos.y = height + this.r;
    }
  }
}
