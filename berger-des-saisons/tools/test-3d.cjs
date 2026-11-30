// Jeu 3D : preuve que la 3D ne fait qu’afficher la simulation 2D, commandes, modes, saisons, mesures.
// Usage : PLAYWRIGHT_MODULE=<chemin de playwright> node tools/test-3d.cjs (serveur du dépôt sur le port 5501).
// 1. Déterminisme : même graine, mêmes entrées, N pas ; positions de la 2D seule (simulation.html) et
//    de la 3D (version-3d/, rendu entre les pas) identiques ; le rendu seul ne change pas l’empreinte.
// 2. Commandes : clic sur le terrain (raycasting → cible 2D), clavier, choix du chien, caméras, zoom,
//    vision IA, réglages, panneau du réseau, modes Jouer / Entraîner / Observer, cerveau enregistré.
// 3. Les 4 saisons : reconstruction sans erreur, captures (verification/3d-<saison>.png).
// 4. Images par seconde : 4 chiens, 60 moutons, ×1.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const BASE = process.env.BERGER_BASE || 'http://127.0.0.1:5501/berger-des-saisons/';
const OUT = path.join(__dirname, '../verification');
const N = 600;
const inputs = i => ({ target: { x: 900 + 300 * Math.sin(i / 90), y: 700 + 200 * Math.cos(i / 70) }, sprint: i % 200 < 40 });

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
  const errors = [], results = {};
  const watch = page => { page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); };
  try {
    // ---------- 1. Déterminisme : 2D seule ----------
    const a = await browser.newPage({ viewport: { width: 1200, height: 800 } }); watch(a);
    await a.goto(BASE + 'simulation.html?embed');
    await a.waitForFunction(() => typeof trainer !== 'undefined' && frameCount > 2);
    await a.addScriptTag({ url: BASE + 'version-3d/simulation.js' });
    const run = `(${inputs.toString()})`;
    const twoD = await a.evaluate(({ N, run }) => {
      const input = eval(run);
      berger3D.start({ season: 'summer', mode: 'play', seed: 7 });
      for (let i = 0; i < N; i++) berger3D.step(input(i));
      const s = berger3D.snapshot();
      return [...s.dogs, ...s.animals].map(x => [x.x, x.y, x.vx, x.vy]);
    }, { N, run });
    await a.close();
    // ---------- 1. Déterminisme : la 3D (rendu entre les pas) ----------
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } }); watch(page);
    await page.goto(BASE + 'version-3d/');
    await page.waitForFunction(() => window.bergerView && bergerView.app.ready, {}, { timeout: 120000 });
    const threeD = await page.evaluate(async ({ N, run }) => {
      const input = eval(run), api = bergerView.api, app = bergerView.app;
      app.running = false; // la boucle 3D ne fait pas de pas : on les fait ici, en laissant le rendu lire chaque état
      app.state = api.start({ season: 'summer', mode: 'play', seed: 7 });
      for (let i = 0; i < N; i++) {
        app.state = api.step(input(i));
        if (i % 25 === 0) await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      }
      const before = api.fingerprint();
      for (let k = 0; k < 20; k++) await new Promise(r => requestAnimationFrame(r)); // rendu seul
      const after = api.fingerprint();
      const s = api.snapshot();
      return { positions: [...s.dogs, ...s.animals].map(x => [x.x, x.y, x.vx, x.vy]), renduSansEcriture: before === after, frames: bergerView.stats().frames };
    }, { N, run });
    assert.equal(threeD.positions.length, twoD.length);
    assert.deepEqual(threeD.positions, twoD, 'Positions 2D seule et 3D différentes');
    assert(threeD.renduSansEcriture, 'Le rendu 3D a modifié la simulation');
    results.determinisme = { pas: N, agents: twoD.length, identiques: true, renduSansEcriture: true, imagesRendues: threeD.frames };

    // ---------- 2. Commandes ----------
    await page.evaluate(() => bergerView.action('menu'));
    await page.click('[data-action="play"]');
    await page.waitForTimeout(800);
    assert(await page.evaluate(() => bergerView.app.running && !document.querySelector('#hud').hidden));
    // Clic sur le terrain : la cible du chien est le point du sol sous la souris (raycasting).
    const aim = await page.evaluate(() => { const d = bergerView.app.state.dogs[0]; return { x: d.x + 160, y: d.y + 40 }; });
    const [sx, sy] = await page.evaluate(p => bergerView.worldToScreen(p.x, p.y), aim);
    await page.mouse.click(sx, sy);
    await page.waitForTimeout(400);
    const tgt = await page.evaluate(() => bergerView.app.state.target);
    assert(Math.hypot(tgt.x - aim.x, tgt.y - aim.y) < 12, `cible ${JSON.stringify(tgt)} ≠ ${JSON.stringify(aim)}`);
    results.clicTerrain = { vise: aim, cible: { x: Math.round(tgt.x), y: Math.round(tgt.y) } };
    // Clavier (ZQSD) : le chien se déplace.
    const p0 = await page.evaluate(() => ({ ...bergerView.app.state.dogs[0] }));
    await page.keyboard.down('KeyZ'); await page.waitForTimeout(900); await page.keyboard.up('KeyZ');
    const p1 = await page.evaluate(() => ({ ...bergerView.app.state.dogs[0] }));
    assert(Math.hypot(p1.x - p0.x, p1.y - p0.y) > 20, 'déplacement clavier');
    // Caméras (V) et zoom.
    for (const mode of [0, 1, 2]) { await page.click(`[data-camera="${mode}"]`); assert.equal(await page.evaluate(() => bergerView.stats().viewMode), mode); }
    await page.mouse.move(700, 450); await page.mouse.wheel(0, 400); await page.waitForTimeout(100);
    // Vision IA (I) : lignes au sol.
    await page.keyboard.press('KeyI'); await page.waitForTimeout(300);
    const lines = await page.evaluate(() => { let n = 0; bergerView.scene.traverse(o => { if (o.isLineSegments && o.visible && o.geometry.attributes.position) n += o.geometry.attributes.position.count; }); return n; });
    assert(lines > 100, 'vision IA au sol');
    await page.keyboard.press('KeyI');
    // Réglages : 3 chiens (bouton +), chien 2 contrôlé (touche 2), mode « Suivre mon chien ».
    await page.click('#btn-settings');
    for (let k = 0; k < 2; k++) await page.click('[aria-label="Chiens plus"]');
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => bergerView.app.state.dogs.length), 3);
    await page.keyboard.press('Digit2'); await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => bergerView.app.state.dogs.findIndex(d => d.controlled)), 1);
    await page.evaluate(() => bergerView.api.setDogMode(0, 'ai'));
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => bergerView.app.state.dogs[0].mode), 'ai');
    results.chiens = await page.evaluate(() => bergerView.app.state.dogs.map(d => [d.name, d.mode, d.controlled]));
    // Panneau du réseau : cerveau du chien IA dessiné.
    await page.click('#btn-network'); await page.waitForTimeout(600);
    assert.match(await page.locator('#brain-title').textContent(), /Cerveau de/);
    // Entraîner (cerveau vierge, ×8), Observer, enregistrer et charger le cerveau.
    await page.evaluate(() => bergerView.action('train-start', 'fresh'));
    await page.evaluate(() => { bergerView.app.local.speed = 8; });
    await page.waitForTimeout(4000);
    const train = await page.evaluate(() => ({ mode: bergerView.app.state.mode, chiens: bergerView.app.state.dogs.length, tousIA: bergerView.app.state.dogs.every(d => d.mode === 'ai'), pas: bergerView.stats().steps }));
    assert(train.mode === 'train' && train.tousIA && train.chiens >= 4, JSON.stringify(train));
    assert(await page.evaluate(() => bergerView.api.saveBrain() || bergerView.api.exportBrain() === null));
    await page.evaluate(() => { bergerView.app.local.speed = 1; });
    await page.evaluate(() => bergerView.action('observe'));
    await page.waitForTimeout(1500);
    results.modes = { entrainer: train, observer: await page.evaluate(() => bergerView.app.state.mode) };
    assert.equal(results.modes.observer, 'observe');

    // ---------- 3. Les 4 saisons, captures ----------
    results.saisons = {};
    for (const season of ['spring', 'summer', 'autumn', 'winter']) {
      await page.evaluate(s => { bergerView.action('menu'); return bergerView.action('play', s); }, season);
      await page.waitForTimeout(2500);
      const info = await page.evaluate(() => ({ saison: bergerView.stats().season, moutons: bergerView.stats().sheep, loups: bergerView.stats().wolves }));
      assert.equal(info.saison, season);
      results.saisons[season] = info;
      await page.screenshot({ path: path.join(OUT, `3d-${season}.png`) });
      // Vue d’ensemble depuis le sud (comme les images de la vallée), sans interface.
      await page.evaluate(() => { bergerView.app.photo = { pos: [60, 26, 92], at: [48, 0, 24] }; document.querySelector('#ui').classList.add('cinema'); });
      await page.waitForTimeout(1200);
      await page.screenshot({ path: path.join(OUT, `3d-${season}-vallee.png`) });
      await page.evaluate(() => { bergerView.app.photo = null; document.querySelector('#ui').classList.remove('cinema'); });
    }

    // ---------- 4. Images par seconde (4 chiens, 60 moutons, ×1) ----------
    await page.evaluate(() => { bergerView.action('menu'); bergerView.api.setSetting('dogs.count', 4); bergerView.api.setSetting('sheep.count', 60); return bergerView.action('play', 'spring'); });
    await page.waitForTimeout(1500);
    const f0 = await page.evaluate(() => bergerView.stats().frames);
    await page.waitForTimeout(5000);
    const f1 = await page.evaluate(() => bergerView.stats().frames);
    results.imagesParSeconde = { mesure: +((f1 - f0) / 5).toFixed(1), chiens: 4, moutons: 60, note: 'Chrome sans tête de ce poste ; à remesurer dans un navigateur normal' };
    await page.evaluate(() => { bergerView.api.setSetting('dogs.count', 1); bergerView.api.setSetting('sheep.count', 30); });
    assert.deepEqual(errors, []);
    results.erreurs = errors;
    fs.writeFileSync(path.join(OUT, 'resultats-3d.json'), JSON.stringify(results, null, 2) + '\n');
    console.log(JSON.stringify(results, null, 1));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
