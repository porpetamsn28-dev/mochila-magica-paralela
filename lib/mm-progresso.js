const prefixo = "mm-atividade:";
const eventoProgresso = "mm-progresso";

export function atividadesConcluidas() {
  const concluidas = new Map();
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const chave = localStorage.key(i);
      if (chave?.startsWith(prefixo)) {
        concluidas.set(chave.slice(prefixo.length), Number(localStorage.getItem(chave)) || 0);
      }
    }
  } catch {
    // Preferências de privacidade podem desativar o armazenamento.
  }
  return concluidas;
}

export function concluirAtividade(id, estrelas = 0) {
  const chave = prefixo + id;
  try {
    if (localStorage.getItem(chave) !== null) return "existente";
    localStorage.setItem(chave, String(estrelas));
  } catch {
    return "temporaria";
  }
  window.dispatchEvent(new Event(eventoProgresso));
  return "nova";
}

export function acompanharProgresso(atualizar) {
  window.addEventListener(eventoProgresso, atualizar);
  window.addEventListener("storage", (e) => {
    if (e.key === null || e.key.startsWith(prefixo)) atualizar();
  });
}
