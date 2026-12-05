import * as T from 'three';
import {weatheredMap} from './weathered-materials.js';
// Relative layout registered to user campus map; not a measured survey.
export function addCampusJunction(scene){
 const root=new T.Group();root.name='Campus junction, shop and Guokang gate';scene.add(root);
 const asphalt=new T.MeshStandardMaterial({name:'Junction asphalt',map:weatheredMap('#434746','#626763',18),roughness:.96});
 const stone=new T.MeshStandardMaterial({color:'#b4b3a7',roughness:.9}),wall=new T.MeshStandardMaterial({color:'#d6d0b9',roughness:.86}),dark=new T.MeshStandardMaterial({color:'#3e5657',roughness:.6});
 function box(x,y,z,w,h,d,m){if(m===asphalt){m=m.clone();m.map=m.map.clone();m.map.repeat.set(w/3,d/3);}const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);return o;}
 box(36,.065,35,10,.1,130,asphalt);box(8,.07,16,146,.1,8.8,asphalt);
 for(const x of [30.8,41.2])for(const [z,d]of[[-7,34],[61,78]])box(x,.14,z,.35,.24,d,stone);
 for(const x of [-36,60])for(const z of [11.4,20.6])box(x,.15,z,35,.25,.3,stone);
 // Shop stands across the side street, south of the crossroads.
 box(49,1.65,1,10,3.3,9,wall);box(49,3.4,1,10.4,.22,9.4,dark);
 const glass=new T.MeshStandardMaterial({color:'#739fa8',metalness:.15,roughness:.2});
 for(const z of [-1.8,1,3.8]){box(43.96,1.65,z,.05,2.5,2.4,dark);box(43.92,1.65,z,.04,2.3,2.2,glass);}
 box(43.3,3,1,1.5,.12,9.3,new T.MeshStandardMaterial({color:'#5e8161',roughness:.8}));
 // Open gate at the end of the side street, no invented institutional lettering.
 for(const x of [30.4,41.6])box(x,1.55,98,1.1,3.1,1.1,stone);
 box(28,1.55,96,3.5,3.1,3.6,wall);
 for(const x of [29.7,42.3])for(let z=86;z<98;z+=.65)box(x,1.0,z,.07,1.8,.07,dark);
 box(36,.06,103,70,.1,7,asphalt);
 return root;
}
