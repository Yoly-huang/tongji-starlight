import {gardenBeds} from './garden-v34.js';
import * as T from 'three';
// Instanced curved petals and stems: no billboard flower stickers.
export function addFlowers(scene,y){
 let seed=73;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const petals=new T.SphereGeometry(1,10,6),stem=new T.CylinderGeometry(.002,.003,1,5),center=new T.SphereGeometry(1,10,6);
 const n=200,pm=new T.MeshStandardMaterial({color:'white',roughness:.68,side:T.DoubleSide}),sm=new T.MeshStandardMaterial({color:'#4c7336',roughness:.85}),cm=new T.MeshStandardMaterial({color:'#b79236',roughness:.85});
 const p=new T.InstancedMesh(petals,pm,n*7),s=new T.InstancedMesh(stem,sm,n),c=new T.InstancedMesh(center,cm,n);const leaves=new T.InstancedMesh(new T.SphereGeometry(1,12,6),sm,n*2);let o=new T.Object3D(),col=new T.Color();
 const beds=gardenBeds;
 for(let i=0;i<n;i++){const b=beds[i%beds.length],x=b[0]+(rnd()-.5)*2.4,z=b[1]+(i%2?-.82:.82)+(rnd()-.5)*.20,h=.48+rnd()*.42;
  o.position.set(x,y+.25+h/2,z);o.rotation.set(0,0,(rnd()-.5)*.15);o.scale.set(1,h,1);o.updateMatrix();s.setMatrixAt(i,o.matrix);
  for(let k=0;k<2;k++){o.position.set(x+(k?-.035:.035),y+.25+h*(.35+k*.2),z);o.rotation.set(.4,k?1:-1,.45);o.scale.set(.022,.065,.005);o.updateMatrix();leaves.setMatrixAt(i*2+k,o.matrix);}
  o.position.set(x,y+.25+h,z);o.rotation.set(0,0,0);o.scale.set(.015,.011,.015);o.updateMatrix();c.setMatrixAt(i,o.matrix);
  const color=['#e4debf','#d9dbc0','#c7cf9a','#d6c778'][i%4];
  for(let j=0;j<7;j++){const a=j*Math.PI*2/7;o.position.set(x+Math.cos(a)*.022,y+.25+h+.008,z+Math.sin(a)*.022);o.rotation.set(.12,a,0);o.scale.set(.03,.006,.012);o.updateMatrix();p.setMatrixAt(i*7+j,o.matrix);col.set(color);col.multiplyScalar(.85+rnd()*.3);p.setColorAt(i*7+j,col);}
 }
 for(let m of [p,s,c,leaves]){m.castShadow=true;m.receiveShadow=true;scene.add(m);}p.name='Instanced_real_geometry_flowers';return{count:n,petals:n*7};
}
