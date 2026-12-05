import {addDreamSky} from './dream-sky.js?v=release27final';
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
 const aura=new T.Sprite(new T.SpriteMaterial({map,color:'#ffc9e6',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));aura.scale.set(1.5,1.5,1);aura.position.z=.03;portal.add(aura);
 const flareCanvas=document.createElement('canvas');flareCanvas.width=flareCanvas.height=512;const fc=flareCanvas.getContext('2d');
 const halo=fc.createRadialGradient(256,256,0,256,256,240);halo.addColorStop(0,'rgba(255,255,255,1)');halo.addColorStop(.07,'rgba(255,244,221,1)');halo.addColorStop(.22,'rgba(255,192,221,.7)');halo.addColorStop(1,'rgba(255,160,210,0)');fc.fillStyle=halo;fc.fillRect(0,0,512,512);
 for(let i=0;i<8;i++){fc.save();fc.translate(256,256);fc.rotate(i*Math.PI/4);fc.beginPath();fc.moveTo(-5,0);fc.lineTo(0,i%2?145:250);fc.lineTo(5,0);fc.closePath();fc.fillStyle='rgba(255,255,244,.95)';fc.fill();fc.restore()}
 const flare=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(flareCanvas),color:new T.Color(2.4,2.1,1.9),transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));flare.position.set(0,0,.13);flare.scale.set(2.6,2.6,1);model.add(flare);
 const rims=[];for(let i=0;i<3;i++){const rim=new T.Mesh(new T.TorusGeometry(.34+i*.025,.004-i*.0008,8,128),new T.MeshBasicMaterial({color:i===0?'#fff2cf':'#f3b9de',transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));rim.position.z=.01;portal.add(rim);rims.push(rim)}
 const dust=new Float32Array(600*3),dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dust,3));const particles=new T.Points(dg,new T.PointsMaterial({map,color:'#ffe1ec',size:.026,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));model.add(particles);
 const light=new T.PointLight('#ffc0dd',0,3,2);light.position.set(0,0,.35);model.add(light);
 const burst=new T.Group();model.add(burst);burst.position.set(0,0,.13);
 const rays=[];for(let i=0;i<28;i++){const a=i*2.39996,z=(i/27)*2-1,r=Math.sqrt(1-z*z),dir=new T.Vector3(Math.cos(a)*r,Math.sin(a)*r,z);const ray=new T.Mesh(new T.ConeGeometry(.018,1,5,1,true),new T.MeshBasicMaterial({color:i%3?'#fff5d9':'#b8eaff',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,side:T.DoubleSide}));ray.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);burst.add(ray);rays.push({ray,dir})}
 const orb=new T.Mesh(new T.SphereGeometry(.1,24,16),new T.MeshBasicMaterial({color:new T.Color(5,4,3),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));burst.add(orb);
 const mats=new Set();coverMedal.traverse(o=>{if(o.material&&o.material.emissive)mats.add(o.material)});
 return {update(now,stage,t){dream.update(now);stars.material.opacity=.72+.1*Math.sin(now*.00045);sky.rotation.z=Math.sin(now*.00002)*.025;
   const active=stage==='ABSORB',contact=active&&t>=.25,fade=stage==='RISE'?Math.max(0,1-t/.45):0,q=contact?Math.min((t-.25)/.37,1):0;
   const power=contact?Math.exp(-q*1.8):fade*.6;flare.material.opacity=contact?Math.min(1,q*35)*Math.exp(-q*2.5)*.65:fade*.12;flare.scale.setScalar(.7+q*1.25);
   burst.visible=contact||fade>0;orb.material.opacity=power;orb.scale.setScalar(.4+q*1.5);rays.forEach(({ray,dir},i)=>{const len=(.2+q*1.4)*(1+(i%4)*.12);ray.scale.set(1,len,1);ray.position.copy(dir).multiplyScalar(len*.5);ray.material.opacity=power*.7});portal.visible=contact||fade>0;well.material.opacity=0;aura.material.opacity=power;portal.scale.setScalar(contact?.18+q*2.1:2.3+t*2);
   rims.forEach((r,i)=>r.material.opacity=power*(.7-i*.2));light.intensity=power*14;
   mats.forEach(m=>{m.emissive.set('#ffe5ee');m.emissiveIntensity=contact?Math.max(0,1-q*3)*3:0});
   particles.material.opacity=contact?Math.sin(q*Math.PI):0;
   if(active){for(let i=0;i<600;i++){const u=i/600,a=i*2.39996,r=(.12+q*1.6)*Math.sqrt(u);dust[i*3]=Math.cos(a)*r;dust[i*3+1]=Math.sin(a)*r;dust[i*3+2]=.09+Math.sin(u*31)*.045*q;}dg.attributes.position.needsUpdate=true}
 }};
}

