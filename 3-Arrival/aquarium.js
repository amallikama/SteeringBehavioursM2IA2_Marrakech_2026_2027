// Aquarium du scénario 7 (tâches 11 à 16). Coordinateur, comme Formation ou
// Snake : il ne bouge pas lui-même, il possède les entités qui bougent (toutes
// des Vehicle : Fish, Shark, Crumb, Bubble) et enchaîne à chaque image
// décisions → déplacements → contacts, puis le dessin.
class Aquarium {
  constructor() {
    this.poissons = [];
    this.requins = [];
    this.miettes = [];
    this.bulles = [];
    this.rochers = []; // Tâche 15 : Obstacle.
    this.algues = []; // Tâche 15 : Seaweed.
    this.manges = 0;
    this.naissances = 0; // Tâche 14.
    this.miettesMangees = 0;
    this.selection = null; // Poisson suivi en debug (tâche 12).
    this.prochaineRenaissance = 0;
    // Tâche 14 : population (rapportée au maximum) et faim moyenne des requins,
    // sur les 30 dernières secondes.
    this.graphique = new SpeedGraph([
      { nom: "poissons / population max", couleur: [255, 190, 70] },
      { nom: "faim des requins", couleur: [240, 80, 70] },
    ], CONFIG.dureeGraphiqueEcosysteme, { titre: "Proies et prédateurs (30 dernières secondes)", etiquetteMax: "100 %" });
    this.prochaineMesure = 0;
    // Tâche 16 : partie en cours si la case « Jouer » est cochée.
    this.joueur = null;
    this.jeu = null;
    if (CONFIG.jouer) this.demarrerPartie();
    this.ocean = null;
    this.creerOcean();
    this.creerDecor();
    this.ajusterPoissons();
    this.requins.push(new Shark(width * 0.15, height * 0.75, "pursue"));
    this.majRequins();
    this.debutComparaison = millis();
  }

  // ---------------------------------------------------------------------------
  // Population
  // ---------------------------------------------------------------------------

  ajusterPoissons() {
    ajusterNombre(this.poissons, CONFIG.nbPoissons, () => new Fish(random(80, width - 80), random(height * 0.3, height * 0.7)));
  }

  // Requin principal (pursue) toujours présent ; case « 2 requins » : un second
  // requin pursue (tâche 14) ; case « Comparer » : un requin qui chasse avec
  // arrive (tâche 13). Les requins existants sont conservés.
  majRequins() {
    this.basculerRequin(r => r.modeChasse === "arrive", CONFIG.comparer,
      () => new Shark(width * 0.85, height * 0.75, "arrive"));
    this.basculerRequin(r => r.secondaire, CONFIG.deuxRequins, () => {
      const requin = new Shark(width * 0.5, height * 0.4, "pursue");
      requin.secondaire = true;
      return requin;
    });
  }

  // Ajoute (fabrique) ou retire le requin qui vérifie `test`, selon `voulu`.
  basculerRequin(test, voulu, fabrique) {
    const present = this.requins.find(test);
    if (voulu && !present) this.requins.push(fabrique());
    else if (!voulu && present) this.requins.splice(this.requins.indexOf(present), 1);
  }

  // Nouvelle mesure : compteurs remis à zéro (case Comparer cochée ou décochée).
  reinitialiserComparaison() {
    this.debutComparaison = millis();
    for (const requin of this.requins) {
      requin.captures = 0;
      requin.dureesChasse.length = 0;
    }
  }

  // Captures par minute d'un mode de chasse depuis le début de la mesure, et
  // durée moyenne d'une chasse réussie (en secondes).
  tauxCapture(mode) {
    const minutes = (millis() - this.debutComparaison) / 60000;
    const requins = this.requins.filter(r => r.modeChasse === mode);
    const captures = requins.reduce((s, r) => s + r.captures, 0);
    const durees = requins.flatMap(r => r.dureesChasse);
    const dureeMoyenne = durees.length ? durees.reduce((a, b) => a + b, 0) / durees.length / 1000 : 0;
    return { captures, parMinute: minutes > 0 ? captures / minutes : 0, dureeMoyenne };
  }

  // ---------------------------------------------------------------------------
  // Mode jeu (tâche 16)
  // ---------------------------------------------------------------------------

  demarrerPartie() {
    // Départ comme une réapparition : loin des requins, invulnérable 2 s.
    const [x, y] = this.pointSur();
    this.joueur = new PlayerFish(x, y);
    this.joueur.reapparaitre(x, y);
    this.jeu = { vies: CONFIG.vies, miettes: 0, debut: millis(), fin: null, record: lireRecord(), nouveauRecord: false };
  }

  get partieEnCours() {
    return this.jeu !== null && this.jeu.fin === null;
  }

  // Secondes survécues (figées à la fin de la partie).
  secondesSurvie() {
    if (!this.jeu) return 0;
    return ((this.jeu.fin ?? millis()) - this.jeu.debut) / 1000;
  }

  score() {
    return this.jeu ? this.jeu.miettes * CONFIG.pointsParMiette + floor(this.secondesSurvie()) : 0;
  }

  // Le poisson du joueur, s'il peut être chassé : ni caché, ni invulnérable.
  joueurChassable() {
    if (!this.partieEnCours || this.joueur.invulnerable || this.estCache(this.joueur)) return null;
    return this.joueur;
  }

  // Point de réapparition : parmi 12 tirages, le plus éloigné de tous les requins.
  pointSur() {
    let meilleur = null;
    let distanceMax = -1;
    for (let k = 0; k < 12; k++) {
      const x = random(120, width - 120);
      const y = random(height * 0.3, height * 0.7);
      const d = min(...this.requins.map(r => dist(x, y, r.pos.x, r.pos.y)));
      if (d > distanceMax) {
        distanceMax = d;
        meilleur = [x, y];
      }
    }
    return meilleur;
  }

  // Un requin attrape le joueur : une vie en moins, réapparition loin des requins ;
  // à zéro vie, fin de partie et meilleur score enregistré.
  joueurAttrape(requin) {
    requin.manger();
    for (let k = 0; k < 10; k++) {
      const v = p5.Vector.random2D().mult(random(0.5, 2.5));
      this.ajouterBulle(new Bubble(this.joueur.pos.x, this.joueur.pos.y, random(2, 6), v));
    }
    this.jeu.vies--;
    if (this.jeu.vies > 0) {
      const [x, y] = this.pointSur();
      this.joueur.reapparaitre(x, y);
      return;
    }
    this.jeu.fin = millis();
    const score = this.score();
    if (score > this.jeu.record) {
      this.jeu.record = score;
      this.jeu.nouveauRecord = true;
      ecrireRecord(score);
    }
  }

  ajouterBulle(bulle) {
    if (this.bulles.length < CONFIG.maxBulles) this.bulles.push(bulle);
  }

  // Poissons que les requins peuvent voir : pas ceux cachés dans les algues (tâche 15).
  proiesVisibles() {
    return this.poissons.filter(p => !this.estCache(p));
  }

  estCache(poisson) {
    return this.algues.some(algue => algue.cache(poisson));
  }

  // Tâche 15 : rochers posés sur le fond (sans chevauchement) et touffes d'algues
  // sur le sable entre eux. Recréés au redimensionnement.
  creerDecor() {
    this.rochers = [];
    const fond = height - CONFIG.hauteurSable;
    for (let essai = 0; essai < 200 && this.rochers.length < CONFIG.nbRochers; essai++) {
      const r = random(50, 85);
      const x = random(r + 80, width - r - 80);
      const y = fond - random(0, r * 0.6);
      if (this.rochers.every(o => dist(x, y, o.pos.x, o.pos.y) > o.r + r + 120)) {
        this.rochers.push(new Obstacle(x, y, r));
      }
    }
    this.algues = [];
    for (let essai = 0; essai < 200 && this.algues.length < CONFIG.nbAlgues; essai++) {
      const largeur = random(60, 95);
      const x = random(largeur, width - largeur);
      const loinDesRochers = this.rochers.every(o => abs(x - o.pos.x) > o.r + largeur / 2 + 10);
      const loinDesAlgues = this.algues.every(a => abs(x - a.pos.x) > (a.largeur + largeur) / 2 + 40);
      if (loinDesRochers && loinDesAlgues) {
        this.algues.push(new Seaweed(x, fond + 6, largeur, random(170, 260)));
      }
    }
  }

  // Nourriture d'un poisson : la miette la plus proche s'il y en a, sinon la
  // souris si elle survole le canvas, sinon rien (null : le banc nage en wander).
  // Pendant une partie, la souris guide le joueur : le banc ne la suit pas.
  nourriturePour(poisson) {
    if (this.miettes.length === 0) return sourisSurCanvas && !this.jeu ? target : null;
    let meilleure = this.miettes[0];
    let d2Min = Infinity;
    for (const miette of this.miettes) {
      const dx = miette.pos.x - poisson.pos.x;
      const dy = miette.pos.y - poisson.pos.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < d2Min) {
        d2Min = d2;
        meilleure = miette;
      }
    }
    return meilleure.pos;
  }

  // ---------------------------------------------------------------------------
  // Entrées
  // ---------------------------------------------------------------------------

  clic(x, y) {
    // En debug, un clic sur un poisson (le plus proche à moins de 30 px) le sélectionne.
    if (Vehicle.debug) {
      let proche = null;
      let dMin = 30;
      for (const p of this.poissons) {
        const d = dist(x, y, p.pos.x, p.pos.y);
        if (d < dMin) {
          dMin = d;
          proche = p;
        }
      }
      if (proche) {
        this.selection = proche;
        return;
      }
    }
    // Pendant une partie, le clic ne pose pas de miette (ce serait tricher).
    if (this.jeu) return;
    if (this.miettes.length < CONFIG.maxMiettes) this.miettes.push(new Crumb(x, y));
  }

  // ---------------------------------------------------------------------------
  // Boucle
  // ---------------------------------------------------------------------------

  etape(dt) {
    // 1. Décisions : toutes les forces à partir des positions de cette image.
    const proies = this.proiesVisibles();
    const chassable = this.joueurChassable();
    for (const requin of this.requins) requin.applyBehaviors(proies, dt, this.rochers, chassable);
    if (this.partieEnCours) this.joueur.applyBehaviors(target, this.rochers);
    for (const poisson of this.poissons) {
      poisson.applyBehaviors(this.nourriturePour(poisson), this.requins, this.poissons, this.rochers);
    }
    for (const miette of this.miettes) miette.applyBehaviors();
    for (const bulle of this.bulles) bulle.applyBehaviors();

    // 2. Déplacements. Depuis la tâche 15, boundaries (dans les forces) remplace
    // edges : on reste dans l'aquarium au lieu de réapparaître de l'autre côté.
    for (const requin of this.requins) requin.update();
    for (const poisson of this.poissons) poisson.update();
    if (this.partieEnCours) this.joueur.update();
    for (const miette of this.miettes) miette.update();
    for (const bulle of this.bulles) bulle.update();

    // 3. Contacts : les requins mangent (le joueur d'abord), puis les poissons
    // et le joueur mangent les miettes.
    if (this.partieEnCours && !this.joueur.invulnerable) {
      const requin = this.requins.find(r => r.peutManger(this.joueur));
      if (requin) this.joueurAttrape(requin);
    }
    this.repasDesRequins();
    this.miettes = this.miettes.filter(miette => {
      if (miette.sortie) return false;
      if (this.partieEnCours && this.joueur.pos.dist(miette.pos) < this.joueur.r + miette.r) {
        this.jeu.miettes++;
        return false;
      }
      const mangeur = this.poissons.find(p => p.pos.dist(miette.pos) < p.r + miette.r);
      if (!mangeur) return true;
      this.nourrir(mangeur);
      return false;
    });

    // Tâche 14 : des miettes tombent toutes seules depuis la surface.
    if (this.miettes.length < CONFIG.maxMiettes && random() < CONFIG.frequenceMiettes * dt) {
      this.miettes.push(new Crumb(random(20, width - 20), -5));
    }

    // 4. Bulles d'ambiance qui montent du fond ; bulles arrivées en surface retirées.
    if (random() < CONFIG.bullesParSeconde * dt) {
      this.ajouterBulle(new Bubble(random(width), height + 10, random(2, 6)));
    }
    this.bulles = this.bulles.filter(bulle => !bulle.sortie);

    // 5. Secours : sous populationMin, un poisson entre par un bord (pas d'extinction).
    // Au-dessus, la population n'évolue que par les naissances et la prédation.
    if (this.poissons.length < CONFIG.populationMin && millis() >= this.prochaineRenaissance) {
      const gauche = random() < 0.5;
      const poisson = new Fish(gauche ? -10 : width + 10, random(height * 0.3, height - 20));
      poisson.vel.set(gauche ? 2 : -2, 0);
      this.poissons.push(poisson);
      this.prochaineRenaissance = millis() + CONFIG.delaiRenaissance;
    }

    // 6. Mesure pour le graphique, toutes les periodeGraphique ms.
    if (millis() >= this.prochaineMesure) {
      const faim = this.requins.reduce((s, r) => s + r.faim, 0) / this.requins.length;
      this.graphique.ajouter(millis(), [this.poissons.length / CONFIG.populationMax, faim]);
      this.prochaineMesure = millis() + CONFIG.periodeGraphique;
    }
  }

  // Tâche 14 : un poisson qui mange une miette grandit ; au seuil de
  // reproduction, il pond 2 petits (si la population maximale le permet) et
  // revient à sa taille adulte. Sinon il reste à la taille seuil.
  nourrir(poisson) {
    this.miettesMangees++;
    poisson.r += CONFIG.croissanceParMiette;
    if (poisson.r < CONFIG.tailleReproduction) return;
    if (this.poissons.length + 2 <= CONFIG.populationMax) {
      for (let k = 0; k < 2; k++) {
        const petit = new Fish(poisson.pos.x + random(-8, 8), poisson.pos.y + random(-8, 8));
        petit.r = CONFIG.tailleBebe;
        petit.vel.set(poisson.vel);
        this.poissons.push(petit);
      }
      this.naissances += 2;
      poisson.r = poisson.rNormal;
    } else {
      poisson.r = CONFIG.tailleReproduction;
    }
  }

  // Chaque requin mange au plus un poisson par image ; il passe alors en DIGESTION.
  repasDesRequins() {
    for (const requin of this.requins) {
      for (let i = this.poissons.length - 1; i >= 0; i--) {
        if (!requin.peutManger(this.poissons[i])) continue;
        const mange = this.poissons[i];
        this.poissons.splice(i, 1);
        this.manges++;
        requin.manger();
        for (let k = 0; k < 8; k++) {
          const v = p5.Vector.random2D().mult(random(0.5, 2));
          this.ajouterBulle(new Bubble(mange.pos.x, mange.pos.y, random(2, 5), v));
        }
        break;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Dessin
  // ---------------------------------------------------------------------------

  // Fond océan pré-rendu une fois (et à chaque redimensionnement) : dégradé du bleu
  // clair (surface) au bleu nuit (fond), rayons de lumière et sable. Rien n'y bouge :
  // ce n'est donc pas un Vehicle, comme le décor pré-rendu du projet.
  creerOcean() {
    if (this.ocean) this.ocean.remove();
    const g = createGraphics(width, height);
    const haut = color(30, 120, 180);
    const bas = color(5, 25, 60);
    for (let y = 0; y < height; y++) {
      g.stroke(lerpColor(haut, bas, y / height));
      g.line(0, y, width, y);
    }
    // Rayons de lumière : trapèzes blancs très transparents, depuis la surface.
    g.noStroke();
    for (let i = 0; i < 6; i++) {
      const x = width * (0.1 + 0.16 * i) + random(-40, 40);
      const largeur = random(40, 110);
      const derive = random(80, 220);
      g.fill(255, 255, 255, random(10, 22));
      g.quad(x, 0, x + largeur, 0, x + largeur * 2.2 + derive, height, x + derive, height);
    }
    // Sable au fond.
    g.fill(60, 70, 70, 140);
    g.beginShape();
    g.vertex(0, height);
    for (let x = 0; x <= width; x += 40) g.vertex(x, height - 18 - 8 * sin(x * 0.01));
    g.vertex(width, height);
    g.endShape(CLOSE);
    this.ocean = g;
  }

  fond() {
    // L'effet psychédélique reste possible : l'océan est alors posé en transparence.
    push();
    if (CONFIG.psychedelique) tint(255, CONFIG.alphaPsychedelique);
    image(this.ocean, 0, 0);
    pop();
  }

  dessiner() {
    for (const rocher of this.rochers) rocher.show();
    for (const miette of this.miettes) miette.show();
    for (const poisson of this.poissons) dessinerVehicule(poisson);
    if (this.partieEnCours) dessinerVehicule(this.joueur);
    for (const requin of this.requins) dessinerVehicule(requin);
    // Algues après les poissons : un poisson caché apparaît derrière les tiges.
    for (const algue of this.algues) algue.show();
    for (const bulle of this.bulles) bulle.show();
    if (Vehicle.debug) {
      // Cadre de l'aquarium (zone de containment) et poissons cachés.
      push();
      noFill();
      stroke(255, 255, 255, 90);
      const m = CONFIG.margeAquarium;
      rect(m, m, width - 2 * m, height - CONFIG.hauteurSable - 2 * m);
      stroke(120, 255, 140, 200);
      for (const p of this.poissons) if (this.estCache(p)) circle(p.pos.x, p.pos.y, p.r * 3);
      pop();
    }
    if (Vehicle.debug) this.dessinerVoisinage();
    if (sourisSurCanvas && this.miettes.length === 0) {
      // La souris est la nourriture tant qu'il n'y a pas de miette.
      push();
      noFill();
      stroke(255, 230, 160, 160);
      circle(target.x, target.y, 14);
      pop();
    }
    this.dessinerTableau();
    if (this.jeu && this.jeu.fin !== null) this.dessinerFinDePartie();
    // Graphique proies / prédateurs en haut à droite, sous le panneau.
    const l = 340;
    this.graphique.show(width - l - 10, basPanneau() + 10, l, 160, 1, millis());
  }

  // Compteurs sous le panneau, en haut à gauche.
  dessinerTableau() {
    const lignes = [];
    if (this.jeu) {
      const vies = "♥".repeat(this.jeu.vies) + "♡".repeat(CONFIG.vies - this.jeu.vies);
      lignes.push(`${vies}   Score ${this.score()}  ·  miettes ${this.jeu.miettes}  ·  ${this.secondesSurvie().toFixed(0)} s  ·  record ${this.jeu.record}`);
    }
    lignes.push(`Poissons : ${this.poissons.length}  ·  mangés ${this.manges}  ·  nés ${this.naissances}`);
    if (CONFIG.comparer) {
      const p = this.tauxCapture("pursue");
      const a = this.tauxCapture("arrive");
      const secondes = (millis() - this.debutComparaison) / 1000;
      lignes.push(`Taux de capture depuis ${secondes.toFixed(0)} s : pursue ${p.parMinute.toFixed(1)}/min (${p.captures})  ·  arrive ${a.parMinute.toFixed(1)}/min (${a.captures})`);
      lignes.push(`Durée moyenne d'une chasse réussie : pursue ${p.dureeMoyenne.toFixed(1)} s  ·  arrive ${a.dureeMoyenne.toFixed(1)} s`);
    }
    push();
    noStroke();
    fill(255);
    textSize(18);
    textAlign(LEFT, TOP);
    lignes.forEach((ligne, i) => {
      if (i > 0) textSize(15);
      text(ligne, 16, basPanneau() + 12 + i * 26);
    });
    pop();
  }

  // Écran de fin de partie, au centre du canvas.
  dessinerFinDePartie() {
    push();
    rectMode(CENTER);
    noStroke();
    fill(8, 15, 30, 215);
    rect(width / 2, height / 2, 440, 210, 14);
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(34);
    text("Mangé !", width / 2, height / 2 - 62);
    textSize(18);
    text(`Score ${this.score()}  (${this.jeu.miettes} miettes, ${this.secondesSurvie().toFixed(0)} s)`, width / 2, height / 2 - 14);
    fill(this.jeu.nouveauRecord ? color(255, 220, 90) : color(182, 194, 209));
    text(this.jeu.nouveauRecord ? `Nouveau record : ${this.jeu.record} !` : `Record : ${this.jeu.record}`, width / 2, height / 2 + 20);
    fill(140, 215, 244);
    text("R pour rejouer", width / 2, height / 2 + 62);
    pop();
  }

  // Debug (tâche 12) : rayon de voisinage du poisson sélectionné (le premier par
  // défaut) et lignes vers les voisins qui comptent pour l'alignement et la cohésion.
  dessinerVoisinage() {
    if (!this.poissons.includes(this.selection)) this.selection = this.poissons[0] ?? null;
    const p = this.selection;
    if (!p) return;
    const R = CONFIG.rayonVoisinage;
    push();
    stroke(255, 255, 120, 170);
    strokeWeight(1);
    for (const voisin of this.poissons) {
      if (voisin !== p && p.pos.dist(voisin.pos) < R) line(p.pos.x, p.pos.y, voisin.pos.x, voisin.pos.y);
    }
    noFill();
    stroke(255, 255, 120, 220);
    strokeWeight(2);
    circle(p.pos.x, p.pos.y, R * 2);
    circle(p.pos.x, p.pos.y, p.r * 4); // Repère du poisson sélectionné.
    pop();
    p.showAvoidDebug(); // ahead / ahead2 du poisson sélectionné (tâche 15).
  }

  statut() {
    if (this.jeu) {
      const etat = this.partieEnCours ? `${this.jeu.vies} vie(s)` : "partie terminée, R pour rejouer";
      return `Jeu : ${etat} · score ${this.score()} · ${this.poissons.length} poissons · requins : ${this.requins.map(r => r.etat).join(", ")}`;
    }
    const banc = this.miettes.length > 0 ? "miettes" : sourisSurCanvas ? "souris" : "wander";
    const etats = this.requins.map(r => `${r.modeChasse} ${r.etat} (faim ${(r.faim * 100).toFixed(0)} %)`).join(", ");
    return `${this.poissons.length} poissons (nourriture : ${banc}) · ${this.manges} mangés · ${this.naissances} nés · requins : ${etats} · ${this.miettes.length} miettes`;
  }
}

// Meilleur score du mode jeu (tâche 16), conservé dans le navigateur.
// localStorage peut être indisponible (navigation privée stricte) : on renvoie 0.
function lireRecord() {
  try {
    return Number(localStorage.getItem(CONFIG.cleRecord)) || 0;
  } catch (erreur) {
    return 0;
  }
}

function ecrireRecord(score) {
  try {
    localStorage.setItem(CONFIG.cleRecord, String(score));
  } catch (erreur) {
    // Sans stockage, le record ne dure que le temps de la partie.
  }
}
