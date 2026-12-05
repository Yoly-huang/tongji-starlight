import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {weatheredMap} from './weathered-materials.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const gardenY=12.75;
// Estimated dimensions, matched to the supplied eye-level photograph, not a survey.
export const gardenPavilions=[[-14,4.7],[-4,4.7],[6,4.7],[16,4.7],[-9,-4.7],[1,-4.7],[11,-4.7]];
export const gardenBeds=[[-12,0,6,2.35],[-3,0,6,2.35],[6,0,6,2.35],[15,0,5,2.35],[-9,4.9,3,4], [1,4.9,3,4],[11,4.9,3,4],[-14,-4.9,3,4],[-4,-4.9,3,4],[6,-4.9,3,4],[16,-4.9,3,4]];
export function stripOldGarden(root){
 root.updateMatrixWorld(true);const v=new T.Vector3();root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const g=o.geometry,p=g.attributes.position;if(!p)return;const idx=g.index,keep=[];let removed=0;
 for(let i=0;i<(idx?idx.count:p.count);i+=3){const ids=[0,1,2].map(k=>idx?idx.getX(i+k):i+k);let x=0,y=0,z=0;for(const j of ids){v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);x+=v.x/3;y+=v.y/3;z+=v.z/3;}
 if(y>12.80&&y<16.6&&x>-17.8&&x<19.8&&Math.abs(z)<7.55)removed++;else keep.push(...ids);}
 if(removed){const next=g.clone();next.setIndex(keep);next.clearGroups();next.computeBoundingSphere();o.geometry=next;}
 });
}
export async function buildGarden(scene,obstacles){
 const root=new T.Group();root.name='Roof_garden_V35';scene.add(root);
 const mat=(c,r=.85)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:0});
 const metal=mat('#594745'),wood=mat('#8b8373'),underside=mat('#655d50'),stone=mat('#92958d'),soil=mat('#514837'),white=mat('#deded7'),blue=mat('#46778c'),steel=mat('#a2a7a5',.5),disk=mat('#d3cebf');
 const loader=new T.TextureLoader();const timber=await loader.loadAsync('./campus-v35/assets/wood_planks_grey_Diffuse.jpg');timber.colorSpace=T.SRGBColorSpace;timber.wrapS=timber.wrapT=T.RepeatWrapping;timber.repeat.set(.7,1);timber.anisotropy=8;wood.map=timber;wood.color.set('#bcb2a0');underside.map=timber;underside.color.set('#8a7760');
 // Restore V33-approved copper-brown frame and light warm timber soffit.
 metal.map=weatheredMap('#493526','#58402e',3);metal.color.set('#ffffff');metal.roughness=.78;
 const warm=await loader.loadAsync('./campus-v35/assets/warm-timber-v23.jpg');warm.colorSpace=T.SRGBColorSpace;warm.wrapS=warm.wrapT=T.RepeatWrapping;warm.repeat.set(1.4,1.8);warm.anisotropy=8;
 const normal=await loader.loadAsync('./campus-v35/assets/wood_planks_grey_nor_gl.jpg');normal.wrapS=normal.wrapT=T.RepeatWrapping;normal.repeat.set(1.4,1.8);normal.anisotropy=8;
 underside.map=warm;underside.color.set('#ffffff');underside.normalMap=normal;underside.normalScale=new T.Vector2(.16,.16);underside.roughness=.76;underside.emissiveMap=warm;underside.emissive.set('#fff5df');underside.emissiveIntensity=.12;
 wood.normalMap=normal;wood.normalScale=new T.Vector2(.06,.06);wood.roughness=.88;
 const paving=await loader.loadAsync('./campus-v35/assets/concrete_pavement_Diffuse.jpg');paving.colorSpace=T.SRGBColorSpace;paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(12,5);paving.anisotropy=8;stone.map=paving;stone.color.set('#b0aea3');
 const mesh=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;};
 const box=(x,y,z,w,h,d,m)=>mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.009,w*.08,h*.08,d*.08)),m,x,y,z);
 const rod=(a,b,r,m)=>{const av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av),o=mesh(new T.CylinderGeometry(r,r,d.length(),8),m,...av.clone().add(bv).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());};
 const y=gardenY,joint=mat('#484238');
 // Slightly raised timber islands and grey, large-module paving.
 box(1,y+.035,0,37.4,.07,15.1,stone);
 for(let x=-17.6;x<19.7;x+=1.2)box(x,y+.073,0,.009,.002,15,mat('#7f817b'));
 for(let z=-7.2;z<7.5;z+=1.2)box(1,y+.074,z,37.3,.002,.009,mat('#7f817b'));
 for(const [index,[x,z]] of gardenPavilions.entries()){
  box(x,y+.14,z,4.7,.17,4.7,wood);
  for(let dx=-2.26;dx<2.3;dx+=.14)box(x+dx,y+.228,z,.007,.004,4.65,joint);
  box(x,y+2.99,z,4.9,.25,4.85,metal);box(x,y+3.121,z,4.60,.012,4.55,underside);box(x,y+2.85,z,4.54,.035,4.5,underside);
  for(let dx=-2.18;dx<2.2;dx+=.14)box(x+dx,y+2.823,z,.008,.008,4.45,wood);
  for(const dx of [-2.22,2.22])for(const dz of [-2.2,2.2]){box(x+dx,y+1.54,z+dz,.20,2.65,.20,metal);box(x+dx,y+.24,z+dz,.26,.025,.26,metal);obstacles.push({x1:x+dx-.29,x2:x+dx+.29,z1:z+dz-.29,z2:z+dz+.29});}
  for(const dx of [-2.22,2.22])for(const dz of [-2.2,2.2])for(const ox of [-.08,.08])for(const oz of [-.08,.08])mesh(new T.CylinderGeometry(.012,.012,.012,8),steel,x+dx+ox,y+.258,z+dz+oz);
  for(const side of [-1,1])for(const dx of [-1.6,0,1.6])box(x+dx,y+2.99,z+side*2.429,.004,.23,.003,joint);
  for(const dx of [-1.1,1.1])mesh(new T.CylinderGeometry(.61,.61,.075,48),disk,x+dx,y+2.75,z);
  // Furniture is intentionally absent from some pavilions, as in the reference.
  if(index%2===0){const fy=y+.225;box(x,fy+.74,z,1.75,.045,.8,white);
   for(const dx of [-.67,.67]){rod([x+dx,fy+.7,z-.31],[x+dx,fy+.04,z+.31],.018,steel);rod([x+dx,fy+.7,z+.31],[x+dx,fy+.04,z-.31],.018,steel);}
   for(const dz of [-.85,.85])for(const dx of [-.5,.5]){const zz=z+dz;box(x+dx,fy+.43,zz,.42,.045,.4,blue);box(x+dx,fy+.72,zz+Math.sign(dz)*.19,.42,.26,.035,blue);
    for(const xx of [-.18,.18]){rod([x+dx+xx,fy+.05,zz-.20],[x+dx+xx,fy+.49,zz+.18],.014,steel);rod([x+dx+xx,fy+.05,zz+.20],[x+dx+xx,fy+.82,zz-.16],.014,steel);}}
   obstacles.push({x1:x-1.02,x2:x+1.02,z1:z-1.25,z2:z+1.25});}
 }
 for(const[x,z,w,d]of gardenBeds){box(x,y+.13,z,w,.18,d,stone);box(x,y+.225,z,w-.14,.025,d-.14,soil);obstacles.push({x1:x-w/2-.22,x2:x+w/2+.22,z1:z-d/2-.22,z2:z+d/2+.22});}
 // Batch by material, retaining disconnected parts for the construction animation.
 root.updateMatrixWorld(true);const groups=new Map(),old=[];root.traverse(o=>{if(!o.isMesh)return;const a=groups.get(o.material)||[];a.push(o.geometry.clone().applyMatrix4(o.matrixWorld));groups.set(o.material,a);old.push(o);});for(const[m,gs]of groups){const o=new T.Mesh(mergeGeometries(gs.map(g=>g.index?g.toNonIndexed():g),false),m);o.castShadow=o.receiveShadow=true;root.add(o);}old.forEach(o=>o.removeFromParent());
 return root;
}
