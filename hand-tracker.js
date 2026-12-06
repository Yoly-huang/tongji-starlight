export function createHandTracker(onResult,onError=console.error){
 let worker=null,busy=false,closed=false,ready=false,frameTimer=null;
 return {
  async start(){
   closed=false;
   worker=new Worker(new URL('./hand-worker.js?v=release48',import.meta.url));
   await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(new Error('Hand tracker startup timed out')),45000);
    worker.onerror=e=>{clearTimeout(timeout);busy=false;const error=new Error(e.message);if(ready)onError(error);else reject(error);};
    worker.onmessage=({data})=>{
     if(data.type==='ready'){ready=true;clearTimeout(timeout);resolve();}
     else if(data.type==='result'){clearTimeout(frameTimer);busy=false;if(!closed)onResult(data);}
     else{clearTimeout(timeout);busy=false;const error=new Error(data.error);if(ready)onError(error);else reject(error);}
    };
    worker.postMessage({type:'init'});
   });
  },
  async submit(video,timestamp){
   if(closed||busy||!ready||!worker||document.hidden)return;
   busy=true;
   frameTimer=setTimeout(()=>{if(!closed)onError(new Error("手势画面处理超时，请点击手势按钮重试"));},4000);
   try{
    const bitmap=await createImageBitmap(video);
    if(closed){bitmap.close();return;}
    worker.postMessage({type:'frame',bitmap,timestamp},[bitmap]);

   }catch(error){clearTimeout(frameTimer);busy=false;if(!closed)onError(error);}
  },
  close(){clearTimeout(frameTimer);closed=true;ready=false;busy=false;worker?.terminate();worker=null;}
 };
}
