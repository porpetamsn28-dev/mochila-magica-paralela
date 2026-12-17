import { abrirCamadas } from "./mm-editor-camadas.js";
import { atividadesConcluidas } from "./mm-progresso.js";
import { inicial, paletas, cortes, estaturas, premios, validar, pintar, base, largura, altura } from "./mm-roupas.js";
import { destinoAvatar, guardarCriacao, lerCriacao, lerEscolhasOficina } from "./mm-avatar.js";

const abas={corte:"Cabelo",pele:"Corpo",olhos:"Olhos",camisa:"Blusa",calca:"Calça",item:"Baú"};
const nomes={
  cabelo:["Preto","Castanho","Ruivo","Dourado","Ameixa"],
  pele:["Marfim","Pêssego","Caramelo","Canela","Cacau"],
  olhos:["Castanho","Verde","Azul","Preto"],
  camisa:["Branca","Coral","Amarela","Verde","Azul","Lilás"],
  calca:["Petróleo","Azul","Castanha","Verde","Uva","Grafite"]
};
const desenhos={
  corte:'M4 13C0 4 12 0 16 5Q24 5 21 15L18 10L16 12L12 8Q9 12 4 13ZM5 14Q6 22 12 22T19 14',
  pele:'M12 2a3 3 0 1 0 .01 0M4 10Q12 13 20 10M12 11V15L8 22M12 15L16 22',
  olhos:'M2 12Q12 -2 22 12Q12 26 2 12ZM12 9a3 3 0 1 0 .01 0',
  camisa:'M8 3Q12 8 16 3L22 6 20 12 17 11V21H7V11L4 12 2 6Z',
  calca:'M6 3H18L20 21H14L12 11 10 21H4ZM6 7H18',
  item:'M3 11V8Q3 4 7 4H17Q21 4 21 8V11M3 11H21V20H3ZM10 11V15H14V11M7 5V10M17 5V10',
  volta:'M20 12H4M11 5L4 12 11 19',salvar:'M4 12L9 17 20 6',
  aleatorio:'M3 6H6C12 6 12 18 18 18H21M18 15L21 18 18 21M3 18H6Q8 18 9 16M15 8Q16 6 18 6H21M18 3L21 6 18 9',
  limpar:'M5 8A9 9 0 1 1 4 15M5 3V9H11'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${desenhos[k]}"/></svg>`;
const grupos=Object.keys(abas);
export function telaArmario({ obrigatorio = false } = {}){
  return `<section class="oficina" aria-label="Criar meu avatar">
    <div class="provador">
      ${obrigatorio ? "" : `<a class="voltar" href="#/inicio" aria-label="Voltar ao início">${icon('volta')}</a>`}
      <h1>Meu avatar</h1>
      <canvas width="${largura}" height="${altura}" aria-label="Meu personagem" role="img"></canvas>
      <button data-sorte aria-label="Sortear aparência">${icon('aleatorio')}</button>
      <button data-reset aria-label="Voltar à roupa inicial">${icon('limpar')}</button>
    </div>
    <div class="gaveta">
      <nav aria-label="Partes do avatar">${grupos.map(k=>`<button data-aba="${k}" aria-pressed="false">${icon(k)}${abas[k]}</button>`).join('')}</nav>
      <button type="button" class="mm-novo-editor" data-camadas><img class="mm-icone-1506" src="./assets/ord-15-06/v1/icone-armario.png" alt=""> Experimentar novas peças</button>
      <div class="opcoes"></div>
      <output aria-live="polite">Abrindo o armário…</output>
      <footer>${obrigatorio ? "" : '<button data-cancelar>Voltar</button>'}<button data-salvar disabled>${icon("salvar")} Salvar</button></footer>
    </div>
  </section>`;
}
export function montarArmario(root) {
  const el=root.querySelector('.oficina'), q=s=>el.querySelector(s);
  const status=q('output'), canvas=q('canvas'), ctx=canvas.getContext('2d',{willReadFrequently:true});
  const painel=q('.opcoes');
  const origem=new URLSearchParams(location.hash.split("?")[1]).get("voltar");
  const destino=destinoAvatar(origem);
  const voltar=q('.voltar');
  if(voltar && destino!=="#/inicio"){
    voltar.href=destino;
    voltar.setAttribute('aria-label','Voltar à tela anterior');
  }
  const img=new Image();
  let pronto=false,aba='corte',feitas=atividadesConcluidas().size;
  let roupa=validar(lerEscolhasOficina("classica"),feitas);
  let escolhasCamadas=lerEscolhasOficina("camadas");
  const limpar=()=>{ status.textContent=''; };
  const botao=(k,i,label,html)=>`<button data-grupo="${k}" data-op="${i}" aria-label="${label}" aria-pressed="${roupa[k]===i}">${html}</button>`;
  const cores=k=>`<div class="cores">${paletas[k].map((c,i)=>botao(k,i,nomes[k][i],`<span style="--tinta:${c}"></span>`)).join('')}</div>`;
  function pintarEscolha(){
    if(!pronto)return;
    pintar(ctx,img,roupa);
    canvas.setAttribute('aria-label', [cortes[roupa.corte],"Estatura "+estaturas[roupa.estatura],...Object.keys(paletas).map(k=>k+' '+nomes[k][roupa[k]]),premios[roupa.item]].join(', '));
    for(const b of painel.querySelectorAll('button'))b.setAttribute('aria-pressed',String(roupa[b.dataset.grupo]===Number(b.dataset.op)));
  }
  function mostrar(){
    for(const b of el.querySelectorAll('[data-aba]'))b.setAttribute('aria-pressed',String(aba===b.dataset.aba));
    if(aba==='corte'){
      painel.innerHTML=`<div class="cortes">${cortes.map((s,i)=>botao('corte',i,s,'<canvas width="360" height="294" aria-hidden="true"></canvas>')).join('')}</div>${cores('cabelo')}`;
      if(pronto)painel.querySelectorAll('canvas').forEach((c,i)=>base(c.getContext('2d'),img,i));
    }else if(aba==='pele'){
      painel.innerHTML=`<div class="estaturas" role="group" aria-label="Estatura">${estaturas.map((s,i)=>botao("estatura",i,"Estatura "+s,`<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-linecap="round" stroke-width="2" fill="none"><path d="${desenhos.pele}"/></svg>${s}`)).join("")}</div><div role="group" aria-label="Tom de pele">${cores("pele")}</div>`;
    }else if(aba==='item'){
      painel.innerHTML=`<div class="itens">${premios.map((s,i)=>botao('item',i,i>feitas?s+' bloqueado':s,`<b aria-hidden="true">${i>feitas?'🔒':['∅','👓','🧣','🏅'][i]}</b>${i?s:"Tirar"}`)).join('')}</div>`;
      status.textContent=feitas>=3?'Baú completo!':`${feitas} de 3 missões • Complete atividades diferentes.`;
    }else{
      const titulo={olhos:'Cor dos olhos',camisa:'Cor da camiseta',calca:'Cor da calça'};
      painel.innerHTML=`<strong>${titulo[aba]}</strong>${cores(aba)}`;
    }
    pintarEscolha();
  }
  img.onload=()=>{pronto=true;limpar();mostrar();q('[data-salvar]').disabled=false};
  img.onerror=()=>{status.textContent='A imagem não abriu. Toque para tentar de novo.';status.onclick=()=>{status.onclick=null;img.src=img.src}};
  img.src=new URL('../assets/armario/inicio.webp',import.meta.url).href;
  function clicar(e) {
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-camadas')){
      abrirCamadas(el, destino, {roupa:escolhasCamadas},
        (pecas,src)=>guardarCriacao(pecas,src,{classica:roupa}),
        pecas=>{escolhasCamadas=pecas}); return;
    }
    if(b.hasAttribute('data-cancelar')){location.assign(destino);return}
    if(!pronto)return;
    limpar();
    if(b.dataset.aba){aba=b.dataset.aba;mostrar();return}
    if(b.hasAttribute('data-salvar')){
      if(!guardarCriacao(roupa,canvas.toDataURL('image/webp',.94),{camadas:escolhasCamadas})){
        status.textContent="Sem espaço para salvar. Libere espaço no navegador.";return;
      }
      location.assign(destino);return;
    }
    if(b.hasAttribute('data-sorte')){
      for(const [k,p] of Object.entries({...paletas,corte:cortes,estatura:estaturas}))roupa[k]=Math.floor(Math.random()*p.length);
    }else if(b.hasAttribute('data-reset')) roupa={...inicial};
    else if(b.dataset.grupo){
      const k=b.dataset.grupo,i=Number(b.dataset.op);
      if(k==='item' && i>feitas){
        const n=i-feitas;
        status.textContent=`${premios[i]} • Complete mais ${n} ${n===1?'atividade':'atividades diferentes'}.`;return;
      }
      roupa[k]=i;
    }
    pintarEscolha();
  }
  el.addEventListener('click',clicar);
  const atualizar=()=>{feitas=atividadesConcluidas().size;roupa=validar(roupa,feitas);mostrar()};
  window.addEventListener('storage',atualizar);
  window.addEventListener('mm-progresso',atualizar);
  return ()=>{img.onload=img.onerror=null;el.removeEventListener('click',clicar);window.removeEventListener('storage',atualizar);window.removeEventListener('mm-progresso',atualizar)};
}
