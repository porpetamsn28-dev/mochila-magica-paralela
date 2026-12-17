// Acervo publicado da Oficial, consultado sem copiar os ativos para a Paralela.
const base = "https://mochila-magica-previa.vercel.app/assets/ord-mm-020/v01/sfx/";
let atual;
export function tocarEfeitoOrd020(nome, habilitado) {
  if (!habilitado() || !["roleta", "passo"].includes(nome)) return;
  atual?.pause();
  const audio = new Audio(base + nome + ".ogg");
  atual = audio;
  audio.volume = 0.35;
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
