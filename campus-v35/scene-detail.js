import {gardenBeds} from './garden-v34.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Deterministic set dressing shared by the walk-through and every rendered frame.
export function refineScene(scene,foliage,clusters,roofY){
 let seed=451;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const root=new T.Group();root.name='Scene_detail_v11';scene.add(root);
 const mat=(c,r=.65,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const bark=mat('#706151',.95),soil=mat('#433a2b',1),steel=mat('#555e5e',.33,.65),paper=mat('#e8e4d7'),oak=mat('#ac9270'),ceramic=mat('#d5d0bd',.28),fabric=mat('#7d8b80',.92);
 function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;}
 function box(x,y,z,w,h,d,m){return mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.018,h*.15,d*.15)),m,x,y,z);}
 function rod(a,b,r,m=bark){const av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);const o=mesh(new T.CylinderGeometry(r*.55,r,d.length(),7),m,...av.clone().add(bv).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;}
 // Leaf vein/albedo map follows the shared curved leaf geometry, not flat stickers.
 const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');
 const fill=g.createLinearGradient(0,0,256,0);fill.addColorStop(0,'#6e8850');fill.addColorStop(.46,'#c3ce87');fill.addColorStop(.52,'#b0c278');fill.addColorStop(1,'#5d773f');g.fillStyle=fill;g.fillRect(0,0,256,512);
 g.strokeStyle='rgba(223,223,156,.55)';g.lineWidth=2;g.beginPath();g.moveTo(128,0);g.lineTo(128,512);g.stroke();
 for(let y=45;y<500;y+=45)for(const side of [-1,1]){g.beginPath();g.moveTo(128,y);g.quadraticCurveTo(128+side*60,y-14,128+side*124,y-65);g.stroke();}
 for(let i=0;i<3500;i++){g.fillStyle=`rgba(30,50,12,${random()*.1})`;g.fillRect(random()*256,random()*512,1,2);}
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
 foliage.material.map=tx;foliage.material.color.set('#d7e3b7');foliage.material.roughness=.72;foliage.material.needsUpdate=true;
 // Connect the shrub crowns to branching stems; nearby leaves have supported silhouettes.
 for(const [x,y,z,r,h,kind]of clusters){
  if(kind===3){for(let k=0;k<7;k++){const a=k*2.4,tip=[x+Math.cos(a)*r*.8,y+h*(.55+random()*.35),z+Math.sin(a)*r*.8];rod([x,y+h*.32,z],tip,.065);}}
  // Roof shrubs provide their own finer branches in the CC0 asset.
 }
 // Fine mulch and feathered ornamental-grass seed heads in the planted beds only.
 const beds=gardenBeds;
 const mulch=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),soil,beds.length*100),o=new T.Object3D();let n=0;
 for(const[x,z,w,d]of beds)for(let i=0;i<100;i++){o.position.set(x+(random()-.5)*(w-.25),roofY+.32,z+(random()-.5)*(d-.25));o.rotation.set(random(),random()*6,random());o.scale.set(.025+random()*.025,.012,.04+random()*.03);o.updateMatrix();mulch.setMatrixAt(n++,o.matrix);}mulch.receiveShadow=true;root.add(mulch);
 const heads=new T.InstancedMesh(new T.SphereGeometry(1,7,5),mat('#b5ae83',.95),beds.length*12*30);n=0;
 for(const[x,z]of beds)for(let k=0;k<12;k++){const bx=x+(random()-.5)*2,bz=z+(random()-.5),h=.65+random()*.6;rod([bx,roofY+.3,bz],[bx+.1,roofY+.3+h,bz],.005,mat('#7a8051'));
  for(let j=0;j<30;j++){const t=j/30,a=j*2.4;o.position.set(bx+.1+Math.cos(a)*.035*Math.sin(t*Math.PI),roofY+.3+h+t*.22,bz+Math.sin(a)*.035*Math.sin(t*Math.PI));o.rotation.set(.5,a,.4);o.scale.set(.004,.024,.003);o.updateMatrix();heads.setMatrixAt(n++,o.matrix);}}
 heads.castShadow=true;root.add(heads);
 // Meeting table folders / cable grommets; keep working surfaces mostly clear.
 for(const center of [5.3,14.3])for(const dx of [-1.5,1.5]){box(center+dx,1.68,-4.7,.3,.018,.22,paper);mesh(new T.CylinderGeometry(.045,.045,.009,24),steel,center+dx*.5,1.675,-4.7);}
 // Context windows and reveals are owned by contextBlock in main.js.
 // Batch added static meshes so detail does not create thousands of draw calls.
 root.updateMatrixWorld(true);const batches=new Map(),old=[];root.traverse(v=>{if(!v.isMesh||v.isInstancedMesh)return;let a=batches.get(v.material)||[];a.push(v.geometry.clone().applyMatrix4(v.matrixWorld));batches.set(v.material,a);old.push(v);});
 for(const[m,gs]of batches){const geo=mergeGeometries(gs.map(g=>g.index?g.toNonIndexed():g),false);if(geo){const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;root.add(o);}}
 old.forEach(o=>o.removeFromParent());return root;
}
