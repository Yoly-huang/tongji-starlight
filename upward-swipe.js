// Track a short, palm-size-relative upward stroke, not one instantaneous frame.
export function createUpwardSwipe(){
 let samples=[],lastOpen=0,fired=false;
 const reset=()=>{samples=[];lastOpen=0;fired=false;};
 return {reset,update(lm,now){
  if(fired)return false;
  if(!lm){if(now-lastOpen>180)samples=[];return false;}
  const distance=(a,b)=>Math.hypot(lm[a].x-lm[b].x,lm[a].y-lm[b].y);
  const palm=Math.max(.035,distance(0,9));
  const tips=[8,12,16,20],joints=[6,10,14,18];
  const extended=tips.filter((tip,i)=>distance(tip,0)>distance(joints[i],0)*1.05).length;
  if(extended<2){if(now-lastOpen>120)samples=[];return false;}
  if(now-lastOpen>180)samples=[];
  lastOpen=now;
  const x=(lm[0].x+lm[5].x+lm[9].x+lm[17].x)/4;
  const y=(lm[0].y+lm[5].y+lm[9].y+lm[17].y)/4;
  samples=samples.filter(p=>now-p.t<=700);
  const threshold=Math.max(.018,Math.min(.045,palm*.18));
  const upward=samples.some(p=>now-p.t>=25&&p.y-y>threshold&&p.y-y>Math.abs(p.x-x)*.65);
  samples.push({x,y,t:now});
  if(upward){fired=true;return true;}
  return false;
 }};
}
