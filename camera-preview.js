// Reuse the recognition stream: no second camera request and no image upload.
export function createCameraPreview(){
 const panel=document.createElement('section');panel.setAttribute('aria-label','实时摄像头预览');
 panel.style.cssText='position:fixed;right:16px;bottom:76px;width:min(200px,38vw);z-index:20;border:1px solid #d9e8ff55;border-radius:12px;overflow:hidden;background:#101923e8;box-shadow:0 8px 28px #0005;color:#edf4ff;font:12px/1.5 sans-serif;display:none;pointer-events:none';
 function fitPreview(){const d=(window.devicePixelRatio||1)*(window.visualViewport?.scale||1);panel.style.width=Math.min(280,innerWidth*d*.24)+'px';panel.style.transformOrigin='bottom right';panel.style.transform='scale('+1/d+')';panel.style.right=18/d+'px';panel.style.bottom=70/d+'px';}
 addEventListener('resize',fitPreview);window.visualViewport?.addEventListener('resize',fitPreview);fitPreview();
 const view=document.createElement('div');view.style.cssText='position:relative;aspect-ratio:4/3';
 const label=document.createElement('div');label.style.cssText='padding:6px 9px';
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=480;canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;transform:scaleX(-1)';
 panel.append(view,label);document.body.append(panel);const ctx=canvas.getContext('2d');let lastSeen=0;
 return {
  loading(){panel.style.display='block';label.textContent='正在开启摄像头…'},
  attach(video){video.style.cssText='display:block;width:100%;height:100%;object-fit:contain;transform:scaleX(-1)';canvas.width=video.videoWidth||640;canvas.height=video.videoHeight||480;view.style.aspectRatio=`${canvas.width}/${canvas.height}`;view.replaceChildren(video,canvas);panel.style.display='block';label.textContent='请将整只手放入画面'},
  update(lm){ctx.clearRect(0,0,canvas.width,canvas.height);if(lm){lastSeen=performance.now();ctx.fillStyle='#baffdf';for(const p of lm){ctx.beginPath();ctx.arc(p.x*canvas.width,p.y*canvas.height,3,0,Math.PI*2);ctx.fill();}label.textContent='已识别到手 · 镜像预览'}else if(performance.now()-lastSeen>500)label.textContent='未识别到手 · 请完整入镜'},
  error(e){panel.style.display='block';label.textContent=e?.name==='NotReadableError'?'摄像头被占用，请关闭其他摄像头页面后重试':e?.name==='NotAllowedError'?'请允许摄像头权限，再点手掌按钮重试':'摄像头未启动，请点手掌按钮重试'},
  hide(){panel.style.display='none';ctx.clearRect(0,0,canvas.width,canvas.height)}
 };
}
