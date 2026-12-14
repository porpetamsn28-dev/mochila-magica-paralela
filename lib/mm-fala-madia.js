// O acervo de MP3 tem uma abertura genérica. A dica e a resposta dependem da rodada.
export function retornoMadia(evento, valor) {
  switch (evento) {
    case "dica": return "Dica: " + valor;
    case "letra": return "Isso mesmo! A letra " + valor + " faz parte da palavra.";
    case "descoberta": return "Você descobriu a palavra!";
    case "pouso": return "Tudo bem tentar de novo. A palavra era " + valor + ".";
    default: throw new Error("Momento de fala desconhecido");
  }
}

export function narrarMadia(experiencia, habilitada) {
  return async (texto) => {
    if (!habilitada()) return;
    // O sintetizador do dispositivo é provisório. Não atribuir esta voz à Jéssica.
    try {
      await experiencia.speak(texto, { respectReducedMotion: false });
    } catch {
      // A opção de leitura continua disponível sem voz instalada.
    }
  };
}
