// URL relativa ao módulo para funcionar também nas páginas dentro de jogos/.
export function iconMateria(id) {
  if (id === "historia") {
    return new URL("../assets/icones-hd-03/05-icone-historias.png", import.meta.url).href;
  }
  // O globo mantém o nome do arquivo original do acervo.
  const nome = id === "geografia" ? "historia-geografia" : id;
  return new URL(`../assets/ord-mm-008/v01/estaticos/icone-${nome}.png`, import.meta.url).href;
}
