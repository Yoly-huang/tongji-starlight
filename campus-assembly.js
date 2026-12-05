import * as T from 'three';
// Connected triangles receive one installation time; geometry, UVs and material stay intact.
export function prepareAssembly(source,clock){
 source.updateWorldMatrix(true,true);const inv=new T.Matrix4().copy(source.matrixWorld).invert();let components=0;
 source.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();o.geometry=g;const p=g.attributes.position,n=p.count,idx=g.index;
 const times=new Float32Array(n),parent=new Int32Array(n),seen=new Map();const root=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i};
 if(!o.isInstancedMesh){for(let i=0;i<n;i++){const key=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*10000)).join(',');const old=seen.get(key);parent[i]=old===undefined?i:old;if(old===undefined)seen.set(key,i)}const at=i=>idx?idx.getX(i):i;for(let i=0;i<(idx?idx.count:n);i+=3){const a=root(at(i));parent[root(at(i+1))]=a;parent[root(at(i+2))]=a}}
 const bounds=new Map(),matrix=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),v=new T.Vector3();
 for(let i=0;i<n;i++){const id=o.isInstancedMesh?0:root(i);if(!bounds.has(id))bounds.set(id,new T.Box3());v.fromBufferAttribute(p,i).applyMatrix4(matrix);bounds.get(id).expandByPoint(v)}
 const timing=new Map();for(const [id,b] of bounds){const c=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3()),x=T.MathUtils.clamp((c.x+24)/48,0,1),level=T.MathUtils.clamp(Math.floor((c.y-.8)/3.95),0,2);let t;
 if(o.isInstancedMesh)t=6.7;else if(c.y<.8)t=.1+x*.8;else if(c.y>12.2)t=6.2+x*.7;else if(c.z>8)t=5.8+x*.35;else if(Math.abs(c.z)>7||Math.abs(c.x)>23)t=3.8+level*.5+x*.6;else t=1.1+level*.9+(size.y<.32?0:.25)+x*.35;
 timing.set(id,t);components++;}
 for(let i=0;i<n;i++)times[i]=timing.get(o.isInstancedMesh?0:root(i));g.setAttribute('aBuildTime',new T.BufferAttribute(times,1));
 });return components;
}
