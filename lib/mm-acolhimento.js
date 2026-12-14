import { atividadesConcluidas } from "./mm-progresso.js";

const midias = new URL("../assets/ord-build-004/figueira/", import.meta.url);
const estagios = [
  ["Semente dourada", "figueira-estagio-1.png"],
  ["Broto", "figueira-estagio-2.png"],
  ["Muda", "figueira-estagio-3.png"],
  ["Árvore jovem", "figueira-estagio-4.png"],
  ["Figueira madura", "figueira-estagio-5.png"],
];

/** Figueira no cenário de fundo do Lobby (sem card separado). */
export function painelFigueira() {
  const etapa = Math.min(atividadesConcluidas().size, estagios.length - 1);
  const [nome, arquivo] = estagios[etapa];
  const src = new URL(arquivo, midias);
  const loop = etapa === estagios.length - 1
    ? `<video class="mm-figueira-loop" data-figueira-loop muted playsinline loop preload="none" disablepictureinpicture hidden data-src="./assets/ord-build-004/videos/loop-figueira-madura.mp4"></video>`
    : "";
  return `
    <div class="mm-figueira-fundo" data-figueira data-etapa="${etapa + 1}"
      role="img"
      aria-label="Minha figueira: ${nome}. Estágio ${etapa + 1} de ${estagios.length}.">
      <img class="mm-figueira-arte" src="${src}" alt="" width="360" height="480" decoding="async" />
      ${loop}
    </div>`;
}

/** Mantido para telas que ainda citam a Guia; Lobby ORD-BUILD-004 não empilha o card. */
export function painelGuia() {
  return "";
}
