(()=>{
 if(document.getElementById("__panel")){document.getElementById("__panel").remove();return;}
 const p=document.createElement("div");
 p.id="__panel"; p.style.cssText="position:fixed;right:20px;top:20px;z-index:999999;background:#000c;color:#fff;padding:12px;border-radius:12px";
 const b=document.createElement("button");
 b.textContent="Abrir no 2º monitor";
 b.onclick=()=>chrome.runtime.sendMessage({type:"OPEN_PROJECTOR"});
 p.appendChild(b);
 document.documentElement.appendChild(p);
 const st=document.createElement("style");
 st.textContent=".__hide_proj_panel__ #__panel{opacity:0;pointer-events:none}";
 document.head.appendChild(st);
})();