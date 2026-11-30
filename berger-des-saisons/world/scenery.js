// Décor animé d’une saison, commun à toutes : arbres (Tree, obstacles solides), bergerie (Sheepfold)
// et sa fumée (SmokePuff), météo (Raindrop en automne, Snowflake en hiver) et brouillard (FogBank).
// Ce n’est pas un Vehicle : il crée les éléments animés, qui en sont, et les fait agir.
// En vision IA, la case « Décor animé » (CONFIG.debugLayers.scenery) masque fumée, météo, brouillard,
// pétales et feuilles, et arrête le balancement des arbres ; les obstacles eux-mêmes restent dessinés.
class Scenery {
  // settings : entrée scenery de la saison (look des arbres, positions [x, y, r], météo, brouillard).
  constructor(settings = {}) {
    this.settings = settings;
    const look = settings.look || 'spring';
    // Arbres des pâturages et bergerie : positions de la vallée (CONFIG.valley), communes aux saisons.
    this.trees = CONFIG.valley.trees.map(([x, y, r]) => new Tree(x, y, r, look));
    const [fx, fy, fr] = CONFIG.valley.fold;
    this.fold = new Sheepfold(fx, fy, fr, look);
    this.smoke = [];
    this.weather = [];
    this.fog = [];
    this.smokeTimer = 0;
  }

  // Vrai si le décor animé est visible : toujours hors vision IA, selon la case en vision IA.
  static animated() {
    return !(Vehicle.debug && !CONFIG.debugLayers.scenery);
  }

  // Arbres et bergerie : obstacles évités (avoidCorrige) et solides (contrainte de collision).
  obstacles() { return this.settings.illustrated ? [] : [...this.trees, this.fold]; }

  // Style de la météo de la saison (CONFIG.autumn.rain, CONFIG.winter.snow), ou null.
  weatherStyle() {
    return { rain: CONFIG.autumn.rain, snow: CONFIG.winter.snow }[this.settings.weather] || null;
  }

  // Nouvelle manche : météo répartie sur toute la hauteur, brouillard, fumée remise à zéro.
  reset() {
    this.smoke.length = 0;
    this.weather.length = 0;
    this.fog.length = 0;
    const style = this.weatherStyle();
    if (style) {
      for (let i = 0; i < style.count; i++) {
        const x = random(CONFIG.world.width), y = random(-CONFIG.world.height, CONFIG.world.height);
        this.weather.push(this.settings.weather === 'rain' ? new Raindrop(x, y) : new Snowflake(x, y));
      }
    }
    const fog = this.settings.fog ? CONFIG.autumn.fog : null;
    if (fog) for (let i = 0; i < fog.banks; i++) this.fog.push(new FogBank(random(CONFIG.world.width), random(CONFIG.world.height), fog));
  }

  // Une image : une bouffée de fumée toutes les everySeconds (au plus maxPuffs, chacune vit
  // burstSeconds), météo entretenue (réapparition en haut, retour par le côté opposé), brouillard.
  update(dt) {
    const s = CONFIG.scenery.smoke;
    this.smokeTimer += dt;
    if (this.smokeTimer >= s.everySeconds && this.smoke.length < s.maxPuffs) {
      this.smokeTimer = 0;
      const points = season.valley.chimneys;
      const c = points ? (() => { const p = points[Math.floor(this.smoke.length % points.length)]; return {x:p[0],y:p[1]}; })() : this.fold.chimney();
      this.smoke.push(new SmokePuff(c.x, c.y));
    }
    for (const puff of this.smoke) puff.step(dt);
    for (let i = this.smoke.length - 1; i >= 0; i--) if (this.smoke[i].age > s.burstSeconds) this.smoke.splice(i, 1);
    for (const drop of this.weather) {
      drop.step(dt);
      // Replacement comme respawnAtTop de Petal : sortie par le bas, ou par un côté poussé par le vent.
      if (drop.pos.y > CONFIG.world.height + 10) drop.respawnAtTop();
      else if (drop.pos.x < -20) drop.pos.x += CONFIG.world.width + 40;
      else if (drop.pos.x > CONFIG.world.width + 20) drop.pos.x -= CONFIG.world.width + 40;
    }
    for (const bank of this.fog) bank.step();
  }

  // Météo puis brouillard, au-dessus des animaux et de la nuit (si le décor animé est visible).
  showWeather() {
    if (!Scenery.animated()) return;
    for (const drop of this.weather) drop.show();
    for (const bank of this.fog) bank.show();
  }

  // Fumée, dessinée en dernier : par-dessus la nuit de l’hiver, elle sert de repère vers la bergerie.
  showSmoke() {
    if (!Scenery.animated()) return;
    for (const puff of this.smoke) puff.show();
  }
}
