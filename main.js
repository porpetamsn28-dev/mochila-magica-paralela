import { iconMateria } from "./lib/mm-icones.js";
import { montarTrilha, telaTrilha } from "./lib/mm-trilha.js";
import { arteClareira, conectarClareira } from "./lib/mm-clareira.js";
import {
  ANOS,
  HABILIDADES,
  MATERIAS,
  PALAVRA_SECRETA_HREF,
  quizHref,
  seloAtividades,
} from "./data.js";
import {
  connectConsole, connectConsoleStars, connectParallax,
} from "./lib/mm-console.js";
import { acompanharCenario, atualizarCenario, figura, mostrarFiguras } from "./lib/mm-conhecimento.js";
import { acompanharProgresso, concluirAtividade } from "./lib/mm-progresso.js";
import { criarRotaJogo, rotaPalavra, rotaTabuleiro, TABULEIRO_HREF } from "./lib/mm-jogo-rota.js";

import {
  acompanharAvatar,
  avatarPorId,
  catalogoAvatar, opcoesDeEquipe, protagonista,
  escolherAvatar,
  lerAvatar,
  primeiraVisita,
} from "./lib/mm-avatar.js";
import { telaArmario, montarArmario } from "./lib/mm-armario.js";
import { markupCatalogoPecas } from "./lib/mm-pecas.js";
import {
  avancarTurno,
  criarSessao,
  limparSessao,
  lerSessao,
  markupPlacar,
  nomeSeguro,
  placar,
  somarPontos,
  sugerirElenco,
} from "./lib/mm-multiplayer.js";
import { totalDoAno, porMateria, porHabilidade, habilidadesPalavra, abrirDoCatalogo } from "./catalogo.js";

const ICON = (name) => `./assets/icones/${name}`;
const ILLUST = (name) => `./assets/ilustracoes-b/${name}`;
const AUDIO = (key) => `./assets/audios/${key}.mp3`;
const iconAno = id => `./assets/ord-mm-015/v01/anos/0${id}-ano-${id}.png`;
const nomesHabilidades = {misterio:"10-misterio-dos-numeros",detetive:"11-detetive-de-pistas",missao:"12-missao-possivel",aguia:"13-mente-de-aguia",planos:"14-mestre-dos-planos",caminhos:"15-explorador-de-caminhos",codigo:"16-codigo-secreto",robos:"17-comandante-de-robos"};
const iconHabilidade = h => nomesHabilidades[h.id] ? "./assets/ord-mm-014/v01/habilidades/"+nomesHabilidades[h.id]+".png" : ICON(h.icone);

const AUDIO_APPROVED = "./assets/ord-ps-007/v01/audio/";
const MIDIA004 = "./assets/ord-build-004/";
const VOZ004 = `${MIDIA004}vozes/`;
const root = document.getElementById("app-root");
const app = root.closest(".app");
const toastEl = document.getElementById("toast");
let currentAudio = null;
let playToken = 0;
acompanharCenario();
let midiaClareira;
let disposeAvatarUi = () => {};
let disposeMultiplayerUi = () => {};

function textoAvatar(perfil) {
  return perfil.personalizado ? "Meu avatar" : "Criar avatar";
}

function syncAvatarChip(perfil = lerAvatar()) {
  const img = document.querySelector("[data-avatar-chip-img]");
  const nome = document.querySelector("[data-avatar-chip-name]");
  const chip = document.querySelector("[data-avatar-chip]");
  if (img) img.src = perfil.src;
  if (nome) nome.textContent = textoAvatar(perfil);
  if (chip) chip.setAttribute("aria-label", `${textoAvatar(perfil)}. Personagem atual: ${perfil.nome}`);
}
acompanharAvatar(syncAvatarChip);
syncAvatarChip();

/** API limpa para Lobby e jogos (iframe / console). */
window.MMAvatar = Object.freeze({
  ler: lerAvatar,
  escolher: escolherAvatar,
  get lista() { return catalogoAvatar(); },
  acompanhar: acompanharAvatar,
});
window.MMMultiplayer = Object.freeze({
  ler: lerSessao,
  criar: criarSessao,
  avancar: avancarTurno,
  limpar: limparSessao,
  placar,
  somarPontos,
});

const consoleControls = connectConsole({
  onSoundChange(voiceEnabled) {
    if (!voiceEnabled) {
      stopAudio();
      window.MMExperiencia?.stopVoice();
    }
  },
  onMotionChange() {

    midiaClareira?.sync();

  },
});
connectConsoleStars(document.querySelector("[data-console-score]"));
connectParallax(root, consoleControls.isReduced);
let rotaVisivel = "";
let voltaJogo = "#/jogos";
let voltarNoHistorico = false;
const posicoes = new Map();
const jogo = criarRotaJogo({
  controles: consoleControls,
  aoAbrir() {
    if (!app.hidden) posicoes.set(rotaVisivel, window.scrollY);
    app.hidden = true;
    midiaClareira?.dispose();
    midiaClareira = undefined;
    stopAudio();
    window.MMExperiencia?.stopVoice();
  },
  aoFalhar() {
    showToast("Não foi possível abrir Palavra Secreta. Tente de novo.");
    location.replace(voltaJogo);
  },
  aoVoltar() {
    if (voltarNoHistorico) history.back();
    else location.hash = voltaJogo;
  },
});
/** Um detalhe aberto por vez no carrossel de anos. */
function connectAnoCarousel(scope) {
  const track = scope.querySelector("[data-ano-carousel]");
  if (!track) return;
  track.addEventListener("toggle", (e) => {
    const opened = e.target;
    if (!(opened instanceof HTMLDetailsElement) || !opened.open) return;
    if (!opened.classList.contains("mm-ano-mais")) return;
    for (const other of track.querySelectorAll("details.mm-ano-mais[open]")) {
      if (other !== opened) other.open = false;
    }
  }, true);
}

/** Todos os áudios da pasta (83). Catálogo de conferência. */
const ALL_AUDIOS = [
  "ano.cartao.breve.rodape",
  "ano.cartao.conteudo.texto",
  "ano.cartao.conteudo.titulo",
  "ano.cartao.exercicios.texto",
  "ano.cartao.exercicios.titulo",
  "ano.cartao.quiz.texto",
  "ano.cartao.quiz.titulo",
  "ano.filtro.todas",
  "ano.jogo.botao",
  "ano.jogo.texto",
  "ano.jogo.titulo",
  "ano.secao.ciencias",
  "ano.secao.geografia",
  "ano.secao.historia",
  "ano.secao.ingles",
  "ano.secao.jogos",
  "ano.secao.matematica",
  "ano.secao.portugues",
  "ano.voltar",
  "cartao.abrir",
  "cartao.amanha",
  "cartao.bloqueado",
  "cartao.concluido",
  "cartao.hoje",
  "cartao.novo",
  "dia.fim.apoio",
  "dia.fim.mochila",
  "dia.fim.titulo",
  "habilidade.codigo_secreto.frase",
  "habilidade.codigo_secreto.titulo",
  "habilidade.comandante_robos.frase",
  "habilidade.comandante_robos.titulo",
  "habilidade.detetive_pistas.frase",
  "habilidade.detetive_pistas.titulo",
  "habilidade.explorador_caminhos.frase",
  "habilidade.explorador_caminhos.titulo",
  "habilidade.mente_aguia.frase",
  "habilidade.mente_aguia.titulo",
  "habilidade.mestre_planos.frase",
  "habilidade.mestre_planos.titulo",
  "habilidade.missao_possivel.frase",
  "habilidade.missao_possivel.titulo",
  "habilidade.misterio_numeros.frase",
  "habilidade.misterio_numeros.titulo",
  "modulo.bloqueado.amanha",
  "modulo.bloqueado.amanha_apoio",
  "modulo.bloqueado.apoio",
  "modulo.fim.apoio",
  "modulo.fim.proximo",
  "modulo.fim.repetir",
  "modulo.fim.titulo",
  "modulo.fim.voltar",
  "sistema.anos.1.ano",
  "sistema.anos.1.frase",
  "sistema.anos.1.titulo",
  "sistema.anos.2.ano",
  "sistema.anos.2.frase",
  "sistema.anos.2.titulo",
  "sistema.anos.3.ano",
  "sistema.anos.3.frase",
  "sistema.anos.3.titulo",
  "sistema.anos.4.ano",
  "sistema.anos.4.frase",
  "sistema.anos.4.titulo",
  "sistema.anos.5.ano",
  "sistema.anos.5.frase",
  "sistema.anos.5.titulo",
  "sistema.anos.selo.breve",
  "sistema.anos.sub",
  "sistema.anos.titulo",
  "sistema.inicio.anos.titulo",
  "sistema.inicio.anos.titulo_crianca",
  "sistema.inicio.apoio",
  "sistema.inicio.cartao1.botao",
  "sistema.inicio.cartao1.texto",
  "sistema.inicio.cartao1.titulo",
  "sistema.inicio.cartao2.texto",
  "sistema.inicio.cartao2.titulo",
  "sistema.inicio.cartao3.botao",
  "sistema.inicio.cartao3.texto",
  "sistema.inicio.cartao3.titulo",
  "sistema.inicio.explorar.titulo",
  "sistema.inicio.sub",
];

const HAB_AUDIO = {
  misterio: "misterio_numeros",
  detetive: "detetive_pistas",
  missao: "missao_possivel",
  aguia: "mente_aguia",
  planos: "mestre_planos",
  caminhos: "explorador_caminhos",
  codigo: "codigo_secreto",
  robos: "comandante_robos",
};

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

function speakBtn(key, label = "Ouvir") {
  // UX: áudio no clique do cartão — sem botãozinho ♪ na UI.
  return "";
}

function stopAudio() {
  playToken += 1;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
}

/** Toca uma ou várias frases em sequência (guia: um áudio por vez). */
function playSequence(keys) {
  if (!consoleControls.voiceEnabled()) return;
  window.MMExperiencia?.unlock();
  window.MMExperiencia?.stopVoice();
  stopAudio();
  const list = (Array.isArray(keys) ? keys : String(keys || "").split(","))
    .map((k) => String(k || "").trim())
    .filter(Boolean);
  if (!list.length) return;
  const token = ++playToken;
  let i = 0;

  const next = () => {
    if (token !== playToken) return;
    if (i >= list.length) {
      currentAudio = null;
      return;
    }
    const key = list[i++];
    const audio = new Audio(AUDIO(key));
    currentAudio = audio;
    audio.addEventListener("ended", next);
    audio.addEventListener("error", next);
    audio.play().catch(() => {
      showToast(`Áudio indisponível: ${key}`);
      next();
    });
  };
  next();
}

function playAttr(el) {
  const raw = el?.getAttribute("data-play");
  if (!raw) return;
  playSequence(raw);
}

function bumpMotion(el) {
  if (!el || consoleControls.isReduced()) return;
  el.classList.add("mm-pop");
  setTimeout(() => el.classList.remove("mm-pop"), 380);
}

function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, "") || "inicio";
  const [path, query = ""] = raw.split("?");
  const [page, param] = path.split("/");
  return { page, param, query: new URLSearchParams(query) };
}

function setNav(page) {
  const map = {
    ano: "anos",
    habilidade: "habilidades",
    limite: "inicio",
    "fim-modulo": "inicio",
    "pais-modulos": "inicio",
    login: "inicio",
    audios: "inicio",
    atividade: "anos",
    avatar: "inicio",
    pecas: "jogos", personagens: "jogos",
    multiplayer: "jogos",
  };
  const current = map[page] || page;
  for (const a of document.querySelectorAll(".nav a")) {
    const target = a.getAttribute("data-page");
    if (target === current) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
}

function iconSq(src, bg, size = "") {
  return `<span class="icon-sq ${size}" style="background:${bg}"><img src="${src}" alt="" /></span>`;
}

/** Ícone RGBA sem caixa bege/preta — para trilha dos anos. */
function iconRgba(src, size = "") {
  return `<span class="icon-sq mm-icon-rgba ${size}"><img src="${src}" alt="" /></span>`;
}

function playData(keys) {
  return keys?.length ? `data-play="${keys.filter(Boolean).join(",")}"` : "";
}

/** Card clicável: toca o áudio do cartão (guia) e navega se tiver destino. */
function tile(opts) {
  const { go, href, action, style, body, play, depth, label } = opts;
  const attrs = [
    `class="tile"`,
    depth ? "data-console-depth" : "",
    style ? `style="${style}"` : "",
    go ? `data-go="${go}"` : "",
    href ? `data-href="${href}"` : "",
    action ? `data-action="${action}"` : "",
    label ? `aria-label="${label}"` : "",
    playData(play),
    `role="button"`,
    `tabindex="0"`,
  ]
    .filter(Boolean)
    .join(" ");
  return `<article ${attrs}>${body}</article>`;
}

function atividadeUrl({ tipo, titulo, anoId, materia, back }) {
  const q = new URLSearchParams({
    titulo: titulo || "",
    ano: String(anoId || ""),
    mat: materia || "",
    back: back || "#/inicio",
  });
  return `#/atividade/${tipo}?${q.toString()}`;
}

function palavraSecretaUrl({ anoId, materia } = {}) {
  const q = new URLSearchParams();
  if (anoId) q.set("ano", String(anoId));
  if (materia) q.set("materia", materia);
  const qs = q.toString();
  return qs ? `${rotaPalavra}?${qs}` : rotaPalavra;
}

function tabuleiroUrl({ anoId } = {}) {
  const q = new URLSearchParams();
  if (anoId) q.set("ano", String(anoId));
  if (anoId) q.set("back", `../index.html#/ano/${anoId}`);
  const qs = q.toString();
  return qs ? `${rotaTabuleiro}?${qs}` : rotaTabuleiro;
}

function solidoPlanoUrl(anoId) {
  const quizAno = 3; // HTML jogável vive em assets/quizzes/3/
  return quizHref(quizAno, "Do sólido ao plano", "solido-plano", `#/ano/${anoId}`);
}

function tipoAudioKeys(tipo) {
  if (tipo === "ejercicios" || tipo === "exercicios" || tipo === "atividade") {
    return ["ano.cartao.exercicios.titulo", "ano.cartao.exercicios.texto"];
  }
  if (tipo === "descubra" || tipo === "conteudo") {
    return ["ano.cartao.conteudo.titulo", "ano.cartao.conteudo.texto"];
  }
  return ["ano.cartao.quiz.titulo", "ano.cartao.quiz.texto"];
}

function cardPlayKeys(c) {
  if (!c.ativo) {
    return ["ano.cartao.breve.rodape"];
  }
  if (c.estado === "amanha") {
    return ["cartao.amanha", "modulo.bloqueado.amanha", "modulo.bloqueado.amanha_apoio"];
  }
  if (c.estado === "logo") {
    return ["cartao.bloqueado", "modulo.bloqueado.apoio"];
  }
  const tipo = c.key || (c.tag === "atividade" ? "descubra" : "quiz");
  const base = tipoAudioKeys(tipo);
  if (c.estado === "hoje") return ["cartao.hoje", "cartao.abrir", ...base];
  if (c.estado === "concluido") return ["cartao.concluido", "cartao.abrir", ...base];
  return ["cartao.abrir", ...base];
}

function renderAnoCarousel() {
  return ANOS.map(
    (a) => `
    <article class="mm-ano-card mm-glass" data-ano-card>
      <a class="mm-ano-hit" href="#/ano/${a.id}" aria-label="Abrir ${a.ano}">
        ${arteClareira(a.id)}
        <h3 class="mm-ano-titulo">${a.ano}</h3>
      </a>
      <details class="mm-ano-mais">
        <summary class="mm-ano-plus" aria-label="Detalhes do ${a.ano}">+</summary>
        <div class="mm-ano-detalhe">
          <p class="mm-ano-nome">${a.titulo}</p>
          <p class="mm-ano-frase">${a.frase}</p>
          <a class="console-primary mm-ano-abrir" href="#/ano/${a.id}">Abrir</a>
        </div>
      </details>
    </article>`
  ).join("");
}

function renderInicio() {
  const perfil=lerAvatar();
  return `<section class="page console-lobby mundo">
    <h1 class="visually-hidden">Mochila Mágica</h1>
    <span class="visually-hidden" data-nome-arvore></span>
    <div class="entrada-jogo">
      <a class="jogar-palavra" href="${rotaPalavra}" data-console-launch aria-label="Jogar Palavra Secreta">
        ${figura("mochila")}<span>Palavra Secreta</span>
      </a>
      <button class="pedir-ajuda" aria-label="Chamar Madia" aria-controls="fala-madia" aria-expanded="false">+</button>
    </div>
    <aside id="fala-madia" hidden>
      ${figura("madia")}
      <div><b>Madia</b><button type="button" aria-label="Fechar ajuda">×</button>
        <details><summary>Ler dica</summary><p>Toque na mochila para jogar. Ouça a dica e diga uma letra ou a palavra inteira. Também dá para usar o teclado.</p></details>
      </div>
    </aside>
    <div class="mundo-espaco">
      <a class="conhecer-elenco" href="#/personagens">
        <img src="./assets/madia-hd/${protagonista().id}.png" alt="">
        <span class="mm-glass">Personagens</span>
      </a>
    </div>
    <section class="mundo-anos" aria-label="Escolha o seu ano">
      <div class="mm-ano-carousel" data-ano-carousel tabindex="0" aria-label="Anos escolares, deslize para o lado">
        ${renderAnoCarousel()}
      </div>
    </section>
    <nav class="mundo-rodape" aria-label="Atalhos do início">
      <a href="#/anos" aria-label="Aprender por ano">${arteClareira("anos")}<span>Anos</span></a>
      <a href="#/habilidades" aria-label="Desenvolver habilidades">${arteClareira("habilidades")}<span>Habilidades</span></a>
      <a href="#/avatar" data-avatar-chip aria-label="${textoAvatar(perfil)}. Personagem atual: ${perfil.nome}">
        <img data-avatar-chip-img src="${perfil.src}" alt="" /><span>Avatar</span>
      </a>
      <a href="#/jogos">${arteClareira("jogos")}<span>Jogos</span></a>
      <a href="#/multiplayer" aria-label="Jogar com amigos"><img src="${MIDIA004}imagens/peca-panda.png" alt=""><span>Amigos</span></a>
    </nav>
  </section>`;
}

function conectarMadia() {
  const btn=root.querySelector(".pedir-ajuda"), painel=root.querySelector("#fala-madia");
  const fechar=()=>{
    painel.hidden=true;
    btn.setAttribute("aria-expanded","false");
    window.MMExperiencia?.stopVoice();
    btn.focus({preventScroll:true});
  };
  painel.querySelector("button").onclick=fechar;
  root.onkeydown=ev=>{ if(ev.key==="Escape" && !painel.hidden) fechar() };
  btn.onclick=()=>{
    if(!painel.hidden) return fechar();
    painel.hidden=false;
    btn.setAttribute("aria-expanded","true");
    const auto=consoleControls.autoRead();
    painel.querySelector("details").open=!consoleControls.voiceEnabled()||!auto;
    if(auto && consoleControls.voiceEnabled()) {
      window.MMExperiencia?.unlock();
      window.MMExperiencia?.speak(painel.querySelector("p").textContent,{respectReducedMotion:false}).catch(()=>{painel.querySelector("details").open=true});
    }
  };
}

function renderAnos() {
  const cards = ANOS.map((a) =>
    tile({
      depth: true,
      go: `#/ano/${a.id}`,
      play: [
        `sistema.anos.${a.id}.ano`,
        `sistema.anos.${a.id}.titulo`,
        `sistema.anos.${a.id}.frase`,
      ],
      style: `--catalog-accent:${a.cor}`,
      body: `
      ${iconRgba(iconAno(a.id))}
      <span class="chip">${a.ano} ${speakBtn(`sistema.anos.${a.id}.ano`)}</span>
      <h2>${a.titulo} ${speakBtn(`sistema.anos.${a.id}.titulo`)}</h2>
      <p class="visually-hidden">${a.frase} ${speakBtn(`sistema.anos.${a.id}.frase`)}</p>
      <span class="visually-hidden">${seloAtividades(totalDoAno(a.id))}</span>
      <span class="visually-hidden">Abrir →</span>`,
    })
  ).join("");

  return `
  <section class="page console-catalog escolhas-hd">
    <a class="back" href="#/inicio">← Início</a>
    <div class="hero">
      <h1>Aprender por ano ${speakBtn("sistema.anos.titulo")}</h1>
      <p class="visually-hidden">Escolha seu ano e descubra o que tem na mochila. ${speakBtn("sistema.anos.sub")}</p>
      <p class="visually-hidden">Um adulto da casa pode mudar o ano quando quiser.</p>
    </div>
    <div class="grid anos">${cards}</div>
  </section>`;
}

function renderHabilidades() {
  const cards = HABILIDADES.map((h) => {
    const key = HAB_AUDIO[h.id];
    return tile({
      depth: true,
      go: `#/habilidade/${h.id}`,
      play: [`habilidade.${key}.titulo`, `habilidade.${key}.frase`],
      style: `--catalog-accent:${h.cor}`,
      body: `
      ${iconRgba(iconHabilidade(h))}
      <h2>${h.titulo} ${speakBtn(`habilidade.${key}.titulo`)}</h2>
      <p class="visually-hidden">${h.frase} ${speakBtn(`habilidade.${key}.frase`)}</p>
      <span class="visually-hidden">${seloAtividades(porHabilidade(h.id).length)}${habilidadesPalavra.has(h.id) ? " · 1 jogo" : ""}</span>
      <span class="visually-hidden">Explorar →</span>`,
    });
  }).join("");

  return `
  <section class="page console-catalog escolhas-hd">
    <a class="back" href="#/inicio">← Início</a>
    <div class="hero">
      <h1>Desenvolver habilidades</h1>
      <p class="visually-hidden">Brinque de pensar, um passo de cada vez.</p>
    </div>
    <div class="grid habilidades">${cards}</div>
  </section>`;
}

function renderHabilidade(id) {
  const h = HABILIDADES.find((x) => x.id === id);
  if (!h) {
    location.hash = "#/habilidades";
    return "";
  }
  const result = porHabilidade(id).map((c) => `
    <a class="tile mm-activity-link" data-console-depth href="${abrirDoCatalogo(c, `#/habilidade/${id}`)}">
      ${iconRgba(iconMateria(c.materia.id), "sm")}
      <span class="chip">${c.materia.nome}${c.arquivo === "obmep" ? " · " + c.ano.ano : ""}</span>
      <h2>${c.titulo}</h2>
      <p class="visually-hidden">${c.texto}</p>
      <span class="visually-hidden">Abrir atividade →</span>
    </a>`).join("");
  return `
  <section class="page console-catalog escolhas-hd mm-learning">
    <div class="hero">
      <a class="back" href="#/habilidades">← Habilidades</a>
      <h1>${h.titulo}</h1>
      <p class="visually-hidden">${h.area} · ${h.frase}</p>
    </div>
    <div class="grid habilidades">
      ${result}
      ${habilidadesPalavra.has(id) ? `<a class="tile mm-activity-link" data-console-depth href="${rotaPalavra}">
        ${figura("mochila","icone-palavra")}
        <span class="chip">Jogo</span><h2>Palavra Secreta</h2><span class="visually-hidden">Jogar →</span>
      </a>` : ""}
    </div>
  </section>`;
}

function renderPersonagens() {
  const escolhido=protagonista().id;
  const opcoes=["explorador","exploradora"].map(id=>`
    <button type="button" class="mm-glass" data-heroi="${id}" aria-pressed="${id===escolhido}">
      <img src="./assets/madia-hd/${id}.png" alt=""><strong>${avatarPorId(id).nome}</strong>
    </button>`).join("");
  return `<section class="page console-catalog personagens">
    <a class="back" href="#/inicio">← Início</a>
    <h1>Personagens</h1>
    <h2>Quem vai jogar?</h2>
    <div class="elenco-hd">${opcoes}</div>
    <a class="console-primary iniciar-com" href="${rotaPalavra}">Jogar com ${protagonista().nome} →</a>
    <h2>Companheiros de aventura</h2>
    <div class="elenco-hd">
      <figure><img src="./assets/madia-hd/madia-dica.png" alt=""><figcaption>Madia</figcaption></figure>
      <figure>${figura("mochila")}<figcaption>Mochila</figcaption></figure>
    </div>
  </section>`;
}

function renderJogos() {
  return `
  <section class="page console-catalog mundo-jogos">
    <a class="back" href="#/inicio">← Início</a>
    <div class="hero">
      <img class="mm-games-heading" src="./assets/icones-hd-03/06-icone-jogos.png" alt="" />
      <h1>Mundo dos Jogos ${speakBtn("sistema.inicio.cartao3.titulo")} ${speakBtn("ano.secao.jogos")}</h1>

    </div>
    <article class="jogo-card" role="button" tabindex="0" data-href="${palavraSecretaUrl()}"
      ${playData(["ano.jogo.titulo", "ano.jogo.texto", "ano.jogo.botao"])}>
      ${figura("mochila","icone-palavra")}
      <div>
        <span class="chip">jogo</span>
        <h2>Palavra Secreta ${speakBtn("ano.jogo.titulo")}</h2>
        <p>Indicado: 1º ao 5º ano</p>
        <p>Descubra a palavra secreta, letra por letra, com uma dica. ${speakBtn("ano.jogo.texto")}</p>
        <p class="cta" style="margin-top:8px;font-weight:800">Jogar → ${speakBtn("ano.jogo.botao")}</p>
      </div>
    </article>
    <article class="jogo-card" role="button" tabindex="0" data-go="#/trilha">
      ${iconRgba("./assets/ord-mm-017/v01/icones-jogos/trilha-do-tesouro.png")}
      <h2>Trilha do Tesouro</h2>
    </article>
    <article class="jogo-card" role="button" tabindex="0" data-go="#/multiplayer">
      ${iconRgba("./assets/ord-build-004/imagens/peca-panda.png")}
      <div>
        <span class="chip">juntos</span>
        <h2>Turno compartilhado</h2>
        <p>2 a 4 amigos, cada um com um personagem diferente.</p>
        <p class="cta" style="margin-top:8px;font-weight:800">Abrir →</p>
      </div>
    </article>
    <article class="jogo-card" role="button" tabindex="0" data-href="${tabuleiroUrl()}">
      ${iconRgba("./assets/ord-build-004/imagens/dado-dourado.png")}
      <div>
        <span class="chip">tabuleiro</span>
        <h2>Tabuleiro</h2>
        <p>Escolha uma peça, role o dado dourado e caminhe até o baú.</p>
        <p class="cta" style="margin-top:8px;font-weight:800">Jogar →</p>
      </div>
    </article>
    <nav class="atalhos-extra"><a class="mm-glass" href="#/personagens">Personagens</a><a class="mm-glass" href="#/pecas">Peças do tabuleiro</a></nav>
    <div class="mm-games-themes" aria-hidden="true">
      ${["03-icone-cores", "04-icone-formas", "05-icone-historias"].map((id) =>
        `<img src="./assets/ord-ps-007/v01/imagens/${id}.webp" alt="" loading="lazy" />`).join("")}
    </div>
    <p class="meta">Mais jogos a caminho.</p>
  </section>`;
}

function renderPecas() {
  return `
  <section class="page console-catalog mm-pecas-page">
    <a class="back" href="#/jogos">← Jogos</a>
    <div class="mm-pecas-hero">
      <h1>Peças de tabuleiro</h1>
      <p>Escolha uma peça e role o dado.</p>
      <p><a class="console-primary" href="${tabuleiroUrl()}">Jogar Tabuleiro →</a></p>
    </div>
    ${markupCatalogoPecas()}
  </section>`;
}

function opcoesAvatar(selecionado) {
  return opcoesDeEquipe().map(
    (a) => `<option value="${a.id}" ${a.id === selecionado ? "selected" : ""}>${a.nome}</option>`
  ).join("");
}

function camposAmigos(jogadores) {
  return jogadores.map((j, i) => `
    <div class="mm-par">
      <img width="96" height="144" src="${avatarPorId(j.avatarId).src}" alt="" />
      <label>Amigo ${i + 1}
        <input name="nome-${i}" type="text" maxlength="24" value="${nomeSeguro(j.nome)}" />
      </label>
      <label><span class="visually-hidden">Personagem ${i + 1}</span>
        <select name="avatar-${i}" data-personagem>${opcoesAvatar(j.avatarId)}</select>
      </label>
    </div>`).join("");
}

function renderMultiplayer() {
  const sessao = lerSessao();
  const sugestao = sessao?.jogadores || sugerirElenco(2);
  return `
  <section class="page console-catalog mm-mp-page">
    <a class="back" href="#/jogos">← Jogos</a>
    <div class="mm-mp-hero">
      <h1>Jogar com amigos</h1>
      <p>No mesmo aparelho, cada um escolhe um personagem diferente.</p>
    </div>
    <div data-mp-placar>${markupPlacar(sessao)}</div>
    <form class="mm-mp-setup" data-mp-form>
      <label>Quantos amigos?
        <select name="quantidade" data-mp-qtd>
          ${[2,3,4].map(n => `<option value="${n}" ${sugestao.length === n ? "selected" : ""}>${n}</option>`).join("")}
        </select>
      </label>
      <div data-mp-elenco>${camposAmigos(sugestao)}</div>
      <div class="mm-mp-acoes">
        <button type="submit" class="btn-primary" data-mp-iniciar>Começar partida</button>
        <a href="#/trilha" class="console-primary" data-mp-trilha hidden>Trilha do Tesouro →</a>
        <button type="button" class="btn-ghost" data-mp-proximo ${sessao ? "" : "disabled"}>Próximo turno</button>
        <button type="button" class="btn-ghost" data-mp-ponto ${sessao ? "" : "disabled"}>+1 ponto no turno</button>
        <button type="button" class="btn-ghost" data-mp-limpar ${sessao ? "" : "disabled"}>Encerrar</button>
      </div>
    </form>
  </section>`;
}

function estadoAudioKey(estado) {
  if (estado === "hoje") return "cartao.hoje";
  if (estado === "amanha") return "cartao.amanha";
  if (estado === "concluido") return "cartao.concluido";
  if (estado === "logo") return "cartao.bloqueado";
  return null;
}

function estadoBadge(c) {
  if (!c.estadoLabel || c.estado === "aberto") return "";
  const icon = c.estadoIcone
    ? `<img class="estado-icon" src="${ILLUST(c.estadoIcone)}" alt="" />`
    : "";
  const audio = estadoAudioKey(c.estado);
  return `<span class="estado-badge estado-${c.estado}">${icon}${c.estadoLabel} ${speakBtn(audio)}</span>`;
}

function padraoAudio(c) {
  if (c.key === "descubra" || c.titulo === "Descubra") {
    return { titulo: "ano.cartao.conteudo.titulo", texto: "ano.cartao.conteudo.texto" };
  }
  if (c.key === "exercicios" || c.titulo === "Exercícios") {
    return { titulo: "ano.cartao.exercicios.titulo", texto: "ano.cartao.exercicios.texto" };
  }
  if (c.key === "quiz" || c.titulo === "Quiz" || c.tag === "quiz") {
    return { titulo: "ano.cartao.quiz.titulo", texto: "ano.cartao.quiz.texto" };
  }
  if (c.tag === "atividade") {
    return { titulo: "ano.cartao.conteudo.titulo", texto: "ano.cartao.conteudo.texto" };
  }
  return { titulo: "ano.cartao.quiz.titulo", texto: "ano.cartao.quiz.texto" };
}

function renderAno(idStr) {
  const id = Number(idStr);
  const ano = ANOS.find((a) => a.id === id);
  if (!ano) {
    location.hash = "#/anos";
    return "";
  }

  const { query } = parseRoute();
  const filtro = query.get("mat") || "todas";

  const filtros = [
    `<span class="filter-chip"><button type="button" data-filter="todas" ${playData(["ano.filtro.todas"])} aria-pressed="${filtro === "todas"}">Todas</button>${speakBtn("ano.filtro.todas")}</span>`,
    ...MATERIAS.map(
      (m) =>
        `<span class="filter-chip"><button type="button" data-filter="${m.id}" ${playData([`ano.secao.${m.id}`])} aria-pressed="${filtro === m.id}">${m.nome}</button>${speakBtn(`ano.secao.${m.id}`)}</span>`
    ),
  ].join("");

  const materiasVisiveis =
    filtro === "todas" ? MATERIAS : MATERIAS.filter((m) => m.id === filtro);

  const secoes = materiasVisiveis
    .map((m) => {
      const cards = porMateria(ano.id, m.id)
        .map((c) => {
          const cls = [
            "card-mod",
            c.ativo ? "" : "breve",
            c.estado === "amanha" || c.estado === "logo" ? "card-locked" : "",
          ]
            .filter(Boolean)
            .join(" ");
          let foot = "Abrir →";
          let footAudio = "cartao.abrir";
          if (!c.ativo) {
            foot = "Chegando em breve";
            footAudio = "ano.cartao.breve.rodape";
          } else if (c.estado === "amanha") {
            foot = "Abre amanhã";
            footAudio = "cartao.amanha";
          } else if (c.estado === "logo") {
            foot = "Abre logo";
            footAudio = "cartao.bloqueado";
          } else if (c.estado === "concluido") {
            foot = "Abrir de novo →";
            footAudio = "cartao.concluido";
          }
          const pad = padraoAudio(c);
          const tipo =
            c.key ||
            (c.tag === "atividade" || c.titulo === "Descubra"
              ? "descubra"
              : c.titulo === "Exercícios"
                ? "exercicios"
                : "quiz");
          const canOpen = c.ativo && c.estado !== "amanha" && c.estado !== "logo";
          const href = canOpen && c.href ? abrirDoCatalogo(c) : "";
          const go =
            canOpen && !href
              ? atividadeUrl({
                  tipo,
                  titulo: c.titulo,
                  anoId: ano.id,
                  materia: m.id,
                  back: `#/ano/${ano.id}?mat=${m.id}`,
                })
              : "";
          const play = cardPlayKeys({ ...c, key: tipo });
          return `
          <article class="${cls} mm-glass"
            ${href ? `data-href="${href}"` : ""}
            ${go ? `data-go="${go}"` : ""}
            ${playData(play)}
            role="button" tabindex="0">
            ${iconRgba(iconMateria(m.id), "sm")}
            ${estadoBadge(c)}
            <span class="tag">${c.ativo ? c.tag : "em breve"} ${!c.ativo ? speakBtn("cartao.novo") : ""}</span>
            <h3>${c.titulo} ${speakBtn(pad.titulo)}</h3>
            <p>${c.texto} ${speakBtn(pad.texto)}</p>
            <span class="foot">${foot} ${speakBtn(footAudio)}</span>
          </article>`;
        })
        .join("");

      return `
      <section class="materia-block">
        <div class="materia-head">
          ${iconRgba(iconMateria(m.id), "sm")}
          <h2>${m.nome} ${speakBtn(`ano.secao.${m.id}`)}</h2>
        </div>
        <div class="cards-row">${cards || '<p class="meta">As atividades desta matéria ainda não estão disponíveis.</p>'}</div>
      </section>`;
    })
    .join("");

  const jogosModulares = `
    <div class="mm-jogos-modulares cards-row">
      <article class="card-mod mm-glass" role="button" tabindex="0" data-href="${palavraSecretaUrl({ anoId: ano.id, materia: filtro==="todas" ? undefined : filtro })}"
        ${playData(["ano.secao.jogos", "ano.jogo.titulo", "ano.jogo.texto", "ano.jogo.botao"])}>
        ${figura("mochila","icone-palavra")}
        <span class="tag">jogo</span>
        <h3>Palavra Secreta ${speakBtn("ano.jogo.titulo")}</h3>
        <p>Descubra a palavra, letra por letra. ${speakBtn("ano.jogo.texto")}</p>
        <span class="foot">Jogar → ${speakBtn("ano.jogo.botao")}</span>
      </article>
      <article class="card-mod mm-glass" role="button" tabindex="0" data-go="#/trilha?ano=${ano.id}&amp;mat=${encodeURIComponent(filtro)}">
        ${iconRgba("./assets/ord-mm-017/v01/icones-jogos/trilha-do-tesouro.png", "sm")}
        <h3>Trilha do Tesouro</h3>
      </article>
      <article class="card-mod mm-glass" role="button" tabindex="0" data-href="${tabuleiroUrl({ anoId: ano.id })}"
        ${playData(["ano.secao.jogos"])}>
        ${iconRgba("./assets/ord-build-004/imagens/dado-dourado.png", "sm")}
        <span class="tag">jogo</span>
        <h3>Tabuleiro</h3>
        <p>Peças, casas e o dado dourado para jogar em grupo.</p>
        <span class="foot">Jogar →</span>
      </article>
      <article class="card-mod mm-glass" role="button" tabindex="0" data-href="${solidoPlanoUrl(ano.id)}"
        ${playData(["ano.secao.jogos"])}>
        ${iconRgba(iconMateria("do-solido-ao-plano"), "sm")}
        <span class="tag">módulo</span>
        <h3>Do sólido ao plano</h3>
        <p>Faces, pontas e arestas — como cada sólido se abre.</p>
        <span class="foot">Abrir →</span>
      </article>
    </div>`;

  return `
  <section class="page console-catalog mm-learning mm-ano-trilha" style="--ano-accent:${ano.cor}">
    <p class="back-row"><a class="back" href="#/inicio">← Início</a>${speakBtn("ano.voltar")}</p>
    <div class="banner-ano mm-glass">
      ${iconRgba(iconAno(ano.id))}
      <div class="copy">
        <span class="chip">${ano.ano} ${speakBtn(`sistema.anos.${ano.id}.ano`)}</span>
        <h1>${ano.titulo} ${speakBtn(`sistema.anos.${ano.id}.titulo`)}</h1>
        <p>${ano.frase} ${speakBtn(`sistema.anos.${ano.id}.frase`)}</p>
        <p class="meta" style="margin-top:8px">${seloAtividades(totalDoAno(ano.id))}</p>
      </div>
    </div>

    <div class="filters" role="group" aria-label="Filtrar por matéria">${filtros}</div>

    <h2 class="section-title">Jogos e módulos</h2>
    ${jogosModulares}

    <h2 class="section-title">Matérias</h2>
    ${secoes}
  </section>`;
}

function renderAtividade(tipo) {
  const { query } = parseRoute();
  const titulo = query.get("titulo") || (tipo === "quiz" ? "Quiz" : tipo === "exercicios" ? "Exercícios" : "Descubra");
  const anoId = Number(query.get("ano") || 0);
  const mat = query.get("mat") || "";
  const back = query.get("back") || (anoId ? `#/ano/${anoId}` : "#/inicio");
  const ano = ANOS.find((a) => a.id === anoId);
  const materia = MATERIAS.find((m) => m.id === mat);
  const keys = tipoAudioKeys(tipo);
  const label =
    tipo === "quiz" ? "Quiz" : tipo === "exercicios" ? "Exercícios" : "Descubra";
  const cor =
    tipo === "quiz"
      ? "var(--cartao-quiz)"
      : tipo === "exercicios"
        ? "var(--cartao-exercicios)"
        : "var(--cartao-descubra)";
  const icone =
    tipo === "quiz"
      ? "cartao-quiz.png"
      : tipo === "exercicios"
        ? "cartao-exercicios.png"
        : "cartao-descubra.png";

  return `
  <section class="page stage-b">
    <p class="back-row"><a class="back" href="${back}">← Voltar</a></p>
    <div class="stage-card atividade-card" style="background:color-mix(in srgb, ${cor} 35%, var(--mm-superficie))">
      ${iconSq(ICON(icone), cor)}
      <span class="chip">${label}</span>
      <h1>${titulo}</h1>
      <p class="sub">${[materia?.nome, ano?.ano].filter(Boolean).join(" · ")}</p>
      <p class="meta">A voz acompanha esta atividade. Toque de novo se quiser ouvir outra vez.</p>
      <div class="stage-actions">
        <button type="button" class="btn-primary" data-replay="${keys.join(",")}">Ouvir de novo ♪</button>
        <button type="button" class="btn-ghost" data-go="#/fim-modulo" ${playData(["modulo.fim.titulo", "modulo.fim.apoio"])}>Terminei</button>
      </div>
      <p class="meta">Prévia · o conteúdo de ensino do ${label.toLowerCase()} entra na próxima entrega de áudio.</p>
    </div>
  </section>`;
}

function renderLimite() {
  return `
  <section class="page stage-b">
    <a class="back" href="#/inicio">← Voltar</a>
    <div class="stage-card">
      ${iconSq(ILLUST("b-mochila-descansando.png"), "var(--mm-agua)")}
      <h1>Hoje já brincamos bastante. ${speakBtn("dia.fim.titulo")}</h1>
      <p class="sub">Amanhã tem mais módulos. ${speakBtn("dia.fim.apoio")}</p>
      <div class="stage-actions">
        <button type="button" class="btn-primary" data-go="#/inicio" ${playData(["dia.fim.mochila"])}>Minha mochila</button>
        ${speakBtn("dia.fim.mochila")}
        <button type="button" class="btn-ghost" data-go="#/inicio">Voltar</button>
      </div>
    </div>
  </section>`;
}

function renderFimModulo() {
  return `
  <section class="page stage-b">
    <p class="back-row"><a class="back" href="#/inicio">← Voltar</a>${speakBtn("modulo.fim.voltar")}</p>
    <div class="stage-card">
      ${iconSq(ILLUST("b-mochila-fim-de-modulo.png"), "var(--mm-salvia)")}
      <h1>Você conseguiu! ${speakBtn("modulo.fim.titulo")}</h1>
      <p class="sub">Módulo concluído. Sem pressa — pode repetir quando quiser. ${speakBtn("modulo.fim.apoio")}</p>
      <div class="stage-actions">
        <button type="button" class="btn-primary" data-go="#/limite" ${playData(["modulo.fim.proximo", "dia.fim.titulo", "dia.fim.apoio"])}>Continuar →</button>
        ${speakBtn("modulo.fim.proximo")}
        <button type="button" class="btn-ghost" data-go="#/ano/3" ${playData(["modulo.fim.repetir"])}>Repetir</button>
        ${speakBtn("modulo.fim.repetir")}
      </div>
    </div>
  </section>`;
}

function renderPaisModulos() {
  return `
  <section class="page">
    <a class="back" href="#/inicio">← Voltar</a>
    <div class="hero">
      <h1>Módulos</h1>
      <p class="sub">Veja o que a criança já fez e o que vem a seguir.</p>
    </div>
    <div class="grid atalhos">
      ${tile({
        action: "pais:liberar",
        body: `${iconSq(ILLUST("b-pais-liberar.png"), "var(--mm-salvia)", "sm")}<h2>Liberar o próximo módulo</h2>`,
      })}
      ${tile({
        action: "pais:segurar",
        body: `${iconSq(ILLUST("b-pais-segurar.png"), "var(--mm-pessego)", "sm")}<h2>Ficar neste módulo</h2>`,
      })}
      ${tile({
        action: "pais:repetir",
        body: `${iconSq(ILLUST("b-pais-repetir.png"), "var(--mm-nevoa)", "sm")}<h2>Repetir este módulo</h2>`,
      })}
    </div>
  </section>`;
}

function renderLogin() {
  return `
  <section class="page stage-b">
    <a class="back" href="#/inicio">← Voltar</a>
    <div class="stage-card login-card">
      ${iconSq(ILLUST("b-mochila-acenando-login.png"), "var(--mm-pessego)")}
      <h1>Mochila Mágica</h1>
      <p class="sub">Digite seu usuário e sua senha para entrar.</p>
      <label class="field">Usuário<input type="text" autocomplete="username" placeholder="Usuário" /></label>
      <label class="field">Senha<input type="password" autocomplete="current-password" placeholder="Senha" /></label>
      <button type="button" class="btn-primary" data-go="#/inicio">Entrar</button>
      <p class="meta">Prévia · sem autenticação real</p>
    </div>
  </section>`;
}

function renderAudios() {
  const items = ALL_AUDIOS.map(
    (key) => `
    <button type="button" class="audio-row" data-audio="${key}">
      <span class="speak" aria-hidden="true">♪</span>
      <span class="audio-key">${key}</span>
    </button>`
  ).join("");

  return `
  <section class="page">
    <a class="back" href="#/inicio">← Início</a>
    <div class="hero">
      <h1>Todos os áudios</h1>
      <p class="sub">${ALL_AUDIOS.length} frases · toque numa linha para ouvir (conferência).</p>
    </div>
    <div class="audio-list">${items}</div>
  </section>`;
}

function handleAction(a) {
  if (a === "inicio:destaque") root.querySelector("[data-console-launch]")?.focus();
  else if (a === "palavra") showToast("Palavra Secreta · escolha ano e matéria (próxima etapa)");
  else if (a === "pais:liberar") showToast("Pronto! O próximo módulo está liberado.");
  else if (a === "pais:segurar") showToast("A criança fica neste módulo até você liberar o próximo.");
  else if (a === "pais:repetir") showToast("Módulo liberado para repetir.");
}

function montarElencoForm(quantidade) {
  const elenco = root.querySelector("[data-mp-elenco]");
  if (!elenco) return;
  const dados = new FormData(elenco.closest("form"));
  const livres = opcoesDeEquipe().filter(a => ![...elenco.querySelectorAll("select")].some(s => s.value === a.id));
  const jogadores = sugerirElenco(quantidade).map((j,i) => ({
    nome: dados.get(`nome-${i}`) ?? j.nome,
    avatarId: dados.get(`avatar-${i}`) || livres.shift().id,
  }));
  elenco.innerHTML = camposAmigos(jogadores);
}

function conectarMultiplayerUi() {
  const form = root.querySelector("[data-mp-form]");
  const placarEl = root.querySelector("[data-mp-placar]");
  if (!form || !placarEl) return () => {};

  const atualizarPlacar = () => {
    const sessao = lerSessao();
    placarEl.innerHTML = markupPlacar(sessao);
    form.querySelector("[data-mp-iniciar]").textContent = sessao ? "Reiniciar partida" : "Começar partida";
    form.querySelector("[data-mp-trilha]").hidden = !sessao;
    for (const btn of form.querySelectorAll("[data-mp-proximo], [data-mp-ponto], [data-mp-limpar]")) {
      btn.disabled = !sessao;
    }
  };

  const onQtd = (e) => {
    if (e.target?.matches?.("[data-mp-qtd]")) {
      montarElencoForm(Number(e.target.value) || 2);
    } else if (e.target.matches("[data-personagem]")) {
      e.target.closest(".mm-par").querySelector("img").src = avatarPorId(e.target.value).src;
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const qtd = Number(data.get("quantidade")) || 2;
    const jogadores = [];
    for (let i = 0; i < qtd; i++) {
      jogadores.push({
        nome: String(data.get(`nome-${i}`) || `Amigo ${i + 1}`),
        avatarId: String(data.get(`avatar-${i}`) || ""),
      });
    }
    try {
      criarSessao(jogadores);
      showToast("Partida pronta. Vez do primeiro amigo!");
      atualizarPlacar();
    } catch (err) {
      showToast(err?.message || "Não deu para começar a partida.");
    }
  };

  const onClick = (e) => {
    if (e.target.closest("[data-mp-proximo]")) {
      avancarTurno();
      atualizarPlacar();
      return;
    }
    if (e.target.closest("[data-mp-ponto]")) {
      const sessao = lerSessao();
      const ativo = sessao?.jogadores?.[sessao.turnoIndex];
      if (ativo) {
        somarPontos(ativo.id, 1);
        atualizarPlacar();
      }
      return;
    }
    if (e.target.closest("[data-mp-limpar]")) {
      limparSessao();
      atualizarPlacar();
      showToast("Partida encerrada.");
    }
  };

  form.addEventListener("change", onQtd);
  form.addEventListener("submit", onSubmit);
  form.addEventListener("click", onClick);
  atualizarPlacar();
  return () => {
    form.removeEventListener("change", onQtd);
    form.removeEventListener("submit", onSubmit);
    form.removeEventListener("click", onClick);
  };
}

function render() {
  const { page, param, query } = parseRoute();
  document.body.classList.toggle("inicio-arvore",page==="inicio");
  document.body.classList.toggle("mm-armario", page === "avatar");
  if (page === "jogo" && (param === "palavra-secreta" || param === "tabuleiro")) {
    if (!rotaVisivel) {
      root.innerHTML = renderInicio();
      document.body.classList.add("mm-console");
    }
    if (!app.hidden && rotaVisivel) {
      voltaJogo = rotaVisivel;
      voltarNoHistorico = true;
    }
    if (param === "tabuleiro") {
      jogo.abrir(query, TABULEIRO_HREF, { titulo: "Tabuleiro", prontoImediato: true });
    } else {
      jogo.abrir(query, PALAVRA_SECRETA_HREF);
    }
    return;
  }

  if (!app.hidden && rotaVisivel) posicoes.set(rotaVisivel, window.scrollY);
  const saiuDoJogo = app.hidden;
  jogo.fechar();
  app.hidden = false;
  document.querySelectorAll("details.console-gear[open]").forEach((el) => { el.open = false; });
  setNav(page);
  document.body.classList.toggle(
    "mm-console",
    ["inicio", "anos", "ano", "habilidades", "habilidade", "jogos", "avatar", "pecas", "personagens", "multiplayer", "trilha"].includes(page),
  );
  document.body.classList.toggle("mm-lobby-media", page === "inicio");
  midiaClareira?.dispose();
  midiaClareira = undefined;
  disposeAvatarUi();
  disposeAvatarUi = () => {};
  disposeMultiplayerUi();
  disposeMultiplayerUi = () => {};

  const pages = {
    inicio: renderInicio,
    anos: renderAnos,
    habilidades: renderHabilidades,
    habilidade: () => renderHabilidade(param),
    jogos: renderJogos,
    trilha: telaTrilha,
    avatar: telaArmario,
    pecas: renderPecas, personagens: renderPersonagens,
    multiplayer: renderMultiplayer,
    ano: () => renderAno(param),
    atividade: () => renderAtividade(param || "quiz"),
    limite: renderLimite,
    "fim-modulo": renderFimModulo,
    "pais-modulos": renderPaisModulos,
    login: renderLogin,
    audios: renderAudios,
  };

  const fn = pages[page];
  if (!fn) {
    location.hash = "#/inicio";
    return;
  }
  root.onkeydown=null;
  window.MMExperiencia?.stopVoice();
  root.innerHTML = fn();
  atualizarCenario();
  mostrarFiguras(root);
  rotaVisivel = location.hash || "#/inicio";
  if (saiuDoJogo) {
    const destino = root.querySelector(`[href^="${rotaPalavra}"], [data-href^="${rotaPalavra}"]`) || root;
    if (destino === root) root.tabIndex = -1;
    destino.focus({ preventScroll: true });
  }
  window.scrollTo({ top: posicoes.get(rotaVisivel) || 0, behavior: "instant" });
  if (page === "inicio") {
    midiaClareira = conectarClareira(root, consoleControls.isReduced);
    connectAnoCarousel(root);
    conectarMadia();
  }
  if (page === "personagens") {
    const botoes = root.querySelectorAll("[data-heroi]");
    for (const botao of botoes) botao.onclick=()=>{
      const id=botao.dataset.heroi;
      try {localStorage.setItem("mm-protagonista",id)} catch {showToast("Não consegui salvar a escolha neste aparelho.");return}
      botoes.forEach(b=>b.setAttribute("aria-pressed",String(b===botao)));
      root.querySelector(".iniciar-com").textContent="Jogar com "+avatarPorId(id).nome+" →";
    };
  }
  if (page === "trilha") montarTrilha(root,consoleControls,query);
  if (page === "avatar") disposeAvatarUi = montarArmario(root);
  if (page === "multiplayer") {
    disposeMultiplayerUi = conectarMultiplayerUi();
  }
}

root.addEventListener("click", (e) => {
  const speak = e.target.closest("[data-audio]");
  if (speak) {
    e.preventDefault();
    e.stopPropagation();
    playSequence([speak.getAttribute("data-audio")]);
    return;
  }

  const replay = e.target.closest("[data-replay]");
  if (replay) {
    e.preventDefault();
    playSequence(replay.getAttribute("data-replay"));
    return;
  }

  const filter = e.target.closest("[data-filter]");
  if (filter) {
    e.preventDefault();
    playAttr(filter);
    const { param } = parseRoute();
    const mat = filter.getAttribute("data-filter");
    location.hash = mat === "todas" ? `#/ano/${param}` : `#/ano/${param}?mat=${mat}`;
    return;
  }

  const host = e.target.closest("[data-play], [data-go], [data-href], [data-action]");
  if (!host) return;

  bumpMotion(host);
  playAttr(host);
  if (consoleControls.effectsEnabled() && (host.dataset.href || host.dataset.go)) {
    window.MMExperiencia?.tone("ok", { respectReducedMotion: false });
  }

  const href = host.getAttribute("data-href");
  if (href) {
    location.assign(href);
    return;
  }

  const go = host.getAttribute("data-go");
  if (go) {
    const { page, param, query } = parseRoute();
  document.body.classList.toggle("inicio-arvore",page==="inicio");
    if (page === "atividade" && go === "#/fim-modulo") {
      concluirAtividade(["atividade", param, query.get("ano"), query.get("mat"), query.get("titulo")].join(":"));
    }
    location.hash = go;
    return;
  }

  const action = host.getAttribute("data-action");
  if (action) handleAction(action);
});

root.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const host = e.target.closest("[data-go], [data-href], [data-action], [data-play]");
  if (!host || e.target.closest("[data-audio], a[href], button")) return;
  e.preventDefault();
  playAttr(host);
  const href = host.getAttribute("data-href");
  if (href) location.assign(href);
  else if (host.getAttribute("data-go")) location.hash = host.getAttribute("data-go");
  else if (host.getAttribute("data-action")) handleAction(host.getAttribute("data-action"));
});

window.addEventListener("hashchange", () => {
  /* troca de tela: não corta a voz que o clique acabou de começar */
  render();
});
if (!location.hash) history.replaceState(null, "", primeiraVisita() ? "#/avatar" : "#/inicio");
render();
