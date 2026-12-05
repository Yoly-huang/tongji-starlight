import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
export function buildQuality(renderer,scene,camera,width,height){
 const offline=new URLSearchParams(location.search).has('render');const composer=new EffectComposer(renderer);composer.renderTarget1.samples=offline?4:2;composer.renderTarget2.samples=offline?4:2;let scale=offline?1:.9,slow=0,fast=0;composer.setPixelRatio(scale);composer.setSize(width,height);
 composer.addPass(new RenderPass(scene,camera));
 const wantsAO=(offline&&!['v29','v30','v31','v32','v32walk','v33','v33walk','v34','v34walk','v35','v35walk'].includes(new URLSearchParams(location.search).get('render')))||new URLSearchParams(location.search).has('fullAO');
 const ao=wantsAO?new GTAOPass(scene,camera,width,height):null;
 if(ao){ao.blendIntensity=.38;ao.updateGtaoMaterial({radius:.7,distanceExponent:1,thickness:.15,scale:1,samples:16});composer.addPass(ao);}
 const dof=offline?new BokehPass(scene,camera,{focus:5,aperture:.001,maxblur:.003}):null;if(dof){dof.enabled=false;composer.addPass(dof);}
 const grade=new ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec4 p=texture2D(tDiffuse,vUv);float l=dot(p.rgb,vec3(.2126,.7152,.0722));vec3 c=mix(vec3(l),p.rgb,.97);c*=vec3(1.025,1.01,.985);c=.18*pow(max(c,vec3(0.0))/.18,vec3(1.07));gl_FragColor=vec4(max(c,vec3(0.0)),p.a);}'});
 composer.addPass(grade);composer.addPass(new OutputPass());
 return {render:()=>{renderer.info.autoReset=false;renderer.info.reset();composer.render();},setSize:(w,h)=>composer.setSize(w,h),setFocus:(distance,enabled)=>{if(dof){dof.enabled=enabled;dof.uniforms.focus.value=distance;}},adapt:(fps)=>{if(offline)return;if(fps<38){slow++;fast=0;}else if(fps>48){fast++;slow=0;}else{slow=fast=0;}let next=scale;if(slow>=2){next=Math.max(.75,scale-.1);slow=0;}if(fast>=8){next=Math.min(1,scale+.05);fast=0;}if(next!==scale){scale=next;composer.setPixelRatio(scale);}},getScale:()=>scale,ao};
}
