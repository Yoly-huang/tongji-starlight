import {createCampusFinale} from './campus-finale.js?v=27';
import {createCameraPreview} from './camera-preview.js?v=37';
import {prepareAssembly} from './campus-assembly.js';
import {createCampusGroup} from './campus-v35/create-campus.js';
import {addMagic} from './admission-magic.js?v=release48';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

export function installCampus({scene,model,coverMedal,camera,controls,renderer,setCoverAngle,liftMedal,openCover,isCoverOpen,isIntroActive}){
 const smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)};
 const preview=createCameraPreview();
 let inspectTime=null;let stage='READ',start=0,anchor=null,aimAt=0,detector=null,video=null,busy=false,lastVideo=-1,lastDetect=0;
 let ready=false,initialRotation=new T.Quaternion(),initialCamera=new T.Vector3();
 const magic=addMagic({scene,model,coverMedal});
 const status=document.createElement('p');document.querySelector('aside').append(status);
 const cursor=document.createElement('div');cursor.style.cssText='position:fixed;width:16px;height:16px;border:1px solid #ffe3ef;border-radius:50%;pointer-events:none;display:none;box-shadow:0 0 14px #ffc0de;transform:translate(-50%,-50%);z-index:5';document.body.append(cursor);
 const ring=new T.Mesh(new T.TorusGeometry(.304,.003,8,96),new T.MeshBasicMaterial({color:'#ffd6eb',transparent:true,opacity:0,depthWrite:false}));ring.position.z=.024;coverMedal.add(ring);
 const campus=new T.Group();campus.name='campus-preview';campus.visible=false;campus.rotation.x=Math.PI/2;campus.position.set(0,0,.08);model.add(campus);
 // Counter parent scale so the existing building keeps its original proportions.
 campus.scale.set(1,1,1/.8);
 const base=new T.Mesh(new T.BoxGeometry(1.78,.025,1.7),new T.MeshStandardMaterial({color:'#e5dfd4',roughness:.8}));base.visible=false; // The admission paper itself supports the campus; no extra slab.
 const building=new T.Group();campus.add(building);
 const cut={value:-10},buildClock={value:-1};const finale=createCampusFinale({campus,camera,controls,renderer,onReturn:reset,isActive:()=>stage==='CAMPUS'});const closeFrom=new T.Vector3(),closeTarget=new T.Vector3(0,.30,-.12);
 const glitterCanvas=document.createElement('canvas');glitterCanvas.width=glitterCanvas.height=64;
 const gc=glitterCanvas.getContext('2d'),grad=gc.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'white');grad.addColorStop(.13,'#fff5d9');grad.addColorStop(.4,'#ffcbe580');grad.addColorStop(1,'#ffcbe500');gc.fillStyle=grad;gc.fillRect(0,0,64,64);
 const sparklePositions=new Float32Array(520*3),sparkleGeo=new T.BufferGeometry();sparkleGeo.setAttribute('position',new T.BufferAttribute(sparklePositions,3));
 const sparkleMat=new T.PointsMaterial({map:new T.CanvasTexture(glitterCanvas),size:.009,color:'#ffda87',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
 const sparkles=new T.Points(sparkleGeo,sparkleMat);campus.add(sparkles);
 function shine(t,settled){
   sparkleMat.opacity=settled?0:.78;
   const count=settled?0:420;sparkleGeo.setDrawRange(0,count);
   for(let i=0;i<count;i++){
     const seed=((i*16807)%997)/997,age=((t+seed*1.2)%1.2),born=t-age;
     const progress=Math.max(0,Math.min(1,born/4.65)),theta=progress*Math.PI*2*2.4;
     const height=.035+progress*.48-age*age*.38;
     sparklePositions[i*3]=Math.cos(theta)*(.77+Math.sin(i*4.1)*.025)+Math.sin(i*7)*age*.025;
     sparklePositions[i*3+2]=-.25+Math.sin(theta)*(.30+Math.cos(i*2.7)*.02);
     sparklePositions[i*3+1]=(born<0||height<=.012)?-10:height;
   }sparkleGeo.attributes.position.needsUpdate=true;
 }



 createCampusGroup({renderer,camera}).then(async source=>{
   prepareAssembly(source,buildClock);finale.bind(source);
   // Keep the complete source scene; trim its distant context to the paper footprint.
   source.position.set(0,.008,-10);
   const wrap=new T.Group();wrap.scale.setScalar(.025);wrap.add(source);building.add(wrap);
   const inverse={value:new T.Matrix4()};
   source.updateWorldMatrix(true,true);inverse.value.copy(source.matrixWorld).invert();
   source.traverse(o=>{if(!o.isMesh)return;const mats=(Array.isArray(o.material)?o.material:[o.material]).map(mat=>{
     const m=mat.clone();for(const key of ['map','normalMap','roughnessMap','bumpMap'])if(m[key])m[key].anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());const previous=mat.onBeforeCompile;
     m.onBeforeCompile=s=>{previous?.call(m,s);s.uniforms.uRise=cut;s.uniforms.uBuild=buildClock;s.uniforms.uCampusInverse=inverse;
       s.vertexShader='attribute float aBuildTime;uniform float uBuild;varying float vBuild;varying vec3 vCampus;varying float vRise;uniform mat4 uCampusInverse;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
       vec4 campusVertex=vec4(transformed,1.);
       #ifdef USE_INSTANCING
       campusVertex=instanceMatrix*campusVertex;
       #endif
       campusVertex=modelMatrix*campusVertex;
       vCampus=(uCampusInverse*campusVertex).xyz;vRise=campusVertex.y;
       vBuild=clamp((uBuild-aBuildTime)/.72,0.,1.);
       float easeBuild=1.-pow(1.-vBuild,3.);
       campusVertex.y+=(1.-easeBuild)*.14;
       campusVertex.x+=sin(aBuildTime*4.)*(1.-easeBuild)*.045;
       gl_Position=projectionMatrix*viewMatrix*campusVertex;`);
       s.fragmentShader='varying float vBuild;varying vec3 vCampus;varying float vRise;uniform float uRise;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
       if(vCampus.x< -30.||vCampus.x>29.3||vCampus.z< -9.||vCampus.z>25.65||vCampus.y< -.02||vBuild<=.001)discard;`);
       s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=vec3(.8,.5,.27)*sin(vBuild*3.14159)*.16;\n#include <opaque_fragment>');
     };m.customProgramCacheKey=()=> 'campus-assembly-v36';return m;
   });o.material=Array.isArray(o.material)?mats:mats[0];});
   building.userData.refresh=()=>{source.updateWorldMatrix(true,false);inverse.value.copy(source.matrixWorld).invert()};
   source.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false;});
   // Prepare the building before the contact beat, including its first GPU upload.
   await renderer.compileAsync(campus,camera,scene);
   const warmTarget=new T.WebGLRenderTarget(32,32),previousTarget=renderer.getRenderTarget(),wasModelVisible=model.visible,wasCampusVisible=campus.visible;
   try{model.visible=true;campus.visible=true;renderer.setRenderTarget(warmTarget);renderer.render(scene,camera);}
   finally{renderer.setRenderTarget(previousTarget);model.visible=wasModelVisible;campus.visible=wasCampusVisible;warmTarget.dispose();}
   ready=true;status.dataset.campus='ready';
 }).catch(e=>{status.textContent='校园场景加载失败，请刷新重试';status.dataset.campus='error';console.error(e)});
 const spiral=new T.Group();campus.add(spiral);spiral.visible=false;
 const trails=[];for(let j=0;j<2;j++){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(160*3),3));const line=new T.Line(geo,new T.LineBasicMaterial({color:j===0?new T.Color(1.8,1.25,.5):j===1?new T.Color(1.1,.65,.25):new T.Color(1,2,3),transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}));spiral.add(line);trails.push(line)}
 const comet=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(glitterCanvas),color:new T.Color(3,2.3,1.6),transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));comet.scale.setScalar(.045);spiral.add(comet);
 function updateSpiral(t){const progress=Math.min(t/4.65,1),head=progress*Math.PI*2*2.4;trails.forEach((line,j)=>{const a=line.geometry.attributes.position;for(let i=0;i<160;i++){const u=i/159,theta=head-(1-u)*1.35-j*.04,y=.018+progress*.52-(1-u)*.06;a.setXYZ(i,Math.cos(theta)*(.77+j*.006),Math.max(.025,y),-.25+Math.sin(theta)*(.30+j*.006));}a.needsUpdate=true;line.material.opacity=Math.min(1,t*3)*Math.max(0,Math.min(1,(5.0-t)/.35))*(.9-j*.2)});comet.position.set(Math.cos(head)*.77,.018+progress*.52,-.25+Math.sin(head)*.30);}
 const ripple=new T.Mesh(new T.RingGeometry(.96,1,96),new T.MeshBasicMaterial({color:'#ffcee4',transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));ripple.position.z=.083;ripple.visible=false;model.add(ripple);
 function message(){status.textContent=({READ:'手指一起向下拨：将通知书放平',FLATTEN:'正在放平…',FLAT:'再向下拨一次：校徽落入纸面',ABSORB:'校徽融入纸面…',RISE:'校园逐渐显现…',APPROACH:'欢迎登上新的旅程',CAMPUS:'校园展示 · 可拖动旋转'}[stage]);}
 function flatten(){if(stage!=='READ'||isIntroActive?.())return;if(!isCoverOpen?.()){openCover?.();return;}stage='FLATTEN';start=performance.now();initialRotation.copy(model.quaternion);initialCamera.copy(camera.position);controls.enabled=false;controls.enableDamping=false;setCoverAngle(175);liftMedal(1);anchor=null;message()}
 const medalStart=new T.Vector3();
 function activate(){inspectTime=null;if(stage!=='FLAT'||!ready)return;stage='ABSORB';start=performance.now();medalStart.copy(coverMedal.position);ring.material.opacity=0;anchor=null;message()}
 function reset(){dropReady=false;dropRest=null;finale.reset();inspectTime=null;buildClock.value=-1;stage='READ';model.rotation.set(0,0,0);camera.position.set(.6,.65,8.8);controls.target.set(0,0,0);controls.enabled=true;coverMedal.visible=true;coverMedal.traverse(o=>{if(o.material&&o!==ring){o.material.transparent=false;o.material.opacity=1}});campus.visible=false;ripple.material.opacity=0;ring.material.opacity=0;setCoverAngle(155);liftMedal(1);anchor=null;aimAt=0;message()}
 const buttons=[['开启单手识别',()=>startCamera()],['① 放平（鼠标试用）',flatten],['② 下拨（鼠标试用）',activate],['返回通知书',reset]];
 buttons.forEach(([name,fn])=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;document.querySelector('aside').append(b)});
 let dropReady=false,dropRest=null;
 function readHand(lm,now){
   cursor.style.display='none';ring.material.opacity=0;
   if(!lm||isIntroActive?.()||!['READ','FLAT'].includes(stage)){anchor=null;aimAt=0;return;}
   const d=(a,b)=>Math.hypot(lm[a].x-lm[b].x,lm[a].y-lm[b].y),palm=Math.max(.04,d(0,9));
   // Opening is also location-independent; subsequent steps use the same relaxed swipe.
   if(stage==='READ'&&!isCoverOpen?.()){
     if(d(4,8)/palm<.4){openCover?.();anchor=null;}return;
   }
   // Average several fingertips: accepts a multi-finger flick or a whole-hand downward sweep.
   const y=[8,12,16,20].reduce((sum,i)=>sum+lm[i].y,0)/4;
   if(stage==='FLAT'&&!dropReady){anchor=null;if(!dropRest||Math.abs(y-dropRest.y)>.018)dropRest={y,t:now};else if(now-dropRest.t>=180){dropReady=true;anchor={y,t:now};}return;}
   if(!anchor||now-anchor.t>1000||y<anchor.y){anchor={y,t:now};return;}
   if(y-anchor.y>Math.max(.014,palm*.10)){
     anchor=null;
     if(stage==='READ')flatten();else activate();
   }
 }
 async function startCamera(){if(busy||detector)return;busy=true;preview.loading();status.textContent='正在启动摄像头与手势识别…';let stream;
   try{const {FilesetResolver,HandLandmarker}=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/+esm');const files=await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm');
     const options=delegate=>({baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',delegate},runningMode:'VIDEO',numHands:1});
     try{detector=await HandLandmarker.createFromOptions(files,options('GPU'))}catch{detector=await HandLandmarker.createFromOptions(files,options('CPU'))}
     stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480},audio:false});video=document.createElement('video');video.muted=true;video.playsInline=true;video.srcObject=stream;await video.play();preview.attach(video);message();
   }catch(e){preview.error(e);stream?.getTracks().forEach(t=>t.stop());detector?.close();detector=null;status.textContent='摄像头未启动，请允许权限后重试；也可用鼠标试用';console.error(e)}finally{busy=false}}
 window.addEventListener('pagehide',()=>{video?.srcObject?.getTracks().forEach(t=>t.stop());detector?.close()});
 const launch=document.createElement('button');launch.textContent='✋';launch.title='开启单手识别（C）';launch.setAttribute('aria-label','开启单手识别');launch.style.cssText='position:fixed;right:20px;bottom:20px;border:1px solid #ffffff30;border-radius:50%;background:#15132680;color:#eee;width:44px;height:44px;cursor:pointer';launch.onclick=startCamera;document.body.append(launch);
 window.addEventListener('keydown',e=>{if(e.target.matches('input,textarea'))return;if(e.key.toLowerCase()==='c')startCamera();if(e.key.toLowerCase()==='f')flatten();if(e.key.toLowerCase()==='b')activate();if(e.key.toLowerCase()==='r')reset();});
 const review=document.createElement('input');review.type='range';review.min=0;review.max=5.0;review.step=.05;review.id='build-review-time';review.setAttribute('aria-label','校园搭建时间');review.oninput=()=>{if(!ready)return;inspectTime=+review.value;stage='RISE';campus.visible=true;coverMedal.visible=false;model.rotation.set(-Math.PI/2,0,0);setCoverAngle(175);controls.enabled=false;};document.querySelector('aside').append(review);
 message();
 return {startCamera,get stage(){return stage},get cinematic(){return ['FLATTEN','FLAT','ABSORB','RISE','APPROACH'].includes(stage)},update(now){
   if(detector&&video?.readyState>=2&&video.currentTime!==lastVideo&&now-lastDetect>50){lastVideo=video.currentTime;lastDetect=now;const lm=detector.detectForVideo(video,now).landmarks?.[0];preview.update(lm);readHand(lm,now)}
   const t=inspectTime??(now-start)/1000;magic.update(now,stage,t);building.userData.refresh?.();
   if(stage==='FLATTEN'){const q=smooth(t/1.25);model.quaternion.slerpQuaternions(initialRotation,new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)),q);camera.position.lerpVectors(initialCamera,new T.Vector3(.15,3.25,4.05),q);camera.lookAt(0,0,0);coverMedal.position.set(0,1.89*(1-q),.488+.45*q);if(q===1){stage='FLAT';anchor=null;dropReady=false;dropRest=null;message();} }
   if(['FLAT','ABSORB','RISE'].includes(stage)){camera.position.set(.15,3.25,4.05);camera.lookAt(0,0,0);}
   if(stage==='ABSORB'){const q=smooth(t/.62),fall=Math.min(t/.25,1);coverMedal.position.lerpVectors(medalStart,new T.Vector3(0,0,.08),fall*fall);coverMedal.traverse(o=>{if(o.material&&o!==ring){o.material.transparent=true;o.material.opacity=1-smooth((t-.25)/.12)}});ripple.scale.setScalar(.03+Math.max(0,t-.25)*4.5);ripple.material.opacity=t<.25?0:Math.sin(Math.min(1,(t-.25)/.37)*Math.PI)*.8;if(q===1){coverMedal.visible=false;stage='RISE';start=now;campus.visible=true;model.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(building);building.userData.low=.07;building.userData.high=.63;cut.value=building.userData.low;message()}}
   if(stage==='APPROACH'){const q=smooth(t/3.4);camera.position.lerpVectors(closeFrom,new T.Vector3(.42,.96,2.05),q);camera.lookAt(new T.Vector3().lerp(closeTarget,q));finale.update(now,t,false);shine(t,true);if(t>=5.2){stage='CAMPUS';controls.target.copy(closeTarget);controls.enableDamping=false;controls.update();controls.enabled=true;message();}}if(stage==='CAMPUS'){shine(t,true);finale.update(now,t,true);}spiral.visible=stage==='RISE';if(spiral.visible)updateSpiral(t);
   if(stage==='RISE'){buildClock.value=t*1.62;shine(t,false);const q=smooth(t/5.0);base.scale.set(q,.4+.6*q,q);cut.value=T.MathUtils.lerp(building.userData.low??0,building.userData.high??1,q);ripple.material.opacity=Math.max(0,1-t/.55)*.2;if(q===1){stage='APPROACH';start=now;cut.value=1e6;closeFrom.copy(camera.position);controls.enabled=false;document.body.classList.remove('show-tools');message()}}
 }};
}

