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
const url = (process.env.BERGER_URL || 'http://127.0.0.1:5501/berger-des-saisons/simulation.html') + '?test&saison=hiver'; // simulation 2D (l’accueil ouvre la 3D)

// Une partie complète dans la page, sans rendu (noLoop) pour ne pas consommer de tirages aléatoires.
function play({ seed, controlled, overrides, patch, saison, PILOT, FLEE, trace }) {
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
  // Fusion récursive : PATCH='{"seasons":{"spring":{"spawn":…}}}' ne remplace que les clés données.
  const merge = (into, from) => { for (const [k, v] of Object.entries(from)) { if (v && typeof v === 'object' && !Array.isArray(v) && into[k] && typeof into[k] === 'object') merge(into[k], v); else into[k] = v; } };
  merge(CONFIG, patch);
  // randomSeed ne fixe pas Math.random, qu’utilise p5.Vector.random2D (vitesses initiales) : on le
  // remplace dans la page par un générateur à graine (mulberry32) pour des parties reproductibles.
  let m = seed >>> 0;
  Math.random = () => { m = (m + 0x6d2b79f5) >>> 0; let t = Math.imul(m ^ (m >>> 15), 1 | m);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // Horloges et cerveaux remis à zéro : sinon ils s’accumulent d’une partie à l’autre dans la même page,
  // et une graine ne donne pas le même résultat selon la page qui la joue (mesuré).
  worldSteps = 0; neuroCounter = 0; neuro.generation = 1;
  if (neuro.heirBrain) { neuro.heirBrain.dispose(); neuro.heirBrain = null; }
  randomSeed(seed); noiseSeed(seed); playSeason(saison); startRound();
  const gate = enclosure.gateFront(-20); // 20 px dans l’enclos, au milieu de la porte.
  // Point derrière la ligne de la porte (au-dessus ou au-dessous de l’enclos) : on le ramène d’abord
  // vers le coin de l’enclos de son côté, puis vers la porte.
  // Près de la clôture (moins de 60 px), on le pousse le long de celle-ci.
  // Clôture prolongée (closeBehind) : un animal plaqué contre elle est poussé le long de la clôture
  // jusqu’à la hauteur de la porte.
  // Vallée (objectif B) : porte à l’est (enclosure.out = +1) ; gateFront et inFront donnent le côté pré.
  // L’enclos touche le haut et le bord gauche du pré : un animal pas encore devant la porte est soit
  // collé à la clôture côté porte (poussé le long d’elle jusqu’à la porte), soit sous l’enclos.
  const goalOf = p => {
    if (enclosure.inFront(p, 30)) return gate;
    if (enclosure.closeBehind || p.y < enclosure.y + enclosure.h) return createVector(p.x, gate.y);
    const fence = p.y < gate.y ? enclosure.y : enclosure.y + enclosure.h, side = p.y < gate.y ? -1 : 1;
    return createVector(enclosure.gateX + enclosure.out * 70, Math.abs(p.y - fence) < 60 ? p.y : fence + 50 * side);
  };
  const behind = (p, from, d) => {
    const q = p5.Vector.sub(p, from).setMag(d).add(p), F = CONFIG.valley.field;
    return [constrain(q.x, F.x0 + 15, F.x1 - 15), constrain(q.y, F.y0 + 15, F.y1 - 15)];
  };
  // Été : le chien suit le chemin du prof (Path de 5-3, points 0 à pathEnd) derrière le troupeau.
  // Abscisse curviligne d’un point projeté sur le chemin (projection scalaire du dossier 5-1, dans le
  // pilote seulement), point du chemin à une abscisse donnée.
  const S = CONFIG.summer, route = S.path.slice(0, S.pathEnd + 1).map(([x, y]) => createVector(x, y));
  const project = q => {
    let best = null, s = 0;
    for (let i = 0; i < route.length - 1; i++) {
      const a = route[i], ab = p5.Vector.sub(route[i + 1], a), L = ab.mag();
      const t = constrain(p5.Vector.sub(q, a).dot(ab) / (L * L), 0, 1), point = p5.Vector.add(a, ab.copy().mult(t));
      const d = q.dist(point);
      if (!best || d < best.d) best = { point, d, s: s + t * L };
      s += L;
    }
    return best;
  };
  const pointAt = s => {
    for (let i = 0; i < route.length - 1; i++) {
      const L = route[i].dist(route[i + 1]);
      if (s <= L) return p5.Vector.lerp(route[i], route[i + 1], Math.max(0, s) / L);
      s -= L;
    }
    return route[route.length - 1].copy();
  };
  // Retourne vrai si le pilote d’été a choisi la cible : animaux encore sur la rive sud (ramenés sur
  // le chemin, puis poussés par l’arrière vers le pont), puis animaux dans l’eau (poussés vers l’aval,
  // jusqu’au gué, puis sur la rive nord). Ensuite, la logique de la porte reprend.
  // Animal travaillé sans progrès (moins de 15 px en 10 s) : laissé 20 s, le temps de s’occuper des autres.
  // Vallée (objectif B) : le bras de la rivière est horizontal (CONFIG.valley.river), on le traverse vers
  // le nord ; le courant va vers l’ouest.
  const VL = CONFIG.valley, RV = VL.river, BR = VL.bridge, FD = VL.ford, south = RV.y + RV.h;
  const skipUntil = new Map(), watch = { animal: null, pos: null, since: 0 };
  let now = 0;
  const notSkipped = a => !(skipUntil.get(a) > now);
  const track = a => {
    if (watch.animal !== a) { Object.assign(watch, { animal: a, pos: a.pos.copy(), since: now }); return; }
    if (now - watch.since < 600) return;
    if (a.pos.dist(watch.pos) < 15) skipUntil.set(a, now + 1200);
    Object.assign(watch, { pos: a.pos.copy(), since: now });
  };
  const summerTarget = free => {
    const southBank = free.filter(a => a.pos.y > south + 5 && season.terrainAt(a.pos) !== 'bridge' && notSkipped(a));
    if (southBank.length) {
      const proj = southBank.map(a => ({ a, ...project(a.pos) }));
      // Écarté du chemin, ou collé à la berge loin du pont : à ramener en priorité.
      const atBank = o => o.a.pos.y < south + 30 && Math.abs(o.a.pos.x - BR.x) > BR.halfWidth - 8;
      const off = proj.filter(o => o.d > 80 || atBank(o)).sort((x, y) => y.d - x.d)[0];
      if (off) {
        // Collé à la berge : le chien se place en biais (25 px côté pré, 50 px côté opposé au pont) et le
        // pousse le long de la rive jusqu’à l’entrée du pont. Sinon, il le ramène vers le chemin.
        const side = Math.sign(off.a.pos.x - BR.x);
        const q = atBank(off) ? createVector(off.a.pos.x + 50 * side, off.a.pos.y + 25)
          : p5.Vector.sub(off.a.pos, off.point).setMag(60).add(off.a.pos);
        target.set(constrain(q.x, 15, VL.field.x1 - 15), constrain(q.y, south + 20, VL.field.y1 - 15));
        track(off.a);
        if (!atBank(off) && dog.pos.dist(off.a.pos) < 90) bark(); // jamais contre la berge (panique vers l’eau)
      } else {
        const last = proj.reduce((x, y) => (x.s < y.s ? x : y));
        target.set(pointAt(last.s - 70));
      }
      return true;
    }
    const water = free.filter(a => season.terrainAt(a.pos) === 'water' && notSkipped(a));
    if (water.length) {
      const far = water.reduce((x, y) => (x.pos.x > y.pos.x ? x : y)); // le plus en amont (à l’est)
      track(far);
      const goal = createVector((FD.x1 + FD.x2) / 2, RV.y - 60);
      target.set(...behind(far.pos, goal, 50));
      return true;
    }
    return false;
  };
  // Été : le chien traverse la rivière par le pont (tablier de 80 px) ; dans l’eau du gué, il en sort par
  // le milieu du gué. Rive : -1 au nord, +1 au sud, 0 dans l’eau ou sur le pont.
  const sideOf = y => (y < RV.y - 12 ? -1 : y > south + 12 ? 1 : 0);
  const exitAt = (side, x) => createVector(x, side < 0 ? RV.y - 40 : south + 40);
  const routeDog = t => {
    const from = sideOf(dog.pos.y), to = sideOf(t.y);
    if (from === to) return t; // même rive, ou dans l’eau tous les deux
    const onBridge = Math.abs(dog.pos.x - BR.x) < BR.halfWidth && from === 0;
    if (onBridge) return to === 0 ? t : exitAt(to, BR.x); // sur le pont : on le termine du côté de la cible
    if (from === 0) return exitAt(to === 0 ? -1 : to, (FD.x1 + FD.x2) / 2); // dans l’eau : sortie par le gué
    // D’une rive à l’autre (ou vers l’eau) : entrée du pont de son côté, puis sortie en face.
    const engaged = Math.abs(dog.pos.x - BR.x) < BR.halfWidth - 6 && Math.abs(dog.pos.y - (RV.y + RV.h / 2)) < RV.h / 2 + 45;
    return engaged ? exitAt(to === 0 ? -from : to, BR.x) : exitAt(from, BR.x);
  };
  const timeline = []; // Animaux rentrés toutes les 15 s (R : bélier rentré).
  const traceLog = []; // TRACE (diagnostic)
  let openedAt = null, lossesAtOpen = null; // Automne : ouverture effective de la porte.
  for (let frame = 0; frame < 60 * 600 && !round.won && !round.lost; frame++) {
    const free = herd.filter(a => !a.penned);
    // Vallée : dans toutes les saisons, un animal au sud de la rivière (ou dans l’eau) est d’abord ramené
    // par le pont (ou le gué) ; en été, c’est tout le début de la partie.
    if (controlled && free.length && PILOT === 'porte' && summerTarget(free)) {
      // Été : cible choisie par summerTarget (rive gauche, puis eau).
    } else if (controlled && free.length && PILOT === 'porte') {
      // Berger de la suite de tests (tools/test-browser.cjs) : l’animal libre le plus éloigné de g1
      // (80 px devant la porte) est amené à g1, puis poussé vers g2 (dans l’enclos) ; aboiement pour
      // relancer un animal encore loin. Un animal derrière la ligne de la porte passe par le coin.
      const mid = (enclosure.gateTop + enclosure.gateBottom) / 2;
      const g1 = enclosure.gateFront(80), g2 = enclosure.gateFront(-60);
      // Le bélier devant la porte n’entre que poussé par le chien (son troupeau l’attend) : priorité.
      const far = !ram.penned && ram.pos.dist(g1) < 200 ? ram
        : free.reduce((a, b) => (a.pos.dist(g1) > b.pos.dist(g1) ? a : b));
      let goal = far.pos.dist(g1) < 50 ? g2 : goalOf(far.pos);
      // Plaqué contre la clôture prolongée : le chien s’approche à 35 px (peur plus forte) et peut aboyer.
      const atFence = !enclosure.inFront(far.pos, 30) && far.pos.y < enclosure.y + enclosure.h && !enclosure.inGate(far.pos);
      const behindGate = goal !== gate && goal !== g2 && !atFence && !enclosure.closeBehind;
      if (goal === gate) goal = g1;
      // Animal derrière la ligne de la porte, chien du mauvais côté (entre l’animal et son but) : il le
      // contourne à 160 px, comme un joueur, au lieu de le repousser vers le fond en s’approchant.
      const u = p5.Vector.sub(far.pos, goal).normalize(), rel = p5.Vector.sub(dog.pos, far.pos);
      if (behindGate && rel.dot(u) < 20 && rel.mag() < 220) {
        // Côté du contournement : jamais dans l’enclos (marge 40 px) ni hors du pré ; sinon l’autre côté.
        const n = createVector(-u.y, u.x).mult(rel.dot(createVector(-u.y, u.x)) >= 0 ? 1 : -1);
        const around = k => p5.Vector.add(far.pos, n.copy().mult(160 * k)).add(u.copy().mult(60));
        const F = CONFIG.valley.field, ok = q => q.x > F.x0 + 15 && q.x < F.x1 - 15 && q.y > F.y0 + 15 && q.y < F.y1 - 15 &&
          !(q.x > enclosure.x - 40 && q.x < enclosure.x + enclosure.w + 40 && q.y > enclosure.y - 40 && q.y < enclosure.y + enclosure.h + 40);
        const q = ok(around(1)) ? around(1) : around(-1);
        target.set(constrain(q.x, F.x0 + 15, F.x1 - 15), constrain(q.y, F.y0 + 15, F.y1 - 15));
      } else target.set(...behind(far.pos, goal, atFence ? 35 : 60));
      if (dog.pos.dist(far.pos) < 90 && (far.pos.dist(g1) > 150 || atFence)) bark();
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
    now = frame;
    if (controlled) target.set(routeDog(target.copy())); // Cible de l’autre côté de la rivière : par le pont.
    stepWorld(1 / 60);
    // TRACE=graine : positions du chien, de sa cible et du bélier toutes les 5 s (diagnostic).
    if (trace === seed && controlled && frame % 300 === 0) traceLog.push(`${frame / 60}s chien(${dog.pos.x | 0},${dog.pos.y | 0}) cible(${target.x | 0},${target.y | 0}) bélier(${ram.pos.x | 0},${ram.pos.y | 0}) ${[...ram.behaviors.entries.values()].filter(b => b.active).map(b => b.name).join('+')} libres ${herd.filter(a => !a.penned).length}`);
    // Automne : ouverture effective de la porte (passage en phase 2), temps et pertes à cet instant.
    if (season.phase === 2 && openedAt === null) { openedAt = round.elapsed; lossesAtOpen = season.losses; }
    if (frame % 900 === 0) timeline.push(enclosure.pennedCount() + (ram.penned ? 'R' : ''));
  }
  return { traceLog, openedAt, lossesAtOpen, phase2: openedAt === null ? null : round.elapsed - openedAt, timeline: timeline.join(' '), seed, controlled, won: round.won, lost: round.lost, storm: season.stormLeft !== undefined && season.stormLeft <= 0, losses: season.losses,
    time: round.elapsed, penned: enclosure.pennedCount(), total: herd.length, stars: round.won ? season.stars(round.elapsed) : 0,
    dehors: herd.filter(a => !a.penned).map(a => `${a.constructor.name[0]}(${Math.round(a.pos.x)},${Math.round(a.pos.y)})`).join(' ') };
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
  const errors = [], runs = [];
  const jobs = [];
  for (const controlled of [true, false]) for (let seed = 1; seed <= SEEDS; seed++) jobs.push({ seed, controlled, overrides, patch, saison: SAISON, PILOT, FLEE, trace: Number(process.env.TRACE || 0) });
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
      etoiles: [1, 2, 3].map(s => w.filter(x => x.stars === s).length),
      // Distribution des pertes (nombre de parties par nombre de pertes) et phase 2 de l’automne
      // (ouverture effective de la porte → victoire ou défaite).
      pertesDistribution: r.reduce((d, x) => ({ ...d, [x.losses || 0]: (d[x.losses || 0] || 0) + 1 }), {}),
      ...(r.some(x => x.openedAt !== null) ? phase2(r) : {}) };
  };
  const phase2 = r => {
    const o = r.filter(x => x.openedAt !== null), med = a => (a.length ? +a.sort((p, q) => p - q)[Math.floor(a.length / 2)].toFixed(1) : NaN);
    const won = o.filter(x => x.won).map(x => x.phase2), lost = o.filter(x => x.lost).map(x => x.phase2);
    return { porteOuverte: o.length, phase2Mediane: med(won.slice()), phase2Min: won.length ? +Math.min(...won).toFixed(1) : NaN,
      phase2Max: won.length ? +Math.max(...won).toFixed(1) : NaN, phase2Sous120: won.filter(t => t <= 120).length,
      phase2Defaites: lost.length, phase2DureeDefaites: lost.map(t => +t.toFixed(1)),
      pertesAvantOuverture: o.reduce((d, x) => ({ ...d, [x.lossesAtOpen]: (d[x.lossesAtOpen] || 0) + 1 }), {}) };
  };
  const report = { saison: SAISON, flee: FLEE, overrides, patch, pilote: summary(true), sansChien: summary(false), erreurs: errors };
  console.log(JSON.stringify(report, null, 1));
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ ...report, runs }, null, 2));
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
