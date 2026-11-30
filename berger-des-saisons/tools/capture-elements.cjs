// Vérification finale de la liste des éléments 3D : une capture par élément (verification/elements-3d/).
// Usage : PLAYWRIGHT_MODULE=<chemin de playwright> node tools/capture-elements.cjs
// Chaque vue place la caméra « photo » (bergerView.app.photo) sur l’élément ; l’interface est masquée.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const BASE = process.env.BERGER_BASE || 'http://127.0.0.1:5501/berger-des-saisons/';
const OUT = path.join(__dirname, '../verification/elements-3d');
fs.mkdirSync(OUT, { recursive: true });
const U = 0.04;

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errors = [], report = {};
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(BASE + 'version-3d/');
  await page.waitForFunction(() => window.bergerView && bergerView.app.ready, {}, { timeout: 120000 });
  const shot = async (name, pos, at, wait = 1200) => {
    await page.evaluate(({ pos, at }) => { bergerView.app.photo = { pos, at }; document.querySelector('#ui').classList.add('cinema'); }, { pos, at });
    await page.waitForTimeout(wait);
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    report[name] = true;
  };
  const play = async (season, extra = '') => {
    await page.evaluate(async ({ season, extra }) => { bergerView.app.photo = null; bergerView.action('menu'); await bergerView.action('play', season); eval(extra); }, { season, extra });
    await page.waitForTimeout(800);
  };
  const state = () => page.evaluate(() => bergerView.app.state);
  const centre = list => list.reduce((s, a) => [s[0] + a.x / list.length, s[1] + a.y / list.length], [0, 0]);

  // Printemps : troupeau (moutons, agneaux, bélier), chiens (contrôlé, leader couronné), herbe, enclos.
  await play('spring', "bergerView.api.setSetting('dogs.count', 4); for (const i of [1,2,3]) bergerView.api.setDogMode(i, 'ai'); bergerView.api.setSetting('learning.generationSeconds', 10);");
  await page.waitForTimeout(13000); // une génération : un leader est désigné
  await page.evaluate(() => { bergerView.app.paused = true; }); // positions figées pendant les captures
  let s = await state();
  const free = s.animals.filter(a => !a.penned);
  const [hx, hy] = centre(free.length ? free : s.animals);
  await shot('troupeau-moutons-agneaux-belier', [hx * U + 5, 4, hy * U + 7], [hx * U, 0, hy * U]);
  const ram = s.animals.find(a => a.kind === 'ram'), lamb = s.animals.find(a => a.kind === 'lamb');
  await shot('belier-cornes', [ram.x * U + 2, 1.6, ram.y * U + 2.5], [ram.x * U, 0.5, ram.y * U]);
  if (lamb) await shot('agneau', [lamb.x * U + 1.6, 1.2, lamb.y * U + 2], [lamb.x * U, 0.3, lamb.y * U]);
  s = await state();
  const leader = s.dogs.find(d => d.leader) || s.dogs[0];
  report.leader = s.dogs.filter(d => d.leader).map(d => d.name);
  await shot('chiens-leader-couronne', [leader.x * U + 3, 2.6, leader.y * U + 4], [leader.x * U, 0.4, leader.y * U]);
  const me = s.dogs.find(d => d.controlled);
  await shot('chien-controle-anneau', [me.x * U + 3, 3, me.y * U + 4], [me.x * U, 0.3, me.y * U]);
  await page.evaluate(() => { bergerView.app.paused = false; });
  await shot('montagnes-foret', [50, 4, 40], [50, 6, -30]);
  await shot('herbe-paturage', [24, 1.6, 22], [30, 0, 14]);
  await shot('enclos-porte-clotures', [18, 9, 26], [6, 0, 18.8]);
  await shot('village-eglise-cheminees', [56, 9, 42], [52, 2, 28], 2500);
  await shot('riviere-pont-murets', [52, 7, 52], [52, 0, 44.8]);
  await shot('rapides-cloture-est', [84, 6, 40], [89, 0, 30]);
  await shot('cerisiers-fleurs-plantes', [40, 5, 20], [46, 1, 14]);
  // Été : chemin, pont traversé, herbe dorée, abeilles.
  await play('summer', "bergerView.api.setSetting('dogs.count', 1);");
  await page.waitForTimeout(3000);
  await shot('ete-chemin-pont', [46, 10, 58], [52, 0, 46]);
  // Automne : loups (×8 pour les faire entrer), arbres roux, pluie et feuilles.
  await play('autumn', "bergerView.app.mode = 'train'; bergerView.app.local.speed = 8;");
  await page.waitForTimeout(6000);
  await page.evaluate(() => { bergerView.app.mode = 'play'; bergerView.app.local.speed = 1; });
  s = await state();
  report.loupsAutomne = s.wolves.length;
  await page.evaluate(() => { bergerView.app.paused = true; });
  if (s.wolves.length) { const w = s.wolves[0]; await shot('loup-automne', [w.x * U + 1.5, 4.5, w.y * U + 3], [w.x * U, 0.3, w.y * U]); }
  await page.evaluate(() => { bergerView.app.paused = false; });
  await shot('automne-arbres-pluie', [30, 6, 34], [40, 1, 22]);
  // Hiver : nuit, neige, rivière gelée, toits enneigés, pâturage vert, loup (yeux lumineux).
  await play('winter', "bergerView.app.mode = 'train'; bergerView.app.local.speed = 8;");
  await page.waitForTimeout(6500);
  await page.evaluate(() => { bergerView.app.mode = 'play'; bergerView.app.local.speed = 1; });
  s = await state();
  report.loupHiver = s.wolves.length;
  await page.evaluate(() => { bergerView.app.paused = true; });
  if (s.wolves.length) { const w = s.wolves[0]; await shot('loup-hiver-yeux', [w.x * U + 2.5, 1.8, w.y * U + 3.5], [w.x * U, 0.5, w.y * U]); }
  await page.evaluate(() => { bergerView.app.paused = false; });
  await shot('hiver-village-neige', [56, 9, 42], [52, 2, 28], 2500);
  await shot('hiver-paturage-vert-arc', [26, 14, 34], [24, 0, 20]);
  await shot('hiver-riviere-gelee', [40, 6, 52], [40, 0, 44.8]);
  report.erreurs = errors;
  fs.writeFileSync(path.join(OUT, 'elements.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 1));
  await browser.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
