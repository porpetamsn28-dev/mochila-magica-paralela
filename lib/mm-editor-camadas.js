import { opcoesCamadas, inicialCamadas, validarCamadas, arquivosCamadas } from "./mm-camadas-15-06.js";
const pasta = new URL("../assets/ord-15-06/v1/", import.meta.url).href;
const nomes = {corpo:"Corpo", cabelo:"Penteado", cor:"Cor do cabelo", camisa:"Camisa", colete:"Colete", colar:"Colar", oculos:"Óculos"};
const icones = {corpo:"corpo", cabelo:"penteado", cor:"cor-do-cabelo", camisa:"roupas", colete:"roupas", colar:"acessorios", oculos:"acessorios"};
const nome = s => ({nenhum:"Nenhum",branca:"Branca",bussola:"Bússola",oculos:"Óculos",ambar:"Âmbar"}[s] || s.charAt(0).toUpperCase()+s.slice(1));
const cache = new Map();
function carregar(arquivo) {
  if (!cache.has(arquivo)) cache.set(arquivo, new Promise((resolve,reject)=>{
    const imagem = new Image(); imagem.onload=()=>resolve(imagem); imagem.onerror=()=>reject(new Error(arquivo)); imagem.src=pasta+arquivo;
  }));
  return cache.get(arquivo);
}
export function abrirCamadas(oficina,destino,criacao,guardar,aoAlterar = () => {}) {
  let selecao=validarCamadas(criacao?.roupa) || {...inicialCamadas};
  let aba="corpo", versao=0, pronto=false;
  const el=document.createElement("section");
  el.className="camadas-editor"; el.setAttribute("aria-label","Novas peças do avatar");
  el.innerHTML=`<div class="camadas-preview"><h2>Meu avatar</h2><canvas width="360" height="585" role="img" aria-label="Prévia do avatar"></canvas><output aria-live="polite"></output></div><div class="camadas-painel"><nav aria-label="Escolher parte do avatar"></nav><div class="camadas-opcoes"></div><footer><button type="button" data-voltar><img src="${pasta}icone-voltar.png" alt=""> Oficina anterior</button><button type="button" data-salvar disabled><img src="${pasta}icone-confirmar.png" alt=""> Salvar avatar</button></footer></div>`;
  oficina.append(el);
  const q=s=>el.querySelector(s), canvas=q("canvas"), ctx=canvas.getContext("2d");
  function menu() {
    q("nav").innerHTML=Object.keys(opcoesCamadas).map(k=>`<button type="button" data-aba="${k}" aria-pressed="${aba===k}"><img src="${pasta}icone-${icones[k]}.png" alt="">${nomes[k]}</button>`).join("");
    q(".camadas-opcoes").innerHTML=opcoesCamadas[aba].map(v=>`<button type="button" data-valor="${v}" aria-pressed="${selecao[aba]===v}">${aba==="corpo" ? "Corpo "+v : nome(v)}</button>`).join("");
  }
  async function desenhar() {
    const atual=++versao; pronto=false; q("[data-salvar]").disabled=true; q("output").textContent="Carregando peças…";
    try {
      const imagens=await Promise.all(arquivosCamadas(selecao).map(carregar));
      if (atual!==versao || !el.isConnected) return;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      for (const img of imagens) ctx.drawImage(img,0,0,canvas.width,canvas.height);
      canvas.setAttribute("aria-label", "Avatar: "+Object.entries(selecao).filter(([k])=>k!=="modelo").map(([k,v])=>nomes[k]+" "+nome(v)).join(", "));
      pronto=true; q("[data-salvar]").disabled=false; q("output").textContent="";
    } catch { if (atual===versao) q("output").textContent="Não consegui carregar as peças. Tente outra opção."; }
  }
  el.addEventListener("click",event=>{
    event.stopPropagation(); const b=event.target.closest("button"); if(!b)return;
    if (b.hasAttribute("data-voltar")) {versao++;el.remove();return;}
    if (b.hasAttribute("data-salvar")) {if(pronto && guardar(selecao,canvas.toDataURL("image/webp",.94))) location.assign(destino); else q("output").textContent="Não foi possível salvar o avatar.";return;}
    if (b.dataset.aba) {aba=b.dataset.aba;menu();return;}
    if (b.dataset.valor && opcoesCamadas[aba].includes(b.dataset.valor)) {selecao={...selecao,[aba]:b.dataset.valor};aoAlterar(selecao);menu();desenhar();}
  });
  menu();desenhar();
}
