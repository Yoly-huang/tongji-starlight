import * as T from 'three';
// Roof access enclosures only; retain UVs, AO and all other building materials.
export function tintRoofAccess(root){
 root.updateMatrixWorld(true);const meshes=[];root.traverse(o=>{if(o.isMesh)meshes.push(o);});let changed=0;
 for(const o of meshes){const g=o.geometry,p=g.attributes.position,idx=g.index;if(!p)continue;const keep=[],tinted=[],v=new T.Vector3(),n=idx?idx.count:p.count;
 for(let i=0;i<n;i+=3){const ids=[0,1,2].map(k=>idx?idx.getX(i+k):i+k);let x=0,y=0,z=0;for(const j of ids){v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld);x+=v.x/3;y+=v.y/3;z+=v.z/3;}
 const tower=y>12.86&&y<16.9&&Math.abs(z)<7.95&&((x>-24.2&&x<-17.85)||(x>19.85&&x<24.2));(tower?tinted:keep).push(...ids);}
 if(!tinted.length)continue;const base=g.clone();base.setIndex(keep);base.computeBoundingSphere();o.geometry=base;const next=g.clone();next.setIndex(tinted);next.computeBoundingSphere();const material=o.material.clone();material.name='Roof_access_warm_beige_V33';material.color.set('#bdb8aa');material.roughness=.86;material.metalness=0;const m=new T.Mesh(next,material);m.name='Roof_access_deep_beige';m.position.copy(o.position);m.quaternion.copy(o.quaternion);m.scale.copy(o.scale);m.castShadow=m.receiveShadow=true;o.parent.add(m);changed+=tinted.length/3;
 }return changed;
}
