// Proposed two-flight indoor stair module; metres. 26 risers per 3.95m storey.
export function addStairDetail({cube,rail,ramps,base,H,stone,metal,treadEdge}){
 const n=13,run=12*.295,start=1.4,end=start+run,platform=1.2;
 function flight(x,z0,z1,y,w){
  ramps.push({x1:x-w/2+.07,x2:x+w/2-.07,z1:z0,z2:z1,y,rise:H/2});
  for(let i=0;i<n;i++){
   const t=i/(n-1),z=z0+(z1-z0)*t,h=y+H/2*(i+1)/n;
   cube(x,h-.075,z,w,.15,.295,stone);
   cube(x,h+.002,z-Math.sign(z1-z0)*.11,w-.06,.004,.018,treadEdge);
  }
  for(const a of [-1,1]){
   const xx=x+a*(w/2-.04);
   rail([xx,y+1,z0],[xx,y+H/2+1,z1],.023);
   rail([xx,y-.12,z0],[xx,y+H/2-.12,z1],.065);
   for(let i=0;i<=8;i++){const t=i/8;cube(xx,y+t*H/2+.5,z0+(z1-z0)*t,.025,1,.025,metal);}
  }
 }
 function pair(xa,xb,sign,y,w){
  const z0=sign*start,z1=sign*end,z2=sign*(end+platform),xmin=Math.min(xa,xb)-w/2,xmax=Math.max(xa,xb)+w/2;
  flight(xa,z0,z1,y,w);flight(xb,z1,z0,y+H/2,w);
  cube((xmin+xmax)/2,y+H/2-.09,(z1+z2)/2,xmax-xmin,.18,platform+.15,stone);
  ramps.push({landing:true,x1:xmin,x2:xmax,z1:Math.min(z1,z2)-.15,z2:Math.max(z1,z2)+.15,y:y+H/2});
  cube((xmin+xmax)/2,y+H-.09,sign*.8,xmax-xmin,.18,1.25,stone);
  rail([xmin+.04,y+H/2+1,z2],[xmax-.04,y+H/2+1,z2],.023);
 }
 for(let f=0;f<3;f++){
  const y=base+f*H;
  // At the far corridor landing either left or right leads upstairs.
  for(const sign of [-1,1])pair(22.8,21.35,sign,y,1.25);
  // Two side-by-side choices in the compact left stair enclosure.
  pair(-23.02,-21.72,1,y,1.2);pair(-18.98,-20.28,1,y,1.2);
 }
}
