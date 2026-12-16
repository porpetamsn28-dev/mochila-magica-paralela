// Reaproveitado de beca4c55. O perfil fica no aparelho, fora do estado da partida.
import { avatarPorId } from "../../lib/mm-avatar.js";
import { avatarHumano } from "../../lib/mm-avatar-humano.js";
import { charadasDoAno, charadasLegadasDoAno, charadasV2DoAno } from "./trilha-charadas.js";

export const AVATARES = {
  coelho: { nome: "Coelho", simbolo: "🐰" },
  sapo: { nome: "Sapo", simbolo: "🐸" },
  panda: { nome: "Panda", simbolo: "🐼" },
  tigre: { nome: "Tigre", simbolo: "🐯" },
};

export const CASAS = {
  largada: ["⚑", "Largada", "Acerte uma pergunta para começar."],
  pergunta: ["?", "Pergunta", "Escolha uma das três respostas."],
  presente: ["🎁", "Presente", "Resolva uma charada para ganhar um prêmio."],
  desafio: ["✦", "Desafio", "Resolva uma charada."],
  foguete: ["🚀", "Foguete", "Avance mais três casas."],
  gira: ["↻", "Gira de novo", "Gire a roleta mais uma vez na mesma vez."],
  lesma: ["🐌", "Lesma", "Na próxima rodada da roleta, ande metade do número, arredondando para cima."],
  soneca: ["💤", "Soneca", "Descanse uma rodada. Depois volte a jogar."],
  tesouro: ["★", "Tesouro", "Chegue até aqui para encontrar o tesouro."]
};

export const PRESENTES = {
  pegadas: ["Pegadas douradas", "Mostre um dedo ou diga «um passo».", "Avance uma casa."],
  atalho: ["Atalho da floresta", "Conte dois objetos que você vê.", "Avance duas casas."],
  roda: ["Roleta amiga", "Diga ou aponte quem está jogando com você.", "Gire mais uma vez."],
  escudo: ["Escudo da trilha", "Descreva seu avatar em uma palavra ou aponte para ele.", "Proteção contra a próxima Lesma ou Soneca."],
  lupa: ["Lupa de pistas", "Escolha uma cor que aparece no tabuleiro.", "Elimine uma resposta incorreta em uma pergunta."],
  estrela: ["Estrela brilhante", "Diga ou mostre uma descoberta de hoje.", "Ganhe uma estrela na sua coleção."]
};

export const CHEGADA = 39;
const PRIMEIRA_CASA_FINAL = 35;
const RECUO_RECUPERACAO = 1;

export function embaralhar(itens, sortear = Math.random) {
  const copia = [...itens];
  for (let i = copia.length - 1; i > 0; i--) {
    const outra = Math.floor(sortear() * (i + 1));
    [copia[i], copia[outra]] = [copia[outra], copia[i]];
  }
  return copia;
}

export function criarTabuleiro(sortear = Math.random) {
  const intervalos = embaralhar(Array.from({ length: 22 }, (_, i) => i + 1), sortear).slice(0, 15).sort((a, b) => a - b);
  const posicoes = intervalos.map((lacuna, i) => lacuna + i + 1);
  const foguetes = new Set(embaralhar(posicoes.filter((i) => i < PRIMEIRA_CASA_FINAL), sortear).slice(0, 2));
  const especiais = embaralhar([
    ...Object.keys(PRESENTES).map((premio) => ({ tipo: "presente", premio })),
    ...Array.from({ length: 3 }, () => ({ tipo: "desafio" })),
    { tipo: "gira" }, { tipo: "gira" }, { tipo: "lesma" }, { tipo: "soneca" }
  ], sortear);
  const tabuleiro = Array.from({ length: 40 }, () => ({ tipo: "pergunta" }));
  tabuleiro[0] = { tipo: "largada" };
  tabuleiro[CHEGADA] = { tipo: "tesouro" };
  for (const i of posicoes) tabuleiro[i] = foguetes.has(i) ? { tipo: "foguete" } : especiais.pop();
  return tabuleiro;
}

export function criarPartida(ano, materia, avatares, banco, sortear = Math.random) {
  if (!Array.isArray(avatares) || avatares.length<1 || avatares.length>4 ||
      new Set(avatares).size !== avatares.length ||
      !avatares.every(id => avatarPorId(id) || avatarHumano(id))) {
    throw new RangeError("Selecione de um a quatro personagens diferentes.");
  }
  const perguntas = banco instanceof Map ? [...banco.values()] : banco;
  return {
    versao: 1, ano, materia, tabuleiro: criarTabuleiro(sortear), vez: 0,
    baralho: embaralhar(perguntas.map((pergunta) => pergunta.id), sortear), cursor: 0,
    jogadores: avatares.map((avatar) => ({
      avatar, casa: 0, giros: 0, saiu: false, pula: false, lento: false,
      escudo: false, lupa: 0, estrelas: 0,
    })),
    etapa: "pronto", pergunta: null, escondida: null, pendencia: null, roleta: null, evento: null,
    mensagem: "Acerte a pergunta de saída para tirar seu personagem da largada."
  };
}

export function jogadorDaVez(partida) { return partida.jogadores[partida.vez]; }

export function tetoDaRoleta(jogador) { return jogador.giros < 3 ? 4 : 6; }

function perguntar(partida, banco, saida = false) {
  const pergunta = banco.get(partida.baralho[partida.cursor]);
  partida.escondida = null;
  if (!pergunta) {
    iniciarCharada(partida, { liberaSaida: saida });
    return;
  }
  partida.cursor += 1;
  partida.etapa = "pergunta";
  partida.pergunta = { id: pergunta.id, saida, ordem: embaralhar([0, 1, 2]) };
  partida.mensagem = saida ? "Pergunta de saída" : "Casa de Pergunta";
}

export function buscarCharada(ano, id) {
  if (typeof id !== "string") return null;
  let bancoDoAno = charadasDoAno;
  if (id.startsWith("charada-v2-")) bancoDoAno = charadasV2DoAno;
  else if (id.startsWith("charada-")) bancoDoAno = charadasLegadasDoAno;
  return bancoDoAno(ano).find(q => q.id === id) || null;
}

export function iniciarCharada(partida, pendencia = {}) {
  if (!partida.baralhoCharadas || (pendencia.recuperacao && partida.cursorCharadas >= partida.baralhoCharadas.length)) {
    partida.baralhoCharadas = embaralhar(charadasDoAno(partida.ano).map(q => q.id));
    partida.cursorCharadas = 0;
  }
  const id = partida.baralhoCharadas[partida.cursorCharadas];
  const q = buscarCharada(partida.ano, id);
  if (!q) {
    partida.pendencia = null;
    if (pendencia.liberaSaida && !pendencia.recuperacao) {
      jogadorDaVez(partida).saiu = true;
      partida.etapa = "girar";
      partida.mensagem = "As perguntas acabaram. Gire a roleta para começar!";
    } else {
      encerrarVez(partida, "As charadas desta partida acabaram. Continue a aventura!");
    }
    return;
  }
  partida.cursorCharadas++;
  partida.etapa = "charada";
  partida.pendencia = pendencia;
  partida.charada = { id, ordem: embaralhar([0, 1, 2]) };
  partida.mensagem = pendencia.recuperacao ? "Charada de recuperação" : "Desafio";
}

export function responderCharada(partida, alternativa) {
  if (partida.etapa !== "charada" || ![0, 1, 2].includes(alternativa)) return;
  const q = buscarCharada(partida.ano, partida.charada?.id);
  if (!q) return;
  const acertou = alternativa === q.correta;
  partida.charada = null;
  partida.etapa = "resultado-charada";
  partida.resultadoCharada = { acertou };
  partida.mensagem = acertou ? "Desafio vencido!" : `Não foi dessa vez! A resposta correta é ${q.opcoes[q.correta]}.`;
}

export function continuarCharada(partida) {
  if (partida.etapa !== "resultado-charada") return;
  const acertou = partida.resultadoCharada.acertou;
  partida.resultadoCharada = null;
  if (partida.pendencia?.recuperacao && !acertou) {
    const jogador = jogadorDaVez(partida);
    const anterior = jogador.casa;
    jogador.casa = Math.max(0, anterior - RECUO_RECUPERACAO);
    partida.pendencia = null;
    encerrarVez(partida, jogador.casa < anterior
      ? "Você voltou para a casa " + (jogador.casa + 1) + "."
      : "Continue a aventura!");
  } else if (acertou && partida.pendencia?.premio) {
    partida.etapa = "presente";
    concluirMissao(partida, true);
  } else if (acertou && partida.pendencia?.liberaSaida) {
    partida.pendencia = null;
    jogadorDaVez(partida).saiu = true;
    partida.etapa = "girar";
    partida.mensagem = "Gire a roleta para sair.";
  } else {
    const venceu = partida.pendencia?.recuperacao ? "Desafio vencido! Você manteve sua posição." : "Desafio vencido!";
    partida.pendencia = null;
    encerrarVez(partida, acertou ? venceu : "Continue a aventura!");
  }
}

function encerrarVez(partida, mensagem) {
  partida.etapa = "passar";
  partida.mensagem = mensagem;
}

function avancar(partida, passos) {
  const jogador = jogadorDaVez(partida);
  jogador.casa = Math.min(CHEGADA, jogador.casa + passos);
  if (jogador.casa !== CHEGADA) return false;
  partida.evento = { tipo: "tesouro", casa: CHEGADA };
  partida.etapa = "tesouro";
  const avatar = avatarPorId(jogador.avatar) ?? avatarHumano(jogador.avatar) ?? { nome: "Seu personagem" };
  partida.mensagem = `${avatar.nome} encontrou o tesouro!`;
  return true;
}

function resolverCasa(partida, banco) {
  const jogador = jogadorDaVez(partida);
  const casa = partida.tabuleiro[jogador.casa];
  partida.evento = { tipo: casa.tipo, casa: jogador.casa };
  switch (casa.tipo) {
    case "pergunta": perguntar(partida, banco); break;
    case "presente":
    case "desafio":
      iniciarCharada(partida, casa);
      break;
    case "foguete":
      if (!avancar(partida, 3)) encerrarVez(partida, "O Foguete levou seu personagem três casas adiante!");
      break;
    case "gira":
      partida.etapa = "girar";
      partida.mensagem = "Gira de novo! Sua vez continua.";
      break;
    case "lesma":
    case "soneca":
      if (jogador.escudo) {
        jogador.escudo = false;
        encerrarVez(partida, "O escudo protegeu seu personagem.");
      } else if (casa.tipo === "lesma") {
        jogador.lento = true;
        encerrarVez(partida, "Caminhada de Lesma no seu próximo giro.");
      } else {
        jogador.pula = true;
        encerrarVez(partida, "Seu personagem vai descansar uma rodada.");
      }
      break;
  }
}

export function iniciarVez(partida, banco) {
  if (partida.etapa !== "pronto") return;
  const jogador = jogadorDaVez(partida);
  if (jogador.pula) {
    jogador.pula = false;
    partida.evento = { tipo: "soneca", casa: jogador.casa };
    encerrarVez(partida, "Seu personagem tirou uma Soneca. Na próxima rodada, ele volta à trilha.");
  } else if (!jogador.saiu) {
    perguntar(partida, banco, true);
  } else {
    partida.etapa = "girar";
    partida.mensagem = `Você está na casa ${jogador.casa + 1}. Gire a roleta para avançar.`;
  }
}

export function girarRoleta(partida, banco, sortear = Math.random) {
  if (partida.etapa !== "girar") return;
  const jogador = jogadorDaVez(partida);
  const teto = tetoDaRoleta(jogador);
  const valor = 1 + Math.floor(sortear() * teto);
  const passos = jogador.lento ? Math.ceil(valor / 2) : valor;
  jogador.giros += 1;
  jogador.lento = false;
  partida.roleta = { valor, teto, passos };
  if (!avancar(partida, passos)) resolverCasa(partida, banco);
}

export function usarLupa(partida, banco) {
  const jogador = jogadorDaVez(partida);
  if (partida.etapa !== "pergunta" || jogador.lupa < 1 || partida.escondida !== null) return;
  const correta = banco.get(partida.pergunta.id).correta;
  partida.escondida = partida.pergunta.ordem.find((i) => i !== correta);
  jogador.lupa -= 1;
}

export function responder(partida, banco, alternativa) {
  if (partida.etapa !== "pergunta" || ![0, 1, 2].includes(alternativa) || alternativa === partida.escondida) return;
  const jogador = jogadorDaVez(partida);
  const { id, saida } = partida.pergunta;
  const pergunta = banco.get(id);
  partida.pergunta = null;
  if (alternativa !== pergunta.correta) {
    iniciarCharada(partida, {
      recuperacao: true,
      liberaSaida: saida,
      respostaAnterior: pergunta.opcoes[pergunta.correta],
    });
  } else if (saida) {
    jogador.saiu = true;
    partida.etapa = "girar";
    partida.mensagem = "Você abriu a largada! Gire a roleta para sair.";
  } else {
    encerrarVez(partida, "Você acertou a pergunta!");
  }
}

export function concluirMissao(partida, feita) {
  if (!["presente", "desafio", "fala"].includes(partida.etapa)) return;
  const jogador = jogadorDaVez(partida);
  const { etapa, pendencia } = partida;
  partida.pendencia = null;
  if (etapa === "fala" && pendencia.liberaSaida) {
    jogador.saiu = true;
    partida.etapa = "girar";
    partida.mensagem = "Gire a roleta para sair.";
    return;
  }
  if (etapa !== "presente" || !feita) {
    encerrarVez(partida, feita ? "Missão concluída!" : "Tudo bem. Continue no seu ritmo.");
    return;
  }
  switch (pendencia.premio) {
    case "pegadas":
    case "atalho":
      if (avancar(partida, pendencia.premio === "pegadas" ? 1 : 2)) return;
      break;
    case "roda":
      partida.etapa = "girar";
      partida.mensagem = "Seu presente vale mais um giro!";
      return;
    case "escudo": jogador.escudo = true; break;
    case "lupa": jogador.lupa += 1; break;
    case "estrela": jogador.estrelas += 1; break;
  }
  encerrarVez(partida, `Presente recebido. ${PRESENTES[pendencia.premio][2]}`);
}

export function passarVez(partida, banco) {
  if (partida.etapa !== "passar") return;
  partida.vez = (partida.vez + 1) % partida.jogadores.length;
  partida.etapa = "pronto";
  partida.roleta = null;
  partida.evento = null;
  const jogador = jogadorDaVez(partida);
  if (partida.jogadores.length === 1 && jogador.saiu) {
    iniciarVez(partida, banco);
  } else {
    partida.mensagem = jogador.saiu
      ? `Você continua na casa ${jogador.casa + 1}. Toque em Começar a vez.`
      : "Sua vez! Toque em Começar a vez.";
  }
}

export function continuarRodada(partida, banco, sortear = Math.random) {
  if (partida.etapa !== "passar") return;
  passarVez(partida, banco);
  iniciarRodada(partida, banco, sortear);
}

export function iniciarRodada(partida, banco, sortear = Math.random) {
  if (partida.etapa === "pronto") iniciarVez(partida, banco);
  if (partida.etapa === "girar") girarRoleta(partida, banco, sortear);
}

