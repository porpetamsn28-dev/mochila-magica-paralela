/** Conteúdo da prévia — textos v7 + estado do sistema atual (guia v2.1 / conferência). */

export const ANOS = [
  {
    id: 1,
    titulo: "Primeiras Descobertas",
    emoji: "🐣",
    ano: "1º ano",
    frase: "Letras, números e um mundo para explorar.",
    cor: "var(--ano-1)",
    icone: "ano-1-primeiras-descobertas-pintinho.png",
    atividades: 2,
  },
  {
    id: 2,
    titulo: "Novos Caminhos",
    emoji: "🐢",
    ano: "2º ano",
    frase: "Leitura, contas e o mundo à nossa volta.",
    cor: "var(--ano-2)",
    icone: "ano-2-novos-caminhos-tartaruga.png",
    atividades: 2,
  },
  {
    id: 3,
    titulo: "Grandes Aventuras",
    emoji: "🦊",
    ano: "3º ano",
    frase: "Conto, sílabas, divisão, sólidos, Terra e céu, cidade e campo e plantas em inglês.",
    cor: "var(--ano-3)",
    icone: "ano-3-grandes-aventuras-raposa.png",
    atividades: 22,
  },
  {
    id: 4,
    titulo: "Mentes Curiosas",
    emoji: "🦉",
    ano: "4º ano",
    frase: "Textos, frações e o nosso país.",
    cor: "var(--ano-4)",
    icone: "ano-4-mentes-curiosas-coruja-de-oculos.png",
    atividades: 2,
  },
  {
    id: 5,
    titulo: "Voo Alto",
    emoji: "🚀",
    ano: "5º ano",
    frase: "Revisão geral, com calma, a caminho do 6º ano.",
    cor: "var(--ano-5)",
    icone: "ano-5-voo-alto-foguete.png",
    atividades: 1,
  },
];

export const HABILIDADES = [
  {
    id: "misterio",
    titulo: "Mistério dos Números",
    area: "Raciocínio lógico e matemático",
    frase: "Brincar de pensar com números",
    cor: "var(--hab-misterio-numeros)",
    icone: "habilidade-01-misterio-dos-numeros-abaco.png",
    contagem: "7 atividades",
    indicado: "Indicado: 1º ao 4º ano",
  },
  {
    id: "detetive",
    titulo: "Detetive de Pistas",
    area: "Compreensão e interpretação",
    frase: "Entender o que a gente lê, vê e ouve",
    cor: "var(--hab-detetive-pistas)",
    icone: "habilidade-02-detetive-de-pistas-lupa.png",
    contagem: "16 atividades · 1 jogo",
    indicado: "Indicado: 1º ao 5º ano",
  },
  {
    id: "missao",
    titulo: "Missão Possível",
    area: "Resolução de problemas",
    frase: "Achar jeitos de resolver",
    cor: "var(--hab-missao-possivel)",
    icone: "habilidade-03-missao-possivel-quebra-cabeca.png",
    contagem: "6 atividades",
    indicado: "Indicado: 1º ao 4º ano",
  },
  {
    id: "aguia",
    titulo: "Mente de Águia",
    area: "Atenção e memória de trabalho",
    frase: "Prestar atenção e lembrar",
    cor: "var(--hab-mente-aguia)",
    icone: "habilidade-04-mente-de-aguia-aguia.png",
    contagem: "2 atividades · 1 jogo",
    indicado: "Indicado: 1º ao 5º ano",
  },
  {
    id: "planos",
    titulo: "Mestre dos Planos",
    area: "Planejamento e organização",
    frase: "Organizar antes de começar",
    cor: "var(--hab-mestre-planos)",
    icone: "habilidade-05-mestre-dos-planos-prancheta.png",
    contagem: "4 atividades",
    indicado: "Indicado: 1º ao 4º ano",
  },
  {
    id: "caminhos",
    titulo: "Explorador de Caminhos",
    area: "Percepção e orientação espacial",
    frase: "Saber onde as coisas estão",
    cor: "var(--hab-explorador-caminhos)",
    icone: "habilidade-06-explorador-de-caminhos-bussola.png",
    contagem: "4 atividades",
    indicado: "Indicado: 3º ano",
  },
  {
    id: "codigo",
    titulo: "Código Secreto",
    area: "Sequenciamento e padrões",
    frase: "Descobrir o que vem depois",
    cor: "var(--hab-codigo-secreto)",
    icone: "habilidade-07-codigo-secreto-sequencia.png",
    contagem: "8 atividades · 1 jogo",
    indicado: "Indicado: 1º ao 5º ano",
  },
  {
    id: "robos",
    titulo: "Comandante de Robôs",
    area: "Pensamento computacional",
    frase: "Dar ordens passo a passo",
    cor: "var(--hab-comandante-robos)",
    icone: "habilidade-08-comandante-de-robos-robo.png",
    contagem: "2 atividades",
    indicado: "Indicado: 3º ano",
  },
];

export const MATERIAS = [
  { id: "portugues", nome: "Português", cor: "var(--mat-portugues)", icone: "materia-portugues.png" },
  { id: "matematica", nome: "Matemática", cor: "var(--mat-matematica)", icone: "materia-matematica.png" },
  { id: "ciencias", nome: "Ciências", cor: "var(--mat-ciencias)", icone: "materia-ciencias.png" },
  { id: "historia", nome: "História", cor: "var(--mat-historia)", icone: "materia-historia.png" },
  { id: "geografia", nome: "Geografia", cor: "var(--mat-geografia)", icone: "materia-geografia.png" },
  { id: "ingles", nome: "Inglês", cor: "var(--mat-ingles)", icone: "materia-ingles.png" },
];

/** Descrições v7 (modulo.<nome>.descricao) — só para módulos ativos. */
const DESC = {
  "Pensar passo a passo: primeiros passos":
    "Os 4 passos do detetive para pensar com calma, com números até 20.",
  "Pensar passo a passo":
    "Problemas por partes, horas e calendário, no seu ritmo.",
  "Conto e discurso direto":
    "Conhecer quem conta a história e como escrever a fala dos personagens.",
  "Prefixo e sufixo": "Montar palavras novas com pedacinhos antes e depois.",
  "Pronomes e verbos":
    "Trocar nomes por pronomes e falar de ações no passado, presente e futuro.",
  "Encontros consonantais": "Achar duas consoantes juntinhas, como bl, cr e tr.",
  Sílabas: "Contar sílabas e descobrir qual delas a gente fala mais forte.",
  "Coletivos e adjetivos":
    "Descobrir nomes de grupos e palavras que dizem como as coisas são.",
  "Tabelas e gráficos": "Ler tabelas e gráficos de barras e comparar quantidades.",
  Divisão: "Repartir igualmente, formar grupos e ver o que sobra.",
  "Do sólido ao plano":
    "Descobrir faces, pontas e arestas e como cada sólido se abre.",
  "Simulador de planificações":
    "Ver cubos e pirâmides se abrirem e fecharem, no seu tempo.",
  "Astros e Sistema Solar":
    "Conhecer o Sol, os planetas e a Lua e a ordem em que ficam.",
  "Dia e noite":
    "Entender por que o Sol parece andar no céu e por que a noite chega.",
  "O planeta Terra": "Conhecer a água, o ar e as camadas da Terra.",
  "Globo e mapa": "Passear por continentes e oceanos no globo e no mapa.",
  "Cidade e campo":
    "Comparar a vida na cidade e no campo e ver como um ajuda o outro.",
  Plantas: "Ver como nasce um tomate e aprender palavras em inglês.",
  "Sempre ou agora?":
    "Frases em inglês sobre o que sempre acontece e o que acontece agora.",
  "Some e any": "Usar some e any em frases em inglês.",
  Receitas: "Aprender em inglês os verbos das receitas e montar um passo a passo.",
  Brincadeiras:
    "Aprender em inglês as instruções das brincadeiras, como o Corre Cotia.",
};

/** Arquivo HTML do site atual (assets/quizzes/<ano>/<arquivo>.html). */
const QUIZ_ARQUIVO = {
  "Pensar passo a passo: primeiros passos": "obmep",
  "Pensar passo a passo": "obmep",
  "Conto e discurso direto": "conto-fala",
  "Prefixo e sufixo": "prefixo-sufixo",
  "Pronomes e verbos": "pronomes-verbos",
  "Encontros consonantais": "encontros",
  Sílabas: "silabas",
  "Coletivos e adjetivos": "coletivos-adjetivos",
  "Tabelas e gráficos": "tabelas-graficos",
  Divisão: "divisao",
  "Do sólido ao plano": "solido-plano",
  "Simulador de planificações": "planificacoes",
  "Astros e Sistema Solar": "astros",
  "Dia e noite": "dia-noite",
  "O planeta Terra": "planeta-terra",
  "Globo e mapa": "globo-mapa",
  "Cidade e campo": "cidade-campo",
  Plantas: "plants",
  "Sempre ou agora?": "now-ing",
  "Some e any": "some-any",
  Receitas: "receitas",
  Brincadeiras: "brincadeiras",
};

/** estado: aberto | hoje | amanha | concluido | logo | breve */
const MODULOS_POR_ANO = {
  1: {
    matematica: [
      {
        titulo: "Pensar passo a passo: primeiros passos",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC["Pensar passo a passo: primeiros passos"],
        arquivo: "obmep",
      },
    ],
  },
  2: {
    matematica: [
      {
        titulo: "Pensar passo a passo",
        tipo: "quiz",
        estado: "aberto",
        descricao: "Problemas de duas etapas e sequências, um passo de cada vez.",
        arquivo: "obmep",
      },
    ],
  },
  3: {
    portugues: [
      {
        titulo: "Conto e discurso direto",
        tipo: "quiz",
        estado: "hoje",
        descricao: DESC["Conto e discurso direto"],
        arquivo: "conto-fala",
      },
      {
        titulo: "Prefixo e sufixo",
        tipo: "quiz",
        estado: "concluido",
        descricao: DESC["Prefixo e sufixo"],
        arquivo: "prefixo-sufixo",
      },
      {
        titulo: "Pronomes e verbos",
        tipo: "quiz",
        estado: "amanha",
        descricao: DESC["Pronomes e verbos"],
        arquivo: "pronomes-verbos",
      },
      {
        titulo: "Encontros consonantais",
        tipo: "quiz",
        estado: "logo",
        descricao: DESC["Encontros consonantais"],
        arquivo: "encontros",
      },
      {
        titulo: "Sílabas",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC.Sílabas,
        arquivo: "silabas",
      },
      {
        titulo: "Coletivos e adjetivos",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC["Coletivos e adjetivos"],
        arquivo: "coletivos-adjetivos",
      },
    ],
    matematica: [
      {
        titulo: "Pensar passo a passo",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC["Pensar passo a passo"],
        arquivo: "obmep",
      },
      {
        titulo: "Tabelas e gráficos",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC["Tabelas e gráficos"],
        arquivo: "tabelas-graficos",
      },
      {
        titulo: "Divisão",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC.Divisão,
        arquivo: "divisao",
      },
      {
        titulo: "Do sólido ao plano",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC["Do sólido ao plano"],
        arquivo: "solido-plano",
      },
      {
        titulo: "Simulador de planificações",
        tipo: "atividade",
        estado: "aberto",
        descricao: DESC["Simulador de planificações"],
        arquivo: "planificacoes",
      },
    ],
    ciencias: [
      {
        titulo: "Astros e Sistema Solar",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC["Astros e Sistema Solar"],
        arquivo: "astros",
      },
      {
        titulo: "Dia e noite",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC["Dia e noite"],
        arquivo: "dia-noite",
      },
      {
        titulo: "O planeta Terra",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC["O planeta Terra"],
        arquivo: "planeta-terra",
      },
      {
        titulo: "Globo e mapa",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC["Globo e mapa"],
        arquivo: "globo-mapa",
      },
    ],
    geografia: [
      {
        titulo: "Cidade e campo",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC["Cidade e campo"],
        arquivo: "cidade-campo",
      },
    ],
    ingles: [
      {
        titulo: "Plantas",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC.Plantas,
        arquivo: "plants",
      },
      {
        titulo: "Sempre ou agora?",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC["Sempre ou agora?"],
        arquivo: "now-ing",
      },
      {
        titulo: "Some e any",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC["Some e any"],
        arquivo: "some-any",
      },
      {
        titulo: "Receitas",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC.Receitas,
        arquivo: "receitas",
      },
      {
        titulo: "Brincadeiras",
        tipo: "quiz",
        estado: "aberto",
        descricao: DESC.Brincadeiras,
        arquivo: "brincadeiras",
      },
    ],
  },
  4: {
    matematica: [
      {
        titulo: "Pensar passo a passo",
        tipo: "quiz",
        estado: "aberto",
        descricao: "Números maiores e frações, com os mesmos 4 passos.",
        arquivo: "obmep",
      },
    ],
  },
  5: {},
};

export function quizHref(anoId, titulo, arquivo, back = "#/inicio") {
  const file = arquivo || QUIZ_ARQUIVO[titulo];
  if (!file || !anoId) return null;
  const src = `./assets/quizzes/${anoId}/${file}.html`;
  const q = new URLSearchParams({
    src,
    titulo: titulo || "Atividade",
    back: back.startsWith("#") ? `./index.html${back}` : back,
  });
  return `./atividade.html?${q.toString()}`;
}

const TIPOS_PADRAO = [
  {
    key: "descubra",
    tag: "descobrir",
    titulo: "Descubra",
    texto: "Um resumo com figuras e exemplos.",
    cor: "var(--cartao-descubra)",
    icone: "cartao-descubra.png",
  },
  {
    key: "exercicios",
    tag: "exercícios",
    titulo: "Exercícios",
    texto: "Atividades para praticar, com a resposta na hora.",
    cor: "var(--cartao-exercicios)",
    icone: "cartao-exercicios.png",
  },
  {
    key: "quiz",
    tag: "quiz",
    titulo: "Quiz",
    texto: "Perguntas rápidas para ganhar estrelas.",
    cor: "var(--cartao-quiz)",
    icone: "cartao-quiz.png",
  },
];

const ESTADO_META = {
  hoje: { label: "Módulo de hoje", iconeB: "b-icone-modulo-de-hoje.png" },
  amanha: { label: "Abre amanhã", iconeB: "b-icone-abre-amanha.png" },
  concluido: { label: "Concluído", iconeB: "b-icone-concluido.png" },
  logo: { label: "Abre logo", iconeB: null },
  aberto: { label: null, iconeB: null },
  breve: { label: "em breve", iconeB: null },
};

export function cartoesMateria(anoId, materiaId) {
  const mods = MODULOS_POR_ANO[anoId]?.[materiaId] || [];
  if (mods.length) {
    return mods.map((m) => {
      const estado = m.estado || "aberto";
      const meta = ESTADO_META[estado] || ESTADO_META.aberto;
      return {
        titulo: m.titulo,
        tag: m.tipo === "atividade" ? "atividade" : "quiz",
        texto: m.descricao,
        cor: m.tipo === "atividade" ? "var(--cartao-descubra)" : "var(--cartao-quiz)",
        icone: m.tipo === "atividade" ? "cartao-descubra.png" : "cartao-quiz.png",
        ativo: estado !== "breve",
        estado,
        estadoLabel: meta.label,
        estadoIcone: meta.iconeB,
        arquivo: m.arquivo || QUIZ_ARQUIVO[m.titulo] || null,
        href: quizHref(
          anoId,
          m.titulo,
          m.arquivo,
          `#/ano/${anoId}?mat=${materiaId}`
        ),
      };
    });
  }
  return TIPOS_PADRAO.map((t) => ({
    ...t,
    ativo: false,
    estado: "breve",
    estadoLabel: "em breve",
    estadoIcone: null,
  }));
}

/** Cartão “Módulo de hoje” do Início (amostra: 3º ano · Conto). */
export const MODULO_HOJE = {
  titulo: "Conto e discurso direto",
  descricao: DESC["Conto e discurso direto"],
  anoId: 3,
  anoLabel: "3º ano",
  materia: "Português",
  href: quizHref(3, "Conto e discurso direto", "conto-fala", "#/ano/3?mat=portugues"),
};

export const PALAVRA_SECRETA_HREF = "./jogos/palavra-secreta.html";

export function seloAtividades(n) {
  if (n <= 0) return "chegando em breve";
  if (n === 1) return "1 atividade pronta";
  return `${n} atividades prontas`;
}
