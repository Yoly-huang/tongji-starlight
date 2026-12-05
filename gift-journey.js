import {installGalaxy,createStarRing} from './galaxy-atmosphere.js?v=25';
import * as T from 'three';
export function createGiftJourney({gift,lid,scene,camera,glowTex,stopCamera,onFinish}){
 const galaxy=installGalaxy(scene,0),starRing=createStarRing(scene);
 let zoomStart=1;const auditFrames=[];let auditLast=0;let phase='WAIT',start=0,anchor=null,ready=false,handEnabled=false;
 const frame=document.createElement('iframe');frame.title='录取通知书与梦幻校园';frame.src='admission-review.html?journey=1&rev=release35';frame.allow='camera';frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;opacity:0;pointer-events:none;z-index:10';document.body.append(frame);

 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame.contentWindow)return;if(e.data?.type==='admission-ready')ready=true;});
 const particles=new Float32Array(4800*3),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(particles,3));
 const dust=new T.Points(geo,new T.PointsMaterial({map:glowTex,color:new T.Color(2.2,1.4,1.6),size:3.5,sizeAttenuation:false,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));dust.frustumCulled=false;scene.add(dust);
 const seeds=Float32Array.from({length:19200},()=>Math.random());
 const core=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(3,1.8,.8),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));core.scale.set(3.3,1.7,1);scene.add(core);
 function stream(h,j,t){const a=j*1.256+h*3.8-t*.8,r=.30+Math.sin(h*Math.PI)*1.25;return [Math.cos(a)*r,h*3.4+.55,Math.sin(a)*r*.65];}
 const homeCamera=new T.Vector3(),homeGift=new T.Vector3(),cameraEnd=new T.Vector3(),homeLook=new T.Vector3(),framingCenter=new T.Vector3(),lookTarget=new T.Vector3(),ringOrientation=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0));
 function trigger(){if(phase!=='WAIT'||!gift.visible||!ready)return;zoomStart=camera.zoom;phase='OPEN';start=performance.now();homeCamera.copy(camera.position);homeGift.copy(gift.position);camera.getWorldDirection(homeLook).multiplyScalar(camera.position.distanceTo(homeGift)).add(camera.position);framingCenter.copy(homeGift).add(new T.Vector3(0,.95,0));cameraEnd.copy(homeGift).add(new T.Vector3(0,2.95,9));}
 function hand(lm,now){if(phase!=='WAIT'||!lm||!gift.visible){anchor=null;return}const d=(a,b)=>Math.hypot(lm[a].x-lm[b].x,lm[a].y-lm[b].y);const open=[8,12,16,20].every((tip,i)=>d(tip,0)>d([6,10,14,18][i],0)*1.16);if(!open){anchor=null;return}if(!anchor)anchor={y:lm[9].y,t:now};if(now-anchor.t>1500)anchor={y:lm[9].y,t:now};if(now-anchor.t>180&&anchor.y-lm[9].y>.065){handEnabled=true;trigger();}}
 window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='n')trigger()});
 const btn=document.createElement('button');btn.textContent='开启礼盒';btn.style.cssText='position:fixed;bottom:24px;left:50%;transform:translateX(-50%);border:1px solid #ffe3ca55;color:#fff2e3;background:#38283d88;border-radius:24px;padding:10px 24px;display:none;z-index:3';btn.onclick=trigger;document.body.append(btn);
 return {hand,get active(){return phase!=='WAIT'},get finished(){return phase==='DONE'},update(now,sealed){btn.style.display='none';btn.disabled=!ready;btn.textContent=ready?'托掌向上 · 开启礼盒':'星光准备中…';if(phase==='WAIT'||phase==='DONE')return;if(auditLast)auditFrames.push(now-auditLast);auditLast=now;const t=(now-start)/1000,q=T.MathUtils.smoothstep(t,0,1.1);camera.position.lerpVectors(homeCamera,cameraEnd,q);lookTarget.lerpVectors(homeLook,framingCenter,q);camera.lookAt(lookTarget);if(camera.isOrthographicCamera){const fitZoom=Math.min(2.3,(camera.right-camera.left)/5.2,(camera.top-camera.bottom)/6.2);camera.zoom=T.MathUtils.lerp(zoomStart,fitZoom,q);camera.updateProjectionMatrix();}lid.position.y=.94+q*1.8;lid.rotation.z=-q*.12;
 // A rising fountain remains visibly connected to the open box.
 const emit=T.MathUtils.smoothstep(t,.25,.8),fade=1-T.MathUtils.smoothstep(t,3.2,4.5);
 dust.material.opacity=emit*fade*.9;
 galaxy.setOpacity(T.MathUtils.smoothstep(t,.45,1.8));
 const burst=T.MathUtils.clamp((t-.65)/2.5,0,1);
 starRing.position.copy(homeGift);starRing.position.y+=.9;
 starRing.quaternion.copy(gift.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0)));
 starRing.scale.setScalar(.05+12.5*(1-Math.pow(1-burst,2)));
 starRing.material.opacity=Math.sin(Math.PI*burst)*.85;
 core.position.copy(homeGift);core.position.y+=.65;core.material.opacity=emit*fade*.8;
 for(let i=0;i<4800;i++){
  const h=(seeds[i*4]+t*(.26+seeds[i*4+1]*.22))%1,angle=(i%5)*1.256+h*3.8-t*.8,r=.30+Math.sin(h*Math.PI)*1.25,spread=.20+h*.60;
  const alive=h<Math.min(1,Math.max(0,(t-.2)*.95)),k=i*3;
  particles[k]=homeGift.x+Math.cos(angle)*r+(seeds[i*4+1]-.5)*spread;
  particles[k+1]=alive?homeGift.y+h*3.4+.55+(seeds[i*4+2]-.5)*spread:-100;
  particles[k+2]=homeGift.z+Math.sin(angle)*r*.65+(seeds[i*4+3]-.5)*spread;
 }
 geo.attributes.position.needsUpdate=true;
 if(t>=2.65&&phase==='OPEN'){
  phase='CROSS';handEnabled=handEnabled||!!document.querySelector('#camera')?.srcObject?.getVideoTracks().some(t=>t.readyState==='live');
  stopCamera();frame.contentWindow.postMessage({type:'admission-enter',camera:handEnabled},location.origin);
 }
 if(phase==='CROSS'){
  // Overlap the rising particles and the incoming notice; never cover with white.
  frame.style.opacity=String(T.MathUtils.smoothstep(t,2.65,3.65));
  if(t>=3.65){
   frame.style.opacity='1';frame.style.pointerEvents='auto';frame.contentWindow.focus();
   gift.visible=false;dust.visible=false;core.visible=false;starRing.visible=false;phase='DONE';onFinish?.();
   const sorted=auditFrames.slice().sort((a,b)=>a-b);console.info('GIFT_TRANSITION_AUDIT',JSON.stringify({frames:sorted.length,median:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)],max:sorted.at(-1)}));
  }
 }

 }};
}
