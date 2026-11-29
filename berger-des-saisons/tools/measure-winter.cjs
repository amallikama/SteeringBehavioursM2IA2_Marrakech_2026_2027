// Banc de mesure (hiver par défaut) : parties déterministes (graines 1 à SEEDS, pas fixe 1/60 s), avec le
// chien piloté par un script et sans chien. Le pilote choisit seulement la cible de la souris ; le
// chien et le troupeau utilisent leurs forces du cours, inchangées.
// Usage : node tools/measure-winter.cjs
//   WINTER='{"stormSeconds":240}'  réglages essayés, fusionnés dans CONFIG.winter (rien n’est écrit) ;
//   SEEDS=30, PAGES=6, OUT=fichier.json (facultatif), PLAYWRIGHT_MODULE, BERGER_URL.
const fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const SEEDS = Number(process.env.SEEDS || 30), PAGES = Number(process.env.PAGES || 6);
const overrides = JSON.parse(process.env.WINTER || '{}');
// PATCH='{"corners":{…}}' : autres sections de CONFIG essayées (mesure seulement, rien n’est écrit).
const patch = JSON.parse(process.env.PATCH || '{}');
// SAISON : spring, summer, autumn ou winter ; PILOT : porte (chien de la suite, défaut) ou strombom.
const SAISON = process.env.SAISON || 'winter', PILOT = process.env.PILOT || 'porte';
// FLEE=modif : flee/evade remplacés, dans la page seulement, par l’ancienne correction MODIF
// (vitesse désirée inversée), pour comparer avec les copies exactes du professeur.
const FLEE = process.env.FLEE || 'prof';
const url = (process.env.BERGER_URL || 'http://127.0.0.1:5501/berger-des-saisons/') + '?test&saison=hiver';

// Une partie complète dans la page, sans rendu (noLoop) pour ne pas consommer de tirages aléatoires.
function play({ seed, controlled, overrides, patch, saison, PILOT, FLEE }) {
  const V = Vehicle.prototype;
  window.originaux ||= { flee: V.flee, evade: V.evade };
  V.flee = FLEE === 'modif' ? function (target) {
    return p5.Vector.sub(this.pos, target).setMag(this.maxSpeed).sub(this.vel).limit(this.maxForce);
  } : window.originaux.flee;
  V.evade = FLEE === 'modif' ? function (target) {
    const pointPredit = target.vel.copy().mult(20).add(target.pos);
    return p5.Vector.sub(this.pos, pointPredit).setMag(this.maxSpeed).sub(this.vel).limit(this.maxForce);
  } : window.originaux.evade;
  Object.assign(CONFIG.winter, overrides);
  for (const [k, v] of Object.entries(patch)) Object.assign(CONFIG[k], v);
  // randomSeed ne fixe pas Math.random, qu’utilise p5.Vector.random2D (vitesses initiales) : on le
  // remplace dans la page par un générateur à graine (mulberry32) pour des parties reproductibles.
  let m = seed >>> 0;
  Math.random = () => { m = (m + 0x6d2b79f5) >>> 0; let t = Math.imul(m ^ (m >>> 15), 1 | m);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  randomSeed(seed); noiseSeed(seed); playSeason(saison); startRound();
  const gate = createVector(enclosure.x + 20, (enclosure.gateTop + enclosure.gateBottom) / 2);
  // Point derrière la ligne de la porte (au-dessus ou au-dessous de l’enclos) : on le ramène d’abord
  // vers le coin de l’enclos de son côté, puis vers la porte.
  // Près de la clôture (moins de 60 px), on le pousse à l’horizontale, le long de celle-ci.
  const goalOf = p => {
    if (p.x < enclosure.x - 30) return gate;
    const fence = p.y < gate.y ? enclosure.y : enclosure.y + enclosure.h, side = p.y < gate.y ? -1 : 1;
    return createVector(enclosure.x - 70, Math.abs(p.y - fence) < 60 ? p.y : fence + 50 * side);
  };
  const behind = (p, from, d) => {
    const q = p5.Vector.sub(p, from).setMag(d).add(p);
    return [constrain(q.x, 15, width - 15), constrain(q.y, 15, height - 15)];
  };
  const timeline = []; // Animaux rentrés toutes les 15 s (R : bélier rentré).
  for (let frame = 0; frame < 60 * 600 && !round.won && !round.lost; frame++) {
    const free = herd.filter(a => !a.penned);
    if (controlled && free.length && PILOT === 'porte') {
      // Berger de la suite de tests (tools/test-browser.cjs) : l’animal libre le plus éloigné de g1
      // (80 px devant la porte) est amené à g1, puis poussé vers g2 (dans l’enclos) ; aboiement pour
      // relancer un animal encore loin. Un animal derrière la ligne de la porte passe par le coin.
      const mid = (enclosure.gateTop + enclosure.gateBottom) / 2;
      const g1 = createVector(enclosure.x - 80, mid), g2 = createVector(enclosure.x + 60, mid);
      // Le bélier devant la porte n’entre que poussé par le chien (son troupeau l’attend) : priorité.
      const far = !ram.penned && ram.pos.dist(g1) < 200 ? ram
        : free.reduce((a, b) => (a.pos.dist(g1) > b.pos.dist(g1) ? a : b));
      let goal = far.pos.dist(g1) < 50 ? g2 : goalOf(far.pos);
      const behindGate = goal !== gate && goal !== g2;
      if (goal === gate) goal = g1;
      // Animal derrière la ligne de la porte, chien du mauvais côté (entre l’animal et son but) : il le
      // contourne à 160 px, comme un joueur, au lieu de le repousser vers le fond en s’approchant.
      const u = p5.Vector.sub(far.pos, goal).normalize(), rel = p5.Vector.sub(dog.pos, far.pos);
      if (behindGate && rel.dot(u) < 20 && rel.mag() < 220) {
        // Côté du contournement : jamais dans l’enclos (marge 40 px) ni hors du pré ; sinon l’autre côté.
        const n = createVector(-u.y, u.x).mult(rel.dot(createVector(-u.y, u.x)) >= 0 ? 1 : -1);
        const around = k => p5.Vector.add(far.pos, n.copy().mult(160 * k)).add(u.copy().mult(60));
        const ok = q => q.x > 15 && q.x < width - 15 && q.y > 15 && q.y < height - 15 &&
          !(q.x > enclosure.x - 40 && q.x < enclosure.x + enclosure.w + 40 && q.y > enclosure.y - 40 && q.y < enclosure.y + enclosure.h + 40);
        const q = ok(around(1)) ? around(1) : around(-1);
        target.set(constrain(q.x, 15, width - 15), constrain(q.y, 15, height - 15));
      } else target.set(...behind(far.pos, goal, 60));
      if (dog.pos.dist(far.pos) < 90 && far.pos.dist(g1) > 150) bark();
    } else if (controlled && free.length) {
      // Berger scripté, stratégie classique « rassembler puis pousser » (Strömbom et al., 2014) :
      // si un animal libre est à plus de collect px du centre G des animaux libres, le chien se place
      // 50 px derrière lui (côté opposé à G) pour le ramener ; sinon il se place derrière G, côté
      // opposé à la porte, et pousse tout le troupeau.
      const G = free.reduce((s, a) => s.add(a.pos), createVector(0, 0)).div(free.length);
      const far = free.reduce((a, b) => (a.pos.dist(G) > b.pos.dist(G) ? a : b));
      const collect = 25 * Math.pow(free.length, 2 / 3);
      target.set(...(far.pos.dist(G) > collect ? behind(far.pos, G, 50)
        : behind(G, goalOf(G), 50 + far.pos.dist(G) * 0.6)));
    } else if (!controlled) { dog.pos.set(-1000, -1000); dog.vel.set(0, 0); target.set(-1000, -1000); }
    stepWorld(1 / 60);
    if (frame % 900 === 0) timeline.push(enclosure.pennedCount() + (ram.penned ? 'R' : ''));
  }
  return { timeline: timeline.join(' '), seed, controlled, won: round.won, lost: round.lost, storm: season.stormLeft !== undefined && season.stormLeft <= 0, losses: season.losses,
    time: round.elapsed, penned: enclosure.pennedCount(), total: herd.length, stars: round.won ? season.stars(round.elapsed) : 0,
    dehors: herd.filter(a => !a.penned).map(a => `${a.constructor.name[0]}(${Math.round(a.pos.x)},${Math.round(a.pos.y)})`).join(' ') };
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
  const errors = [], runs = [];
  const jobs = [];
  for (const controlled of [true, false]) for (let seed = 1; seed <= SEEDS; seed++) jobs.push({ seed, controlled, overrides, patch, saison: SAISON, PILOT, FLEE });
  try {
    await Promise.all(Array.from({ length: PAGES }, async () => {
      const page = await browser.newPage();
      page.on('pageerror', e => errors.push(String(e)));
      page.on('console', m => { if (['warning', 'error'].includes(m.type())) errors.push(m.text()); });
      await page.goto(url);
      await page.waitForFunction(() => typeof ui !== 'undefined' && ui);
      await page.evaluate(() => noLoop());
      while (jobs.length) runs.push(await page.evaluate(play, jobs.shift()));
    }));
  } finally { await browser.close(); }
  const summary = controlled => {
    const r = runs.filter(x => x.controlled === controlled), w = r.filter(x => x.won);
    const mean = (a, f) => (a.length ? a.reduce((s, x) => s + f(x), 0) / a.length : NaN);
    const times = w.map(x => x.time).sort((a, b) => a - b);
    return { parties: r.length, victoires: w.length, tempete: r.filter(x => x.storm).length,
      defaitesPertes: r.filter(x => x.lost && !x.storm).length, tempsMoyen: +mean(w, x => x.time).toFixed(1),
      tempsMedian: times.length ? +times[Math.floor(times.length / 2)].toFixed(1) : NaN,
      tempsMin: times.length ? +times[0].toFixed(1) : NaN, tempsMax: times.length ? +times[times.length - 1].toFixed(1) : NaN,
      pertesMoyennes: +mean(r, x => x.losses).toFixed(2), pertesMax: Math.max(...r.map(x => x.losses)),
      victoires0a3Pertes: w.filter(x => x.losses <= 3).length, rentresMoyens: +mean(r, x => x.penned / x.total).toFixed(2),
      etoiles: [1, 2, 3].map(s => w.filter(x => x.stars === s).length) };
  };
  const report = { saison: SAISON, flee: FLEE, overrides, patch, pilote: summary(true), sansChien: summary(false), erreurs: errors };
  console.log(JSON.stringify(report, null, 1));
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ ...report, runs }, null, 2));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
