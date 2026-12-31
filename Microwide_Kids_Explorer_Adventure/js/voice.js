/* Voice engine v2 - built so captions, mouth and sound stay in sync.

   How sync works
   - Captions never start on a guess: highlighting begins when audio REALLY starts
     (the <audio> "playing" event, or the speech-synthesis "start" event).
   - Recorded clips: the build step stores each clip's speech onset/offset and loudness
     envelope, so words are timed inside the voiced part and the mouth follows the real loudness.
   - Browser (TTS) voice: uses word-boundary events when the voice provides them; otherwise a
     weighted timeline (long words and punctuation take longer) whose speed is learned from every
     utterance, per voice, and remembered on the device. The last word stays lit until the voice ends.
   - Everything is cancelled cleanly, so no caption or mouth can get stuck.

   Voices
   - Recording found in audio/ -> plays it (real native-speaker accent).
   - Otherwise English: best female South African voice available, pitched up for a child.
   - Otherwise native words: closest African-language voice installed, or the English voice, slowly. */
const Voice = (() => {
  const store = { pitch: 1.5, rate: 0.92, enVoice: "auto", nativeMode: "auto" };
  let voices = [], epoch = 0, active = null;
  const keep = [];                    // keeps utterances alive (some browsers drop onend otherwise)
  let cal = {};
  try { cal = JSON.parse(localStorage.getItem("mk.cal.v1") || "{}"); } catch (e) { cal = {}; }
  const saveCal = () => { try { localStorage.setItem("mk.cal.v1", JSON.stringify(cal)); } catch (e) { } };

  function audioKey(text) {
    let t = String(text).toLowerCase().trim().normalize("NFD").replace(/[̀-ͯ]/g, "");
    t = t.replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 80);
    return t.replace(/_+$/, "");
  }
  const loadVoices = () => { try { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; } catch (e) { voices = []; } };
  function init() {
    loadVoices();
    if (window.speechSynthesis) { speechSynthesis.onvoiceschanged = loadVoices; setTimeout(loadVoices, 400); setTimeout(loadVoices, 1500); }
  }

  const FEMALE = /female|woman|girl|leah|tessa|zira|samantha|karen|susan|hazel|aria|jenny|libby|sonia|catherine|moira|fiona|serena|victoria|ava|allison|emma|amy|joanna|salli|ivy|kimberly|zuri|rehema|thando|adri|noxolo|nandi|zandi/i;
  const MALE = /\bmale\b|luke|david|mark|james|george|guy|ryan|thomas|daniel|fred|alex|rishi|thembo|themba|hamed|lee|gordon|oliver|arthur|aaron/i;
  const isFemale = v => FEMALE.test(v.name) || !(MALE.test(v.name));
  function englishScore(v) {
    const lang = (v.lang || "").replace("_", "-");
    if (!/^en/i.test(lang)) return -1000;
    let s = 0;
    if (/^en-ZA/i.test(lang)) s += 100; else if (/^en-GB/i.test(lang)) s += 30; else if (/^en-AU/i.test(lang)) s += 24; else if (/^en-(IN|NZ|IE)/i.test(lang)) s += 14;
    if (/leah|tessa/i.test(v.name)) s += 40;
    if (FEMALE.test(v.name)) s += 25; else if (MALE.test(v.name)) s -= 80;
    if (v.localService) s += 2;
    return s;
  }
  function englishVoice() {
    if (!voices.length) loadVoices();
    if (store.enVoice !== "auto") { const v = voices.find(x => x.voiceURI === store.enVoice); if (v) return v; }
    const ranked = voices.map(v => [englishScore(v), v]).filter(x => x[0] > -500).sort((a, b) => b[0] - a[0]);
    return ranked.length ? ranked[0][1] : null;
  }
  const BANTU = ["zu", "xh", "st", "tn", "nso", "ve", "ts", "ss", "nr", "sn", "ny", "sw", "rw", "lg", "yo", "ig"];
  function nativeVoice() {
    if (store.nativeMode === "english") return null;
    for (const code of BANTU) {
      const c = voices.filter(v => (v.lang || "").toLowerCase().replace("_", "-").startsWith(code));
      if (c.length) return c.find(isFemale) || c[0];
    }
    return null;
  }

  /* ---------- word timing helpers ---------- */
  const wordsOf = t => String(t).trim().split(/\s+/).filter(Boolean);
  function weightsOf(words) {
    return words.map(w => {
      const core = w.replace(/[^\p{L}\p{N}']/gu, "");
      let wt = Math.max(2, core.length) + 1;
      if (/[,;:]$/.test(w)) wt += 3;
      if (/[.!?…]$/.test(w)) wt += 6;
      return wt;
    });
  }
  const syllables = w => Math.max(1, (String(w).toLowerCase().match(/[aeiouy]+/g) || []).length);
  const sum = a => a.reduce((x, y) => x + y, 0);

  /* ---------- one utterance = one Run ---------- */
  function makeRun(text, hooks, opt = {}) {
    const words = wordsOf(text), wts = weightsOf(words), total = sum(wts) || 1;
    const cum = []; let c = 0; wts.forEach(w => { cum.push(c); c += w; });
    const run = { aborted: false, finished: false, raf: 0, started: false, idx: -1, resolve: null };
    let t0 = 0, mode = null;          // mode: {kind:'clip', audio, clip} | {kind:'tts', msPer, boundary}
    const setIdx = i => { i = Math.max(run.idx, Math.min(words.length - 1, i)); if (i !== run.idx) { run.idx = i; hooks.onWord && hooks.onWord(i); } };
    const idxAtWeight = x => { let i = 0; while (i + 1 < words.length && cum[i + 1] <= x) i++; return i; };
    function level(wordIdx, frac) {                    // pseudo mouth for TTS: opens once per syllable
      const n = syllables(words[wordIdx] || "a");
      return 0.28 + 0.72 * Math.abs(Math.sin(Math.PI * Math.min(0.999, frac) * n));
    }
    function tick() {
      if (run.finished || run.aborted) return;
      const now = performance.now();
      if (mode && mode.kind === "clip") {
        const a = mode.audio, clip = mode.clip, t = a.currentTime;
        const s = clip.a != null ? clip.a : 0, e = clip.b != null ? clip.b : (a.duration || 1);
        const frac = Math.max(0, Math.min(0.9999, (t - s) / Math.max(0.05, e - s)));
        setIdx(idxAtWeight(frac * total));
        let lv;
        if (clip.e) { const k = Math.floor(t / 0.04); lv = (+clip.e[Math.min(clip.e.length - 1, k)] || 0) / 9; lv = Math.min(1, lv * 1.15); }
        else lv = level(run.idx, frac * words.length % 1);
        hooks.onLevel && hooks.onLevel(lv);
      } else if (mode && mode.kind === "tts") {
        const el = now - t0;
        let wi, frac;
        if (mode.boundary >= 0) {
          wi = mode.boundary;
          const ws = now - mode.boundaryAt, wl = wts[wi] * mode.msPer;
          frac = Math.min(0.999, ws / Math.max(120, wl));
        } else {
          const x = el / mode.msPer;
          wi = idxAtWeight(Math.min(total - 0.01, x));
          frac = Math.min(0.999, (x - cum[wi]) / wts[wi]);
        }
        setIdx(wi);
        const pausey = el / mode.msPer > total + 1 && mode.boundary < 0;   // timeline ran out, voice still talking
        hooks.onLevel && hooks.onLevel(pausey ? 0.35 : level(wi, frac));
      }
      run.raf = requestAnimationFrame(tick);
    }
    run.start = m => { if (run.started) return; run.started = true; mode = m; t0 = performance.now(); hooks.onStart && hooks.onStart({ words: words.length }); run.raf = requestAnimationFrame(tick); };
    run.setBoundary = (i) => { if (mode && mode.kind === "tts") { mode.boundary = i; mode.boundaryAt = performance.now(); } };
    run.elapsed = () => performance.now() - t0;
    run.words = words; run.total = total;
    run.finish = (natural) => {
      if (run.finished) return; run.finished = true; cancelAnimationFrame(run.raf);
      if (natural && words.length) setIdx(words.length - 1);
      hooks.onLevel && hooks.onLevel(0);
      hooks.onEnd && hooks.onEnd();
      run.resolve && run.resolve();
    };
    return run;
  }

  const calKey = (v, rate) => (v ? v.voiceURI : "default") + "@" + Number(rate).toFixed(2);
  const defaultMsPer = rate => 70 / Math.max(0.5, rate);

  function playClip(clip, run) {
    return new Promise(resolve => {
      const a = new Audio(clip.s); a.preload = "auto";
      let settled = false;
      const done = ok => { if (settled) return; settled = true; resolve(ok); };
      run.abort = () => { try { a.pause(); } catch (e) { } done(true); };
      a.onplaying = () => run.start({ kind: "clip", audio: a, clip });
      a.onended = () => { run.finish(true); done(true); };
      a.onerror = () => done(false);
      a.play().catch(() => done(false));
      setTimeout(() => { if (!run.started) { try { a.pause(); } catch (e) { } done(false); } }, 4000);      // never played = fall back
      setTimeout(() => { if (!settled) { run.finish(true); done(true); } }, ((clip.d || 5) + 3) * 1000);
    });
  }

  function speakTTS(text, tts, kind, run) {
    return new Promise(resolve => {
      const spoken = tts || text;
      const rate = kind === "native" ? Math.min(store.rate, 0.8) : store.rate;
      const v = kind === "native" ? (nativeVoice() || englishVoice()) : englishVoice();
      const ck = calKey(v, rate);
      const msPer = cal[ck] || defaultMsPer(rate);
      const estMs = run.total * msPer + 400;
      let silentTimer = null, begun = false, boundarySeen = false;
      run.resolve = resolve;
      run.abort = () => { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } clearTimeout(silentTimer); clearTimeout(wd); run.finish(false); };
      const mode = { kind: "tts", msPer, boundary: -1, boundaryAt: 0 };
      const begin = () => { if (begun) return; begun = true; run.start(mode); };
      const learn = () => {
        const dur = run.elapsed();
        if (boundarySeen || dur < 250) return;
        const obs = Math.max(30, Math.min(160, (dur - 120) / run.total));
        cal[ck] = cal[ck] ? cal[ck] * 0.5 + obs * 0.5 : obs; saveCal();
      };
      const wd = setTimeout(() => {                    // start never reported?
        if (begun) return;
        begin();
        let speaking = false; try { speaking = speechSynthesis.speaking; } catch (e) { }
        if (!speaking) silentTimer = setTimeout(() => run.finish(true), estMs);      // no working voice: captions only, readable pace
      }, 1500);
      if (!window.speechSynthesis) { begin(); silentTimer = setTimeout(() => run.finish(true), estMs); return; }
      const u = new SpeechSynthesisUtterance(spoken);
      keep.push(u); if (keep.length > 6) keep.shift();
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-ZA";
      u.pitch = kind === "native" ? Math.min(store.pitch, 1.35) : store.pitch;
      u.rate = rate; u.volume = 1;
      const plain = wordsOf(spoken);
      const idxAtChar = ch => spoken.slice(0, ch).trim().split(/\s+/).filter(Boolean).length;
      u.onstart = begin;
      u.onboundary = e => {
        if (e.name && e.name !== "word") return;
        begin(); boundarySeen = true;
        if (plain.length === run.words.length) run.setBoundary(Math.min(run.words.length - 1, idxAtChar(e.charIndex)));
      };
      const ended = err => {
        clearTimeout(wd);
        begin();
        const el = run.elapsed();
        if (err || (!boundarySeen && el < estMs * 0.3)) {       // ended instantly = no real audio; keep captions up for a readable time
          const wait = Math.max(0, estMs * 0.85 - el);
          silentTimer = setTimeout(() => run.finish(true), wait);
        } else { learn(); run.finish(true); }
      };
      u.onend = () => ended(false);
      u.onerror = e => ended(!(e && (e.error === "canceled" || e.error === "interrupted")));
      try {
        speechSynthesis.cancel();
        setTimeout(() => {
          if (run.aborted || run.finished) return;
          try { speechSynthesis.resume(); speechSynthesis.speak(u); } catch (e) { ended(true); }
        }, 60);
      } catch (e) { ended(true); }
    });
  }

  function findClip(kind, lang, en, text) {
    const M = window.MK_AUDIO || {};
    const folder = kind === "native" ? lang : "en";
    const f = M[folder]; if (!f) return null;
    if (kind === "native" && en && f["@" + audioKey(en)]) return f["@" + audioKey(en)];
    return f[audioKey(text)] || null;
  }

  /* speak({text, tts, kind:'en'|'native', lang, en, hooks:{onStart,onWord,onLevel,onEnd}}) -> Promise resolving when done */
  async function speak({ text, tts, kind = "en", lang = "en", en, hooks = {} }) {
    cancelAudioOnly();
    const my = ++epoch;
    SFX.duck(true);
    const run = makeRun(text, hooks);
    active = run;
    try {
      const clip = findClip(kind, lang, en, text);
      if (clip && clip.s) {
        const p = new Promise(r => { run.resolve = r; });
        const ok = await playClip(clip, run);
        if (ok) { await p.catch(() => { }); return; }
        if (my !== epoch) return;
      }
      if (my !== epoch) { run.finish(false); return; }
      await speakTTS(text, tts, kind, run);
    } finally {
      if (my === epoch) SFX.duck(false);
    }
  }
  function cancelAudioOnly() {
    if (active && !active.finished) { active.aborted = true; try { active.abort && active.abort(); } catch (e) { } active.finish(false); }
    active = null;
    try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { }
  }
  function cancel() { epoch++; cancelAudioOnly(); SFX.duck(false); }
  function prime() { try { if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } } catch (e) { } }
  const hasClip = (kind, lang, en, text) => !!findClip(kind, lang, en, text);

  return {
    store, init, prime, speak, cancel, audioKey, hasClip,
    listEnglishVoices: () => { loadVoices(); return voices.filter(v => /^en/i.test(v.lang)).map(v => ({ uri: v.voiceURI, name: v.name, lang: v.lang })); },
    describe() {
      loadVoices();
      const e = englishVoice(), n = nativeVoice(), M = window.MK_AUDIO || {};
      return {
        total: voices.length,
        english: e ? `${e.name} (${e.lang})` : "none found - using the browser default",
        southAfrican: !!(e && /^en[-_]ZA/i.test(e.lang)),
        native: n ? `${n.name} (${n.lang})` : "none - using the English voice, spoken slowly",
        recorded: { osh: Object.keys(M.osh || {}).length, otj: Object.keys(M.otj || {}).length, en: Object.keys(M.en || {}).length }
      };
    }
  };
})();
