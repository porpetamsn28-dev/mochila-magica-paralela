import { palpite } from "./mm-palpites.js";
export { letraFalante } from "./mm-palpites.js";

export function conectarMicrofone({ botao, status, teclado, aoOuvir, aoPropor, antesDeOuvir }) {
  const Reconhecimento = window.SpeechRecognition || window.webkitSpeechRecognition;
  let ativo, limite;
  const rotulo = botao.querySelector("span") || botao;
  const texto = rotulo.textContent.trim();
  function mensagem(msg, abrir = false) {
    status.textContent = msg;
    status.hidden = !msg;
    if (abrir) teclado.open = true;
  }
  function terminar(msg = "", abrir = false) {
    clearTimeout(limite);
    const escuta = ativo;
    ativo = undefined;
    botao.setAttribute("aria-pressed","false");
    rotulo.textContent = texto;
    mensagem(msg, abrir);
    try { escuta?.abort(); } catch {}
  }
  const falha = () => terminar("Microfone indisponível. Use o teclado.", true);
  const repetir = () => terminar("Não entendi. Tente de novo ou use o teclado.");
  botao.addEventListener("click", () => {
    if (ativo) return terminar();
    if (!Reconhecimento) return falha();
    try {
      antesDeOuvir();
      const escuta = ativo = new Reconhecimento();
      escuta.lang = "pt-BR";
      escuta.maxAlternatives = 3;
      escuta.onresult = event => {
        if (ativo !== escuta) return;
        const resultado = event.results?.[event.resultIndex ?? 0];
        if (resultado?.isFinal === false) return;
        const p = palpite(resultado?.[0]?.transcript);
        if (!p) return repetir();
        terminar();
        if (p.tipo === "letra") aoOuvir(p.valor);
        else if (aoPropor) aoPropor(p.valor);
        else repetir();
      };
      escuta.onerror = ({error}) => {
        if (ativo !== escuta) return;
        if (error === "aborted") terminar();
        else if (error === "no-speech" || error === "audio-capture-timeout") repetir();
        else falha();
      };
      escuta.onend = () => { if (ativo === escuta) repetir(); };
      botao.setAttribute("aria-pressed","true");
      rotulo.textContent = "Parar de ouvir";
      mensagem("Ouvindo…");
      limite = setTimeout(() => { if (ativo === escuta) repetir(); }, 12000);
      escuta.start();
    } catch { falha(); }
  });
  return () => terminar();
}
