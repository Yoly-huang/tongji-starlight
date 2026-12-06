export function createHandTracker(onResult,onError=console.error){
 let worker=null,busy=false,closed=false,ready=false;
 return {
  async start(){
   closed=false;
   worker=new Worker(new URL('./hand-worker.js?v=release39',import.meta.url));
   await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(new Error('Hand tracker startup timed out')),45000);
    worker.onerror=e=>{clearTimeout(timeout);busy=false;const error=new Error(e.message);if(ready)onError(error);else reject(error);};
    worker.onmessage=({data})=>{
     if(data.type==='ready'){ready=true;clearTimeout(timeout);resolve();}
     else if(data.type==='result'){busy=false;if(!closed)onResult(data);}
     else{clearTimeout(timeout);busy=false;const error=new Error(data.error);if(ready)onError(error);else reject(error);}
    };
    worker.postMessage({type:'init'});
   });
  },
  async submit(video,timestamp){
   if(closed||busy||!ready||!worker||document.hidden)return;
   busy=true;
   try{
    const bitmap=await createImageBitmap(video);
    if(closed){bitmap.close();return;}
    worker.postMessage({type:'frame',bitmap,timestamp},[bitmap]);
   }catch(error){busy=false;if(!closed)console.error('Camera frame',error);}
  },
  close(){closed=true;ready=false;busy=false;worker?.terminate();worker=null;}
 };
}
