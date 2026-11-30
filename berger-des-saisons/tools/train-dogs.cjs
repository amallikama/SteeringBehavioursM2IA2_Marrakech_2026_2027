// Entraînement des chiens en simulation accélérée, sans affichage (noLoop : aucun rendu p5).
// Usage : PLAYWRIGHT_MODULE=<chemin de playwright> node tools/train-dogs.cjs
//   GENERATIONS=40 (générations), DOGS=4 (chiens IA), SEASON=spring, SEED=11 (graine de base),
//   LAYOUTS=3 (dispositions de départ jouées à chaque génération : graines SEED à SEED + LAYOUTS − 1),
//   OUT=ai/brains/chien-entraine.json, REPORT=verification/apprentissage.json.
// Mesure honnête : le cerveau du leader après la génération 1 et celui après la génération 20, partis
// du même cerveau vierge, sont rejoués SANS mutation (mode Observer) sur les mêmes graines ; on compare
// les points des chiens et les animaux rentrés en 60 s.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const GENERATIONS = Number(process.env.GENERATIONS || 40), DOGS = Number(process.env.DOGS || 4);
const SEASON = process.env.SEASON || 'spring', SEED = Number(process.env.SEED || 11), LAYOUTS = Number(process.env.LAYOUTS || 3);
const OUT = process.env.OUT || path.join(__dirname, '../ai/brains/chien-entraine.json');
const REPORT = process.env.REPORT || path.join(__dirname, '../verification/apprentissage.json');
const url = (process.env.BERGER_URL || 'http://127.0.0.1:5501/berger-des-saisons/simulation.html') + '?test';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url);
  await page.waitForFunction(() => typeof trainer !== 'undefined' && frameCount > 2);
  const started = Date.now();
  // Préparation dans la page : graines reproductibles (p5.random et Math.random), manches de
  // l’entraînement sur LAYOUTS dispositions qui alternent.
  await page.evaluate(({ DOGS, SEASON, SEED, LAYOUTS }) => {
    noLoop();
    window.seedAll = seed => {
      let m = seed >>> 0;
      Math.random = () => { m = (m + 0x6d2b79f5) >>> 0; let t = Math.imul(m ^ (m >>> 15), 1 | m);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      randomSeed(seed); noiseSeed(seed);
    };
    window.newTrainingRound = () => { seedAll(window.roundSeed ?? SEED); restart(); startRound(); };
    seedAll(SEED);
    playSeason(SEASON);
    setDogCount(DOGS);
    trainer.setMode('train', true);
    newTrainingRound();
  }, { DOGS, SEASON, SEED, LAYOUTS });
  const snapshots = {};
  // Une génération = LAYOUTS manches (graines SEED, SEED + 1, …), avec les mêmes cerveaux ; la fitness de
  // chaque chien est la somme de ses points. Moins de bruit qu’une seule manche (mesuré : d’une manche à
  // l’autre, un même cerveau passait de 248 à 32 points), et des générations comparables entre elles.
  for (let g = 1; g <= GENERATIONS; g++) {
    const info = await page.evaluate(({ SEED, LAYOUTS }) => {
      const next = trainer.nextGeneration.bind(trainer);
      trainer.nextGeneration = () => {};
      const totals = new Map(dogs.map(d => [d, 0]));
      for (let k = 0; k < LAYOUTS; k++) {
        window.roundSeed = SEED + k;
        newTrainingRound();
        trainer.ensureBrain && dogs.forEach(d => trainer.ensureBrain(d));
        let t = 0;
        while (t < CONFIG.learning.generationSeconds && !round.won) { stepWorld(1 / 60); t += 1 / 60; }
        for (const d of dogs) { totals.set(d, totals.get(d) + d.score); d.score = 0; }
      }
      for (const d of dogs) d.score = totals.get(d);
      trainer.nextGeneration = next;
      window.roundSeed = SEED;
      next();
      return { generation: trainer.generation - 1, last: trainer.history[trainer.history.length - 1] };
    }, { SEED, LAYOUTS });
    if (g === 1 || g === 20) snapshots[g] = await page.evaluate(() => trainer.exportBest());
    process.stdout.write(`génération ${info.generation} : meilleur ${info.last.best}, moyenne ${info.last.mean} (${info.last.leader})\n`);
  }
  const trained = await page.evaluate(() => trainer.exportBest());
  const seconds = Math.round((Date.now() - started) / 1000);
  // Évaluation sans mutation, mêmes graines : génération 1 contre génération 20.
  const evaluate = (brain, seed) => page.evaluate(({ brain, seed }) => {
    trainer.setMode('observe');
    trainer.importBest(brain);
    const next = trainer.nextGeneration; trainer.nextGeneration = () => {}; // une manche, points conservés
    window.roundSeed = seed;
    newTrainingRound();
    CONFIG.learning.generationSeconds = 1e9; // une seule manche de 60 s, sans fin de génération
    let t = 0;
    while (t < 60 && !round.won) { stepWorld(1 / 60); t += 1 / 60; }
    const points = dogs.reduce((s, d) => s + d.score, 0);
    CONFIG.learning.generationSeconds = 60;
    trainer.nextGeneration = next;
    window.roundSeed = undefined;
    return { points, rentres: totalPenned(), total: herd.length, gagne: round.won, secondes: +t.toFixed(1) };
  }, { brain, seed });
  const evaluation = [];
  for (const seed of [101, 202, 303]) {
    evaluation.push({ graine: seed, generation1: await evaluate(snapshots[1], seed), generation20: await evaluate(snapshots[20], seed) });
  }
  const sum = (k, f) => evaluation.reduce((s, e) => s + e[k][f], 0);
  const summary = { pointsGeneration1: sum('generation1', 'points'), pointsGeneration20: sum('generation20', 'points'),
    rentresGeneration1: sum('generation1', 'rentres'), rentresGeneration20: sum('generation20', 'rentres') };
  const history = await page.evaluate(() => trainer.history);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify({ ...trained, meta: { saison: SEASON, chiens: DOGS, generations: GENERATIONS, graine: SEED,
    dispositions: LAYOUTS, dureeSecondes: seconds, date: new Date().toISOString().slice(0, 10), evaluation: summary } }) + '\n');
  fs.writeFileSync(REPORT, JSON.stringify({ saison: SEASON, chiens: DOGS, generations: GENERATIONS, dureeSecondes: seconds, history, evaluation, summary, errors }, null, 2) + '\n');
  console.log(JSON.stringify({ dureeSecondes: seconds, summary, evaluation, errors }, null, 1));
  await browser.close();
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
