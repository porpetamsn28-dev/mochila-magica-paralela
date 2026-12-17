// Posição dos pés em frações do tabuleiro. O arco afeta só a peça,
// para que a câmera acompanhe o chão sem oscilar com cada salto.
export function enquadrar({x,y}, escala) {
  const limitar = v => Math.max(1-escala, Math.min(0,v));
  return { x:limitar(.5-x*escala), y:limitar(.62-y*escala), escala };
}

export function passo(de, para, t) {
  const x = de.x+(para.x-de.x)*t;
  const y = de.y+(para.y-de.y)*t;
  const altura = Math.min(.066, Math.max(0, Math.min(de.y,para.y)-.085));
  return { x, y, salto:4*altura*t*(1-t) };
}

export function posicionar(peca, {x,y,salto=0}) {
  peca.style.left = x*100+"%";
  peca.style.top = (y-salto)*100+"%";
}

export function camera(mapa, ponto, escala) {
  const quadro = enquadrar(ponto, escala);
  mapa.style.transform = `translate(${100*quadro.x}%,${100*quadro.y}%) scale(${escala})`;
}

function animar(mapa, reduzir, ms, quadro) {
  return new Promise(resolve=>{
    let inicio;
    function pintar(agora) {
      if (!mapa.isConnected) return resolve();
      inicio ??= agora;
      const t = reduzir() ? 1 : Math.max(0,Math.min(1,(agora-inicio)/ms));
      quadro(t);
      if (t===1) resolve();
      else requestAnimationFrame(pintar);
    }
    pintar(performance.now());
  });
}

export async function percorrer({mapa,peca,caminho,zoom,ampliado,reduzir,aoPasso = () => {}}) {
  const ultimo = caminho.at(-1);
  if (!reduzir()) {
    if (!ampliado) await animar(mapa,reduzir,420,t=>{
      camera(mapa,caminho[0],1+(zoom-1)*t*t*(3-2*t));
    });
    for (let i=1; i<caminho.length && mapa.isConnected && !reduzir(); i++) {
      aoPasso(i);
      await animar(mapa,reduzir,420,t=>{
        const ponto = passo(caminho[i-1],caminho[i],t);
        posicionar(peca,ponto);
        camera(mapa,ponto,zoom);
      });
    }
    if (!ampliado) await animar(mapa,reduzir,640,t=>{
      const u=Math.max(0,(t-.3)/.7);
      camera(mapa,ultimo,zoom-(zoom-1)*u*u*(3-2*u));
    });
  }
  posicionar(peca,ultimo);
  camera(mapa,ultimo,ampliado?zoom:1);
}
