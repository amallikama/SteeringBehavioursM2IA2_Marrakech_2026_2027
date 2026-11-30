// Enclos arrondi de l’illustration : mêmes arrive, attribution des places et collisions que l’enclos.
// Seuls le contour de la clôture (cercles) et le test géométrique intérieur changent.
class IllustratedEnclosure extends Enclosure {
  constructor() {
    super({...CONFIG.enclosure,x:0,y:395,w:300,h:195,gateWidth:95,closeBehind:false});
    this.cx=30; this.cy=492.5; this.rx=270; this.ry=97.5;
    this.posts=[];
    for (let a=-Math.PI/2;a<=Math.PI/2;a+=0.045) {
      const x=this.cx+this.rx*Math.cos(a), y=this.cy+this.ry*Math.sin(a);
      if(x>265 && y>this.gateTop && y<this.gateBottom) continue;
      this.posts.push(new BankStone(x,y,8));
    }
    this.places=this.places.filter(p=>this.inside(p.pos,18));
  }
  inside(p,margin=0) {
    return p.x>0 && ((p.x-this.cx)/(this.rx-margin))**2+((p.y-this.cy)/(this.ry-margin))**2<1;
  }
  contains(p) { return this.inside(p); }
  // La porte suit le bord courbe, et non la verticale du rectangle englobant.
  inGate(p,depth=30) {
    if (p.y<=this.gateTop || p.y>=this.gateBottom) return false;
    const edge=this.cx+this.rx*Math.sqrt(Math.max(0,1-((p.y-this.cy)/this.ry)**2));
    return Math.abs(p.x-edge)<depth;
  }
  show() {
    // Le dessin de la clôture appartient à l’illustration. Repères uniquement en vision IA.
    if (!Vehicle.debug || !CONFIG.debugLayers.enclosure) return;
    push();noFill();stroke('#fff3ac');strokeWeight(2);
    const c=this.entryCenter();circle(c.x,c.y,CONFIG.enclosure.entryRadius*2);
    for(const p of this.places){circle(p.pos.x,p.pos.y,4);}
    pop();
  }
}
