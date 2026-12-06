import {createHandTracker} from './hand-tracker.js?v=release46';
import {createCameraPreview} from './camera-preview.js?v=37';
import {createGiftJourney} from './gift-journey.js?v=release46';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Free interaction never advances on a timer. Only the explicit back-fist event commits.
export function installInteraction({tree,scene,camera,renderer,photos,pinkCloud,glowTex}){
 const preview=createCameraPreview();
 const clamp=T.MathUtils.clamp,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 let gatherDuration=0;let mode='TREE',focus=null,turn=0,tilt=0,hold=0,lastHand=0,lastFrame=0,start=0,stage='FREE',starting=false,detector=null,lastVideo=-1;
 let seed=791;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const nodes=tree.children.map(o=>({o,home:o.position.clone(),scale:o.scale.clone(),visible:o.visible,scatter:new T.Vector3((rand()-.5)*16,(rand()-.5)*11,(rand()-.5)*9)}));
 const spreadW=(camera.right-camera.left)*.58,spreadH=(camera.top-camera.bottom)*.58,spreadD=Math.max(8,spreadW*.78);
 for(let i=0;i<nodes.length;i++){const n=nodes[i];n.scatter.set((rand()*2-1)*spreadW,(rand()*2-1)*spreadH,(rand()*2-1)*spreadD);n.depthScale=.65+1.0*(n.scatter.z/spreadD+1)/2;if(n.o.isPoints)n.scatter.set(0,0,0);n.rotation=n.o.quaternion.clone();if(n.o.material)n.opacity=n.o.material.opacity;}

 // Reserve a volume around each solid object once, not in the animation loop.
 // Largest books first: open pages must never intersect a neighbouring cover.
 tree.updateMatrixWorld(true);
 const solids=nodes.filter(n=>n.o.isGroup).map(n=>{
  const bounds=new T.Box3().setFromObject(n.o),size=bounds.getSize(new T.Vector3());
  n.clearRadius=size.length()*.5*(photos.includes(n.o)?2.05:1.65)+.10;
  return n;
 }).sort((a,b)=>b.clearRadius-a.clearRadius);
 const placed=[];let minimumClearance=Infinity;
 for(const n of solids){
  let best=n.scatter.clone(),bestGap=-Infinity;
  for(let attempt=0;attempt<600;attempt++){
   const candidate=attempt===0?n.scatter.clone():new T.Vector3((rand()*2-1)*spreadW,(rand()*2-1)*spreadH,(rand()*2-1)*spreadD);
   let gap=Infinity;
   for(const other of placed)gap=Math.min(gap,candidate.distanceTo(other.scatter)-n.clearRadius-other.clearRadius);
   if(gap>bestGap){best.copy(candidate);bestGap=gap;}
   if(gap>=0)break;
  }
  minimumClearance=Math.min(minimumClearance,bestGap);
  n.scatter.copy(best);
  n.depthScale=.65+(n.scatter.z/spreadD+1)/2;
  placed.push(n);
 }

 document.body.dataset.scatterClearance=JSON.stringify({objects:placed.length,minimumClearance});

 // Dissolve actual book surfaces into luminous flecks instead of shrinking solid books.
 for(const n of nodes){n.dissolve={value:0};if(!n.o.isGroup)continue;n.o.traverse(mesh=>{if(!mesh.isMesh)return;mesh.material=mesh.material.clone();mesh.material.onBeforeCompile=shader=>{
  shader.uniforms.uBookDissolve=n.dissolve;
  shader.vertexShader='varying vec3 vBookLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBookLocal=position;');
  shader.fragmentShader='uniform float uBookDissolve;varying vec3 vBookLocal;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   float grain=fract(sin(dot(floor(vBookLocal*90.0),vec3(12.9898,78.233,39.425)))*43758.5453);
   if(uBookDissolve>0.001&&grain<uBookDissolve)discard;
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`float edge=1.-smoothstep(0.,.15,grain-uBookDissolve);
   outgoingLight+=vec3(2.5,1.0,1.55)*edge*smoothstep(0.,.18,uBookDissolve);
   #include <opaque_fragment>`);
 };mesh.material.needsUpdate=true;});}

 const dustOriginal=pinkCloud.geometry.attributes.position.array.slice();
 const dustScatter=new Float32Array(dustOriginal.length);for(let i=0;i<dustScatter.length;i+=3){dustScatter.set([(rand()*2-1)*spreadW*1.15,(rand()*2-1)*spreadH*1.15,(rand()*2-1)*spreadD],i);}
 const cutoff={value:-100};
 const dustAttribute=pinkCloud.geometry.attributes.position;
 let scatterMix=0,lastDustMix=-1,lastDetection=0,handAnchor=null,spinVelocity=0,spinTarget=0,focusType=0;
 for(const n of nodes){if((n.o.isPoints||n.o.isLine||n.o.isLineSegments)&&n.o!==pinkCloud){n.o.material=n.o.material.clone();n.o.material.onBeforeCompile=shader=>{shader.uniforms.uCutoff=cutoff;shader.vertexShader='varying float vCutY;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCutY=position.y;');shader.fragmentShader='uniform float uCutoff;varying float vCutY;\n'+shader.fragmentShader.replace('void main() {','void main() { if(vCutY<uCutoff)discard;');};}}
 pinkCloud.material.uniforms.uCutoff=cutoff;pinkCloud.material.vertexShader='uniform float uCutoff;\n'+pinkCloud.material.vertexShader.replace('gl_PointSize=aSize*uPixelRatio;','gl_PointSize=aSize*uPixelRatio;vAlpha*=smoothstep(uCutoff,uCutoff+.35,position.y);');pinkCloud.material.needsUpdate=true;

 const status={mode,stage,camera:'off',gesture:'none',hold:0};window.gestureStatus=status;
 function photoForeground(photo,enabled){
  if(!photo)return;
  photo.renderOrder=enabled?1000:0;
  photo.traverse(o=>{if(!o.isMesh)return;o.renderOrder=enabled?(o===photo.userData.image||o.userData.photoOverlay?1002:1001):0;o.material.depthTest=!enabled;o.material.depthWrite=!enabled&&!o.userData.photoOverlay;o.material.transparent=enabled||!!o.userData.photoOverlay;o.material.needsUpdate=true;});
 }
 function setMode(next){
  photoForeground(focus,false);
  if(next==='TREE'&&mode!=='TREE'){
   // Choose the nearest equivalent front angle, so multiple turns never rewind.
   const shown=tree.rotation.y;
   turn=shown-Math.atan2(Math.sin(shown),Math.cos(shown));tilt=0;
  }
  mode=next;focus=null;status.mode=next;
  if(next!=='SCATTER'){spinVelocity=0;spinTarget=0;handAnchor=null;}
 }
 let memoryCursor=0;
 function grab(){
  const ordered=photos.slice(0,4),best=ordered[memoryCursor%ordered.length];
  if(!best)return;memoryCursor++;
  photoForeground(focus,false);focus=best;photoForeground(focus,true);mode='FOCUS';status.mode=mode;status.photo=best.userData.memoryNumber;focusType=Math.floor(rand()*4);
 }
 function reset(){stage='FREE';cutoff.value=-100;start=0;hold=0;turn=0;tilt=0;setMode('TREE');tree.rotation.set(0,0,0);for(const n of nodes){n.dissolve.value=0;n.o.visible=n.visible;n.o.scale.copy(n.scale);n.o.position.copy(n.home)}gift.visible=false;flow.visible=false;status.stage=stage;}
 function trigger(now){if(stage!=='FREE')return;gatherDuration=(mode==='SCATTER'||mode==='FOCUS'||scatterMix>.15)?.85:0;status.gatherDuration=gatherDuration;photoForeground(focus,false);stage='GATHER';emittedAngles.fill(NaN);start=now;focus=null;mode='TREE';hold=0;status.stage=stage;}
 function readHand(result,now){
  if(stage==='SEALED'){journey.hand(result.landmarks?.[0],now);return;}if(stage!=='FREE')return;
  const lm=result.landmarks?.[0];if(!lm){hold=0;lastHand=0;handAnchor=null;status.gesture='none';return}
  const dt=lastHand?Math.min((now-lastHand)/1000,.1):0;lastHand=now;
  const dist=(a,b)=>Math.hypot(lm[a].x-lm[b].x,lm[a].y-lm[b].y);
  const palm=Math.max(dist(0,9),.035),pinch=dist(4,8)/palm,open=dist(0,12)/palm;
  const folded=[8,12,16,20].filter((tip,i)=>dist(tip,0)<dist([6,10,14,18][i],0)*1.12).length>=3;
  const a=new T.Vector3(lm[5].x-lm[0].x,lm[5].y-lm[0].y,lm[5].z-lm[0].z);
  const b=new T.Vector3(lm[17].x-lm[0].x,lm[17].y-lm[0].y,lm[17].z-lm[0].z);
  const normal=a.cross(b).normalize();
  // MediaPipe z increases away from the camera. A closed dorsal fist hides tips behind knuckles.
  const depth=[8,12,16,20].reduce((sum,tip,i)=>sum+lm[tip].z-lm[[5,9,13,17][i]].z,0)/(4*palm);
  const backFist=folded&&depth>.025&&Math.abs(normal.z)>.25&&(result.handedness?.[0]?.[0]?.score??1)>.5;
  status.depth=Number(depth.toFixed(3));status.facing=Number(normal.z.toFixed(3));status.folded=folded;
  if(mode==='FOCUS'&&!backFist){hold=0;handAnchor=null;if(pinch>.55)setMode('SCATTER');status.gesture='photo';return}
  if(backFist){hold+=dt;status.gesture='back-fist';if(hold>=.45)trigger(now)}
  else{hold=Math.max(0,hold-dt*2);status.gesture=folded?'palm-fist':pinch<.28?'pinch':open>1.7?'open':'neutral';
   if(pinch<.28&&!folded)grab();else if(open>1.7)setMode('SCATTER');else if(folded&&open<1.3)setMode('TREE');
  }
  status.hold=hold;
  // Hand position never drives rotation: open palm scatters, fist gathers.
  handAnchor=null;
 }
 function advanceSpin(dt,now){
  if(stage!=='FREE'||mode!=='SCATTER')return;
  // Roughly one turn per nine seconds, independent of camera cadence or hand jitter.
  spinTarget=-.75;
  spinVelocity+=(spinTarget-spinVelocity)*(1-Math.exp(-dt*5));
  turn+=spinVelocity*dt;
 }
 async function cameraStart(){
  if(starting||status.camera==='on')return;starting=true;status.camera='loading';preview.loading();
  try{
   if(!detector){detector=createHandTracker(data=>{status.detectMs=data.detectMs;status.results=(status.results||0)+1;status.hands=data.result.landmarks?.length||0;status.lastResult=performance.now();preview.update(data.result.landmarks?.[0]);readHand(data.result,performance.now());},error=>{status.error=String(error);status.camera='error';detector?.close();detector=null;document.querySelector('#camera').srcObject?.getTracks().forEach(t=>t.stop());});await detector.start();status.tracker='worker';}
   const video=document.querySelector('#camera');video.srcObject=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480},audio:false});await video.play();preview.attach(video);status.camera='on';
  }catch(e){detector?.close();detector=null;preview.error(e);document.querySelector('#camera').srcObject?.getTracks().forEach(t=>t.stop());status.camera='error';status.error=String(e);console.error('Camera startup',e)}finally{starting=false}
 }
 // A real hollow box with independent raised lid, metallic trim and satin bow.
 const gift=new T.Group();gift.visible=false;gift.position.set(1,-4.1,1);gift.rotation.set(.18,-.45,0);scene.add(gift);
 const cream=new T.MeshStandardMaterial({color:0xcaa99c,roughness:.48,metalness:.08,envMapIntensity:.25});
 const rose=new T.MeshStandardMaterial({color:0xba6988,roughness:.3,metalness:.18,envMapIntensity:.45,emissive:0x9c3e69,emissiveIntensity:.16,side:T.DoubleSide});
 const gold=new T.MeshStandardMaterial({color:0xe8bc75,roughness:.23,metalness:.65,emissive:0xffb98c,emissiveIntensity:.9});
 function box(parent,w,h,d,x,y,z,mat){const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,.045),mat);m.position.set(x,y,z);parent.add(m);return m}
 box(gift,2.45,.14,2.05,0,-.73,0,cream);for(const sign of [-1,1]){box(gift,2.45,1.5,.12,0,0,sign*.97,cream);box(gift,.12,1.5,1.85,sign*1.16,0,0,cream);box(gift,2.46,.035,.035,0,.74,sign*1.04,gold);box(gift,.035,.035,2.08,sign*1.23,.74,0,gold);box(gift,.28,1.48,.025,0,0,sign*1.04,rose)}
 const lid=new T.Group();gift.add(lid);box(lid,2.6,.43,2.2,0,.09,0,cream);box(lid,2.48,.075,2.08,0,-.145,0,cream);box(lid,.32,.45,2.22,0,.105,0,rose);box(lid,2.62,.45,.28,0,.11,0,rose);
 // Flat gold star seal and a small luminous rose crystal, no bow.
 const seal=new T.Group();seal.position.set(0,.335,0);lid.add(seal);
 const starShape=new T.Shape();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?.20:(i%4===0?.64:.43);const x=Math.cos(a)*r,y=Math.sin(a)*r;i?starShape.lineTo(x,y):starShape.moveTo(x,y);}starShape.closePath();
 const star=new T.Mesh(new T.ExtrudeGeometry(starShape,{depth:.018,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.014,bevelThickness:.008}),gold);star.rotation.x=-Math.PI/2;seal.add(star);
 const crystal=new T.Mesh(new T.OctahedronGeometry(.17),new T.MeshPhysicalMaterial({color:0xf4a8c7,metalness:.12,roughness:.12,clearcoat:1,emissive:0xff90c2,emissiveIntensity:.75}));crystal.scale.y=.6;crystal.position.y=.12;seal.add(crystal);
 const haloRing=new T.Mesh(new T.TorusGeometry(.29,.009,8,64),gold);haloRing.rotation.x=-Math.PI/2;haloRing.position.y=.035;seal.add(haloRing);
 // Subtle inner radiance and glowing seam, with a soft halo rather than flat overexposure.
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;const gc=glowCanvas.getContext('2d'),grad=gc.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(255,178,204,.32)');grad.addColorStop(.35,'rgba(255,137,185,.12)');grad.addColorStop(1,'rgba(255,137,185,0)');gc.fillStyle=grad;gc.fillRect(0,0,128,128);
 const giftHalo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(glowCanvas),color:0xffa9cc,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));giftHalo.scale.set(5,4.6,1);giftHalo.position.set(0,.4,-.2);gift.add(giftHalo);
 const seamMat=new T.MeshBasicMaterial({color:new T.Color(2.4,1.25,1.65)});for(const sign of [-1,1]){box(gift,2.42,.016,.018,0,.75,sign*1.03,seamMat);box(gift,.018,.016,2.04,sign*1.21,.75,0,seamMat);}
 for(let i=0;i<18;i++){const a=i*2.39996,sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(2.2,1.4,1.7),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sp.position.set(Math.cos(a)*(1.3+rand()*.3),-.6+rand()*2.5,Math.sin(a)*1.2);sp.scale.setScalar(.16+rand()*.18);gift.add(sp);}
 // Fine gold inset borders and embossed hearts, visible on all four faces.
 for(let side=0;side<4;side++){const panel=new T.Group();panel.rotation.y=side*Math.PI/2;gift.add(panel);const z=side%2?1.225:1.045,w=side%2?1.72:2.16;
  for(const sign of [-1,1]){box(panel,w,.018,.016,0,sign*.61,z,gold);box(panel,.018,1.22,.016,sign*w/2,0,z,gold);}
  for(let row=0;row<3;row++)for(let col=0;col<4;col++){const x=(col-1.5)*w/4;if(Math.abs(x)<.21)continue;const h=new T.Shape();h.moveTo(0,-.055);h.bezierCurveTo(-.13,.015,-.07,.10,0,.045);h.bezierCurveTo(.07,.10,.13,.015,0,-.055);const mesh=new T.Mesh(new T.ExtrudeGeometry(h,{depth:.008,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.005,bevelThickness:.005}),gold);mesh.position.set(x,(row-1)*.34,z+.009);panel.add(mesh);}
 }
 for(const sign of [-1,1]){box(lid,2.5,.025,.022,0,-.06,sign*1.10,gold);box(lid,.022,.025,2.2,sign*1.29,-.06,0,gold);}
 const giftLight=new T.PointLight(0xff8fb8,0,6);giftLight.position.y=.85;gift.add(giftLight);
 // Sample actual book surfaces, so their own silhouettes break up into the moving light stream.
 tree.updateMatrixWorld(true);const inverse=tree.matrixWorld.clone().invert(),sources=[];
 for(const n of nodes){if(n.o.isGroup){n.o.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;const attr=o.geometry.attributes.position,m=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld);const step=Math.max(1,Math.ceil(attr.count/18));for(let j=0;j<attr.count;j+=step){const v=new T.Vector3().fromBufferAttribute(attr,j).applyMatrix4(m);if(v.y>-6.2)sources.push(v)}})}}
 for(let i=0;i<dustOriginal.length;i+=9)sources.push(new T.Vector3(dustOriginal[i],dustOriginal[i+1],dustOriginal[i+2]));
 const samples=sources.filter((_,i)=>i%Math.max(1,Math.ceil(sources.length/16000))===0);
 const emittedAngles=new Float32Array(samples.length).fill(NaN);
 const coords=new Float32Array(samples.length*3),alphas=new Float32Array(samples.length);
 const flowGeo=new T.BufferGeometry();flowGeo.setAttribute('position',new T.BufferAttribute(coords,3));flowGeo.setAttribute('aAlpha',new T.BufferAttribute(alphas,1));
 const seeds=new Float32Array(samples.length);for(let i=0;i<seeds.length;i++)seeds[i]=(i*.754877666)%1;flowGeo.setAttribute('aSeed',new T.BufferAttribute(seeds,1));
 const flowMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{},vertexShader:'attribute float aAlpha;attribute float aSeed;varying float alpha;varying float seed;void main(){alpha=aAlpha;seed=aSeed;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=1.5+2.2*pow(aSeed,3.0)+3.5*step(.994,aSeed);}',fragmentShader:'varying float alpha;varying float seed;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;vec3 c=mix(vec3(1.45,1.3,2.5),vec3(2.5,1.65,1.9),seed);c*=1.0+1.8*step(.994,seed);gl_FragColor=vec4(c,alpha*.21*exp(-r*r*3.8)*(1.-smoothstep(.55,1.,r)));}'});
 const flow=new T.Points(flowGeo,flowMat);flow.visible=false;flow.frustumCulled=false;scene.add(flow);
 const route=new T.CatmullRomCurve3([new T.Vector3(-.65,6.6,0),new T.Vector3(.35,7.1,.2),new T.Vector3(3.7,4.8,.3),new T.Vector3(3.4,1.6,.6),new T.Vector3(1.2,-1,1),new T.Vector3(1,-3.35,1)]);
 const routeCache=route.getSpacedPoints(1024);function sampleRoute(q,out){const f=q*1024,i=Math.min(1023,Math.floor(f));return out.copy(routeCache[i]).lerp(routeCache[i+1],f-i)}
 const joins=samples.map((_,i)=>{const q=.04+.16*((i%5)/4);return {target:route.getPointAt(q),c2:route.getPointAt(q).addScaledVector(route.getTangentAt(q),-1.25)}});const c1=new T.Vector3();const v=new T.Vector3();
 function story(now,dt){
  const elapsed=(now-start)/1000;turn+=dt*(elapsed<gatherDuration?2+6*smooth(elapsed/gatherDuration):8*Math.exp(-(elapsed-gatherDuration)*1.3));tree.rotation.y=turn;
  if(elapsed<gatherDuration)return;
  const rawTime=elapsed-gatherDuration;const transitionAt=4.3/1.12;const time=rawTime<=transitionAt?rawTime*1.12:4.3+(rawTime-transitionAt)*2.4;stage=time<3.7?'DISSOLVE':time<6?'LIGHT':'GIFT';status.stage=stage;flow.visible=time<9.4;
  cutoff.value=-6.2+clamp(time/3.7,0,1)*13.3;
  for(const n of nodes){if(n.o.isPoints||n.o.isLine||n.o.isLineSegments)continue;const gate=clamp((n.home.y+6.2)/12.8,0,1)*3.7,fade=smooth((time-gate)/.55);n.dissolve.value=fade;n.o.scale.copy(n.scale);if(n.o.isSprite)n.o.material.opacity=n.opacity*(1-fade);if(fade===1)n.o.visible=false;}
  for(let i=0;i<samples.length;i++){
   const p=samples[i],gate=clamp((p.y+6.2)/12.8,0,1)*3.7,age=time-gate-((i*0.61803398875)%1)*.22;
   if(age<0||age>4.95){alphas[i]=0;continue}alphas[i]=Math.min(1,age*7)*(.3+.5*((i*.41421356)%1));if(Number.isNaN(emittedAngles[i]))emittedAngles[i]=turn;
   const lane=i%5,join=.04+.16*(lane/4);
   if(age<.85){
    const q=age/.85,remain=1-q,baseAngle=Math.atan2(p.z,p.x)+emittedAngles[i],radius=Math.hypot(p.x,p.z);
    const sx=Math.cos(baseAngle)*radius-.65,sz=Math.sin(baseAngle)*radius;
    const {target,c2}=joins[i];
    // Cubic sweep joins the outgoing path tangentially, never through one shared apex.
    c1.set(Math.cos(baseAngle+.55)*radius*.72-.65,p.y+(target.y-p.y)*.48,Math.sin(baseAngle+.55)*radius*.72);
    
    v.set(sx*remain**3+3*c1.x*remain**2*q+3*c2.x*remain*q*q+target.x*q**3,p.y*remain**3+3*c1.y*remain**2*q+3*c2.y*remain*q*q+target.y*q**3,sz*remain**3+3*c1.z*remain**2*q+3*c2.z*remain*q*q+target.z*q**3);
   }else{
    const progress=clamp((age-.85)/4.1,0,1),q=join+(1-join)*progress;sampleRoute(q,v);
    const fan=(1-smooth(progress/.9))*.42;v.x+=Math.sin(lane*1.256+progress*5)*fan;v.z+=Math.cos(lane*1.256+progress*5)*fan;const w=(.035+.22*Math.pow(seeds[i],3))*(.8+.2*Math.sin(q*18-time*2))*Math.pow(1-progress,.55);
    v.x+=Math.sin(q*13+time*2+i)*w;v.z+=Math.cos(q*11-time*1.7+i)*w;
    alphas[i]*=(.55+.45*Math.sin(q*24-time*3+i*.3)**2)*(1-smooth((progress-.91)/.09));
   }
   coords[i*3]=v.x;coords[i*3+1]=v.y;coords[i*3+2]=v.z;
  }
  flowGeo.attributes.position.needsUpdate=true;flowGeo.attributes.aAlpha.needsUpdate=true;
  // Earliest arrival is 4.95 seconds after dissolution begins. Box appears only after the tree is gone.
  gift.visible=time>4.3;if(gift.visible){gift.scale.setScalar(smooth((time-4.3)/.5));const close=smooth((time-8.8)/.7);lid.position.set(2.0*(1-close),.94+1.25*(1-close),-.95*(1-close));lid.rotation.z=-.38*(1-close);giftLight.intensity=1.4+(1-close)*8;if(time>9.6){stage='SEALED';status.stage=stage;flow.visible=false}}
 }
 const scaleTarget=new T.Vector3(),focusTarget=new T.Vector3(),focusRotation=new T.Quaternion(),inverseRotation=new T.Quaternion(),rollRotation=new T.Quaternion(),zAxis=new T.Vector3(0,0,1);
 const focusPoses=[[0,.5,8,0],[-1.6,.7,7.5,.18],[1.3,0,8.5,-.12],[0,-.6,9,0]];
 let dragging=false,lastX=0,lastY=0;
 renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY});
 addEventListener('pointerup',()=>dragging=false);addEventListener('pointermove',e=>{if(dragging&&stage==='FREE'&&mode==='SCATTER'){turn+=(e.clientX-lastX)*.004;tilt=clamp(tilt+(e.clientY-lastY)*.002,-.7,.7);lastX=e.clientX;lastY=e.clientY}});
 addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='c')cameraStart();if(k==='r')reset();if(stage!=='FREE')return;if(e.code==='Space'){e.preventDefault();setMode('TREE')}if(k==='z')setMode('SCATTER');if(k==='x')grab();if(k==='escape')setMode('SCATTER');if(k==='b')trigger(performance.now());if(mode!=='SCATTER')return;if(k==='arrowleft')turn-=.12;if(k==='arrowright')turn+=.12;if(k==='arrowup')tilt-=.08;if(k==='arrowdown')tilt+=.08;});
 const journey=createGiftJourney({gift,lid,scene,camera,glowTex,stopCamera:()=>{preview.hide();const v=document.querySelector('#camera');v.srcObject?.getTracks().forEach(t=>t.stop());detector?.close();detector=null;},onFinish:()=>{stage='COMPLETE';status.stage=stage;}});
 const giftOnly=new URLSearchParams(location.search).has('gift');let giftInitialized=false;
 const previewAt=new URLSearchParams(location.search).get("motionAt");let previewStarted=false;
 function update(now){
  if(giftOnly&&!giftInitialized){giftInitialized=true;stage='SEALED';status.stage=stage;tree.visible=false;gift.visible=true;gift.position.set(0,0,0);gift.scale.setScalar(1);lid.position.set(0,.94,0);camera.position.set(0,1.1,9);camera.lookAt(0,0,0);camera.zoom=2.2;camera.updateProjectionMatrix();}
  cameraButton.dataset.diagnostics=JSON.stringify({...status,gift:journey.status,videoReady:document.querySelector('#camera').readyState,resultAge:status.lastResult?Math.round(now-status.lastResult):null});
  cameraButton.title=status.camera==='loading'?'正在启动摄像头与手势识别':status.camera==='error'?'手势启动失败，点击重试':status.camera==='on'?(status.hands?'已识别到手':'摄像头已开启，等待手势'):'开启单手识别（C）';
  cameraButton.style.borderColor=status.camera==='error'?'#ffad66':status.camera==='on'&&status.hands?'#bdf5ce':'#ffffff30';
  journey.update(now,stage==='SEALED');
  if(journey.active)return;
  if(previewAt!==null&&!previewStarted){trigger(now);previewStarted=true;}
  const dt=Math.min((now-lastFrame)/1000||.016,.05);lastFrame=now;
  const video=document.querySelector('#camera');if(status.camera==='on'&&detector&&now-lastDetection>=33&&video.readyState>=2&&video.currentTime!==lastVideo){lastDetection=now;lastVideo=video.currentTime;detector.submit(video,now);}
  advanceSpin(dt,now);
  if(lastHand&&now-lastHand>220){hold=0;status.hold=0}
  const blending=1-Math.exp(-dt*(stage==='GATHER'?9:5));scatterMix=T.MathUtils.lerp(scatterMix,mode==='SCATTER'||mode==='FOCUS'?1:0,blending);
  if(stage==='FREE'||stage==='GATHER'){
   for(const n of nodes){if(n.o===focus)continue;n.o.position.lerp(mode==='SCATTER'||mode==='FOCUS'?n.scatter:n.home,blending);n.o.scale.lerp(scaleTarget.copy(n.scale).multiplyScalar(photos.includes(n.o)&&mode==='SCATTER'?2.05:mode==='FOCUS'?.8:mode==='SCATTER'?n.depthScale:1),blending);if(n.o.isLine||n.o.isLineSegments||n.o.isSprite||(n.o.isPoints&&n.o!==pinkCloud))n.o.material.opacity=n.opacity*(1-scatterMix);if(n.o.isGroup)n.o.quaternion.slerp(n.rotation,blending);}

   if(Math.abs(lastDustMix-scatterMix)>.00005){for(let i=0;i<dustOriginal.length;i++)dustAttribute.array[i]=T.MathUtils.lerp(dustOriginal[i],dustScatter[i],scatterMix);dustAttribute.needsUpdate=true;lastDustMix=scatterMix;}
   const rotationBlend=stage==='FREE'&&mode==='SCATTER'?1-Math.exp(-dt*35):blending;tree.rotation.y=T.MathUtils.lerp(tree.rotation.y,turn,rotationBlend);tree.rotation.x=T.MathUtils.lerp(tree.rotation.x,stage==='FREE'&&mode!=='TREE'?tilt:0,rotationBlend);
   if(focus){const pose=focusPoses[focusType];tree.updateMatrixWorld(true);camera.updateMatrixWorld();focusTarget.set(pose[0],pose[1],-17).applyMatrix4(camera.matrixWorld);tree.worldToLocal(focusTarget);const a=1-Math.exp(-dt*8);focus.position.lerp(focusTarget,a);const base=nodes.find(n=>n.o===focus).scale;focus.scale.lerp(scaleTarget.copy(base).multiplyScalar(pose[2]),a);focusRotation.copy(tree.getWorldQuaternion(inverseRotation)).invert().multiply(camera.quaternion).multiply(rollRotation.setFromAxisAngle(zAxis,pose[3]));focus.quaternion.slerp(focusRotation,a)}
  }
  if(!['FREE','SEALED','COMPLETE'].includes(stage))story(previewAt===null?now:start+Number(previewAt)*1000,previewAt===null?dt:0);
 }
 const cameraButton=document.createElement('button');cameraButton.textContent='✋';cameraButton.title='开启单手识别（C）';cameraButton.setAttribute('aria-label','开启圣诞树单手识别');cameraButton.style.cssText='position:fixed;right:20px;bottom:20px;border:1px solid #ffffff30;border-radius:50%;background:#25152780;color:white;width:44px;height:44px;z-index:4';cameraButton.onclick=cameraStart;document.body.append(cameraButton);
 return {update,cameraStart,get opening(){return journey.active},get completed(){return stage==='COMPLETE'},get transitionFinished(){return journey.finished}};
}
