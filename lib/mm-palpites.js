// Não persiste áudio ou transcrições. Os acentos ficam na palavra exibida.
const nomes = {
  a:"A", be:"B", ce:"C", de:"D", e:"E", efe:"F", ge:"G", aga:"H",
  i:"I", jota:"J", ca:"K", ka:"K", ele:"L", eme:"M", ene:"N", o:"O",
  pe:"P", que:"Q", erre:"R", esse:"S", te:"T", u:"U", ve:"V",
  dablio:"W", dabliu:"W", "duplo ve":"W", "ve duplo":"W", xis:"X", ipsilon:"Y", ze:"Z"
};
const limpar = s => typeof s === "string" ? s.trim().toLowerCase().normalize("NFD")
  .replace(/\p{M}/gu,"").replace(/[.!?,]+$/,"").replace(/\s+/g," ").trim() : "";

export function letraFalante(texto) {
  const t = limpar(texto).replace(/^(?:a )?letra /,"");
  if (/^[a-z]$/.test(t)) return t.toUpperCase();
  return Object.hasOwn(nomes,t) ? nomes[t] : undefined;
}

export function chavePalavra(texto) {
  const t = limpar(texto);
  return /^[a-z]+(?:[ '-][a-z]+)*$/.test(t) ? t.replace(/[ '-]/g,"").toUpperCase() : "";
}

export function palpite(texto) {
  const t = limpar(texto);
  const letra = letraFalante(t);
  if (letra) return {tipo:"letra", valor:letra};
  if (/^(?:a )?palavra(?: e)?$/.test(t)) return;
  if (/^(?:a )?letra\b/.test(t)) return;
  const palavra = t.replace(/^(?:(?:a )?palavra(?: e)? |eu acho que e |e a palavra )/,"");
  const chave = chavePalavra(palavra);
  if (chave.length < 2 || chave.length > 48 || palavra.split(" ").length > 6) return;
  return {tipo:"palavra", valor:palavra.toUpperCase()};
}
