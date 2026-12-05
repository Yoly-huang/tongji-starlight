import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Entrance right-hand wall. Display graphics are taken from the user's photograph;
// fins, acrylic mounts, easels, pots and leaves are separate dimensional objects.
export function addExhibitionWall(root,walls){
 const g=new T.Group();g.name='Entrance_reference_exhibition';g.position.set(-8.43,.9,4.6);g.rotation.y=-Math.PI/2;root.add(g);
 const mat=(color,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const dark=mat('#343b3b'),edge=mat('#969c95',.48,.35),oak=mat('#ad773e',.5),pot=mat('#eeeae0',.3),soil=mat('#35362a');
 function box(x,y,z,w,h,d,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
 box(0,1.9,0,5.85,3.8,.08,dark);
 for(let i=0;i<98;i++)box(-2.9+i*.0595,1.9,.065,.016,3.78,.085,edge);
 box(0,.06,.06,5.85,.12,.08,dark);
 const strip=new T.MeshStandardMaterial({color:'#fff4d7',emissive:'#fff0ce',emissiveIntensity:2});box(0,3.76,.12,5.8,.025,.06,strip);
 const light=new T.RectAreaLight('#fff2da',4,5.6,.2);light.position.set(0,3.65,.32);light.lookAt(0,1.8,.08);g.add(light);
 const source=new T.TextureLoader().load('./campus-v35/assets/entrance-exhibition-reference.jpg');source.colorSpace=T.SRGBColorSpace;source.anisotropy=16;
 function photo(x,y,z,w,h,rect){const t=source.clone();t.repeat.set(rect[2],rect[3]);t.offset.set(rect[0],1-rect[1]-rect[3]);t.needsUpdate=true;const m=new T.MeshStandardMaterial({map:t,roughness:.72,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.09});const p=new T.Mesh(new T.PlaneGeometry(w,h),m);p.position.set(x,y,z);g.add(p);return p;}
 // Flat artwork only: no photographic floor, ceiling or easel is pasted onto the wall.
 const panels=[[-.85,1.25,.277,.14,.233,.265],[.47,1.25,.277,.39,.222,.265],[1.88,1.4,.277,.63,.25,.265]];
 for(const [x,w,top,u,uw,vh] of panels){box(x,2.13,.15,w,1.2,.025,edge);photo(x,2.13,.166,w,1.2,[u,top,uw,vh]);}
 // The photograph cuts off the left display. Recompose complete visible cards
 // inside a full bordered panel, rather than repeating the photograph's cut edge.
 box(-2.08,2.13,.15,1.05,1.2,.025,mat('#4b8179'));
 photo(-2.34,2.13,.166,.43,1.1,[.061,.305,.054,.22]);
 photo(-1.83,2.13,.166,.43,1.1,[.792,.35,.085,.19]);
 function rod(a,b,r,m){const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);const o=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),10),m);o.position.copy(v.addScaledVector(d,.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.castShadow=true;g.add(o);}
 const posterRects=[[.119,.53,.144,.13],[.442,.53,.136,.13],[.7,.535,.131,.13]];
 [-1.95,0,1.95].forEach((x,i)=>{
  rod([x-.37,.03,.85],[x-.23,1.95,.54],.035,oak);rod([x+.37,.03,.85],[x+.23,1.95,.54],.035,oak);rod([x,.03,.27],[x,1.92,.55],.032,oak);
  box(x,.27,.8,.66,.055,.05,oak);box(x,1.27,.65,.82,.065,.1,oak);box(x,1.76,.57,.055,.85,.045,oak);
  box(x,1.57,.64,.84,.59,.025,oak);photo(x,1.57,.655,.83,.58,posterRects[i]);
  walls.push({x1:-9.55,x2:-8.7,z1:4.6+x-.48,z2:4.6+x+.48,y1:.9,y2:2.9});
 });
 const leafm=[mat('#18351a'),mat('#254824'),mat('#34572b')];
 for(const [i,x] of [-2.73,-.97,.97,2.73].entries()){
  const p=new T.Mesh(new T.CylinderGeometry(.18,.135,.3,32),pot);p.position.set(x,.16,.68);p.castShadow=p.receiveShadow=true;g.add(p);
  const s=new T.Mesh(new T.CircleGeometry(.165,24),soil);s.rotation.x=-Math.PI/2;s.position.set(x,.315,.68);g.add(s);
  for(let j=0;j<30;j++){const a=j*2.399+i,l=.25+(j%7)*.026;const start=[x,.32,.68],end=[x+Math.cos(a)*l,.48+(j%5)*.07,.68+Math.sin(a)*l];rod(start,end,.006,leafm[j%3]);
   const vertices=[],indices=[];for(let k=0;k<=10;k++){const t=k/10,w=.075*Math.pow(Math.sin(Math.PI*t),.85);for(const side of [-1,0,1])vertices.push(side*w,.025*Math.sin(Math.PI*t)*(1-Math.abs(side))-.035*t*t,(t-.5)*.42);if(k<10)for(let q=0;q<2;q++){const n=k*3+q;indices.push(n,n+3,n+1,n+1,n+3,n+4);}}const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geom.setIndex(indices);geom.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(vertices.length/3*2),2));geom.computeVertexNormals();leafm[j%3].side=T.DoubleSide;const leaf=new T.Mesh(geom,leafm[j%3]);leaf.position.set(...end);leaf.rotation.set(.25+(j%3)*.14,a,.15);leaf.castShadow=leaf.receiveShadow=true;g.add(leaf);
  }
 }
 // Batch within the wall's local coordinates to keep the walkthrough responsive.
 g.updateMatrixWorld(true);const batches=new Map();
 for(const o of [...g.children]){if(!o.isMesh)continue;o.updateMatrix();const geo=o.geometry.clone().applyMatrix4(o.matrix);if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(geo.index?geo.toNonIndexed():geo);g.remove(o);}
 for(const [m,geometries] of batches){const mesh=new T.Mesh(mergeGeometries(geometries),m);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);}
 return g;
}
