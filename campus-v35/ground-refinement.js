import * as T from 'three';
// One world-scale aggregate texture for every road segment, avoiding stretched patches.
export function refineGround(scene){
 const n=1024,c=document.createElement('canvas');c.width=c.height=n;const ctx=c.getContext('2d'),im=ctx.createImageData(n,n);let seed=9021;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4,r=rnd(),v=75+(r-.5)*24+(r>.96?14:0);im.data[i]=v;im.data[i+1]=v+1;im.data[i+2]=v+2;im.data[i+3]=255;}
 ctx.putImageData(im,0,0);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=16;
 const bump=tx.clone();bump.colorSpace=T.NoColorSpace;
 const m=new T.MeshStandardMaterial({name:'V28 fine mineral asphalt',map:tx,bumpMap:bump,bumpScale:.003,roughness:.94});
 scene.updateMatrixWorld(true);let count=0;
 scene.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const old=o.material;
 if(old.name==='Campus asphalt'||old.name==='Junction asphalt'){
  const g=o.geometry.clone(),pos=g.attributes.position,uv=new Float32Array(pos.count*2),v=new T.Vector3();
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);uv[i*2]=v.x/2;uv[i*2+1]=v.z/2;}
  g.setAttribute('uv',new T.BufferAttribute(uv,2));o.geometry=g;o.material=m;o.receiveShadow=true;count++;
 }
 });return {roadMeshes:count};
}
