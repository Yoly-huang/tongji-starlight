import * as T from 'three';
// Deterministic multi-scale colour variation; no directional plank normal map.
export function weatheredMap(low,high,repeat=3){
 const n=512,c=document.createElement('canvas');c.width=c.height=n;const ctx=c.getContext('2d'),im=ctx.createImageData(n,n);
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),a=rgb(low),b=rgb(high);
 const hash=(x,y)=>{let v=Math.imul(x+17,374761393)^Math.imul(y+41,668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967295;};
 const noise=(x,y,s)=>{x/=s;y/=s;const ix=Math.floor(x),iy=Math.floor(y);let u=x-ix,v=y-iy;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(ix,iy)*(1-u)+hash(ix+1,iy)*u)*(1-v)+(hash(ix,iy+1)*(1-u)+hash(ix+1,iy+1)*u)*v;};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const f=.45*noise(x,y,48)+.3*noise(x,y,12)+.15*noise(x,y,3)+.1*hash(x,y),i=4*(y*n+x);for(let k=0;k<3;k++)im.data[i+k]=a[k]+(b[k]-a[k])*f;im.data[i+3]=255;}
 ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=8;return t;
}
