// Contrôle de la première scène illustrée : pont, capture et placement, sans valider B.9.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});const p=await b.newPage({viewport:{width:1440,height:900}});const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});await p.goto('http://127.0.0.1:5501/berger-des-saisons/?test&saison=printemps');await p.waitForFunction(()=>typeof ui!=='undefined'&&ui&&frameCount>5);const result=await p.evaluate(()=>{noLoop();const placement={problem:placementProblem,count:herd.length,places:enclosure.places.length};const s=season.valley.scale;const route=[[840,832],[855,790],[885,742],[930,700],[980,672],[1040,641]];const runs=[];for(const reverse of [false,true]){const pts=reverse?[...route].reverse():route;dog.pos.set(pts[0][0]*s,pts[0][1]*s);dog.vel.set(0,0);let reached=0,maxOverlap=0;for(const [x,y]of pts.slice(1)){target.set(x*s,y*s);for(let i=0;i<900;i++){dog.prepare(1/60,false);dog.applyBehaviors();dog.update();enclosure.resolvePostCollisions([dog],obstacles.filter(o=>o.solid));if(dog.pos.dist(target)<15){reached++;break;}}}runs.push({reverse,reached,end:[dog.pos.x/s,dog.pos.y/s]});}const entryAnimal=sheep[0];
entryAnimal.pos.set(350,enclosure.cy);entryAnimal.vel.set(0,0);dog.pos.set(420,enclosure.cy);
let captured=false,throughGate=false;
for(let i=0;i<600;i++){
 const before=entryAnimal.pos.copy();entryAnimal.prepare(1/60);entryAnimal.applyBehaviors();entryAnimal.update();
 enclosure.resolvePostCollisions([entryAnimal],obstacles.filter(o=>o.solid));
 if(enclosure.contains(entryAnimal.pos)){captured=true;throughGate=enclosure.inGate(before)||enclosure.inGate(entryAnimal.pos);break;}
}
const placements=[];
for(let seed=0;seed<30;seed++){randomSeed(seed);noiseSeed(seed);restart();placements.push({seed,problem:placementProblem,count:herd.length,dogClear:!insideObstacle(dog.pos.x,dog.pos.y,dog.r_pourDessin)});}
return {placement,runs,captured,throughGate,placements};});console.log(JSON.stringify({result,errors}));fs.writeFileSync('verification/archives/visuel-vallee/integration.json',JSON.stringify({result,errors},null,2));await b.close();assert.equal(errors.length,0);assert.equal(result.placement.problem,null);assert(result.placement.places>=result.placement.count);assert(result.runs.every(r=>r.reached===5));assert(result.captured && result.throughGate);assert(result.placements.every(r=>!r.problem && r.count===35 && r.dogClear));})();
