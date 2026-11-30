import * as THREE from 'three';
import {clone} from './libraries/SkeletonUtils.js';
// Représentation d’un Vehicle existant : les os et le modèle ne modifient jamais sa simulation.
export class AnimalView {
  constructor(asset,scene,size=1) {
    this.root=clone(asset.scene);
    this.root.scale.setScalar(size);
    this.root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
    scene.add(this.root);
    this.mixer=new THREE.AnimationMixer(this.root);
    this.actions=new Map(asset.animations.map(clip=>[clip.name.toLowerCase(),this.mixer.clipAction(clip)]));
    this.current=null;
    this.play('idle');
  }
  play(name) {
    const action=this.actions.get(name)||this.actions.values().next().value;
    if(!action||action===this.current)return;
    if(this.current)this.current.fadeOut(.18);
    action.reset().fadeIn(.18).play();this.current=action;
  }
  sync(state,dt,unit) {
    this.root.position.set(state.x*unit,0,state.y*unit);
    this.root.rotation.y=Math.PI/2-state.heading;
    const speed=Math.hypot(state.vx,state.vy)*60*unit;
    this.play(speed<.12?'idle':speed<1.6?'walk':'trot');
    if(this.current)this.current.timeScale=speed<.12?1:Math.min(2,Math.max(.35,speed/(speed<1.6?1:2.5)));
    this.mixer.update(dt);
  }
}
