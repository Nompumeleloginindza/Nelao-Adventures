/* Nelao's brain.

   Two ways to answer a child:
     1. AI mode  - the Python server (serve.py) asks Claude, with strict child-safety rules, and returns
                   {say, teach, mood, action}. The API key lives on the server, never in the page.
     2. Offline  - works with no internet and no key: greets, answers simple questions, and when the child
                   mentions a word from the dataset ("dog", "water", "school") she teaches it.

   Either way, native-language text ALWAYS comes from the CSV dataset (the AI only names the English
   word to teach), so the AI can never invent or mispronounce a translation. */
const AI = (() => {
  const D = window.MK_DATA;
  const MOODS = ["cheer", "wave", "think", "idle", "dance"];
  const ACTIONS = ["stories", "adventure", "find"];
  let status = { checked: false, ok: false, model: "", reason: "not checked" };

  async function check() {
    if (location.protocol === "file:") { status = { checked: true, ok: false, model: "", reason: "opened as a file (run serve.py for AI)" }; return status; }
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 2500);
      const r = await fetch("api/health", { cache: "no-store", signal: ctl.signal }); clearTimeout(t);
      if (!r.ok) throw new Error("http " + r.status);
      const j = await r.json();
      status = { checked: true, ok: !!j.ai, model: j.model || "", reason: j.ai ? "AI connected" : (j.reason || "no API key on the server") };
    } catch (e) { status = { checked: true, ok: false, model: "", reason: location.protocol === "file:" ? "opened as a file (run serve.py for AI)" : "server not reachable" }; }
    return status;
  }

  const rand = a => a[Math.floor(Math.random() * a.length)];
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
  const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
  const lines = key => (D.script.chat_offline && D.script.chat_offline[key]) || [];

  function findWord(msg, lang) {
    const toks = norm(msg).split(" ");
    const words = D.languages[lang].words;
    for (const w of words) {
      const e = w.en.toLowerCase();
      if (toks.includes(e) || toks.includes(e + "s") || toks.includes(e + "es")) return w;
    }
    return null;
  }

  function offline(message, lang, history) {
    const m = " " + norm(message) + " ";
    const L = D.languages[lang].name, has = (...ks) => ks.some(k => m.includes(" " + k + " ") || m.includes(" " + k));
    const out = key => ({ say: fill(rand(lines(key)), { lang: L }), teach: null, mood: "cheer", action: null, source: "offline" });
    const w = findWord(message, lang);
    if (has("how do you say", "how to say", "what is", "what s") && w) return { say: fill(rand(lines("word")), { en: w.en, lang: L }), teach: w.en, mood: "cheer", action: null, source: "offline" };
    if (has("story", "stories", "read")) return { ...out("story"), action: "stories", mood: "wave" };
    if (has("play", "adventure", "explore", "walk")) return { ...out("adventure"), action: "adventure", mood: "cheer" };
    if (has("find", "game", "quiz")) return { ...out("find"), action: "find", mood: "cheer" };
    if (has("hello", "hi", "hey", "good morning", "good afternoon")) return out("hello");
    if (has("your name", "who are you", "are you")) return { ...out("name"), mood: "wave" };
    if (has("how are you")) return out("how_are_you");
    if (has("thank", "thanks")) return out("thanks");
    if (has("bye", "goodbye", "see you")) return { ...out("bye"), mood: "wave" };
    if (has("love you", "love")) return out("love");
    if (has("sing", "song", "dance")) return { ...out("dance"), mood: "dance" };
    if (has("teach", "word", "learn", "new")) {
      const taught = new Set((history || []).map(h => h.teach).filter(Boolean));
      const pool = D.languages[lang].words.filter(x => !taught.has(x.en));
      const pick = rand(pool.length ? pool : D.languages[lang].words);
      return { say: fill(rand(lines("teach")), { en: pick.en, lang: L }), teach: pick.en, mood: "cheer", action: null, source: "offline" };
    }
    if (w) return { say: fill(rand(lines("word")), { en: w.en, lang: L }), teach: w.en, mood: "cheer", action: null, source: "offline" };
    return { ...out("fallback"), mood: "think" };
  }

  function sanitize(r, lang) {
    if (!r || typeof r.say !== "string") return null;
    let say = r.say.replace(/\s+/g, " ").trim().slice(0, 240);
    if (!say) return null;
    let teach = null;
    if (typeof r.teach === "string") { const w = D.languages[lang].words.find(x => x.en.toLowerCase() === r.teach.trim().toLowerCase()); if (w) teach = w.en; }
    return { say, teach, mood: MOODS.includes(r.mood) ? r.mood : "cheer", action: ACTIONS.includes(r.action) ? r.action : null, source: "ai" };
  }

  /* ask({message, history:[{role,content,teach?}], lang}) -> {say, teach, mood, action, source} */
  async function ask({ message, history = [], lang }) {
    if (status.ok) {
      try {
        const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 20000);
        const r = await fetch("api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctl.signal, body: JSON.stringify({ message, lang, history: history.slice(-8).map(h => ({ role: h.role, content: h.content })) }) });
        clearTimeout(t);
        if (!r.ok) throw new Error("http " + r.status);
        const ok = sanitize(await r.json(), lang);
        if (ok) return ok;
      } catch (e) { status = { ...status, ok: false, reason: "AI unavailable, using offline Nelao" }; }
    }
    return offline(message, lang, history);
  }

  return { check, ask, offline, status: () => status };
})();
