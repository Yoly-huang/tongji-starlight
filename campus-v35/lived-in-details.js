import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Props use the confirmed counters/tables. No objects are put in circulation paths.
export function dressCafe(root,base,materials){
 const {oak,walnut,fabric}=materials;
 const weave=document.createElement('canvas');weave.width=weave.height=256;const ctx=weave.getContext('2d');
 ctx.fillStyle='#b6b6b6';ctx.fillRect(0,0,256,256);ctx.strokeStyle='#dddddd';ctx.lineWidth=1;
 for(let i=0;i<256;i+=4){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,256);ctx.moveTo(0,i);ctx.lineTo(256,i);ctx.stroke();}
 const tex=new T.CanvasTexture(weave);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(8,8);fabric.bumpMap=tex;fabric.bumpScale=.0016;
 const mat=(c,r=.5,metalness=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness});
 const steel=mat('#b6c1c3',.25,.85),dark=mat('#23292a',.36),cream=mat('#eee9d9',.28),coffee=mat('#392116',.24),paper=mat('#ddd0b3',.9);
 const add=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,base+y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;};
 const box=(x,y,z,w,h,d,m)=>add(new RoundedBoxGeometry(w,h,d,3,Math.min(.018,h*.2,d*.2)),m,x,y,z);
 const cyl=(x,y,z,r,h,m)=>add(new T.CylinderGeometry(r,r,h,32),m,x,y,z);
 function cup(x,y,z){cyl(x,y+.008,z,.072,.012,cream);cyl(x,y+.06,z,.044,.085,cream);cyl(x,y+.104,z,.038,.002,coffee);const h=add(new T.TorusGeometry(.025,.008,8,20),cream,x+.05,y+.065,z);h.rotation.y=Math.PI/2;}
 // Espresso machine: back shell, recessed group head, drip tray, controls and steam wand.
 box(-1.48,1.405,-4.48,.47,.43,.72,steel);box(-1.735,1.42,-4.48,.025,.23,.58,dark);
 box(-1.79,1.19,-4.48,.30,.035,.73,steel);
 for(let z=-4.78;z<-4.2;z+=.045)box(-1.81,1.21,z,.25,.004,.008,dark);
 for(const z of [-4.65,-4.3]){cyl(-1.78,1.34,z,.035,.055,steel);box(-1.89,1.32,z,.18,.025,.026,dark);cup(-1.79,1.214,z);}
 for(let i=0;i<4;i++){const b=add(new T.CylinderGeometry(.012,.012,.01,16),dark,-1.754,1.54,-4.7+i*.14);b.rotation.z=Math.PI/2;}
 const tube=new T.CatmullRomCurve3([new T.Vector3(-1.76,base+1.48,-4.86),new T.Vector3(-1.88,base+1.39,-4.88),new T.Vector3(-1.88,base+1.24,-4.88)]);
 const wand=new T.Mesh(new T.TubeGeometry(tube,12,.007,8,false),steel);root.add(wand);
 box(-1.48,1.3,-3.65,.25,.27,.25,dark);cyl(-1.48,1.59,-3.65,.10,.3,mat('#625444',.3));cyl(-1.48,1.75,-3.65,.105,.018,dark);
 for(let i=0;i<3;i++)cup(-1.48,1.64,-4.7+i*.2);
 box(-1.52,1.19,-5.5,.36,.035,.43,walnut);for(let i=0;i<3;i++)cyl(-1.52,1.23+i*.024,-5.5,.11,.014,cream);
 for(const[x,z]of[[-6.2,-4.8],[-4.25,-4.5],[-2.95,-5.05]])cup(x,.775,z);
 box(-6.8,.787,-4.8,.31,.018,.24,paper);box(-6.8,.8,-4.8,.29,.006,.22,cream);
 for(let i=0;i<4;i++)box(-.4,.97,-3.1+i*.06,.27,.02,.28,mat(['#819c7f','#c69d59','#456d87','#af5c47'][i]));
 // Sofa seam lines and cushions preserve the established furniture positions.
 for(const[x,z]of[[-5.9,-6.85],[-3.75,-6.85]]){
  const cushion=box(x+.13,.62,z-.02,.28,.29,.10,mat('#b9a374',.96));cushion.rotation.x=.25;cushion.rotation.z=.1;
 }
}

export function dressCampus(scene){
 const group=new T.Group();group.name='V23 campus construction details';scene.add(group);
 const mat=(color,roughness=.8,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const edge=mat('#817b6c'),steel=mat('#536168',.4,.6),glass=mat('#7296ac',.22,.25),soil=mat('#4a4331');
 function box(x,y,z,w,h,d,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;group.add(o);return o;}
 for(const x of [-24,-11,12,25]){
  for(const d of [-.53,.53]){box(x+d,.29,21.7,.09,.09,1.15,edge);box(x,.29,21.7+d,1.15,.09,.09,edge);}
  box(x,.30,21.7,.96,.035,.96,soil);
 }
 // Recessed window divisions and irregular blinds on the nearby opposite building.
 for(let floor=0;floor<5;floor++)for(let i=0;i<14;i++){
  const x=-21.5+(44/14)*i,y=1.9+floor*3.3,z=38.88;
  box(x,y,z,.035,1.65,.09,steel);box(x,y,z,1.32,.035,.09,steel);
  if(i%3===0)for(let k=0;k<5;k++)box(x,y+.67-k*.09,z-.025,1.25,.055,.018,mat('#bdb7a3'));
 }
 // A few narrow campus benches on the far pavement, leaving the foreground route clear.
 const timber=mat('#977149');
 for(const x of [-18,15]){for(let j=0;j<4;j++)box(x,.48,30+j*.11,1.7,.045,.09,timber);for(const dx of [-.65,.65])box(x+dx,.25,30.16,.055,.45,.35,steel);}
 // Drain grates sit along the road edge, below walking height.
 for(const x of [-18,-7,6,19]){box(x,.10,20.25,.68,.018,.35,steel);for(let i=0;i<10;i++)box(x-.3+i*.065,.111,20.25,.025,.006,.30,soil);}
 group.updateMatrixWorld(true);const batches=new Map(),old=[];
 group.traverse(o=>{if(!o.isMesh)return;const a=batches.get(o.material)||[];a.push(o.geometry.clone().applyMatrix4(o.matrixWorld));batches.set(o.material,a);old.push(o);});
 for(const[m,gs]of batches){const merged=mergeGeometries(gs.map(g=>g.index?g.toNonIndexed():g),false);if(!merged)throw Error('Detail batching failed');const o=new T.Mesh(merged,m);o.castShadow=o.receiveShadow=true;group.add(o);}old.forEach(o=>o.removeFromParent());
}
