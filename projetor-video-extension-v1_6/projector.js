const v = document.getElementById("v");
const btnFit = document.getElementById("fit");
const btnFS = document.getElementById("fs");

let cover = true;
function applyFit(){
  v.style.objectFit = cover ? "cover" : "contain";
  btnFit.textContent = cover ? "Sem cortar" : "Preencher";
}
applyFit();

btnFit.onclick = () => { cover = !cover; applyFit(); };

async function ensureFS(){
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen().catch(()=>{});
  }
}
btnFS.onclick = ensureFS;
v.addEventListener("click", ensureFS);

async function start(){
  const resp = await chrome.runtime.sendMessage({ type:"GET_STREAM_ID" });
  if(!resp?.ok){
    alert("Erro: " + resp.error + "\n\nAbra pelo painel: 'Abrir no 2º monitor'.");
    return;
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    video:{ mandatory:{ chromeMediaSource:"tab", chromeMediaSourceId: resp.streamId, maxWidth:1920, maxHeight:1080, maxFrameRate:30 } },
    audio:{ mandatory:{ chromeMediaSource:"tab", chromeMediaSourceId: resp.streamId } }
  });

  v.srcObject = stream;
  await v.play().catch(()=>{});
  ensureFS();
}
start();
