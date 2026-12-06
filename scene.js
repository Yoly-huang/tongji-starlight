import './restart-tree.js?v=release39';
import {installInteraction} from './interaction.js?v=release39';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(innerWidth,innerHeight);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;document.body.appendChild(renderer.domElement);
const scene=new T.Scene(),camera=new T.OrthographicCamera(-7.66,7.66,6.94,-6.94,.1,100);camera.position.z=25;
const tree=new T.Group();scene.add(tree);scene.add(new T.HemisphereLight(0xffe2d1,0x56314f,.3));const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(renderer),.04).texture;
for(const [x,y,z,c,p] of [[-5,8,10,0xffd1ac,70],[7,4,5,0xffa0bb,45],[-3,-5,5,0xc5a3ec,20]]){let l=new T.PointLight(c,p);l.position.set(x,y,z);scene.add(l)}
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));const bloom=new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.65,.82,1.12);composer.addPass(bloom);composer.addPass(new OutputPass());
const canvas=document.createElement('canvas');canvas.width=canvas.height=256;let ctx=canvas.getContext('2d');let g=ctx.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#fff5df');g.addColorStop(.025,'rgba(255,220,180,.85)');g.addColorStop(.10,'rgba(246,142,173,.25)');g.addColorStop(.35,'rgba(246,142,173,.065)');g.addColorStop(1,'rgba(246,142,173,0)');ctx.fillStyle=g;ctx.fillRect(0,0,256,256);const glowTex=new T.CanvasTexture(canvas);
function glow(x,y,z,size,strength=1){let m=new T.SpriteMaterial({map:glowTex,color:new T.Color(strength,strength*.72,strength*.65),transparent:true,depthWrite:false,blending:T.AdditiveBlending});let s=new T.Sprite(m);s.position.set(x,y,z);s.scale.set(size,size,1);tree.add(s);return s}
const bgc=document.createElement('canvas');bgc.width=bgc.height=512;ctx=bgc.getContext('2d');g=ctx.createRadialGradient(235,260,5,256,256,360);g.addColorStop(0,'#603247');g.addColorStop(.65,'#351d31');g.addColorStop(1,'#140e1a');ctx.fillStyle=g;ctx.fillRect(0,0,512,512);scene.background=new T.CanvasTexture(bgc);scene.background.colorSpace=T.SRGBColorSpace;const key=new T.DirectionalLight(0xffdfc4,1.3);key.position.set(-6,8,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:40});key.shadow.bias=-.00008;key.shadow.normalBias=.004;scene.add(key);const rim=new T.DirectionalLight(0xffa9c4,.65);rim.position.set(4,2,-3);scene.add(rim);
let seed=131;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const loader=new GLTFLoader();const [landmarks,...models]=await Promise.all([fetch('layout.json').then(r=>r.json()),...['A01','A02','A03','A04','A05','A06','O11','O14','BOOK60','BOOK120','BOOK150'].map(a=>loader.loadAsync('assets/'+a+'.glb?v=5').then(g=>g.scene))]);
// Each source book is rigid. Merge its same-material pieces once before cloning.
for(const model of models){model.updateMatrixWorld(true);const buckets=new Map();model.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);const flat=g.index?g.toNonIndexed():g;const key=o.material.uuid+Object.keys(flat.attributes).sort().join();let bucket=buckets.get(key);if(!bucket)buckets.set(key,bucket={material:o.material,geometries:[]});bucket.geometries.push(flat)});const meshes=[];for(const {material,geometries} of buckets.values()){const merged=mergeGeometries(geometries,false);if(!merged)throw new Error('Book geometry merge failed');meshes.push(new T.Mesh(merged,material));for(const g of geometries)g.dispose()}model.clear();model.position.set(0,0,0);model.rotation.set(0,0,0);model.scale.setScalar(1);model.add(...meshes);}

// Fine paper fibers and leather grain. Textures describe surface relief, not silhouette.
function grainTexture(){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='#888';q.fillRect(0,0,256,256);for(let i=0;i<22000;i++){let v=100+Math.floor(rnd()*55);q.fillStyle=`rgb(${v},${v},${v})`;q.fillRect(rnd()*256,rnd()*256,1,1)}let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t}const grain=grainTexture();
for(const model of models)model.traverse(o=>{if(!o.isMesh)return;const m=o.material;o.castShadow=true;o.receiveShadow=true;m.envMapIntensity=.23;if(/leather|silk|binding/i.test(m.name)){m.metalness=.08;m.roughness=.43;m.bumpMap=grain;m.bumpScale=.004;}if(/ivory/i.test(m.name)){m.color.set('#efddc4');m.roughness=.78;m.metalness=0;m.side=T.DoubleSide;}if(/foil/i.test(m.name)){m.color.set('#d6b184');m.metalness=.8;m.roughness=.3;m.envMapIntensity=1.4;}});
const objects=[],photos=[];
function fitModel(model,entry,rot){const outer=new T.Group(),inner=model.clone(true);const palette=['#b16e83','#95728e','#be8898','#cda2a2','#8e789b','#ad657b','#d3b6a1'];let color=entry.id.startsWith('O')?palette[parseInt(entry.id.slice(1))%palette.length]:(entry.color||palette[Math.floor(rnd()*palette.length)]);const pageTone=['#f0dfc6','#ead7bd','#efdfcc'][Math.floor(rnd()*3)];inner.traverse(o=>{if(!o.isMesh)return;o.material=o.material.clone();let m=o.material;if(/leather|silk|binding/i.test(m.name)){m.color.set(color);m.roughness=.51+rnd()*.08;m.emissive=new T.Color(color);m.emissiveIntensity=.015;}if(/foil/i.test(m.name)){m.emissive=new T.Color('#f4b879');m.emissiveIntensity=.10;}if(/ivory/i.test(m.name)){m.color.set(pageTone);m.emissive=new T.Color('#e3b58c');m.emissiveIntensity=.025;}});inner.rotation.set(...rot);inner.updateMatrixWorld(true);const b=new T.Box3().setFromObject(inner),sz=b.getSize(new T.Vector3()),ce=b.getCenter(new T.Vector3());inner.position.sub(ce);outer.add(inner);outer.scale.set(entry.width_px/100/sz.x,entry.height_px/100/sz.y,Math.min(entry.width_px/100/sz.x,entry.height_px/100/sz.y));if(entry.id.startsWith('O')){const scale=Math.min(entry.width_px/100/sz.x,entry.height_px/100/sz.y);outer.scale.setScalar(scale);}outer.position.set((entry.x_px-766)/100,(694-entry.y_px)/100,(rnd()-.5)*.65);outer.userData.home=outer.position.clone();outer.userData.id=entry.id;tree.add(outer);objects.push(outer);return outer}
for(const e of landmarks){if(e.id.startsWith('P'))continue;const k=e.id[0],n=parseInt(e.id.slice(1));let idx=k==='S'?1:k==='O'?([3,7,10].includes(n)?8:[1,4,6,9,12].includes(n)?9:10):k==='T'?5:0;
const rot=k==='S'?[.38,.16,-.05]:k==='O'?[.40+(n%3)*.07,(n%2?-.18:.18),-e.rotation_screen_deg*Math.PI/180]:k==='T'?[Math.PI/2,0,0]:[1.12,-.22,-e.rotation_screen_deg*Math.PI/180];
const ob=fitModel(models[idx],e,rot);if(k==='O')ob.userData.opening=[60,120,150][idx-8];if(k==='T'){ob.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.emissive=new T.Color('#ffb781');o.material.emissiveIntensity=4.0}});glow(ob.position.x,ob.position.y,1,.75,1.4)}}
// Small books now use individually marked reference positions (F01–F44).
function mountain(){let c=document.createElement('canvas');c.width=240;c.height=250;let q=c.getContext('2d'),a=q.createLinearGradient(0,0,0,250);a.addColorStop(0,'#b494b4');a.addColorStop(.4,'#efd0b0');a.addColorStop(1,'#3b3556');q.fillStyle=a;q.fillRect(0,0,240,250);for(let j=0;j<4;j++){q.beginPath();q.moveTo(0,250);for(let x=0;x<=240;x+=12)q.lineTo(x,110+j*25-rnd()*50);q.lineTo(240,250);q.fillStyle=['#9e809c','#796b8a','#5a5276','#383b58'][j];q.fill()}let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
for(const e of landmarks.filter(e=>e.id[0]==='P')){let p=new T.Group(),w=e.width_px/100,h=e.height_px/100;let frame=new T.Mesh(new T.BoxGeometry(w,h,.015),new T.MeshBasicMaterial({color:0xd3c8b5}));p.add(frame);let im=new T.Mesh(new T.PlaneGeometry(w*.83,h*.72),new T.MeshBasicMaterial({map:mountain()}));im.position.set(0,h*.055,.012);p.add(im);p.position.set((e.x_px-766)/100,(694-e.y_px)/100,1);p.rotation.z=-e.rotation_screen_deg*Math.PI/180;p.userData.home=p.position.clone();p.userData.image=im;p.userData.id=e.id;tree.add(p);photos.push(p)}
function spiral(t,phase=0,expand=0){const y=6.05-12.1*t,r=.12+5.3*t+expand,a=t*Math.PI*4.8+phase;return new T.Vector3(Math.cos(a)*r,y,Math.sin(a)*r)}
const path=new T.CatmullRomCurve3(Array.from({length:180},(_,i)=>spiral(i/179,.5,.15)));const points=path.getPoints(850);
tree.add(new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:new T.Color(2.3,1.45,1.65),transparent:true,opacity:.7})));
const dust=[],cols=[];for(let i=0;i<2300;i++){let p=path.getPoint(rnd());dust.push(p.x+(rnd()-.5)*.22,p.y+(rnd()-.5)*.18,p.z+(rnd()-.5)*.5);cols.push(1,.45+rnd()*.35,.46+rnd()*.25)}
for(let i=0;i<1600;i++){let a=rnd()*Math.PI*2,r=2.5+rnd()*3.5;dust.push(-1.2+Math.cos(a)*r,-6.24+Math.sin(a)*r*.055+(rnd()-.5)*.25,Math.sin(a)*r);cols.push(.7,.36,.46)}
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(dust,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));tree.add(new T.Points(geo,new T.PointsMaterial({size:3.2,map:glowTex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));
for(let i=0;i<65;i++){let p=path.getPoint(rnd());let s=glow(p.x,p.y,p.z+.1,.08+rnd()*.10,1.3);let len=.035+rnd()*.045;let gg=new T.BufferGeometry().setFromPoints([new T.Vector3(-len,0,0),new T.Vector3(len,0,0),new T.Vector3(0,-len*1.7,0),new T.Vector3(0,len*1.7,0)]);let cross=new T.LineSegments(gg,new T.LineBasicMaterial({color:0xffd3ae,transparent:true,opacity:.8}));cross.position.copy(s.position);tree.add(cross)}
const stars=[];for(let i=0;i<700;i++)stars.push((rnd()-.5)*30,(rnd()-.5)*20,-4-rnd()*6);let sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(stars,3));scene.add(new T.Points(sg,new T.PointsMaterial({color:0xe2b5cb,size:1.9,map:glowTex,transparent:true,opacity:.5,depthWrite:false})));
for(const e of landmarks.filter(e=>e.id[0]==='S')){if(rnd()<.8)glow((e.x_px-766+e.width_px*.25)/100,(694-e.y_px+e.height_px*.15)/100,1.5,.09+rnd()*.09,1.9)}
const haze=glow(-1.15,-6.3,.4,1, .8);haze.scale.set(11,.5,1);haze.material.opacity=.52;
const shimmer=[];
for(let i=0;i<105;i++){let yy=150+rnd()*1100,ww=(yy/1388)*600,xx=665+(rnd()-.5)*ww*2;let x=(xx-766)/100,y=(694-yy)/100;let sp=glow(x,y,1.7,.045+rnd()*.07,2.3);sp.material.opacity=.55+rnd()*.4;shimmer.push({sp,phase:rnd()*6.28,base:sp.material.opacity});if(i%2===0){let len=.025+rnd()*.035;let g=new T.BufferGeometry().setFromPoints([new T.Vector3(-len,0,0),new T.Vector3(len,0,0),new T.Vector3(0,-len*1.5,0),new T.Vector3(0,len*1.5,0)]);let gl=new T.LineSegments(g,new T.LineBasicMaterial({color:new T.Color(2,1.2,.85),transparent:true,opacity:.8}));gl.position.copy(sp.position);tree.add(gl)}}
for(let i=0;i<9;i++){let sp=glow(-6+i*1.2,-6.25+(rnd()-.5)*.14,.6,.65,1.2);sp.scale.set(.8,.10,1);sp.material.opacity=.42}

// Companion filaments follow separate outer turns, including the missing right-hand arcs.
const companionRoutes=[
 [[700,270],[820,319],[864,370],[807,421],[735,460],[795,535],[960,599],[1021,658],[1026,704],[975,749],[894,784],[889,859],[1062,913],[1177,984],[1210,1047],[1155,1109],[996,1165],[787,1223]],
 [[682,271],[807,323],[845,375],[793,426],[755,475],[838,546],[981,615],[1054,679],[1035,731],[954,789],[939,856],[1108,936],[1226,1014],[1196,1076],[1081,1134],[889,1203],[659,1255]]
];
for(let ri=0;ri<companionRoutes.length;ri++){
 let cp=new T.CatmullRomCurve3(Array.from({length:180},(_,i)=>spiral(i/179,.9+(ri+1)*.38,.28+ri*.16)));
 for(let strand=0;strand<2;strand++){
  let vv=cp.getPoints(850).map((p,i)=>p.clone().add(new T.Vector3(Math.sin(i*.023+strand)*.045*strand,Math.cos(i*.019)*.035*strand,0)));
  tree.add(new T.Line(new T.BufferGeometry().setFromPoints(vv),new T.LineBasicMaterial({color:new T.Color(2.4,1.5,1.8),transparent:true,opacity:strand?.25:.48,depthWrite:false,blending:T.AdditiveBlending})));
 }
 let pos=[];for(let i=0;i<1100;i++){let p=cp.getPoint(rnd());pos.push(p.x+(rnd()-.5)*.17,p.y+(rnd()-.5)*.17,p.z+(rnd()-.5)*.3)}
 let gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(pos,3));tree.add(new T.Points(gg,new T.PointsMaterial({color:new T.Color(2,1,1.25),map:glowTex,size:3.0,transparent:true,opacity:.75,depthWrite:false,blending:T.AdditiveBlending})));
 for(let i=0;i<22;i++){let p=cp.getPoint(rnd()),sp=glow(p.x,p.y,p.z,.12,2.6);let l=.045+rnd()*.035;let g=new T.BufferGeometry().setFromPoints([new T.Vector3(-l,0,0),new T.Vector3(l,0,0),new T.Vector3(0,-l*1.4,0),new T.Vector3(0,l*1.4,0)]);let star=new T.LineSegments(g,new T.LineBasicMaterial({color:new T.Color(2.8,1.6,1.1),transparent:true,opacity:.85}));star.position.copy(p);tree.add(star)}
}
// Full volumetric tree, not a screen-space relief.
const stairs=objects.filter(o=>o.userData.id.startsWith('S')).sort((a,b)=>b.position.y-a.position.y);
const baseSteps=[...stairs];for(let i=stairs.length;i<72;i++){const o=baseSteps[Math.floor(i*baseSteps.length/72)].clone(true);o.userData={...o.userData,home:new T.Vector3(),id:'STEP'+i};tree.add(o);stairs.push(o);}
for(let i=0;i<stairs.length;i++){const o=stairs[i],t=.14+.82*i/(stairs.length-1),q=spiral(t,.1);o.position.copy(q);const inner=o.children[0];inner.rotation.set(.52,0,0);inner.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(inner),sz=bb.getSize(new T.Vector3());const scale=(.35+1.12*t)/sz.x;o.scale.setScalar(scale);o.rotation.y=-t*Math.PI*4.8-.1;o.userData.home.copy(o.position);}
let volumeIndex=0;
for(const o of objects){const kind=o.userData.id[0];if(kind==='S')continue;if(kind==='T'){o.position.x=0;o.position.z=0;const copy=o.clone(true);copy.rotation.y=Math.PI/2;tree.add(copy);continue;}
 const n=parseInt(o.userData.id.slice(1)),t=T.MathUtils.clamp((6.05-o.position.y)/12.1,.03,1),r=(.15+5.1*t)*(kind==='O'?.78:kind==='F'?.65:.88);
 const a=kind==='O'?(.7+n*2.4):(.3+volumeIndex++*2.3999632297);o.position.x=Math.cos(a)*r;o.position.z=Math.sin(a)*r;
 o.rotation.y=kind==='O'?-.30+Math.sin(n)*.40:Math.sin(a)*.6;
 if(kind==='F')o.scale.multiplyScalar(.95);if(kind==='C')o.scale.multiplyScalar(1.05);
 // Keep floating volumes away from the actual stair centerline.
 const near=stairs.reduce((best,p)=>p.position.distanceToSquared(o.position)<best.position.distanceToSquared(o.position)?p:best,stairs[0]);if(near.position.distanceTo(o.position)<.65){o.position.y+=.48;o.position.multiply(new T.Vector3(.90,1,.90));}
 o.userData.home.copy(o.position);
}
// Six independent photo slots; cloned materials keep uploads independent.
const originalPhotoCount=photos.length;
while(photos.length<6){const source=photos[photos.length%originalPhotoCount],p=source.clone(true);p.traverse(o=>{if(o.isMesh)o.material=o.material.clone();});p.userData.image=p.children[1];p.userData.id='P'+(photos.length+1);p.position.y=4.5-(photos.length-originalPhotoCount)*3.8;p.userData.home=p.position.clone();tree.add(p);photos.push(p);}
for(let i=0;i<photos.length;i++){const o=photos[i],t=(6.05-o.position.y)/12.1,r=.2+5.1*t,a=.5+i*2.1;o.position.x=Math.cos(a)*r;o.position.z=Math.sin(a)*r;o.rotation.y=Math.PI/2-a;o.userData.home.copy(o.position);o.userData.image.material.side=T.DoubleSide;}
// Ordered personal memories, fitted with UV cropping (original files remain unchanged).
const memories=await Promise.all([1,2,3,4].map(n=>new T.TextureLoader().loadAsync('assets/memory-'+String(n).padStart(2,'0')+'.jpg')));
for(let i=0;i<photos.length;i++){
 const p=photos[i],image=p.userData.image,number=i%4+1,tx=memories[i%4].clone();
 const aspect=image.geometry.parameters.width/image.geometry.parameters.height,sourceAspect=tx.image.width/tx.image.height;
 tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 if(sourceAspect<aspect){tx.repeat.y=sourceAspect/aspect;tx.offset.y=(1-tx.repeat.y)*[.43,.28,.58,.48][i%4];}else{tx.repeat.x=aspect/sourceAspect;tx.offset.x=(1-tx.repeat.x)*.5;}
 tx.needsUpdate=true;image.material.map=tx;image.material.needsUpdate=true;p.userData.memoryNumber=number;
 const c=document.createElement('canvas');c.width=256;c.height=64;const q=c.getContext('2d');q.font='28px serif';q.textAlign='center';q.fillStyle='#756b60';q.fillText(String(number).padStart(2,'0'),128,43);
 const labelMap=new T.CanvasTexture(c);labelMap.colorSpace=T.SRGBColorSpace;
 const h=p.children[0].geometry.parameters.height,w=p.children[0].geometry.parameters.width;
 const label=new T.Mesh(new T.PlaneGeometry(w*.6,h*.14),new T.MeshBasicMaterial({map:labelMap,transparent:true,depthWrite:false}));label.position.set(0,-h*.39,.014);label.userData.photoOverlay=true;p.add(label);
}
// Remove flat reference-position glows; distribute their depth around cone.
for(const child of tree.children){if(child.isSprite&&child.position.y>-6){const t=T.MathUtils.clamp((6.05-child.position.y)/12.1,0,1),a=rnd()*Math.PI*2,r=t*5.4;child.position.x=Math.cos(a)*r;child.position.z=Math.sin(a)*r;}}
// Intermediate volumes fill the cone between the spiral turns.
const smallSources=objects.filter(o=>o.userData.id.startsWith('F'));
const closedSources=objects.filter(o=>o.userData.id.startsWith('C'));
const openSources=objects.filter(o=>o.userData.id.startsWith('O'));
const occupied=objects.map(o=>({p:o.position.clone(),r:o.userData.id.startsWith('O')?.52:.30}));
for(let i=0;i<112;i++){
 const t=.12+.83*((i*.61803398875)%1),a=i*2.39996323+.8,r=(.15+5.0*t)*(.24+.68*((i*.41421356)%1));
 const pos=new T.Vector3(Math.cos(a)*r,6.05-12.1*t,Math.sin(a)*r);
 if(occupied.some(q=>q.p.distanceTo(pos)<q.r+.12))continue;
 const isOpen=i%13===0,isMid=i%4===0,source=(isOpen?openSources:isMid?closedSources:smallSources);const o=source[i%source.length].clone(true);
 o.position.copy(pos);o.rotation.set(0,Math.sin(a)*.42,0);
 const inner=o.children[0];inner.rotation.set(isOpen?.62:1.02,isOpen?.12:-.18,Math.sin(i*2)*.42);
 const box=new T.Box3().setFromObject(inner),size=box.getSize(new T.Vector3());const w=(isOpen?.48+.62*t:isMid?.32+.45*t:.15+.24*t);o.scale.setScalar(w/Math.max(size.x,.01));
 o.userData={id:'VOLUME'+i,home:pos.clone()};tree.add(o);occupied.push({p:pos,r:isOpen?.43:.22});
}
// Widen radial placement, preserving every book's shape and tree height.
function fullerRadius(y){const t=T.MathUtils.clamp((6.05-y)/12.1,0,1);return 1.08+.24*Math.sin(t*Math.PI*.75);}
for(const child of tree.children){
 if(child.isLine||child.isLineSegments||child.isPoints){const a=child.geometry?.attributes.position;if(a){for(let i=0;i<a.count;i++){const factor=fullerRadius(a.getY(i)+child.position.y);a.setXYZ(i,a.getX(i)*factor,a.getY(i),a.getZ(i)*factor);}a.needsUpdate=true;child.geometry.computeBoundingSphere();}}
 const factor=fullerRadius(child.position.y);child.position.x*=factor;child.position.z*=factor;
 if(child.userData.home)child.userData.home=child.position.clone();
}

// Volumetric star dust: independent implementation inspired by Nazarick0912/Christmas.
// Uniform disk sampling fills the interior; a softer outer shell defines the silhouette.
const pinkPositions=[],pinkSizes=[],pinkPhases=[],pinkColors=[],pinkOpacity=[];
function dustGaussian(){return Math.sqrt(-2*Math.log(Math.max(rnd(),.00001)))*Math.cos(rnd()*Math.PI*2);}
for(let i=0;i<19000;i++){
 const t=.035+.945*Math.pow(rnd(),.72),y=6.05-12.1*t;
 const radius=(.12+5.3*t)*fullerRadius(y),a=rnd()*Math.PI*2;
 // A Gaussian radial falloff has no clipped cone wall; loose wisps extend outside.
 const radial=i%5<3 ? Math.abs(.64+dustGaussian()*.23) : Math.abs(dustGaussian())*.48;
 const r=radius*radial,x=Math.cos(a)*r,z=Math.sin(a)*r;
 const cloud=.5+.5*Math.sin(y*1.35+x*.66+Math.sin(z*.85))*Math.cos(z*.57-y*.48);
 if(rnd()>.22+.78*cloud*cloud)continue;
 const fade=Math.exp(-Math.pow(radial/1.15,6));
 pinkPositions.push(x,y+dustGaussian()*.16,z);
 pinkSizes.push(i%47===0?4+rnd()*2:1.2+rnd()*2.1);
 pinkPhases.push(rnd()*6.283);pinkOpacity.push(fade*(.48+rnd()*.52));
 const c=new T.Color().setRGB(1.85+rnd()*.35,.36+rnd()*.25,.82+rnd()*.32);
 pinkColors.push(c.r,c.g,c.b);
}
const pinkGeometry=new T.BufferGeometry();
pinkGeometry.setAttribute('position',new T.Float32BufferAttribute(pinkPositions,3));
pinkGeometry.setAttribute('aSize',new T.Float32BufferAttribute(pinkSizes,1));
pinkGeometry.setAttribute('aOpacity',new T.Float32BufferAttribute(pinkOpacity,1));
pinkGeometry.setAttribute('aPhase',new T.Float32BufferAttribute(pinkPhases,1));
pinkGeometry.setAttribute('color',new T.Float32BufferAttribute(pinkColors,3));
const pinkMaterial=new T.ShaderMaterial({
 transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,vertexColors:true,
 uniforms:{uTime:{value:0},uPixelRatio:{value:renderer.getPixelRatio()}},
 vertexShader:`
 attribute float aSize; attribute float aPhase; attribute float aOpacity;
 uniform float uTime; uniform float uPixelRatio;
 varying vec3 vColor; varying float vAlpha;
 void main(){
  vec3 p=position;
  p.x+=.022*sin(uTime*.37+aPhase);p.y+=.035*sin(uTime*.44+aPhase*2.);
  vColor=color;vAlpha=aOpacity*(.65+.20*sin(uTime*(.65+aPhase*.11)+aPhase));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  gl_PointSize=aSize*uPixelRatio;
 }`,
 fragmentShader:`
 varying vec3 vColor; varying float vAlpha;
 void main(){
  float r=length(gl_PointCoord-.5)*2.;
  if(r>1.)discard;
  float halo=exp(-r*r*5.)*(1.-smoothstep(.65,1.,r));
  gl_FragColor=vec4(vColor,halo*vAlpha);
 }`
});
const pinkCloud=new T.Points(pinkGeometry,pinkMaterial);pinkCloud.name='Rose volumetric tree dust';tree.add(pinkCloud);

const crown=objects.find(o=>o.userData.id.startsWith('T'));if(crown){const halo=glow(0,crown.position.y,.15,1.55,1.8);halo.material.opacity=.72;}

// Small local clearance corrections against the actual stair geometry.
tree.updateMatrixWorld(true);
const stairBounds=stairs.map(o=>new T.Box3().setFromObject(o).expandByScalar(.055));
let clearanceAdjusted=0;
for(const book of tree.children.filter(o=>o.isGroup&&/^(C|O|F|VOLUME)/.test(o.userData.id||''))){
 const original=book.position.clone();let moved=false;
 for(let pass=0;pass<12;pass++){
  tree.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(book);
  const hit=stairBounds.find(b=>b.intersectsBox(bounds));if(!hit)break;
  const candidates=[];
  for(const axis of ['x','y','z']){for(const d of [hit.min[axis]-bounds.max[axis]-.025,hit.max[axis]-bounds.min[axis]+.025]){
   const delta=new T.Vector3();delta[axis]=d;
   const next=book.position.clone().add(delta);if(next.distanceTo(original)>.6)continue;
   const test=bounds.clone().translate(delta);let remaining=0;for(const b of stairBounds)if(test.intersectsBox(b))remaining++;
   candidates.push({delta,cost:Math.abs(d)*(axis==='y'?1.1:1)+remaining*.15});
  }}
  candidates.sort((a,b)=>a.cost-b.cost);if(!candidates.length)break;
  book.position.add(candidates[0].delta);moved=true;
 }
 if(moved){book.userData.home=book.position.clone();clearanceAdjusted++;}
}
console.info('Book/stair clearance adjusted:',clearanceAdjusted);

tree.position.x=-.65;
const ray=new T.Raycaster(),mouse=new T.Vector2();let selected=null,down=false,px=0,angle=0,auto=false;
function pick(x,y){mouse.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(mouse,camera);const hit=ray.intersectObjects(photos,true)[0];if(hit){let o=hit.object;while(!photos.includes(o))o=o.parent;selected=selected===o?null:o}}
const input=document.querySelector('#photos');function upload(files){[...files].filter(f=>f.type.startsWith('image/')).slice(0,photos.length).forEach((file,i)=>{let url=URL.createObjectURL(file);new T.TextureLoader().load(url,t=>{t.colorSpace=T.SRGBColorSpace;photos[i].userData.image.material.map=t;photos[i].userData.image.material.needsUpdate=true;URL.revokeObjectURL(url)})})}input.onchange=()=>upload(input.files);addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();upload(e.dataTransfer.files)});
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='u')input.click()});
function resize(){let aspect=innerWidth/innerHeight,h=Math.max(14.6,18.6/aspect);camera.left=-h*aspect/2;camera.right=h*aspect/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);resize();
const interaction=installInteraction({tree,scene,camera,renderer,photos,pinkCloud,glowTex});
// Sparse background snow: one draw call, GPU drift, behind the tree and photos.
const snowGeo=new T.BufferGeometry(),snowPositions=new Float32Array(1000*3);
for(let i=0;i<1000;i++){snowPositions[i*3]=(Math.random()-.5)*38;snowPositions[i*3+1]=(Math.random()-.5)*26;snowPositions[i*3+2]=-10-Math.random()*10;}
snowGeo.setAttribute('position',new T.BufferAttribute(snowPositions,3));
const snowMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},fade:{value:1}},vertexShader:`uniform float time;varying float a;void main(){vec3 p=position;float seed=fract(sin(position.x*127.1+position.z*311.7)*43758.5453);p.y=mod(p.y+13.-time*(.32+seed*.48),26.)-13.;p.x+=sin(time*.3+position.y)*.28;a=.38+seed*.4;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=1.3+2.8*pow(seed,2.5);}`,fragmentShader:`uniform float fade;varying float a;void main(){float r=length(gl_PointCoord-.5);float opacity=(1.-smoothstep(.1,.5,r))*a*fade;if(opacity<.01)discard;gl_FragColor=vec4(.92,.95,1.,opacity);}`});
const snow=new T.Points(snowGeo,snowMat);snow.frustumCulled=false;scene.add(snow);
// Wait through warmup, then lower pixel workload only after sustained slow frames.
let qualityStart=0,qualityFrames=0,qualitySlow=0,qualityLast=0;
function trackRenderBudget(t){
 if(!qualityStart)qualityStart=t;
 const frame=qualityLast?t-qualityLast:0;qualityLast=t;
 if(t-qualityStart<5000||document.hidden||frame<=0||frame>150)return;
 qualityFrames++;if(frame>24)qualitySlow++;
 if(qualityFrames>=180){
  const ratio=renderer.getPixelRatio();
  if(qualitySlow/qualityFrames>.35&&ratio>.8){
   const next=Math.max(.8,ratio-.15);renderer.setPixelRatio(next);composer.setPixelRatio(next);
   if(new URLSearchParams(location.search).has('perf'))console.log('QUALITY',JSON.stringify({pixelRatio:next,slowFrames:qualitySlow}));
  }
  qualityFrames=0;qualitySlow=0;
 }
}
const perfTest=new URLSearchParams(location.search).has('perf');const perfRows=[];let previousTick=0;function animate(t){const cpuStart=performance.now();if(interaction.transitionFinished)return;requestAnimationFrame(animate);trackRenderBudget(t);pinkMaterial.uniforms.uTime.value=t*.001;for(const a of shimmer)a.sp.material.opacity=a.base*(.8+.2*Math.sin(t*.0012+a.phase));interaction.update(t);const treeLight=window.gestureStatus.stage==='FREE'?1:0;renderer.toneMappingExposure+=(.88+.10*treeLight-renderer.toneMappingExposure)*.08;bloom.strength+=(.65+.13*treeLight-bloom.strength)*.08;snowMat.uniforms.time.value=t*.001;snowMat.uniforms.fade.value+=( (!interaction.opening?1:0)-snowMat.uniforms.fade.value)*.04;if(!interaction.completed)composer.render();if(perfTest){perfRows.push({stage:window.gestureStatus.stage,dt:previousTick?t-previousTick:0,detect:window.gestureStatus.detectMs||0,cpu:performance.now()-cpuStart});previousTick=t;if(perfRows.length%180===0){const rows=perfRows.slice(-180),cpu=rows.map(r=>r.cpu).sort((a,b)=>a-b),dt=rows.map(r=>r.dt).sort((a,b)=>a-b);console.log('PERF',JSON.stringify({stage:window.gestureStatus.stage,mode:window.gestureStatus.mode,detectMs:window.gestureStatus.detectMs||0,pixelRatio:renderer.getPixelRatio(),cpu50:cpu[90],cpu95:cpu[171],dt95:dt[171],max:dt[179]}));perfRows.length=0;}}}
requestAnimationFrame(animate);window.treeReady=true;window.treeStats={heroObjects:objects.length,photos:photos.length};
if(new URLSearchParams(location.search).has('inspect')){const target=objects.find(o=>o.userData.id==='O11');for(const ch of tree.children)ch.visible=ch===target;camera.position.x=target.position.x;camera.position.y=target.position.y;const h=1.6,a=innerWidth/innerHeight;camera.left=-h*a;camera.right=h*a;camera.top=h;camera.bottom=-h;camera.updateProjectionMatrix();}

