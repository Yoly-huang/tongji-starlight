// Ignore initial acquisition, then detect displacement without requiring a held pose.
export function createUpwardSwipe(){
 let samples=[],lastOpen=null,fired=false,armed=false,anchor=null;
 const clear=()=>{samples=[];armed=false;anchor=null;};
 const reset=()=>{clear();lastOpen=null;fired=false;};
 return {reset,get status(){return {armed,fired,samples:samples.length};},update(lm,now){
  if(fired)return false;
  if(!lm){if(lastOpen!==null&&now-lastOpen>350)clear();return false;}
  const distance=(a,b)=>Math.hypot(lm[a].x-lm[b].x,lm[a].y-lm[b].y,(lm[a].z||0)-(lm[b].z||0));
  const palm=Math.max(.035,distance(0,9));
  if(lastOpen===null||now-lastOpen>350)clear();
  lastOpen=now;
  const x=(lm[0].x+lm[5].x+lm[9].x+lm[17].x)/4;
  const y=(lm[0].y+lm[5].y+lm[9].y+lm[17].y)/4;
  const point={x,y,t:now};
  if(!armed){
   if(!anchor)anchor=point;
   if(now-anchor.t>=100){armed=true;samples=[point];}
   return false;
  }
  samples=samples.filter(p=>now-p.t<=650);
  const threshold=Math.max(.018,Math.min(.032,palm*.14));
  // Use palm motion rather than finger extension: a scooping hand is often edge-on.
  const origin=samples.find(p=>now-p.t>=30&&p.y-y>threshold&&p.y-y>Math.abs(p.x-x)*.65);
  if(origin){fired=true;return true;}
  samples.push(point);
  return false;
 }};
}
