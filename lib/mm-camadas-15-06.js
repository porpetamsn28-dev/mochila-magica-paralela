// Opções do pacote aprovado; escolhas independentes, sem gênero.
export const opcoesCamadas = Object.freeze({
  corpo:["01","02"], cabelo:["nenhum","cachos","liso","ondas","trancas"],
  cor:["preto","castanho","cobre","mel"], camisa:["branca","broto","sol"],
  colete:["nenhum","flor","folha"], colar:["nenhum","bussola","estrela"],
  oculos:["nenhum","ambar","musgo"]
});
export const inicialCamadas = Object.freeze({modelo:"camadas-15-06",corpo:"01",cabelo:"cachos",cor:"castanho",camisa:"branca",colete:"nenhum",colar:"nenhum",oculos:"nenhum"});
export function validarCamadas(valor) {
  if (valor?.modelo !== "camadas-15-06") return null;
  const resultado={modelo:valor.modelo};
  for (const [chave, lista] of Object.entries(opcoesCamadas)) {
    if (!lista.includes(valor[chave])) return null;
    resultado[chave]=valor[chave];
  }
  return resultado;
}
export function arquivosCamadas(v) {
  return [`avatar-base-${v.corpo}.png`,
    v.camisa === "branca" ? null : `avatar-camisa-${v.camisa}-${v.corpo}.png`,
    v.colete === "nenhum" ? null : `avatar-colete-${v.colete}-${v.corpo}.png`,
    v.colar === "nenhum" ? null : `avatar-colar-${v.colar}.png`,
    v.cabelo === "nenhum" ? null : `avatar-cabelo-${v.cabelo}-${v.cor}.png`,
    v.oculos === "nenhum" ? null : `avatar-oculos-${v.oculos}.png`].filter(Boolean);
}
