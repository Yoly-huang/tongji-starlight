import * as T from 'three';
export function createCampusFinale({campus,camera,controls,renderer,onReturn,isActive}){
 const c=document.createElement('canvas');c.width=1400;c.height=180;const ctx=c.getContext('2d');ctx.font='600 108px Georgia';ctx.textAlign='center';ctx.fillText('WELCOME ABOARD',700,127);const px=ctx.getImageData(0,0,1400,180).data,points=[];
 for(let x=0;x<1400;x+=3)for(let y=0;y<180;y+=3)if(px[(y*1400+x)*4+3]>100 && (px[(y*1400+Math.max(0,x-2))*4+3]<100 || px[(Math.max(0,y-2)*1400+x)*4+3]<100 || (x+y)%9===0))points.push((x/1400-.5)*1.6,.68-(y/180-.5)*.20,-.12+Math.sin(x*13+y*7)*.012);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setDrawRange(0,0);
 const dot=document.createElement('canvas');dot.width=dot.height=32;const dc=dot.getContext('2d'),g=dc.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.25,'#fff');g.addColorStop(1,'#fff0');dc.fillStyle=g;dc.fillRect(0,0,32,32);
 const map=new T.CanvasTexture(dot);const mat=new T.PointsMaterial({map,color:new T.Color(2.8,2.15,1.35),size:.008,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});const title=new T.Points(geo,mat);title.position.x=0;campus.add(title);
 const back=document.createElement('button');back.textContent='返回通知书';back.style.cssText='position:fixed;left:20px;bottom:20px;border:1px solid #e8d4b655;border-radius:20px;padding:9px 16px;color:#f2e9dc;background:#101c2a99;display:none;z-index:6';back.onclick=onReturn;document.body.append(back);
 const pulse=new T.Mesh(new T.SphereGeometry(.025,12,8),new T.MeshBasicMaterial({color:'#ffe5b6',transparent:true,opacity:0,wireframe:true,depthWrite:false}));campus.add(pulse);let hitAt=-1,down=null;const ray=new T.Raycaster(),mouse=new T.Vector2(),actors=[];
 for(const x of [-.36,-.19,-.02]){const hit=new T.Mesh(new T.SphereGeometry(.045,8,6),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.position.set(x,.04,.36);campus.add(hit);actors.push(hit);}
 function bind(source){source.traverse(o=>{if(/calico|rest_body|resting_tail/i.test(o.name))actors.push(o)});}
 renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);renderer.domElement.addEventListener('pointerup',e=>{
 if(!isActive()||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const rect=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(mouse,camera);const hits=ray.intersectObjects(actors,true);if(hits.length){pulse.position.copy(campus.worldToLocal(hits[0].point.clone()));hitAt=performance.now();}
 });
 return {bind,reset(){back.style.display='none';mat.opacity=0;geo.setDrawRange(0,0);hitAt=-1},update(now,t,free){back.style.display=free?'block':'none';const q=T.MathUtils.smoothstep(t,2.5,5);geo.setDrawRange(0,Math.floor(points.length/3*q));mat.opacity=q*.85;if(hitAt>=0){const a=(now-hitAt)/1000;pulse.scale.setScalar(1+a*2);pulse.material.opacity=Math.max(0,1-a);}},};
}
