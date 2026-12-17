const base = new URL("../assets/ord-15-05/", import.meta.url).href;
export const falasJessica = Object.freeze({
  "regras": "ps-10862-como-jogar",
  "dicaLaranja": "lote2/ps-dica-laranja",
  "respostaLaranja": "lote2/ps-resposta-laranja",
  "incentivoBaloes": "lote2/ps-incentivo-baloes",
  "vitoriaRodada": "lote2/ps-vitoria-rodada",
  "casaDois": "lote2/tabuleiro-10893-casa-2",
  "repetida": "ps-10845-palavra-ja-tentada",
  "outra": "ps-10846-tente-outra-palavra",
  "fimRodada": "ps-10852-fim-da-rodada",
  "letraCerta": "geral-acerto-letra",
  "letraErrada": "geral-erro-letra",
  "turno": "geral-turno",
  "desafio": "geral-desafio-concluido",
  "recompensa": "geral-recompensa-desbloqueada",
  "giroExtra": "trilha-10799-gira-de-novo",
  "largada": "trilha-10807-largada",
  "acertoTrilha": "trilha-10808-acerto",
  "sair": "trilha-10809-gire-para-sair",
  "missao": "trilha-10810-missao-concluida",
  "incentivo": "trilha-10811-incentivo",
  "casaSol": "tabuleiro-10888-casa-sol",
  "casaVento": "tabuleiro-10890-casa-vento",
  "casaFolha": "tabuleiro-10892-casa-folha",
  "bau": "tabuleiro-10894-chegada-ao-bau"
});

export async function falarJessica(momentos, habilitada = () => true) {
  const experiencia = window.MMExperiencia;
  if (!experiencia) return false;
  const lista = Array.isArray(momentos) ? momentos : [momentos];
  for (const momento of lista) {
    if (!habilitada() || !Object.hasOwn(falasJessica, momento)) return false;
    if (!await experiencia.playKey(falasJessica[momento], { base })) return false;
  }
  return true;
}
