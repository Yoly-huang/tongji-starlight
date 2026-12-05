import {gardenBeds,gardenPavilions,buildGarden} from './garden-v34.js';
import {refineGround} from './ground-refinement.js';
import {loadCalibratedShell,loadInteriorAO} from './calibrated-shell.js';
import {addCampusJunction} from './campus-junction.js';
import {dressCampus} from './lived-in-details.js';

import {refineCampusVegetation} from './campus-vegetation.js';
import {addCampusForeground} from './campus-foreground.js';
import {finishEntrance} from './entrance-detail.js';
import {weatheredMap} from './weathered-materials.js';
import {buildInterior} from './interior.js';
import {refineScene} from './scene-detail.js';
import {addPlantAssets} from './plant-assets.js';
import {addFlowers} from './flowers.js';
import {Sky} from 'three/addons/objects/Sky.js';
import {Tree} from '../ez-tree.es.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export async function createCampusGroup({renderer,camera}){
const scene=new T.Scene();
const materialCache=new Map();const mat=(c,r=.75,m=0)=>{const key=[c,r,m].join();if(!materialCache.has(key))materialCache.set(key,new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}));return materialCache.get(key);};
const wall=mat('#d4d2c6'),stone=mat('#bbb8ab'),rust=mat('#87594a',.65,.12),dark=mat('#4e6268',.65,.22),frame=mat('#332b25',.56,.35),glass=mat('#45616b',.2,.5),floorMat=mat('#c7c4b9',.52),white=mat('#eeeee4',.74),black=mat('#282a28');
glass.transparent=true;glass.opacity=.22;glass.depthWrite=false;glass.metalness=.05;
const obstacles=[];const building=new T.Group();scene.add(building);
function box(x,y,z,w,h,d,m,parent=building,solid=false){const a=new T.Mesh(new T.BoxGeometry(w,h,d),m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;parent.add(a);if(solid)obstacles.push({x1:x-w/2-.25,x2:x+w/2+.25,z1:z-d/2-.25,z2:z+d/2+.25});return a;}
function text(s,x,y,z,w,h,color='#e9d6b1',bg=null,parent=building){const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d');if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,1024,256)}ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='500 100px "Microsoft YaHei",sans-serif';ctx.fillText(s,512,135);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
// All dimensions in meters. Interior layout is a provisional public circulation model.
box(0,-1.35,0,150,2.5,110,mat('#484b46'),scene);box(0,-.06,0,148,.08,108,mat('#7f8872'),scene);
box(0,.02,17,58,.05,16,mat('#aaa99f'),scene);box(0,.025,27,148,.05,8,mat('#696c68'),scene);box(-30,.025,0,7,.05,108,mat('#696c68'),scene);
for(let x=-29;x<=29;x+=2)box(x,.055,17,.018,.008,16,mat('#a6a79c'),scene);
for(let z=9;z<=25;z+=2)box(0,.056,z,58,.008,.018,mat('#a6a79c'),scene);
box(0,.42,0,48,.84,16,stone);box(0,.885,0,47.8,.05,15.8,floorMat);
// Five shallow steps, with matching continuous walk height to avoid getting stuck.
for(let i=0;i<5;i++)box(-13,(i+1)*.09,10.8-i*.42,15.8,(i+1)*.18,.44,stone);
// Individual stone joints and shallow anti-slip strips; keep walk heights unchanged.
const jointStone=mat('#8f9088',.95);
for(let i=0;i<5;i++){
 const h=(i+1)*.18,z=10.8-i*.42;
 for(let x=-20.2;x<-5.3;x+=1.2)box(x,h+.002,z,.004,.004,.42,jointStone);
 for(let off of [.13,.16])box(-13,h+.003,z+off,15.65,.004,.008,jointStone);
}
// Landing begins behind the fifth tread; it must not cover the lower steps.
box(-13,.85,8.0,15.8,.1,1.8,stone);
for(let i=0;i<5;i++)box(-13,(i+1)*.09,-10.8+i*.42,2.4,(i+1)*.18,.44,stone);box(-13,.84,-8.7,2.4,.1,1.4,stone);
// Corrugated GRC panels: geometric relief, not a photographic facade pasted on a box.
const panelCache=new Map();
function panel(w,h,phase=0,amp=.10){const key=[w,h,phase,amp].join();if(panelCache.has(key))return panelCache.get(key);const g=new T.PlaneGeometry(w,h,Math.ceil(w*22),1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,amp*(Math.sin((x+w/2)*Math.PI*2/0.46+phase)+.25*Math.sin((x+w/2)*Math.PI*2/.92)));}g.computeVertexNormals();panelCache.set(key,g);return g;}
function rib(x,y,z,w,h,m=dark,rot=0,amp=.10,phase=0){const o=new T.Mesh(panel(w,h,phase,amp),m);o.position.set(x,y,z);o.rotation.y=rot;o.castShadow=true;o.receiveShadow=true;building.add(o);return o;}

// V2: variable-width scalloped GRC. Daylight photographs are the color reference.
// Five floors are retained. Back facade and exact window registration are inferred.
const grcColors=['#50656b','#586c70','#54676b','#4c6268','#617478'];
const grcMats=grcColors.map(c=>new T.MeshPhysicalMaterial({color:c,roughness:.6,metalness:0,specularIntensity:.4,ior:1.5}));
function facadeStrip(a,b,y,h,z,rotation,variant){
 const w=b-a;if(w<.03)return;
 const g=new T.PlaneGeometry(w,h,Math.max(8,Math.ceil(w*60)),1),pos=g.attributes.position;
 const periods=[.72,.25,.48,.20,.90,.35,.62,.24];
 const period=periods[variant%periods.length];
 const count=Math.max(1,Math.round(w/period)),step=w/count;
 for(let i=0;i<pos.count;i++){const u=(pos.getX(i)+w/2)/step;const t=u-Math.floor(u);pos.setZ(i,.025+(.055+step*.105)*Math.sin(Math.PI*t));}
 g.computeVertexNormals();const o=new T.Mesh(g,grcMats[variant%grcMats.length]);
 o.position.set((a+b)/2,y,z);o.rotation.y=rotation;o.castShadow=true;o.receiveShadow=true;building.add(o);
}
for(let f=0;f<3;f++){
 const y=.9+f*3.95;
 // Slabs are built with stair and elevator openings in interior.js.
 for(const zz of [-8,8])box(0,y+.01,zz,48,.12,.1,dark);
 for(const side of [1,-1]){
  const z=side*8.03,rot=side===1?0:Math.PI;
  for(let i=0;i<16;i++){
   const a=-24+i*3,b=a+3,v=(i*3+f*5)%8;
   if(f===0&&side===1&&a>=-21&&b<=-6)continue;
   if(f===0&&side===-1&&b>-15.4&&a<-10.6)continue;
   if(f===0&&side===-1&&a>=-9&&a<=-3){
    const c=a+1.5,w=1.05,l=c-w/2,r=c+w/2;
    facadeStrip(a,l,y+1.975,3.95,z,rot,v);facadeStrip(r,b,y+1.975,3.95,z,rot,v);
    facadeStrip(l,r,y+.06,.12,z,rot,v);facadeStrip(l,r,y+3.85,.2,z,rot,v);
    box(c,y+1.935,side*7.91,w,3.63,.035,glass);
    for(const x of [l,r])box(x,y+1.935,side*7.86,.075,3.63,.52,frame);
    for(const h of [.12,3.75])box(c,y+h,side*7.86,w,.065,.52,frame);
    continue;
   }
   facadeStrip(a,b,y+.82,1.61,z,rot,v);
   const isWindow=(i+f)%4!==0;
   if(isWindow){
    const center=a+1.35+((i+f)%3)*.17,ww=[1.05,1.28,1.5][(i+f)%3];
    const l=center-ww/2,r=center+ww/2;
    facadeStrip(a,l,y+2.78,2.24,z,rot,v+1);facadeStrip(r,b,y+2.78,2.24,z,rot,v+1);
    box(center,y+2.78,side*7.91,ww,2.24,.035,glass);
    for(const x of [l,r])box(x,y+2.78,side*7.86,.075,2.28,.52,rust);
    for(const yy of [y+1.66,y+3.9])box(center,yy,side*7.86,ww,.065,.52,rust);
    box(center+.15,y+2.78,side*7.72,.045,2.24,.06,frame);
   }else facadeStrip(a,b,y+2.78,2.24,z,rot,v+1);
  }
 }
 // End walls have the same horizontal panel courses; limited visibility in references.
 for(const side of [-1,1])for(let band=0;band<2;band++)for(let i=0;i<8;i++){
  const g=new T.Group();const prev=building.children.length;
  facadeStrip(-8+i*2,-6+i*2,y+(band===0?.82:2.78),band===0?1.61:2.24,0,0,(i+f*3+band)%8);
  const o=building.children[prev];o.position.set(side*24.03,o.position.y,-7+i*2);o.rotation.y=side*Math.PI/2;
 }
}

const roofY=12.75,roofObstacles=[];
const roofStone=mat('#b6b4a7'),deck=mat('#8d7a60'),soffit=mat('#8b6945'),plantMats=['#5e703b','#74804a','#425c38','#89944e'].map(c=>mat(c,.95));
box(1,roofY,0,38,.08,15.7,roofStone);
for(const z of [-7.8,7.8])box(0,roofY+.53,z,48,1.06,.16,rust);
for(const x of [-23.8,23.8])box(x,roofY+.53,0,.16,1.06,15.6,rust);
for(let x=-23;x<24;x+=1.2)box(x,roofY+.047,0,.012,.005,15.4,mat('#93958c'));
for(let z=-7;z<8;z+=1.2)box(0,roofY+.048,z,47.4,.005,.012,mat('#93958c'));
const pergolas=gardenPavilions;
const plantClusters=[];let gardenSeed=31;const gardenRnd=()=>{gardenSeed=(gardenSeed*1664525+1013904223)>>>0;return gardenSeed/4294967296;};
for(const [bi,[x,z,w,d]] of gardenBeds.entries())for(let i=0;i<(bi<4?18:10);i++){
 const count=bi<4?18:10,cols=bi<4?5:3,rows=Math.ceil(count/cols);
 const px=x+((i%cols+.5)/cols-.5)*(w-.45)+(gardenRnd()-.5)*.15,pz=z+((Math.floor(i/cols)+.5)/rows-.5)*(d-.4)+(gardenRnd()-.5)*.12;
 const h=i%5===0?1.05+gardenRnd()*.35:.35+gardenRnd()*.6;
 plantClusters.push([px,roofY+.24,pz,.68+gardenRnd()*.18,h,i%3]);
}

const portalStart=building.children.length;
// Portal photographed at center of long facade: open glazed doors for the walkable prototype.
box(0,4.2,9.2,15.6,.35,3,rust);box(-7.6,2.45,9.2,.35,3.5,3,rust,building,true);
box(0,4.59,8.04,15.1,.43,.18,rust);
box(7.6,2.45,9.2,.35,3.5,3,rust);box(-5.0,2.5,8.06,4.8,3.2,.18,rust,building,true);box(5.0,2.5,8.06,4.8,3.2,.18,rust,building,true);
// Glass sidelights leave a 3.2m usable opening.
const glazing=new T.MeshPhysicalMaterial({color:'#baccc9',transparent:true,opacity:.2,roughness:.15,metalness:0,side:T.DoubleSide,depthWrite:false});
for(const x of [-2.1,2.1]){box(x,2.4,8.12,.9,2.9,.04,glazing);for(const dx of [-.5,.5])box(x+dx,2.4,8.18,.055,3,.09,frame);}
box(0,3.9,8.15,5.3,.08,.12,frame);
// Doors are shown open; hinged wings fold inside the vestibule.
for(const x of [-1.58,1.58]){box(x,2.35,7.35,.04,2.8,1.4,glazing);box(x,2.35,6.64,.06,2.8,.06,frame);box(x,1.98,6.8,.08,.5,.07,rust);}
// Complete the open leaf frames, paired pull handles, threshold and panel seams.
const pullMetal=mat('#a1a19a',.3,.75),panelJoint=mat('#4e342b',.92);
for(const x of [-1.58,1.58]){
 for(const yy of [.95,3.75])box(x,yy,7.35,.065,.055,1.4,frame);
 for(const sign of [-1,1]){box(x+sign*.075,2.05,6.92,.025,.5,.025,pullMetal);for(const yy of [1.83,2.27])box(x+sign*.045,yy,6.92,.08,.022,.022,pullMetal);}
}
box(0,.925,8.12,5.2,.025,.16,pullMetal);
for(const x of [-6.6,-5.4,-4.2,4.2,5.4,6.6])box(x,2.5,8.162,.008,3.15,.006,panelJoint);
for(const x of [-6,-3,0,3,6]){box(x,4.015,9.05,.11,.012,.11,white);box(x,4.015,9.95,.11,.012,.11,white);}

for(const x of [-6,6]){const l=new T.PointLight('#ffe0ad',4.5,5,2);l.position.set(x-13,3.7,9);scene.add(l);}

for(const o of building.children.slice(portalStart))o.position.x-=13;
finishEntrance(building,rust,stone);

const wood=mat('#bba17b');
function cyl(x,y,z,r,h,m,parent=building){const o=new T.Mesh(new T.CylinderGeometry(r,r,h,24),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
// Campus planting: photographic setting translated into lightweight geometric trees.
const trunks=mat('#645b48'),leaves=[mat('#536b47'),mat('#627a51'),mat('#425d3e')];
let seed=13;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
function tree(x,z,scale=1){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(scale);scene.add(g);const t=new T.Mesh(new T.CylinderGeometry(.15,.3,6,9),trunks);t.position.y=3;t.castShadow=true;g.add(t);for(let i=0;i<18;i++){const o=new T.Mesh(new T.IcosahedronGeometry(1.1+rnd()*.65,2),leaves[i%3]);o.position.set((rnd()-.5)*4.7,5+rnd()*3.2,(rnd()-.5)*4);o.scale.y=.7+rnd()*.5;o.castShadow=true;g.add(o);}box(x,.15,z,2.4,.25,2.4,mat('#748360'),scene);}
// Reference-based context masses: pale long block behind, red-roof block farther back,
// low white laboratories in front. Distances and details remain approximate.
function contextBlock(name,x,z,w,d,h,style){
 const group=new T.Group();group.name=name;scene.add(group);
 const plaster=mat(style==='glass'?'#677f88':style==='white'?'#d6d5c7':'#bbb7a6',.84);
 box(x,h/2,z,w,h,d,plaster,group);box(x,h+.12,z,w+.4,.24,d+.4,mat('#a5a69f'),group);
 const floors=Math.round(h/3.3),cols=Math.floor(w/3.1);
 for(const side of [-1,1])for(let f=0;f<floors;f++)for(let j=0;j<cols;j++){
  const wx=x-w/2+1.5+j*(w-2)/cols,yy=1.9+f*3.3;
  box(wx,yy,z+side*(d/2+.045),style==='glass'?2.65:1.32,style==='glass'?2.9:1.65,.04,mat('#526b72',.26,.24),group);
  if(style!=='glass'){box(wx,yy-.88,z+side*(d/2+.16),1.5,.09,.3,white,group);if((j+f)%3===0)box(wx+1,yy-.1,z+side*(d/2+.25),.6,.46,.4,mat('#babcb5'),group);}
 }
 if(style==='red'){
  for(const side of [-1,1]){const roof=box(x,h+1.0,z+side*d/4,w+1,.16,d*.53,mat('#824e43'),group);roof.rotation.x=side*.28;}
 }
 if(style==='white')for(let i=0;i<5;i++){box(x-w/2+3+i*4,h+.6,z,1.4,.8,1.2,white,group);cyl(x-w/2+3+i*4,h+1.2,z,.25,.55,mat('#a7aaa6'),group);}
}
contextBlock('Behind_pale_long_block',-2,-27,50,12,22,'pale');
contextBlock('Farther_red_roof_block',-13,-47,56,10,20,'red');
contextBlock('Xue3_across_junction',0,46,46,14,16,'white');
contextBlock('Xue4_toward_gate',0,72,43,13,16,'white');
contextBlock('Northwest2_beside_gate',62,79,30,14,16,'pale');
// Approximate distant campus/city backdrop, not a surveyed reconstruction.
for(const [x,z,w,d,h,style] of [[85,-28,21,15,33,'glass'],[91,32,25,19,27,'pale'],[-58,-70,23,19,39,'glass'],[2,94,49,14,22,'white'],[100,-75,28,22,45,'glass']])contextBlock('Distant_context',x,z,w,d,h,style);

for(const [x,z,h] of [[-37,-40,8],[-35,-23,10],[-35,-5,8],[-35,12,9],[-27,18,7],[20,19,8],[27,5,9],[27,-13,10],[27,-29,9],[27,36,8],[-19,33,7],[-48,24,9]])plantClusters.push([x,.15,z,2.3,h,3]);
for(let x=-28;x<=28;x+=1.1)plantClusters.push([x,.23,29.1,.42,.65,0]);
const hemi=new T.HemisphereLight('#f1f6ff','#aaa59a',1.15);scene.add(hemi);
const sun=new T.DirectionalLight('#ffe2b1',4.6);sun.position.set(-24,32,38);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-48,right:48,top:45,bottom:-45,near:1,far:110});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;sun.shadow.bias=-.0002;scene.add(sun);sun.target.position.set(0,0,0);scene.add(sun.target);
// V3: reproducible procedural material maps, not photographs pasted onto facades.
function surfaceMap(kind){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),im=ctx.createImageData(256,256);
 let n=113;const noise=()=>{n=(1664525*n+1013904223)>>>0;return n/4294967296;};
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  let v=kind==='wood'?175+22*Math.sin(y*.5+3*Math.sin(x*.024))+10*Math.sin(y*2+x*.011):210+10*Math.sin(x*.11)*Math.sin(y*.09)+18*(noise()-.5);
  const i=(y*256+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;
 }ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(kind==='wood'?2:3,kind==='wood'?10:5);t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t;
}
const mineralMap=surfaceMap('mineral'),grainMap=surfaceMap('wood');
for(const m of grcMats){m.bumpMap=mineralMap;m.bumpScale=.018;m.roughnessMap=mineralMap;m.roughness=.72;m.metalness=.12;}
for(const m of [deck,soffit,wood]){m.map=grainMap;m.bumpMap=grainMap;m.bumpScale=.018;m.roughness=.78;}
rust.bumpMap=mineralMap;rust.bumpScale=.008;rust.roughness=.67;
roofStone.bumpMap=mineralMap;roofStone.bumpScale=.013;
// Sky reflection light for glass and bronzed surface highlights.
const skyCanvas=document.createElement('canvas');skyCanvas.width=512;skyCanvas.height=256;
const skyCtx=skyCanvas.getContext('2d'),skyGradient=skyCtx.createLinearGradient(0,0,0,256);
skyGradient.addColorStop(0,'#71ade7');skyGradient.addColorStop(.48,'#c6e3fa');skyGradient.addColorStop(.52,'#b2b5a5');skyGradient.addColorStop(1,'#6e7667');skyCtx.fillStyle=skyGradient;skyCtx.fillRect(0,0,512,256);
const skyTexture=new T.CanvasTexture(skyCanvas);skyTexture.mapping=T.EquirectangularReflectionMapping;skyTexture.colorSpace=T.SRGBColorSpace;
const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromEquirectangular(skyTexture).texture;scene.environmentIntensity=.65;scene.background=skyTexture;
// Additional small leaf clusters break up the uniform hedge silhouette.
// Poly Haven CC0 photographic material maps. Surface scale is explicitly set.
const textureLoader=new T.TextureLoader();
async function pbrMaps(id,rx,ry){
 const maps=await Promise.all(['Diffuse','nor_gl','Rough'].map(channel=>textureLoader.loadAsync('./campus-v35/assets/'+id+'_'+channel+'.jpg')));
 maps.forEach(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;});maps[0].colorSpace=T.SRGBColorSpace;
 return {map:maps[0],normalMap:maps[1],roughnessMap:maps[2]};
}
const [deckMaps,pavingMaps,metalMaps]=await Promise.all([pbrMaps('wood_planks_grey',1.4,1.8),pbrMaps('concrete_pavement',16,5),pbrMaps('rusty_metal',1.5,1)]);
const warmTimber=await textureLoader.loadAsync('./campus-v35/assets/warm-timber-v23.jpg');warmTimber.colorSpace=T.SRGBColorSpace;warmTimber.wrapS=warmTimber.wrapT=T.RepeatWrapping;warmTimber.repeat.set(1.4,1.8);warmTimber.anisotropy=8;
for(const m of [deck,soffit]){m.map=warmTimber;m.color.set('#ffffff');m.normalMap=deckMaps.normalMap;m.normalScale.set(.24,.24);m.bumpMap=null;m.roughness=.76;m.needsUpdate=true;}
Object.assign(roofStone,pavingMaps);roofStone.color.set('#e0ded4');roofStone.normalScale.set(.4,.4);roofStone.bumpMap=null;roofStone.needsUpdate=true;
rust.map=weatheredMap('#613b29','#80513a',5);rust.normalMap=null;rust.roughnessMap=null;rust.color.set('#ffffff');rust.roughness=.83;rust.metalness=0;rust.bumpMap=null;rust.needsUpdate=true;
stone.map=weatheredMap('#5f5e56','#89877a',8);stone.color.set('#ffffff');stone.roughness=.79;stone.metalness=0;
for(const m of grcMats){m.map=weatheredMap('#364c60','#425d72',4);m.color.set('#ffffff');m.normalMap=null;m.bumpMap=null;m.roughnessMap=null;m.metalness=0;m.roughness=.6;m.needsUpdate=true;}
// Replace the recreated envelope with geometry and baked materials from the calibrated Blender source.
const superseded=[];
scene.traverse(o=>{if(o.isMesh&&(grcMats.includes(o.material)||o.material===rust||o.material===stone||o.name.startsWith('Building identity')||/Antislip groove|Vertical panel joint/.test(o.name)))superseded.push(o);});
for(const o of superseded)o.removeFromParent();
// Batch static parts by material. Geometry and visual detail remain unchanged.
scene.updateMatrixWorld(true);const batches=new Map(),originalMeshes=[];
scene.traverse(o=>{if(o.isMesh&&!o.material.transparent){if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(o.geometry.clone().applyMatrix4(o.matrixWorld));originalMeshes.push(o);}});
for(const [material,geometries] of batches){const geometry=mergeGeometries(geometries.map(g=>g.index?g.toNonIndexed():g),false);if(geometry){const mesh=new T.Mesh(geometry,material);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);}}
for(const mesh of originalMeshes)mesh.removeFromParent();
await loadCalibratedShell(scene);
const gardenRoot=await buildGarden(scene,roofObstacles);
// Curved leaf geometry: shared instances with varied orientation, size and canopy silhouette.
const leafPositions=[],leafUV=[],leafIndices=[];
for(let i=0;i<=6;i++){const t=i/6,w=Math.sin(Math.PI*t)*.5;for(const sign of [-1,1]){leafPositions.push(sign*w,t-.5,.16*Math.sin(Math.PI*t));leafUV.push(sign===-1?0:1,t);}}
for(let i=0;i<6;i++){const j=i*2;leafIndices.push(j,j+1,j+2,j+1,j+3,j+2);}
const leafGeo=new T.BufferGeometry();leafGeo.setAttribute('position',new T.Float32BufferAttribute(leafPositions,3));leafGeo.setAttribute('uv',new T.Float32BufferAttribute(leafUV,2));leafGeo.setIndex(leafIndices);leafGeo.computeVertexNormals();
const leafMaterial=new T.MeshStandardMaterial({color:'#ffffff',roughness:.82,side:T.DoubleSide});
const leafCount=plantClusters.reduce((a,c)=>a+(c[5]===3?1400:420),0),foliage=new T.InstancedMesh(leafGeo,leafMaterial,leafCount);
foliage.name='Instanced_canopy_leaves';foliage.castShadow=true;foliage.receiveShadow=true;const dummy=new T.Object3D(),leafColor=new T.Color();let li=0;
for(const [x,y,z,r,h,kind] of plantClusters){
 const n=kind===3?1400:420;
 for(let i=0;i<n;i++){
  const theta=gardenRnd()*Math.PI*2,u=gardenRnd()*2-1,rr=Math.pow(gardenRnd(),.33),radial=Math.sqrt(1-u*u)*rr;
  dummy.position.set(x+Math.cos(theta)*r*radial,y+(kind===3?h*.55:h*.48)+u*h*.43*rr,z+Math.sin(theta)*r*radial);
  dummy.rotation.set((gardenRnd()-.5)*2.5,gardenRnd()*6.28,gardenRnd()*6.28);
  const scale=kind===3?.22+gardenRnd()*.2:.055+gardenRnd()*.055;dummy.scale.set(scale*.65,scale,scale);dummy.updateMatrix();foliage.setMatrixAt(li,dummy.matrix);
  leafColor.setHSL(.19+gardenRnd()*.075,.28+gardenRnd()*.22,.24+gardenRnd()*.17);foliage.setColorAt(li++,leafColor);
 }
}
scene.add(foliage);
// Thin arched grass blades among shrubs, avoiding identical flat hedge tops.
const grassVerts=[];
for(const [x,y,z,r,h,kind] of plantClusters.filter((c,i)=>c[5]!==3&&i%4===0))for(let i=0;i<40;i++){
 const angle=gardenRnd()*6.28,len=.5+gardenRnd()*.9,bend=.15+gardenRnd()*.35,bx=x+(gardenRnd()-.5)*.4,bz=z+(gardenRnd()-.5)*.4;
 for(let j=0;j<5;j++){const t=j/5,tt=(j+1)/5,ww=.014*(1-t);const a=[bx+Math.cos(angle)*bend*t*t,y+len*t,bz+Math.sin(angle)*bend*t*t],b=[bx+Math.cos(angle)*bend*tt*tt,y+len*tt,bz+Math.sin(angle)*bend*tt*tt];grassVerts.push(a[0]-ww,a[1],a[2],a[0]+ww,a[1],a[2],b[0],b[1],b[2]);}
}
const grassGeo=new T.BufferGeometry();grassGeo.setAttribute('position',new T.Float32BufferAttribute(grassVerts,3));grassGeo.computeVertexNormals();const grasses=new T.Mesh(grassGeo,new T.MeshStandardMaterial({color:'#8b8952',roughness:1,side:T.DoubleSide}));grasses.castShadow=true;scene.add(grasses);
// Volumetric context trees have trunks and branching, not spherical placeholder crowns.
for(const [x,y,z,r,h,kind] of plantClusters.filter(c=>c[5]===3)){const trunk=new T.Mesh(new T.CylinderGeometry(.12,.24,h*.65,8),trunks);trunk.position.set(x,h*.325,z);trunk.castShadow=true;scene.add(trunk);}
const interior=buildInterior(scene,camera,renderer);
await loadInteriorAO(interior);
const flowerStats=addFlowers(scene,roofY);
refineScene(scene,foliage,plantClusters,roofY);
await addPlantAssets(scene,foliage,plantClusters);
await addCampusForeground(scene); refineCampusVegetation(scene);dressCampus(scene);addCampusJunction(scene);refineGround(scene);
const physicalSky=new Sky();physicalSky.scale.setScalar(1800);physicalSky.visible=false;scene.add(physicalSky);
physicalSky.material.uniforms.turbidity.value=2;
physicalSky.material.uniforms.rayleigh.value=2.5;
physicalSky.material.uniforms.mieCoefficient.value=.004;
physicalSky.material.uniforms.mieDirectionalG.value=.8;
physicalSky.material.uniforms.sunPosition.value.copy(sun.position).normalize();
const specimenTrees=[];
for(const [i,x,z] of [[0,-29,24],[1,29,24],[2,-29,-15],[3,29,-15]]){
 const tree=new Tree();tree.loadPreset('Oak Medium');tree.options.seed=153+i*7;tree.generate();const oldLeaf=tree.leavesMesh.material;tree.leavesMesh.material=new T.MeshStandardMaterial({map:oldLeaf.map,color:'#f5ffe5',roughness:.82,side:T.DoubleSide,alphaTest:oldLeaf.alphaTest,emissive:'#76944b',emissiveMap:oldLeaf.map,emissiveIntensity:.14});const size=new T.Box3().setFromObject(tree).getSize(new T.Vector3());tree.scale.setScalar(Math.min(9/size.y,7/size.x,7/size.z));tree.position.set(x,0,z);scene.add(tree);specimenTrees.push(tree);
}

scene.updateMatrixWorld(true);
const environment=scene.environment;
const remove=[];scene.traverse(o=>{if(o.isLight||o===physicalSky)remove.push(o);if(o.isMesh&&environment){for(const m of(Array.isArray(o.material)?o.material:[o.material])){if(m.isMeshStandardMaterial){m.envMap=environment;m.envMapIntensity=.85;}}}});
remove.forEach(o=>o.removeFromParent());
const group=new T.Group();group.name='Complete_campus_V35';while(scene.children.length)group.add(scene.children[0]);
return group;
}
