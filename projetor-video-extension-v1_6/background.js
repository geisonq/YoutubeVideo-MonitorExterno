async function getSecondaryDisplayBounds() {
  return new Promise((resolve) => {
    chrome.system.display.getInfo((displays) => {
      const secondary = displays?.find(d => !d.isPrimary) || null;
      resolve(secondary ? secondary.bounds : null);
    });
  });
}

async function openProjectorForTab(sourceTabId) {
  const { projectorWindowId } = await chrome.storage.session.get("projectorWindowId");
  if (projectorWindowId) {
    try { await chrome.windows.remove(projectorWindowId); } catch(e){}
  }

  const bounds = await getSecondaryDisplayBounds();
  const url = chrome.runtime.getURL("projector.html");

  const win = await chrome.windows.create({
    url,
    type: "popup",
    focused: true,
    left: bounds?.left ?? 50,
    top: bounds?.top ?? 50,
    width: bounds?.width ?? 1280,
    height: bounds?.height ?? 720
  });

  await chrome.storage.session.set({
    sourceTabId,
    projectorWindowId: win.id,
    projectorTabId: win.tabs[0].id
  });

  return true;
}

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab?.id) return;

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["overlay.js"]
  });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    try {
      if (msg?.type === "OPEN_PROJECTOR") {
        const sourceTabId = sender?.tab?.id || msg.sourceTabId;
        if (!sourceTabId) throw new Error("Sem sourceTabId.");
        await openProjectorForTab(sourceTabId);
        sendResponse({ ok: true });
      } else if (msg?.type === "GET_STREAM_ID") {
        const { sourceTabId, projectorTabId } = await chrome.storage.session.get(["sourceTabId","projectorTabId"]);
        if (!sourceTabId || !projectorTabId) throw new Error("Projete primeiro (botão 'Abrir no 2º monitor').");

        const streamId = await chrome.tabCapture.getMediaStreamId({
          targetTabId: sourceTabId,
          consumerTabId: projectorTabId
        });
        sendResponse({ ok: true, streamId });
      }
    } catch (e) {
      sendResponse({ ok: false, error: String(e?.message || e) });
    }
  })();

  return true;
});
