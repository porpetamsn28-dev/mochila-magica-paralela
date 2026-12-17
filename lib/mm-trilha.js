import { casasV02 } from "./mm-trilha-v02-coord.js";
import { prepararEfeitoOrd020, tocarEfeitoOrd020 } from "./mm-audio-ord020.js";
import { falarJessica } from "./mm-jessica.js";
import { camera, percorrer, posicionar } from "./mm-saltos.js";
import { iconMateria } from "./mm-icones.js";
import { ANOS,MATERIAS } from "../data.js";
import { avatarPorId,lerAvatar,lerCriacao } from "./mm-avatar.js";
import { concluirAtividade } from "./mm-progresso.js";
import { alinharAoTabuleiro } from "../assets/jogos/trilha-tabuleiro.js";
import { CASAS,criarPartida,iniciarVez,passarVez,girarRoleta,tetoDaRoleta,jogadorDaVez,responder,usarLupa,iniciarCharada,responderCharada,continuarCharada,buscarCharada } from "../assets/jogos/trilha-motor.js";

const base="./assets/ord-mm-017/v01/";
const roda=base+"tabuleiro/roleta-1-a-6.png";
const mapaSrc="./assets/ord-mm-017/v02/tabuleiro-40-casas.png";
const visual="./assets/ord-15-06/trilha-v02/";
const bots=["coelho","sapo","panda"];
const zoom=2;
const chave="mm-trilha-local-v1";
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
export function discoRoleta(teto){
  if(teto===4) return `<span class="tr-disco" aria-hidden="true"><img alt="" src="${visual}roleta.png"></span>`;
  const cores=["#ffc347","#99d9ff","#97e6be","#ff9b78","#bfa7ff","#ffe299"];
  const setor=360/teto;
  const fatias=cores.slice(0,teto).map((cor,i)=>cor+" "+i*setor+"deg "+(i+1)*setor+"deg");
  const numeros=fatias.map((_,i)=>{
    const a=i*2*Math.PI/teto;
    return `<span style="left:${50+35*Math.sin(a)}%;top:${50-35*Math.cos(a)}%">${i+1}</span>`;
  });
  return `<span class="tr-disco" aria-hidden="true"><img alt="" src="${roda}"><span class="tr-setores" style="background:conic-gradient(from ${-setor/2}deg,${fatias.join(',')})">${numeros.join("")}</span></span>`;
}
function ler(){
  try {
    const p=JSON.parse(localStorage.getItem(chave));
    if(p?.versao===1 && p.etapa!=="tesouro" && p.tabuleiro?.length===40 &&
       ANOS.some(a=>p.ano===a.id) && MATERIAS.some(m=>m.id===p.materia) &&
       [1,4].includes(p.jogadores?.length) && p.vez >= 0 && p.vez < p.jogadores.length && p.jogadores.every(j=>avatarPorId(j.avatar))) return p;
  } catch {}
  return null;
}
function gravar(p){
  try {localStorage.setItem(chave,JSON.stringify(p));return true}
  catch{return false}
}
export function bancoTrilha(lista){
  if(!Array.isArray(lista)||!lista.length||!lista.every(q=>q.id&&q.texto&&q.opcoes?.length===3&&q.opcoes[q.correta]))throw Error("Banco inválido");
  const b=new Map(lista.map(q=>[q.id,q]));
  if(b.size!==lista.length)throw Error("Perguntas repetidas");
  return b;
}
const foto=id=>avatarPorId(id)?.src;
const botao=(a,t)=>`<button class="console-control" data-trilha="${a}">${t}</button>`;
export function telaTrilha(){
  return `<section class="page trilha-mm">
    <header><a class="back" href="#/jogos">← Jogos</a><h1>Trilha do Tesouro</h1></header>
    <div class="tr-conteudo"></div></section>`;
}
export function montarTrilha(root,controles,query=new URLSearchParams()){
  const host=root.querySelector(".tr-conteudo");
  let p,banco,ocupado=false;
  const efeito = (nome, comFala = false) => {
    if (!host.isConnected || !/^#\/trilha(?:\?|$)/.test(location.hash)) return;
    tocarEfeitoOrd020(nome, controles.effectsEnabled,
      {volume: comFala && controles.autoRead() ? 0.10 : 0.35});
  };
  function cartaSeAindaAberta(id) {
    setTimeout(()=>{if(host.isConnected && p?.etapa === "charada" && p.charada?.id === id) efeito("carta-pergunta");}, 520);
  }
  const salvo=ler(), criacao=lerCriacao(), solo=lerAvatar();
  const escolha=(grupo,valor,rotulo,img,ativa)=>`<button data-${grupo}="${valor}" aria-pressed="${ativa}" class="chip"><img src="${img}" alt="">${rotulo}</button>`;
  let ano=ANOS.find(a=>a.id===Number(query.get("ano")))?.id || salvo?.ano || 1;
  let materia=MATERIAS.find(m=>m.id===query.get("mat"))?.id || salvo?.materia || "portugues";
  host.innerHTML=`<div class="tr-selecao">
    <div class="tr-previa">
      <img src="${mapaSrc}" alt="Trilha de 40 casas até o tesouro">
      <img class="tr-inicio" src="${esc(foto(solo.id))}" alt="">
    </div>
    <div class="tr-perfil">
      <a class="back" href="#/avatar?voltar=trilha">${criacao?"Editar":"Criar"} avatar</a>
    </div>
    <div class="tr-anos" role="group" aria-label="Ano">${ANOS.map(a=>escolha("ano",a.id,a.ano,"./assets/ord-mm-015/v01/anos/0"+a.id+"-ano-"+a.id+".png",ano===a.id)).join("")}</div>
    <div class="tr-mats" role="group" aria-label="Matéria">${MATERIAS.map(m=>escolha("materia",m.id,m.nome,iconMateria(m.id),materia===m.id)).join("")}</div>
    <div class="tr-botoes">${salvo?botao("retomar","Continuar"):""}${botao("iniciar",salvo?"Nova partida":"Começar")}</div>
    <div role="status"></div></div>`;
  async function iniciar(retomar){
    ocupado=true;
    const status=host.querySelector('[role=status]');
    status.textContent="Carregando…";
    const y=retomar?salvo.ano:ano,m=retomar?salvo.materia:materia;
    try{
      const res=await fetch("./assets/jogos/perguntas/"+y+"-"+m+".json");
      if(!res.ok)throw Error();
      banco=bancoTrilha(await res.json());
      if(!host.isConnected)return;
      if(retomar && (!salvo.baralho.every(id=>banco.has(id))||salvo.pergunta&&!banco.has(salvo.pergunta.id)))throw Error();
      if(retomar && salvo.etapa==="charada" && !buscarCharada(salvo.ano,salvo.charada?.id))throw Error();
      p=retomar?salvo:criarPartida(y,m,[solo.id,...bots],banco);
      if(retomar) p.jogadores[0].avatar=solo.id;
      // Partidas antigas podem estar paradas em uma missão de autodeclaração.
      if(retomar && p.etapa==="fala" && p.pendencia?.texto?.startsWith("A resposta era")) {
        const resposta=p.pendencia.texto.match(/«([^»]+)»/)?.[1];
        p.mensagem=resposta?`Não foi dessa vez! A resposta correta é ${resposta}.`:p.pendencia.texto;
        p.pendencia={};
        p.resultadoCharada={acertou:false};
        p.etapa="resultado-charada";
      } else if(retomar && ["presente","desafio","fala"].includes(p.etapa)) iniciarCharada(p,p.pendencia || {});
      if(!retomar)iniciarVez(p,banco);
      montarMapa();
      if (["pergunta","charada"].includes(p.etapa)) efeito("carta-pergunta");
      atualizar();
    }catch{status.textContent="Não consegui abrir a partida. Tente de novo."}
    finally{ocupado=false}
  }
  let casas,pecas,mapa,acoes,ampliado=false;
  function montarMapa(){
    host.innerHTML=`<div class="tr-cena-v02"><div class="tr-placar"></div>
      <div class="tr-faixa" role="group" aria-label="Mapa com 40 casas"><div class="tr-mapa">
        <img class="tr-fundo" src="${visual}floresta.jpg" alt="">
        <img class="tr-fundo" src="${visual}caminho.png" alt="">
        <img class="tr-bau-v02" src="${visual}bau.png" alt="Tesouro">
        ${p.tabuleiro.map(({tipo},i)=>`<span class="tr-casa" style="left:${casasV02[i][0]*100}%;top:${casasV02[i][1]*100}%" aria-label="Casa ${i+1}, ${CASAS[tipo][1]}"><img src="${visual}${["pergunta","largada"].includes(tipo)?"pedra":"especial"}.png" alt=""><b>${i+1}</b></span>`).join("")}
        ${p.jogadores.map((j,i)=>`<img class="tr-peca" src="${esc(i?visual+j.avatar+".png":foto(j.avatar))}" alt="${esc(avatarPorId(j.avatar).nome)}">`).join("")}
      </div></div><div class="tr-roleta-v02"></div>
      <button class="console-control tr-zoom" data-trilha="zoom" aria-pressed="false">Ampliar</button>
      <img class="tr-madia-v02" src="${visual}madia.png" alt="">
      <div class="tr-acoes mm-glass" aria-live="polite"></div><small class="tr-salvar"></small></div>`;
    casas=host.querySelectorAll(".tr-casa");
    pecas=host.querySelectorAll(".tr-peca");
    mapa=host.querySelector(".tr-mapa");
    acoes=host.querySelector(".tr-acoes");
  }
  function ponto(i,casa){
    const pos=casas[casa];
    const grupo=p.jogadores.map((j,k)=>k===i||j.casa===casa?k:-1).filter(k=>k>=0);
    const centro=parseFloat(pos.style.left)/100, indice=grupo.indexOf(i);
    const dx=grupo.length>1 ? (indice%2 ? .025 : -.025) : 0;
    const dy=grupo.length>2 && indice>=2 ? -.028 : 0;
    return {x:Math.max(.04,Math.min(.96,centro+dx)), y:parseFloat(pos.style.top)/100+dy};
  }
  function mostrarMapa(){
    p.jogadores.forEach((j,i)=>{
      posicionar(pecas[i],ponto(i,j.casa));
      pecas[i].style.zIndex=i===p.vez?"4":"2";
    });
    camera(mapa,ponto(p.vez,jogadorDaVez(p).casa),ampliado?zoom:1);
    const b=host.querySelector(".tr-zoom");
    b.textContent=ampliado?"Ver tudo":"Ampliar";
    b.setAttribute("aria-pressed",String(ampliado));
  }
  async function caminhar(inicio){
    const fim=jogadorDaVez(p).casa;
    if(fim===inicio)return;
    const passo=Math.sign(fim-inicio);
    const caminho=Array.from({length:Math.abs(fim-inicio)+1},(_,i)=>ponto(p.vez,inicio+i*passo));
    await percorrer({mapa,peca:pecas[p.vez],caminho,zoom,ampliado,reduzir:controles.isReduced,aoPasso:()=>tocarEfeitoOrd020("passo",controles.effectsEnabled)});
  }
  function atualizar(){
    const atual=jogadorDaVez(p),t=p.etapa;
    host.querySelector(".tr-salvar").textContent=gravar(p)?"":"Progresso só nesta aba.";
    host.querySelector(".tr-placar").innerHTML=p.jogadores.map((j,i)=>`<span class="mm-glass" aria-current="${i===p.vez}"><img src="${esc(i?visual+j.avatar+".png":foto(j.avatar))}" alt="${esc(avatarPorId(j.avatar).nome)}">${j.casa+1}/40</span>`).join("");
    mostrarMapa();
    let texto=p.mensagem,op="";
    if(t==="pergunta"){
      const q=banco.get(p.pergunta.id);
      texto=q.texto;
      op=p.pergunta.ordem.filter(i=>p.escondida!==i).map(i=>botao("op"+i,esc(q.opcoes[i]))).join("");
      if(atual.lupa>0&&p.escondida===null)op+=botao("lupa","Usar lupa");
    }else if(t==="charada"){
      const q=buscarCharada(p.ano,p.charada.id);
      texto=q.texto;
      op=p.charada.ordem.map(i=>botao("charada"+i,esc(q.opcoes[i]))).join("");
    }else if(t==="resultado-charada"){
      op=botao("continuar-charada","Continuar →");
    }else if(t==="girar"){
      texto="Gire de 1 a "+tetoDaRoleta(atual);
      op=`<button data-trilha="giro" aria-label="Girar roleta" class="console-control tr-girar-v02">Girar</button>`;
    }else if(t==="passar"){
      op=botao("passar","Continuar →");
    }else if(t==="tesouro"){
      if(p.vez===0) concluirAtividade("trilha:"+p.ano+":"+p.materia,3);
      op=botao("fim","Jogar de novo")+'<a class="back" href="#/jogos">Jogos</a>';
    }
    host.querySelector(".tr-roleta-v02").innerHTML=`<div class="tr-roda">${discoRoleta(tetoDaRoleta(atual))}<b>${p.roleta?.valor || "↻"}</b></div>`;
    const avisoInicial=t==="pergunta" && p.pergunta.saida
      ? `<p>Desafio inicial! Responda esta pergunta para começar o jogo.</p>` : "";
    const avisoRecuperacao=t==="charada" && p.pendencia?.recuperacao
      ? `<p><strong>Charada de recuperação</strong> da Mádia. A resposta anterior era ${esc(p.pendencia.respostaAnterior)}.</p>` : "";
    acoes.innerHTML=`<small>${t==="tesouro"?"Chegada":p.vez===0?"Sua vez":"Vez de "+avatarPorId(atual.avatar).nome}${p.roleta?" · Giro "+p.roleta.valor:""}</small>${avisoInicial}${avisoRecuperacao}
      <h2 tabindex="-1">${t === "charada" ? '<img class="mm-icone-1506" src="./assets/ord-15-06/v1/icone-charada.png" alt="">' : ""}${esc(texto)}</h2><div class="tr-botoes">${op}</div>`;
    acoes.querySelector("h2").focus({preventScroll:true});
    const fala = t === "girar" && p.mensagem.startsWith("Você abriu a largada") ? "largada"
      : t === "girar" && p.mensagem.startsWith("Gire a roleta para sair") ? "sair"
      : t === "girar" && p.evento?.tipo === "gira" && p.mensagem.startsWith("Gira de novo") ? "giroExtra"
      : t === "passar" && p.mensagem.startsWith("Você acertou") ? "acertoTrilha"
      : t === "passar" && p.mensagem.startsWith("Presente recebido") ? "missao"
      : t === "resultado-charada" && p.resultadoCharada?.acertou === false ? "incentivo"
      : null;
    if (fala && p.vez===0) falarJessica(fala, controles.autoRead);
    if(p.vez>0 && t!=="tesouro") agendarBot();
  }
  let botTimer;
  function agendarBot(){
    clearTimeout(botTimer);
    botTimer=setTimeout(async()=>{
      if(!host.isConnected || ocupado || !p || p.vez===0 || p.etapa==="tesouro")return;
      if(p.etapa==="pergunta") responder(p,banco,banco.get(p.pergunta.id).correta);
      else if(p.etapa==="charada") responderCharada(p,buscarCharada(p.ano,p.charada.id).correta);
      else if(p.etapa==="resultado-charada") {const antes=jogadorDaVez(p).casa;continuarCharada(p);if(jogadorDaVez(p).casa!==antes){ocupado=true;try{await caminhar(antes)}finally{ocupado=false}}}
      else if(p.etapa==="girar"){await giro();return;}
      else if(p.etapa==="passar"){passarVez(p,banco);iniciarVez(p,banco);}
      else if(p.etapa==="pronto")iniciarVez(p,banco);
      if(host.isConnected)atualizar();
    },controles.isReduced()?200:1000);
  }
  async function giro(){
    ocupado=true;
    if (!controles.isReduced()) prepararEfeitoOrd020("passo",controles.effectsEnabled);
    tocarEfeitoOrd020("roleta",controles.effectsEnabled);
    const inicio=jogadorDaVez(p).casa;
    girarRoleta(p,banco);
    gravar(p);
    try{
      const bot=host.querySelector(".tr-roleta-v02 .tr-roda");
      bot.querySelector("b").textContent=p.roleta.valor;
      if(!controles.isReduced()&&bot.animate){
        bot.disabled=true;
        await bot.querySelector(".tr-disco").animate([{transform:"rotate(0deg)"},{transform:"rotate("+(720-360/p.roleta.teto*(p.roleta.valor-1))+"deg)"}],{duration:800,easing:"ease-out",fill:"forwards"}).finished;
        for(const n of bot.querySelectorAll(".tr-setores span")){
          n.style.rotate=360/p.roleta.teto*(p.roleta.valor-1)+"deg";
        }
      }
      await caminhar(inicio);
    }finally{
      ocupado=false;
      if(host.isConnected){
        if(p.etapa === "tesouro") efeito("vitoria-bau");
        else if(["pergunta","charada"].includes(p.etapa)) efeito("carta-pergunta");
        atualizar();
      }
    }
  }
  host.onclick=async ev=>{
    const b=ev.target.closest("button");if(!b||ocupado || (p && p.vez>0 && !["zoom"].includes(b.dataset.trilha)))return;
    window.MMExperiencia?.stopVoice();
    for(const k of ["ano","materia"])if(b.dataset[k]){
      if(k==="ano")ano=Number(b.dataset[k]);else materia=b.dataset[k];
      for(const item of b.parentElement.children)item.setAttribute("aria-pressed",String(item===b));
      return;
    }
    const a=b.dataset.trilha;
    if(a==="zoom"){ampliado=!ampliado;mostrarMapa();return}
    if(a==="retomar"||a==="iniciar")return iniciar(a==="retomar");
    if(a==="fim")return montarTrilha(root,controles);
    if(a==="giro")return giro();
    if(a==="passar"){
      passarVez(p,banco);iniciarVez(p,banco);
      if (["pergunta","charada"].includes(p.etapa)) efeito("carta-pergunta");
    }
    else if(a==="lupa")usarLupa(p,banco);
    else if(a.startsWith("op")){
      const correta = banco.get(p.pergunta?.id)?.correta === Number(a.slice(2));
      responder(p,banco,Number(a.slice(2)));
      efeito(correta ? "acerto" : "erro-suave", correta);
      if (!correta && p.etapa === "charada") cartaSeAindaAberta(p.charada.id);
    }
    else if(a.startsWith("charada")){
      responderCharada(p,Number(a.slice(7)));
      if(p.etapa === "resultado-charada") efeito(p.resultadoCharada.acertou ? "acerto" : "erro-suave", !p.resultadoCharada.acertou);
    }
    else if(a==="continuar-charada") {
      if (!controles.isReduced()) prepararEfeitoOrd020("passo",controles.effectsEnabled);
      const inicio=jogadorDaVez(p).casa;
      const recebeu=Boolean(p.resultadoCharada?.acertou && p.pendencia?.premio);
      continuarCharada(p);
      if(jogadorDaVez(p).casa!==inicio){
        ocupado=true;
        gravar(p);
        try{await caminhar(inicio)}
        finally{ocupado=false;if(host.isConnected){
          if(p.etapa === "tesouro") efeito("vitoria-bau");
          else if(recebeu) efeito("presente-bonus",true);
          atualizar();
        }}
        return;
      }
      if(p.etapa === "tesouro") efeito("vitoria-bau");
      else if(recebeu) efeito("presente-bonus",true);
    }
    atualizar();
  };
}
