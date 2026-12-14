/**
 * Catálogo de peças de tabuleiro e casas temáticas — ORD-BUILD-004.
 */

const BASE = "./assets/ord-build-004/imagens/";

export const PECAS_TABULEIRO = Object.freeze([
  {
    id: "estrela", nome: "Estrela", tipo: "item", pronto: true,
    recorteRgba: "./assets/madia-hd/estrela-conquista.png",
  },
  {
    id: "coelho",
    nome: "Coelho",
    tipo: "peca-jogador",
    folha: `${BASE}peca-coelho.png`,
    recorteRgba: `${BASE}peca-coelho.png`,
    pronto: true,
  },
  {
    id: "sapo",
    nome: "Sapo",
    tipo: "peca-jogador",
    folha: "./assets/madia-hd/peca-sapo.png",
    recorteRgba: "./assets/madia-hd/peca-sapo.png",
    pronto: true,
  },
  {
    id: "panda",
    nome: "Panda",
    tipo: "peca-jogador",
    folha: "./assets/madia-hd/peca-panda.png",
    recorteRgba: "./assets/madia-hd/peca-panda.png",
    pronto: true,
  },
  {
    id: "tigre",
    nome: "Tigre",
    tipo: "peca-jogador",
    folha: `${BASE}peca-tigre.png`,
    recorteRgba: `${BASE}peca-tigre.png`,
    pronto: true,
  },
  {
    id: "dado-dourado",
    nome: "Dado dourado",
    tipo: "item",
    folha: "./assets/madia-hd/dado-dourado.png",
    recorteRgba: "./assets/madia-hd/dado-dourado.png",
    pronto: true,
  },
  {
    id: "bau",
    nome: "Baú",
    tipo: "item",
    folha: `${BASE}bau-tesouro.png`,
    recorteRgba: `${BASE}bau-tesouro.png`,
    pronto: true,
  },
]);

export const CASAS_TEMATICAS = Object.freeze([
  {
    id: "casa-sol",
    nome: "Casa Sol",
    tema: "sol",
    folha: `${BASE}casa-sol.png`,
    recorteRgba: `${BASE}casa-sol.png`,
    pronto: true,
  },
  {
    id: "casa-vento",
    nome: "Casa Vento",
    tema: "vento",
    folha: `${BASE}casa-vento.png`,
    recorteRgba: `${BASE}casa-vento.png`,
    pronto: true,
  },
  {
    id: "casa-folha",
    nome: "Casa Folha",
    tema: "folha",
    folha: "./assets/madia-hd/casa-folha.png",
    recorteRgba: "./assets/madia-hd/casa-folha.png",
    pronto: true,
  },
]);

export function pecaPorId(id) {
  return (
    PECAS_TABULEIRO.find((p) => p.id === id) ||
    CASAS_TEMATICAS.find((c) => c.id === id) ||
    null
  );
}

export function catalogoCompleto() {
  return [...PECAS_TABULEIRO, ...CASAS_TEMATICAS];
}

export function pecasJogador() {
  return PECAS_TABULEIRO.filter((p) => p.tipo === "peca-jogador");
}

export function itensTabuleiro() {
  return PECAS_TABULEIRO.filter((p) => p.tipo === "item");
}

/** Src preferindo recorte RGBA quando marcado como pronto. */
export function srcPeca(item) {
  if (!item) return `${BASE}peca-coelho.png`;
  return item.pronto ? item.recorteRgba : item.folha;
}

export function markupCatalogoPecas() {
  const bloco = (titulo, lista) => `
    <div class="mm-pecas-grupo">
      <h2 class="mm-pecas-titulo">${titulo}</h2>
      <ul class="mm-pecas-grade">
        ${lista
          .map(
            (p) => `
          <li class="mm-peca-card" data-peca-id="${p.id}">
            <span class="mm-peca-foto">
              <img src="${srcPeca(p)}" alt="" width="240" height="240" decoding="async" />
            </span>
            <span class="mm-peca-nome">${p.nome}</span>
          </li>`
          )
          .join("")}
      </ul>
    </div>`;

  return [
    bloco("Peças de jogador", pecasJogador()),
    bloco("Itens", itensTabuleiro()),
    bloco("Casas temáticas", CASAS_TEMATICAS),
  ].join("");
}
