// First establish a resting open hand, then accept a deliberate upward stroke.
export function createUpwardSwipe(){
 let samples=[],lastOpen=null,fired=false,armed=false,anchor=null;
 const clear=()=>{samples=[];armed=false;anchor=null;};
 const reset=()=>{clear();lastOpen=null;fired=false;};
 return {reset,update(lm,now){
  if(fired)return false;
  if(!lm){if(lastOpen!==null&&now-lastOpen>180)clear();return false;}
  const distance=(a,b)=>Math.hypot(lm[a].x-lm[b].x,lm[a].y-lm[b].y);
  const palm=Math.max(.035,distance(0,9));
  const tips=[8,12,16,20],joints=[6,10,14,18];
  const extended=tips.filter((tip,i)=>distance(tip,0)>distance(joints[i],0)*1.05).length;
  if(extended<2){clear();lastOpen=null;return false;}
  if(lastOpen===null||now-lastOpen>180)clear();
  lastOpen=now;
  const x=(lm[0].x+lm[5].x+lm[9].x+lm[17].x)/4;
  const y=(lm[0].y+lm[5].y+lm[9].y+lm[17].y)/4;
  const point={x,y,t:now};
  if(!armed){
   const tolerance=Math.max(.009,Math.min(.018,palm*.10));
   if(!anchor||Math.hypot(x-anchor.x,y-anchor.y)>tolerance)anchor=point;
   if(now-anchor.t>=260){armed=true;samples=[point];}
   return false;
  }
  samples=samples.filter(p=>now-p.t<=450);
  const threshold=Math.max(.025,Math.min(.055,palm*.24));
  // A single landmark jump cannot open the box: require two upward steps.
  const previous=samples[samples.length-1];
  const rising=previous&&previous.y-y>.003;
  const upward=rising&&samples.some((p,i)=>i<samples.length-1&&now-p.t>=65&&p.y-previous.y>.003&&p.y-y>threshold&&p.y-y>Math.abs(p.x-x)*1.15);
  samples.push(point);
  if(upward){fired=true;return true;}
  return false;
 }};
}
