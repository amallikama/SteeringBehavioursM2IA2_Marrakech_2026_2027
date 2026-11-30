import * as THREE from 'three';
// Décor fixe en volume ; ses obstacles jouables correspondent aux BankStone de simulation.js.
export class Landscape {
  constructor(scene,assets,posts,unit) {
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(240,240),this.groundMaterial());
    ground.rotation.x=-Math.PI/2;ground.position.set(22,-.015,26);ground.receiveShadow=true;scene.add(ground);
    const place=(asset,x,z,scale=1,rotation=0)=>{
      const object=asset.scene.clone(true);object.position.set(x,0,z);object.scale.setScalar(scale);object.rotation.y=rotation;
      object.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(object);return object;
    };
    place(assets.house,870*unit,460*unit,.45,0);
    place(assets.tree,750*unit,850*unit,1.25);
    // Forêt hors du pré ; seuls les arbres dans le pré ont des colliders.
    for(let i=0;i<45;i++){
      const x=-20+(i*13.71)%90,z=5-(i%5)*3;
      place(assets.tree,x,z,1.6+(i%7)*.18,i*1.9);
    }
    for(let i=0;i<12;i++)place(assets.tree,-6-i%3*4,12+i*2.8,1.4+(i%3)*.3);
    place(assets.mountains,22,-100,.075,0);
    place(assets.mountains,-110,-70,.065,.6);
    // L’enclos et les clôtures restent à leurs positions physiques, sans déplacer les animaux.
    const wood=new THREE.MeshStandardMaterial({color:'#766044',roughness:1});
    const pole=new THREE.CylinderGeometry(.12,.16,1.05,8);
    const seen=new Set();
    const post=(x,z)=>{const key=`${x.toFixed(2)},${z.toFixed(2)}`;if(seen.has(key))return;seen.add(key);const m=new THREE.Mesh(pole,wood);m.position.set(x,.525,z);m.castShadow=true;scene.add(m);};
    const beam=(ax,az,bx,bz,height)=>{const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);const m=new THREE.Mesh(new THREE.BoxGeometry(len,.1,.09),wood);m.position.set((ax+bx)/2,height,(az+bz)/2);m.rotation.y=-Math.atan2(dz,dx);m.castShadow=true;scene.add(m);};
    for(const p of posts){post(p.x*unit,p.y*unit);if(p.next)for(const h of [.42,.85])beam(p.x*unit,p.y*unit,p.next.x*unit,p.next.y*unit,h);}
    for(const [ax,az,bx,bz]of [[0,12.8,44,12.8],[44,12.8,44,40],[44,40,0,40],[0,40,0,26.8],[0,16.8,0,12.8]]){
      const n=Math.ceil(Math.hypot(bx-ax,bz-az)/1.5);
      for(let i=0;i<=n;i++)post(ax+(bx-ax)*i/n,az+(bz-az)*i/n);
      for(const h of [.42,.85])beam(ax,az,bx,bz,h);
    }
    // Herbe en vraies géométries instanciées ; aucun objet de simulation supplémentaire.
    assets.grass.scene.updateMatrixWorld(true);
    const matrix=new THREE.Matrix4(),dummy=new THREE.Object3D();
    assets.grass.scene.traverse(mesh=>{if(!mesh.isMesh)return;
      const instanced=new THREE.InstancedMesh(mesh.geometry,mesh.material,850);
      for(let i=0;i<850;i++){
        const fract = n => n-Math.floor(n);
        const x=fract(Math.sin(i*127.1+7)*43758.5453)*54-5,z=11+fract(Math.sin(i*311.7+13)*96321.912)*34;
        dummy.position.set(x,0,z);dummy.scale.setScalar(.16+((i*0.137)%1)*.25);dummy.rotation.y=i*2.31;dummy.updateMatrix();
        matrix.multiplyMatrices(dummy.matrix,mesh.matrixWorld);instanced.setMatrixAt(i,matrix);
      }
      instanced.receiveShadow=true;scene.add(instanced);
    });
  }
  groundMaterial() {
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#72814b';ctx.fillRect(0,0,256,256);
    for(let i=0;i<14000;i++){
      const fract = n => n-Math.floor(n);
      const x=fract(Math.sin(i*127.1+17)*43758.5453)*256,y=fract(Math.sin(i*311.7+29)*96321.912)*256;
      ctx.fillStyle=['#78844d','#657442','#859456','#54643b'][i%4];ctx.fillRect(x,y,1,2);
    }
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(90,90);map.anisotropy=8;
    return new THREE.MeshStandardMaterial({map,roughness:1});
  }
}
