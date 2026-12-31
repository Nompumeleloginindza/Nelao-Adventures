/* Sound effects + gentle background music, all synthesised with the Web Audio API
   (no audio files needed). Everything is created after the first tap. */
const SFX = (() => {
  let ctx = null, master, sfxGain, musicGain, noiseBuf;
  let musicOn = true, musicTimer = null, beat = 0, ducked = false;
  const NOTES = { C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99 };
  const PENTA = ["C4", "D4", "E4", "G4", "A4", "C5", "D5", "E5"];

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.55; sfxGain.connect(master);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.0; musicGain.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function unlock() {
    init();
    if (ctx && ctx.state === "suspended") ctx.resume();
  }

  function tone(freq, when, dur, o = {}) {
    if (!ctx) return;
    const { type = "sine", gain = 0.3, slide = 0, dest = sfxGain, attack = 0.01 } = o;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(dest);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  function noise(when, dur, o = {}) {
    if (!ctx) return;
    const { gain = 0.15, f0 = 800, f1 = 800, q = 1, type = "bandpass" } = o;
    const t = ctx.currentTime + when;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const filt = ctx.createBiquadFilter(); filt.type = type; filt.Q.value = q;
    filt.frequency.setValueAtTime(f0, t); filt.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filt); filt.connect(g); g.connect(sfxGain);
    src.start(t); src.stop(t + dur + 0.05);
  }
  const marimba = (f, when, gain = 0.2, dest = sfxGain) => {
    tone(f, when, 0.5, { type: "sine", gain, dest, attack: 0.005 });
    tone(f * 4, when, 0.12, { type: "sine", gain: gain * 0.25, dest, attack: 0.003 });
  };

  const fx = {
    tap() { tone(660, 0, 0.08, { type: "triangle", gain: 0.25, slide: 200 }); },
    pop() { tone(300, 0, 0.14, { type: "sine", gain: 0.4, slide: 700 }); tone(900, 0.06, 0.1, { gain: 0.15 }); },
    whoosh() { noise(0, 0.45, { gain: 0.2, f0: 300, f1: 2400, q: 0.8 }); },
    step() { noise(0, 0.07, { gain: 0.25, f0: 220, f1: 140, q: 2, type: "lowpass" }); },
    boop() { tone(330, 0, 0.14, { type: "triangle", gain: 0.3, slide: -90 }); tone(250, 0.13, 0.18, { type: "triangle", gain: 0.3, slide: -60 }); },
    ding() { [NOTES.C5, NOTES.E5, NOTES.G5].forEach((f, i) => marimba(f, i * 0.09, 0.28)); },
    cheer() {
      [NOTES.C4, NOTES.E4, NOTES.G4, NOTES.C5, NOTES.E5, NOTES.G5].forEach((f, i) => marimba(f, i * 0.08, 0.26));
      tone(NOTES.C5, 0.55, 0.5, { type: "triangle", gain: 0.2 }); tone(NOTES.G5, 0.55, 0.5, { type: "triangle", gain: 0.16 });
      for (let i = 0; i < 6; i++) tone(1400 + Math.random() * 1800, 0.45 + i * 0.07, 0.12, { gain: 0.07 });
    },
    sparkle() { for (let i = 0; i < 5; i++) tone(1200 + i * 280, i * 0.05, 0.14, { gain: 0.12 }); },
    page() { noise(0, 0.25, { gain: 0.14, f0: 1500, f1: 500, q: 0.7 }); },
    star() { [NOTES.E5, NOTES.G5, NOTES.C5 * 2].forEach((f, i) => tone(f, i * 0.07, 0.25, { type: "triangle", gain: 0.2 })); }
  };

  // ---- music: a slow, sunny pentatonic marimba loop ----
  function musicStep() {
    if (!ctx || !musicOn) return;
    const t0 = 0.02;
    const dest = musicGain;
    if (beat % 8 === 0) { marimba(NOTES.C4 / 2, t0, 0.5, dest); marimba(NOTES.G4 / 2, t0 + 0.02, 0.35, dest); }
    if (beat % 8 === 4) { marimba(NOTES.A4 / 2, t0, 0.45, dest); marimba(NOTES.E4, t0 + 0.02, 0.25, dest); }
    if (beat % 2 === 0 || Math.random() < 0.35) {
      const n = PENTA[(Math.floor(Math.random() * PENTA.length) + beat) % PENTA.length];
      marimba(NOTES[n], t0 + (Math.random() < 0.3 ? 0.12 : 0), 0.45 + Math.random() * 0.2, dest);
    }
    beat++;
  }
  function applyMusicLevel() {
    if (!musicGain) return;
    const target = !musicOn ? 0 : ducked ? 0.05 : 0.17;
    musicGain.gain.cancelScheduledValues(ctx.currentTime);
    musicGain.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.4);
  }

  return {
    unlock,
    play(name) { if (!ctx) return; try { fx[name] && fx[name](); } catch (e) { /* audio is optional */ } },
    startMusic() {
      unlock(); if (!ctx || musicTimer) return;
      musicTimer = setInterval(musicStep, 480); applyMusicLevel();
    },
    setMusic(on) {
      musicOn = !!on;
      if (ctx) { applyMusicLevel(); }
      if (musicOn) this.startMusic();
    },
    isMusicOn: () => musicOn,
    duck(on) { ducked = on; applyMusicLevel(); }
  };
})();
