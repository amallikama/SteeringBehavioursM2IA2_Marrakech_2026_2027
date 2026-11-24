// Serpent de la tâche 2. Snake est un coordinateur : il n'est pas lui-même un
// Vehicle, il possède un tableau de Vehicle, les anneaux (seuls éléments qui
// bougent). La tête, anneaux[0], fait arrive sur la cible ; chaque anneau
// suivant fait arrive sur le précédent avec la distance d du cours :
//   force(i) = arrive(anneaux[i − 1].pos, d)
// Quand distance < d, arrive renvoie une vitesse désirée négative : l'anneau
// recule. À l'arrêt, deux anneaux voisins sont donc exactement à d pixels.
class Snake {
  constructor(x, y, longueur) {
    this.anneaux = [];
    this.diametres = [];
    this.couleurs = [];
    this.couleursLiens = [];
    // Tête placée en (x, y), les autres anneaux alignés à sa gauche.
    this.anneaux.push(new Vehicle(x, y));
    this.setLongueur(longueur);
  }

  // Ajoute des anneaux en queue (derrière le dernier) ou retire les derniers,
  // sans recréer ceux qui existent : le curseur agit sans relancer la scène.
  setLongueur(n) {
    n = max(1, n);
    if (this.anneaux.length > n) this.anneaux.length = n;
    const ecart = max(CONFIG.distanceSerpent, 8);
    while (this.anneaux.length < n) {
      const dernier = this.anneaux[this.anneaux.length - 1];
      // Nouvel anneau derrière le dernier, à l'opposé de son cap.
      const x = dernier.pos.x - cos(dernier.dernierCap) * ecart;
      const y = dernier.pos.y - sin(dernier.dernierCap) * ecart;
      const anneau = new Vehicle(x, y);
      anneau.dernierCap = dernier.dernierCap;
      this.anneaux.push(anneau);
    }
    this.majApparence();
  }

  // Diamètres et couleurs pré-calculés : de plus en plus petits et sombres vers la queue.
  majApparence() {
    const n = this.anneaux.length;
    const debut = color(CONFIG.couleurTete);
    const fin = color(CONFIG.couleurQueue);
    this.diametres.length = 0;
    this.couleurs.length = 0;
    this.couleursLiens.length = 0;
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1);
      const diametre = lerp(CONFIG.tailleTete, CONFIG.tailleQueue, t);
      this.diametres.push(diametre);
      this.anneaux[i].r = diametre / 2;
      const couleur = lerpColor(debut, fin, t);
      this.couleurs.push(couleur);
      // Même teinte, transparente, pour les liens entre anneaux.
      this.couleursLiens.push(color(red(couleur), green(couleur), blue(couleur), CONFIG.alphaLiens));
    }
  }

  get tete() {
    return this.anneaux[0];
  }

  // Calcule et applique toutes les forces AVANT de déplacer un seul anneau.
  applyBehaviors(cible) {
    const d = CONFIG.distanceSerpent;
    this.anneaux.forEach((anneau, i) => {
      // Les anneaux vont facteurAnneaux fois plus vite que la tête : sinon, en
      // mouvement, chacun traînerait à environ un rayon de freinage du précédent.
      anneau.appliquerConfig(i === 0 ? 1 : CONFIG.facteurAnneaux);
      const force = i === 0
        ? anneau.arrive(cible, 0)
        : anneau.arrive(this.anneaux[i - 1].pos, d);
      anneau.applyForce(force);
    });
  }

  update() {
    for (const anneau of this.anneaux) {
      anneau.update();
      if (anneau.vel.mag() > 0.2) anneau.dernierCap = anneau.vel.heading();
    }
  }

  // Écart moyen entre deux anneaux voisins (affiché dans le statut).
  ecartMoyen() {
    if (this.anneaux.length < 2) return 0;
    let somme = 0;
    for (let i = 1; i < this.anneaux.length; i++) {
      somme += this.anneaux[i].pos.dist(this.anneaux[i - 1].pos);
    }
    return somme / (this.anneaux.length - 1);
  }

  show() {
    const n = this.anneaux.length;
    push();
    // 1. Liens : une ligne aussi large que l'anneau, transparente, bouts arrondis.
    strokeCap(ROUND);
    for (let i = n - 1; i >= 1; i--) {
      const a = this.anneaux[i].pos;
      const b = this.anneaux[i - 1].pos;
      stroke(this.couleursLiens[i]);
      strokeWeight(this.diametres[i]);
      line(a.x, a.y, b.x, b.y);
    }
    // 2. Anneaux, de la queue vers la tête pour que la tête passe au-dessus.
    stroke(0, 90);
    strokeWeight(1);
    for (let i = n - 1; i >= 1; i--) {
      const p = this.anneaux[i].pos;
      fill(this.couleurs[i]);
      circle(p.x, p.y, this.diametres[i]);
    }
    pop();

    this.dessinerTete();
    for (const anneau of this.anneaux) anneau.showDebug();
  }

  // Tête allongée vers l'avant, deux yeux dont les pupilles sont décalées dans
  // la direction du mouvement, et une langue qui sort de temps en temps.
  dessinerTete() {
    const tete = this.tete;
    const D = this.diametres[0];
    push();
    translate(tete.pos.x, tete.pos.y);
    rotate(tete.dernierCap); // l'axe x local pointe dans la direction du mouvement

    // Langue fourchue, visible 250 ms toutes les 1,2 s quand le serpent avance.
    if (tete.vel.mag() > 0.5 && millis() % 1200 < 250) {
      stroke(230, 40, 60);
      strokeWeight(2);
      noFill();
      const bout = D * 0.95;
      line(D * 0.55, 0, bout, 0);
      line(bout, 0, bout + D * 0.15, -D * 0.1);
      line(bout, 0, bout + D * 0.15, D * 0.1);
    }

    stroke(0, 90);
    strokeWeight(1);
    fill(this.couleurs[0]);
    ellipse(D * 0.1, 0, D * 1.25, D);

    noStroke();
    for (const cote of [-1, 1]) {
      const ex = D * 0.25;
      const ey = cote * D * 0.24;
      fill(255);
      circle(ex, ey, D * 0.34);
      // Pupille poussée vers l'avant : le serpent regarde là où il va.
      fill(10);
      circle(ex + D * 0.08, ey, D * 0.17);
    }
    pop();
  }
}
