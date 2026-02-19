async function getSecondaryDisplayBounds(){
  return new Promise(r=>chrome.system.display.getInfo(d=>{
    const s=d.find(x=>!x.isPrimary)||null; r(s?s.bounds:null);
  }));
}
chrome.action.onClicked.addListener(async (tab)=>{
  if(!tab?.id) return;
  await chrome.scripting.executeScript({target:{tabId:tab.id},files:["overlay.js"]});
});
chrome.runtime.onMessage.addListener((msg,sender,send)=>{
  (async()=>{
    try{
      if(msg.type==="OPEN_PROJECTOR"){
        const bounds=await getSecondaryDisplayBounds();
        const win=await chrome.windows.create({
          url:chrome.runtime.getURL("projector.html"),
          type:"popup",focused:true,
          left:bounds?.left??50, top:bounds?.top??50,
          width:bounds?.width??1280, height:bounds?.height??720
        });
        await chrome.storage.session.set({
          sourceTabId: sender.tab.id,
          projectorTabId: win.tabs[0].id
        });
        // hide panel in source
        await chrome.scripting.executeScript({
          target:{tabId:sender.tab.id},
          func:()=>document.documentElement.classList.add("__hide_proj_panel__")
        });
        send({ok:true});
      }else if(msg.type==="GET_STREAM_ID"){
        const {sourceTabId,projectorTabId}=await chrome.storage.session.get(["sourceTabId","projectorTabId"]);
        const id=await chrome.tabCapture.getMediaStreamId({targetTabId:sourceTabId,consumerTabId:projectorTabId});
        send({ok:true,streamId:id});
      }
    }catch(e){ send({ok:false,error:e.message}); }
  })(); return true;
});
