/**
 * Sessão local / turno compartilhado — ORD-BUILD-002.
 * 2 a 4 jogadores com avatares distintos, turno ativo e placar acessível.
 * Não altera o motor central de ORD-BUILD-001.
 */

import { atualizarElenco, avatarPorId, lerAvatar, opcoesDeEquipe } from "./mm-avatar.js";

const CHAVE = "mm-multiplayer-sessao";
const EVENTO = "mm-multiplayer";
const MIN = 2;
const MAX = 4;

function lerBruto() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return null;
    return JSON.parse(bruto);
  } catch {
    return null;
  }
}

function gravar(sessao) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(sessao));
  } catch {
    // Preferências de privacidade podem desativar o armazenamento.
  }
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: sessao }));
  return sessao;
}

function normalizar(sessao) {
  if (!sessao || !Array.isArray(sessao.jogadores) || sessao.jogadores.length < MIN) {
    return null;
  }
  const jogadores = sessao.jogadores.slice(0, MAX).map((j, i) => ({
    id: j.id || `p${i + 1}`,
    nome: j.nome || `Jogador ${i + 1}`,
    avatarId: j.avatarId,
    pontos: Number.isFinite(j.pontos) ? Math.max(0, Math.floor(j.pontos)) : 0,
  }));
  const ids = new Set(jogadores.map((j) => j.avatarId));
  if (ids.size !== jogadores.length) return null;
  for (const j of jogadores) {
    if (!avatarPorId(j.avatarId)) return null;
  }
  const perfil = lerAvatar();
  const elenco = atualizarElenco(jogadores.map(j => j.avatarId), perfil.personalizado ? perfil.id : null);
  jogadores.forEach((j, i) => { j.avatarId = elenco[i]; });
  let turnoIndex = Number.isInteger(sessao.turnoIndex) ? sessao.turnoIndex : 0;
  if (turnoIndex < 0 || turnoIndex >= jogadores.length) turnoIndex = 0;
  return {
    id: sessao.id || `sessao-${Date.now()}`,
    jogadores,
    turnoIndex,
    criadaEm: sessao.criadaEm || new Date().toISOString(),
    atualizadaEm: sessao.atualizadaEm || new Date().toISOString(),
  };
}

export function limitesSessao() {
  return { min: MIN, max: MAX };
}

export function lerSessao() {
  return normalizar(lerBruto());
}

export function limparSessao() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {}
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: null }));
  return null;
}

/**
 * Cria sessão local com 2–4 jogadores.
 * @param {{ nome?: string, avatarId: string }[]} jogadores
 */
export function criarSessao(jogadores) {
  if (!Array.isArray(jogadores) || jogadores.length < MIN || jogadores.length > MAX) {
    throw new Error(`A sessão precisa de ${MIN} a ${MAX} jogadores.`);
  }
  const ids = jogadores.map((j) => j.avatarId);
  if (new Set(ids).size !== ids.length) {
    throw new Error("Cada jogador precisa de um avatar distinto.");
  }
  for (const id of ids) {
    if (!avatarPorId(id)) throw new Error(`Avatar desconhecido: ${id}`);
  }

  const agora = new Date().toISOString();
  return gravar({
    id: `sessao-${Date.now()}`,
    jogadores: jogadores.map((j, i) => ({
      id: `p${i + 1}`,
      nome: (j.nome || `Jogador ${i + 1}`).trim().slice(0, 24) || `Jogador ${i + 1}`,
      avatarId: j.avatarId,
      pontos: 0,
    })),
    turnoIndex: 0,
    criadaEm: agora,
    atualizadaEm: agora,
  });
}

export function jogadorAtivo(sessao = lerSessao()) {
  if (!sessao) return null;
  const jogador = sessao.jogadores[sessao.turnoIndex];
  if (!jogador) return null;
  const avatar = avatarPorId(jogador.avatarId);
  return { ...jogador, avatar };
}

export function avancarTurno(sessao = lerSessao()) {
  const atual = normalizar(sessao);
  if (!atual) return null;
  atual.turnoIndex = (atual.turnoIndex + 1) % atual.jogadores.length;
  atual.atualizadaEm = new Date().toISOString();
  return gravar(atual);
}

export function somarPontos(jogadorId, pontos = 1, sessao = lerSessao()) {
  const atual = normalizar(sessao);
  if (!atual) return null;
  const delta = Number.isFinite(pontos) ? Math.floor(pontos) : 0;
  const alvo = atual.jogadores.find((j) => j.id === jogadorId);
  if (!alvo) return null;
  alvo.pontos = Math.max(0, alvo.pontos + delta);
  atual.atualizadaEm = new Date().toISOString();
  return gravar(atual);
}

export function placar(sessao = lerSessao()) {
  if (!sessao) return [];
  return sessao.jogadores.map((j, i) => {
    const avatar = avatarPorId(j.avatarId);
    return {
      ...j,
      avatar,
      ativo: i === sessao.turnoIndex,
    };
  });
}

/** Sugestão inicial: perfil local + próximos avatares livres. */
export function sugerirElenco(quantidade = 2) {
  const n = Math.min(MAX, Math.max(MIN, quantidade));
  const escolhido = lerAvatar().id;
  const ordem = [escolhido, ...opcoesDeEquipe().map((a) => a.id).filter((id) => id !== escolhido)];
  return ordem.slice(0, n).map((avatarId, i) => ({
    nome: i === 0 ? "Você" : `Amigo ${i}`,
    avatarId,
  }));
}

export function acompanharSessao(atualizar) {
  const onCustom = () => atualizar(lerSessao());
  const onStorage = (e) => {
    if (e.key === CHAVE || e.key === null) atualizar(lerSessao());
  };
  window.addEventListener(EVENTO, onCustom);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENTO, onCustom);
    window.removeEventListener("storage", onStorage);
  };
}

export function nomeSeguro(nome) {
  return String(nome).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
}

/** Placar acessível (lista com turno ativo anunciado). */
export function markupPlacar(sessao = lerSessao()) {
  if (!sessao) {
    return `<p class="mm-mp-vazio" role="status">Nenhuma partida compartilhada ainda.</p>`;
  }
  const linhas = placar(sessao)
    .map((j) => {
      const estado = j.ativo ? " — turno agora" : "";
      const classe = j.ativo ? "mm-mp-linha is-ativo" : "mm-mp-linha";
      return `
      <li class="${classe}" ${j.ativo ? 'aria-current="true"' : ""}>
        <span class="mm-mp-foto">
          <img src="${j.avatar?.src || ""}" alt="" width="64" height="96" />
        </span>
        <span class="mm-mp-info">
          <span class="mm-mp-nome">${nomeSeguro(j.nome)}</span>
          <span class="mm-mp-avatar-nome">${j.avatar?.nome || ""}</span>
        </span>
        <span class="mm-mp-pontos" aria-label="${j.pontos} pontos">${j.pontos}</span>
        <span class="visually-hidden">${estado}</span>
      </li>`;
    })
    .join("");

  const ativo = jogadorAtivo(sessao);
  return `
    <div class="mm-mp-placar" role="region" aria-label="Placar da partida">
      <p class="mm-mp-turno" role="status" aria-live="polite">
        Vez de <strong>${nomeSeguro(ativo?.nome || "")}</strong>
        (${ativo?.avatar?.nome || ""})
      </p>
      <ol class="mm-mp-lista">${linhas}</ol>
    </div>`;
}
