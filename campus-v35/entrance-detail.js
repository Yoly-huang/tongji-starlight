import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export function finishEntrance(group,rust,stone){
 const add=(name,x,y,z,w,h,d,m,r=.003)=>{const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),m);o.name=name;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;group.add(o);return o;};
 add('Portal continuous front fascia',-13,4.2,10.721,15.6,.35,.045,rust,.006);
 for(const x of [-20.6,-5.4])add('Portal folded outer return',x,2.45,10.72,.35,3.5,.045,rust,.006);
 for(const x of [-18,-8])add('Rear panel closure',x,2.5,8.40,4.8,3.2,.12,rust,.004);
 const groove=new T.MeshStandardMaterial({color:'#686860',roughness:.9});
 for(const x of [-19.6,-18.4,-17.2,-8.8,-7.6,-6.4])add('Vertical panel joint',x,2.5,8.462,.006,3.15,.003,groove,.0004);
 for(let i=0;i<5;i++){
  const h=(i+1)*.18,z=10.8-i*.42;
  for(let j=0;j<13;j++){const w=15.8/13;add(`Stone tread ${i+1} slab ${j+1}`,-20.9+(j+.5)*w,h-.01,z,w-.003,.024,.439,stone);}
  for(const off of [.13,.16])add('Antislip groove',-13,h+.0022,z+off,15.65,.001,.003,groove,.0004);
 }
 for(const [body,y,w,h] of [['运筹楼',3.25,2.5,.6],['YUNCHOU BUILDING',2.8,2.3,.22]]){
  const c=document.createElement('canvas');c.width=1536;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#92948d';ctx.font='100px "Microsoft YaHei"';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(body,768,128);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:true,roughness:.38,metalness:1,depthWrite:false}));o.name='Building identity '+body;o.position.set(-18,y,8.47);group.add(o);
 }
}


