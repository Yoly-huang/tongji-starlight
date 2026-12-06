import './restart-tree.js?v=release41';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {GammaCorrectionShader} from 'three/addons/shaders/GammaCorrectionShader.js';
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js';
import {installArrival} from './admission-arrival.js?v=release41';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {installCampus} from './admission-campus.js?v=release41';
import {buildDetails} from './admission-details.js?v=release41';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(innerWidth,innerHeight);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;document.body.appendChild(renderer.domElement);
const scene=new T.Scene();scene.background=new T.Color('#241927');const camera=new T.PerspectiveCamera(35,innerWidth/innerHeight,.01,100);camera.position.set(.6,.65,8.8);const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,0,0);controls.enableDamping=true;
scene.environment=new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;scene.add(new T.HemisphereLight('#e6edff','#644355',.7));for(const [x,y,z,c,i] of [[-4,5,6,'#fff0df',12],[4,0,3,'#bcd4ff',8],[0,-3,-2,'#f2a4c8',10]]){const l=new T.PointLight(c,i);l.position.set(x,y,z);scene.add(l)}
const model=new T.Group();scene.add(model);const left=new T.Group(),right=new T.Group();model.add(left,right);const blue=new T.MeshPhysicalMaterial({color:'#263f78',roughness:.32,metalness:.16,clearcoat:.8,clearcoatRoughness:.22});const gold=new T.MeshStandardMaterial({color:'#c4a478',metalness:.75,roughness:.35});const silver=new T.MeshStandardMaterial({color:'#8c8581',metalness:.88,roughness:.35});const dark=new T.MeshStandardMaterial({color:'#514c50',metalness:.8,roughness:.62});
function box(parent,w,h,d,x,y,z,mat,r=.016){const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,r),mat);o.position.set(x,y,z);parent.add(o);return o}
function texture(draw,w=1024,h=1414){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
const grain=texture((c,w,h)=>{c.fillStyle='#888';c.fillRect(0,0,w,h);let n=7;for(let i=0;i<70000;i++){n=(n*1664525+1013904223)>>>0;const x=n%w;n=(n*1664525+1013904223)>>>0;const y=n%h;c.fillStyle=i%2?'#999':'#777';c.fillRect(x,y,1,1)}},512,512);blue.bumpMap=grain;blue.bumpScale=.002;
for(const [p,s] of [[left,-1],[right,1]]){box(p,2,2.76,.024,s*1,0,0,blue);box(p,.025,2.72,.04,s*.025,0,.006,blue);for(const x of [s*.08,s*1.92])box(p,.006,2.58,.003,x,0,.015,gold,.001);for(const y of [-1.29,1.29])box(p,1.84,.006,.003,s,y,.015,gold,.001)}
const paper=texture((c,w,h)=>{c.fillStyle='#f3ecdd';c.fillRect(0,0,w,h);c.strokeStyle='rgba(177,155,124,.12)';c.lineWidth=.8;for(let y=0;y<h;y+=8){c.beginPath();for(let x=0;x<w;x+=5){const yy=y+6*Math.sin(x/72+y/110);x?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke()}c.fillStyle='#9c7844';c.font='52px serif';c.fillText('同济大学',78,118);c.font='16px serif';c.fillText('TONGJI UNIVERSITY',80,152);c.fillStyle='#37363c';c.font='36px serif';c.fillText('硕士研究生录取通知书',78,222);const g=c.createLinearGradient(0,280,300,700);g.addColorStop(0,'#c2a16a');g.addColorStop(1,'#eee0bd');c.fillStyle=g;c.fillRect(80,288,155,438);
// A fictional illustrated portrait, deliberately not a photographed person.
c.fillStyle='#d3dbe8';c.fillRect(650,286,230,288);c.fillStyle='#37354a';c.beginPath();c.ellipse(765,389,65,86,0,0,7);c.fill();c.fillStyle='#f2d6c1';c.beginPath();c.ellipse(765,405,48,60,0,0,7);c.fill();c.fillStyle='#37354a';c.beginPath();c.moveTo(702,373);c.quadraticCurveTo(760,284,826,377);c.lineTo(781,346);c.lineTo(730,392);c.fill();c.fillStyle='#30334e';for(const x of [747,783]){c.beginPath();c.ellipse(x,409,4,6,0,0,7);c.fill()}c.fillStyle='#687eaa';c.beginPath();c.moveTo(680,570);c.quadraticCurveTo(690,470,765,470);c.quadraticCurveTo(845,470,860,570);c.fill();c.fillStyle='#35343c';c.font='32px serif';c.fillText('郁里 同学：',290,680);c.font='23px serif';['欢迎加入同济大学。','愿求知的热忱，照亮新的旅程。','学院：示例学院','专业：示例专业','学习形式：全日制'].forEach((s,i)=>c.fillText(s,290,754+i*65));c.fillStyle='#9a815a';c.font='19px serif';c.fillText('展示样张 · 信息虚构',290,1250)});
const page=box(right,1.84,2.60,.008,1,0,.021,new T.MeshStandardMaterial({color:'#eee6d6',roughness:.8}),.004);const face=new T.Mesh(new T.PlaneGeometry(1.84,2.60),new T.MeshStandardMaterial({map:paper,roughness:.8}));face.position.set(1,0,.030);right.add(face);
const heading=texture((c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#d4bb8c';c.textAlign='center';c.font='48px serif';c.fillText('同济大学',320,65);c.font='38px serif';c.fillText('录取通知书',320,127)},640,190);const label=new T.Mesh(new T.PlaneGeometry(1.45,.43),new T.MeshStandardMaterial({map:heading,transparent:true,metalness:.35,roughness:.5}));label.position.set(-1,-.35,.022);left.add(label);
const medal=new T.Group();medal.position.set(-1,.42,.035);medal.scale.setScalar(1.18);left.add(medal);function cylinder(rad,depth,z,mat){let o=new T.Mesh(new T.CylinderGeometry(rad,rad,depth,128),mat);o.rotation.x=Math.PI/2;o.position.z=z;medal.add(o);return o}cylinder(.296,.014,0,dark);cylinder(.28,.04,.022,dark);
for(const r of [.272,.202,.191]){const o=new T.Mesh(new T.TorusGeometry(r,.0035,8,128),silver);o.position.z=.045;medal.add(o)}
const inscription=texture((c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#d9d1bb';c.textAlign='center';c.textBaseline='middle';function arc(s,rad,start,span){[...s].forEach((a,i)=>{const t=start+span*i/(s.length-1);c.save();c.translate(w/2+Math.cos(t)*rad,h/2+Math.sin(t)*rad);c.rotate(t+Math.PI/2);c.font='35px serif';c.fillText(a,0,0);c.restore()})}arc('同济大学',220,-2.24,1.34);arc('TONGJI UNIVERSITY',223,.52,2.1);c.font='30px serif';c.fillText('1907',256,120);c.font='22px serif'},512,512);const ins=new T.Mesh(new T.PlaneGeometry(.56,.56),new T.MeshStandardMaterial({map:inscription,transparent:true,metalness:.55,roughness:.45}));ins.position.z=.046;medal.add(ins);
// Shallow relief demonstration only; no invented final university emblem.
for(let i=0;i<3;i++){const path=new T.CatmullRomCurve3([new T.Vector3(-.12+i*.08,-.10,.049),new T.Vector3(-.15+i*.08,.015,.049),new T.Vector3(-.10+i*.08,.09,.049)]);medal.add(new T.Mesh(new T.TubeGeometry(path,24,.0045,6,false),silver))}
const count=4500,positions=new Float32Array(count*3),targets=new Float32Array(count*3),starts=new Float32Array(count*3);for(let i=0;i<count;i++){const x=(Math.random()-.5)*4,y=(Math.random()-.5)*2.76;targets.set([x,y,0],i*3);starts.set([x*2.3,y*1.7,(Math.random()-.5)*4],i*3)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));const dots=new T.Points(geo,new T.PointsMaterial({color:'#8bbcff',size:.014,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));scene.add(dots);let begun=-1;
function opening(a){left.rotation.y=(180-a)*Math.PI/360;right.rotation.y=-(180-a)*Math.PI/360}opening(145);document.querySelector('#angle').oninput=e=>{opening(+e.target.value);document.querySelector('#angleLabel').textContent=e.target.value+'°'};document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>blue.color.set(b.dataset.color));document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v={beauty:[1,1.1,9],front:[0,0,9],side:[9,0,0],top:[0,9,.001]}[b.dataset.v];camera.position.set(...v);controls.target.set(0,0,0);controls.update()});document.querySelector('#form').onclick=()=>{begun=performance.now();model.visible=false};document.querySelector('#export').onclick=()=>new GLTFExporter().parse(model,g=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([g],{type:'model/gltf-binary'}));a.download='admission-A-preview.glb';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)},console.error,{binary:true});

// Revision 2: photographic lighting and consistent A-reference composition.
model.traverse(o=>{if(o.isMesh&&o.material)o.material.envMapIntensity=.32});
blue.color.set('#263f78');blue.roughness=.32;blue.metalness=.16;blue.envMapIntensity=.8;
label.material=new T.MeshBasicMaterial({map:heading,transparent:true,color:'#ead6ad',toneMapped:false});
const portrait=await new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src='assets/admission-portrait.png'});
const refinedPaper=texture((c,w,h)=>{
 c.fillStyle='#f4f0e6';c.fillRect(0,0,w,h);
 c.strokeStyle='rgba(150,133,111,.10)';c.lineWidth=.65;
 for(let y=0;y<h;y+=7){c.beginPath();for(let x=0;x<w;x+=6){const yy=y+3*Math.sin(x/50+y/80);x?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke()}
 c.strokeStyle='#9e8d71';c.lineWidth=2;c.strokeRect(34,34,w-68,h-68);c.lineWidth=.6;c.strokeRect(44,44,w-88,h-88);
 for(const [x,y,sx,sy] of [[52,52,1,1],[w-52,52,-1,1],[52,h-52,1,-1],[w-52,h-52,-1,-1]]){c.save();c.translate(x,y);c.scale(sx,sy);c.beginPath();c.moveTo(0,45);c.lineTo(0,0);c.lineTo(45,0);c.moveTo(9,33);c.bezierCurveTo(38,33,33,9,9,9);c.bezierCurveTo(9,32,32,38,33,9);c.stroke();c.restore()}
 c.fillStyle='#383239';c.textAlign='center';c.font='44px serif';c.fillText('同济大学',w/2,135);c.font='40px serif';c.fillText('录取通知书',w/2,202);
 if(portrait)c.drawImage(portrait,728,245,185,310);
 c.textAlign='left';c.fillStyle='#3d3540';c.font='38px serif';c.fillText('郁里 同学：',98,365);
 c.font='30px serif';['祝贺你开启新的求学旅程。','愿你怀着好奇与热爱，','在同济遇见更广阔的世界。'].forEach((v,i)=>c.fillText(v,98,570+i*61));
 c.font='25px serif';['学院  /  示例学院','专业  /  示例专业','学习形式  /  全日制'].forEach((v,i)=>c.fillText(v,98,864+i*59));
 c.fillStyle='#8c7657';c.font='20px serif';c.fillText('TONGJI UNIVERSITY',98,1195);c.fillStyle='#8d8279';c.font='18px serif';c.fillText('展示样张 · 信息虚构',98,1250);
});
face.material=new T.MeshBasicMaterial({map:refinedPaper,toneMapped:false});
// Recess liner and raised perimeter, rather than a flat sticker-like disc.
const bezel=new T.Mesh(new T.TorusGeometry(.294,.009,12,128),dark);bezel.position.z=.011;medal.add(bezel);
const stipple=texture((c,w,h)=>{c.fillStyle='#777';c.fillRect(0,0,w,h);let seed=93;for(let i=0;i<24000;i++){seed=(seed*1664525+1013904223)>>>0;let x=seed%w;seed=(seed*1664525+1013904223)>>>0;c.fillStyle=i%2?'#999':'#555';c.fillRect(x,seed%h,1,1)}},256,256);dark.bumpMap=stipple;dark.bumpScale=.0012;
// Atmospheric light remains outside the solid cover.
const halo=texture((c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(235,153,178,.30)');g.addColorStop(.4,'rgba(121,81,148,.12)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},256,256);
const glow=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));glow.position.set(0,0,-1);glow.scale.set(9,7,1);scene.add(glow);
const starTex=texture((c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'white');g.addColorStop(.15,'rgba(255,221,197,.7)');g.addColorStop(1,'rgba(255,221,197,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},64,64);
const stars=[];for(let i=0;i<700;i++)stars.push((Math.random()-.5)*12,(Math.random()-.5)*8,-1.5-Math.random()*3);const starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.Float32BufferAttribute(stars,3));scene.add(new T.Points(starGeo,new T.PointsMaterial({map:starTex,color:'#edc3c9',size:.025,transparent:true,opacity:.65,depthWrite:false,blending:T.AdditiveBlending})));


// Gatefold: fixed full-width center + two half-width covers.
model.remove(left);right.position.x=-1;right.rotation.y=0;model.position.x=0;
const outer=new T.Group();model.add(outer);
const doorL=new T.Group(),doorR=new T.Group();outer.add(doorL,doorR);
doorL.position.set(-1,0,.105);doorR.position.set(1,0,.105);
const artwork=await new T.TextureLoader().loadAsync('assets/cover-reference.jpg');artwork.colorSpace=T.SRGBColorSpace;
const foilMask=texture((c,w,h)=>{
 c.filter='blur(5px)';c.drawImage(artwork.image,9,765,1220,1220,0,0,w,h);c.filter='none';
 const im=c.getImageData(0,0,w,h);for(let i=0;i<im.data.length;i+=4){const v=im.data[i];const alpha=Math.max(0,Math.min(255,(v-113)*15));im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=alpha;}c.putImageData(im,0,0);
},1024,1024);
const coverText=texture((c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#d8d7d8';c.font='bold 65px sans-serif';c.fillText('WELCOME',30,76);c.fillText('ABOARD',30,151);c.font='24px serif';c.fillText('同济大学  ·  TONGJI UNIVERSITY',32,204);c.globalCompositeOperation='destination-out';for(let x=0;x<w;x+=6)c.fillRect(x,0,1.8,175)},700,240);
for(const [door,side,half] of [[doorL,1,0],[doorR,-1,1]]){
 box(door,.998,2.76,.058,side*.5,0,0,blue,.007);
 const art=foilMask.clone();art.repeat.set(.5,1);art.offset.set(half*.5,0);art.needsUpdate=true;
 const g=new T.Mesh(new T.PlaneGeometry(.96,1.92),new T.MeshPhysicalMaterial({map:art,transparent:true,alphaTest:.08,depthWrite:false,color:'#eee7d8',emissive:'#c4bdd0',emissiveIntensity:.12,roughness:.3,metalness:.75,envMapIntensity:1.9,clearcoat:.55,iridescence:.25,iridescenceIOR:1.35,iridescenceThicknessRange:[160,390]}));g.position.set(side*.52,-.35,.0305);door.add(g);
 const title=coverText.clone();title.repeat.set(.5,1);title.offset.x=half*.5;title.needsUpdate=true;
 const tx=new T.Mesh(new T.PlaneGeometry(.86,.59),new T.MeshPhysicalMaterial({map:title,transparent:true,alphaTest:.08,color:'#eee7d8',emissive:'#d9d1bd',emissiveIntensity:.18,roughness:.3,metalness:.72,envMapIntensity:1.9,iridescence:.22,iridescenceIOR:1.35,iridescenceThicknessRange:[160,390]}));tx.position.set(side*.57,.94,.031);door.add(tx);
 // Inside decoration belongs to the back of each half-cover, with no duplicate medal.
 const inner=new T.Group();inner.position.set(side*.5,0,-.021);inner.rotation.y=Math.PI;door.add(inner);
 for(const x of [-.43,.43])box(inner,.004,2.57,.002,x,0,0,gold,.0005);
 for(const y of [-1.285,1.285])box(inner,.86,.004,.002,0,y,0,gold,.0005);
 // The medallion sits directly over the seam; no exposed circular backing.


}
// A dark tongue behind the meeting edges prevents ivory paper leaking through.
box(doorL,.026,2.72,.014,1,0,-.008,blue,.003);
const keyLight=new T.DirectionalLight('#fff2dc',2.1);keyLight.position.set(-3,4,6);scene.add(keyLight);
const edgeLight=new T.DirectionalLight('#b8d0ff',1.1);edgeLight.position.set(4,1,-1);scene.add(edgeLight);
silver.envMapIntensity=1.2;dark.envMapIntensity=.8;dark.roughness=.42;
camera.position.set(1.65,.85,8.5);
const coverMedal=medal.clone(true);coverMedal.position.set(0,.24,.168);coverMedal.scale.setScalar(1.05);model.add(coverMedal);
let coverStart=-1,coverOpened=false;
const ease=v=>{v=T.MathUtils.clamp(v,0,1);return v*v*(3-2*v)};
function liftMedal(q){coverMedal.position.set(0,.24+1.65*q,.168+.32*Math.sin(q*Math.PI/2));coverMedal.rotation.y=.12*q}
function setCoverAngle(degrees){doorL.rotation.y=-degrees*Math.PI/180;doorR.rotation.y=degrees*Math.PI/180;document.querySelector('#angle').value=degrees;document.querySelector('#angleLabel').textContent=Math.round(degrees)+'°'}
document.querySelector('#angle').min=0;setCoverAngle(0);
document.querySelector('#angle').oninput=e=>{coverStart=-1;const a=+e.target.value;coverOpened=a>0;liftMedal(ease(a/30));setCoverAngle(a)};
const ray=new T.Raycaster(),pointer=new T.Vector2();let down=null;
renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6||coverOpened||arrival.active)return;const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);if(ray.intersectObject(coverMedal,true).length){coverStart=performance.now();coverOpened=true}});
const openButton=document.createElement('button');openButton.textContent='封面 / 重看解锁';document.querySelector('aside').appendChild(openButton);openButton.onclick=()=>{outer.visible=true;setCoverAngle(0);liftMedal(0);coverOpened=false;coverStart=-1;controls.target.set(0,0,0);camera.position.set(.6,.65,8.8)};
const guide=document.querySelector('aside p');guide.innerHTML='拖动旋转 · 滚轮缩放<br>点击中缝校徽 · 左右对开<br>单手下压放平 · 食指下拨开启校园';


// Square-format proportion, with medallion and portrait compensated separately.
model.scale.y=.80;coverMedal.scale.y/= .80;
const lining=new T.MeshStandardMaterial({color:'#25375e',roughness:.73,metalness:.03,bumpMap:grain,bumpScale:.0015,envMapIntensity:.22});
for(const [door,side] of [[doorL,1],[doorR,-1]]){
 const liningPanel=box(door,.948,2.66,.008,side*.5,0,-.034,lining,.008);liningPanel.userData.innerLining=true;
 // Fine rolled edge, visible from the inside when the cover opens.
 for(const x of [side*.04,side*.96])box(door,.009,2.61,.006,x,0,-.04,lining,.002);
}
const backing=box(right,1.90,2.66,.012,1,0,.019,lining,.01);
page.position.z=.032;face.position.z=.039;
const paperFiber=texture((c,w,h)=>{c.fillStyle='#808080';c.fillRect(0,0,w,h);let seed=32;for(let i=0;i<35000;i++){seed=(seed*1664525+1013904223)>>>0;let x=seed%w;seed=(seed*1664525+1013904223)>>>0;c.fillStyle=i%2?'#909090':'#747474';c.fillRect(x,seed%h,1,2)}},512,512);
face.material=new T.MeshStandardMaterial({map:refinedPaper,color:'#fffaf0',roughness:.88,metalness:0,bumpMap:paperFiber,bumpScale:.0007,envMapIntensity:.16});
// Soft local contact shadow gives the leaf a seated edge without dirtying its print.
const contact=texture((c,w,h)=>{c.clearRect(0,0,w,h);const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(12,15,28,.4)');g.addColorStop(.12,'rgba(12,15,28,0)');g.addColorStop(.88,'rgba(12,15,28,0)');g.addColorStop(1,'rgba(12,15,28,.3)');c.fillStyle=g;c.fillRect(0,0,w,h)},256,256);
for(const [door,side] of [[doorL,1],[doorR,-1]]){const sh=new T.Mesh(new T.PlaneGeometry(.10,2.64),new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}));sh.rotation.y=Math.PI;sh.position.set(side*.06,0,-.042);door.add(sh)}
// Neutral silver base, hue variation is confined to reflected foil highlights.
for(const door of [doorL,doorR])door.traverse(o=>{const m=o.material;if(m?.iridescence>0){m.color.set('#eef0f6');m.emissive.set('#bcc5d1');m.emissiveIntensity=.07;m.iridescence=.55;m.iridescenceThicknessRange=[220,430];m.roughness=.24;m.metalness=.82;}});


// Flexible wrapped-bookcloth spines physically connect the panels at every angle.
const spineMat=new T.MeshStandardMaterial({color:'#283e70',roughness:.62,metalness:.04,side:T.DoubleSide,bumpMap:grain,bumpScale:.001,envMapIntensity:.45});
const spines=[-1,1].map(side=>{
 const geometry=new T.PlaneGeometry(1,2.72,18,1);
 const mesh=new T.Mesh(geometry,spineMat);mesh.frustumCulled=false;model.add(mesh);
 return {side,mesh,door:side<0?doorL:doorR};
});
let lastSpineAngle=NaN;
function updateSpines(){
 if(lastSpineAngle===doorL.rotation.y)return;lastSpineAngle=doorL.rotation.y;
 for(const {side,mesh,door} of spines){
  const a=new T.Vector3(side*.965,0,.026);
  const b=new T.Vector3(-side*.045,0,-.033).applyAxisAngle(new T.Vector3(0,1,0),door.rotation.y).add(door.position);
  const attr=mesh.geometry.attributes.position;
  for(let row=0;row<2;row++)for(let col=0;col<=18;col++){
   const u=col/18,x=T.MathUtils.lerp(a.x,b.x,u),z=T.MathUtils.lerp(a.z,b.z,u)-.012*Math.sin(Math.PI*u);
   attr.setXYZ(row*19+col,x,row===0?1.36:-1.36,z);
  }
  attr.needsUpdate=true;mesh.geometry.computeVertexNormals();
 }
}
updateSpines();

await buildDetails({right,page,face,coverMedal,texture,box,paperFiber,portrait});
let arrival;
const openCover=()=>{if(coverOpened||arrival?.active)return;coverStart=performance.now();coverOpened=true;};
const campusInteraction=installCampus({scene,model,coverMedal,camera,controls,renderer,setCoverAngle,liftMedal,openCover,isCoverOpen:()=>coverOpened&&coverStart<0,isIntroActive:()=>arrival?.active||coverStart>=0});
arrival=installArrival({scene,model,setCoverAngle,liftMedal,camera,controls,getOpenAmount:()=>Math.min(1,Math.abs(doorL.rotation.y)/.7),onCamera:()=>campusInteraction.startCamera()});
glow.visible=false;
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));composer.addPass(new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.65,.65,1.15));composer.addPass(new ShaderPass(GammaCorrectionShader));composer.addPass(new SMAAPass(innerWidth*renderer.getPixelRatio(),innerHeight*renderer.getPixelRatio()));
// Warm the existing notice materials while its iframe is still covered.
// No timeline or visible effect is changed by this preparation.
const embeddedJourney=new URLSearchParams(location.search).has('journey');
if(embeddedJourney){
 model.visible=true;
 await renderer.compileAsync(scene,camera);
 composer.render();
 model.visible=false;
 composer.render();
 parent.postMessage({type:'admission-ready'},location.origin);
}
window.addEventListener('resize',()=>composer.setSize(innerWidth,innerHeight));
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='o')openCover()});
window.admission={scene,model,medal,renderer,camera};window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});let frameLast=0,frameSamples=[],cpuSamples=[];renderer.setAnimationLoop(()=>{if(arrival.waiting)return;const frameNow=performance.now();if(frameLast)frameSamples.push(frameNow-frameLast);frameLast=frameNow;if(frameSamples.length===180){const sorted=[...frameSamples].sort((a,b)=>a-b);console.info("FRAME_AUDIT",JSON.stringify({stage:campusInteraction.stage,cpuP95:[...cpuSamples].sort((a,b)=>a-b)[171],median:sorted[90],p95:sorted[171],max:sorted[179],calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}));frameSamples=[];cpuSamples=[];}if(coverStart>=0){const elapsed=(performance.now()-coverStart)/1000;liftMedal(ease(elapsed/.65));setCoverAngle(155*ease((elapsed-.55)/1.65));if(elapsed>=2.2)coverStart=-1;}if(begun>=0){const t=(performance.now()-begun)/1000,q=Math.min(t/2.5,1),e=1-(1-q)**3;for(let i=0;i<positions.length;i++)positions[i]=T.MathUtils.lerp(starts[i],targets[i],e);geo.attributes.position.needsUpdate=true;dots.material.opacity=t<2.5?.8:Math.max(0,.8-(t-2.5));model.visible=t>2.5;model.scale.set(1,.80,1);if(t>3.5)begun=-1}arrival.update(performance.now());campusInteraction.update(performance.now());updateSpines();if(!campusInteraction.cinematic&&!arrival.active)controls.update();composer.render();cpuSamples.push(performance.now()-frameNow)});









