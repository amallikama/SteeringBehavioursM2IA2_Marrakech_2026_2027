// Vérification dans un Chrome isolé ; dépendance Playwright fournie par l’environnement.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--autoplay-policy=no-user-gesture-required']
  });
  const results = [];
  const errors = [];
  const consoleMessages = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1200 } });
    page.on('pageerror', error => errors.push(String(error)));
    page.on('console', msg => {
      consoleMessages.push({ type: msg.type(), text: msg.text() });
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    await page.goto(process.env.BERGER_URL || 'http://127.0.0.1:5501/berger-des-saisons/');
    await page.waitForFunction(() => typeof ui !== 'undefined' && ui && frameCount > 5);
    assert.deepEqual(await page.evaluate(() => [width, height]), [1280, 720]);
    results.push('Canvas 1280 × 720, scripts et bibliothèques chargés.');

    const physics = await page.evaluate(() => {
      // Simulation déterministe en vrais p5.Vector, indépendante de la vitesse du navigateur.
      const test = new Vehicle(100, 100);
      const goal = createVector(700, 300);
      test.behaviors.add('arrive', () => test.arrive(goal, 0), 0.2);
      let maxForce = 0, maxSpeed = 0;
      for (let i = 0; i < 2000; i++) {
        test.applyBehaviors();
        maxForce = Math.max(maxForce, test.acc.mag());
        test.update();
        maxSpeed = Math.max(maxSpeed, test.vel.mag());
      }
      return { distance: test.pos.dist(goal), speed: test.vel.mag(), maxForce, maxSpeed };
    });
    assert(physics.distance < 0.1 && physics.speed < 0.01, JSON.stringify(physics));
    assert(physics.maxForce <= 0.2 + 1e-8 && physics.maxSpeed <= 4 + 1e-8);
    results.push({ test: 'Arrivée, arrêt et limites physiques sur 2000 images', ...physics });

    const manager = await page.evaluate(() => {
      const v = new Vehicle(100, 100);
      v.maxForce = 1;
      const m = v.behaviors;
      m.add('x', () => createVector(1, 0), 2).add('y', () => createVector(0, 1), 2);
      const force = m.getSteeringForce();
      const noApplication = v.acc.mag() === 0;
      m.deactivate('y').changeWeight('x', 0.3);
      const single = m.getSteeringForce();
      const save = m.save('__verification');
      m.changeWeight('x', 9).activate('y');
      const load = m.load('__verification');
      const restored = m.getBehavior('x').weight === 0.3 && !m.getBehavior('y').active;
      localStorage.setItem(CONFIG.storagePrefix + '__invalid', '{bad');
      const bad = m.load('__invalid');
      const unchanged = m.getBehavior('x').weight === 0.3;
      m.remove('y');
      const removed = !m.getBehavior('y');
      localStorage.removeItem(CONFIG.storagePrefix + '__verification');
      localStorage.removeItem(CONFIG.storagePrefix + '__invalid');
      return { force: [force.x, force.y, force.mag()], single: [single.x, single.y],
        noApplication, save: save.ok, load: load.ok, restored, bad: !bad.ok, unchanged, removed };
    });
    assert(Math.abs(manager.force[2] - 1) < 1e-8);
    assert.deepEqual(manager.single, [0.3, 0]);
    for (const k of ['noApplication','save','load','restored','bad','unchanged','removed']) assert(manager[k], k);
    results.push({ test: 'BehaviorManager : somme, limite, états, JSON et erreur atomique', ...manager });

    // Exécute chaque comportement importé avec des voisins et un obstacle valides.
    const library = await page.evaluate(() => {
      const v = new Vehicle(400, 350), other = new Vehicle(425, 360);
      v.vel.set(2, 0); other.vel.set(1, 0.5);
      const obstacles = [{ pos: createVector(470, 350), r: 24 }];
      const route = new Path();
      route.addPoint(100, 100); route.addPoint(900, 100); route.addPoint(900, 600); route.addPoint(100, 600);
      const calls = {
        seekOriginal: () => v.seekOriginal(other.pos), seek: () => v.seek(other.pos),
        flee: () => v.flee(other.pos), arrive: () => v.arrive(other.pos, 8),
        pursue: () => v.pursue(other), evade: () => v.evade(other),
        pursuePerfect: () => v.pursuePerfect(other), evadePerfect: () => v.evadePerfect(other),
        wander: () => v.wander(), follow: () => v.follow(route),
        avoid: () => v.avoid(obstacles, [v, other]), avoidCorrige: () => v.avoidCorrige(obstacles),
        boundaries: () => v.boundaries(0, 0, width, height, 25),
        separate: () => v.separate([v, other]), align: () => v.align([v, other]),
        separation: () => v.separation([v, other]), cohesion: () => v.cohesion([v, other]),
        flock: () => v.flock([v, other], obstacles)
      };
      const tested = [];
      for (const debug of [false, true]) {
        Vehicle.debug = debug;
        for (const [name, fn] of Object.entries(calls)) {
          const f = fn();
          if (!(f instanceof p5.Vector) || !Number.isFinite(f.x) || !Number.isFinite(f.y) || f.mag() > v.maxForce + 1e-8)
            throw new Error(name + ' : force invalide');
          tested.push(name + ':' + debug);
        }
      }
      Vehicle.debug = false;
      if (v.acc.mag() !== 0) throw new Error('Application prématurée de force');
      return tested;
    });
    assert.equal(library.length, 36);
    results.push('18 comportements exécutés avec et sans debug : 36 forces finies, bornées, aucune application prématurée.');

    const canvas = page.locator('canvas').first();
    const box = await canvas.boundingBox();
    await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.4);
    const targetCoords = await page.evaluate(() => [target.x, target.y]);
    assert(Math.abs(targetCoords[0] - 960) < 2 && Math.abs(targetCoords[1] - 288) < 2);
    await page.keyboard.press('d');
    assert(await page.evaluate(() => Vehicle.debug));
    assert(await page.locator('#debug').isChecked());
    await page.keyboard.press('d');
    await page.keyboard.down('Tab');
    assert(await page.evaluate(() => Vehicle.debug && !debugView.pinned));
    await page.keyboard.up('Tab');
    assert.equal(await page.evaluate(() => Vehicle.debug), false);
    await page.keyboard.press('p');
    const pos1 = await page.evaluate(() => [vehicle.pos.x, vehicle.pos.y]);
    await page.waitForTimeout(250);
    assert.deepEqual(await page.evaluate(() => [vehicle.pos.x, vehicle.pos.y]), pos1);
    await page.keyboard.press('r');
    assert.equal(await page.evaluate(() => paused), false);
    results.push('Souris, D + checkbox, TAB maintenu/relâché, pause et reprise par R vérifiés.');

    await page.getByRole('slider', { name: 'Arrivée', exact: true }).fill('0.7');
    await page.locator('#save').click();
    await page.getByRole('slider', { name: 'Arrivée', exact: true }).fill('0.1');
    await page.locator('#load').click();
    assert.equal(await page.evaluate(() => vehicle.behaviors.getBehavior('arrive').weight), 0.7);
    await page.locator('#arrive-active').uncheck();
    assert.equal(await page.evaluate(() => vehicle.behaviors.getBehavior('arrive').active), false);
    await page.locator('#arrive-active').check();
    await page.reload();
    await page.waitForFunction(() => typeof ui !== 'undefined' && ui);
    await page.locator('#load').click();
    assert.equal(await page.evaluate(() => vehicle.behaviors.getBehavior('arrive').weight), 0.7);
    results.push('Panneau : changement de poids, désactivation, sauvegarde puis restauration après rechargement.');

    await page.locator('summary').click();
    assert.equal(await page.locator('details').getAttribute('open'), null);
    await page.locator('summary').click();
    await page.locator('#debug').check();
    await page.keyboard.press('d');
    assert.equal(await page.evaluate(() => Vehicle.debug), false);
    assert.equal(await page.locator('#debug').isChecked(), false);
    await page.keyboard.press('d');
    assert(await page.evaluate(() => Vehicle.debug));
    results.push('D reste synchronisé après un clic sur la checkbox du panneau.');
    await page.screenshot({ path: path.join(__dirname, '../verification/etape-0-debug.png'), fullPage: true });
    await page.locator('#debug').uncheck();
    await page.screenshot({ path: path.join(__dirname, '../verification/etape-0.png'), fullPage: true });
    await page.setViewportSize({ width: 680, height: 1000 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    results.push('Accordéon, captures avec/sans debug et absence de débordement à 680 px.');
    assert.deepEqual(errors, []);
    const report = { date: '2026-11-24', results, errors, consoleMessages };
    fs.writeFileSync(path.join(__dirname, '../verification/browser-results.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
