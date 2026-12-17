import { atividadesConcluidas, acompanharProgresso } from "./mm-progresso.js";

const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
const soundOptions = [
  ["completo", "Voz + Trilha"],
  ["voz", "Só Voz"],
  ["mudo", "Mudo"],
];

function readPreference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function writePreference(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

const starKey = "mm-console-estrelas";
const maxStars = 999999;

function starCount() {
  const value = Number(readPreference(starKey));
  const anteriores = Number.isSafeInteger(value) ? Math.max(0, value) : 0;
  const conquistas = [...atividadesConcluidas().values()].reduce((total, pontos) => total + pontos, 0);
  return Math.min(maxStars, anteriores + conquistas);
}

export function connectConsoleStars(score) {
  if (!score) return;
  const value = score.querySelector("[data-console-score-value]");
  if (!value) return;
  const sync = () => {
    const count = starCount();
    value.textContent = String(count);
    score.setAttribute("aria-label", `Estrelas acumuladas: ${count}`);
  };
  window.addEventListener("pageshow", sync);
  acompanharProgresso(sync);
  window.addEventListener("storage", (event) => {
    if (event.key === starKey || event.key === null) sync();
  });
  sync();
}

export function connectLobbyBackdrop(video, isReduced) {
  let lobby = false;
  let rejected = false;
  const canPlay = () => lobby && !isReduced() && !document.hidden && !rejected;
  function hide() {
    video.pause();
    video.hidden = true;
  }
  function sync(active = lobby) {
    lobby = active;
    const source = video.dataset.src;
    if (!source || !canPlay()) return hide();
    video.muted = true;
    if (!video.hasAttribute("src")) video.src = source;
    video.play().catch(() => { if (video.paused) video.hidden = true; });
  }
  video.addEventListener("playing", () => {
    if (canPlay()) video.hidden = false;
    else hide();
  });
  video.addEventListener("error", () => {
    rejected = true;
    hide();
  });
  document.addEventListener("visibilitychange", () => sync());
  // Pause in the back/forward cache and recover from a restored lobby.
  window.addEventListener("pagehide", hide);
  window.addEventListener("pageshow", () => sync());
  return sync;
}

export function connectConsole({ onSoundChange, onMotionChange, onContrastChange } = {}) {
  const root = document.querySelector("[data-console-controls]");
  if (!root) {
    return {
      autoRead: () => false,
      voiceEnabled: () => true,
      effectsEnabled: () => true,
      isReduced: () => motionQuery.matches,
      isContrast: () => false,
      activate() {},
      setAmbience() {},
    };
  }
  const ambience = document.querySelector("[data-console-trilha]");
  const gear = root.closest("details.console-gear");
  const voiceWasEnabled = readPreference("mm-ps-voz") !== "false";
  const previousSound = voiceWasEnabled
    ? (readPreference("mm-ps-efeitos") === "false" ? "voz" : "completo")
    : "mudo";
  const savedSound = readPreference("mm-console-som");
  let sound = soundOptions.some(([value]) => value === savedSound) ? savedSound : previousSound;
  let lessMotion = readPreference("mm-ps-menos-movimento") === "true";
  let activated = false;
  let contrast = readPreference("mm-console-alto-contraste") === "true";
  const sharedActivatedKey = "mm-console-trilha-ativada";
  const defaultAmbience = ambience?.getAttribute("src");
  const defaultAmbienceKey = ambience?.dataset.track || "007-v01";
  let ambienceTrack = defaultAmbienceKey;
  const ambienceKey = () => `mm-console-trilha-${ambienceTrack}-posicao`;
  const canPlayAmbience = () => effectsEnabled() && !document.hidden;

  function saveAmbiencePosition() {
    if (!(ambience?.currentTime > 0)) return;
    try { sessionStorage.setItem(ambienceKey(), String(ambience.currentTime)); } catch {}
  }

  root.innerHTML = `
    <details class="console-sound">
      <summary class="console-control">
        <img class="mm-icone-som-1506" alt="" aria-hidden="true"> Som<span class="console-sound-label"></span>
      </summary>
      <div class="console-sound-options" role="group" aria-label="Configuração do som">
        ${soundOptions.map(([value, label]) => `
          <label><input type="radio" name="console-sound" value="${value}"> ${label}</label>`
        ).join("")}
      </div>
    </details>
    <button class="console-control" data-motion-toggle type="button" aria-pressed="false">
      <span class="console-pause" aria-hidden="true"></span> Menos movimento
    </button>
    <button class="console-control" data-contrast-toggle type="button" aria-pressed="false">
      Escuro de alto contraste
    </button>`;

  // A narração automática depende de uma escolha explícita.
  if (!document.getElementById("vozApoio")) {
    root.insertAdjacentHTML("beforeend",`<label class="console-control" style="white-space:normal;height:auto">
      <input id="vozApoio" type="checkbox"> Narrações automáticas da Mádia</label>`);
  }
  const leitura = document.getElementById("vozApoio");
  function sincronizarLeitura() {
    leitura.checked = readPreference("mm-voz-apoio") === "sim";
    if (!leitura.checked) window.MMExperiencia?.stopVoice();
  }
  sincronizarLeitura();
  leitura.addEventListener("change", () => {
    writePreference("mm-voz-apoio", leitura.checked ? "sim" : "nao");
    if (!leitura.checked) window.MMExperiencia?.stopVoice();
  });
  window.addEventListener("pageshow", e => { if (e.persisted) sincronizarLeitura(); });
  const soundMenu = root.querySelector("details");
  const soundLabel = root.querySelector(".console-sound-label");
  const motionButton = root.querySelector("[data-motion-toggle]");
  const contrastButton = root.querySelector("[data-contrast-toggle]");
  function syncContrast() {
    document.documentElement.classList.toggle("mm-contrast", contrast);
    contrastButton.setAttribute("aria-pressed", String(contrast));
    onContrastChange?.(contrast);
  }
  contrastButton.addEventListener("click", () => {
    contrast = !contrast;
    writePreference("mm-console-alto-contraste", String(contrast));
    syncContrast();
  });
  const isReduced = () => lessMotion || motionQuery.matches;
  const voiceEnabled = () => sound !== "mudo";
  const effectsEnabled = () => sound === "completo";

  function syncAmbience() {
    if (!ambience || (!ambience.hasAttribute("src") && !ambience.querySelector("source[src]"))) return;
    if (activated && canPlayAmbience()) {
      ambience.volume = 0.12;
      ambience.play().catch(() => {});
    } else {
      ambience.pause();
    }
  }

  function setAmbience(src = defaultAmbience, track = defaultAmbienceKey) {
    if (!ambience || !src || ambience.getAttribute("src") === src) return;
    saveAmbiencePosition();
    ambience.pause();
    ambienceTrack = track;
    ambience.src = src;
    syncAmbience();
  }

  function syncSound() {
    root.querySelector(`input[value="${sound}"]`).checked = true;
    const label = soundOptions.find(([value]) => value === sound)[1];
    soundLabel.textContent = ` · ${label}`;
    root.querySelector(".mm-icone-som-1506").src = new URL(`../assets/ord-15-06/v1/icone-${sound === "mudo" ? "mudo" : "som"}.png`, import.meta.url).href;
    soundMenu.querySelector("summary").setAttribute("aria-label", `Som, ${label}`);
    syncAmbience();
    onSoundChange?.(voiceEnabled(), effectsEnabled());
  }

  function syncMotion() {
    const reduced = isReduced();
    document.documentElement.classList.toggle("menos-movimento", reduced);
    motionButton.setAttribute("aria-pressed", String(reduced));
    motionButton.disabled = motionQuery.matches;
    motionButton.title = motionQuery.matches ? "Ativo pela preferência do dispositivo" : "";
    onMotionChange?.(reduced);
  }

  root.addEventListener("change", (event) => {
    if (event.target.name !== "console-sound") return;
    sound = event.target.value;
    writePreference("mm-console-som", sound);
    syncSound();
  });
  soundMenu.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !soundMenu.open) return;
    soundMenu.open = false;
    soundMenu.querySelector("summary").focus();
    event.stopPropagation();
  });
  function activate() {
    activated = true;
    try { sessionStorage.setItem(sharedActivatedKey, "true"); } catch {}
    if (ambience?.paused) syncAmbience();
  }

  function activateSound(event) {
    if (!event.isTrusted || (event.type === "keydown" && !["Enter", " "].includes(event.key))) return;
    activate();
  }

  window.addEventListener("storage", (event) => {
    if (event.key === "mm-voz-apoio" || event.key === null) sincronizarLeitura();
    if (event.key === "mm-console-som") {
      sound = soundOptions.some(([value]) => value === event.newValue) ? event.newValue : previousSound;
      syncSound();
    } else if (event.key === "mm-ps-menos-movimento") {
      lessMotion = event.newValue === "true";
      syncMotion();
    } else if (event.key === "mm-console-alto-contraste") {
      contrast = event.newValue === "true";
      syncContrast();
    }
  });

  document.addEventListener("click", activateSound, true);
  document.addEventListener("keydown", activateSound, true);
  document.addEventListener("click", (event) => {
    if (soundMenu.open && !soundMenu.contains(event.target)) soundMenu.open = false;
    if (gear?.open && !gear.contains(event.target)) gear.open = false;
  });
  gear?.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !gear.open) return;
    gear.open = false;
    gear.querySelector("summary")?.focus();
    event.stopPropagation();
  });
  ambience?.addEventListener("loadedmetadata", () => {
    try {
      const saved = Number(sessionStorage.getItem(ambienceKey()));
      if (saved > 0 && Number.isFinite(ambience.duration)) ambience.currentTime = saved % ambience.duration;
    } catch {}
  });
  try { activated = sessionStorage.getItem(sharedActivatedKey) === "true" || Number(sessionStorage.getItem(ambienceKey())) > 0; } catch {}
  window.addEventListener("pagehide", () => {
    saveAmbiencePosition();
    ambience?.pause();
  });
  window.addEventListener("pageshow", syncAmbience);
  document.addEventListener("visibilitychange", syncAmbience);
  motionButton.addEventListener("click", () => {
    lessMotion = !lessMotion;
    writePreference("mm-ps-menos-movimento", String(lessMotion));
    syncMotion();
  });
  motionQuery.addEventListener("change", syncMotion);

  syncSound();
  syncMotion();
  syncContrast();
  return { autoRead: () => leitura.checked && voiceEnabled(), voiceEnabled, effectsEnabled, isReduced, isContrast: () => contrast, activate, setAmbience };
}

export function connectParallax(root, isReduced) {
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  root.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || isReduced()) return;
    const card = event.target.closest("[data-console-depth]");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5));
    const y = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5));
    card.style.setProperty("--tilt-x", `${-y * 7}deg`);
    card.style.setProperty("--tilt-y", `${x * 7}deg`);
  });
  root.addEventListener("pointerout", (event) => {
    const card = event.target.closest("[data-console-depth]");
    if (!card || card.contains(event.relatedTarget)) return;
    card.style.removeProperty("--tilt-x");
    card.style.removeProperty("--tilt-y");
  });
}
