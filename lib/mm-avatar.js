/**
 * Perfil/avatar da criança — ORD-BUILD-002 + mídias ORD-BUILD-004.
 * Persistência em localStorage. Sem rótulos de gênero.
 */

import { atividadesConcluidas } from "./mm-progresso.js";
import { validar } from "./mm-roupas.js";

const PERSONALIZADO = "meu-avatar";
const CHAVE = "mm-avatar-perfil";
const EVENTO = "mm-avatar";
const BASE = "./assets/ord-build-004/imagens/";

/** Catálogo de personagens disponíveis para a criança. */
export const AVATARES = Object.freeze([
  {
    id: "exploradora",
    nome: "Exploradora",
    grupo: "bonequinho",
    src: `${BASE}exploradora.png`,
    placeholder: false,
    recorteRgba: `${BASE}exploradora.png`,
    comemoracao: `${BASE}exploradora-comemoracao.png`,
    loopIdle: "./assets/ord-build-004/videos/loop-exploradora-idle.mp4",
    loopVitoria: "./assets/ord-build-004/videos/loop-exploradora-vitoria.mp4",
  },
  {
    id: "explorador",
    nome: "Explorador",
    grupo: "bonequinho",
    src: `${BASE}explorador.png`,
    placeholder: false,
    recorteRgba: `${BASE}explorador.png`,
    comemoracao: `${BASE}explorador-comemoracao.png`,
    loopIdle: "./assets/ord-build-004/videos/loop-explorador-idle.mp4",
    loopVitoria: "./assets/ord-build-004/videos/loop-explorador-vitoria.mp4",
  },
  {
    id: "coelho",
    nome: "Coelho",
    grupo: "peca",
    src: `${BASE}peca-coelho.png`,
    placeholder: false,
    recorteRgba: `${BASE}peca-coelho.png`,
  },
  {
    id: "sapo",
    nome: "Sapo",
    grupo: "peca",
    src: `${BASE}peca-sapo.png`,
    placeholder: false,
    recorteRgba: `${BASE}peca-sapo.png`,
  },
  {
    id: "panda",
    nome: "Panda",
    grupo: "peca",
    src: `${BASE}peca-panda.png`,
    placeholder: false,
    recorteRgba: `${BASE}peca-panda.png`,
  },
  {
    id: "tigre",
    nome: "Tigre",
    grupo: "peca",
    src: `${BASE}peca-tigre.png`,
    placeholder: false,
    recorteRgba: `${BASE}peca-tigre.png`,
  },
]);

// Presets originais da Porpeta, revisão 3fb8930, sem importar o motor experimental.
const bases = ["explorador", "exploradora"].flatMap((base,i)=>
  ["","-cabelo","-pele","-pele-cabelo"].map((variante,j)=>{
    const id = "avatar-base-"+base+variante;
    const src = new URL("../assets/frente1/"+id+".webp", import.meta.url).href;
    return {id, src, nome:["Sol","Rio","Céu","Mar","Estrela","Luz","Flor","Lua"][4*i+j],
      grupo:"bonequinho",recorteRgba:src,placeholder:false};
  })
);
const porId = new Map([...AVATARES,...bases].map((a) => [a.id, a]));

function imagemValida(src) {
  // Safari pode exportar PNG mesmo quando pedimos WebP. Nenhum HTML ou URL externa.
  if (typeof src !== "string" || src.length < 64 || src.length > 1_800_000) return false;
  if (!/^data:image\/(?:webp;base64,UklGR|png;base64,iVBORw0KGgo)/.test(src)) return false;
  const dados = src.slice(src.indexOf(",") + 1);
  return dados.length % 4 === 0 && /^[a-zA-Z0-9+/]+={0,2}$/.test(dados);
}

function criacaoValida(salvo) {
  const criacao = salvo?.criacao;
  if (!imagemValida(criacao?.src)) return null;
  // Retratos anteriores à aba Corpo usavam o quadro integral (= alta).
  const anterior = { estatura: 2, ...criacao.roupa };
  const roupa = validar(anterior, atividadesConcluidas().size);
  if (Object.keys(roupa).some(k => roupa[k] !== anterior[k])) return null;
  return {
    id: PERSONALIZADO, nome: "Meu avatar", grupo: "bonequinho", personalizado: true,
    src: criacao.src, recorteRgba: criacao.src, placeholder: false, roupa,
  };
}

export function lerCriacao() {
  return criacaoValida(lerBruto());
}

// Imagem e escolhas no mesmo registro impedem recuperar roupa e retrato de versões distintas.
export function guardarCriacao(roupa, src) {
  const criacao = criacaoValida({ criacao: { roupa, src } });
  if (!criacao) return false;
  return gravar({
    id: PERSONALIZADO, atualizadoEm: new Date().toISOString(),
    criacao: { roupa: criacao.roupa, src },
  });
}

export function catalogoAvatar() {
  const meu = lerCriacao();
  return [...(meu ? [meu] : []), ...AVATARES, ...bases];
}

export function primeiraVisita() {
  try {
    if (localStorage.getItem(CHAVE) || localStorage.getItem("mm-armario-visto")) return false;
    localStorage.setItem("mm-armario-visto", "1");
  } catch {
    // Sem armazenamento, a volta continua disponível no próprio editor.
  }
  return true;
}

function lerBruto() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return null;
    return JSON.parse(bruto);
  } catch {
    return null;
  }
}

function gravar(perfil) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(perfil));
  } catch {
    return false;
  }
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: perfil }));
  return true;
}

export function avatarPorId(id) {
  return id === PERSONALIZADO ? lerCriacao() : porId.get(id) ?? null;
}

// As oito bases continuam disponíveis para recuperar perfis antigos.
export function opcoesDeEquipe() {
  return catalogoAvatar().filter(a=>!a.id.startsWith("avatar-base-"));
}

export function protagonista() {
  let id;
  try { id=localStorage.getItem("mm-protagonista") } catch {}
  return id === "exploradora" ? AVATARES[0] : AVATARES[1];
}

export function bonequinhos() {
  return AVATARES.filter((a) => a.grupo === "bonequinho");
}

export function pecasAvatar() {
  return AVATARES.filter((a) => a.grupo === "peca");
}

/** Perfil atual (ou padrão Exploradora se ainda não escolheu). */
export function lerAvatar() {
  const salvo = lerBruto();
  const avatar = (salvo?.id === PERSONALIZADO ? criacaoValida(salvo) : porId.get(salvo?.id)) || AVATARES[0];
  return {
    id: avatar.id,
    nome: avatar.nome,
    grupo: avatar.grupo,
    personalizado: !!avatar.personalizado,
    src: avatar.src,
    recorteRgba: avatar.recorteRgba,
    placeholder: avatar.placeholder,
    comemoracao: avatar.comemoracao ?? null,
    loopIdle: avatar.loopIdle ?? null,
    loopVitoria: avatar.loopVitoria ?? null,
    atualizadoEm: salvo?.atualizadoEm ?? null,
  };
}

export function escolherAvatar(id) {
  const avatar = avatarPorId(id);
  if (!avatar) return null;
  const criacao = lerCriacao();
  const perfil = {
    id: avatar.id,
    ...(criacao && { criacao: { roupa: criacao.roupa, src: criacao.src } }),
    atualizadoEm: new Date().toISOString(),
  };
  return gravar(perfil) ? lerAvatar() : null;
}

/** Observa mudanças locais e entre abas. */
export function acompanharAvatar(atualizar) {
  const onCustom = () => atualizar(lerAvatar());
  const onStorage = (e) => {
    if (e.key === CHAVE || e.key === null) atualizar(lerAvatar());
  };
  window.addEventListener(EVENTO, onCustom);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENTO, onCustom);
    window.removeEventListener("storage", onStorage);
  };
}

/** Marcação visual da escolha — sem rótulos homem/mulher. */
export function markupSeletorAvatar({ selecionadoId, incluirPecas = true } = {}) {
  const atual = selecionadoId || lerAvatar().id;
  const grupos = [
    { titulo: "Exploradores", lista: bonequinhos() },
  ];
  if (incluirPecas) {
    grupos.push({ titulo: "Ou uma peça de aventura", lista: pecasAvatar() });
  }

  return grupos
    .map(
      (g) => `
    <div class="mm-avatar-grupo">
      <h2 class="mm-avatar-grupo-titulo">${g.titulo}</h2>
      <div class="mm-avatar-grade" role="listbox" aria-label="${g.titulo}">
        ${g.lista
          .map((a) => {
            const ativo = a.id === atual ? "aria-selected=\"true\"" : "aria-selected=\"false\"";
            const classe = a.id === atual ? "mm-avatar-opcao is-ativa" : "mm-avatar-opcao";
            return `
          <button type="button" class="${classe}" role="option" data-avatar-id="${a.id}"
            aria-label="${a.nome}" ${ativo}>
            <span class="mm-avatar-foto" data-avatar-slot="${a.id}">
              <img src="${a.src}" alt="" width="200" height="300" loading="lazy" decoding="async" />
            </span>
            <span class="mm-avatar-nome">${a.nome}</span>
          </button>`;
          })
          .join("")}
      </div>
    </div>`
    )
    .join("");
}

export function conectarSeletorAvatar(root, { onChange } = {}) {
  const sync = () => {
    const atual = lerAvatar();
    for (const btn of root.querySelectorAll("[data-avatar-id]")) {
      const ativo = btn.getAttribute("data-avatar-id") === atual.id;
      btn.classList.toggle("is-ativa", ativo);
      btn.setAttribute("aria-selected", ativo ? "true" : "false");
    }
    onChange?.(atual);
  };

  const onClick = (e) => {
    const btn = e.target.closest("[data-avatar-id]");
    if (!btn || !root.contains(btn)) return;
    if (escolherAvatar(btn.getAttribute("data-avatar-id"))) onChange?.(lerAvatar(), true);
  };

  root.addEventListener("click", onClick);
  const stop = acompanharAvatar(sync);
  sync();
  return () => {
    root.removeEventListener("click", onClick);
    stop();
  };
}
