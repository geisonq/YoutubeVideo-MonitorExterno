(async()=>{
 const [r]=await chrome.tabs.query({active:true,lastFocusedWindow:true});
 const s=await chrome.scripting.executeScript({
  target:{tabId:r.id},
  func:()=>{
    const vids=[...document.querySelectorAll("video")];
    vids.sort((a,b)=>(b.clientWidth*b.clientHeight)-(a.clientWidth*a.clientHeight));
    return vids[0]?.captureStream();
  }
 });
 v.srcObject=s[0].result; await v.play();
 document.documentElement.requestFullscreen().catch(()=>{});
})();