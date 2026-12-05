import * as T from 'three';
// Remove only triangles fully inside original plaque volumes, retaining surrounding walls.
export function removeOldSigns(root,specs){
 root.updateMatrixWorld(true);
 const boxes=specs.map(s=>{const wc=s.title.includes('卫生间'),floor=Math.round((s.y-.9-2.65)/3.95),cy=.9+floor*3.95+(wc?2.8:2.79);return {x:s.x,y:cy,z:wc?1.5:(s.z>0?1.485:-1.485),w:wc?.42:.65,h:wc?.42:.22};});
 root.traverse(o=>{if(!o.isMesh)return;const src=o.geometry.index?o.geometry.toNonIndexed():o.geometry,pa=src.attributes.position,keep=[];let changed=false;const v=new T.Vector3();
 for(let i=0;i<pa.count;i+=3){const verts=[0,1,2].map(j=>v.fromBufferAttribute(pa,i+j).applyMatrix4(o.matrixWorld).clone());const drop=boxes.some(b=>verts.every(v=>Math.abs(v.x-b.x)<=b.w/2&&Math.abs(v.y-b.y)<=b.h/2&&Math.abs(v.z-b.z)<.035));if(drop)changed=true;else keep.push(i,i+1,i+2);}
 if(changed){const g=new T.BufferGeometry();for(const[n,a]of Object.entries(src.attributes)){const out=new Float32Array(keep.length*a.itemSize);keep.forEach((i,j)=>{for(let k=0;k<a.itemSize;k++)out[j*a.itemSize+k]=a.array[i*a.itemSize+k];});g.setAttribute(n,new T.Float32BufferAttribute(out,a.itemSize));}g.computeBoundingSphere();o.geometry=g;}
 });
}
