import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const learningRooms=[
 {a:-8.3,b:1.8,side:1,y:.9,style:'long',name:'Classroom_1'},
 {a:1.8,b:10.5,side:1,y:.9,style:'round',name:'Classroom_2'},
 {a:-8.3,b:.2,side:-1,y:4.85,style:'round',name:'Classroom_2F_N'},
 {a:-8.3,b:1.8,side:1,y:4.85,style:'long',name:'Classroom_2F_S'},
 {a:.8,b:9.8,side:-1,y:4.85,style:'long',name:'Study_2F_A'},
 {a:9.8,b:18.8,side:-1,y:4.85,style:'round',name:'Study_2F_B'},
 {a:1.8,b:10.5,side:1,y:4.85,style:'round',name:'Study_2F_C'}
];
// Remove old rows only inside low furniture volumes; retain floor, partitions and display boards.
export function removeOldLearningFurniture(root){
 root.updateMatrixWorld(true);const v=new T.Vector3();
 root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,attr=g.attributes.position;if(!attr)return;const idx=g.index,n=idx?idx.count:attr.count,keep=[];
 for(let i=0;i<n;i+=3){const ids=[0,1,2].map(k=>idx?idx.getX(i+k):i+k);let x=0,y=0,z=0;for(const id of ids){v.fromBufferAttribute(attr,id).applyMatrix4(o.matrixWorld);x+=v.x/3;y+=v.y/3;z+=v.z/3;}
 const oldBoard=learningRooms.some(r=>Math.abs(x-(r.a+r.b)/2)<1.51&&Math.abs(z-r.side*7.45)<.045&&y>r.y+1.46&&y<r.y+2.74);
 const remove=oldBoard||learningRooms.some(r=>x>r.a+.28&&x<r.b-.28&&r.side*z>1.9&&r.side*z<7.28&&y>r.y+.065&&y<r.y+1.35);if(!remove)keep.push(...ids);
 }if(keep.length<n){const next=g.clone();next.setIndex(keep);next.computeBoundingSphere();o.geometry=next;}
 });
}
export function addLearningRooms(root,walls){
 const group=new T.Group();group.name='Flexible_learning_rooms_V32';root.add(group);
 const oak=new T.MeshStandardMaterial({color:'#c8ae83',roughness:.58}),metal=new T.MeshStandardMaterial({color:'#d9ded7',roughness:.45,metalness:.38}),rubber=new T.MeshStandardMaterial({color:'#343d3c',roughness:.86});
 const colors=['#557d74','#a66e50','#c0ae81'].map(color=>new T.MeshStandardMaterial({color,roughness:.88}));
 const box=(parent,x,y,z,w,h,d,mat,r=.025)=>{const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)),mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;};
 function cylinder(parent,x,y,z,r,h,mat){const o=new T.Mesh(new T.CylinderGeometry(r,r,h,32),mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;}
 function chair(parent,x,z,angle,color){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=angle;parent.add(g);box(g,0,.47,0,.48,.08,.47,color,.04);const back=box(g,0,.76,.2,.48,.48,.065,color,.03);back.rotation.x=-.10;
 for(const xx of [-.19,.19])for(const zz of [-.17,.18]){box(g,xx,.25,zz,.025,.4,.025,metal,.005);const wheel=cylinder(g,xx,.065,zz,.055,.045,rubber);wheel.rotation.z=Math.PI/2;}return g;}
 for(const r of learningRooms){const rg=new T.Group();rg.name=r.name+'_'+r.style;rg.position.y=r.y;group.add(rg);const xs=[r.a+2.25,r.b-2.25],zs=[r.side*3.45,r.side*6.15];
 box(rg,r.a+.16,2.05,r.side*4.8,.08,1.25,2.2,rubber,.025);
 for(let i=0;i<4;i++){const x=xs[i%2],z=zs[Math.floor(i/2)],col=colors[i%3];
 if(r.style==='long'){box(rg,x,.77,z,2.8,.065,1.05,oak,.03);for(const xx of [-1.12,1.12]){box(rg,x+xx,.38,z,.07,.72,.66,metal,.02);box(rg,x+xx,.055,z,.6,.06,.85,metal,.02);}for(const dx of [-.85,0,.85]){chair(rg,x+dx,z-.85,0,col);chair(rg,x+dx,z+.85,Math.PI,col);}
 walls.push({x1:x-1.55,x2:x+1.55,z1:z-.68,z2:z+.68,y1:r.y,y2:r.y+.83});
 }else{cylinder(rg,x,.77,z,.76,.065,oak);cylinder(rg,x,.38,z,.075,.72,metal);cylinder(rg,x,.045,z,.4,.045,metal);for(let k=0;k<4;k++){const angle=k*Math.PI/2;chair(rg,x+Math.sin(angle)*1.08,z+Math.cos(angle)*1.08,angle+Math.PI,col);}walls.push({x1:x-.88,x2:x+.88,z1:z-.88,z2:z+.88,y1:r.y,y2:r.y+.83});}
 // A few notebooks, kept low and uncluttered.
 box(rg,x+.18,.815,z,.22,.012,.28,colors[(i+1)%3],.006);
 }
 }
 // Batch static furniture by room/material to keep interactive draw calls bounded.
 for(const rg of group.children){rg.updateMatrixWorld(true);const inv=rg.matrixWorld.clone().invert(),batches=new Map();rg.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));if(g.index)g=g.toNonIndexed();if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(g);});rg.clear();for(const [mat,gs] of batches){const mesh=new T.Mesh(mergeGeometries(gs,false),mat);mesh.name=rg.name+'_furniture';mesh.castShadow=mesh.receiveShadow=true;rg.add(mesh);for(const g of gs)g.dispose();}}
 return group;
}


