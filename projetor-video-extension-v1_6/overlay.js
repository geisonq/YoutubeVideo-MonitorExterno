(() => {
  const existing = document.getElementById("__proj_panel__");
  if (existing) { existing.remove(); return; }

  const panel = document.createElement("div");
  panel.id = "__proj_panel__";
  panel.style.position = "fixed";
  panel.style.right = "18px";
  panel.style.top = "18px";
  panel.style.zIndex = "2147483647";
  panel.style.background = "rgba(0,0,0,.72)";
  panel.style.border = "1px solid rgba(255,255,255,.18)";
  panel.style.borderRadius = "14px";
  panel.style.padding = "12px";
  panel.style.fontFamily = "system-ui,Segoe UI,Arial";
  panel.style.color = "#fff";
  panel.style.minWidth = "220px";
  panel.style.boxShadow = "0 10px 30px rgba(0,0,0,.35)";

  const header = document.createElement("div");
  header.style.display = "flex";
  header.style.justifyContent = "space-between";
  header.style.alignItems = "center";
  header.style.marginBottom = "10px";

  const title = document.createElement("div");
  title.textContent = "Projetor";
  title.style.fontSize = "14px";
  title.style.fontWeight = "600";

  const close = document.createElement("button");
  close.textContent = "✕";
  close.style.border = "0";
  close.style.background = "transparent";
  close.style.color = "#fff";
  close.style.cursor = "pointer";
  close.style.fontSize = "16px";
  close.onclick = () => panel.remove();

  header.appendChild(title);
  header.appendChild(close);

  const btn1 = document.createElement("button");
  btn1.textContent = "Abrir no 2º monitor";
  const btn2 = document.createElement("button");
  btn2.textContent = "Fullscreen";

  const info = document.createElement("div");
  info.style.marginTop = "10px";
  info.style.fontSize = "12px";
  info.style.opacity = "0.9";
  info.textContent = "Dica: depois clique em 'Tela cheia' no projetor se precisar.";

  const styleBtn = (b) => {
    b.style.width = "100%";
    b.style.padding = "10px 12px";
    b.style.borderRadius = "12px";
    b.style.border = "1px solid rgba(255,255,255,.18)";
    b.style.background = "rgba(255,255,255,.06)";
    b.style.color = "#fff";
    b.style.cursor = "pointer";
    b.style.fontSize = "13px";
    b.style.marginTop = "8px";
  };
  styleBtn(btn1);
  styleBtn(btn2);

  const toast = (txt) => {
    info.textContent = txt;
    info.style.opacity = "1";
    setTimeout(() => { info.style.opacity = "0.9"; }, 1200);
  };

  btn1.onclick = async () => {
    const resp = await chrome.runtime.sendMessage({ type: "OPEN_PROJECTOR" });
    if (!resp?.ok) toast("Erro: " + (resp?.error || "desconhecido"));
    else toast("Projetor aberto no 2º monitor ✅");
  };

  btn2.onclick = async () => {
    const ytBtn = document.querySelector(".ytp-fullscreen-button");
    if (ytBtn) {
      ytBtn.click();
      toast("Fullscreen (YouTube) ✅");
      return;
    }

    const videos = Array.from(document.querySelectorAll("video")).filter(v => {
      const r = v.getBoundingClientRect();
      return r.width > 100 && r.height > 80;
    });

    if (videos.length) {
      videos.sort((a,b) => {
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        return (rb.width*rb.height) - (ra.width*ra.height);
      });
      const v = videos[0];
      const target = v.closest("div") || v;
      const req = target.requestFullscreen || v.requestFullscreen || document.documentElement.requestFullscreen;
      if (req) {
        try {
          await req.call(target);
          toast("Fullscreen ✅");
          return;
        } catch {}
      }
    }

    try {
      await document.documentElement.requestFullscreen();
      toast("Fullscreen (documento) ✅");
    } catch {
      toast("Chrome bloqueou. Clique no player e tente de novo.");
    }
  };

  panel.appendChild(header);
  panel.appendChild(btn1);
  panel.appendChild(btn2);
  panel.appendChild(info);

  document.documentElement.appendChild(panel);
})();
