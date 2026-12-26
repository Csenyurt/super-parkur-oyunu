/* ==========================================================================
   Web Audio API Ses Sentezleyici (Savaş, Meteor, Boss ve Prenses Ceylin Dahil!)
   ========================================================================== */

(function () {
  let audioCtx = null;
  let enabled = true;

  try {
    const saved = localStorage.getItem("parkur_sound");
    if (saved === "0") enabled = false;
  } catch (e) {}

  function ensureCtx() {
    if (!enabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(freqStart, freqEnd, duration, type, volume, delay) {
    const ctx = ensureCtx();
    if (!ctx) return;

    const start = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type || "sine";
    osc.frequency.setValueAtTime(Math.max(20, freqStart), start);
    if (freqEnd && freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
    }

    const vol = volume || 0.16;
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  window.GameAudio = {
    isEnabled: function () {
      return enabled;
    },
    unlock: function () {
      ensureCtx();
    },
    toggle: function () {
      enabled = !enabled;
      try {
        localStorage.setItem("parkur_sound", enabled ? "1" : "0");
      } catch (e) {}
      if (enabled) {
        ensureCtx();
        playTone(520, 760, 0.1, "sine", 0.15, 0);
      }
      return enabled;
    },
    click: function () {
      playTone(480, 680, 0.08, "sine", 0.14, 0);
    },
    jump: function () {
      playTone(250, 560, 0.15, "triangle", 0.17, 0);
    },
    doubleJump: function () {
      playTone(460, 740, 0.11, "sine", 0.14, 0);
      playTone(680, 1020, 0.13, "triangle", 0.14, 0.05);
    },
    bounce: function () {
      playTone(190, 780, 0.27, "sine", 0.22, 0);
      playTone(380, 940, 0.19, "triangle", 0.12, 0.06);
    },
    attack: function () {
      playTone(720, 260, 0.12, "sawtooth", 0.13, 0);
      playTone(980, 440, 0.1, "triangle", 0.12, 0.02);
    },
    monsterKill: function () {
      playTone(320, 640, 0.09, "square", 0.12, 0);
      playTone(640, 960, 0.12, "triangle", 0.15, 0.05);
    },
    hurt: function () {
      playTone(220, 95, 0.22, "sawtooth", 0.18, 0);
    },
    meteorBoom: function () {
      playTone(140, 38, 0.36, "sawtooth", 0.22, 0);
      playTone(95, 28, 0.42, "triangle", 0.22, 0.04);
    },
    shatter: function () {
      playTone(260, 80, 0.2, "square", 0.13, 0);
      playTone(190, 65, 0.22, "sawtooth", 0.12, 0.05);
    },
    princessCeylin: function () {
      // Sihirli Arp Melodisi ✨👑
      const notes = [523, 659, 784, 1046, 1318, 1568];
      for (let i = 0; i < notes.length; i++) {
        playTone(notes[i], notes[i] * 1.02, 0.24, "triangle", 0.18, i * 0.07);
      }
    },
    wandZap: function () {
      playTone(1200, 480, 0.18, "sine", 0.18, 0);
      playTone(880, 1760, 0.22, "triangle", 0.16, 0.05);
    },
    bossIntro: function () {
      const notes = [146, 138, 130, 110];
      for (let i = 0; i < notes.length; i++) {
        playTone(notes[i], notes[i] * 0.96, 0.26, "sawtooth", 0.19, i * 0.18);
      }
    },
    bossHit: function () {
      playTone(180, 420, 0.12, "square", 0.17, 0);
    },
    bossDefeat: function () {
      const notes = [392, 523, 659, 784, 1046, 1318];
      for (let i = 0; i < notes.length; i++) {
        playTone(notes[i], notes[i] * 1.04, 0.25, "triangle", 0.22, i * 0.09);
      }
    },
    star: function () {
      playTone(880, 988, 0.09, "sine", 0.14, 0);
      playTone(1175, 1318, 0.15, "triangle", 0.15, 0.06);
    },
    bigStar: function () {
      const notes = [659, 784, 1046, 1318];
      for (let i = 0; i < notes.length; i++) {
        playTone(notes[i], notes[i] * 1.03, 0.16, "triangle", 0.16, i * 0.065);
      }
    },
    checkpoint: function () {
      const notes = [523, 659, 784, 1046];
      for (let i = 0; i < notes.length; i++) {
        playTone(notes[i], notes[i], 0.18, "triangle", 0.17, i * 0.075);
      }
    },
    respawn: function () {
      playTone(360, 190, 0.22, "sine", 0.14, 0);
    },
    countdown: function (isGo) {
      if (isGo) {
        playTone(587, 587, 0.12, "triangle", 0.18, 0);
        playTone(880, 1175, 0.3, "triangle", 0.22, 0.04);
      } else {
        playTone(440, 440, 0.14, "sine", 0.16, 0);
      }
    },
    victory: function () {
      const melody = [
        { f: 523, d: 0.14, t: 0.0 },
        { f: 659, d: 0.14, t: 0.13 },
        { f: 784, d: 0.14, t: 0.26 },
        { f: 1046, d: 0.24, t: 0.39 },
        { f: 784, d: 0.14, t: 0.65 },
        { f: 1046, d: 0.42, t: 0.80 }
      ];
      for (let i = 0; i < melody.length; i++) {
        const n = melody[i];
        playTone(n.f, n.f * 1.01, n.d, "triangle", 0.2, n.t);
      }
    }
  };
})();
