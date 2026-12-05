// Clip triangles against a box while interpolating all vertex attributes (including baked UVs).
import * as T from 'three';
export function cutAperture(root,min,max){
 root.updateMatrixWorld(true);
 const planes=[[0,min[0],1],[0,max[0],-1],[1,min[1],1],[1,max[1],-1],[2,min[2],1],[2,max[2],-1]];
 root.traverse(o=>{if(!o.isMesh)return;const src=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
 const names=Object.keys(src.attributes),attrs=src.attributes;const out=Object.fromEntries(names.map(n=>[n,[]]));let changed=false;
 const vertex=i=>Object.fromEntries(names.map(n=>[n,Array.from({length:attrs[n].itemSize},(_,k)=>attrs[n].array[i*attrs[n].itemSize+k])]));
 const world=v=>new T.Vector3(...v.position).applyMatrix4(o.matrixWorld).toArray();
 const split=(poly,axis,bound,sign)=>{const inside=[],outside=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=(world(a)[axis]-bound)*sign,db=(world(b)[axis]-bound)*sign;(da>=0?inside:outside).push(a);if((da>=0)!==(db>=0)){const t=da/(da-db),v=Object.fromEntries(names.map(n=>[n,a[n].map((x,k)=>x+(b[n][k]-x)*t)]));inside.push(v);outside.push(v);}}return[inside,outside];};
 const emit=poly=>{for(let j=1;j+1<poly.length;j++)for(const v of [poly[0],poly[j],poly[j+1]])for(const n of names)out[n].push(...v[n]);};
 for(let i=0;i<attrs.position.count;i+=3){const tri=[vertex(i),vertex(i+1),vertex(i+2)],ps=tri.map(world);if([0,1,2].some(k=>ps.every(v=>v[k]<min[k])||ps.every(v=>v[k]>max[k]))){emit(tri);continue;}changed=true;let rem=tri;for(const [axis,bound,sign]of planes){if(!rem.length)break;const[a,b]=split(rem,axis,bound,sign);emit(b);rem=a;}}
 if(changed){const g=new T.BufferGeometry();for(const n of names)g.setAttribute(n,new T.Float32BufferAttribute(out[n],attrs[n].itemSize));g.computeBoundingSphere();o.geometry=g;}
 });
}
