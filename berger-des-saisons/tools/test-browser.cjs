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
  const shots = []; // [fichier, image] des captures, écrites à la fin.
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
    // « ?test » : clés localStorage à part (records et réglages), jamais celles du joueur. Le profil
    // Chrome de Playwright est de toute façon temporaire et isolé du navigateur habituel.
    await page.goto(process.env.BERGER_URL || 'http://127.0.0.1:5501/berger-des-saisons/simulation.html?test'); // simulation 2D
    await page.waitForFunction(() => typeof ui !== 'undefined' && ui && frameCount > 5);
    assert.deepEqual(await page.evaluate(() => [CONFIG.world.width, CONFIG.world.height]), [2560, 1440]);
    // Objectif B : canvas plein écran (taille de la fenêtre), monde dans CONFIG.world, vu par la caméra.
    assert.deepEqual(await page.evaluate(() => [width, height]), [1440, 1200]);
    results.push('Monde 2560 × 1440 (CONFIG.world, vallée), canvas plein écran, scripts et bibliothèques chargés.');
    // Étape 9 : sans « ?saison », l’accueil couvre le pré ; Espace n’y démarre rien ; la touche 1 lance le printemps.
    const welcomeFirst = await page.evaluate(() => ({ accueil: !document.getElementById('welcome').hidden, carte: !document.getElementById('intro').hidden, started }));
    assert.deepEqual(welcomeFirst, { accueil: true, carte: false, started: false });
    await page.keyboard.press('Space');
    assert.equal(await page.evaluate(() => started), false);
    await page.keyboard.press('1');
    await page.waitForTimeout(1000); // fin du fondu d’entrée
    results.push({ test: 'Accueil au chargement (sans « ?saison ») ; Espace n’y démarre rien ; touche 1 : carte du printemps', ...welcomeFirst });
    // Étape 5 : carte de départ visible, simulation et chronomètre figés jusqu’à « Commencer ».
    const intro = await page.evaluate(async () => {
      const f0 = frameCount, x0 = ram.pos.x, t0 = round.elapsed;
      await new Promise(r => setTimeout(r, 400));
      return { carteVisible: !document.getElementById('intro').hidden, titre: document.getElementById('intro-title').textContent,
        objectif: document.getElementById('intro-objective').textContent, imagesDessinees: frameCount - f0,
        simulationFigee: ram.pos.x === x0 && round.elapsed === t0 };
    });
    assert(intro.carteVisible && intro.simulationFigee && intro.imagesDessinees > 5, JSON.stringify(intro));
    assert.equal(intro.titre, 'Printemps');
    assert(await page.evaluate(() => round.storageKey.endsWith('.test') && CONFIG.storagePrefix.includes('.test.')));
    shots.push([path.join(__dirname, '../verification/etape-5-depart.png'), await page.screenshot({ fullPage: true })]);
    await page.keyboard.press('Space');
    const afterStart = await page.evaluate(async () => {
      const t0 = round.elapsed;
      await new Promise(r => setTimeout(r, 400));
      return { started, carteMasquee: document.getElementById('intro').hidden, chronoAvance: round.elapsed > t0, ondes: waves.length,
        panneauReplie: !document.getElementById('controls').open };
    });
    assert.deepEqual(afterStart, { started: true, carteMasquee: true, chronoAvance: true, ondes: 0, panneauReplie: true });
    results.push({ test: 'Carte de départ du printemps : objectif affiché, simulation figée ; Espace démarre (sans aboyer), le chronomètre avance', ...intro });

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
        boundaries: () => v.boundaries(0, 0, CONFIG.world.width, CONFIG.world.height, 25),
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
    const circleDiameter = await page.evaluate(() => {
      const original = window.circle, calls = [];
      window.circle = (...args) => { calls.push(args); };
      try {
        Vehicle.debug = true;
        const v = new Vehicle(10, 10);
        v.rayonZoneDeFreinage = 123;
        v.arrive(createVector(200, 200), 0);
      } finally { window.circle = original; Vehicle.debug = false; }
      return calls[0][2];
    });
    assert.equal(circleDiameter, 123); // seek du dossier 3 restauré à l’identique : circle(…, rayonZoneDeFreinage)
    results.push('Cercle de freinage : dessin du cours restauré à l’identique (diamètre = rayonZoneDeFreinage), calcul de force conservé.');

    results.push('18 comportements exécutés avec et sans debug : 36 forces finies, bornées, aucune application prématurée.');

    // Souris → monde (MODIF de la caméra) : la cible est le point du monde sous la souris, et
    // toScreen(toWorld(p)) = p. Pause : la caméra ne bouge pas pendant la mesure.
    const canvas = page.locator('canvas').first();
    const box = await canvas.boundingBox();
    const expected = await page.evaluate(() => { paused = true; const w = cam.toWorld(width * 0.75, height * 0.4); return [w.x, w.y, ...cam.toScreen(w.x, w.y)]; });
    assert(Math.abs(expected[2] - 1440 * 0.75) < 1e-6 && Math.abs(expected[3] - 1200 * 0.4) < 1e-6);
    await page.mouse.move(box.x + 1440 * 0.75, box.y + 1200 * 0.4);
    const targetCoords = await page.evaluate(() => { paused = false; return [target.x, target.y]; });
    assert(Math.abs(targetCoords[0] - expected[0]) < 2 && Math.abs(targetCoords[1] - expected[1]) < 2, JSON.stringify([targetCoords, expected]));
    await page.keyboard.press('d');
    assert(await page.evaluate(() => Vehicle.debug));
    assert(await page.locator('#debug').isChecked());
    await page.keyboard.press('d');
    await page.keyboard.down('Tab');
    assert(await page.evaluate(() => Vehicle.debug && !debugView.pinned));
    await page.keyboard.up('Tab');
    assert.equal(await page.evaluate(() => Vehicle.debug), false);
    await page.keyboard.press('p');
    const pos1 = await page.evaluate(() => [dog.pos.x, dog.pos.y]);
    await page.waitForTimeout(250);
    assert.deepEqual(await page.evaluate(() => [dog.pos.x, dog.pos.y]), pos1);
    await page.keyboard.press('r');
    assert.equal(await page.evaluate(() => paused), false);
    await page.evaluate(() => { const d = document.getElementById('controls'); const was = d.open; startRound(); d.open = was; }); // « Commencer » sans changer l’état du panneau pour la suite du test
    results.push('Souris, D + checkbox, TAB maintenu/relâché, pause et reprise par R vérifiés.');
    const endurance = await page.evaluate(() => {
      const test = new Dog(200, 200, createVector(700, 200));
      test.prepare(1, true);
      const sprintSpeed = test.maxSpeed, afterOneSecond = test.endurance;
      for (let i = 0; i < 181; i++) test.prepare(1 / 60, true);
      const exhausted = test.exhausted && !test.sprinting && test.maxSpeed === CONFIG.dog.maxSpeed;
      for (let i = 0; i < 360; i++) test.prepare(1 / 60, true);
      const staysLocked = !test.sprinting;
      test.prepare(1 / 60, false);
      test.prepare(1 / 60, true);
      return { sprintSpeed, afterOneSecond, exhausted, staysLocked, rearmed: test.sprinting };
    });
    assert.equal(endurance.sprintSpeed, 7.2);
    assert.equal(endurance.afterOneSecond, 0.75);
    const race = await page.evaluate(() => {
      const distances = [], speeds = [];
      for (const sprint of [false, true]) {
        // Ligne dégagée du pâturage du nord (vallée) : ni enclos, ni arbre, ni maison.
        const runner = new Dog(500, 520, createVector(1500, 520));
        for (let frame = 0; frame < 60; frame++) {
          runner.prepare(1 / 60, sprint); runner.applyBehaviors(); runner.update();
        }
        distances.push(runner.pos.x - 500); speeds.push(runner.vel.mag());
      }
      return { distances, speeds };
    });
    assert(race.distances[1] > race.distances[0] * 1.3);
    assert(race.speeds[0] <= 4 && race.speeds[1] <= 7.2 + 1e-8);
    results.push({ test: 'Sprint : déplacement réel plus rapide, vitesses bornées', ...race });

    for (const key of ['exhausted', 'staysLocked', 'rearmed']) assert(endurance[key], key);
    await page.keyboard.down('Shift');
    await page.waitForTimeout(300);
    const stamina = await page.evaluate(() => dog.endurance);
    assert(stamina < 1 && await page.evaluate(() => dog.sprinting));
    await page.keyboard.press('p');
    const pausedStamina = await page.evaluate(() => dog.endurance);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => dog.endurance), pausedStamina);
    await page.keyboard.up('Shift');
    await page.keyboard.press('p');
    await page.waitForTimeout(180);
    assert(await page.evaluate(() => dog.endurance) > pausedStamina);
    results.push({ test: 'Sprint réel Maj, pause de la réserve, épuisement, récupération et réarmement', ...endurance });

    const fear = await page.evaluate(() => {
      const leader = new Dog(0, 100, createVector(0, 100));
      const animals = [];
      const s = new Sheep(35, 100, leader, animals);
      animals.push(s);
      s.vel.set(0, 0);
      s.prepare();
      const near = s.fleeDog().mag(), nearActive = s.behaviors.getBehavior('flee').active;
      s.pos.x = 105; s.prepare();
      const far = s.fleeDog().mag();
      s.pos.x = 141; s.prepare();
      const off = !s.behaviors.getBehavior('flee').active;
      s.pos.set(35, 100); s.vel.set(0, 0);
      for (const name of ['separation','align','cohesion','boundaries']) s.behaviors.deactivate(name);
      const start = s.pos.dist(leader.pos);
      for (let i = 0; i < 20; i++) { s.prepare(); s.applyBehaviors(); s.update(); }
      return { near, far, nearActive, off, away: s.pos.dist(leader.pos) > start };
    });
    assert(Math.abs(fear.near / fear.far - 3) < 1e-8);
    assert(fear.nearActive && fear.off && fear.away);
    results.push({ test: 'Fuite proportionnelle, activation par distance et éloignement du chien', ...fear });

    const simulation = await page.evaluate(() => {
      // Soixante moutons, mêmes états perçus, sans déplacement séquentiel pendant le calcul.
      // Vallée : confinement mesuré par rapport à la partie praticable (CONFIG.valley.field).
      const [fx, fy, fw, fh] = Valley.fieldRect();
      // Même disposition que sur l’ancienne carte : le chien à gauche du troupeau, qui fuit vers l’est
      // (environ 600 px de pré devant lui), dans le pâturage du nord.
      const leader = new Dog(fx + 980, fy + 165, createVector(fx + 980, fy + 165));
      const animals = [];
      randomSeed(1234);
      for (let i = 0; i < 60; i++) {
        const animal = new Sheep(fx + 1300 + (i % 10) * 28, fy + 80 + Math.floor(i / 10) * 34, leader, animals);
        // p5.Vector.random2D utilise Math.random : cap explicite pour une recette reproductible.
        animal.vel.set(Math.cos(i * 2.399963), Math.sin(i * 2.399963));
        animals.push(animal);
      }
      let outside = 0, maxExcursion = 0, maxSpeed = 0, minPairDistance = Infinity;
      for (let frame = 0; frame < 3600; frame++) {
        for (const a of animals) a.prepare();
        for (const a of animals) a.applyBehaviors();
        for (const a of animals) {
          a.update();
          if (!Number.isFinite(a.pos.x + a.pos.y + a.vel.x + a.vel.y)) throw new Error('État non fini');
          maxSpeed = Math.max(maxSpeed, a.vel.mag());
          if (a.pos.x < fx || a.pos.x > fx + fw || a.pos.y < fy || a.pos.y > fy + fh) outside++;
          const e = Math.max(fx - a.pos.x, a.pos.x - fx - fw, fy - a.pos.y, a.pos.y - fy - fh);
          if (e > maxExcursion) { maxExcursion = e; window.__pire = { x: a.pos.x | 0, y: a.pos.y | 0, frame, actifs: [...a.behaviors.entries.values()].filter(b => b.active).map(b => b.name) }; }
        }
        for (let i = 0; i < animals.length; i++) for (let j = i + 1; j < animals.length; j++)
          minPairDistance = Math.min(minPairDistance, animals[i].pos.dist(animals[j].pos));
      }
      // Test spécifique du retour original de boundaries près du bord gauche.
      const border = new Sheep(fx + 2, fy + 400, leader, animals);
      border.vel.set(-2, 0);
      const boundary = border.boundaries(fx, fy, fw, fh, 25);
      return { outside, maxExcursion, finalOutside: animals.filter(a => a.pos.x < fx || a.pos.x > fx + fw || a.pos.y < fy || a.pos.y > fy + fh).length, maxSpeed, minPairDistance, boundary: [boundary.x, boundary.y] };
    });
    assert(simulation.maxSpeed <= 1.8 + 1e-8);
    assert(simulation.minPairDistance > 0);
    assert(simulation.maxExcursion < 25, JSON.stringify(simulation) + JSON.stringify(await page.evaluate(() => window.__pire)));
    assert.equal(simulation.finalOutside, 0);
    assert(simulation.boundary[0] > 0);
    results.push({ test: '60 moutons × 3600 images : stabilité, proximité, limites et confinement original', ...simulation });


    await page.locator('summary').click();
    const overlay = await page.evaluate(() => {
      const c = document.querySelector('#terrain').getBoundingClientRect();
      const p = document.querySelector('#controls').getBoundingClientRect();
      return { inside: p.top > c.top && p.bottom < c.bottom,
        position: getComputedStyle(document.querySelector('#controls')).position,
        background: getComputedStyle(document.querySelector('#controls')).backgroundColor };
    });
    assert(overlay.inside && overlay.position === 'absolute');
    const savedTarget = await page.evaluate(() => [target.x, target.y]);
    await page.getByRole('slider', { name: 'Moutons', exact: true }).fill('60');
    assert.equal(await page.evaluate(() => sheep.length), 60);
    await page.getByRole('slider', { name: 'Moutons', exact: true }).fill('10');
    assert.equal(await page.evaluate(() => sheep.length), 10);
    await page.getByRole('slider', { name: 'Moutons', exact: true }).fill('40');
    // Pause : le cerveau des moutons (ai/neuroEvolution.js) module flee à chaque décision ; on vérifie
    // ici les poids posés par le panneau, l’enregistrement et la restauration, sans pas de simulation.
    await page.evaluate(() => { paused = true; });
    await page.getByRole('slider', { name: 'Fuite', exact: true }).fill('4.2');
    assert(await page.evaluate(() => sheep.every(s => s.behaviors.getBehavior('flee').weight === 4.2)));
    await page.getByRole('slider', { name: 'Rayon de peur', exact: true }).fill('180');
    assert.equal(await page.evaluate(() => CONFIG.sheep.fearRadius), 180);
    await page.getByRole('slider', { name: 'Rayon de peur', exact: true }).fill('140'); // valeur par défaut, pour les tests suivants
    await page.locator('#controls').hover();
    assert.deepEqual(await page.evaluate(() => [target.x, target.y]), savedTarget);
    results.push({ test: 'Panneau superposé, population 10/40/60, poids et rayon en direct, souris isolée', ...overlay });
    await page.getByRole('slider', { name: 'Arrivée', exact: true }).fill('0.7');
    await page.locator('#save').click();
    await page.getByRole('slider', { name: 'Arrivée', exact: true }).fill('0.1');
    // Le troupeau est enregistré avec le chien : la fuite à 4.2 doit revenir sur tous les moutons.
    await page.getByRole('slider', { name: 'Fuite', exact: true }).fill('1');
    await page.locator('#load').click();
    assert.equal(await page.evaluate(() => dog.behaviors.getBehavior('arrive').weight), 0.7);
    assert(await page.evaluate(() => CONFIG.flockWeights.flee === 4.2 &&
      sheep.every(s => s.behaviors.getBehavior('flee').weight === 4.2)));
    await page.evaluate(() => { paused = false; });
    await page.locator('#arrive-active').uncheck();
    assert.equal(await page.evaluate(() => dog.behaviors.getBehavior('arrive').active), false);
    await page.locator('#arrive-active').check();
    await page.reload();
    await page.waitForFunction(() => typeof ui !== 'undefined' && ui);
    await page.evaluate(() => { const d = document.getElementById('controls'); const was = d.open; startRound(); d.open = was; }); // « Commencer » sans changer l’état du panneau pour la suite du test
    await page.evaluate(() => { paused = true; }); // sans pas de simulation : le cerveau des moutons module flee
    await page.locator('summary').click();
    await page.locator('#load').click();
    assert.equal(await page.evaluate(() => dog.behaviors.getBehavior('arrive').weight), 0.7);
    assert(await page.evaluate(() => sheep.every(s => s.behaviors.getBehavior('flee').weight === 4.2)));
    // Un mouton ajouté après la restauration reprend les poids restaurés.
    await page.getByRole('slider', { name: 'Moutons', exact: true }).fill('60');
    assert(await page.evaluate(() => sheep.length === 60 && sheep[59].behaviors.getBehavior('flee').weight === 4.2));
    await page.evaluate(() => { paused = false; });
    results.push('Panneau : poids du chien et du troupeau enregistrés, restaurés, y compris après rechargement et pour les moutons ajoutés.');

    await page.locator('summary').click();
    assert.equal(await page.locator('details').getAttribute('open'), null);
    await page.locator('summary').click();
    await page.getByRole('slider', { name: 'Moutons', exact: true }).fill('60');
    const performance = await page.evaluate(async () => {
      const intervals = [];
      let last = window.performance.now();
      for (let i = 0; i < 120; i++) {
        const now = await new Promise(requestAnimationFrame);
        if (i >= 20) intervals.push(now - last);
        last = now;
      }
      const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      return { sheep: sheep.length, fps: 1000 / mean, frames: intervals.length };
    });
    results.push({ test: 'Mesure du rendu normal à 60 moutons (headless)', ...performance });
    await page.getByRole('slider', { name: 'Moutons', exact: true }).fill('30');
    await page.locator('#debug').check();
    await page.keyboard.press('d');
    assert.equal(await page.evaluate(() => Vehicle.debug), false);
    assert.equal(await page.locator('#debug').isChecked(), false);
    await page.keyboard.press('d');
    assert(await page.evaluate(() => Vehicle.debug));
    results.push('D reste synchronisé après un clic sur la checkbox du panneau.');
    // Étiquettes : rien pour un mouton loin du chien, « fuite » quand la fuite domine.
    const labels = await page.evaluate(() => {
      const s = sheep[0];
      const savedDog = dog.pos.copy();
      // Le mouton est posé sur sa place derrière le bélier, sans fleur : hors du cercle avant du bélier,
      // sinon l’écart devant le bélier peut dominer (mouton courageux) et le test dépendrait du hasard.
      s.releaseFlower(); s.canGraze = false;
      // Poids de base (le cerveau du mouton, ai/neuroEvolution.js, les module entre ×0,5 et ×1,5).
      for (const [name, w] of Object.entries(CONFIG.flockWeights)) if (s.behaviors.getBehavior(name)) s.behaviors.changeWeight(name, w);
      const savedPos = s.pos.copy();
      const slot = ram.getFormationSlot(0, 1.5);
      s.pos.set(slot.x, slot.y);
      dog.pos.set(s.pos.x + 12, s.pos.y);
      s.prepare(); s.behaviors.getSteeringForce();
      const near = s.debugLabels();
      const nearForces = [...s.behaviors.lastForces].map(([k, v]) => [k, +v.mag().toFixed(3)]).concat([['peur', s.fear], ['chien', s.dog === dog]]);
      // Loin du chien, toujours sur la place derrière le bélier.
      dog.pos.set(s.pos.x + CONFIG.sheep.fearRadius + 50, s.pos.y);
      s.prepare(); s.behaviors.getSteeringForce();
      const far = s.debugLabels();
      dog.pos.set(savedDog.x, savedDog.y);
      s.pos.set(savedPos.x, savedPos.y);
      return { near, far, dogLabels: debugView.activeLabels(dog), nearForces };
    });
    assert.deepEqual(labels.near, ['fuite'], JSON.stringify(labels));
    assert.deepEqual(labels.far, []);
    assert(labels.dogLabels.includes('arrive'));
    results.push({ test: 'Étiquettes de la vision IA : mouton seulement en fuite dominante, chien inchangé', ...labels });

    // ---------------- Étape 2 : bélier, agneaux, enclos, manche ----------------
    const follow = await page.evaluate(() => {
      restart();
      dog.pos.set(2100, 1400); target.set(2100, 1400);
      // Fleurs garées hors du pré : on mesure le suivi seul (le broutage, étape 3, le suspend).
      for (const f of flowers) f.pos.set(-500, -500);
      // Les murs ne sont pas solides avant l’étape 3 : le bélier peut entrer seul dans l’enclos en
      // errant et y entraîner le troupeau. Pour isoler le suivi, la détection est coupée 20 s.
      // Le cercle d’entrée (finition) est coupé aussi : il enverrait au fond de l’enclos les moutons
      // amenés devant la porte par le bélier, au lieu de mesurer leur suivi.
      const contains = enclosure.contains, inEntry = enclosure.inEntry;
      enclosure.contains = () => false;
      enclosure.inEntry = () => false;
      let ramOutside = 0;
      for (let i = 0; i < 1200; i++) {
        stepWorld(1 / 60);
        if (ram.pos.x < 0 || ram.pos.x > CONFIG.world.width || ram.pos.y < 0 || ram.pos.y > CONFIG.world.height) ramOutside++;
      }
      enclosure.contains = contains;
      enclosure.inEntry = inEntry;
      const free = sheep.filter(s => !s.penned);
      const d = free.map(s => s.pos.dist(ram.pos));
      return {
        moyenneAuBelier: Math.round(d.reduce((a, b) => a + b, 0) / d.length),
        suiveurs: free.filter(s => s.behaviors.getBehavior('followLeader').active ||
          s.behaviors.getBehavior('evadeFront').active || s.behaviors.getBehavior('graze').active).length,
        brouteurs: free.filter(s => s.behaviors.getBehavior('graze').active).length,
        libres: free.length, ramOutside,
        belierSansSuivi: !ram.behaviors.getBehavior('followLeader') && !!ram.behaviors.getBehavior('wander')
      };
    });
    assert.equal(follow.suiveurs, follow.libres);
    // 200 px depuis l’étape 4 : les paresseux suivent à × 0,6 et marchent à × 0,7.
    assert(follow.moyenneAuBelier < 200, JSON.stringify(follow));
    assert.equal(follow.ramOutside, 0);
    assert(follow.belierSansSuivi);
    results.push({ test: 'Suivi du bélier (20 s sans chien) : tous les moutons libres suivent sa place ou s’écartent', ...follow });

    const front = await page.evaluate(() => {
      // Règle du soldat copiée : dans le cercle avant => evadeFront, sinon followLeader.
      const s = sheep[1];
      s.releaseFlower(); s.canGraze = false; // isole la règle du soldat du broutage (étape 3)
      const center = ram.getFrontExclusionCenter();
      const side = createVector(-Math.sin(ram.moveDirectionAngle), Math.cos(ram.moveDirectionAngle)).mult(20);
      s.pos.set(center.x + side.x, center.y + side.y);
      s.prepare();
      const inFront = { evade: s.behaviors.getBehavior('evadeFront').active,
        follow: s.behaviors.getBehavior('followLeader').active,
        awayFromCenter: s.evadeFrontForce.dot(p5.Vector.sub(s.pos, center)) > 0 };
      const slot = ram.getFormationSlot(0, 1.5);
      s.pos.set(slot.x + 30, slot.y);
      s.prepare();
      const behind = { evade: s.behaviors.getBehavior('evadeFront').active,
        follow: s.behaviors.getBehavior('followLeader').active };
      return { inFront, behind, slotDistance: Math.round(ram.pos.dist(slot)) };
    });
    assert.deepEqual(front.inFront, { evade: true, follow: false, awayFromCenter: true });
    assert.deepEqual(front.behind, { evade: false, follow: true });
    assert.equal(front.slotDistance, 48);
    results.push({ test: 'Cercle avant du bélier : commutation evadeFront / followLeader, place à 48 px derrière lui', ...front });

    const lambCheck = await page.evaluate(() => {
      restart();
      dog.pos.set(40, 40); target.set(40, 40);
      const ds = [];
      const contains = enclosure.contains, inEntry = enclosure.inEntry; // Cercle d’entrée coupé aussi.
      enclosure.contains = () => false;
      enclosure.inEntry = () => false;
      for (let i = 0; i < 900; i++) {
        stepWorld(1 / 60);
        if (i > 300 && i % 30 === 0) for (const l of lambs) ds.push(l.pos.dist(l.mother.pos));
      }
      enclosure.contains = contains;
      enclosure.inEntry = inEntry;
      ds.sort((a, b) => a - b);
      return { agneaux: lambs.length, mediane: Math.round(ds[ds.length >> 1]), d: CONFIG.lamb.distance };
    });
    assert.equal(lambCheck.agneaux, 4);
    assert(lambCheck.mediane < 40, JSON.stringify(lambCheck));
    results.push({ test: 'Agneaux : arrive(mère.pos, d = 20), distance médiane à la mère', ...lambCheck });

    const pen = await page.evaluate(() => {
      restart();
      dog.pos.set(40, 40); target.set(40, 40);
      const s = sheep[0];
      s.pos.set(enclosure.x + enclosure.w / 2, enclosure.y + enclosure.h / 2);
      stepWorld(1 / 60);
      const actifs = [...s.behaviors.entries.values()].filter(b => b.active).map(b => b.name);
      for (let i = 0; i < 900; i++) stepWorld(1 / 60);
      ui.update(false); // Le HUD est rafraîchi par draw() ; ici la simulation tourne hors de draw.
      return { penned: s.penned, actifs, distancePlace: +s.pos.dist(s.place).toFixed(2),
        compteur: enclosure.pennedCount(), hud: document.getElementById('count').textContent };
    });
    assert(pen.penned);
    assert.deepEqual(pen.actifs, ['place']);
    assert(pen.distancePlace < 3, JSON.stringify(pen));
    assert(pen.compteur >= 1);
    results.push({ test: 'Commutation à l’entrée de l’enclos : seul « place » reste actif, l’animal rejoint sa place', ...pen });

    // Jouabilité avec un chien « berger » scripté : il amène l’animal libre le plus éloigné devant la
    // porte, puis le pousse dedans. Victoires et temps : mesure indicative (issue aléatoire). Entrées
    // par un mur : doivent rester à 0 grâce à la contrainte de collision des piquets.
    const jouabilite = await page.evaluate(() => {
      const manches = [];
      for (let t = 0; t < 3; t++) {
        restart(); dog.pos.set(150, 400);
        const mid = (enclosure.gateTop + enclosure.gateBottom) / 2;
        const g1 = createVector(enclosure.x - 80, mid), g2 = createVector(enclosure.x + 60, mid);
        for (let i = 0; i < 60 * 180 && !round.won; i++) {
          let far = null;
          for (const a of herd) if (!a.penned && (!far || a.pos.dist(g1) > far.pos.dist(g1))) far = a;
          if (far) {
            const goal = far.pos.dist(g1) < 50 ? g2 : g1;
            const away = p5.Vector.sub(far.pos, goal).setMag(60);
            target.set(constrain(far.pos.x + away.x, 30, CONFIG.world.width - 30), constrain(far.pos.y + away.y, 30, CONFIG.world.height - 30));
            if (dog.pos.dist(far.pos) < 90 && far.pos.dist(g1) > 150) bark(); // aboie pour relancer un animal loin de la porte
          }
          stepWorld(1 / 60);
        }
        manches.push({ gagne: round.won, secondes: Math.round(round.elapsed), rentres: enclosure.pennedCount(), total: herd.length,
          parLaPorte: entries.gate, parUnMur: entries.wall });
      }
      restart();
      return manches;
    });
    assert(jouabilite.every(m => m.parUnMur === 0), JSON.stringify(jouabilite));
    results.push({ test: 'Jouabilité (chien berger scripté, 3 manches de 180 s au plus) : 0 entrée par un mur ; victoires et temps indicatifs', manches: jouabilite });

    // ---------------- Étape 3 : obstacles, clôture, coins, clic droit, fleurs, poids du chien ----------------
    const step3 = await page.evaluate(() => {
      restart();
      const o = obstacles.find(x => !x.placedByPlayer);
      const posts = enclosure.posts;
      // Ouvertures de la clôture : écarts entre piquets voisins plus grands que 2 × rayon + 4 px.
      const gaps = [];
      const ordered = posts.map(p => p.pos);
      for (const a of ordered) {
        const nearest = ordered.filter(b => b !== a).reduce((m, b) => Math.min(m, a.dist(b)), Infinity);
        if (nearest > 2 * CONFIG.enclosure.postRadius + 4) gaps.push([Math.round(a.x), Math.round(a.y)]);
      }
      const corners = obstacles.filter(x => x instanceof Rock).map(x => [x.pos.x, x.pos.y]);
      return {
        obstacleEstVehicle: o instanceof Vehicle && o.maxSpeed === 0,
        piquetsPost: posts.every(p => p instanceof Post && p instanceof Obstacle),
        rochers: obstacles.filter(x => x instanceof Rock).length,
        rochersSolides: obstacles.filter(x => x instanceof Rock).every(b => b.solid),
        valleeSolide: obstacles.filter(x => x instanceof BankStone || x instanceof Building).every(b => b.solid),
        showProfConserve: Obstacle.prototype.show !== Post.prototype.show && Obstacle.prototype.show !== Rock.prototype.show,
        piquets: posts.length, piquetsIsoles: gaps.length,
        porte: Math.round(enclosure.gateBottom - enclosure.gateTop),
        coins: corners.length,
        rayons: { chien: dog.r, belier: ram.r, mouton: sheep[0].r, agneau: lambs[0]?.r, zoneMouton: sheep[0].largeurZoneEvitementDevantVaisseau },
        poidsChien: Object.fromEntries([...dog.behaviors.entries.values()].map(b => [b.name, b.weight])),
        evitementActif: herd.every(a => a.behaviors.getBehavior('avoid').active),
        cles: [round.storageKey, CONFIG.saveKeys.dog, CONFIG.saveKeys.flock]
      };
    });
    assert(step3.obstacleEstVehicle && step3.piquetsPost && step3.showProfConserve);
    // Vallée : un rocher solide par coin rentrant (CONFIG.valley.rocks), berges et maisons solides.
    assert.equal(step3.rochers, await page.evaluate(() => CONFIG.valley.rocks.length));
    assert(step3.rochersSolides && step3.valleeSolide);
    assert.equal(step3.porte, 120);
    assert.equal(step3.coins, step3.rochers);
    assert.deepEqual(step3.rayons, { chien: 18, belier: 16, mouton: 12, agneau: 8, zoneMouton: 6 });
    // « Arrivée » a été réglée à 0.7 plus haut (test de sauvegarde) : défaut lu dans config.js.
    const { arrive: arriveReglee, ...autresPoids } = step3.poidsChien;
    assert.deepEqual(autresPoids, { avoid: 3, separate: 0.2, boundaries: 3, separateDogs: 1 }); // separate entre chiens (plusieurs chiens)
    assert.match(fs.readFileSync(path.join(__dirname, '../config.js'), 'utf8'), /weights: \{ arrive: 0\.5, avoid: 3, separate: 0\.2, boundaries: 3 \}/);
    assert(step3.evitementActif);
    assert.match(step3.cles[0], /printemps\.test$/); // clé de test (?test)
    results.push({ test: 'Étape 3 : Obstacle extends Vehicle, clôture à une seule ouverture (porte 120 px), rochers des coins, berges et maisons solides, rayons par espèce, poids du chien 0.5/3/0.2/3', ...step3 });

    const gateWalk = await page.evaluate(() => {
      // Un mouton seul devant la porte, qui vise une place au fond de l’enclos, passe par la porte.
      restart();
      dog.pos.set(2100, 1400); target.set(2100, 1400); // loin, au sud-est de la vallée
      const s = sheep[0];
      for (const a of herd) if (a !== s) a.pos.set(1500 + Math.random() * 300, 1250 + Math.random() * 80); // garés au sud
      for (const a of herd) if (a !== s) a.vel.set(0, 0);
      s.leader = null; s.behaviors.deactivate('followLeader'); s.canGraze = false;
      s.pos.set(enclosure.gateFront(120).x, enclosure.gateFront(120).y);
      s.vel.set(0, 0);
      s.behaviors.add('test', () => s.arrive(createVector(enclosure.backX + enclosure.out * 30, s.pos.y), 0), 2);
      for (let i = 0; i < 900 && !s.penned; i++) stepWorld(1 / 60);
      return { rentre: s.penned, parLaPorte: entries.gate, parUnMur: entries.wall };
    });
    assert(gateWalk.rentre && gateWalk.parLaPorte >= 1 && gateWalk.parUnMur === 0, JSON.stringify(gateWalk));
    results.push({ test: 'Porte franchissable : un mouton qui vise le fond de l’enclos entre par la porte', ...gateWalk });

    const graze = await page.evaluate(() => {
      // Broutage : un mouton calme près d’une fleur la rejoint, la broute 2 s, puis elle repousse ailleurs.
      restart();
      const s = sheep[0];
      const f = flowers.find(fl => !enclosures.some(e => e.inEntry(fl.pos, 60))); // hors des cercles d’entrée (on y rentre au lieu de brouter)
      // Le chien dans le coin le plus éloigné de la fleur : hors du rayon de peur (sinon le mouton,
      // inquiet, rend sa fleur, comme prévu).
      const corner = createVector(f.pos.x > 1090 ? 420 : 2120, f.pos.y > 870 ? 340 : 1400); // coin opposé (vallée)
      dog.pos.set(corner.x, corner.y); target.set(corner.x, corner.y);
      for (const other of flowers) if (other !== f) other.pos.set(-500, -500);
      // Les autres animaux sont garés loin de la fleur : leur séparation (pleine force dès 60 px)
      // empêcherait le mouton d’arriver à moins de 14 px (limite de jeu documentée).
      herd.forEach((a, i) => { if (a !== s) a.pos.set(f.pos.x > 1090 ? 300 + (i % 15) * 14 : 1700 + (i % 15) * 14, (f.pos.y > 870 ? 380 : 1260) + Math.floor(i / 15) * 14); });
      s.leader = null; s.behaviors.deactivate('followLeader');
      s.pos.set(f.pos.x + 40, f.pos.y);
      s.vel.set(0, 0);
      const before = f.pos.copy();
      let chosen = false, seconds = 0;
      for (let i = 0; i < 900; i++) {
        stepWorld(1 / 60);
        if (s.flower === f) chosen = true;
        if (chosen && !f.pos.equals(before)) { seconds = +(i / 60).toFixed(2); break; }
      }
      return { choisie: chosen, repousseeAilleurs: !f.pos.equals(before), apres_s: seconds,
        horsEnclos: !enclosure.overlapsCircle(f.pos, 10, 0),
        // Une fleur repoussée peut être choisie aussitôt par un autre mouton calme : on vérifie seulement
        // que le mouton qui l’a broutée l’a rendue.
        rendueParLeBrouteur: s.flower !== f && f.claimedBy !== s };
    });
    assert(graze.choisie && graze.repousseeAilleurs && graze.horsEnclos && graze.rendueParLeBrouteur, JSON.stringify(graze));
    assert(graze.apres_s >= 2, JSON.stringify(graze));
    results.push({ test: 'Fleurs : un mouton calme rejoint la fleur (arrive), la broute 2 s, elle repousse ailleurs', ...graze });

    const fearGraze = await page.evaluate(() => {
      // La peur interrompt le broutage : la fleur est rendue.
      const s = sheep[1];
      const f = flowers.filter(fl => !enclosures.some(e => e.inEntry(fl.pos, 60)))[1];
      // Le mouton a pu choisir une autre fleur pendant le test précédent : il la rend d’abord.
      s.releaseFlower();
      if (f.claimedBy) f.claimedBy.releaseFlower();
      dog.pos.set(f.pos.x > 1090 ? 420 : 2120, f.pos.y > 870 ? 340 : 1400); // coin opposé à la fleur (vallée)
      // Les autres animaux garés loin, sans peur à transmettre ; une fleur plus proche serait choisie avant f.
      herd.forEach((a, i) => { if (a !== s) a.pos.set(f.pos.x > 1090 ? 300 + (i % 15) * 14 : 1700 + (i % 15) * 14, (f.pos.y > 870 ? 380 : 1260) + Math.floor(i / 15) * 14); a.fear = 0; a.fearPrev = 0; a.panicTime = 0; });
      for (const other of flowers) if (other !== f && other.pos.dist(f.pos) < 120) other.pos.set(-500, -500);
      s.canGraze = true; s.leader = s.leader || ram;
      s.pos.set(f.pos.x + 5, f.pos.y); s.vel.set(0, 0);
      s.prepare(1 / 60);
      const had = s.flower === f;
      dog.pos.set(s.pos.x + 20, s.pos.y);
      s.prepare(1 / 60);
      return { avait: had, rendue: s.flower === null && f.claimedBy === null, grazeInactif: !s.behaviors.getBehavior('graze').active };
    });
    assert.deepEqual(fearGraze, { avait: true, rendue: true, grazeInactif: true });
    results.push({ test: 'Fleurs : la peur du chien interrompt le broutage', ...fearGraze });

    // ---------------- Étape 4 : aboiement, personnalités, propagation de la peur ----------------
    const persona = await page.evaluate(() => {
      restart();
      const count = name => sheep.filter(s => s.personality === name).length;
      return { normal: count('normal'), courageux: count('courageux'), peureux: count('peureux'), paresseux: count('paresseux'),
        belierEtAgneauxNormaux: ram.personality === 'normal' && lambs.every(l => l.personality === 'normal'),
        traitsPeureux: sheep.find(s => s.personality === 'peureux').traits.fearRadius };
    });
    assert.deepEqual([persona.normal, persona.courageux, persona.peureux, persona.paresseux], [12, 6, 6, 6]);
    assert(persona.belierEtAgneauxNormaux);
    assert.equal(persona.traitsPeureux, 1.4);
    results.push({ test: 'Personnalités : 40 % normaux, 20 % courageux, peureux, paresseux ; bélier et agneaux normaux', ...persona });

    // Aboiement par la touche Espace (focus sur la page), recharge de 3 s.
    await page.evaluate(() => {
      restart();
      { const d = document.getElementById('controls'); const was = d.open; startRound(); d.open = was; } // sinon le premier Espace sert à « Commencer » ; panneau inchangé
      dog.pos.set(1300, 450); target.set(1300, 450); dog.barkCooldown = 0; // pâturage du nord (vallée)
      herd.forEach((a, i) => a.pos.set(i < 10 ? 1300 + 60 + i * 8 : 300 + i * 5, i < 10 ? 450 : 1300));
      document.activeElement?.blur?.();
    });
    await page.keyboard.press('Space');
    const barkKey = await page.evaluate(() => ({
      ondes: waves.length, recharge: +dog.barkCooldown.toFixed(2),
      paniquesDansRayon: herd.slice(0, 10).every(a => a.panicTime > 0),
      horsRayonCalmes: herd.slice(10).every(a => a.panicTime === 0)
    }));
    await page.keyboard.press('Space');
    const secondBark = await page.evaluate(() => waves.length);
    assert.equal(barkKey.ondes, 1);
    assert(barkKey.recharge > 2.5 && barkKey.recharge <= 3);
    assert(barkKey.paniquesDansRayon && barkKey.horsRayonCalmes, JSON.stringify(barkKey));
    assert.equal(secondBark, 1);
    results.push({ test: 'Aboiement (Espace) : une onde, panique dans le rayon de 220 px seulement, second aboiement ignoré pendant la recharge', ...barkKey });

    const panic = await page.evaluate(() => {
      restart();
      const brave = sheep.find(s => s.personality === 'courageux');
      const shy = sheep.find(s => s.personality === 'peureux');
      herd.forEach((a, i) => a.pos.set(300 + (i % 20) * 12, 1260 + Math.floor(i / 20) * 12)); // garés à des places distinctes
      brave.pos.set(1360, 450); shy.pos.set(1380, 470);
      dog.pos.set(1300, 450); target.set(1300, 450); dog.barkCooldown = 0;
      bark();
      const durations = { courageux: brave.panicTime, peureux: shy.panicTime };
      shy.prepare(0);
      const speedPanic = shy.maxSpeed;
      for (let i = 0; i < 120; i++) { dog.pos.set(2100, 1400); stepWorld(1 / 60); }
      shy.prepare(0);
      return { durations, vitessePanique: +speedPanic.toFixed(3), vitesseApres: +shy.maxSpeed.toFixed(3),
        attendu: +(CONFIG.sheep.maxSpeed * 1.1 * 1.3).toFixed(3), attenduApres: +(CONFIG.sheep.maxSpeed * 1.1).toFixed(3),
        rechargeApres2s: +dog.barkCooldown.toFixed(2) };
    });
    assert.deepEqual(panic.durations, { courageux: 0.5, peureux: 1.5 });
    assert.equal(panic.vitessePanique, panic.attendu);
    assert.equal(panic.vitesseApres, panic.attenduApres);
    results.push({ test: 'Panique : 0,5 s (courageux), 1,5 s (peureux) ; vitesse max × 1,3 pendant la panique seulement', ...panic });

    // Clic gauche : aboiement sur le pré, rien sur le panneau (la manche doit avoir commencé).
    await page.evaluate(() => { const d = document.getElementById('controls'); const was = d.open; startRound(); d.open = was; }); // « Commencer » sans changer l’état du panneau pour la suite du test
    await page.evaluate(() => { dog.barkCooldown = 0; waves.length = 0; });
    const pre = await page.locator('canvas.p5Canvas').boundingBox();
    const [bx, by] = [1440 * 0.4, 1200 * 0.6]; // Point du pré à l’écran (ni panneau, ni HUD, ni mini-carte).
    const panelWasOpen = await page.evaluate(() => { const d = document.getElementById('controls'); const was = d.open; d.open = true; return was; });
    await page.locator('.settings').click({ position: { x: 4, y: 4 } }); // marge intérieure du panneau, au-dessus du pré
    const onPanel = await page.evaluate(() => waves.length);
    await page.mouse.click(pre.x + bx, pre.y + by);
    const onField = await page.evaluate(() => waves.length);
    await page.evaluate(was => { document.getElementById('controls').open = was; }, panelWasOpen); // état d’avant
    assert.deepEqual([onPanel, onField], [0, 1]);
    results.push('Clic gauche : aboie sur le pré, pas sur le panneau.');

    const propagation = await page.evaluate(() => {
      // Une file de 5 moutons normaux espacés de 40 px (< 60 px de perception), le chien près du premier.
      restart();
      const contains = enclosure.contains; enclosure.contains = () => false;
      herd.forEach((a, i) => { a.pos.set(300 + (i % 20) * 12, 1260 + Math.floor(i / 20) * 12); a.fear = 0; }); // garés à des places distinctes
      const line = sheep.slice(0, 5);
      line.forEach((s, i) => { s.setPersonality('normal'); s.pos.set(1200 + i * 40, 450); s.vel.set(0, 0); s.fear = 0; });
      dog.pos.set(1160, 450);
      const run = frames => { for (let k = 0; k < frames; k++) { for (const a of herd) a.fearPrev = a.fear; for (const a of line) a.prepare(1 / 60); } };
      run(10);
      const fears = line.map(s => +s.fear.toFixed(3));
      dog.pos.set(2100, 1400);
      run(30);
      const after = line.map(s => +s.fear.toFixed(4));
      enclosure.contains = contains;
      return { peurs: fears, rapports: fears.slice(1).map((f, i) => +(f / fears[i]).toFixed(2)), apresDepart: after };
    });
    assert(propagation.peurs.every((f, i, a) => i === 0 || f < a[i - 1]), JSON.stringify(propagation));
    assert(propagation.peurs[4] > 0, JSON.stringify(propagation));
    assert(propagation.apresDepart.every(f => f < 1e-3), JSON.stringify(propagation));
    results.push({ test: 'Propagation de la peur : décroît de voisin en voisin (facteur 0,6 au-delà du rayon de peur), s’éteint quand le chien part', ...propagation });

    const coherence = await page.evaluate(() => {
      // Le troupeau regroupé, le chien à 120 px à l’ouest de son centre, un aboiement. Direction de fuite
      // = moyenne, sur toute la seconde de panique, des déplacements image par image du centre ; 5 essais.
      // Cercle d’entrée coupé aussi (il annule la peur devant la porte).
      const contains = enclosure.contains, inEntry = enclosure.inEntry;
      enclosure.contains = () => false;
      enclosure.inEntry = () => false;
      const essais = [];
      for (let t = 0; t < 8; t++) {
        restart();
        dog.pos.set(2100, 1400); target.set(2100, 1400);
        for (const f of flowers) f.pos.set(-500, -500);
        for (let i = 0; i < 600; i++) stepWorld(1 / 60);
        const centre = () => herd.reduce((s, a) => s.add(a.pos), createVector(0, 0)).div(herd.length);
        const spread = c => herd.reduce((s, a) => s + a.pos.dist(c), 0) / herd.length;
        const c0 = centre();
        dog.pos.set(c0.x - 120, c0.y); dog.vel.set(0, 0); target.set(dog.pos.x, dog.pos.y); dog.barkCooldown = 0;
        const away = p5.Vector.sub(c0, dog.pos).normalize();
        const belierTouche = ram.pos.dist(dog.pos) < CONFIG.bark.radius;
        // Troupeau au repos avant l’aboiement : le flee du cours (seek inversé) donne une force nulle à un
        // mouton qui court vers le chien ; on isole ainsi l’effet de l’aboiement de l’élan du troupeau.
        for (const a of herd) a.vel.set(0, 0);
        bark();
        const mean = createVector(0, 0);
        let previous = c0.copy(), coherenceSum = 0;
        for (let i = 0; i < 60; i++) {
          stepWorld(1 / 60);
          const c = centre();
          const step = p5.Vector.sub(c, previous);
          if (step.magSq() > 0) mean.add(step.normalize());
          previous = c;
          const units = herd.filter(a => a.vel.mag() > 0.05).map(a => a.vel.copy().normalize());
          coherenceSum += units.reduce((s, u) => s.add(u), createVector(0, 0)).div(Math.max(1, units.length)).mag();
        }
        const c1 = centre();
        essais.push({ belierTouche, cosFenetre: +mean.copy().normalize().dot(away).toFixed(2), coherenceMoyenne: +(coherenceSum / 60).toFixed(2),
          etalementApres: Math.round(spread(c1)), deplacementCentre: Math.round(p5.Vector.sub(c1, c0).dot(away)) });
      }
      enclosure.contains = contains;
      enclosure.inEntry = inEntry;
      return essais;
    });
    // Seuils tirés d’une distribution de 40 essais (ARCHITECTURE.md), avec marge : direction moyenne sur
    // une fenêtre d’1 s (min. observé par paquet de 5 : 0,71), cohérence (min. 0,59), recul (min. 26 px),
    // étalement (max. 244 px). Moyennes sur 8 essais, plus un plancher par essai.
    // Médianes (un essai rare où le bélier, hors du rayon, ramène le troupeau ne doit pas tout fausser)
    // et au moins 7 essais sur 8 au-dessus des planchers.
    const mean = key => coherence.reduce((t, e) => t + e[key], 0) / coherence.length;
    const median = key => { const v = coherence.map(e => e[key]).sort((a, b) => a - b); return (v[3] + v[4]) / 2; };
    assert(median('cosFenetre') > 0.65 && median('deplacementCentre') > 50 && mean('coherenceMoyenne') > 0.5, JSON.stringify(coherence));
    const conformes = coherence.filter(e => e.cosFenetre > 0.2 && e.etalementApres < 300 && e.deplacementCentre > 15).length;
    assert(conformes >= 7, JSON.stringify(coherence));
    results.push({ test: 'Aboiement sur le troupeau au repos : fuite cohérente sans éparpiller (8 essais, fenêtre d’1 s ; médianes : direction cos > 0,65, recul > 50 px ; cohérence moyenne > 0,5 ; au moins 7 essais sur 8 avec cos > 0,2, recul > 15 px, étalement < 300 px)', conformes,
      essais: coherence, moyennes: { cosFenetreMediane: +median('cosFenetre').toFixed(2), reculMedian: Math.round(median('deplacementCentre')), coherenceMoyenne: +mean('coherenceMoyenne').toFixed(2) } });

    // ---------------- Étape 5 : printemps, pétales, étoiles, broutage ----------------
    const spring = await page.evaluate(() => {
      restart();
      const flowerCount = flowers.length;
      for (const f of flowers) f.pos.set(-500, -500); // pas de gerbe naturelle pendant la mesure
      const petalsStart = season.petals.length;
      const ys = season.petals.map(p => p.pos.y);
      for (let i = 0; i < 600; i++) stepWorld(1 / 60);
      const meanVy = season.petals.reduce((t, p) => t + p.vel.y, 0) / season.petals.length;
      // Gerbe : une fleur mangée ajoute des pétales, jamais plus de 40 en tout.
      season.onFlowerEaten(createVector(400, 400));
      const afterBurst = season.petals.length;
      for (let k = 0; k < 6; k++) season.onFlowerEaten(createVector(400, 400));
      const capped = season.petals.length;
      for (let i = 0; i < 120; i++) stepWorld(1 / 60); // 2 s > durée de vie d’une gerbe (1,5 s)
      return { saison: season.name, fleurs: flowerCount, petalesPluie: petalsStart, vitesseVerticaleMoyenne: +meanVy.toFixed(2),
        apresUneGerbe: afterBurst, plafond: capped, apresDisparitionDesGerbes: season.petals.length,
        sousLePre: season.petals.every(p => p.pos.y < CONFIG.world.height + 20), petaleEstVehicle: season.petals[0] instanceof Vehicle,
        etoiles: [season.stars(60), season.stars(120), season.stars(200)] };
    });
    assert.equal(spring.fleurs, 32); // vallée : 12 × 2,7
    assert.equal(spring.petalesPluie, 30);
    assert(spring.vitesseVerticaleMoyenne > 0, JSON.stringify(spring));
    assert.equal(spring.apresUneGerbe, 38);
    assert.equal(spring.plafond, 40);
    assert.equal(spring.apresDisparitionDesGerbes, 30);
    assert(spring.sousLePre && spring.petaleEstVehicle);
    assert.deepEqual(spring.etoiles, [3, 2, 1]);
    results.push({ test: 'Printemps : 32 fleurs, pluie de 30 pétales qui descendent, gerbe de 8 au broutage, plafond de 40, étoiles 3/2/1', ...spring });

    const grazeFix = await page.evaluate(() => {
      // Séparation adoucie vers la fleur : 60 s sans chien à proximité, enclos ignoré.
      const contains = enclosure.contains, inEntry = enclosure.inEntry; // Cercle d’entrée coupé aussi.
      enclosure.contains = () => false;
      enclosure.inEntry = () => false;
      restart();
      dog.pos.set(2100, 1400); target.set(2100, 1400);
      for (let i = 0; i < 3600; i++) stepWorld(1 / 60);
      const grazing = sheep.filter(s => s.flower);
      const r = { mangees: grazeStats.eaten, abandons: grazeStats.gaveUp,
        reussite: Math.round(grazeStats.eaten / Math.max(1, grazeStats.eaten + grazeStats.gaveUp) * 100),
        // Poids rapporté au facteur du cerveau du mouton (ai/neuroEvolution.js : base × neuroFactor).
        separationDesBrouteurs: grazing.map(s => +(s.behaviors.getBehavior('separation').weight / (s.brain ? neuroFactor(s.brainOut[0]) : 1)).toFixed(6))[0] ?? null,
        separationDesAutres: (s => s && +(s.behaviors.getBehavior('separation').weight / (s.brain ? neuroFactor(s.brainOut[0]) : 1)).toFixed(6))(sheep.find(s => !s.flower && !s.penned)) };
      enclosure.contains = contains;
      enclosure.inEntry = inEntry;
      return r;
    });
    assert(grazeFix.mangees + grazeFix.abandons >= 10 && grazeFix.reussite >= 80, JSON.stringify(grazeFix));
    assert.equal(grazeFix.separationDesAutres, 1.6);
    assert(grazeFix.separationDesBrouteurs === null || grazeFix.separationDesBrouteurs === 0.3);
    results.push({ test: 'Broutage : séparation à 0,3 vers la fleur puis 1,6 au départ ; réussite sur 60 s (mesure : 55 % → 97 %)', ...grazeFix });
    const saveWhileGrazing = await page.evaluate(() => {
      // Tous les moutons libres « broutent » : l’enregistrement doit garder la séparation normale.
      restart();
      for (const s of sheep) { s.flower = flowers[0]; s.behaviors.changeWeight('separation', CONFIG.flower.grazeSeparationWeight); }
      document.getElementById('save').click();
      const saved = JSON.parse(localStorage.getItem(CONFIG.storagePrefix + CONFIG.saveKeys.flock));
      const sep = saved.behaviors.find(b => b.name === 'separation').weight;
      for (const s of sheep) s.flower = null;
      return { separationEnregistree: sep, separationDuMoutonApres: sheep[0].behaviors.getBehavior('separation').weight };
    });
    assert.deepEqual(saveWhileGrazing, { separationEnregistree: 1.6, separationDuMoutonApres: 0.3 });
    results.push({ test: 'Enregistrer pendant le broutage : la séparation enregistrée reste la normale (1,6)', ...saveWhileGrazing });

    // Un mouton rentré n’a plus que « place » d’actif : Enregistrer prend un mouton libre.
    await page.locator('#save').click();
    assert.match(await page.locator('#status').textContent(), /Troupeau : Combinaison enregistrée/);

    const victory = await page.evaluate(() => {
      localStorage.removeItem(round.storageKey);
      round.best = null;
      restart();
      for (let i = 0; i < 30; i++) stepWorld(1 / 60);
      // On pose tout le troupeau dans l’enclos : la manche doit être gagnée à l’image suivante.
      herd.forEach((a, i) => a.pos.set(enclosure.x + 20 + (i % 8) * 20, enclosure.y + 20 + Math.floor(i / 8) * 20)); dog.pos.set(ram.pos.x - 20, ram.pos.y); /* le chien a poussé le bélier */
      stepWorld(1 / 60);
      ui.update(false);
      return { won: round.won, newRecord: round.newRecord, total: herd.length, penned: enclosure.pennedCount(),
        stored: Number(localStorage.getItem(round.storageKey)), elapsed: round.elapsed,
        banner: !document.getElementById('victory').hidden,
        bannerText: document.getElementById('victory').textContent.replace(/\s+/g, ' ').trim() };
    });
    assert(victory.won && victory.newRecord && victory.banner);
    assert.equal(victory.penned, victory.total);
    assert(Math.abs(victory.stored - victory.elapsed) < 1e-9);
    assert.match(victory.bannerText, /Nouveau record/);
    // Écran de victoire du niveau (étape 5) : titre de la saison, étoiles, animaux, boutons.
    const levelScreen = await page.evaluate(() => ({ titre: document.getElementById('victory-title').textContent,
      etoiles: document.getElementById('victory-stars').textContent, animaux: document.getElementById('victory-animals').textContent,
      suivanteDesactivee: document.getElementById('next-season').disabled, hud: document.getElementById('count').textContent,
      carteDeDepartMasquee: document.getElementById('intro').hidden }));
    assert(levelScreen.carteDeDepartMasquee);
    // Étape 6 : « Saison suivante » est actif au printemps (il mène à l’été).
    assert.deepEqual([levelScreen.titre, levelScreen.etoiles, levelScreen.suivanteDesactivee], ['Printemps réussi !', '★★★', false]);
    // 35 animaux, ou 36 avec l’agneau héritier du premier mouton sauvé (ai/neuroEvolution.js).
    assert.match(levelScreen.animaux, /^(35 \/ 35|36 \/ 36) animaux/);
    assert.match(levelScreen.hud, /^Objectif : (35 \/ 35|36 \/ 36) dans l’enclos/);
    results.push({ test: 'Écran de victoire du niveau : « Printemps réussi ! », étoiles, animaux, Rejouer, Saison suivante désactivée ; objectif dans le HUD', ...levelScreen });
    // Les animaux posés dans l’enclos rejoignent leur place (10 s simulées) avant la capture.
    const settled = await page.evaluate(() => {
      for (let i = 0; i < 600; i++) stepWorld(1 / 60);
      redraw();
      const d = herd.map(a => a.pos.dist(a.place));
      return { horsPlace3px: d.filter(x => x > 3).length, placesY: [Math.min(...herd.map(a => a.place.y)), Math.max(...herd.map(a => a.place.y))] };
    });
    assert.equal(settled.horsPlace3px, 0);
    results.push({ test: 'Places : chaque animal rentré rejoint sa place (10 s après la victoire)', ...settled });
    shots.push([path.join(__dirname, '../verification/etape-5-victoire.png'), await page.screenshot({ fullPage: true })]);
    await page.keyboard.press('r');
    await page.waitForTimeout(100);
    const afterR = await page.evaluate(() => ({ won: round.won, penned: enclosure.pennedCount(),
      banner: !document.getElementById('victory').hidden, best: round.best }));
    assert.deepEqual([afterR.won, afterR.penned, afterR.banner], [false, 0, false]);
    assert(Math.abs(afterR.best - victory.stored) < 1e-9);
    await page.reload();
    await page.waitForFunction(() => typeof ui !== 'undefined' && ui && frameCount > 2);
    await page.evaluate(() => { const d = document.getElementById('controls'); const was = d.open; startRound(); d.open = was; }); // « Commencer » sans changer l’état du panneau pour la suite du test
    const bestAfterReload = await page.evaluate(() => round.best);
    assert(Math.abs(bestAfterReload - victory.stored) < 1e-9);
    results.push({ test: 'Victoire : bandeau avec temps et record, R relance, meilleur temps relu après rechargement',
      total: victory.total, bannerText: victory.bannerText, bestAfterReload });

    await page.locator('summary').click();
    await page.getByRole('slider', { name: 'Agneaux', exact: true }).fill('0');
    assert(await page.evaluate(() => lambs.length === 0 && herd.length === CONFIG.sheep.count + 1));
    await page.getByRole('slider', { name: 'Agneaux', exact: true }).fill('10');
    assert.equal(await page.evaluate(() => lambs.length), 10);
    await page.getByRole('slider', { name: 'Distance agneau', exact: true }).fill('35');
    assert.equal(await page.evaluate(() => CONFIG.lamb.distance), 35);
    await page.getByRole('slider', { name: 'Suivi du bélier', exact: true }).fill('2.5');
    assert(await page.evaluate(() => sheep.every(s => s.behaviors.getBehavior('followLeader').weight === 2.5)));
    await page.getByRole('slider', { name: 'Agneaux', exact: true }).fill('4');
    await page.getByRole('slider', { name: 'Distance agneau', exact: true }).fill('20');
    await page.getByRole('slider', { name: 'Suivi du bélier', exact: true }).fill('1.2');
    await page.locator('#debug').check();
    for (let i = 0; i < 40; i++) await page.waitForTimeout(25);
    results.push('Curseurs Agneaux (0/10), Distance agneau et Suivi du bélier appliqués en direct.');
    assert.equal(await page.locator('#personalities').isVisible(), true); // vision IA cochée juste avant
    // Calques de la vision IA : tous visibles par défaut sauf l’évitement ; cases liées à CONFIG.
    const layersDefault = await page.evaluate(() => ({ ...CONFIG.debugLayers }));
    assert.deepEqual(layersDefault, { avoid: false, forces: true, fear: true, personalities: true, leader: true, enclosure: true, wolves: true, scenery: true });
    await page.locator('#layer-avoid').check();
    await page.locator('#layer-personalities').uncheck();
    await page.waitForTimeout(100);
    const layersToggled = await page.evaluate(() => ({ avoid: CONFIG.debugLayers.avoid, personalities: CONFIG.debugLayers.personalities,
      legende: !document.getElementById('personalities').hidden }));
    assert.deepEqual(layersToggled, { avoid: true, personalities: false, legende: false });
    await page.locator('#layer-avoid').uncheck();
    await page.locator('#layer-personalities').check();
    results.push({ test: 'Calques de la vision IA : défaut (évitement masqué), cases liées à CONFIG, légende selon le calque personnalités', defaut: layersDefault });
    // Clic droit réel sur le canvas : pose, retrait par un second clic droit, refus contre l’enclos.
    const canvasBox = await page.locator('canvas.p5Canvas').boundingBox();
    // Point du monde → point de la page, par la caméra, posée sur le pré de l’enclos et immobile (pause).
    const screenOf = await page.evaluate(() => { paused = true; cam.zoom = 1; cam.centerOn(createVector(720, 700)); return [cam.x, cam.y, cam.zoom, width, height]; });
    const toScreen = (x, y) => [canvasBox.x + (x - screenOf[0]) * screenOf[2] + screenOf[3] / 2, canvasBox.y + (y - screenOf[1]) * screenOf[2] + screenOf[4] / 2];
    const n0 = await page.evaluate(() => playerObstacles().length);
    await page.mouse.click(...toScreen(500, 600), { button: 'right' });
    const added = await page.evaluate(() => playerObstacles().map(o => ({ x: Math.round(o.pos.x), y: Math.round(o.pos.y), r: o.r })));
    assert.equal(added.length, n0 + 1);
    assert(added[0].r >= 20 && added[0].r <= 100);
    // L’obstacle du joueur garde le show() du professeur : c’est un Obstacle simple.
    assert(await page.evaluate(() => playerObstacles().every(o => o.constructor === Obstacle)));
    await page.mouse.click(...toScreen(500, 600), { button: 'right' });
    assert.equal(await page.evaluate(() => playerObstacles().length), n0);
    const gate = await page.evaluate(() => [enclosure.gateFront(30).x, enclosure.gateFront(30).y]); // devant la porte : refusé
    await page.mouse.click(...toScreen(...gate), { button: 'right' });
    assert.equal(await page.evaluate(() => playerObstacles().length), n0);
    await page.mouse.click(...toScreen(1100, 500), { button: 'right' });
    await page.mouse.click(...toScreen(1200, 1000), { button: 'right' });
    await page.evaluate(() => { paused = false; });
    await page.keyboard.press('r');
    await page.evaluate(() => { const d = document.getElementById('controls'); const was = d.open; startRound(); d.open = was; }); // « Commencer » sans changer l’état du panneau pour la suite du test
    assert.equal(await page.evaluate(() => playerObstacles().length), 2);
    await page.locator('#clear-obstacles').click();
    assert.equal(await page.evaluate(() => playerObstacles().length), 0);
    results.push({ test: 'Clic droit : pose (rayon 20 à 100), retrait sur un obstacle posé, refus devant la porte ; R garde les obstacles, le bouton les retire', premier: added[0] });
    // Retouches du début de l’étape 3 : effacer le record, longueur des vecteurs, panneau compact.
    await page.locator('#clear-best').click();
    assert(await page.evaluate(() => round.best === null && localStorage.getItem(round.storageKey) === null));
    await page.getByRole('slider', { name: 'Longueur des vecteurs', exact: true }).fill('120');
    assert.equal(await page.evaluate(() => CONFIG.debug.scale), 120);
    await page.getByRole('slider', { name: 'Longueur des vecteurs', exact: true }).fill('80');
    const panel = await page.evaluate(() => {
      const c = document.querySelector('#terrain').getBoundingClientRect();
      const p = document.querySelector('#controls').getBoundingClientRect();
      return { ratio: +(p.height / c.height).toFixed(2), background: getComputedStyle(document.querySelector('#controls')).backgroundColor };
    });
    assert(panel.ratio < 0.5, JSON.stringify(panel));
    results.push({ test: 'Retouches : record effacé (bouton), longueur des vecteurs réglable (80 par défaut), panneau ouvert compact', ...panel });
await page.evaluate(() => { const d = document.getElementById('controls'); const was = d.open; startRound(); d.open = was; }); // « Commencer » sans changer l’état du panneau pour la suite du test
    await page.waitForTimeout(300);
    shots.push([path.join(__dirname, '../verification/etape-5-debug.png'), await page.screenshot({ fullPage: true })]);
    await page.locator('#debug').uncheck();
    await page.locator('summary').click();
    shots.push([path.join(__dirname, '../verification/etape-5.png'), await page.screenshot({ fullPage: true })]);
    await page.setViewportSize({ width: 680, height: 1000 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    results.push('Accordéon, captures avec/sans debug et absence de débordement à 680 px.');

    // ---------------- Étape 6 : l’Été (transhumance) ----------------
    await page.setViewportSize({ width: 1440, height: 1200 });
    // « Saison suivante » depuis la victoire du printemps : on arrive sur la carte de l’été.
    await page.evaluate(() => { restart(); herd.forEach((a, i) => a.pos.set(enclosure.x + 20 + (i % 8) * 20, enclosure.y + 20 + Math.floor(i / 8) * 20)); dog.pos.set(ram.pos.x - 20, ram.pos.y); /* le chien a poussé le bélier */ stepWorld(1 / 60); ui.update(false); });
    await page.locator('#next-season').click();
    await page.waitForTimeout(1000); // fin du fondu d’entrée
    const summerCard = await page.evaluate(() => ({ saison: season.name, carte: !document.getElementById('intro').hidden,
      titre: document.getElementById('intro-title').textContent, cle: round.storageKey, berges: season.valley.banks.length,
      gardeCorps: season.valley.rails.length, obstaclesSolides: obstacles.filter(o => o.solid).length, belierSuitLeSentier: !!ram.behaviors.getBehavior('follow') && !ram.behaviors.getBehavior('wander').active }));
    assert.deepEqual([summerCard.saison, summerCard.carte, summerCard.titre], ['Été', true, 'Été']);
    assert.match(summerCard.cle, /ete\.test$/);
    assert(summerCard.belierSuitLeSentier && summerCard.berges > 80 && summerCard.gardeCorps > 10, JSON.stringify(summerCard));
    shots.push([path.join(__dirname, '../verification/etape-6-ete-depart.png'), await page.screenshot({ fullPage: true })]);
    results.push({ test: 'Été : « Saison suivante » mène à la carte de l’été ; bélier sur le sentier ; berges et garde-corps solides ; record de l’été', ...summerCard });

    const transhumance = await page.evaluate(() => {
      // 120 s sans intervention du chien : traversées par le pont, par le gué, ailleurs ; file indienne.
      // Vallée : le bras de la rivière est horizontal ; on le traverse du sud (S) vers le nord (N).
      restart(); startRound();
      const rv = CONFIG.valley.river, ford = CONFIG.valley.ford, deck = CONFIG.valley.bridge;
      const usedBridge = new Set(), crossed = { pont: 0, gue: 0, ailleurs: 0 };
      const side = new Map(herd.map(a => [a, a.pos.y > rv.y + rv.h ? 'S' : 'N']));
      let maxAbreast = 0, maxEnds = 0, maxOn = 0, framesOn = 0, frames3 = 0, ramBridge = null, ramWait = null, bridgeTimes = [], onAt = new Map();
      const deckTop = rv.y - 12, deckBottom = rv.y + rv.h + 12;
      for (let i = 0; i < 60 * 120 && !round.won; i++) {
        stepWorld(1 / 60);
        const t = i / 60;
        if (ramBridge === null && season.terrainAt(ram.pos) === 'bridge') ramBridge = +t.toFixed(1);
        if (ramWait === null && ram.reachedPathEnd) ramWait = +t.toFixed(1);
        const on = herd.filter(a => !a.penned && season.terrainAt(a.pos) === 'bridge');
        maxOn = Math.max(maxOn, on.length);
        // De front : animaux du pont à moins de 10 px en y ; tablier intérieur et extrémités (15 px) à part.
        let frameMax = 1;
        for (const a of on) {
          usedBridge.add(a);
          let k = 1; for (const b of on) if (a !== b && Math.abs(a.pos.y - b.pos.y) < 10) k++;
          if (a.pos.y > deckTop + 15 && a.pos.y < deckBottom - 15) maxAbreast = Math.max(maxAbreast, k); else maxEnds = Math.max(maxEnds, k);
          frameMax = Math.max(frameMax, k);
        }
        if (on.length) { framesOn++; if (frameMax >= 3) frames3++; }
        for (const a of herd) {
          const isOn = season.terrainAt(a.pos) === 'bridge';
          if (isOn && !onAt.has(a) && a.pos.y > deckBottom - 15) onAt.set(a, t);
          if (!isOn && onAt.has(a)) { if (a.pos.y < deckTop) bridgeTimes.push(t - onAt.get(a)); onAt.delete(a); }
          if (a.pos.y < rv.y && side.get(a) === 'S') {
            side.set(a, 'N');
            if (usedBridge.has(a)) crossed.pont++; else if (a.pos.x > ford.x1 && a.pos.x < ford.x2) crossed.gue++; else crossed.ailleurs++;
          }
          if (a.pos.y > rv.y + rv.h && side.get(a) === 'N') { side.set(a, 'S'); usedBridge.delete(a); }
        }
      }
      return { gagneSansChien: round.won, belierSurLePontA_s: ramBridge, belierAttendA_s: ramWait, belierRentre: ram.penned, traversees: crossed,
        maxSurLePont: maxOn, maxDeFrontTablier: maxAbreast, maxDeFrontExtremites: maxEnds,
        partTempsA3OuPlus: +(100 * frames3 / Math.max(1, framesOn)).toFixed(1),
        traverseePontMoyenne_s: bridgeTimes.length ? +(bridgeTimes.reduce((a, b) => a + b, 0) / bridgeTimes.length).toFixed(1) : null };
    });
    assert(!transhumance.gagneSansChien && !transhumance.belierRentre, JSON.stringify(transhumance));
    // Vallée : sentier plus long (environ 1300 px jusqu’au pont, 2500 px jusqu’à la porte, à 78 px/s).
    assert(transhumance.belierSurLePontA_s !== null && transhumance.belierSurLePontA_s < 25 && transhumance.belierAttendA_s !== null && transhumance.belierAttendA_s < 50, JSON.stringify(transhumance));
    assert.equal(transhumance.traversees.ailleurs, 0);
    // File indienne : au plus 2 de front sur le tablier intérieur (exigé). Le bouchon à l’entrée du pont
    // (extrémités, part du temps à 3 de front ou plus) varie d’une manche à l’autre : rapporté, pas exigé.
    assert(transhumance.traversees.pont > 0 && transhumance.maxDeFrontTablier <= 2, JSON.stringify(transhumance));
    results.push({ test: 'Transhumance (120 s, chien inactif) : bélier sur le sentier puis en attente, file indienne sur le pont (cible 22 px derrière le précédent dans l’axe ; ≤ 2 de front sur le tablier ; bouchon d’entrée rapporté), traversées par le pont et le gué seulement, pas de victoire sans le chien', ...transhumance });

    const terrain = await page.evaluate(() => {
      restart(); startRound();
      for (const b of season.bees) b.pos.set(-500, -500); // abeilles écartées pour ce test
      const s = sheep[0], n = sheep[1];
      herd.forEach((a, i) => { if (a !== s && a !== n) a.pos.set(1700 + (i % 10) * 14, 1300 + Math.floor(i / 10) * 14); });
      // Pont : commutation flocking → arrive(précédent, d), puis retour.
      const rv = CONFIG.valley.river, b = CONFIG.valley.bridge, ford = CONFIG.valley.ford;
      s.pos.set(b.x, rv.y + rv.h / 2); s.vel.set(0, -1);
      s.prepare(1 / 60);
      const surLePont = { bridge: s.behaviors.getBehavior('bridge').active, separation: s.behaviors.getBehavior('separation').active,
        cohesion: s.behaviors.getBehavior('cohesion').active, avoid: s.behaviors.getBehavior('avoid').active };
      s.pos.set(b.x + 120, rv.y - 60);
      s.prepare(1 / 60);
      const apres = { bridge: s.behaviors.getBehavior('bridge').active, separation: s.behaviors.getBehavior('separation').active };
      // Gué : vitesse max × 0,5, courant vers l’aval. Mouton isolé (sans bélier ni voisin) : on mesure
      // le courant seul, sans le suivi du bélier ni le troupeau qui tirent ailleurs.
      s.leader = null; s.behaviors.deactivate('followLeader'); s.behaviors.deactivate('evadeFront');
      s.releaseFlower(); s.canGraze = false; // une fleur de la rive l’attirerait vers le haut
      n.pos.set(1700, 1400);
      s.pos.set((ford.x1 + ford.x2) / 2, rv.y + rv.h / 2); s.vel.set(0, 0);
      const x0 = s.pos.x;
      for (let i = 0; i < 30; i++) { dog.pos.set(2100, 1400); s.prepare(1 / 60); s.applyBehaviors(); s.update(); }
      // Dérive vers l’aval : le bras coule vers l’ouest (CONFIG.valley.river.flow).
      const gue = { vitesseMax: +s.maxSpeed.toFixed(2), attendu: +(CONFIG.sheep.maxSpeed * s.traits.maxSpeed * 0.5).toFixed(2),
        courant: s.behaviors.getBehavior('current').active, derive: +(x0 - s.pos.x).toFixed(1) };
      // Abeille : peur, menace = l’abeille, et peur transmise à un voisin qui fuit la même abeille.
      const bee = season.bees[0];
      s.leader = ram; s.pos.set(1500, 450); s.vel.set(0, 0); n.pos.set(1500, 495); n.vel.set(0, 0);
      bee.pos.set(1500, 420);
      for (const a of herd) { a.fear = 0; a.fearPrev = 0; }
      s.prepare(1 / 60);
      for (const a of herd) { a.fearPrev = a.fear; a.threatPrev = a.threat; }
      bee.pos.set(1500, 420); n.prepare(1 / 60);
      return { surLePont, apres, gue,
        abeille: { peur: +s.fear.toFixed(2), menaceAbeille: s.threat === bee, flee: s.behaviors.getBehavior('flee').active },
        voisin: { peur: +n.fear.toFixed(2), fuitLaMemeAbeille: n.threat === bee } };
    });
    assert.deepEqual(terrain.surLePont, { bridge: true, separation: false, cohesion: false, avoid: true });
    assert.deepEqual(terrain.apres, { bridge: false, separation: true });
    assert.equal(terrain.gue.vitesseMax, terrain.gue.attendu);
    assert(terrain.gue.courant && terrain.gue.derive > 0, JSON.stringify(terrain.gue));
    assert(terrain.abeille.peur > 0 && terrain.abeille.menaceAbeille && terrain.abeille.flee, JSON.stringify(terrain.abeille));
    assert(terrain.voisin.peur > 0 && terrain.voisin.fuitLaMemeAbeille, JSON.stringify(terrain.voisin));
    results.push({ test: 'Été : commutation du pont (flocking → arrive, évitement gardé), gué lent avec courant vers l’aval, fuite devant une abeille transmise au voisin', ...terrain });

    const summerWin = await page.evaluate(() => {
      herd.forEach((a, i) => a.pos.set(enclosure.x + 20 + (i % 8) * 20, enclosure.y + 20 + Math.floor(i / 8) * 20)); dog.pos.set(ram.pos.x - 20, ram.pos.y); /* le chien a poussé le bélier */
      stepWorld(1 / 60);
      ui.update(false);
      return { titre: document.getElementById('victory-title').textContent, suivanteDesactivee: document.getElementById('next-season').disabled,
        message: document.getElementById('victory-hint').textContent, cle: round.storageKey };
    });
    assert.deepEqual([summerWin.titre, summerWin.suivanteDesactivee], ['Été réussi !', false]);
    results.push({ test: 'Victoire de l’été : « Été réussi ! », record de l’été, Saison suivante active (vers l’automne)', ...summerWin });
    await page.evaluate(() => { restart(); startRound(); for (let i = 0; i < 600; i++) stepWorld(1 / 60); redraw(); });
    shots.push([path.join(__dirname, '../verification/etape-6-ete.png'), await page.screenshot({ fullPage: true })]);
    await page.keyboard.press('d'); // vision IA (le panneau est replié après « Commencer »)
    await page.waitForTimeout(300);
    assert.match(await page.locator('#path-legend').textContent(), /segment de retour du chemin fermé, jamais suivi/);
    assert(await page.locator('#path-legend').isVisible());
    shots.push([path.join(__dirname, '../verification/etape-6-ete-debug.png'), await page.screenshot({ fullPage: true })]);
    await page.keyboard.press('d');

    // ---------------- Étape 7 : l’Automne (loups) ----------------
    await page.evaluate(() => { herd.forEach((a, i) => a.pos.set(enclosure.x + 20 + (i % 8) * 20, enclosure.y + 20 + Math.floor(i / 8) * 20)); dog.pos.set(ram.pos.x - 20, ram.pos.y); /* le chien a poussé le bélier */ stepWorld(1 / 60); ui.update(false); });
    await page.locator('#next-season').click();
    await page.waitForTimeout(1000); // fin du fondu d’entrée
    const autumnCard = await page.evaluate(() => ({ saison: season.name, titre: document.getElementById('intro-title').textContent, cle: round.storageKey,
      loups: season.wolves.map(w => w.role), barriereFermee: season.gatePosts.every(p => obstacles.includes(p) && p.solid), phase: season.phase }));
    assert.deepEqual([autumnCard.saison, autumnCard.titre, autumnCard.phase, autumnCard.barriereFermee], ['Automne', 'Automne', 1, true]);
    assert.deepEqual(autumnCard.loups, ['dominant', 'opportuniste', 'prudent']);
    assert.match(autumnCard.cle, /automne\.test$/);
    results.push({ test: 'Automne : « Saison suivante » depuis l’été ; trois loups (une classe, trois rôles) ; porte fermée par une barrière de Post en phase 1', ...autumnCard });

    const autumnGate = await page.evaluate(() => {
      restart(); startRound();
      for (const w of season.wolves) w.timer = 1e9; // loups tenus hors du pré pour ce test
      const s = sheep[0];
      s.leader = null; s.canGraze = false; s.behaviors.deactivate('followLeader');
      herd.forEach((a, i) => { if (a !== s) a.pos.set(1700 + (i % 10) * 14, 1300 + Math.floor(i / 10) * 14); }); // garés au sud
      const inside = enclosure.gateFront(-120); // 120 px dans l’enclos, face à la porte (porte à l’est)
      s.pos.set(enclosure.gateFront(60).x, enclosure.gateFront(60).y); s.vel.set(0, 0);
      s.behaviors.add('test', () => s.arrive(inside, 0), 3);
      dog.pos.set(2100, 1400); target.set(2100, 1400);
      for (let i = 0; i < 300; i++) stepWorld(1 / 60);
      const phase1 = { rentre: s.penned, x: Math.round(s.pos.x), devant: enclosure.inFront(s.pos), label: season.phaseLabel() };
      season.protectLeft = 0.01;
      stepWorld(1 / 60);
      const ouverture = { phase: season.phase, barriereRetiree: season.gatePosts.every(p => !obstacles.includes(p)), label: season.phaseLabel() };
      for (let i = 0; i < 300 && !s.penned; i++) stepWorld(1 / 60);
      return { phase1, ouverture, rentreEnPhase2: s.penned };
    });
    assert(!autumnGate.phase1.rentre && autumnGate.phase1.devant, JSON.stringify(autumnGate)); // resté devant la porte fermée
    assert.match(autumnGate.phase1.label, /^Protégez le troupeau : \d:\d\d$/);
    assert.deepEqual([autumnGate.ouverture.phase, autumnGate.ouverture.barriereRetiree, autumnGate.ouverture.label], [2, true, 'Rentrez le troupeau']);
    assert(autumnGate.rentreEnPhase2);
    results.push({ test: 'Automne : barrière fermée en phase 1 (le mouton reste dehors), ouverte en phase 2 (il entre)', ...autumnGate });

    const wolves = await page.evaluate(() => {
      restart(); startRound();
      const [dominant, opportuniste, prudent] = season.wolves;
      for (const w of season.wolves) { w.enter(); w.vel.set(0, 0); w.pos.set(-300, -300); }
      // Troupeau groupé au centre ; un mouton isolé ; le bélier encore plus isolé.
      // Vallée : même disposition, dans le pâturage du nord (troupeau à 280 px du loup, hors détection).
      herd.forEach((a, i) => { a.pos.set(1500 + (i % 6) * 16, 380 + Math.floor(i / 6) * 16); a.vel.set(0, 0); });
      const iso = sheep[3];
      iso.pos.set(1200, 520);
      ram.pos.set(2000, 900);
      dog.pos.set(2100, 1400);
      dominant.pos.set(1220, 440);
      const choixDominant = dominant.choosePrey(herd) === iso;
      const belierJamais = !herd.some(a => a instanceof Ram && dominant.choosePrey([a, iso]) === a);
      dog.pos.set(1210, 500); // chien près du mouton isolé
      opportuniste.pos.set(1230, 440);
      const opportunisteAttend = opportuniste.choosePrey(herd) === null;
      prudent.pos.set(1230, 440);
      const prudentAttend = prudent.choosePrey(herd) === null;
      dog.pos.set(2100, 1400);
      // Chasse : pursuePerfect actif, puis capture au contact.
      dominant.prepare(1 / 60, herd);
      const chasse = { etat: dominant.state, hunt: dominant.behaviors.getBehavior('hunt').active, proie: dominant.prey === iso };
      // Le mouton isolé évite le loup (evade, menace = le loup).
      iso.prepare(1 / 60);
      const evite = { menaceLoup: iso.threat === dominant, peur: +iso.fear.toFixed(2), flee: iso.behaviors.getBehavior('flee').active,
        forceOpposeeAuPointPredit: iso.fleeDog().dot(p5.Vector.sub(iso.pos, dominant.vel.copy().mult(20).add(dominant.pos))) > 0 };
      const n0 = herd.length, l0 = season.losses;
      dominant.pos.set(iso.pos.x + 5, iso.pos.y);
      season.update(1 / 60);
      const capture = { pertes: season.losses - l0, troupeau: n0 - herd.length, retire: !herd.includes(iso), loupPart: dominant.state === 'leaving' };
      // Le bélier n’est jamais emporté.
      opportuniste.state = 'hunting'; opportuniste.prey = null; opportuniste.pos.set(ram.pos.x + 2, ram.pos.y);
      season.update(1 / 60);
      const belierIntact = herd.includes(ram);
      // Aboiement : les loups proches fuient pendant la durée de leur rôle.
      prudent.state = 'roam'; prudent.pos.set(dog.pos.x - 100, dog.pos.y); dog.barkCooldown = 0;
      bark();
      prudent.prepare(1 / 60, herd);
      const aboiement = { fuite: prudent.state, duree: +prudent.fleeTime.toFixed(2), attendu: CONFIG.wolves.roles.prudent.barkFleeSeconds };
      return { choixDominant, belierJamais, opportunisteAttend, prudentAttend, chasse, evite, capture, belierIntact, aboiement };
    });
    assert(wolves.choixDominant && wolves.belierJamais && wolves.opportunisteAttend && wolves.prudentAttend, JSON.stringify(wolves));
    assert.deepEqual(wolves.chasse, { etat: 'hunting', hunt: true, proie: true });
    assert(wolves.evite.menaceLoup && wolves.evite.peur > 0 && wolves.evite.flee && wolves.evite.forceOpposeeAuPointPredit, JSON.stringify(wolves.evite));
    assert.deepEqual(wolves.capture, { pertes: 1, troupeau: 1, retire: true, loupPart: true });
    assert(wolves.belierIntact);
    assert.equal(wolves.aboiement.fuite, 'fleeing');
    assert(Math.abs(wolves.aboiement.duree - wolves.aboiement.attendu) < 0.05, JSON.stringify(wolves.aboiement));
    results.push({ test: 'Loups : mouton isolé choisi (jamais le bélier), opportuniste et prudent attendent si le chien est proche, pursuePerfect, evade du mouton, capture et perte, fuite après aboiement', ...wolves });

    const autumnLong = await page.evaluate(() => {
      // 120 s de phase 2 sans chien : aucun loup dans l’enclos ; pertes comptées.
      restart(); startRound();
      season.protectLeft = 0.01;
      dog.pos.set(2100, 1400); target.set(2100, 1400);
      let inside = 0;
      for (let i = 0; i < 60 * 120 && !round.lost; i++) {
        stepWorld(1 / 60);
        for (const w of season.predators()) if (enclosure.contains(w.pos)) inside++;
      }
      return { imagesLoupDansEnclos: inside, pertes: season.losses };
    });
    assert.equal(autumnLong.imagesLoupDansEnclos, 0);
    results.push({ test: 'Loups hors de l’enclos (120 s de phase 2 sans chien, contrainte des piquets et du rectangle)', ...autumnLong });

    const noDogNoWin = await page.evaluate(() => {
      // Sans chien, aucune victoire possible : le bélier n’entre pas seul dans l’enclos.
      const runs = {};
      for (const name of ['autumn', 'spring', 'winter']) {
        setSeason(Season.create(name));
        startRound();
        if (season.protectLeft !== undefined) season.protectLeft = 0.01; // automne : directement en phase 2
        let ramInside = 0;
        for (let i = 0; i < 60 * 150 && !round.won && !round.lost; i++) {
          dog.pos.set(2100, 1400); dog.vel.set(0, 0); target.set(2100, 1400);
          stepWorld(1 / 60);
          if (enclosure.contains(ram.pos)) ramInside++;
        }
        runs[name] = { victoire: round.won, belierRentre: ram.penned, imagesBelierDansEnclos: ramInside, rentres: enclosure.pennedCount() + '/' + herd.length };
      }
      setSeason(Season.create('autumn'));
      return runs;
    });
    for (const r of Object.values(noDogNoWin)) assert(!r.victoire && !r.belierRentre && r.imagesBelierDansEnclos === 0, JSON.stringify(noDogNoWin));
    results.push({ test: 'Sans chien, aucune victoire (150 s, automne en phase 2, printemps et hiver) : le bélier n’entre pas seul dans l’enclos', ...noDogNoWin });

    const autumnEnd = await page.evaluate(() => {
      const etoiles = [0, 2, 3].map(n => { season.losses = n; return season.stars(); });
      restart(); startRound();
      season.losses = Math.ceil(CONFIG.wolves.defeatShare * season.initialCount);
      stepWorld(1 / 60);
      ui.update(false);
      return { etoiles, perdu: round.lost, titre: document.getElementById('victory-title').textContent, bandeau: !document.getElementById('victory').hidden,
        seuil: Math.ceil(CONFIG.wolves.defeatShare * season.initialCount), troupeau: season.initialCount };
    });
    assert.deepEqual(autumnEnd.etoiles, [3, 2, 1]);
    assert(autumnEnd.perdu && autumnEnd.bandeau, JSON.stringify(autumnEnd));
    assert.match(autumnEnd.titre, /perdu/);
    results.push({ test: 'Automne : étoiles selon les pertes (0 → 3, 2 → 2, 3 → 1) ; défaite à la moitié du troupeau', ...autumnEnd });
    await page.evaluate(() => { restart(); startRound(); for (let i = 0; i < 60 * 40; i++) stepWorld(1 / 60); redraw(); });
    shots.push([path.join(__dirname, '../verification/etape-7-automne.png'), await page.screenshot({ fullPage: true })]);
    await page.keyboard.press('d');
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => document.querySelector('#layer-wolves') !== null && CONFIG.debugLayers.wolves), true);
    shots.push([path.join(__dirname, '../verification/etape-7-automne-debug.png'), await page.screenshot({ fullPage: true })]);
    await page.keyboard.press('d');

    // ---------------- Étape 8 : décor animé commun et Hiver ----------------
    const decor = await page.evaluate(() => {
      // Automne : arbres et bergerie solides parmi les obstacles, pluie, brouillard, fumée qui monte.
      restart(); startRound();
      const sc = season.scenery;
      for (let i = 0; i < 120; i++) sc.update(1 / 60);
      const puff = sc.smoke[0], y0 = puff.pos.y;
      for (let i = 0; i < 60; i++) sc.update(1 / 60);
      const res = { arbres: sc.trees.length, arbresSolides: sc.trees.every(t => t instanceof Obstacle && t.solid && obstacles.includes(t)),
        bergerieSolide: sc.fold instanceof Obstacle && sc.fold.solid && obstacles.includes(sc.fold),
        gouttes: sc.weather.length, gouttesSontDesPetal: sc.weather.every(d => d instanceof Raindrop && d instanceof Petal),
        nappes: sc.fog.length, nappesSontDesVehicle: sc.fog.every(f => f instanceof FogBank && f instanceof Vehicle),
        fumeeMonte: puff.pos.y < y0 - 5, fumeeMax: sc.smoke.length <= CONFIG.scenery.smoke.maxPuffs, fumeeEstUnPetal: puff instanceof SmokePuff && puff instanceof Petal };
      // Le décor animé ne se dessine pas en vision IA quand la case est décochée.
      Vehicle.debug = true; CONFIG.debugLayers.scenery = false;
      const masque = !Scenery.animated();
      CONFIG.debugLayers.scenery = true;
      const visibleSiCoche = Scenery.animated();
      Vehicle.debug = false;
      return { ...res, masqueEnVisionIA: masque, visibleSiCoche, horsVisionIA: Scenery.animated() };
    });
    assert.equal(decor.arbres, await page.evaluate(() => CONFIG.valley.trees.length)); // arbres de la vallée
    for (const k of ['arbresSolides', 'bergerieSolide', 'gouttesSontDesPetal', 'nappesSontDesVehicle', 'fumeeMonte', 'fumeeMax', 'fumeeEstUnPetal', 'masqueEnVisionIA', 'visibleSiCoche', 'horsVisionIA']) assert(decor[k], k + ' ' + JSON.stringify(decor));
    assert.deepEqual([decor.gouttes, decor.nappes], [120, 6]);
    results.push({ test: 'Décor animé : arbres et bergerie (Obstacle solides), pluie (Raindrop extends Petal), brouillard (FogBank), fumée qui monte (SmokePuff extends Petal) ; masqué en vision IA si la case « Décor animé » est décochée', ...decor });

    // « Saison suivante » depuis la victoire de l’automne : on arrive sur la carte de l’hiver.
    await page.evaluate(() => { restart(); season.phase = 2; herd.forEach((a, i) => a.pos.set(enclosure.x + 20 + (i % 8) * 20, enclosure.y + 20 + Math.floor(i / 8) * 20)); dog.pos.set(ram.pos.x - 20, ram.pos.y); stepWorld(1 / 60); ui.update(false); });
    await page.locator('#next-season').click();
    await page.waitForTimeout(1000); // fin du fondu d’entrée
    const winterCard = await page.evaluate(() => ({ saison: season.name, titre: document.getElementById('intro-title').textContent, cle: round.storageKey,
      loups: season.wolves.map(w => w.role), flocons: season.scenery.weather.length, floconsSontDesPetal: season.scenery.weather.every(f => f instanceof Snowflake && f instanceof Petal),
      arbresNus: season.scenery.trees.every(t => t.style.bare), etiquette: season.settings.enclosureLabel }));
    assert.deepEqual([winterCard.saison, winterCard.titre, winterCard.loups, winterCard.flocons, winterCard.floconsSontDesPetal, winterCard.arbresNus, winterCard.etiquette],
      ['Hiver', 'Hiver', ['prudent'], 150, true, true, 'BERGERIE']);
    assert.match(winterCard.cle, /hiver\.test$/);
    results.push({ test: 'Hiver : « Saison suivante » depuis l’automne ; un loup solitaire (classe Wolf, rôle prudent) ; neige (Snowflake extends Petal), arbres nus, bergerie', ...winterCard });

    const winterRules = await page.evaluate(() => {
      restart(); startRound();
      const s = sheep[0];
      // Glace : force max × 0,4 ; congère : vitesse max × 0,6 ; pré : paramètres normaux.
      const at = (x, y) => { s.pos.set(x, y); s.panicTime = 0; s.prepare(1 / 60); return [+s.maxSpeed.toFixed(3), +s.maxForce.toFixed(3)]; };
      const [dx, dy] = CONFIG.winter.drifts[0];
      const rv = CONFIG.valley.river; // Vallée : la glace est le bras ouest gelé.
      const pre = at(500, 420), glace = at(900, rv.y + rv.h / 2), congere = at(dx, dy);
      const base = CONFIG.sheep.maxSpeed * s.traits.maxSpeed;
      // Vent : comportement « wind » actif ; sa direction change en 8 à 12 s.
      const ventActif = s.behaviors.getBehavior('wind').active;
      const a0 = season.windTarget;
      let changeA = null;
      for (let i = 0; i < 60 * 13 && changeA === null; i++) { season.updateWind(1 / 60); if (season.windTarget !== a0) changeA = +(i / 60).toFixed(1); }
      const norme = +season.wind.mag().toFixed(3);
      // La neige est poussée par le vent : déplacement moyen des flocons dans le sens du vent.
      season.windAngle = season.windTarget = 0; season.gust = 1; season.wind = createVector(CONFIG.winter.wind.strength, 0);
      const flakes = season.scenery.weather, x0 = flakes.map(f => f.pos.x);
      for (let i = 0; i < 60; i++) for (const f of flakes) f.step(1 / 60);
      const derive = flakes.reduce((m, f, i) => m + (f.pos.x - x0[i]), 0) / flakes.length;
      // Les autres saisons n’ont pas de vent.
      return { pre, glace, congere, base: +base.toFixed(3), ventActif, changementDirectionApres: changeA, normeVent: norme, deriveNeigeVersLEst: +derive.toFixed(1) };
    });
    assert.deepEqual(winterRules.glace, [winterRules.pre[0], +(winterRules.pre[1] * 0.4).toFixed(3)], JSON.stringify(winterRules)); // 0,4 : CONFIG.winter.iceForce
    assert.equal(winterRules.congere[0], +(winterRules.base * 0.6).toFixed(3));
    assert(winterRules.ventActif && winterRules.changementDirectionApres >= 0 && winterRules.changementDirectionApres <= 12, JSON.stringify(winterRules));
    assert(winterRules.normeVent > 0 && winterRules.normeVent <= 0.05 + 1e-9 && winterRules.deriveNeigeVersLEst > 5, JSON.stringify(winterRules));
    results.push({ test: 'Hiver : glace (force max × 0,4), congère (vitesse max × 0,6), vent actif sur le troupeau, direction changée en 8 à 12 s, neige poussée par le vent', ...winterRules });

    const night = await page.evaluate(() => {
      restart(); startRound();
      const wolf = season.wolves[0];
      wolf.enter();
      dog.pos.set(1200, 450);
      wolf.pos.set(1800, 450);
      const loin = season.inDarkness(wolf.pos);
      wolf.pos.set(1300, 450);
      const proche = season.inDarkness(wolf.pos);
      Vehicle.debug = true;
      wolf.pos.set(1800, 450);
      const visionIA = season.inDarkness(wolf.pos);
      Vehicle.debug = false;
      // Corps du loup non dessiné dans la nuit : show() ne trace rien (compte des ellipses).
      const original = window.ellipse; let calls = 0;
      window.ellipse = (...a) => { calls++; return original(...a); };
      try { wolf.show(); } finally { window.ellipse = original; }
      const corpsCache = calls === 0;
      // Les autres saisons ne sont jamais dans la nuit.
      const autres = ['spring', 'summer', 'autumn'].every(n => !Season.create(n).inDarkness(createVector(5000, 5000)));
      return { loinDansLaNuit: loin, procheVisible: !proche, pasDeNuitEnVisionIA: !visionIA, corpsCacheDansLaNuit: corpsCache, autresSaisonsSansNuit: autres, rayon: CONFIG.winter.visionRadius };
    });
    for (const k of ['loinDansLaNuit', 'procheVisible', 'pasDeNuitEnVisionIA', 'corpsCacheDansLaNuit', 'autresSaisonsSansNuit']) assert(night[k], k + ' ' + JSON.stringify(night));
    results.push({ test: 'Hiver : nuit hors du rayon de vision du chien (220 px), jamais en vision IA ; le corps du loup n’est pas dessiné dans la nuit (seuls ses yeux)', ...night });

    await page.evaluate(() => { restart(); startRound(); for (let i = 0; i < 60 * 25; i++) { stepWorld(1 / 60); season.scenery.update(1 / 60); } dog.pos.set(560, 380); target.set(560, 380); season.wolves[0].enter(); season.wolves[0].pos.set(900, 520); cam.centerOn(dog.pos); redraw(); });
    shots.push([path.join(__dirname, '../verification/etape-8-hiver.png'), await page.screenshot({ fullPage: true })]);
    await page.keyboard.press('d');
    await page.waitForTimeout(300);
    shots.push([path.join(__dirname, '../verification/etape-8-hiver-debug.png'), await page.screenshot({ fullPage: true })]);
    await page.keyboard.press('d');
    await page.evaluate(() => { setSeason(Season.create('autumn')); startRound(); for (let i = 0; i < 60 * 8; i++) { stepWorld(1 / 60); season.scenery.update(1 / 60); } redraw(); });
    shots.push([path.join(__dirname, '../verification/etape-8-automne-decor.png'), await page.screenshot({ fullPage: true })]);
    await page.evaluate(() => { setSeason(Season.create('spring')); startRound(); for (let i = 0; i < 60 * 8; i++) { stepWorld(1 / 60); season.scenery.update(1 / 60); } redraw(); });
    shots.push([path.join(__dirname, '../verification/etape-8-printemps-decor.png'), await page.screenshot({ fullPage: true })]);

    // ---------------- Étape 9 : accueil, choix des saisons, année du berger, bilan ----------------
    // Victoire immédiate de la saison en cours (troupeau posé dans l’enclos, chien près du bélier).
    const winNow = () => page.evaluate(() => {
      startRound();
      if (season.phase === 1) season.phase = 2;
      herd.forEach((a, i) => a.pos.set(enclosure.x + 20 + (i % 8) * 20, enclosure.y + 20 + Math.floor(i / 8) * 20));
      dog.pos.set(ram.pos.x - 20, ram.pos.y);
      stepWorld(1 / 60);
      ui.update(false);
      const next = document.getElementById('next-season');
      return { saison: season.name, gagne: round.won, troupeau: herd.filter(a => !a.isHeir).length, bouton: next.textContent, actif: !next.disabled }; // sans l’agneau héritier
    });
    await page.evaluate(() => { localStorage.removeItem(CONFIG.campaign.bestKey); for (const s of Object.values(CONFIG.seasons)) localStorage.removeItem(Season.bestStarsKey(s)); });
    await page.locator('#home-from-victory').evaluate(b => b.click()); // bouton Accueil de l’écran de victoire
    assert.equal(await page.evaluate(() => !document.getElementById('welcome').hidden && !campaign.active && !started), true);
    await page.locator('#choose-season').click();
    const chooser = await page.evaluate(() => ({ accueil: !document.getElementById('welcome').hidden,
      cartes: [...document.querySelectorAll('.season-card')].map(c => c.querySelector('strong').textContent),
      etoiles: [...document.querySelectorAll('.season-card .stars-small')].map(e => e.textContent) }));
    assert.deepEqual(chooser.cartes, ['1 · Printemps', '2 · Été', '3 · Automne', '4 · Hiver']);
    assert.deepEqual(chooser.etoiles, ['☆☆☆', '☆☆☆', '☆☆☆', '☆☆☆']);
    shots.push([path.join(__dirname, '../verification/etape-9-choix.png'), await page.screenshot({ fullPage: true })]);
    await page.locator('.season-card[data-season="summer"]').click();
    const viaCarte = await page.evaluate(() => ({ saison: season.name, accueilMasque: document.getElementById('welcome').hidden, troupeau: herd.length,
      eyebrow: document.getElementById('intro-eyebrow').textContent, campagne: campaign.active, fondu: backdrop.fadeLeft > 0 && backdrop.key === 'summer' }));
    assert.deepEqual(viaCarte, { saison: 'Été', accueilMasque: true, troupeau: 35, eyebrow: 'Saison', campagne: false, fondu: true });
    const keys = {};
    for (const [k, name] of [['3', 'Automne'], ['4', 'Hiver'], ['2', 'Été'], ['1', 'Printemps']]) {
      await page.keyboard.press(k);
      keys[k] = await page.evaluate(() => [season.name, herd.length, !document.getElementById('intro').hidden]);
      assert.deepEqual(keys[k], [name, 35, true]);
    }
    results.push({ test: 'Choisir une saison : 4 cartes (record, étoiles) ; carte Été et touches 1 à 4 : saison directe, troupeau complet, avec fondu', chooser, viaCarte, touches: keys });

    // L’année du berger : printemps → été → automne (3 pertes) → hiver avec 32 animaux → bilan.
    await page.evaluate(() => showHome());
    shots.push([path.join(__dirname, '../verification/etape-9-accueil.png'), await page.screenshot({ fullPage: true })]);
    await page.locator('#start-campaign').click();
    const year = { cartes: [], victoires: [] };
    const card = () => page.evaluate(() => ({ saison: season.name, eyebrow: document.getElementById('intro-eyebrow').textContent, troupeau: document.getElementById('intro-herd').textContent }));
    year.cartes.push(await card());
    year.victoires.push(await winNow());
    await page.locator('#next-season').click();
    year.cartes.push(await card());
    year.victoires.push(await winNow());
    await page.locator('#next-season').click();
    year.cartes.push(await card());
    await page.evaluate(() => { for (const a of sheep.slice(0, 3)) { removeAnimal(a); season.losses++; } });
    year.victoires.push(await winNow());
    await page.locator('#next-season').click();
    year.cartes.push(await card());
    // Rejouer garde le troupeau d’entrée (32), et non un troupeau complet.
    await page.keyboard.press('r');
    year.apresR = await page.evaluate(() => herd.length);
    year.victoires.push(await winNow());
    assert.deepEqual(year.cartes.map(c => c.eyebrow), ['L’année du berger · 1 / 4', 'L’année du berger · 2 / 4', 'L’année du berger · 3 / 4', 'L’année du berger · 4 / 4']);
    assert.match(year.cartes[3].troupeau, /^Troupeau : 32 animaux \(les survivants/);
    assert.deepEqual(year.victoires.map(v => v.troupeau), [35, 35, 32, 32]);
    assert.equal(year.apresR, 32);
    assert.deepEqual(year.victoires.map(v => v.bouton), ['Saison suivante', 'Saison suivante', 'Saison suivante', 'Bilan de l’année']);
    assert(year.victoires.every(v => v.gagne && v.actif), JSON.stringify(year.victoires));
    await page.locator('#next-season').click();
    await page.waitForTimeout(1000);
    const bilan = await page.evaluate(() => ({ visible: !document.getElementById('summary').hidden, victoireMasquee: document.getElementById('victory').hidden,
      lignes: [...document.querySelectorAll('#summary tbody tr')].map(tr => [...tr.children].slice(0, 3).map(td => td.textContent)),
      total: [...document.querySelectorAll('#summary tfoot th')].map(th => th.textContent).slice(0, 3),
      record: document.getElementById('summary-best').textContent, enregistre: JSON.parse(localStorage.getItem(CONFIG.campaign.bestKey)),
      cleTest: CONFIG.campaign.bestKey.endsWith('.test') }));
    assert(bilan.visible && bilan.victoireMasquee && bilan.cleTest, JSON.stringify(bilan));
    assert.deepEqual(bilan.lignes, [['Printemps', '35', '0'], ['Été', '35', '0'], ['Automne', '32', '3'], ['Hiver', '32', '0']]);
    assert.deepEqual(bilan.total, ['Année', '32 / 35', '3']);
    assert.equal(bilan.record, 'Nouvelle meilleure année !');
    assert.deepEqual([bilan.enregistre.saved, bilan.enregistre.lost, bilan.enregistre.initial], [32, 3, 35]);
    shots.push([path.join(__dirname, '../verification/etape-9-bilan.png'), await page.screenshot({ fullPage: true })]);
    results.push({ test: 'L’année du berger : 1/4 à 4/4, survivants de l’automne en hiver (32), R garde le troupeau d’entrée, « Bilan de l’année », bilan par saison et total, meilleur bilan enregistré (clé de test)', cartes: year.cartes, victoires: year.victoires, bilan: { lignes: bilan.lignes, total: bilan.total, record: bilan.record } });

    // Retour à l’accueil : meilleur bilan rappelé, étoiles des saisons dans les cartes ; modifier
    // l’effectif pendant l’année l’interrompt.
    await page.locator('#summary-home').click();
    await page.locator('#choose-season').click();
    const after = await page.evaluate(() => ({ meilleur: document.getElementById('best-summary').textContent,
      etoiles: [...document.querySelectorAll('.season-card .stars-small')].map(e => e.textContent) }));
    assert.match(after.meilleur, /^Meilleure année : 32 \/ 35 animaux sauvés/);
    assert.deepEqual(after.etoiles, ['★★★', '★★★', '★☆☆', '★★★']);
    await page.locator('#start-campaign').click();
    const interrupt = await page.evaluate(() => { const before = campaign.active; setSheepCount(31); const res = { avant: before, apres: campaign.active, message: ui.status.textContent }; setSheepCount(30); return res; });
    assert.deepEqual([interrupt.avant, interrupt.apres], [true, false]);
    results.push({ test: 'Accueil : meilleure année et meilleures étoiles par saison ; changer l’effectif interrompt l’année', ...after, interruption: interrupt });

    // Finition : cercle d’entrée devant la porte. Un mouton et un agneau posés dedans, chien tout près
    // (peur), rentrent seuls par arrive, sans saut de position ; fuite et peur coupées. Porte fermée
    // (automne, phase 1) : aucun effet. Bélier : seulement si le chien est dans son rayon de peur.
    const entry = await page.evaluate(() => {
      const out = {};
      for (const name of ['spring', 'autumn']) {
        playSeason(name); startRound();
        // o : sens vers le pré (porte à l’est dans la vallée) ; mêmes positions qu’avant, en miroir.
        const c = enclosure.entryCenter(), s = sheep[0], l = lambs[0], o = enclosure.out;
        herd.forEach((a, i) => { if (a !== s && a !== l) a.pos.set(1500 + (i % 10) * 25, 1260 + Math.floor(i / 10) * 25); });
        s.pos.set(c.x + o * 30, c.y + 10); s.vel.set(o, 0); l.pos.set(c.x + o * 20, c.y - 30); l.vel.set(0, 0);
        dog.pos.set(c.x + o * 60, c.y); target.set(c.x + o * 60, c.y);
        ram.pos.set(c.x, c.y + 40); ram.vel.set(0, 0);
        stepWorld(1 / 60);
        const first = { porteOuverte: season.gateOpen(), arrive: s.behaviors.getBehavior('enter').active,
          fuite: s.behaviors.getBehavior('flee').active, peur: s.fear, agneau: l.behaviors.getBehavior('enter').active,
          belierChienProche: ram.behaviors.getBehavior('enter').active };
        let sauts = 0, prev = s.pos.copy();
        for (let f = 0; f < 60 * 15 && !s.penned; f++) { stepWorld(1 / 60); if (s.pos.dist(prev) > 4) sauts++; prev = s.pos.copy(); }
        for (let f = 0; f < 60 * 10 && !l.penned; f++) stepWorld(1 / 60);
        out[name] = { ...first, moutonRentre: s.penned, agneauRentre: l.penned, sauts };
      }
      playSeason('spring'); startRound();
      ram.pos.set(enclosure.entryCenter().x, enclosure.entryCenter().y); dog.pos.set(2100, 1400); target.set(2100, 1400);
      stepWorld(1 / 60);
      out.belierChienLoin = ram.behaviors.getBehavior('enter').active;
      return out;
    });
    assert.deepEqual(entry.spring, { porteOuverte: true, arrive: true, fuite: false, peur: 0, agneau: true, belierChienProche: true,
      moutonRentre: true, agneauRentre: true, sauts: 0 });
    assert.equal(entry.autumn.porteOuverte, false);
    assert(!entry.autumn.arrive && !entry.autumn.agneau && !entry.autumn.moutonRentre, JSON.stringify(entry.autumn));
    assert.equal(entry.belierChienLoin, false);
    results.push({ test: 'Cercle d’entrée : mouton et agneau rentrent seuls (arrive, sans saut), fuite et peur coupées ; sans effet porte fermée ; bélier seulement chien proche', ...entry });

    // Finition : pré saturé d’obstacles posés par le joueur (hiver) → message sur la carte de départ,
    // « Commencer » et Espace sans effet, aucune erreur console ; obstacles retirés → manche normale.
    await page.evaluate(() => { playSeason('winter'); });
    await page.waitForTimeout(600);
    const crowded = await page.evaluate(() => {
      for (let x = 300; x < 2200; x += 90) for (let y = 330; y < 1440; y += 90) { // toute la vallée praticable
        const o = new Obstacle(x, y, 44, 'green'); o.placedByPlayer = true; obstacles.push(o);
      }
      restart();
      return { message: document.getElementById('intro-warning').textContent, visible: !document.getElementById('intro-warning').hidden,
        boutonInactif: document.getElementById('start-round').disabled, carte: !document.getElementById('intro').hidden };
    });
    await page.keyboard.press('Space');
    const afterSpace = await page.evaluate(() => started);
    const cleared = await page.evaluate(() => {
      clearPlayerObstacles(); restart();
      return { visible: !document.getElementById('intro-warning').hidden, boutonInactif: document.getElementById('start-round').disabled,
        troupeau: herd.length, attendu: 1 + CONFIG.sheep.count + CONFIG.lamb.count };
    });
    assert(crowded.visible && crowded.boutonInactif && crowded.carte && /trop encombré/.test(crowded.message), JSON.stringify(crowded));
    assert.equal(afterSpace, false);
    assert.deepEqual([cleared.visible, cleared.boutonInactif, cleared.troupeau], [false, false, cleared.attendu]);
    results.push({ test: 'Pré trop encombré : message au joueur sur la carte de départ, Commencer désactivé, aucune erreur ; obstacles retirés : manche normale', ...crowded, espaceDemarre: afterSpace, apresRetrait: cleared });
    assert.deepEqual(errors, []);
    assert.deepEqual(consoleMessages.filter(m => m.type === 'warning'), []);
    // Captures écrites seulement à la fin : un fichier créé dans le dépôt en cours de test
    // déclenche le rechargement automatique de Live Server et fausse la suite du parcours.
    for (const [file, buffer] of shots) fs.writeFileSync(file, buffer);
    // Les clés de test sont effacées en fin de parcours.
    await page.evaluate(() => Object.keys(localStorage).filter(k => k.includes('.test')).forEach(k => localStorage.removeItem(k)));
    const report = { date: '2026-11-25', results, errors, consoleMessages };
    fs.writeFileSync(path.join(__dirname, '../verification/browser-results-etape-9.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
