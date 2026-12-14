/**
 * Áudio + movimento calmos da Mochila Mágica.
 * Nada toca sozinho no carregamento — só após gesto da criança.
 */
(function (global) {
  const REDUCED =
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  let unlocked = false;
  let currentUtter = null;
  let currentAudio = null;
  let audioContext = null;
  let voiceReady = null;
  /** Gerações descartam falas antigas que ainda esperavam vozes. */
  let speakGen = 0;

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    try {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (Ctx) {
        audioContext = new Ctx();
        if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
      }
    } catch {}
    if (global.speechSynthesis) global.speechSynthesis.getVoices();
  }

  function pickVoice() {
    if (!global.speechSynthesis) return null;
    const voices = global.speechSynthesis.getVoices() || [];
    return (
      voices.find((v) => /pt(-|_)BR/i.test(v.lang)) ||
      voices.find((v) => /^pt/i.test(v.lang)) ||
      voices.find((v) => /brazil|portug/i.test(v.name)) ||
      null
    );
  }

  function ensureVoices() {
    if (voiceReady) return voiceReady;
    voiceReady = new Promise((resolve) => {
      if (!global.speechSynthesis) return resolve(null);
      const now = global.speechSynthesis.getVoices();
      if (now && now.length) return resolve(pickVoice());
      global.speechSynthesis.addEventListener(
        "voiceschanged",
        () => resolve(pickVoice()),
        { once: true }
      );
      setTimeout(() => resolve(pickVoice()), 400);
    });
    return voiceReady;
  }

  function stopVoice() {
    speakGen += 1;
    if (currentUtter && global.speechSynthesis) {
      global.speechSynthesis.cancel();
      currentUtter = null;
    }
    if (currentAudio) {
      currentAudio.audio.pause();
      currentAudio.finish();
    }
  }

  /** Fala calma em PT-BR (após gesto). Cancela a fala anterior. */
  async function speak(text, { rate = 0.92, pitch = 1, respectReducedMotion = true } = {}) {
    if (!text || (respectReducedMotion && REDUCED)) return;
    unlock();
    if (!global.speechSynthesis) return;
    const myGen = ++speakGen;
    if (currentUtter && global.speechSynthesis) {
      global.speechSynthesis.cancel();
      currentUtter = null;
    }
    if (currentAudio) {
      currentAudio.audio.pause();
      currentAudio.finish();
    }
    const voice = await ensureVoices();
    // Outra fala começou enquanto as vozes carregavam — descartar esta.
    if (myGen !== speakGen) return;
    return new Promise((resolve) => {
      if (myGen !== speakGen) return resolve();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = "pt-BR";
      u.rate = rate;
      u.pitch = pitch;
      if (voice) u.voice = voice;
      currentUtter = u;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (currentUtter === u) currentUtter = null;
        resolve();
      };
      u.onend = finish;
      u.onerror = finish;
      // Alguns ambientes (headless / TTS mudo) não disparam onend.
      const ms = Math.min(12000, 900 + String(text).length * 70);
      setTimeout(finish, ms);
      try {
        global.speechSynthesis.speak(u);
      } catch {
        finish();
      }
    });
  }

  /** Toca MP3 do pacote (chave relativa a /assets/audios/). */
  function playKey(key, { base = "./assets/audios/" } = {}) {
    if (!key) return Promise.resolve();
    unlock();
    stopVoice();
    return new Promise((resolve) => {
      const a = new Audio(`${base}${key}.mp3`);
      const finish = (played) => {
        if (currentAudio?.audio === a) currentAudio = null;
        resolve(played);
      };
      currentAudio = { audio: a, finish };
      a.addEventListener("ended", () => finish(true), { once: true });
      a.addEventListener("error", () => finish(false), { once: true });
      a.play().catch(() => finish(false));
    });
  }

  /** Blip suave de acerto / quase (sem assustar). */
  function tone(kind = "ok", { respectReducedMotion = true } = {}) {
    if (respectReducedMotion && REDUCED) return;
    unlock();
    try {
      const ctx = audioContext;
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = kind === "ok" ? 523.25 : kind === "win" ? 659.25 : 392;
      g.gain.value = 0.0001;
      o.connect(g);
      g.connect(ctx.destination);
      const t = ctx.currentTime;
      if (kind === "pop") o.frequency.exponentialRampToValueAtTime(155, t + 0.14);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === "win" ? 0.45 : 0.22));
      o.start(t);
      o.stop(t + (kind === "win" ? 0.5 : 0.25));
      if (kind === "win") {
        const o2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        o2.type = "sine";
        o2.frequency.value = 783.99;
        g2.gain.value = 0.0001;
        o2.connect(g2);
        g2.connect(ctx.destination);
        g2.gain.exponentialRampToValueAtTime(0.04, t + 0.12);
        g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        o2.start(t + 0.1);
        o2.stop(t + 0.6);
      }
    } catch {}
  }

  const MOTION_CSS = `
@keyframes mm-fade-up{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes mm-pop{0%{transform:scale(.92)}60%{transform:scale(1.04)}100%{transform:scale(1)}}
@keyframes mm-glow{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 0 6px color-mix(in srgb,#F2D98B 45%,transparent)}}
@keyframes mm-star{0%{transform:scale(.6) rotate(-8deg);opacity:0}100%{transform:scale(1) rotate(0);opacity:1}}
.mm-enter{animation:mm-fade-up .45s ease both}
.mm-pop{animation:mm-pop .35s ease}
.mm-glow{animation:mm-glow 1.8s ease-in-out infinite}
.mm-star-in{animation:mm-star .45s ease both}
@media (prefers-reduced-motion:reduce){.mm-enter,.mm-pop,.mm-glow,.mm-star-in{animation:none!important}}
`;

  function injectMotion(doc) {
    if (!doc || doc.getElementById("mm-experiencia-css")) return;
    const style = doc.createElement("style");
    style.id = "mm-experiencia-css";
    style.textContent = MOTION_CSS;
    (doc.head || doc.documentElement).appendChild(style);
  }

  function enhanceQuizDocument(doc, { voiceEnabled = () => true, effectsEnabled = () => true, isReduced = () => false } = {}) {
    if (!doc || doc.documentElement.dataset.mmExp === "1") return;
    doc.documentElement.dataset.mmExp = "1";
    injectMotion(doc);
    const body = doc.body;
    if (body) body.classList.add("mm-enter");

    const speakClick = (el) => {
      const t = (el.innerText || el.textContent || "").trim().replace(/\s+/g, " ");
      if (t && t.length < 120) speak(t, { rate: 0.95 });
    };

    doc.addEventListener(
      "click",
      (e) => {
        unlock();
        const btn = e.target.closest("button, [role='button'], .opt, .choice, .btn, .card");
        if (!btn) return;
        if (!isReduced()) {
          btn.classList.add("mm-pop");
          setTimeout(() => btn.classList.remove("mm-pop"), 400);
        }
        const label = (btn.getAttribute("aria-label") || btn.innerText || "").trim();
        if (effectsEnabled() && /entendi|próxim|contin|verificar|responder|jogar/i.test(label)) {
          tone("ok", { respectReducedMotion: false });
        }
        // Feedback comum dos quizzes
        setTimeout(() => {
          const msg = doc.querySelector(".msg, .feedback, .toast, [data-feedback], .resultado");
          if (!msg) return;
          const text = (msg.textContent || "").trim();
          if (!text) return;
          if (/ops|errou|tente|quase/i.test(text)) {
            if (effectsEnabled()) tone("soft", { respectReducedMotion: false });
            if (voiceEnabled()) speak(text.slice(0, 140), { respectReducedMotion: false });
          } else if (/isso|acert|parab|muito bem|estrela|certo/i.test(text)) {
            if (effectsEnabled()) tone("ok", { respectReducedMotion: false });
            if (voiceEnabled()) speak(text.slice(0, 140), { respectReducedMotion: false });
          }
        }, 120);
      },
      true
    );

    // Abas / passos: leve glow no ativo
    const markActive = () => {
      doc.querySelectorAll(".tab.active, .aba.active, [aria-current='true'], .passo-ativo").forEach((el) => {
        if (!isReduced() && !el.classList.contains("mm-glow")) el.classList.add("mm-glow");
      });
    };
    markActive();
    const mo = new MutationObserver(markActive);
    mo.observe(doc.body, { subtree: true, attributes: true, childList: true, attributeFilter: ["class", "aria-current"] });
  }

  global.MMExperiencia = {
    unlock,
    speak,
    playKey,
    tone,
    stopVoice,
    injectMotion,
    enhanceQuizDocument,
    REDUCED,
  };

  if (global.document?.currentScript?.dataset.unlock !== "manual") {
    global.addEventListener(
      "pointerdown",
      () => {
        unlock();
        ensureVoices();
      },
      { once: true, capture: true }
    );
  }
})(typeof window !== "undefined" ? window : globalThis);
