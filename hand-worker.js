// A single in-flight frame: inference never blocks the animation thread.
let detector;
self.onmessage=async ({data})=>{
 if(data.type==='init'){
  try{
   const {FilesetResolver,HandLandmarker}=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/+esm');
   const files=await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm');
   const options=delegate=>({canvas:new OffscreenCanvas(1,1),baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',delegate},runningMode:'VIDEO',numHands:1});
   try{detector=await HandLandmarker.createFromOptions(files,options('GPU'));}catch{detector=await HandLandmarker.createFromOptions(files,options('CPU'));}
   self.postMessage({type:'ready'});
  }catch(error){self.postMessage({type:'error',error:String(error)});}
 }else if(data.type==='frame'){
  try{const start=performance.now(),result=detector.detectForVideo(data.bitmap,data.timestamp);self.postMessage({type:'result',result,timestamp:data.timestamp,detectMs:performance.now()-start});}
  catch(error){self.postMessage({type:'error',error:String(error)});}
  finally{data.bitmap.close();}
 }
};
