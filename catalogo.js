import { ANOS, MATERIAS, cartoesMateria, quizHref } from "./data.js";

// As duas entradas leem o mesmo registro de atividades disponíveis.
const habilidadesPorArquivo = {
  "conto-fala": ["detetive", "aguia", "codigo"],
  "prefixo-sufixo": ["detetive", "codigo"],
  "pronomes-verbos": ["detetive", "codigo"],
  encontros: ["detetive", "aguia", "codigo"],
  silabas: ["detetive", "codigo"],
  "coletivos-adjetivos": ["detetive", "aguia"],
  obmep: ["misterio", "missao", "planos", "robos"],
  "tabelas-graficos": ["misterio", "detetive", "missao"],
  divisao: ["misterio", "missao", "codigo"],
  "solido-plano": ["misterio", "caminhos", "planos"],
  planificacoes: ["misterio", "caminhos", "planos"],
  astros: ["detetive", "caminhos"],
  "dia-noite": ["detetive", "caminhos", "codigo"],
  "planeta-terra": ["detetive", "caminhos"],
  "globo-mapa": ["detetive", "caminhos"],
  "cidade-campo": ["detetive", "caminhos"],
  plants: ["detetive", "aguia"],
  "now-ing": ["detetive", "codigo"],
  "some-any": ["detetive", "codigo"],
  receitas: ["detetive", "planos", "codigo", "robos"],
  brincadeiras: ["detetive", "aguia"],
};
export const habilidadesPalavra = new Set(["detetive", "aguia", "codigo"]);

export const catalogo = ANOS.flatMap((ano) => MATERIAS.flatMap((materia) =>
  cartoesMateria(ano.id, materia.id).filter((c) => c.href && c.ativo).map((c) => ({
    ...c,
    id: ano.id + "/" + c.arquivo,
    titulo: c.arquivo === "obmep" ? `Rumo à OBMEP · ${c.titulo}` : c.arquivo === "plants" ? "Plantas em inglês" : c.titulo,
    ano,
    materia,
    // Datas/estados demonstrativos da antiga prévia não bloqueiam o catálogo.
    estado: c.estado === "hoje" ? "hoje" : "aberto",
    estadoLabel: c.estado === "hoje" ? c.estadoLabel : null,
    estadoIcone: c.estado === "hoje" ? c.estadoIcone : null,
    habilidades: habilidadesPorArquivo[c.arquivo] ?? [],
  })),
));

export const totalDoAno = (id) => catalogo.filter((c) => c.ano.id === id).length;
export const porMateria = (ano, mat) => catalogo.filter((c) => c.ano.id === ano && c.materia.id === mat);
export const porHabilidade = (habilidade) => catalogo.filter((c) => c.habilidades.includes(habilidade));
export const abrirDoCatalogo = (c, back) => quizHref(c.ano.id, c.titulo, c.arquivo, back || `#/ano/${c.ano.id}?mat=${c.materia.id}`);
