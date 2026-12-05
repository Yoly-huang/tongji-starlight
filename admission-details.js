import * as T from 'three';

// All dimensions are relative model units, not measured manufacturing dimensions.
export async function buildDetails({right,page,face,coverMedal,texture,box,paperFiber,portrait}) {
  page.visible=false;face.visible=false;
  const emblem = await new T.TextureLoader().loadAsync('assets/tongji-badge-source.svg');
  function tintBadge(color){const c=document.createElement('canvas');c.width=c.height=1536;const ctx=c.getContext('2d');ctx.drawImage(emblem.image,0,0,1536,1536);ctx.globalCompositeOperation='source-in';ctx.fillStyle=color;ctx.fillRect(0,0,1536,1536);return c;}
  function seal(c,x,y,r,color){const img=tintBadge(color);c.drawImage(img,x-r,y-r,r*2,r*2);}
  function stock(c,w,h){c.fillStyle='#f4f2eb';c.fillRect(0,0,w,h);c.strokeStyle='rgba(123,128,129,.16)';c.lineWidth=.65;for(let y=-10;y<h+10;y+=6){c.beginPath();for(let x=0;x<=w;x+=5){const yy=y+2.4*Math.sin(x/14+y/95);x?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke()}}
  const formal=texture((c,w,h)=>{c.scale(2,2);w/=2;h/=2;
    stock(c,w,h);seal(c,815,130,245,'rgba(145,139,123,.18)');seal(c,155,150,58,'#9b8860');
    c.fillStyle='#746344';c.textAlign='left';c.font='bold 43px serif';c.fillText('同济大学',79,249);c.font='16px serif';c.fillText('TONGJI UNIVERSITY',80,278);
    c.fillStyle='#35383b';c.font='34px serif';c.fillText('硕士研究生录取通知书',80,335);c.font='15px sans-serif';c.fillText('MATRICULATION CERTIFICATE OF',80,361);c.fillText('MASTER DEGREE CANDIDATE',80,381);
    const g=c.createLinearGradient(80,420,225,1100);g.addColorStop(0,'#b39351');g.addColorStop(.35,'#d1bb80');g.addColorStop(1,'#f0eddf');c.fillStyle=g;c.fillRect(80,420,180,710);c.fillStyle='#76613b';c.font='21px serif';c.fillText('（正本）',125,454);
    if(portrait)c.drawImage(portrait,303,420,150,223);
    c.fillStyle='#303236';c.font='bold 25px serif';c.fillText('郁里 同学：',303,697);c.font='23px serif';
    ['经审核，祝贺你被我校录取。','愿你怀着热爱，开启新的求学旅程。','请按入学须知办理报到手续。'].forEach((v,i)=>c.fillText(v,303,744+i*39));
    c.font='22px serif';['学　　号   示例学号','所属学院   示例学院','学科专业   示例专业','学习方式   全日制','录取类别   示例类别'].forEach((v,i)=>c.fillText(v,303,908+i*40));
    c.fillStyle='#797362';c.font='19px serif';c.fillText('郁里，欢迎开启新的篇章。',303,1190);c.font='16px sans-serif';c.fillText('展示样张 · 所有个人信息均为虚构',80,1350);
  },2048,2888);
  const leaf=texture((c,w,h)=>{c.scale(2,2);w/=2;h/=2;
    c.fillStyle='#f5f3ed';c.fillRect(0,0,w,h);c.save();c.translate(870,75);c.rotate(Math.PI/2);c.fillStyle='#7c684a';c.font='bold 42px serif';c.fillText('同济大学',0,0);c.font='27px serif';c.fillText('硕士研究生录取通知书',0,51);c.font='13px sans-serif';c.fillText('MATRICULATION CERTIFICATE OF TONGJI UNIVERSITY',0,80);c.restore();
    const g=c.createLinearGradient(150,470,700,1280);g.addColorStop(0,'#b28d5c');g.addColorStop(.45,'#d0b48b');g.addColorStop(1,'#f5f3ed');c.fillStyle=g;
    c.save();c.translate(110,620);c.transform(1,-.5,0,1,0,0);c.font='bold 260px sans-serif';c.fillText('TONG',0,0);c.fillText('JI',70,290);c.restore();
  },2048,2888);
  // Physical portrait ratio survives the parent cover's Y scaling.
  const W=1.46,H=W*1.410/.8;
  const paperMat=new T.MeshStandardMaterial({color:'#e5e0d4',roughness:.87});
  function sheet(map,x,y,z,angle){const g=new T.Group();right.add(g);g.position.set(x,y,z);g.rotation.z=angle;g.userData.paperSheet=true;
    box(g,W,H,.008,0,0,0,paperMat,.002);
    const mesh=new T.Mesh(new T.PlaneGeometry(W,H,28,32),new T.MeshStandardMaterial({map,roughness:.82,bumpMap:paperFiber,bumpScale:.00045,envMapIntensity:.25}));mesh.position.z=.0045;g.add(mesh);return g;}
  // Front 73% of center width; ~84% horizontal overlap, restrained stagger.
  const rear=sheet(leaf,1.13,.055,.039,0);
  const front=sheet(formal,.89,-.035,.056,-.006);
  const shadowMap=texture((c,w,h)=>{c.clearRect(0,0,w,h);c.shadowColor='rgba(12,16,24,.35)';c.shadowBlur=16;c.fillStyle='rgba(12,16,24,.15)';c.fillRect(20,20,w-40,h-40)},256,256);
  const sh=new T.Mesh(new T.PlaneGeometry(W+.065,H+.065),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}));sh.position.set(.905,-.045,.047);right.add(sh);

  // Continuous raised relief, generated from an original vector drawing, never a photo sticker.
  coverMedal.clear();coverMedal.userData.solidEmblem=true;
  const relief=texture((c,w,h)=>{
    c.fillStyle='#222';c.fillRect(0,0,w,h);
    c.filter='blur(1.8px)';c.drawImage(tintBadge('#d0d0d0'),14,14,w-28,h-28);c.filter='none';
  },1536,1536);
  const metal=new T.MeshStandardMaterial({color:'#414344',metalness:.8,roughness:.46,envMapIntensity:.85});
  const disk=new T.Mesh(new T.CylinderGeometry(.278,.278,.026,128),metal);disk.rotation.x=Math.PI/2;coverMedal.add(disk);
  // Fine mesh supports raised lettering and relief, including actual silhouette depth.
  const rg=new T.CircleGeometry(.275,256); // front foundation
  const base=new T.Mesh(rg,metal);base.position.z=.013;coverMedal.add(base);
  const grid=new T.PlaneGeometry(.55,.55,384,384);const pixels=relief.image.getContext('2d').getImageData(0,0,1536,1536).data;
  const pos=grid.attributes.position;const ids=[];
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i);const px=Math.min(1535,Math.max(0,Math.round((x/.55+.5)*1535))),py=Math.min(1535,Math.max(0,Math.round((.5-y/.55)*1535)));pos.setZ(i,.014+pixels[(py*1536+px)*4]/255*.003)}
  const old=grid.index.array;for(let i=0;i<old.length;i+=3){if([old[i],old[i+1],old[i+2]].every(v=>Math.hypot(pos.getX(v),pos.getY(v))<.274))ids.push(old[i],old[i+1],old[i+2])}grid.setIndex(ids);grid.computeVertexNormals();coverMedal.add(new T.Mesh(grid,metal));
  for(const r of [.278,.266,.19]){const rim=new T.Mesh(new T.TorusGeometry(r,.0028,8,128),metal);rim.position.z=.016;coverMedal.add(rim)}
  // Rotate an identical relief assembly: viewed from behind the inscription
  // stays readable, with outward normals and the same raised depth.
  const reverse=new T.Group();reverse.name='medallion-reverse-relief';
  for(const part of [...coverMedal.children]){
    if(part!==disk)reverse.add(part.clone());
  }
  reverse.rotation.y=Math.PI;coverMedal.add(reverse);
  return {front,rear};
}
