(async()=>{
 const r=await chrome.runtime.sendMessage({type:"GET_STREAM_ID"});
 const s=await navigator.mediaDevices.getUserMedia({
  video:{mandatory:{chromeMediaSource:"tab",chromeMediaSourceId:r.streamId}},
  audio:{mandatory:{chromeMediaSource:"tab",chromeMediaSourceId:r.streamId}}
 });
 v.srcObject=s; await v.play();
 document.documentElement.requestFullscreen().catch(()=>{});
})();