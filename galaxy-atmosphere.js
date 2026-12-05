import * as T from 'three';
// Deterministic, prepainted dust clouds: no per-frame CPU particle allocation.
export function installGalaxy(scene,opacity=1){
 const c=document.createElement('canvas');c.width=1536;c.height=1024;const x=c.getContext('2d');let seed=2205;
 const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 x.fillStyle='#070f22';x.fillRect(0,0,c.width,c.height);
 const puff=(px,py,r,color)=>{const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(px-r,py-r,2*r,2*r)};
 x.globalCompositeOperation='screen';
 for(let i=0;i<170;i++){const u=rand(),px=u*1800-130,py=800-u*590+Math.sin(u*10)*75+(rand()-.5)*230;puff(px,py,80+rand()*180,i%5===0?'rgba(158,112,149,.09)':'rgba(69,115,180,.075)')}
 for(let i=0;i<9000;i++){const px=rand()*1536,u=px/1536,band=800-u*590+Math.sin(u*10)*75,py=i<6500?band+(rand()+rand()+rand()-1.5)*230:rand()*1024;const a=.10+rand()*.55,r=rand()<.985?.3+rand()*.7:1.1+rand()*.5;x.fillStyle=`rgba(192,215,255,${a})`;x.beginPath();x.arc(px,py,r,0,Math.PI*2);x.fill();if(r>1.1)puff(px,py,r*5,'rgba(169,205,255,.18)')}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const base=scene.background?.isTexture?scene.background:new T.DataTexture(new Uint8Array([7,15,34,255]),1,1);base.needsUpdate=true;
 const mat=new T.ShaderMaterial({uniforms:{base:{value:base},map:{value:tex},alpha:{value:opacity}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.9999,1.);}',fragmentShader:'uniform sampler2D map;uniform sampler2D base;uniform float alpha;varying vec2 v;void main(){gl_FragColor=vec4(mix(texture2D(base,v).rgb,texture2D(map,v).rgb,alpha),1.);}',transparent:false,depthTest:true,depthWrite:false});
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),mat);mesh.frustumCulled=false;mesh.renderOrder=-1000;scene.add(mesh);
 return {setOpacity(v){mat.uniforms.alpha.value=v}};
}
export function createStarRing(scene){
 const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);
 g.addColorStop(0,'white');g.addColorStop(.16,'rgba(255,255,255,1)');g.addColorStop(.38,'rgba(194,224,255,.45)');g.addColorStop(1,'transparent');x.fillStyle=g;x.fillRect(0,0,32,32);
 const positions=[],colors=[],phases=[];let seed=251;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<3800;i++){
  const a=rand()*Math.PI*2,r=.18+rand()*.30+.025*Math.sin(a*5),brightness=.45+Math.pow(rand(),3)*2.1;
  positions.push(Math.cos(a)*r,Math.sin(a)*r,(rand()-.5)*.018);
  colors.push(brightness*.78,brightness*.9,brightness);phases.push(rand()*6.283);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('phase',new T.Float32BufferAttribute(phases,1));
 const clock={value:0},mat=new T.PointsMaterial({map:new T.CanvasTexture(c),vertexColors:true,size:2.6,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
 mat.onBeforeCompile=shader=>{shader.uniforms.uTime=clock;shader.vertexShader='attribute float phase;uniform float uTime;\n'+shader.vertexShader.replace('gl_PointSize = size;','gl_PointSize = size * (.65 + .75 * pow(.5+.5*sin(uTime*2.5+phase),6.));');};
 const ring=new T.Points(geo,mat);ring.frustumCulled=false;ring.rotation.x=-Math.PI/2;ring.onBeforeRender=()=>{clock.value=performance.now()*.001};scene.add(ring);return ring;
}
