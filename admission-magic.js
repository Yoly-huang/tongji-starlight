import {addDreamSky} from './dream-sky.js?v=release41';
import * as T from 'three';
export function addMagic({scene,model,coverMedal}){
 const tex=document.createElement('canvas');tex.width=tex.height=128;const c=tex.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,250,240,1)');g.addColorStop(.08,'rgba(255,217,233,.9)');g.addColorStop(.28,'rgba(232,139,196,.25)');g.addColorStop(1,'rgba(187,140,227,0)');c.fillStyle=g;c.fillRect(0,0,128,128);const map=new T.CanvasTexture(tex);
 scene.background=new T.Color('#07121e');
 const dream=addDreamSky(scene);
 const sky=new T.Group();scene.add(sky);let seed=56;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const positions=[],colors=[];for(let i=0;i<1400;i++){const x=(rand()-.5)*35,y=(rand()-.5)*25,z=-5-rand()*12;positions.push(x,y,z);const col=new T.Color().setHSL(.57+rand()*.3,.15+rand()*.25,.55+rand()*.4);colors.push(col.r,col.g,col.b)}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));const stars=new T.Points(geometry,new T.PointsMaterial({map,size:.16,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending}));sky.add(stars);
 const portal=new T.Group();portal.position.set(0,0,.086);model.add(portal);portal.visible=false;
 const well=new T.Mesh(new T.CircleGeometry(.37,96),new T.MeshBasicMaterial({color:'#4a254b',transparent:true,opacity:0,depthWrite:false}));portal.add(well);
 const aura=new T.Sprite(new T.SpriteMaterial({map,color:'#ffc9e6',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));aura.scale.set(1.5,1.5,1);aura.position.z=.03;portal.add(aura);aura.material.depthTest=false;aura.renderOrder=19;
 const flareCanvas=document.createElement('canvas');flareCanvas.width=flareCanvas.height=512;const fc=flareCanvas.getContext('2d');
 const halo=fc.createRadialGradient(256,256,0,256,256,240);halo.addColorStop(0,'rgba(255,255,255,1)');halo.addColorStop(.07,'rgba(255,244,221,1)');halo.addColorStop(.22,'rgba(255,192,221,.7)');halo.addColorStop(1,'rgba(255,160,210,0)');fc.fillStyle=halo;fc.fillRect(0,0,512,512);
 fc.filter='blur(5px)';for(let i=0;i<8;i++){fc.save();fc.translate(256,256);fc.rotate(i*Math.PI/4);fc.beginPath();fc.moveTo(-5,0);fc.lineTo(0,i%2?145:250);fc.lineTo(5,0);fc.closePath();fc.fillStyle='rgba(255,255,244,.95)';fc.fill();fc.restore()}
 const flare=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(flareCanvas),color:new T.Color(2.4,2.1,1.9),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));flare.position.set(0,0,.13);flare.scale.set(2.6,2.6,1);model.add(flare);flare.material.depthTest=false;flare.renderOrder=20;
 const ringCanvas=document.createElement('canvas');ringCanvas.width=ringCanvas.height=256;const rc=ringCanvas.getContext('2d'),rg=rc.createRadialGradient(128,128,0,128,128,128);rg.addColorStop(0,'rgba(255,218,235,0)');rg.addColorStop(.55,'rgba(255,218,235,0)');rg.addColorStop(.76,'rgba(255,235,220,.16)');rg.addColorStop(.84,'rgba(255,235,220,.4)');rg.addColorStop(1,'rgba(255,218,235,0)');rc.fillStyle=rg;rc.fillRect(0,0,256,256);const ringMap=new T.CanvasTexture(ringCanvas);
 const rims=[];for(let i=0;i<2;i++){const rim=new T.Mesh(new T.PlaneGeometry(.85+i*.18,.85+i*.18),new T.MeshBasicMaterial({map:ringMap,color:i?'#efc5ee':'#fff2dc',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));rim.position.z=.01+i*.015;portal.add(rim);rims.push(rim)}
 const dust=new Float32Array(600*3),dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dust,3));const particles=new T.Points(dg,new T.PointsMaterial({map,color:'#ffe1ec',size:.026,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));model.add(particles);
 const light=new T.PointLight('#ffc0dd',0,3,2);light.position.set(0,0,.35);model.add(light);
 const burst=new T.Group();model.add(burst);burst.position.set(0,0,.13);
 const orb=new T.Sprite(new T.SpriteMaterial({map,color:new T.Color(3.2,2.6,2.1),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));burst.add(orb);orb.material.depthTest=false;orb.renderOrder=21;
 const mats=new Set();coverMedal.traverse(o=>{if(o.material&&o.material.emissive)mats.add(o.material)});
 return {update(now,stage,t){dream.update(now);stars.material.opacity=.72+.1*Math.sin(now*.00045);sky.rotation.z=Math.sin(now*.00002)*.025;
   // One continuous contact clock across ABSORB -> RISE, without resetting the light.
   const age=stage==='ABSORB'?t-.25:stage==='RISE'?t+.37:-1;
   const contact=age>=0&&age<1.8,q=Math.max(0,Math.min(age/.72,1.5));
   const attack=contact?Math.min(1,age/.10):0,power=attack*Math.exp(-Math.max(age,0)*3.0);
   flare.material.opacity=power*.32;flare.scale.setScalar(.34+q*.75);
   burst.visible=contact;orb.material.opacity=power*.45;orb.scale.setScalar(.12+q*.22);
   portal.visible=contact;aura.material.opacity=power*.32;well.material.opacity=0;portal.scale.setScalar(.18+q*2.35);
   rims.forEach(r=>r.visible=false);light.intensity=power*.38;
   mats.forEach(m=>{m.emissive.set('#ffe5ee');m.emissiveIntensity=power*2});
   particles.material.opacity=contact?Math.min(1,age/.13)*Math.pow(Math.max(0,1-age/1.8),1.4)*.85:0;
   if(contact){for(let i=0;i<600;i++){const u=((i*16807)%997)/997,v=((i*48271)%991)/991,life=Math.max(0,age-v*.19),a=i*2.39996+Math.sin(life*1.7+i)*.16,r=.025+(.28+u*.85)*(1-Math.exp(-life*2.3));dust[i*3]=Math.cos(a)*r*.82;dust[i*3+1]=Math.sin(a)*r;dust[i*3+2]=.095+Math.sin(Math.min(1,life/1.8)*Math.PI)*(.015+v*v*.18);}dg.attributes.position.needsUpdate=true}

 }};
}

