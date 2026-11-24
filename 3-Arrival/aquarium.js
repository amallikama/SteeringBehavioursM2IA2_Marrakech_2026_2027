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
    this.manges = 0;
    this.selection = null; // Poisson suivi en debug (tâche 12).
    this.prochaineRenaissance = 0;
    this.ocean = null;
    this.creerOcean();
    this.ajusterPoissons();
    this.requins.push(new Shark(width * 0.15, height * 0.75, "pursue"));
    this.majRequins();
    this.debutComparaison = millis();
  }

  // ---------------------------------------------------------------------------
  // Population
  // ---------------------------------------------------------------------------

  ajusterPoissons() {
    ajusterNombre(this.poissons, CONFIG.nbPoissons, () => new Fish(random(width), random(height * 0.3, height)));
  }

  // Requin principal (pursue) toujours présent ; en mode « Comparer », un requin
  // de comparaison qui chasse avec arrive. Les requins existants sont conservés.
  majRequins() {
    const comparaison = this.requins.find(r => r.modeChasse === "arrive");
    if (CONFIG.comparer && !comparaison) {
      this.requins.push(new Shark(width * 0.85, height * 0.75, "arrive"));
    } else if (!CONFIG.comparer && comparaison) {
      this.requins.splice(this.requins.indexOf(comparaison), 1);
    }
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

  ajouterBulle(bulle) {
    if (this.bulles.length < CONFIG.maxBulles) this.bulles.push(bulle);
  }

  // Poissons que les requins peuvent voir (tâche 15 : pas ceux cachés dans les algues).
  proiesVisibles() {
    return this.poissons;
  }

  // Nourriture d'un poisson : la miette la plus proche s'il y en a, sinon la
  // souris si elle survole le canvas, sinon rien (null : le banc nage en wander).
  nourriturePour(poisson) {
    if (this.miettes.length === 0) return sourisSurCanvas ? target : null;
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
    if (this.miettes.length < CONFIG.maxMiettes) this.miettes.push(new Crumb(x, y));
  }

  // ---------------------------------------------------------------------------
  // Boucle
  // ---------------------------------------------------------------------------

  etape(dt) {
    // 1. Décisions : toutes les forces à partir des positions de cette image.
    const proies = this.proiesVisibles();
    for (const requin of this.requins) requin.applyBehaviors(proies, dt);
    for (const poisson of this.poissons) {
      poisson.applyBehaviors(this.nourriturePour(poisson), this.requins, this.poissons);
    }
    for (const miette of this.miettes) miette.applyBehaviors();
    for (const bulle of this.bulles) bulle.applyBehaviors();

    // 2. Déplacements (edges du cours : on réapparaît de l'autre côté).
    for (const requin of this.requins) {
      requin.update();
      requin.edges();
    }
    for (const poisson of this.poissons) {
      poisson.update();
      poisson.edges();
    }
    for (const miette of this.miettes) miette.update();
    for (const bulle of this.bulles) bulle.update();

    // 3. Contacts.
    this.repasDesRequins();
    this.miettes = this.miettes.filter(miette => !miette.sortie
      && !this.poissons.some(p => p.pos.dist(miette.pos) < p.r + miette.r));

    // 4. Bulles d'ambiance qui montent du fond ; bulles arrivées en surface retirées.
    if (random() < CONFIG.bullesParSeconde * dt) {
      this.ajouterBulle(new Bubble(random(width), height + 10, random(2, 6)));
    }
    this.bulles = this.bulles.filter(bulle => !bulle.sortie);

    // 5. Un nouveau poisson entre par un bord après chaque repas.
    if (this.poissons.length < CONFIG.nbPoissons && millis() >= this.prochaineRenaissance) {
      const gauche = random() < 0.5;
      const poisson = new Fish(gauche ? -10 : width + 10, random(height * 0.3, height - 20));
      poisson.vel.set(gauche ? 2 : -2, 0);
      this.poissons.push(poisson);
      this.prochaineRenaissance = millis() + CONFIG.delaiRenaissance;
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
        this.prochaineRenaissance = millis() + CONFIG.delaiRenaissance;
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
    for (const miette of this.miettes) miette.show();
    for (const poisson of this.poissons) dessinerVehicule(poisson);
    for (const requin of this.requins) dessinerVehicule(requin);
    for (const bulle of this.bulles) bulle.show();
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
  }

  // Compteurs sous le panneau, en haut à gauche.
  dessinerTableau() {
    const lignes = [`Poissons mangés : ${this.manges}`];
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
  }

  statut() {
    const banc = this.miettes.length > 0 ? "miettes" : sourisSurCanvas ? "souris" : "wander";
    const etats = this.requins.map(r => `${r.modeChasse} ${r.etat} (faim ${(r.faim * 100).toFixed(0)} %)`).join(", ");
    return `${this.poissons.length} poissons (nourriture : ${banc}) · ${this.manges} mangés · requins : ${etats} · ${this.miettes.length} miettes`;
  }
}
