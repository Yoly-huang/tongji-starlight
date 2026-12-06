// First establish a resting open hand, then accept a deliberate upward stroke.
export function createUpwardSwipe(){
 let samples=[],lastOpen=null,fired=false,armed=false,anchor=null,pending=null;
 const clear=()=>{samples=[];armed=false;anchor=null;pending=null;};
 const reset=()=>{clear();lastOpen=null;fired=false;};
 return {reset,update(lm,now){
  if(fired)return false;
  if(!lm){if(lastOpen!==null&&now-lastOpen>350)clear();return false;}
  const distance=(a,b)=>Math.hypot(lm[a].x-lm[b].x,lm[a].y-lm[b].y,(lm[a].z||0)-(lm[b].z||0));
  const palm=Math.max(.035,distance(0,9));
  const tips=[8,12,16,20],joints=[6,10,14,18];
  const extended=tips.filter((tip,i)=>distance(tip,0)>distance(joints[i],0)*1.05).length;
  if(extended<1){if(lastOpen!==null&&now-lastOpen>250)clear();return false;}
  if(lastOpen===null||now-lastOpen>350)clear();
  lastOpen=now;
  const x=(lm[0].x+lm[5].x+lm[9].x+lm[17].x)/4;
  const y=(lm[0].y+lm[5].y+lm[9].y+lm[17].y)/4;
  const point={x,y,t:now};
  if(!armed){
   const tolerance=Math.max(.025,Math.min(.045,palm*.30));
   if(!anchor||Math.hypot(x-anchor.x,y-anchor.y)>tolerance)anchor=point;
   if(now-anchor.t>=180){armed=true;samples=[point];}
   return false;
  }
  samples=samples.filter(p=>now-p.t<=650);
  const threshold=Math.max(.025,Math.min(.05,palm*.20));
  // Confirm the new raised position, even if a fast swipe finishes between frames.
  // Returning immediately to the old position rejects a one-frame tracking spike.
  if(pending){
   if(now-pending.t>300||y>pending.y+.018)pending=null;
   else if(now-pending.t>=25){fired=true;return true;}
  }
  const origin=samples.find(p=>now-p.t>=35&&p.y-y>threshold&&p.y-y>Math.abs(p.x-x)*.8);
  if(origin&&!pending)pending={y,t:now};
  samples.push(point);
  return false;
 }};
}
