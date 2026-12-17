// Acervo publicado da Oficial, consultado sem copiar os ativos para a Paralela.
const base = "https://mochila-magica-previa.vercel.app/assets/ord-mm-020/v01/sfx/";
let atual;
const audios = new Map();
const disponiveis = new Set(["roleta", "passo", "acerto", "erro-suave", "carta-pergunta", "presente-bonus", "vitoria-bau"]);
export function prepararEfeitoOrd020(nome, habilitado) {
  if (!habilitado() || !disponiveis.has(nome)) return null;
  if (!audios.has(nome)) {
    const audio = new Audio(base + nome + ".ogg");
    audio.preload = "auto";
    audio.volume = 0.35;
    audios.set(nome, audio);
    audio.load();
  }
  return audios.get(nome);
}
export function tocarEfeitoOrd020(nome, habilitado, { volume = 0.35 } = {}) {
  const audio = prepararEfeitoOrd020(nome, habilitado);
  if (!audio) return;
  atual?.pause();
  audio.currentTime = 0;
  audio.volume = Math.max(0, Math.min(1, volume));
  atual = audio;
  audio.play().catch(() => {});
}

function interromperSeNecessario() {
  if (localStorage.getItem("mm-console-som") !== "completo") atual?.pause();
}
document.addEventListener("change", (event) => {
  if (event.target.name === "console-sound" && event.target.value !== "completo") atual?.pause();
});
window.addEventListener("storage", (event) => {
  if (event.key === "mm-console-som") interromperSeNecessario();
});
window.addEventListener("pagehide", () => atual?.pause());
