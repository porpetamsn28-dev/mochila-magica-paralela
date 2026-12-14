export function arremessarLetra(letra, avatar, alvo) {
  const origem = avatar.getBoundingClientRect();
  const destino = alvo.getBoundingClientRect();
  const dx = destino.x + destino.width / 2 - (origem.x + origem.width / 2);
  const dy = destino.y + destino.height / 2 - origem.y;
  avatar.animate([
    { transform: "none" },
    { transform: "translate(4px, -6px) rotate(8deg)" },
    { transform: "none" },
  ], { duration: 270, easing: "ease-out" });
  const ficha = document.createElement("span");
  ficha.className = "ps-arremesso";
  ficha.textContent = letra;
  ficha.setAttribute("aria-hidden", "true");
  ficha.style.left = `${origem.x + origem.width / 2}px`;
  ficha.style.top = `${origem.y}px`;
  document.body.append(ficha);
  const voo = ficha.animate([
    { transform: "translate(-50%, -50%)" },
    { transform: `translate(calc(-50% + ${dx * .52}px), calc(-50% + ${dy * .52 - 34}px)) rotate(13deg)` },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`, opacity: 0 },
  ], { duration: 320, easing: "ease-out" });
  voo.finished.then(() => ficha.remove(), () => ficha.remove());
}
