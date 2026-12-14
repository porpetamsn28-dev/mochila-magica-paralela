/** Vídeos aprovados no lobby, com poses estáticas em movimento reduzido. */
export function connectLobbyMascot(root, base, isReduced, greet) {
  const scene = root.querySelector("[data-lobby-mascot]");
  const idle = scene.querySelector("[data-mascot-idle]");
  const response = scene.querySelector("[data-mascot-response]");
  const reaction = scene.querySelector("[data-mascot-reaction]");
  const pose = scene.querySelector("[data-mascot-pose]");
  const menu = root.querySelector(".console-menu");
  const button = root.querySelector("[data-mascot-greet]");
  const ctl = new AbortController();
  const options = { signal: ctl.signal };
  let waved = false;
  let closed = false;
  let timer;

  const playingAllowed = () => !closed && !document.hidden && !isReduced();
  function hideVideo(video) {
    video.pause();
    video.hidden = true;
  }
  function sync() {
    if (!playingAllowed()) {
      hideVideo(idle);
      hideVideo(reaction);
      return;
    }
    if (!idle.hasAttribute("src")) idle.src = base + "02-mascote-idle.mp4";
    idle.muted = true;
    idle.play().catch(() => { if (idle.paused) idle.hidden = true; });
  }
  function endReaction() {
    clearTimeout(timer);
    hideVideo(reaction);
    pose.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";
    pose.hidden = true;
    response.hidden = true;
  }
  function react(touch) {
    if (closed) return;
    clearTimeout(timer);
    hideVideo(reaction);
    pose.src = base + (touch ? "08-mascote-toque.webp" : "07-mascote-aceno.webp");
    pose.hidden = false;
    response.hidden = false;
    if (playingAllowed()) {
      reaction.src = base + (touch ? "04-mascote-toque.mp4" : "03-mascote-aceno.mp4");
      reaction.muted = true;
      reaction.play().catch(() => { if (reaction.paused) reaction.hidden = true; });
    }
    timer = setTimeout(endReaction, 5500);
  }
  function wave() {
    if (waved || isReduced() || !response.hidden) return;
    waved = true;
    react(false);
  }
  idle.addEventListener("playing", () => {
    if (playingAllowed()) idle.hidden = false;
    else hideVideo(idle);
  }, options);
  reaction.addEventListener("playing", () => {
    if (playingAllowed() && !response.hidden) reaction.hidden = false;
    else hideVideo(reaction);
  }, options);
  for (const video of [idle, reaction]) {
    video.addEventListener("error", () => hideVideo(video), options);
  }
  reaction.addEventListener("ended", endReaction, options);
  button?.addEventListener("click", () => { react(true); greet(); }, options);
  menu?.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") wave();
  }, options);
  menu?.addEventListener("focusin", wave, options);
  root.querySelector(".mm-atalhos-glass")?.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") wave();
  }, options);
  root.querySelector(".mm-atalhos-glass")?.addEventListener("focusin", wave, options);
  document.addEventListener("visibilitychange", sync, options);
  window.addEventListener("pagehide", () => { hideVideo(idle); hideVideo(reaction); }, options);
  window.addEventListener("pageshow", sync, options);
  sync();
  return { sync, dispose() {
    closed = true;
    ctl.abort();
    endReaction();
    hideVideo(idle);
  } };
}
