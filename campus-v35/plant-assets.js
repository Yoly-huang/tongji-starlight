import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
// CC0: Shrub 02, Rico Cilliers / Poly Haven. Four real mesh variants, shared materials.
export async function addPlantAssets(scene,foliage,clusters){
 const asset=await new GLTFLoader().loadAsync('./campus-v35/assets/shrub_02/shrub_02_2k.gltf');
 asset.scene.updateMatrixWorld(true);const variants=[];
 asset.scene.traverse(o=>{if(o.isMesh){const g=o.geometry.clone().applyMatrix4(o.matrixWorld);g.computeBoundingBox();const b=g.boundingBox,h=b.max.y-b.min.y;g.translate(-(b.max.x+b.min.x)/2,-b.min.y,-(b.max.z+b.min.z)/2);g.scale(1/h,1/h,1/h);o.material.side=T.DoubleSide;o.material.roughness=.92;o.material.envMapIntensity=.65;variants.push({g,m:o.material});}});
 if(!variants.length)throw Error('Plant asset contains no meshes');
 const beds=clusters.filter(c=>c[5]!==3),dummy=new T.Object3D();
 for(let v=0;v<variants.length;v++){
  const selected=beds.filter((c,i)=>i%variants.length===v),a=variants[v];
  const inst=new T.InstancedMesh(a.g,a.m,selected.length*2);inst.name='CC0_shrub_variant_'+v;
  selected.forEach(([x,y,z,r,h],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,(i*2.399+v),0);dummy.scale.set(h*1.38,h*.98,h*1.38);dummy.updateMatrix();inst.setMatrixAt(i*2,dummy.matrix);dummy.position.x+=.20;dummy.position.z-=.18;dummy.rotation.y+=1.35;dummy.scale.multiplyScalar(.78);dummy.updateMatrix();inst.setMatrixAt(i*2+1,dummy.matrix);});
  inst.castShadow=inst.receiveShadow=true;scene.add(inst);
 }
 // Mixed planting: retain two thirds of the broadleaf understorey, add detailed narrowleaf shrubs.
 let offset=0;const zero=new T.Matrix4().makeScale(0,0,0);
 for(const c of clusters){const count=c[5]===3?1400:420;if(c[5]!==3)for(let i=0;i<140;i++)foliage.setMatrixAt(offset+i,zero);offset+=count;}
 foliage.instanceMatrix.needsUpdate=true;return {variants:variants.length,plants:beds.length};
}
