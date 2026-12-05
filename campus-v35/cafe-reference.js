import {dressCafe} from './lived-in-details.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {cafeDesign as D} from './cafe-design.js';
// Furniture relationships from the user's three site photos. Dimensions remain estimated.
export function buildReferenceCafe(root,y,walls){
 const mat=(color,r=.7)=>new T.MeshStandardMaterial({color,roughness:r});
 const {black,oak,walnut,white,green,fabric,silver}=Object.fromEntries(Object.entries(D.materials).map(([k,v])=>[k,mat(v.hex,v.roughness)]));
 function box(x,h,z,w,hh,d,m,parent=root){const o=new T.Mesh(new RoundedBoxGeometry(w,hh,d,2,Math.min(.025,hh*.15,d*.15)),m);o.position.set(x,y+h,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}
 function cylinder(x,h,z,r,hh,m){const o=new T.Mesh(new T.CylinderGeometry(r,r,hh,40),m);o.position.set(x,y+h,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;}
 function sphere(x,h,z,r,m){const o=new T.Mesh(new T.SphereGeometry(r,28,18),m);o.position.set(x,y+h,z);o.castShadow=true;root.add(o);return o;}
 function solid(x,z,w,d,h){walls.push({x1:x-w/2-.15,x2:x+w/2+.15,z1:z-d/2-.15,z2:z+d/2+.15,y1:y,y2:y+h});}
 function chair(x,z,angle=0,dark=false){const g=new T.Group();root.add(g);const m=dark?black:oak;
  box(0,.46,0,.46,.055,.43,m,g);box(0,.81,.20,.47,.16,.045,m,g);
  for(const a of [-.19,.19])for(const b of [-.16,.16])box(a,.24,b,.032,.46,.032,m,g);
  for(const a of [-.2,.2]){box(a,.66,.19,.027,.38,.027,m,g);box(a,.17,0,.028,.025,.36,m,g);}
  g.position.set(x,0,z);g.rotation.y=angle;
 }
 function table(x,z,w,d,round=false){if(round)cylinder(x,.75,z,w/2,.035,black);else box(x,.75,z,w,.035,d,black);cylinder(x,.38,z,.035,.7,black);cylinder(x,.045,z,.31,.035,black);solid(x,z,w,d,.76);}
 function sofa(x,z,angle=0){const g=new T.Group();root.add(g);
  function cushion(x,h,z,w,hh,d){const o=new T.Mesh(new RoundedBoxGeometry(w,hh,d,5,Math.min(.075,hh*.3)),fabric);o.position.set(x,y+h,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
  cushion(0,.28,0,.79,.2,.73);cushion(0,.4,-.06,.6,.12,.58);const back=cushion(0,.65,.26,.66,.38,.19);back.rotation.x=-.1;
  for(const a of [-.34,.34]){cushion(a,.49,-.02,.15,.35,.74);for(const z of [-.25,.25]){const leg=box(a,.1,z,.045,.2,.045,oak,g);leg.rotation.z=-a*.12;}}
  g.position.set(x,0,z);g.rotation.y=angle;solid(x,z,.9,.9,.9);
 }
 function plant(x,z,h=.35,base=.5){
  const pot=new T.Mesh(new T.CylinderGeometry(.13,.095,.19,32),white);pot.position.set(x,y+base+.095,z);pot.castShadow=true;root.add(pot);
  cylinder(x,base+.19,z,.115,.015,mat('#403d2a'));
  const leafMat=mat('#38663c',.85);leafMat.side=T.DoubleSide;
  for(let i=0;i<21;i++){
   const a=i*2.4,rad=.12+(i%3)*.035,top=base+.2+h*(.4+(i%5)*.12),cx=x+Math.cos(a)*rad,cz=z+Math.sin(a)*rad;
   const stem=new T.Mesh(new T.CylinderGeometry(.002,.003,h*.75,6),leafMat);stem.position.set((x+cx)/2,y+(base+.2+top)/2,(z+cz)/2);root.add(stem);
   const geo=new T.SphereGeometry(1,14,8),leaf=new T.Mesh(geo,leafMat);leaf.scale.set(.035,.003,.11);leaf.position.set(cx,y+top,cz);leaf.rotation.set(.3+Math.sin(a)*.4,a,.2);leaf.castShadow=true;root.add(leaf);
  }
 }
 // Green feature wall is perpendicular to the tall window wall.
 box(-8.19,1.9,-4.6,.035,3.7,5.9,green);
 // White stone counter in front of the full-height wooden bookcase, at the opposite end.
 const C=D.counter;box(C.x,C.height/2,C.z,C.width,C.height,C.length,white);box(C.x,C.height+.0225,C.z,C.width+.04,.045,C.length+.08,white);solid(C.x,C.z,C.width+.04,C.length+.08,C.height+.045);
 box(.055,1.7,-4.7,.12,3.35,5.65,walnut);
 for(const h of [.15,.78,1.39,2,2.61,3.22])box(-.14,h,-4.7,.48,.055,5.65,walnut);
 for(const z of [-7.5,-6.55,-5.6,-4.65,-3.7,-2.75,-1.87])box(-.14,1.7,z,.48,3.1,.045,walnut);
 for(let k=0;k<20;k++)box(-.19,3.37+k*.012,-4.7,.5,.006,5.65,walnut);
 const covers=['#b9b3a1','#6a7e86','#af5c41','#ddd6ba','#3c4c54'];
 for(let j=0;j<4;j++)for(let k=0;k<20;k++){if((j*3+k)%5===0)continue;let o=box(-.24,.82+j*.61+.14,-7.2+k*.26,.23,.26+(k%3)*.035,.035,mat(covers[(j+k)%5]));o.rotation.x=(k%4===0?.14:0);}
 box(-.48,1.07,-1.94,.68,2.1,.62,mat('#b6b7b0',.35));box(-.835,1.07,-1.94,.025,.025,.61,black);box(-.86,1.4,-2.15,.03,.45,.035,silver);
 // Green sofas: one pair at the windows and another along the entry-side wall.
 D.sofas.forEach(v=>sofa(...v));cylinder(-4.8,.48,-6.5,.48,.035,white);cylinder(-4.8,.25,-6.5,.035,.48,white);plant(-4.8,-6.5,.3);
 cylinder(-6.55,.48,-2.7,.48,.035,white);cylinder(-6.55,.25,-2.7,.035,.48,white);plant(-6.55,-2.7,.3);
 // Mixed black and pale timber seating, not repetitive green dining chairs.
 table(-6.6,-4.8,1.45,.8);for(const x of [-7.05,-6.2]){chair(x,-4.12,Math.PI,true);chair(x,-5.48,0,true);}
 table(-4.4,-4.5,1.0,1,true);chair(-4.4,-3.62,Math.PI);chair(-4.4,-5.38);chair(-5.28,-4.5,-Math.PI/2);chair(-3.52,-4.5,Math.PI/2);
 for(const t of D.tables.slice(2)){table(t.x,t.z,t.w,t.d);chair(t.x,t.z+.62,Math.PI);chair(t.x,t.z-.62);}
 // Wall-height standing ledge and television.
 box(-7.93,1.08,-5.0,.5,.05,2.9,walnut);for(const z of [-6.1,-4])cylinder(-7.93,.54,z,.025,1.05,black);
 box(-7.75,1.63,-6.3,.065,.76,1.25,black);box(-7.7,1.63,-6.3,.015,.7,1.17,mat('#121b1c',.2));cylinder(-7.75,.55,-6.3,.03,1.0,black);
 // Circular ceiling features, globe pendants, supply diffusers and counter track lights.
 const lamp=new T.MeshStandardMaterial({color:'#fff6df',emissive:'#fff1cb',emissiveIntensity:2});
 for(const x of [-6.9,-4.5,-2.2])for(const z of [-3,-5.9]){cylinder(x,3.755,z,.69,.02,white);cylinder(x,3.45,z,.005,.58,black);sphere(x,3.11,z,.15,lamp);}
 for(const x of [-6,-3.5]){cylinder(x,3.72,-4.5,.18,.025,silver);for(const r of [.06,.11,.15]){const o=new T.Mesh(new T.TorusGeometry(r,.009,8,32),white);o.rotation.x=Math.PI/2;o.position.set(x,y+3.7,-4.5);root.add(o);}}
 box(-.9,3.68,-4.6,.04,.035,4.9,silver);for(let z=-6.7;z<-2;z+=.7)cylinder(-.9,3.5,z,.055,.2,white);
 // Re-use individual photographed display areas through UVs, never a room-sized image billboard.
 const tex=typeof window!=='undefined'?new T.TextureLoader().load('./campus-v35/assets/cafe-reference/cafe-greenwall.jpg'):null;
 if(tex)tex.colorSpace=T.SRGBColorSpace;
 for(let i=0;i<24;i++){const geo=new T.PlaneGeometry(.20+(i%3)*.025,.14);const uv=geo.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,.25+(i%6)*.025+uv.getX(k)*.022,.56+Math.floor(i/6)*.035+uv.getY(k)*.028);const o=new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,color:tex?'#ffffff':'#c7c1ae',roughness:.9}));o.position.set(-8.165,y+1.5+Math.floor(i/6)*.23+Math.sin(i*2.4)*.09,-5.9+(i%6)*.36+Math.cos(i)*.05);o.rotation.y=Math.PI/2;o.rotateZ(Math.sin(i*1.7)*.13);root.add(o);}
 plant(D.counter.x,-6.65,.35,D.counter.height+.045);
 // Small photographed posters are separate surfaces, mapped from their actual reference regions.
 const frontTex=typeof window!=='undefined'?new T.TextureLoader().load('./campus-v35/assets/cafe-reference/cafe-room.jpg'):null;
 if(frontTex)frontTex.colorSpace=T.SRGBColorSpace;
 function poster(x,h,z,w,hh,rotation,crop,texture){
  const geo=new T.PlaneGeometry(w,hh),uv=geo.attributes.uv;
  for(let k=0;k<uv.count;k++)uv.setXY(k,crop[0]+uv.getX(k)*crop[2],1-crop[1]-crop[3]+uv.getY(k)*crop[3]);
  const o=new T.Mesh(geo,new T.MeshStandardMaterial({map:texture,color:texture?'#ffffff':'#cabda0',roughness:.95}));o.position.set(x,y+h,z);o.rotation.y=rotation;root.add(o);
 }
 poster(-8.155,2.1,-6.65,.48,.74,Math.PI/2,[.005,.344,.084,.14],frontTex);
 poster(-3.45,2.1,-7.62,.58,.8,0,[.721,.371,.07,.12],frontTex);
 poster(-2.73,2.1,-7.62,.48,.67,0,[.792,.36,.06,.115],frontTex);
 for(let j=0;j<18;j++)poster(-6.6+(j%4)*.37,1.45+Math.floor(j/4)*.25+Math.sin(j)*.05,-7.61,.29,.19,0,[.42+(j%4)*.033,.37+(j%3)*.035,.03,.028],frontTex);
 dressCafe(root,y,{oak,walnut,fabric});
}
