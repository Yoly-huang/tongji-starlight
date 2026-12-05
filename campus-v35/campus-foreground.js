import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export async function addCampusForeground(scene){
 const asset=await new GLTFLoader().loadAsync('./campus-v35/assets/campus/foreground-v20.glb');
 asset.scene.name='Campus road, footway and resting cat';
 asset.scene.updateMatrixWorld(true);
 const groups=new Map(),remove=[];
 asset.scene.traverse(o=>{if(!o.isMesh||!o.name.startsWith('V20')||Array.isArray(o.material))return;const geometry=o.geometry.clone().toNonIndexed();geometry.applyMatrix4(o.matrixWorld);for(const name of Object.keys(geometry.attributes))if(!['position','normal','uv'].includes(name))geometry.deleteAttribute(name);if(!geometry.attributes.uv)geometry.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(geometry.attributes.position.count*2),2));const list=groups.get(o.material)||[];list.push(geometry);groups.set(o.material,list);remove.push(o);});
 for(const [m,list] of groups){const merged=mergeGeometries(list);if(merged){const mesh=new T.Mesh(merged,m);mesh.name='Vehicle material batch';asset.scene.add(mesh);}}
 for(const o of remove)o.removeFromParent();
 asset.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=!/Groundcover|Footway|Kerbstone/i.test(o.name);o.receiveShadow=true;for(const m of (Array.isArray(o.material)?o.material:[o.material])){if(m.name==='Campus asphalt'&&m.normalMap)m.normalScale.set(.25,.25);if(m.map)m.map.anisotropy=8;if(m.normalMap)m.normalMap.anisotropy=8;}});
 scene.add(asset.scene);return asset.scene;
}






