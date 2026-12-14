export const rotaPalavra = "#/jogo/palavra-secreta";
export const rotaTabuleiro = "#/jogo/tabuleiro";
export const TABULEIRO_HREF = "./jogos/tabuleiro.html";

export function criarRotaJogo({ controles, aoAbrir, aoFalhar, aoVoltar }) {
  const origem = location.origin;
  let quadro;
  let ativo = false;

  function enviar(tipo) {
    quadro?.elemento.contentWindow?.postMessage({ tipo }, origem);
  }

  window.addEventListener("message", (e) => {
    if (e.origin !== origem || e.source !== quadro?.elemento.contentWindow) return;
    if (e.data?.tipo === "palavra:pronto") {
      quadro.pronto = true;
      clearTimeout(quadro.timeout);
      if (ativo) mostrar();
    } else if (ativo && e.data?.tipo === "palavra:voltar") {
      aoVoltar();
    } else if (ativo && e.data?.tipo === "palavra:gesto") {
      controles.activate();
    }
  });

  function mostrar() {
    aoAbrir();
    quadro.elemento.hidden = false;
    enviar("palavra:mostrar");
  }

  return {
    abrir(query, arquivo, { titulo = "Palavra Secreta", prontoImediato = false } = {}) {
      ativo = true;
      const opcoes = new URLSearchParams();
      if (/^[1-5]$/.test(query.get("ano") ?? "")) opcoes.set("ano", query.get("ano"));
      if (/^[a-z]+$/.test(query.get("materia") ?? "")) opcoes.set("materia", query.get("materia"));
      const back = query.get("back");
      if (back && /^(\.\.\/)?index\.html#\/[\w/?=-]+$/.test(back)) opcoes.set("back", back);
      const chave = `${arquivo}?${opcoes}`;
      if (quadro && quadro.chave === chave) {
        if (quadro.pronto) mostrar();
        return;
      }
      if (quadro) {
        clearTimeout(quadro.timeout);
        quadro.elemento.remove();
      }
      const elemento = document.createElement("iframe");
      elemento.className = "mm-game-frame";
      elemento.title = titulo;
      elemento.allow = "microphone";
      elemento.hidden = true;
      if (!prontoImediato) opcoes.set("sessao", "lobby");
      elemento.src = `${arquivo}?${opcoes}`;
      const timeout = setTimeout(() => {
        if (prontoImediato) return;
        elemento.remove();
        quadro = undefined;
        if (ativo) aoFalhar();
      }, 12000);
      quadro = { elemento, chave, timeout, pronto: prontoImediato };
      document.body.append(elemento);
      if (prontoImediato) {
        elemento.addEventListener("load", () => {
          if (!ativo || quadro?.elemento !== elemento) return;
          quadro.pronto = true;
          clearTimeout(timeout);
          mostrar();
        }, { once: true });
      }
    },
    fechar() {
      if (!ativo) return;
      ativo = false;
      enviar("palavra:ocultar");
      if (quadro) quadro.elemento.hidden = true;
    },
  };
}
