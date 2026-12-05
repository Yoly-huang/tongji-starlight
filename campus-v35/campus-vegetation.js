import * as T from 'three';
import {weatheredMap} from './weathered-materials.js';
import {Tree} from '../ez-tree.es.js';
export function refineCampusVegetation(scene){
 let seed=431;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 scene.traverse(o=>{if(o.name.startsWith('Groundcover curved'))o.visible=false;});
 const verts=[],uvs=[],ids=[];
 // Each tuft has arching, tapered leaves. Tips bend down instead of forming upright spikes.
 for(let l=0;l<36;l++){
  const a=rnd()*Math.PI*2,len=.25+rnd()*.25,height=.16+rnd()*.17,width=.007+rnd()*.006,k=verts.length/3;
  for(let s=0;s<=7;s++){const t=s/7,r=len*t,y=height*Math.sin(t*Math.PI*.84),w=width*(1-t)*.5;
   for(const sign of [-1,1]){verts.push(Math.cos(a)*r+Math.sin(a)*w*sign,y,Math.sin(a)*r-Math.cos(a)*w*sign);uvs.push((sign+1)/2,t);}
   if(s<7){const q=k+s*2;ids.push(q,q+1,q+2,q+1,q+3,q+2);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(ids);g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({color:'#ffffff',roughness:.86,side:T.DoubleSide});
 const n=4200,grass=new T.InstancedMesh(g,m,n),d=new T.Object3D(),c=new T.Color();grass.name='V24 broad garden groundcover';
 for(let i=0;i<n;i++){let x=-28.7+rnd()*57.4,z=22.8+rnd()*6.4;if(Math.hypot(x+17,(z-23)*1.5)<.48)x+=.7;d.position.set(x,.23,z);d.rotation.y=rnd()*6.28;const s=.58+rnd()*.5;d.scale.set(s,.52+rnd()*.38,s);d.updateMatrix();grass.setMatrixAt(i,d.matrix);c.setHSL(.22+rnd()*.055,.55+rnd()*.12,.12+rnd()*.07);grass.setColorAt(i,c);}
 const lawn=new T.Mesh(new T.BoxGeometry(58,.2,6.8),new T.MeshStandardMaterial({color:'#ffffff',map:weatheredMap('#25331b','#596846',16),roughness:1}));lawn.position.set(0,.12,26);lawn.receiveShadow=true;scene.add(lawn);
 const wallMat=new T.MeshStandardMaterial({color:'#ffffff',map:weatheredMap('#92938b','#b1b0a4',4),roughness:.91});
 const boundary=new T.Mesh(new T.BoxGeometry(60,1.85,.24),wallMat);boundary.name='Garden boundary wall';boundary.position.set(0,1.05,29.5);boundary.castShadow=boundary.receiveShadow=true;scene.add(boundary);
 const cap=new T.Mesh(new T.BoxGeometry(60,.1,.34),new T.MeshStandardMaterial({color:'#777c78',roughness:.8}));cap.position.set(0,2.025,29.5);cap.castShadow=cap.receiveShadow=true;scene.add(cap);
 // Keep every tuft, but cull small spatial patches instead of submitting the entire
 // 58m grass strip whenever a tiny part of its bounding box enters the camera.
 const patches=new Map(),matrix=new T.Matrix4(),colour=new T.Color();
 for(let i=0;i<n;i++){grass.getMatrixAt(i,matrix);const x=matrix.elements[12],z=matrix.elements[14],key=Math.floor((x+29)/7)+'_'+Math.floor((z-22)/3.5);if(!patches.has(key))patches.set(key,[]);patches.get(key).push(i);}
 for(const [key,ids] of patches){const patch=new T.InstancedMesh(g,m,ids.length);patch.name='Garden groundcover patch '+key;ids.forEach((id,k)=>{grass.getMatrixAt(id,matrix);patch.setMatrixAt(k,matrix);grass.getColorAt(id,colour);patch.setColorAt(k,colour);});patch.computeBoundingBox();patch.computeBoundingSphere();patch.receiveShadow=patch.castShadow=true;scene.add(patch);}
 const cv=document.createElement('canvas');cv.width=cv.height=512;const ctx=cv.getContext('2d');ctx.fillStyle='#a5a38e';ctx.fillRect(0,0,512,512);
 for(let i=0;i<220;i++){ctx.fillStyle=['#d4d0b7','#777c66','#b8b49b','#8d9077'][i%4];const x=rnd()*512,y=rnd()*512;ctx.beginPath();for(let j=0;j<9;j++){const a=j*Math.PI*2/9,r=8+rnd()*25;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*1.4);}ctx.closePath();ctx.fill();}
 const bark=new T.CanvasTexture(cv);bark.colorSpace=T.SRGBColorSpace;bark.wrapS=bark.wrapT=T.RepeatWrapping;bark.repeat.set(2,3);
 const treeData=[];
 for(const [i,x] of [-24,-11,12,25].entries()){
  const tree=new Tree();tree.loadPreset('Oak Medium');tree.options.seed=71+i*17;tree.options.leaves.size*=.72;tree.options.leaves.count=Math.round(tree.options.leaves.count*1.45);tree.generate();const size=new T.Box3().setFromObject(tree).getSize(new T.Vector3());tree.scale.setScalar(6.7/size.y);tree.position.set(x,.25,21.7);tree.name='V21 campus branching tree '+i;
  tree.branchesMesh.material=new T.MeshStandardMaterial({map:bark,roughness:.94});const old=tree.leavesMesh.material;tree.leavesMesh.material=new T.MeshStandardMaterial({map:old.map,color:'#f5ffe5',roughness:.82,side:T.DoubleSide,alphaTest:old.alphaTest,emissive:'#76944b',emissiveMap:old.map,emissiveIntensity:.14});tree.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});scene.add(tree);treeData.push({x,z:21.7});
  const pit=new T.Mesh(new T.BoxGeometry(.95,.035,.95),new T.MeshStandardMaterial({color:'#555044',roughness:1}));pit.position.set(x,.28,21.7);scene.add(pit);
 }
 return {tufts:n,trees:treeData};
}



