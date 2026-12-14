/** Pares aprovados de ORD-MM-015 na revisão beca4c55. */
const nomes = {
  palavra: "inicio/01-hero-palavra-secreta",
  anos: "inicio/02-aprender-por-ano",
  habilidades: "inicio/03-desenvolver-habilidades",
  jogos: "inicio/04-jogos",
};
export function arteClareira(id) {
  const nome = nomes[id] || `anos/0${id}-ano-${id}`;
  const src = "./assets/ord-mm-015/v01/" + nome;
  return `<span class="clareira-arte" aria-hidden="true">
    <img decoding="async" src="${src}.png" alt="">
    <video data-mm-pick-video data-src="${src}.webm" muted playsinline loop preload="none" disablepictureinpicture hidden></video>
  </span>`;
}

// Alguns navegadores decodificam VP9 sem o canal de transparência.
function transparente(video) {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 12;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video,0,0,12,12);
    const pixels = ctx.getImageData(0,0,12,12).data;
    return pixels.some((v,i)=>i%4===3 && v<80) && pixels.some((v,i)=>i%4===3 && v>170);
  } catch { return false; }
}

export function conectarClareira(root, reduzido) {
  const videos = [...root.querySelectorAll("[data-mm-pick-video]")];
  const eventos = new AbortController();
  const op = { signal:eventos.signal };
  const visiveis = new Set();
  let fechado = false;
  const permitido = v => !fechado && !v.dataset.falhou && !document.hidden && !reduzido()
    && v.isConnected && visiveis.has(v);
  function parar(v) {
    v.pause(); v.hidden = true;
    v.previousElementSibling.hidden = false;
  }
  function tocar(v) {
    if (!permitido(v)) return parar(v);
    if (!v.hasAttribute("src")) v.src=v.dataset.src;
    v.muted=true;
    v.play().catch(()=>{if(v.paused) parar(v)});
  }
  const observer = typeof IntersectionObserver === "function" ? new IntersectionObserver(entries=>{
    if (fechado) return;
    for (const entry of entries) {
      const v = entry.target.querySelector("video");
      if (entry.isIntersecting) visiveis.add(v);
      else visiveis.delete(v);
      tocar(v);
    }
  }) : null;
  for (const v of videos) {
    v.addEventListener("playing",()=>{
      if (!permitido(v)) return parar(v);
      if (!v.dataset.alfa && !transparente(v)) { v.dataset.falhou="1"; return parar(v); }
      v.dataset.alfa="1";
      v.previousElementSibling.hidden=true;
      v.hidden=false;
    },op);
    v.addEventListener("error",()=>{ v.dataset.falhou="1"; parar(v); },op);
    if (observer) observer.observe(v.parentElement);
    else visiveis.add(v);
  }
  const sync=()=>videos.forEach(tocar);
  document.addEventListener("visibilitychange",sync,op);
  window.addEventListener("pageshow",sync,op);
  window.addEventListener("pagehide",()=>videos.forEach(parar),op);
  if (!observer) sync();
  return { sync, dispose(){
    fechado=true; observer?.disconnect(); eventos.abort(); videos.forEach(parar); visiveis.clear();
  }};
}
