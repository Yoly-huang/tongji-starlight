import {addLearningRooms} from './learning-rooms.js';
import {addStairDetail} from './stair-detail.js';
import {addExhibitionWall} from './exhibition-wall.js';
import {buildReferenceCafe} from './cafe-reference.js';
import {RectAreaLightUniformsLib} from 'three/addons/lights/RectAreaLightUniformsLib.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Layout v12. Metres below are design assumptions, not survey measurements.
export function buildInterior(scene, camera, renderer) {
 RectAreaLightUniformsLib.init();
 const root=new T.Group();root.name='Interior_layout_v12';scene.add(root);
 const walls=[],doors=[],targets=[],ramps=[],plaqueSpecs=[];
 const M=(color,r=.75,metalness=0)=>new T.MeshStandardMaterial({color,roughness:r,metalness});
 const plaster=M('#ece9df'),wood=M('#b49a76'),green=M('#476654'),metal=M('#6c7374',.3,.7),ceramic=M('#f4f3ed',.22),stone=M('#c4c3ba',.5),ink=M('#252c2d');
 const glow=new T.MeshStandardMaterial({color:'#fff4da',emissive:'#fff0d2',emissiveIntensity:1.6});
 const windowGlass=new T.MeshPhysicalMaterial({color:'#d1e1df',roughness:.12,metalness:.05,transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false});
 function surface(kind){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
  for(let x=0;x<512;x++)for(let y=0;y<512;y+=4){let v;if(kind==='wood'){const u=x+3*Math.sin(y*.007)+1.5*Math.sin(y*.021+x*.03);v=220+5*Math.sin(u*.41)+3*Math.sin(u*1.71)+2*Math.sin(u*.055);}else v=225+4*Math.sin(x*1.41+y*2.72);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,1,4);}
  const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(1,1);tx.anisotropy=8;return tx;}
 wood.map=surface('wood');wood.bumpMap=wood.map;wood.bumpScale=.0015;wood.color.set('#b8a07c');wood.roughness=.52;
 plaster.bumpMap=surface('plaster');plaster.bumpScale=.008;
 green.bumpMap=surface('fabric');green.bumpScale=.012;
 stone.bumpMap=surface('stone');stone.bumpScale=.002;stone.color.set('#aeb0ac');stone.roughness=.32;
 const base=.9,H=3.95;
 const grout=M('#aaa99f',.9),trim=M('#deded5',.7),treadEdge=M('#777c78',.8);
 function cube(x,y,z,w,h,d,m=plaster,parent=root,solid=false){const bevel=(m===wood||m===ceramic||m===green)&&w>.3&&d>.03;let o=new T.Mesh(bevel?new RoundedBoxGeometry(w,h,d,2,Math.min(.025,h*.2,d*.2)):new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);if(solid)walls.push({x1:x-w/2-.2,x2:x+w/2+.2,z1:z-d/2-.2,z2:z+d/2+.2,y1:y-h/2,y2:y+h/2});return o;}
 function round(x,y,z,rx,ry,rz,m,parent=root){let o=new T.Mesh(new T.SphereGeometry(1,20,12),m);o.position.set(x,y,z);o.scale.set(rx,ry,rz);o.castShadow=true;parent.add(o);return o;}
 function rail(a,b,r=.035){const av=new T.Vector3(...a),bv=new T.Vector3(...b),delta=bv.clone().sub(av);let o=new T.Mesh(new T.CylinderGeometry(r,r,delta.length(),10),metal);o.position.copy(av.add(bv).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());o.castShadow=true;root.add(o);}
 function label(s,x,y,z,w=.35,h=.25,parent=root){let c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);let g=c.getContext('2d');g.fillStyle='#e7e9df';g.fillRect(0,0,c.width,c.height);g.fillStyle='#233c34';g.font='500 '+Math.round(c.height*.48)+'px Microsoft YaHei';g.textAlign='center';g.textBaseline='middle';g.fillText(s,c.width/2,c.height/2);let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx}));o.position.set(x,y,z);parent.add(o);return o;}
 function roomPlaque(s,x,y,z,rotation){
  const restroom=s==='男卫生间'||s==='女卫生间',title=s;
  const w=restroom?.72:.68,h=.22,gp=new T.Group();gp.userData.dynamic=true;gp.name='RoomSign_'+title;gp.position.set(x,y,z);gp.rotation.y=rotation;root.add(gp);
  plaqueSpecs.push({x,y,z,rotation,title});
  const backing=new T.Mesh(new RoundedBoxGeometry(w,h,.018,3,.009),M('#69736e',.6,.3));backing.castShadow=false;backing.receiveShadow=true;gp.add(backing);
  const c=document.createElement('canvas');c.width=1536;c.height=Math.round(c.width*h/w);const g=c.getContext('2d');g.fillStyle='#344d49';g.fillRect(0,0,c.width,c.height);
  g.fillStyle='#f1eee4';g.font='500 205px "Microsoft YaHei", "Noto Sans SC", sans-serif';g.textAlign='center';g.textBaseline='middle';
  const chars=[...title],step=235,start=c.width/2-(chars.length-1)*step/2;chars.forEach((ch,i)=>g.fillText(ch,start+i*step,c.height/2+6));
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=16;
  const face=new T.Mesh(new T.PlaneGeometry(w-.012,h-.012),new T.MeshStandardMaterial({map:tx,roughness:.85,metalness:0,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:.12}));face.position.z=.0095;gp.add(face);
  return gp;
 }
 function wallX(a,b,z,y,opening=null){if(opening){let [c,w]=opening;wallX(a,c-w/2,z,y);wallX(c+w/2,b,z,y);cube(c,y+3.2,z,w,1.15,.16);}else if(b>a)cube((a+b)/2,y+1.95,z,b-a,3.9,.16,plaster,root,true);}
 function wallZ(x,a,b,y,opening=null){if(opening){let[c,w]=opening;wallZ(x,a,c-w/2,y);wallZ(x,c+w/2,b,y);cube(x,y+3.2,c,.16,1.15,w);}else if(b>a)cube(x,y+1.95,(a+b)/2,.16,3.9,b-a,plaster,root,true);}
 function door(x,z,y,w=1,rot=0,name='Door'){
  const pivot=new T.Group();pivot.userData.dynamic=true;pivot.position.set(x,y,z);pivot.rotation.y=rot;root.add(pivot);
  const surround=new T.Group();surround.position.copy(pivot.position);surround.rotation.y=rot;root.add(surround);
  const glazed=name.startsWith('SecondaryExit'),dh=glazed?3.05:2.4,dm=glazed?windowGlass:wood,fm=glazed?ink:wood;
  for(let u of [-.035,w+.035])cube(u,dh/2,0,.055,dh+.06,.1,fm,surround);
  cube(w/2,dh+.035,0,w+.11,.07,.1,fm,surround);
  const mesh=cube(w/2,dh/2,0,w,dh,.025,dm,pivot);mesh.name=name;
  if(glazed){for(const u of [0,w])cube(u,dh/2,0,.035,dh,.055,ink,pivot);for(const h of [.02,dh-.02])cube(w/2,h,0,w,.04,.055,ink,pivot);for(const zz of [-.08,.08])cube(w-.14,1.25,zz,.025,.65,.025,metal,pivot);}
  else{cube(w-.13,1.05,.06,.19,.035,.04,metal,pivot);cube(w-.13,1.05,-.06,.19,.035,.04,metal,pivot);}
  const state={pivot,mesh,rot,angle:0,target:0,x,z,w,y};doors.push(state);
  mesh.userData.action=()=>{state.target=state.target?0:Math.PI*.48;renderer.shadowMap.needsUpdate=true};targets.push(mesh);return state;
 }
 function chair(x,z,y,rot=0){let g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;root.add(g);round(0,.46,0,.26,.06,.24,green,g);const back=cube(0,.75,.205,.48,.31,.085,green,g);back.rotation.x=-.12;cube(0,.61,.24,.42,.035,.035,metal,g);for(let a of [-.19,.19])for(let b of [-.17,.17]){const leg=cube(a,.23,b,.035,.46,.035,metal,g);leg.rotation.z=-a*.18;leg.rotation.x=b*.18;}}
 function desk(x,z,y,w=1.2,d=.65){cube(x,y+.74,z,w,.055,d,wood,root,true);cube(x,y+.69,z,w-.12,.06,d-.12,ink);for(let a of [-w/2+.07,w/2-.07])for(let b of [-d/2+.07,d/2-.07])cube(x+a,y+.36,z+b,.035,.72,.035,metal);}
 function room(a,b,side,y,name,kind){let edge=side*1.6,far=side*7.6,c=(a+b)/2;
  wallX(a,b,edge,y,[c,kind==='cafe'?3.2:1.15]);wallZ(a,Math.min(edge,far),Math.max(edge,far),y);wallZ(b,Math.min(edge,far),Math.max(edge,far),y);
  if(kind!=='cafe')door(c-.575,edge,y,1.15,0,name);roomPlaque(name,c,y+(kind==='cafe'?3.12:2.88),edge+(side<0?.115:-.115),side<0?0:Math.PI);
  cube(c,y+.02,(edge+far)/2,b-a,.04,6,stone);
  for(let xx of [a+.11,b-.11])cube(xx,y+.075,(edge+far)/2,.035,.15,5.9,stone);
  if(kind==='cafe'){
   const plankMats=Array.from({length:5},(_,i)=>{let m=wood.clone();m.color.set(['#a3947a','#b1a084','#a99a7e','#b7a88d','#9e917a'][i]);return m;});
   for(let zz=-7.4;zz<-1.7;zz+=.24)for(let xx=a+.05;xx<b-.1;xx+=1.5){const w=Math.min(1.493,b-.04-xx);cube(xx+w/2,y+.045,zz,w,.02,.235,plankMats[Math.abs(Math.round(xx*7+zz*3))%5]);}
  }
  if(kind!=='cafe')for(let x=a+.8;x<b-.4;x+=1.6)cube(x,y+3.73,(edge+far)/2,.7,.035,3,glow);
  const light=new T.RectAreaLight('#fff7ea',4,Math.max(2,b-a-1),2.5);light.position.set(c,y+3.65,(edge+far)/2);light.lookAt(c,y,(edge+far)/2);root.add(light);
  if(kind==='office'){
   const rows=kind==='office'?2:3;
   for(let x=a+1;x<b-.6;x+=1.7)for(let k=0;k<rows;k++){let z=side*(3+k*1.45);desk(x,z,y);chair(x,z+.65,y,Math.PI);if(kind==='office'){cube(x,y+1.05,z,.6,.35,.04,ink);cube(x,y+.8,z+.1,.65,.025,.22,metal);}}
   if(kind==='class'){cube(c,y+2.1,side*7.45,Math.min(3,b-a-.7),1.25,.08,ink);}
  } else if(kind==='meeting'){
   desk(c,side*4.7,y,Math.max(2,b-a-2),1.2);for(let x=a+1;x<b-.6;x+=1){chair(x,side*4.7-.95,y,0);chair(x,side*4.7+.95,y,Math.PI);}cube(c,y+2.15,side*7.45,2.4,1.25,.06,ink);
  } else if(kind==='cafe'){
   buildReferenceCafe(root,y,walls);
  }
 }
 // Central slabs leave both staircase wells and the lift shaft open.
 for(let f=0;f<4;f++){let y=base+f*H;cube(1,y-.12,0,38,.24,15.8,stone);cube(-21,y-.12,0,6,.24,2.8,stone);cube(22,y-.12,0,4,.24,2.8,stone);}
 for(let f=0;f<3;f++){
  let y=base+f*H;
  cube(1,y+3.79,0,38,.045,15.7,plaster);
  if(f===0){
   door(-14.2,-7.7,y,1.2,0,'SecondaryExitLeft');door(-11.8,-7.7,y,1.2,Math.PI,'SecondaryExitRight');
   for(const cx of [-14.8,-11.2]){cube(cx,y+1.525,-7.7,1.2,3.05,.025,windowGlass);for(const xx of [cx-.6,cx+.6])cube(xx,y+1.525,-7.7,.055,3.1,.1,ink);for(const h of [.025,3.075])cube(cx,y+h,-7.7,1.2,.05,.1,ink);}
  }
  // Window reveals registered to the actual exterior aperture positions.
  for(const side of [-1,1])for(let i=0;i<16;i++){
   const a=-24+i*3,b=a+3,z=side*7.74;
   if(f===0&&side===1&&b>-15.65&&a<-10.35){
    if(a<-15.65)wallX(a,-15.65,z,y);
    if(b>-10.35)wallX(-10.35,b,z,y);
    const l=Math.max(a,-15.65),r=Math.min(b,-10.35);cube((l+r)/2,y+3.5,z,r-l,.9,.16);continue;
   }
   if(f===0&&side===-1&&b>-15.4&&a<-10.6){if(a<-15.4)wallX(a,-15.4,z,y);if(b>-10.6)wallX(-10.6,b,z,y);const l=Math.max(a,-15.4),r=Math.min(b,-10.6);cube((l+r)/2,y+3.5,z,r-l,.9,.16);continue;}
   if(f===0&&side===-1&&a>=-9&&a<=-3){
    const c=a+1.5,w=1.05,l=c-w/2,r=c+w/2;
    cube((a+l)/2,y+1.975,z,l-a,3.95,.18);cube((r+b)/2,y+1.975,z,b-r,3.95,.18);
    cube(c,y+.06,z,w,.12,.18);cube(c,y+3.85,z,w,.2,.18);
    for(const x of [l,r])cube(x,y+1.935,z+.04,.07,3.63,.23,ink);
    for(const h of [.12,3.75])cube(c,y+h,z+.04,w,.07,.23,ink);
    continue;
   }
   if((i+f)%4===0){wallX(a,b,z,y);continue;}
   const center=a+1.35+((i+f)%3)*.17,ww=[1.05,1.28,1.5][(i+f)%3],l=center-ww/2,r=center+ww/2;
   cube((a+b)/2,y+.835,z,3,1.67,.18);
   if(l>a)cube((a+l)/2,y+2.78,z,l-a,2.24,.18);
   if(b>r)cube((r+b)/2,y+2.78,z,b-r,2.24,.18);
   cube(center,y+1.665,z,ww+.08,.05,.3,stone);
  }
  // Enclosed stairwells: continuous opaque end walls, not exterior fins alone.
  for(let xx of [-23.9,23.9]){cube(xx,y+1.975,0,.2,3.95,15.8,plaster);cube(xx+(xx<0?.12:-.12),y+.07,0,.04,.14,15.7,stone);}
  for(let xx of [-21,22]){const l=new T.PointLight('#fff3dc',9,10,2);l.position.set(xx,y+3.4,0);root.add(l);cube(xx,y+3.68,0,1,.04,.6,glow);}
  cube(-18.1,y+1.95,0,.18,3.9,3,plaster);
  if(f===0){
   room(-8.3,.2,-1,y,'咖啡厅','cafe');room(.8,9.8,-1,y,'会议室一','meeting');room(9.8,18.8,-1,y,'会议室二','meeting');
   // Replace coincident meeting partition with one wall containing the shared doorway.
   for(let i=walls.length-1;i>=0;i--)if(Math.abs((walls[i].x1+walls[i].x2)/2-9.8)<.01&&walls[i].z2<0)walls.splice(i,1);
   for(const o of [...root.children])if(o.isMesh&&Math.abs(o.position.x-9.8)<.01&&o.geometry.parameters?.width===.16&&o.position.z<0)o.removeFromParent();
   wallZ(9.8,-7.6,-1.6,y,[-2.8,1]);door(9.8,-2.3,y,1,Math.PI/2,'MeetingConnectingDoor');
   room(-8.3,1.8,1,y,'教室一','class');room(1.8,10.5,1,y,'教室二','class');
   restroom(12.5,15.6,y,'男');restroom(15.6,18.8,y,'女');
   cube(-18.3,y+.55,-5.2,.65,1.1,2.4,wood,root,true);cube(-18.3,y+1.13,-5.2,.8,.06,2.6,stone);cube(-18.2,y+1.4,-5.3,.06,.4,.6,ink);
  }else if(f===1){room(-8.3,.2,-1,y,'教室','class');room(.8,9.8,-1,y,'自习室','study');room(9.8,18.8,-1,y,'自习室','study');room(-8.3,1.8,1,y,'教室','class');room(1.8,10.5,1,y,'自习室','study');restroom(12.5,15.6,y,'男');restroom(15.6,18.8,y,'女');}
  else {for(let side of [-1,1])for(let i=0;i<5;i++)room(-8.3+i*5.4,-3.1+i*5.4,side,y,'办公室','office');}
  // Continuous coves and slender fluted lining, following the supplied corridor photo.
  for(let side of [-1,1]){
   cube(5.25,y+3.45,side*1.46,27,.12,.15,trim);
   cube(5.25,y+3.54,side*1.44,27,.025,.055,glow);
   const openings=f===0?(side<0?[-4.05,5.3,14.3]:[-3.25,6.15,14.05,17.2]):(f===1?(side<0?[-4.05,5.3,14.3]:[-3.25,6.15,14.05,17.2]):[-5.6,-.2,5.2,10.6,16]);
   for(let x=-8.15;x<18.7;x+=.105){if(openings.some(c=>Math.abs(x-c)<(f===0&&side<0&&c===-4.05?1.7:.68)))continue;cube(x,y+1.73,side*1.487,.055,3.42,.055,trim);}
   const cove=new T.RectAreaLight('#fff7e8',5,26,.16);cove.position.set(5,y+3.5,side*1.38);cove.lookAt(5,y,0);root.add(cove);
   for(let x of [-1.8,11.7]){cube(x,y+1.95,side*1.37,1.12,.72,.075,ink);cube(x,y+1.95,side*1.32,1.04,.64,.02,M('#628ba1',.4));}
  }
  cube(5,y+.012,0,29,.022,3.02,stone);
  for(let x=-9;x<20;x+=1.2)cube(x,y+.026,0,.006,.003,3.02,grout);
  for(let z of [-.9,.3])cube(5,y+.026,z,29,.003,.006,grout);

  cube(-13,y+.008,0,9,.012,15.2,stone);
  for(let z=-7.2;z<7.4;z+=1.2)cube(-13,y+.016,z,9,.002,.003,grout);
  for(let x=-17.4;x<-8.5;x+=1.2)cube(x,y+.016,0,.003,.002,15.2,grout);
 }
 // Lobby ceiling lights are on by default; the hall is an occupied interior.
 const lobbyLamps=[];
 for(const x of [-15.3,-11.3])for(const z of [-4,0,4]){
  const m=glow.clone(),disk=new T.Mesh(new T.CylinderGeometry(.68,.68,.045,64),m);disk.position.set(x,base+3.65,z);root.add(disk);
  const l=new T.RectAreaLight('#fff1d9',9,1.3,1.3);l.position.set(x,base+3.61,z);l.lookAt(x,base,z);root.add(l);lobbyLamps.push({l,m});
  disk.name='LobbyCeilingLamp';targets.push(disk);disk.userData.action=()=>{const on=lobbyLamps[0].l.intensity===0;for(const a of lobbyLamps){a.l.intensity=on?9:0;a.m.emissiveIntensity=on?1.6:0;}renderer.shadowMap.needsUpdate=true;};
 }
 // Roof access is covered; only the garden beyond these doors is outdoors.
 for(const [a,b,inside] of [[-24,-18,-18],[20,24,20]]){
  const y=base+3*H;
  wallX(a,b,-7.7,y);wallX(a,b,7.7,y);wallZ(a===-24?a:b,-7.7,7.7,y);
  wallZ(inside,-7.7,7.7,y,[0,2.2]);door(inside,1.1,y,2.2,Math.PI/2,'GardenAccess');
  cube((a+b)/2,y+3.92,0,b-a,.16,15.7,plaster);
  const l=new T.PointLight('#fff2d9',25,11,2);l.position.set((a+b)/2,y+2.85,0);root.add(l);cube((a+b)/2,y+3.15,0,1,.03,.6,glow);
 }
 function restroom(a,b,y,name){
  let c=(a+b)/2;wallX(a,b,1.6,y,[c,1]);wallZ(a,1.6,7.6,y);wallZ(b,1.6,7.6,y);door(c-.5,1.6,y,1,0,'Restroom'+name);
  cube(c,y+1.25,7.55,b-a,2.5,.12,plaster);cube(c,y+2.95,7.55,b-a,.9,.07,M('#d0dcd8',.65));
  roomPlaque(name+'卫生间',c,y+2.88,1.475,Math.PI);
  // Looking inward (+Z): left is +X. Four individual cubicles, washbasins opposite.
  for(let k=0;k<4;k++){
   const z=2.45+k*1.3,partition=b-1.25;
   cube(b-.63,y+1,z+.6,1.25,2,.045,plaster,root,true);
   door(partition,z-.45,y,.9,-Math.PI/2,'Cubicle'+name+k);
   if(k<2){round(b-.6,y+.34,z,.26,.27,.35,ceramic);let ring=new T.Mesh(new T.TorusGeometry(.23,.055,10,32),ceramic);ring.rotation.x=Math.PI/2;ring.scale.y=1.35;ring.position.set(b-.6,y+.56,z);root.add(ring);cube(b-.6,y+.65,z+.32,.43,.52,.15,ceramic);}
   else {cube(b-.6,y+.035,z,.5,.07,.8,ceramic);round(b-.6,y+.075,z,.13,.012,.25,ink);for(let dx of [-.22,.22])cube(b-.6+dx,y+.09,z,.12,.05,.65,ceramic);}
   cube(a+.34,y+.72,z,.65,.08,.65,ceramic);
   let bowl=new T.Mesh(new T.LatheGeometry([[0,-.1],[.09,-.09],[.18,-.04],[.23,0],[.25,.03],[.25,.05],[.23,.06],[.2,.01],[.14,-.05],[0,-.07]].map(p=>new T.Vector2(...p)),32),ceramic);bowl.position.set(a+.36,y+.88,z);bowl.castShadow=true;root.add(bowl);
   round(a+.36,y+.817,z,.025,.005,.025,metal);cube(a+.12,y+1,z,.035,.3,.035,metal);cube(a+.2,y+1.14,z,.18,.035,.035,metal);cube(a+.06,y+1.65,z,.025,.8,.7,metal);
  }
  let l=new T.PointLight('#fff4e5',18,8,2);l.position.set(c,y+3.2,4.5);root.add(l);cube(c,y+3.7,4.5,.3,.03,4.5,glow);
 }
 addStairDetail({cube,rail,ramps,base,H,stone,metal,treadEdge});
 // Elevator: four selectable floors, cabin and landing doors travel independently.
 const lift={y:base,target:base,floor:0,phase:'open',openness:1,wait:0,passenger:false};
 const car=new T.Group();car.userData.dynamic=true;car.position.set(-21,base,-4.5);root.add(car);car.name='LiftCabin';
 const cabinMetal=M('#b5b8b4',.48,.48),cabinFloor=M('#737975',.65,.1);
 cube(0,-.06,0,2.6,.12,3,cabinFloor,car);cube(0,2.75,0,2.6,.1,3,plaster,car);
 cube(0,2.69,0,1.8,.025,1.8,glow,car);
 cube(-1.3,1.35,0,.08,2.7,3,cabinMetal,car);cube(1.3,1.35,0,.08,2.7,3,cabinMetal,car);cube(0,1.35,-1.5,2.6,2.7,.08,cabinMetal,car);
 for(const x of [-.86,0,.86])cube(x,1.35,-1.45,.012,2.55,.01,ink,car);
 cube(0,.95,-1.36,2.25,.04,.045,metal,car);
 const cabinLight=new T.PointLight('#fff3df',8,5,2);cabinLight.position.set(0,2.5,0);car.add(cabinLight);
 const panels=[],landingPanels=[],floorButtons=[];for(let side of [-1,1])panels.push(cube(side*.65,1.3,1.5,1.3,2.6,.06,metal,car));
 cube(1.235,1.48,.25,.045,1.15,.7,ink,car);
 function request(f){if(!Number.isInteger(f)||f<0||f>3||lift.phase==='travel'||lift.phase==='closing')return;lift.target=base+f*H;lift.passenger=Math.abs(camera.position.x+21)<1.15&&camera.position.z>-5.9&&camera.position.z<-3.05&&Math.abs(camera.position.y-lift.y-1.65)<.4;lift.phase='closing';}
 for(let f=0;f<4;f++){
  const button=label(String(f+1),1.205,1.68-Math.floor(f/2)*.32,.09+(f%2)*.36,.2,.2,car);button.name='Elevator floor '+(f+1);button.rotation.y=-Math.PI/2;button.userData.action=()=>request(f);targets.push(button);floorButtons.push(button);
  const y=base+f*H;wallZ(-22.5,-6.1,-3,y);wallZ(-19.5,-6.1,-3,y);wallX(-22.5,-19.5,-6.1,y);wallX(-22.5,-19.5,-3,y,[-21,2.5]);
  let call=label('↑',-19.7,y+1.2,-2.88,.22,.25);call.name='Elevator call '+(f+1);call.userData.action=()=>request(f);targets.push(call);
  label(String(f+1),-21,y+2.9,-2.88,.3,.3);
  for(let side of [-1,1]){let p=cube(-21+side*.625,y+1.3,-2.98,1.25,2.6,.055,metal);p.userData.dynamic=true;landingPanels.push({mesh:p,f,side});}
 }
 const ray=new T.Raycaster();function click(e){ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);const hit=ray.intersectObjects(targets)[0];if(hit&&hit.distance<4)hit.object.userData.action();}
 // Keyboard is an alternative to physically clicking the in-world controls.
 function keyboard(e){if(e.repeat||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||''))return;
  if(/^Digit[1-4]$/.test(e.code)&&Math.abs(camera.position.x+21)<1.15&&camera.position.z>-5.9&&camera.position.z<-3.05){request(Number(e.code.slice(-1))-1);e.preventDefault();}
  if(e.code==='KeyE'){ray.setFromCamera(new T.Vector2(0,0),camera);const hit=ray.intersectObjects(targets)[0];if(hit&&hit.distance<3){hit.object.userData.action();e.preventDefault();}}
 }
 // Interior inputs are owned by the admission scene.

 function step(dt){for(const d of doors){if(d.sliding){d.angle+=(d.target-d.angle)*(1-Math.exp(-6*dt));d.left.position.x=d.x-.8-d.angle*1.65;d.right.position.x=d.x+.8+d.angle*1.65;continue;}if(Math.abs(d.target-d.angle)>.005)renderer.shadowMap.needsUpdate=true;d.angle+=(d.target-d.angle)*Math.min(1,dt*8);d.pivot.rotation.y=d.rot+d.angle;}
  if(lift.phase==='closing'){lift.openness=Math.max(0,lift.openness-dt);if(!lift.openness)lift.phase='travel';}
  else if(lift.phase==='travel'){let dy=Math.sign(lift.target-lift.y)*Math.min(Math.abs(lift.target-lift.y),dt*1.5);lift.y+=dy;if(lift.passenger)camera.position.y+=dy;if(Math.abs(lift.target-lift.y)<.001){lift.floor=Math.round((lift.y-base)/H);lift.phase='opening';}}
  else if(lift.phase==='opening'){lift.openness=Math.min(1,lift.openness+dt);if(lift.openness===1)lift.phase='open';}
  car.position.y=lift.y;
  // Panels slide into concealed wall pockets: draw only the part within the aperture.
  panels.forEach((o,i)=>{const visible=1-lift.openness;o.visible=visible>.001;o.scale.x=Math.max(.001,visible);o.position.x=(i?1:-1)*(1.3-.65*visible);});
  landingPanels.forEach(({mesh,f,side})=>{const open=Math.abs(lift.y-(base+f*H))<.05?lift.openness:0;const visible=1-open;mesh.visible=visible>.001;mesh.scale.x=Math.max(.001,visible);mesh.position.x=-21+side*(1.25-.625*visible);});
  floorButtons.forEach((b,i)=>b.material.color.set(Math.abs(lift.target-(base+i*H))<.05?'#efd193':'#ffffff'));
 }
 function height(x,z,current){if(Math.abs(x+21)<1.3&&z>-6&&z<-3)return lift.y;
  for(const r of ramps){if(r.landing){if(x>r.x1&&x<r.x2&&z>=r.z1&&z<=r.z2&&Math.abs(r.y-current)<.55)return r.y;continue;}const axis=r.axis==='x';let t=axis?(x-r.x1)/(r.x2-r.x1):(z-r.z1)/(r.z2-r.z1);if(t<0||t>1)continue;if(axis?(z<r.z1||z>r.z2):(x<r.x1||x>r.x2))continue;let h=r.y+t*(r.rise??H);if(Math.abs(h-current)<.55)return h;}
  return base+Math.max(0,Math.min(3,Math.round((current-base)/H)))*H;
 }
 function canWalk(x,z,current){if(x<-23.7||x>23.7||z<-7.7||z>7.7)return false;let h=height(x,z,current);if(Math.abs(h-current)>.55)return false;
  if(x>-22.5&&x<-19.5&&z>-6.1&&z<-2.8){if(Math.abs(lift.y-current)>.3||lift.openness<.8)return false;}
  if(walls.some(o=>h+.6>o.y1&&h+.6<o.y2&&x>o.x1&&x<o.x2&&z>o.z1&&z<o.z2))return false;
  for(let d of doors){if(Math.abs(h-d.y)>.5)continue;if(d.sliding){if(Math.abs(z-d.z)<.24){for(const panel of [d.left,d.right])if(Math.abs(x-panel.position.x)<1)return false;}continue;}let theta=d.rot+d.angle,dx=x-d.x,dz=z-d.z,u=dx*Math.cos(theta)-dz*Math.sin(theta),v=dx*Math.sin(theta)+dz*Math.cos(theta);if(u>-.15&&u<d.w+.15&&Math.abs(v)<.22)return false;}
  return true;
 }
 // Merge only static geometry; doors, buttons and elevator remain individually interactive.
 root.updateMatrixWorld(true);const batches=new Map(),old=[];
 root.traverse(o=>{if(!o.isMesh||targets.includes(o))return;let a=o;while(a){if(a.userData.dynamic)return;a=a.parent;}if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(o.geometry.clone().applyMatrix4(o.matrixWorld));old.push(o);});
 for(let[m,gs]of batches){let g=mergeGeometries(gs.map(g=>g.index?g.toNonIndexed():g),false);if(g){let o=new T.Mesh(g,m);o.userData.bakedStatic=true;o.castShadow=true;o.receiveShadow=true;root.add(o);}else throw new Error('Interior geometry batching failed');}
 old.forEach(o=>o.removeFromParent());
 // Portal trim remains outside the pre-baked static replacement.
 const portals=new T.Group();portals.name='Lift_door_frames';root.add(portals);
 for(let f=0;f<4;f++){const y=base+f*H;
  for(const x of [-22.31,-19.69])cube(x,y+1.34,-2.88,.12,2.68,.16,cabinMetal,portals);
  cube(-21,y+2.68,-2.88,2.74,.12,.16,cabinMetal,portals);
  cube(-21,y+.015,-2.91,2.5,.03,.24,cabinMetal,portals);
 }
 // White double sliding cafe doors, normally fully open; separate from the baked mesh.
 const slideGroup=new T.Group();slideGroup.name='Cafe_white_sliding_doors';slideGroup.userData.dynamic=true;root.add(slideGroup);
 const doorWhite=M('#f1f0e9',.55),cx=-4.05,cz=-1.77;
 const state={sliding:true,x:cx,z:cz,y:base,angle:1,target:1};
 for(const side of [-1,1]){
  const gp=new T.Group();gp.position.set(cx+side*2.45,base,cz);slideGroup.add(gp);
  const panel=cube(0,1.38,0,1.62,2.76,.055,doorWhite,gp);panel.name='CafeSlidingDoor';
  for(const edge of [-.77,.77])cube(edge,1.38,.038,.025,2.7,.02,doorWhite,gp);
  cube(-side*.65,1.2,.055,.025,.34,.025,metal,gp);
  panel.userData.action=()=>{state.target=state.target>.5?0:1;renderer.shadowMap.needsUpdate=true;};targets.push(panel);
  if(side<0)state.left=gp;else state.right=gp;
 }
 cube(cx,base+2.84,cz,6.65,.12,.13,doorWhite,slideGroup);
 for(const x of [cx-1.64,cx+1.64])cube(x,base+1.4,-1.55,.07,2.8,.25,doorWhite,slideGroup);
 cube(cx,base+.015,-1.55,3.25,.03,.35,stone,slideGroup);
 doors.push(state);
 // Stair enclosure additions remain separate from the previously baked interior.
 // A solid corridor-facing wall hides the flights; enter via the central landing,
 // then turn into the stairwell. No opening faces the classroom/corridor side.
 const enclosure=new T.Group();enclosure.name='Opaque_stair_enclosure';root.add(enclosure);
 for(let f=0;f<3;f++){
  const y=base+f*H;
  // Lobby-side stairwell: the east-facing flank was still open in the previous patch.
  const lobbyWall=cube(-18.1,y+H/2,4.55,.2,H,6.3,plaster,enclosure,true);
  lobbyWall.name='Lobby_stair_full_wall_'+f;
  cube(-17.985,y+.07,4.55,.03,.14,6.3,stone,enclosure);
  for(const side of [-1,1]){
   const wall=cube(20,y+H/2,side*4.55,.2,H,6.1,plaster,enclosure,true);
   wall.name='Stair_full_height_wall_'+f+'_'+side;
   cube(19.885,y+.07,side*4.55,.03,.14,6.1,stone,enclosure);
   // Return conceals the flight from a straight approach. The outer 1.8m remains open.
   cube(20.9,y+H/2,side*1.5,1.8,H,.2,plaster,enclosure,true);
  }
 }
 addExhibitionWall(root,walls);
 addLearningRooms(root,walls);
 return {root,doors,walls,ramps,lift,request,step,height,canWalk,targets,plaqueSpecs};
}

