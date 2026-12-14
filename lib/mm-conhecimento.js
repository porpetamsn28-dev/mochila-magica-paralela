// Guia v04, seção 6. O progresso já salvo no jogo é a fonte única.
import { atividadesConcluidas, acompanharProgresso } from "./mm-progresso.js";
const pasta = new URL("../assets/conhecimento/",import.meta.url);
export const cenas = ["Semente dourada","Broto","Árvore jovem","Árvore grande"];
export const etapaAtual = () => Math.min(cenas.length, 1 + atividadesConcluidas().size);
export function atualizarCenario(){
  const etapa=etapaAtual();
  document.documentElement.dataset.arvore=String(etapa);
  document.documentElement.style.setProperty("--paisagem",'url("'+new URL(etapa+".webp",pasta).href+'")');
  for (const el of document.querySelectorAll("[data-nome-arvore]")) {
    el.textContent="Árvore do Conhecimento. "+cenas[etapa-1]+". Etapa "+etapa+" de "+cenas.length+".";
  }
}
export function acompanharCenario(){
  atualizarCenario();
  acompanharProgresso(atualizarCenario);
  window.addEventListener("pageshow",atualizarCenario);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)atualizarCenario()});
}

// A textura original permanece no repositório, sem recompressão.
// Composição em tempo de jogo no tamanho natural. Preserva as áreas brancas dos olhos.
const cache=new Map();
function textura(id) {
  if(cache.has(id)) return cache.get(id);
  const img=new Image();
  img.src=new URL(id+".jpeg",pasta).href;
  const pronta=img.decode().then(()=>{
    const tela=document.createElement("canvas");
    tela.width=img.naturalWidth;tela.height=img.naturalHeight;
    const ctx=tela.getContext("2d");
    ctx.drawImage(img,0,0);
    const quadro=ctx.getImageData(0,0,tela.width,tela.height);
    const p=quadro.data;
    for(let i=0;i<p.length;i+=4){
      const min=Math.min(p[i],p[i+1],p[i+2]);
      if(min<198) continue;
      const x=i/4%tela.width,y=Math.floor(i/4/tela.width);
      if(id==="madia" ? x>330 && x<554 && y>138 && y<252 : x>300 && x<695 && y>997 && y<1330) continue;
      const max=Math.max(p[i],p[i+1],p[i+2]);
      if(max-min<40){
        const a=Math.max(0,Math.min(1,(242-min)/44));
        p[i+3]=255*a;
        if(a>0) for(let k=i;k<i+3;k++) p[k]=255-(255-p[k])/a;
      }
    }
    ctx.putImageData(quadro,0,0);
    return tela;
  });
  cache.set(id,pronta);return pronta;
}
export const figura = (id,classe="") => `<canvas class="figura-hd ${classe}" data-textura="${id}" width="1024" height="1535" aria-hidden="true"></canvas>`;
export function mostrarFiguras(root) {
  for(const el of root.querySelectorAll("canvas[data-textura]")){
    const id=el.dataset.textura;
    textura(id).then(t=>el.getContext("2d").drawImage(t,0,0)).catch(()=>{
      const img=new Image();img.src=new URL(id+".jpeg",pasta).href; img.className=el.className; img.alt="";el.replaceWith(img);
    });
  }
}

// A camisa coral e o balão de menta estão à frente dos outros três.
// A ordem de saída mantém estes dois na frente até os últimos erros.
const formas=[
  "M580 497 C521 442 512 336 576 282 C615 248 680 244 720 283 C790 352 748 483 616 507 Q623 517 612 525 Q616 547 587 537 L568 528 Q567 515 576 511 Q570 505 580 497Z",
  "M389 511 C253 477 216 335 308 270 C381 219 470 264 490 341 Q510 427 429 500 Q443 503 436 519 Q456 536 417 543 Q390 553 396 531 Q383 524 389 511Z",
  "M489 352 C332 255 353 99 463 41 Q520 22 584 43 C690 113 660 241 539 347 L532 380 L492 379Z",
  "M717 445 Q636 361 649 178 C750 30 951 170 878 317 Q851 379 758 428 L759 460 L719 461 Z",
  "M266 452 Q110 326 137 207 C156 85 337 75 377 176 Q401 306 302 440 L303 452 Z"
];
export const pontos=[[589,529],[418,536],[515,367],[740,450],[272,444]];
export async function vooDaMochila(tela,n){
  tela.dataset.quantidade=String(n);
  const arte=await textura("mochila");
  if(tela.dataset.quantidade!==String(n))return;
  const ctx=tela.getContext("2d");
  ctx.clearRect(0,0,1024,1535);
  if(n===5){ctx.drawImage(arte,0,0);return}
  ctx.drawImage(arte,0,685,1024,850,0,685,1024,850);
  if(!n)return;
  ctx.lineCap="round";
  for(const [x,y] of pontos.slice(0,n)){
    for(const [cor,espessura] of [["#85572a",10],["#dab577",7],["#fff0bc",2]]){
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(498,700);
      ctx.strokeStyle=cor;ctx.lineWidth=espessura;ctx.stroke();
    }
  }
  for(const forma of formas.slice(0,n).reverse()){
    ctx.save();ctx.clip(new Path2D(forma));ctx.drawImage(arte,0,0);ctx.restore();
  }
}
