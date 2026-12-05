import {stripOldGarden} from './garden-v34.js';
import {tintRoofAccess} from './roof-access-material.js';
import {removeOldLearningFurniture} from './learning-rooms.js';
import {removeOldSigns} from './sign-cleanup.js';
import {cutAperture} from './clip-aperture.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {weatheredMap} from './weathered-materials.js';
import * as T from 'three';
function microSurface(kind){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d'),im=ctx.createImageData(512,512);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){const i=(y*512+x)*4;
  const grain=kind==='wood'?Math.sin(x*.38+Math.sin(y*.019)*2)*22+Math.sin(x*1.9+y*.006)*8:kind==='fabric'?((x%4<2?1:-1)+(y%4<2?1:-1))*15:Math.sin(x*12.9898+y*78.233)*12;
  im.data[i]=im.data[i+1]=im.data[i+2]=128+grain;im.data[i+3]=255;
 }ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(kind==='fabric'?10:2,kind==='fabric'?10:2);t.anisotropy=8;return t;
}
export async function loadCalibratedShell(scene){
 const facadeMap=weatheredMap('#304655','#4a6578',3);
 const gltf=await new GLTFLoader().loadAsync('./campus-v35/assets/calibrated-v26/calibrated-shell.glb');
 stripOldGarden(gltf.scene);
 gltf.scene.name='V12 calibrated shell transferred V24';
 gltf.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;
  for(const m of (Array.isArray(o.material)?o.material:[o.material])){
   if(m.name.includes('Facade')){m.map=facadeMap;m.color.set('#ffffff');m.roughness=.62;m.metalness=0;m.envMapIntensity=1.0;}else if(m.name.includes('Entrance'))m.envMapIntensity=1.25;if(m.map)m.map.anisotropy=8;
  }
 });scene.add(gltf.scene);return gltf.scene;
}
export async function loadInteriorAO(interior){
 const grain=microSurface('wood'),weave=microSurface('fabric'),plaster=microSurface('plaster');
 const asset=await new GLTFLoader().loadAsync('./campus-v35/assets/calibrated-v26/interior-ao.glb');
 asset.scene.name='V32 interior with flexible classrooms';
 removeOldLearningFurniture(asset.scene);
 tintRoofAccess(asset.scene);
 removeOldSigns(asset.scene,interior.plaqueSpecs);
 cutAperture(asset.scene,[-5.68,.93,-1.9],[-2.42,3.72,-1.25]);
 asset.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;for(const m of (Array.isArray(o.material)?o.material:[o.material])){m.envMapIntensity=.3;if(m.aoMap)m.aoMapIntensity=1;if(m.map)m.map.anisotropy=8;
  if(m.name==='Roof_access_warm_beige_V33')continue;
  if(!m.map&&m.metalness<.2&&m.color){const {r,g,b}=m.color;
   if(r>g*1.15&&g>b*1.25&&r>.2){m.bumpMap=grain;m.bumpScale=.0012;m.roughness=.65;}
   else if(g>r*1.5&&g>b*1.2){m.bumpMap=weave;m.bumpScale=.0018;m.roughness=.93;}
   else if(Math.max(r,g,b)-Math.min(r,g,b)<.13&&r>.4){m.bumpMap=plaster;m.bumpScale=.0007;}
  }
 }});
 for(const o of [...interior.root.children])if(o.userData.bakedStatic)o.removeFromParent();
 interior.root.add(asset.scene);return asset.scene;
}


