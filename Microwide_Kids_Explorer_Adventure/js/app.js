/* Microwide Kids - Explore with Nelao: game logic */
(() => {
  "use strict";
  const D = window.MK_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rand = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ADVENTURE_STOPS = 4, FIND_ROUNDS = 5;
  const LANG_COLORS = { osh: ["#ff9f1c", "#d97a00"], otj: ["#19c3b0", "#0e9585"] };

  /* ---------------- saved progress (this device only) ---------------- */
  const KEY = "mk.explorer.v2";
  let save = { stars: 0, stats: { osh: {}, otj: {} }, stickers: { osh: {}, otj: {} }, custom: {}, music: true, voice: { pitch: 1.5, rate: 0.92, enVoice: "auto", nativeMode: "auto" } };
  try { const raw = localStorage.getItem(KEY); if (raw) save = Object.assign(save, JSON.parse(raw)); } catch (e) { }
  ["stats", "stickers"].forEach(k => { save[k] = save[k] || {}; ["osh", "otj"].forEach(c => save[k][c] = save[k][c] || {}); });
  save.custom = save.custom || {}; save.voice = Object.assign({ pitch: 1.5, rate: 0.92, enVoice: "auto", nativeMode: "auto" }, save.voice || {});
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } };
  Object.assign(Voice.store, save.voice);

  /* ---------------- data helpers ---------------- */
  let lang = null;
  const EMO = {};
  Object.values(D.languages).forEach(L => L.words.forEach(w => { EMO[w.en.toLowerCase()] = { emoji: w.emoji, fallback: w.fallback, kind: w.kind }; }));
  const langData = code => { const base = D.languages[code], c = save.custom[code] || {}; return { ...base, words: c.words || base.words, phrases: c.phrases || base.phrases }; };
  const words = (code = lang) => langData(code).words.map(w => ({ ...w, pic: World.emoji(w.emoji, w.fallback) }));
  const LN = () => D.languages[lang].name;

  function pickWords(n) {
    const pool = shuffle(words()), out = [];
    const weight = w => { const s = save.stats[lang][w.en] || { r: 0, w: 0 }; return Math.max(0.35, 1 + s.w * 1.4 - Math.min(s.r, 4) * 0.22 + ((s.r + s.w) === 0 ? 0.7 : 0)); };
    while (out.length < n && pool.length) {
      const ws = pool.map(weight); let t = Math.random() * ws.reduce((a, b) => a + b, 0), i = 0;
      for (; i < pool.length - 1; i++) { t -= ws[i]; if (t <= 0) break; }
      out.push(pool.splice(i, 1)[0]);
    }
    return out;
  }
  function makeChoices(item, n, distinctPictures) {
    const all = words().filter(w => w.en !== item.en && w.tr.toLowerCase() !== item.tr.toLowerCase() && (!distinctPictures || w.pic !== item.pic));
    const same = shuffle(all.filter(w => w.kind === item.kind)), other = shuffle(all.filter(w => w.kind !== item.kind));
    const picks = [];
    [...same.slice(0, 2), ...other, ...same.slice(2)].forEach(w => { if (picks.length < n - 1 && !picks.some(p => p.tr.toLowerCase() === w.tr.toLowerCase())) picks.push(w); });
    return shuffle([item, ...picks]);
  }

  /* ---------------- session control (lets us cancel a running activity) ---------------- */
  let session = 0;
  const CANCEL = Symbol("cancel");
  const G = p => { const s = session; return Promise.resolve(p).then(v => { if (s !== session) throw CANCEL; return v; }); };
  const run = async fn => { try { await fn(); } catch (e) { if (e !== CANCEL) console.error(e); } };
  const safe = fn => async (...a) => { try { await fn(...a); } catch (e) { if (e !== CANCEL) console.error(e); } };
  function newSession() { session++; Voice.cancel(); World.talk(false); World.mouth(0); World.lookAtEl(null); World.bubble.hideNow(); readTok++; World.lulu.home(); }
  let readTok = 0;

  /* ---------------- Nelao talking ---------------- */
  const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
  function line(key, vars = {}) {
    const raw = rand(D.script[key]);
    return { text: fill(raw, { lang: lang ? LN() : "", ...vars }), tts: fill(raw, { lang: lang ? D.languages[lang].ttsName : "", ...vars }) };
  }
  // Hooks tie the caption, the mouth and the sound together: nothing lights up before the audio really starts.
  const hooks = (s, caption) => ({
    onStart: () => { if (s === session) World.talk(true); },
    onWord: i => { if (s === session && caption) World.bubble.mark(i); },
    onLevel: v => { if (s === session) World.mouth(v); },
    onEnd: () => { if (s === session) World.mouth(0); }
  });
  async function say(keyOrText, vars = {}, opt = {}) {
    const s = session;
    const l = opt.raw ? { text: keyOrText, tts: lang ? keyOrText.split(LN()).join(D.languages[lang].ttsName) : keyOrText } : line(keyOrText, vars);
    if (opt.mood) World.setMood(opt.mood);
    World.bubble.show(l.text);                       // words appear greyed and light up as they are spoken
    await Voice.speak({ text: l.text, tts: l.tts !== l.text ? l.tts : undefined, kind: "en", hooks: hooks(s, true) });
    if (s !== session) throw CANCEL;
    World.talk(false); World.mouth(0); World.bubble.finish(); World.bubble.hide(900);
  }
  async function sayNative(text, en) {               // en = English meaning, used to find a recording of that word
    const s = session;
    await Voice.speak({ text, en, kind: "native", lang, hooks: hooks(s, false) });
    if (s !== session) throw CANCEL;
    World.talk(false); World.mouth(0);
  }
  async function sayNativeCaption(text, en) {        // the word shown big in the speech bubble, lit up as it is said
    const s = session; World.bubble.show(text);
    await Voice.speak({ text, en, kind: "native", lang, hooks: hooks(s, true) });
    if (s !== session) throw CANCEL;
    World.talk(false); World.mouth(0); World.bubble.finish(); World.bubble.hide(2200);
  }

  /* ---------------- screens ---------------- */
  let current = "home";
  const BACK = { language: "home", menu: "language", adventure: "menu", find: "menu", stories: "menu", reader: "stories", stickers: "menu", chat: "menu", finale: "menu" };
  function show(name) {
    current = name; document.body.dataset.view = name;
    $$("#panel > section").forEach(s => s.classList.toggle("active", s.id === "p-" + name));
    $("#btnBack").style.visibility = name === "home" ? "hidden" : "visible";
  }
  function go(name) { newSession(); ({ home: toHome, language: toLanguage, menu: toMenu, stories: toStories, stickers: toStickers })[name](); }
  let audioReady = false;

  function dayScene(mood) { World.setTheme("day"); World.setProps(World.THEMES.day.props, "instant"); World.hideObject(); World.setMood(mood || "idle"); }

  function toHome() {
    show("home"); dayScene("wave");
    World.bubble.show("Tap the green button to play!"); World.bubble.finish();
    if (audioReady) run(async () => { await G(say("tap_play")); });
  }
  let helloDone = false;
  function toLanguage() {
    show("language"); dayScene("wave");
    $("#langCards").innerHTML = Object.values(D.languages).map(L => {
      const [c, d] = LANG_COLORS[L.code] || ["#8e6bff", "#6244d6"];
      return `<button class="big-btn lang-card" data-lang="${L.code}" style="--c:${c};--d:${d}"><span class="ico">${L.emoji}</span><span class="lbl">${esc(L.name)}</span></button>`;
    }).join("");
    $$("#langCards .lang-card").forEach(b => b.addEventListener("click", () => chooseLanguage(b.dataset.lang)));
    run(async () => {
      if (!helloDone) { helloDone = true; await G(say("hello", {}, { raw: false, mood: "wave" })); }
      await G(say("choose_language", {}, { mood: "wave" }));
    });
  }
  function chooseLanguage(code) {
    SFX.unlock(); SFX.play("tap"); newSession();
    lang = code; save.lang = code; persist();
    run(async () => { World.setMood("cheer"); SFX.play("ding"); toMenuScreenOnly(); await G(say("language_chosen", {}, { mood: "cheer" })); await G(say("menu", {}, { mood: "wave" })); });
  }
  function toMenuScreenOnly() {
    show("menu"); World.hideObject();
    $("#menuTitle").textContent = `${D.languages[lang].emoji} ${LN()}`;
  }
  function toMenu() {
    if (!lang) return toLanguage();
    toMenuScreenOnly(); dayScene("idle");
    run(async () => { await G(say("menu", {}, { mood: "wave" })); });
  }
  function updateStars(bump) {
    $("#starCount").textContent = save.stars;
    if (bump) { const p = $("#starCount").parentElement; p.classList.remove("bump"); void p.offsetWidth; p.classList.add("bump"); }
  }

  /* ---------------- effects ---------------- */
  const cv = $("#confetti"), cx = cv.getContext("2d"); let parts = [], raf = 0;
  function confetti(n = 120) {
    cv.width = innerWidth; cv.height = innerHeight;
    const colors = ["#ff6b5b", "#ffd23f", "#2fcf6b", "#3fa8ff", "#8e6bff", "#ff6fa5", "#ff9f1c"];
    for (let i = 0; i < n; i++) parts.push({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4, r: 5 + Math.random() * 8, c: rand(colors), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, round: Math.random() < 0.4 });
    if (!raf) loop();
  }
  function loop() {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach(p => { p.x += p.vx + Math.sin(p.a) * 1.2; p.y += p.vy; p.a += p.va; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; if (p.round) { cx.beginPath(); cx.arc(0, 0, p.r * 0.6, 0, 7); cx.fill(); } else cx.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * 0.66); cx.restore(); });
    parts = parts.filter(p => p.y < cv.height + 30);
    raf = parts.length ? requestAnimationFrame(loop) : 0;
    if (!raf) cx.clearRect(0, 0, cv.width, cv.height);
  }
  function sparkles(xPct = 68, yPct = 55, n = 9) {
    const fx = World.fxEl();
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span"); s.className = "sparkle"; s.textContent = rand(["✨", "⭐", "💫", "🌟"]);
      s.style.left = xPct + "%"; s.style.top = yPct + "%";
      s.style.setProperty("--dx", (Math.random() - 0.5) * 240 + "px"); s.style.setProperty("--dy", (-40 - Math.random() * 160) + "px");
      fx.appendChild(s); setTimeout(() => s.remove(), 1200);
    }
  }
  async function flySticker(pic) {
    const r = World.objectRect(), t = $("#starCount").parentElement.getBoundingClientRect();
    const el = document.createElement("div"); el.className = "fly"; el.textContent = pic;
    const x0 = r.left + r.width / 2 - 32, y0 = r.top + r.height / 2 - 32;
    el.style.left = x0 + "px"; el.style.top = y0 + "px"; document.body.appendChild(el);
    SFX.play("sparkle");
    const tx = t.left + t.width / 2 - 32 - x0, ty = t.top + t.height / 2 - 32 - y0;
    const a = el.animate([{ transform: "scale(1) rotate(0)" }, { transform: "scale(1.7) rotate(-12deg)", offset: 0.25 }, { transform: `translate(${tx}px,${ty}px) scale(.3) rotate(360deg)` }], { duration: 1150, easing: "cubic-bezier(.5,0,.3,1)" });
    try { await a.finished; } catch (e) { }
    el.remove(); SFX.play("star"); World.hideObject();
  }
  function award(item, wrong) {
    save.stars++;
    save.stickers[lang][item.en] = (save.stickers[lang][item.en] || 0) + 1;
    const s = (save.stats[lang][item.en] = save.stats[lang][item.en] || { r: 0, w: 0 });
    if (wrong === 0) s.r++; else s.w += wrong;
    persist(); updateStars(true);
  }

  /* ---------------- generic "tap the right card" loop ---------------- */
  function choiceLoop({ cards, correctIdx, tapSpeak, onIdle }) {
    return new Promise(resolve => {
      const s = session; let wrong = 0, idleN = 0, locked = false, idleT = null, tapTok = 0;
      const hint = () => { const c = cards[correctIdx]; c.classList.add("hint"); World.lulu.flyTo(c); };
      const arm = () => { clearTimeout(idleT); idleT = setTimeout(safe(async () => { if (locked || s !== session) return; idleN++; await onIdle(idleN, hint); arm(); }), 15000); };
      cards.forEach((c, i) => c.addEventListener("click", safe(async () => {
        if (locked || s !== session || c.disabled) return;
        SFX.unlock(); SFX.play("tap"); readTok++; arm();
        if (i === correctIdx) {
          locked = true; clearTimeout(idleT);
          cards.forEach((x, k) => { x.classList.remove("hint"); if (k !== i) x.classList.add("dim"); });
          c.classList.add("correct"); World.lulu.home(); resolve({ wrong }); return;
        }
        wrong++; c.classList.add("wrong"); c.disabled = true; SFX.play("boop"); World.setMood("think");
        const my = ++tapTok;
        if (tapSpeak) await tapSpeak(i);
        if (my !== tapTok || s !== session || locked) return;
        await say("wrong");
        if (wrong >= 2 && !locked) { hint(); await say("hint_point"); }
      })));
      arm();
    });
  }

  /* ---------------- ADVENTURE ---------------- */
  let lastGame = "adventure", currentAsk = null, currentCards = [], currentChoices = [];
  function startAdventure() {
    newSession(); lastGame = "adventure"; show("adventure");
    $("#advBody").innerHTML = ""; $("#advTools").classList.add("hidden"); World.hideObject();
    const stops = pickWords(ADVENTURE_STOPS);
    const start = Math.floor(Math.random() * World.ADVENTURE_THEMES.length);
    let stars = 0;
    run(async () => {
      await G(say("adventure_start", {}, { mood: "wave" }));
      for (let i = 0; i < stops.length; i++) {
        const theme = World.ADVENTURE_THEMES[(start + i) % World.ADVENTURE_THEMES.length];
        const talk = say("walking").catch(() => { });
        await G(Promise.all([World.walkTo(theme), talk]));
        stars += await askItem(stops[i]);
        await G(sleep(500));
      }
      await finale(stars);
    });
  }
  async function askItem(item) {
    const s = session, pic = item.pic;
    $("#advTools").classList.add("hidden"); $("#advBody").innerHTML = "";
    World.showObject(pic); sparkles(); World.lookAtEl(World.spotEl());
    await G(say("found", {}, { mood: "wave" }));
    const choices = makeChoices(item, 3, false); currentChoices = choices;
    const key = item.kind === "thing" ? "ask_thing" : "ask_other", vars = { en: item.en };
    currentAsk = { key, vars };
    $("#advBody").innerHTML = `<div class="answers">${choices.map((c, i) => `<button class="answer" data-i="${i}"><span class="word">${esc(c.tr)}</span><span class="spk">🔊</span></button>`).join("")}</div>`;
    const cards = $$("#advBody .answer"); currentCards = cards;
    $("#advTools").classList.remove("hidden");
    // Taps work immediately, even while Nelao is still asking the question
    let answered = false;
    const loopP = choiceLoop({
      cards, correctIdx: choices.indexOf(item),
      tapSpeak: async i => { await sayNative(choices[i].tr, choices[i].en); },
      onIdle: async (n, hint) => { if (n === 1) { await say("hint", {}, { mood: "think" }); readChoices(cards, choices, s); } else { hint(); await say("hint_point"); } }
    });
    loopP.then(() => { answered = true; });
    await G(say(key, vars, { mood: "think" }));
    if (!answered) readChoices(cards, choices, s);
    const { wrong } = await G(loopP);
    // celebrate + teach
    SFX.play("cheer"); World.setMood("cheer"); sparkles(); confetti(70);
    $("#advTools").classList.add("hidden");
    await G(sayNative(item.tr, item.en));
    await G(say("correct", {}, { mood: "cheer" }));
    $("#advBody").innerHTML = `<div class="teach"><div class="tw">${[...item.tr].map((ch, i) => `<span style="animation-delay:${(i * 0.09).toFixed(2)}s">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("")}</div><div class="tm">means <b>${esc(item.en)}</b> ${pic}</div><div class="say" id="sayIcon">👂</div></div>`;
    World.setMood("idle");
    await G(sayNative(item.tr, item.en));
    await G(say("means", { en: item.en }));
    await G(say("say_with_me", {}, { mood: "wave" }));
    $("#sayIcon").textContent = "🗣️";
    await G(sayNative(item.tr, item.en));
    await G(sleep(1500));
    await G(say("nice_saying", {}, { mood: "cheer" }));
    award(item, wrong);
    await G(flySticker(pic));
    return 1;
  }
  async function readChoices(cards, choices, s) {
    const my = ++readTok;
    for (let i = 0; i < cards.length; i++) {
      if (my !== readTok || s !== session) return;
      cards[i].classList.add("reading"); World.lookAtEl(cards[i]);
      await Voice.speak({ text: choices[i].tr, en: choices[i].en, kind: "native", lang, hooks: hooks(s, false) });
      cards[i].classList.remove("reading");
      if (my !== readTok || s !== session) return;
      World.talk(false); World.mouth(0); await sleep(300);
    }
    World.lookAtEl(null);
  }

  async function finale(stars) {
    show("finale"); $("#advBody").innerHTML = ""; World.hideObject(); World.setMood("dance");
    $("#finaleStars").textContent = "⭐".repeat(Math.max(1, Math.min(stars, 6)));
    SFX.play("cheer"); confetti(240);
    await G(say("finale", {}, { mood: "dance" }));
    await G(say("play_again", {}, { mood: "wave" }));
  }

  /* ---------------- FIND IT! ---------------- */
  let currentWord = "", currentWordEn = "";
  function startFind() {
    newSession(); lastGame = "find"; show("find"); dayScene("wave");
    $("#findCards").innerHTML = "";
    const items = pickWords(FIND_ROUNDS); let stars = 0;
    run(async () => {
      await G(say("find_intro", {}, { mood: "wave" }));
      for (const item of items) {
        const choices = makeChoices(item, 3, true); currentWord = item.tr; currentWordEn = item.en;
        $("#findCards").innerHTML = choices.map((c, i) => `<button class="answer pic" data-i="${i}" aria-label="picture"><span class="pic-emoji">${c.pic}</span></button>`).join("");
        const cards = $$("#findCards .answer");
        World.setMood("think"); World.hideObject();
        let answered = false;
        const loopP = choiceLoop({
          cards, correctIdx: choices.indexOf(item),
          tapSpeak: async i => { await sayNative(choices[i].tr, choices[i].en); },
          onIdle: async (n, hint) => { if (n === 1) { await sayNativeCaption(item.tr, item.en); } else { hint(); await say("hint_point"); } }
        });
        loopP.then(() => { answered = true; });
        await G(sayNativeCaption(item.tr, item.en));
        if (!answered) await G(say("find_ask", {}, { mood: "think" }));
        const { wrong } = await G(loopP);
        SFX.play("cheer"); World.setMood("cheer"); World.showObject(item.pic, "glad"); sparkles(); confetti(60);
        await G(say("find_correct", {}, { mood: "cheer" }));
        await G(sayNative(item.tr, item.en));
        await G(say("means", { en: item.en }));
        award(item, wrong); stars++;
        await G(flySticker(item.pic));
        await G(sleep(350));
      }
      await finale(stars);
    });
  }

  /* ---------------- STORIES ---------------- */
  let story = null;
  function toStories() {
    if (!lang) return toLanguage();
    show("stories"); dayScene("wave");
    const list = D.stories[lang] || [];
    $("#storyCards").innerHTML = list.map((st, i) => `<button class="big-btn story-card" data-i="${i}" style="--c:${st.color};--d:color-mix(in srgb, ${st.color} 70%, #000)"><span class="ico">${st.emoji}</span><span class="lbl">${esc(st.title)}</span><small>${st.pages.length} pages</small></button>`).join("");
    $$("#storyCards .story-card").forEach(b => b.addEventListener("click", () => openStory(Number(b.dataset.i))));
    run(async () => { await G(say("story_menu", {}, { mood: "wave" })); });
  }
  function openStory(i, page = 0) {
    newSession(); const st = D.stories[lang][i];
    story = { idx: i, st, page, auto: true };
    show("reader"); lastGame = "story";
    $("#ncLang").textContent = LN().toUpperCase();
    $("#dots").innerHTML = st.pages.map(() => "<i></i>").join("");
    runStory();
  }
  function setDots() { $$("#dots i").forEach((d, k) => d.classList.toggle("on", k === story.page)); }
  function runStory() {
    newSession(); $("#btnPlayPause").textContent = story.auto ? "⏸" : "▶";
    run(async () => {
      while (true) {
        await playPage();
        if (!story.auto) return;
        await G(sleep(900));
        if (story.page >= story.st.pages.length - 1) break;
        story.page++; SFX.play("page");
      }
      await storyEnd();
    });
  }
  async function playPage() {
    const pg = story.st.pages[story.page];
    setDots();
    const card = $("#nativeCard");
    card.classList.remove("speaking"); $("#ncText").textContent = "…"; $("#ncEn").textContent = ""; $("#ncExtra").textContent = "";
    World.setTheme(pg.theme);
    const heroSrc = pg.wordEmoji ? World.emoji(pg.wordEmoji, pg.wordFallback) : World.emoji(pg.deco[0], "");
    const sec = (pg.wordEmoji ? pg.deco : pg.deco.slice(1)).find(e => e !== heroSrc && e !== pg.wordEmoji);
    World.setProps(sec ? [[sec, 47, 20, 22]] : [], "instant");
    World.showObject(heroSrc);
    await G(say(pg.say, {}, { raw: true, mood: pg.mood || "idle" }));
    $("#ncText").textContent = pg.native.tr; $("#ncEn").textContent = `= ${pg.native.en}`;
    card.classList.add("speaking"); SFX.play("ding");
    await G(sayNative(pg.native.tr, pg.native.en));
    await G(sleep(550));
    await G(sayNative(pg.native.tr, pg.native.en));
    card.classList.remove("speaking");
    if (pg.extra) {
      $("#ncExtra").textContent = `${heroSrc}  ${pg.extra.tr} = ${pg.extra.en}`;
      await G(sleep(300)); await G(sayNative(pg.extra.tr, pg.extra.en));
    }
  }
  async function storyEnd() {
    show("finale"); World.hideObject(); World.setMood("cheer"); World.setProps([], "instant");
    $("#finaleStars").textContent = "📖⭐"; SFX.play("cheer"); confetti(160);
    await G(say("story_end", {}, { mood: "cheer" }));
    await G(say("story_again", {}, { mood: "wave" }));
  }

  /* ---------------- STICKER BOOK ---------------- */
  let stickerLang = null;
  function toStickers() {
    show("stickers"); stickerLang = lang || "osh"; renderStickers();
  }
  function renderStickers() {
    const code = stickerLang, L = langData(code), col = save.stickers[code] || {};
    const list = L.words.map(w => ({ ...w, pic: World.emoji(w.emoji, w.fallback) }));
    const got = list.filter(w => col[w.en]).length;
    $("#stickerTitle").textContent = `${L.emoji} ${L.name}  ${got}/${list.length}`;
    $("#stickerGrid").innerHTML = list.map((w, i) => `<button class="sticker ${col[w.en] ? "" : "locked"}" data-i="${i}"><span class="se">${w.pic}</span><span class="sw">${col[w.en] ? esc(w.tr) : "?"}</span><span class="sen">${col[w.en] ? esc(w.en) : ""}</span></button>`).join("");
    $$("#stickerGrid .sticker").forEach(b => b.addEventListener("click", () => {
      const w = list[Number(b.dataset.i)]; SFX.unlock();
      if (!col[w.en]) { SFX.play("boop"); return; }
      SFX.play("pop"); Voice.speak({ text: w.tr, en: w.en, kind: "native", lang: code });
    }));
    $("#tabOsh").style.opacity = code === "osh" ? 1 : 0.5; $("#tabOtj").style.opacity = code === "otj" ? 1 : 0.5;
  }

  /* ---------------- CHAT with Nelao (AI when the server has a key, offline otherwise) ---------------- */
  let chatHistory = [], recog = null;
  const CHIPS = [["👋🏾", "Hello Nelao!"], ["🐶", "Teach me a word!"], ["📖", "Tell me a story!"], ["🧭", "Let's explore!"], ["🎶", "Let's dance!"], ["❤️", "I love you!"]];
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function addMsg(who, text) {
    const d = document.createElement("div"); d.className = "msg " + who;
    d.innerHTML = `<span class="av">${who === "nelao" ? "👧🏾" : "🙂"}</span><span class="tx">${esc(text)}</span>`;
    $("#chatLog").appendChild(d); $("#chatLog").scrollTop = 1e6; return d;
  }
  function addTyping() { const d = addMsg("nelao", ""); d.classList.add("typing"); d.querySelector(".tx").innerHTML = "<i></i><i></i><i></i>"; return d; }
  function addTeachCard(w) {
    const d = document.createElement("div"); d.className = "msg learn";
    d.innerHTML = `<span class="pic">${w.pic}</span><span class="tc"><b>${esc(w.tr)}</b><small>${esc(w.en)}</small></span>`;
    $("#chatLog").appendChild(d); $("#chatLog").scrollTop = 1e6;
  }
  function updateBadge() {
    const st = AI.status(), b = $("#aiBadge");
    b.textContent = st.ok ? "✨ AI on" : "📴 offline Nelao"; b.classList.toggle("on", !!st.ok); b.title = st.reason || "";
  }
  function toChat() {
    if (!lang) return toLanguage();
    show("chat"); dayScene("wave"); chatHistory = [];
    $("#chatLog").innerHTML = "";
    $("#chatChips").innerHTML = CHIPS.map(([e, t]) => `<button type="button" class="chip" data-t="${esc(t)}"><span>${e}</span><b>${esc(t.replace(/!$/, ""))}</b></button>`).join("");
    $$("#chatChips .chip").forEach(b => b.addEventListener("click", () => sendChat(b.dataset.t)));
    $("#btnMic").hidden = !(SR && save.micChat);
    updateBadge(); AI.check().then(updateBadge);
    const g = rand(D.script.chat_hello); addMsg("nelao", g);
    run(async () => { await G(say(g, {}, { raw: true, mood: "wave" })); });
  }
  function sendChat(text) {
    text = String(text || "").replace(/\s+/g, " ").trim().slice(0, 200); if (!text) return;
    SFX.unlock(); SFX.play("tap"); Voice.prime(); newSession();
    $("#chatInput").value = ""; addMsg("me", text);
    run(async () => {
      let typing = null;
      try {
        World.setMood("think"); typing = addTyping();
        const r = await G(AI.ask({ message: text, history: chatHistory, lang }));
        typing.remove(); typing = null; updateBadge();
        chatHistory.push({ role: "user", content: text }, { role: "assistant", content: r.say, teach: r.teach }); chatHistory = chatHistory.slice(-10);
        addMsg("nelao", r.say);
        await G(say(r.say, {}, { raw: true, mood: r.mood }));
        if (r.teach) {
          const w = words().find(x => x.en.toLowerCase() === r.teach.toLowerCase());
          if (w) {
            addTeachCard(w); World.showObject(w.pic); World.lookAtEl(World.spotEl()); SFX.play("ding");
            await G(sayNative(w.tr, w.en)); await G(say("means", { en: w.en }));
            await G(say("say_with_me", {}, { mood: "wave" })); await G(sayNative(w.tr, w.en));
            World.hideObject();
          }
        }
        if (r.action) { await G(sleep(700)); ({ stories: () => { newSession(); toStories(); }, adventure: startAdventure, find: startFind })[r.action](); }
      } finally { typing && typing.remove(); }
    });
  }
  function toggleMic() {
    if (!SR) return;
    if (recog) { try { recog.stop(); } catch (e) { } return; }
    recog = new SR(); recog.lang = "en-ZA"; recog.interimResults = false; recog.maxAlternatives = 1;
    const btn = $("#btnMic"); btn.classList.add("listening");
    recog.onresult = e => { const t = e.results[0] && e.results[0][0] && e.results[0][0].transcript; if (t) sendChat(t); };
    recog.onend = recog.onerror = () => { btn.classList.remove("listening"); recog = null; };
    try { Voice.cancel(); recog.start(); } catch (e) { btn.classList.remove("listening"); recog = null; }
  }

  /* ---------------- GROWN-UPS panel ---------------- */
  function csvParse(text) {
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i], n = text[i + 1];
      if (c === '"' && q && n === '"') { cell += '"'; i++; } else if (c === '"') q = !q;
      else if (c === "," && !q) { row.push(cell); cell = ""; }
      else if ((c === "\n" || c === "\r") && !q) { if (c === "\r" && n === "\n") i++; row.push(cell); if (row.some(v => v.trim())) rows.push(row); row = []; cell = ""; }
      else cell += c;
    }
    if (cell.length || row.length) { row.push(cell); if (row.some(v => v.trim())) rows.push(row); }
    if (!rows.length) return [];
    const norm = h => h.replace(/^﻿/, "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    const heads = rows.shift().map(norm);
    return rows.map(r => Object.fromEntries(heads.map((h, i) => [h, (r[i] || "").trim()])));
  }
  function importCsv(code, kind, text) {
    const rows = csvParse(text), tcols = [code === "osh" ? "oshiwambo_translation" : "otjiherero_translation", "translation", code === "osh" ? "oshiwambo" : "otjiherero"];
    const ecols = kind === "words" ? ["english_word", "english", "word"] : ["english_phrase", "english", "phrase"];
    const pick = (r, cols) => { for (const k of cols) if (r[k]) return r[k]; return ""; };
    const items = rows.map(r => ({ en: pick(r, ecols), tr: pick(r, tcols) })).filter(x => x.en && x.tr);
    if (!items.length) return 0;
    save.custom[code] = save.custom[code] || {};
    save.custom[code][kind] = kind === "words" ? items.map(x => { const m = EMO[x.en.toLowerCase()] || {}; return { ...x, emoji: m.emoji || "⭐", fallback: m.fallback || "", kind: m.kind || "thing" }; }) : items;
    persist(); return items.length;
  }
  function progressHtml() {
    return Object.keys(D.languages).map(code => {
      const L = langData(code), st = save.stats[code] || {}, col = save.stickers[code] || {};
      const seen = Object.keys(st).length, mastered = Object.values(st).filter(s => s.r >= 2 && s.r > s.w).length;
      const hard = Object.entries(st).filter(([, s]) => s.w > s.r).sort((a, b) => (b[1].w - b[1].r) - (a[1].w - a[1].r)).slice(0, 6).map(([en]) => { const w = L.words.find(x => x.en === en); return w ? `<span class="chip">${esc(w.tr)} = ${esc(w.en)}</span>` : ""; }).join("");
      return `<p><b>${L.emoji} ${esc(L.name)}</b>: ${Object.keys(col).length} stickers · ${seen} words tried · ${mastered} well known<br><small>Needs more practice (Nelao brings these back more often):</small><span class="chips">${hard || '<span class="chip good">Nothing yet. Great start!</span>'}</span></p>`;
    }).join("");
  }
  function openParent() {
    const dlg = $("#parentDialog"), voices = Voice.listEnglishVoices();
    $("#parentBody").innerHTML = `
      <button class="btn alt close" id="pdClose">✕ Close</button>
      <h2>For grown-ups 👋</h2>
      <p><small>Microwide Kids · age 3–7 · play-based vocabulary and storytelling in Oshiwambo and Otjiherero. No accounts, no ads, nothing leaves this device.</small></p>
      <h3>Nelao's voice</h3>
      <div class="status" id="pdStatus"></div>
      <label for="pdVoice">English voice (best South African female voice is picked automatically)</label>
      <select id="pdVoice"><option value="auto">Automatic (recommended)</option>${voices.map(v => `<option value="${esc(v.uri)}">${esc(v.name)} — ${esc(v.lang)}</option>`).join("")}</select>
      <label for="pdPitch">Child-like pitch: <span id="pdPitchV"></span></label><input id="pdPitch" type="range" min="1" max="2" step="0.05">
      <label for="pdRate">Speaking speed: <span id="pdRateV"></span></label><input id="pdRate" type="range" min="0.6" max="1.1" step="0.02">
      <label for="pdNative">Voice for Oshiwambo / Otjiherero words</label>
      <select id="pdNative"><option value="auto">Closest African-language voice installed (if any)</option><option value="english">Nelao's English voice, spoken slowly</option></select>
      <div class="row"><button class="btn" id="pdTest">▶ Test Nelao</button><button class="btn alt" id="pdTestNative">▶ Test a native word</button></div>
      <p><small>Browsers decide which voices exist. For a guaranteed South African child voice and correct Oshiwambo/Otjiherero pronunciation, drop recordings into the <code>audio</code> folder (see README).</small></p>
      <h3>Chat with Nelao (AI)</h3>
      <div class="status" id="pdAI">Checking…</div>
      <label style="display:flex;gap:8px;align-items:center;font-weight:500"><input type="checkbox" id="pdMic" style="width:auto"> Let children talk to Nelao with the microphone</label>
      <p><small>Typed messages are only sent to the AI when you run <code>python serve.py</code> with an API key. Nothing is stored by the game. Tell children not to share names, addresses or school. The microphone uses the browser's speech service, which may send audio to its provider, so it is off unless you switch it on.</small></p>
      <h3>Learning progress</h3>${progressHtml()}
      <h3>Your own word lists (CSV)</h3>
      <p><small>Columns: <code>English_Word</code> + <code>Oshiwambo_Translation</code> / <code>Otjiherero_Translation</code> (phrases: <code>English_Phrase</code>). Replaces the built-in list on this device.</small></p>
      ${["osh", "otj"].map(c => `<label>${esc(D.languages[c].name)} words<input type="file" accept=".csv,text/csv" data-imp="${c}:words"></label>`).join("")}
      <div class="status" id="pdImport" hidden></div>
      <div class="row"><button class="btn alt" id="pdClearCustom">Use built-in lists again</button><button class="btn danger" id="pdReset">Reset stars &amp; stickers</button></div>`;
    const v = Voice.store;
    $("#pdVoice").value = v.enVoice; $("#pdPitch").value = v.pitch; $("#pdRate").value = v.rate; $("#pdNative").value = v.nativeMode;
    const refresh = () => {
      const d = Voice.describe(); $("#pdPitchV").textContent = Number(v.pitch).toFixed(2); $("#pdRateV").textContent = Number(v.rate).toFixed(2);
      $("#pdStatus").innerHTML = `Voices on this device: ${d.total}<br>Nelao will use: <b>${esc(d.english)}</b> ${d.southAfrican ? "✅ South African accent" : "⚠️ no South African voice installed"}<br>Native words: ${esc(d.native)}`;
    };
    const apply = () => { v.enVoice = $("#pdVoice").value; v.pitch = Number($("#pdPitch").value); v.rate = Number($("#pdRate").value); v.nativeMode = $("#pdNative").value; save.voice = { ...v }; persist(); refresh(); };
    ["#pdVoice", "#pdPitch", "#pdRate", "#pdNative"].forEach(s => $(s).addEventListener("input", apply)); refresh();
    $("#pdClose").addEventListener("click", () => dlg.close());
    $("#pdMic").checked = !!save.micChat; $("#pdMic").disabled = !SR;
    $("#pdMic").addEventListener("change", () => { save.micChat = $("#pdMic").checked; persist(); });
    AI.check().then(st => { $("#pdAI").innerHTML = st.ok ? `✅ AI connected (${esc(st.model)}).` : `📴 Offline Nelao is answering (${esc(st.reason)}). To switch AI on: set ANTHROPIC_API_KEY and run <code>python serve.py</code>.`; });
    $("#pdTest").addEventListener("click", () => { newSession(); lang = lang || "osh"; run(async () => { await say("Hello! I am Nelao. Let's go on an adventure together!", {}, { raw: true, mood: "wave" }); }); });
    $("#pdTestNative").addEventListener("click", () => { const c = lang || "osh"; Voice.speak({ text: langData(c).words[0].tr, kind: "native", lang: c }); });
    $$("[data-imp]").forEach(inp => inp.addEventListener("change", async () => {
      const [c, k] = inp.dataset.imp.split(":"); if (!inp.files[0]) return;
      const n = importCsv(c, k, await inp.files[0].text()); const box = $("#pdImport"); box.hidden = false;
      box.textContent = n ? `Loaded ${n} ${D.languages[c].name} ${k}. Start a new game to use them.` : "Could not find the expected columns in that file.";
    }));
    $("#pdClearCustom").addEventListener("click", () => { save.custom = {}; persist(); $("#pdImport").hidden = false; $("#pdImport").textContent = "Back to the built-in word lists."; });
    $("#pdReset").addEventListener("click", () => { if (confirm("Reset all stars, stickers and practice history on this device?")) { save.stars = 0; save.stats = { osh: {}, otj: {} }; save.stickers = { osh: {}, otj: {} }; persist(); updateStars(); $("#pdStatus").insertAdjacentHTML("afterend", "<div class='status'>Progress reset.</div>"); } });
    dlg.showModal();
  }

  /* ---------------- wiring ---------------- */
  function init() {
    Voice.init();
    World.mount($("#stageHost")); World.lulu.mount($("#luluLayer"));
    updateStars();
    const musicBtn = $("#btnMusic");
    const syncMusic = () => { musicBtn.textContent = SFX.isMusicOn() ? "🎵" : "🔇"; musicBtn.classList.toggle("off", !SFX.isMusicOn()); };
    SFX.setMusic(false); // real start happens after the first tap
    musicBtn.addEventListener("click", () => { SFX.unlock(); SFX.setMusic(!SFX.isMusicOn()); save.music = SFX.isMusicOn(); persist(); syncMusic(); });
    $("#btnPlay").addEventListener("click", () => {
      SFX.unlock(); Voice.prime(); audioReady = true;
      SFX.setMusic(save.music !== false); syncMusic(); SFX.play("ding");
      newSession(); toLanguage();
    });
    $("#btnBack").addEventListener("click", () => { SFX.unlock(); SFX.play("tap"); go(BACK[current] || "menu"); });
    $("#mAdventure").addEventListener("click", () => { SFX.unlock(); SFX.play("tap"); startAdventure(); });
    $("#mFind").addEventListener("click", () => { SFX.unlock(); SFX.play("tap"); startFind(); });
    $("#mStories").addEventListener("click", () => { SFX.unlock(); SFX.play("tap"); newSession(); toStories(); });
    $("#mStickers").addEventListener("click", () => { SFX.unlock(); SFX.play("tap"); newSession(); toStickers(); });
    $("#mChat").addEventListener("click", () => { SFX.unlock(); SFX.play("tap"); newSession(); toChat(); });
    $("#chatForm").addEventListener("submit", e => { e.preventDefault(); sendChat($("#chatInput").value); });
    $("#btnMic").addEventListener("click", toggleMic);
    $("#tabOsh").addEventListener("click", () => { stickerLang = "osh"; renderStickers(); });
    $("#tabOtj").addEventListener("click", () => { stickerLang = "otj"; renderStickers(); });
    $("#btnAskAgain").addEventListener("click", safe(async () => { if (!currentAsk) return; readTok++; await say(currentAsk.key, currentAsk.vars, { mood: "think" }); readChoices(currentCards, currentChoices, session); }));
    $("#btnHearChoices").addEventListener("click", () => { if (currentCards.length) { Voice.cancel(); readChoices(currentCards, currentChoices, session); } });
    $("#btnReplayWord").addEventListener("click", safe(async () => { if (currentWord) await sayNativeCaption(currentWord, currentWordEn); }));
    $("#btnSayAgain").addEventListener("click", () => { const pg = story && story.st.pages[story.page]; if (pg && pg.native) { Voice.speak({ text: pg.native.tr, en: pg.native.en, kind: "native", lang }); } });
    $("#btnPrev").addEventListener("click", () => { if (!story) return; story.page = Math.max(0, story.page - 1); SFX.play("page"); runStory(); });
    $("#btnNext").addEventListener("click", () => { if (!story) return; story.page = Math.min(story.st.pages.length - 1, story.page + 1); SFX.play("page"); runStory(); });
    $("#btnPlayPause").addEventListener("click", () => { if (!story) return; story.auto = !story.auto; if (story.auto) runStory(); else { newSession(); $("#btnPlayPause").textContent = "▶"; } });
    $("#fAgain").addEventListener("click", () => { SFX.play("tap"); if (lastGame === "find") startFind(); else if (lastGame === "story" && story) openStory(story.idx); else startAdventure(); });
    $("#fStories").addEventListener("click", () => { SFX.play("tap"); newSession(); toStories(); });
    $("#fMenu").addEventListener("click", () => { SFX.play("tap"); go("menu"); });
    // grown-ups gate: press and hold the gear for 1.5 seconds
    const gear = $("#btnParent"); let holdT = null;
    const stop = () => { clearTimeout(holdT); gear.classList.remove("holding"); };
    gear.addEventListener("pointerdown", e => { e.preventDefault(); SFX.unlock(); gear.classList.add("holding"); holdT = setTimeout(() => { stop(); openParent(); }, 1500); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => gear.addEventListener(ev, stop));
    gear.addEventListener("contextmenu", e => e.preventDefault());
    window.addEventListener("resize", () => { const l = $(".lulu"); if (l && !l.classList.contains("pointing")) World.lulu.home(true); });
    requestAnimationFrame(() => { World.lulu.home(true); toHome(); });
    // handy for testing / debugging
    window.MK = { toChat, sendChat, go, startAdventure, startFind, openStory, chooseLanguage, toLanguage, toStories, toStickers, openParent, state: () => ({ lang, current, session, save }) };
  }
  init();
})();
