chrome.action.onClicked.addListener(async(tab)=>{
 if(!tab?.id) return;
 await chrome.windows.create({url:chrome.runtime.getURL("projector.html"),type:"popup",focused:true});
 await chrome.storage.session.set({sourceTabId:tab.id});
});
