/* The animated Namibian landscape: parallax layers, weather/time-of-day themes,
   Nelao + Lulu, the speech bubble with live captions, and the "discovery spot". */
const World = (() => {
  const THEMES = {
    day:    { sky1: "#4db4ff", sky2: "#d6f4ff", far: "#b9b3ee", mid: "#8fdc86", tree: "#3b9a56", ground: "#90da5d", ground2: "#6cc046", sunC: "#ffd23f", sunY: 9,  night: 0, water: 0,
              props: [["🦒", 47, 25, 30], ["🦓", 90, 19, 15], ["🌼", 5, 15, 8]] },
    dawn:   { sky1: "#ff8fa3", sky2: "#ffe0a8", far: "#d18bb7", mid: "#a8c971", tree: "#5f8f4a", ground: "#a5d35d", ground2: "#86bd47", sunC: "#fff0a8", sunY: 38, night: 0, water: 0,
              props: [["🌳", 47, 20, 28], ["🐓", 90, 14, 11]] },
    dusk:   { sky1: "#6a3fa0", sky2: "#ff9a6b", far: "#6b3f86", mid: "#55478a", tree: "#3a2d63", ground: "#4f8a47", ground2: "#3d7338", sunC: "#ffb347", sunY: 44, night: 0.3, water: 0,
              props: [["🌳", 47, 20, 28], ["🦌", 90, 17, 18]] },
    night:  { sky1: "#0e1747", sky2: "#3b3f95", far: "#242b6e", mid: "#2b3a78", tree: "#16204f", ground: "#2f6a55", ground2: "#25574a", sunC: "#f4f1c8", sunY: 12, night: 1, water: 0,
              props: [["🦉", 47, 30, 12], ["🌳", 90, 20, 26]] },
    baobab: { sky1: "#ffa87a", sky2: "#ffeab8", far: "#c88fb3", mid: "#b9d36b", tree: "#7a5a3f", ground: "#c7d768", ground2: "#a9c04f", sunC: "#fff3a0", sunY: 14, night: 0, water: 0,
              props: [["BAOBAB", 49, 14, 0], ["🦎", 90, 13, 8]] },
    river:  { sky1: "#47c6ff", sky2: "#d9fbff", far: "#9ac7f0", mid: "#74d4a0", tree: "#2f9b6b", ground: "#7fdc6a", ground2: "#5fc455", sunC: "#ffe066", sunY: 10, night: 0, water: 1,
              props: [["🐘", 49, 22, 31], ["🦆", 90, 16, 10]] },
    village:{ sky1: "#5bbcff", sky2: "#ffeec4", far: "#c4b5e8", mid: "#a5d97a", tree: "#4c9a58", ground: "#d6c66c", ground2: "#b7a853", sunC: "#ffd23f", sunY: 9, night: 0, water: 0,
              props: [["🏡", 50, 22, 26], ["🐐", 8, 15, 11], ["🏠", 91, 22, 20]] },
    desert: { sky1: "#6fd0ff", sky2: "#ffe7ad", far: "#f0a35e", mid: "#e1793a", tree: "#a65b2c", ground: "#f4c27a", ground2: "#e5a95c", sunC: "#fff0a0", sunY: 8, night: 0, water: 0,
              props: [["🌵", 47, 22, 22], ["🦌", 90, 17, 20]] },
    gold:   { sky1: "#ffbe5c", sky2: "#fff1b8", far: "#d99a6c", mid: "#d8c45a", tree: "#8a6a2f", ground: "#d9c45b", ground2: "#bda43f", sunC: "#fffbe0", sunY: 10, night: 0, water: 0,
              props: [["🦁", 48, 18, 22], ["🦏", 90, 22, 18]] },
    school: { sky1: "#4fb6ff", sky2: "#e2f7ff", far: "#c0bdf0", mid: "#93dc88", tree: "#3b9a56", ground: "#92d95f", ground2: "#6fc247", sunC: "#ffd23f", sunY: 9, night: 0, water: 0,
              props: [["🏫", 50, 22, 26], ["🌳", 90, 20, 22]] }
  };
  const ADVENTURE_THEMES = ["day", "baobab", "river", "village", "desert", "gold"];

  const BAOBAB = `<svg viewBox="0 0 200 240" class="baobab-prop"><path d="M70 238 Q84 210 82 150 Q80 110 78 98 L122 98 Q120 110 118 150 Q116 210 130 238Z" fill="#8a6a4f"/><path d="M82 100 Q60 90 40 60 Q36 52 46 54 Q70 70 90 92Z M118 100 Q140 90 160 60 Q164 52 154 54 Q130 70 110 92Z M100 98 Q98 70 100 40 Q104 34 108 42 Q106 70 104 98Z" fill="#8a6a4f"/><g fill="#4caf50"><circle cx="40" cy="52" r="22"/><circle cx="62" cy="40" r="20"/><circle cx="100" cy="30" r="26"/><circle cx="140" cy="40" r="20"/><circle cx="162" cy="52" r="22"/><circle cx="82" cy="50" r="18"/><circle cx="122" cy="52" r="18"/></g><path d="M86 160 Q100 168 114 160" stroke="#6e5139" stroke-width="3" fill="none"/></svg>`;

  const svgUrl = (w, h, inner) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'>${inner}</svg>`)}")`;

  function tiles() {
    const far = svgUrl(800, 200, `<path d="M0 200 L0 130 L120 62 L230 120 L330 40 L470 130 L580 82 L700 126 L800 130 L800 200Z"/>`);
    const mid = svgUrl(800, 200, `<path d="M0 200 V120 C90 60 190 60 290 112 S470 170 570 108 S740 70 800 120 V200Z"/>`);
    const acacia = (x, y, s) => `<g transform='translate(${x} ${y}) scale(${s})'><path d='M-4 0 Q0 -30 -2 -46 L-14 -62 L-9 -63 L0 -52 L10 -66 L15 -64 L3 -46 Q5 -28 4 0Z'/><ellipse cx='0' cy='-66' rx='40' ry='11'/><ellipse cx='-26' cy='-58' rx='24' ry='8'/><ellipse cx='28' cy='-60' rx='24' ry='8'/></g>`;
    const bush = (x, y, r) => `<g transform='translate(${x} ${y})'><circle r='${r}' cx='0' cy='-${r * .6}'/><circle r='${r * .8}' cx='${r * .9}' cy='-${r * .35}'/><circle r='${r * .8}' cx='-${r * .9}' cy='-${r * .35}'/></g>`;
    const trees = svgUrl(800, 200, acacia(110, 200, 1.5) + acacia(330, 200, 1.0) + acacia(560, 200, 1.7) + acacia(730, 200, 1.1) + bush(230, 200, 20) + bush(450, 200, 16) + bush(660, 200, 18));
    const blades = Array.from({ length: 40 }, (_, i) => { const x = i * 20 + 6, h = 14 + (i * 7) % 14; return `<path d='M${x} 60 Q${x + 2} ${60 - h} ${x + 7} ${60 - h - 4} Q${x + 6} ${60 - h / 2} ${x + 10} 60Z'/>`; }).join("");
    const grass = svgUrl(800, 60, blades);
    const big = Array.from({ length: 26 }, (_, i) => { const x = i * 31 + (i % 3) * 7, h = 40 + (i * 13) % 42; return `<path d='M${x} 100 Q${x + 4} ${100 - h * 0.6} ${x + 14} ${100 - h} Q${x + 12} ${100 - h * 0.4} ${x + 22} 100Z'/>`; }).join("");
    const fore = svgUrl(800, 100, big + `<circle cx='140' cy='96' r='10'/><circle cx='520' cy='94' r='12'/>`);
    return { far, mid, trees, grass, fore };
  }

  // Does this device draw the emoji properly? (very new emoji show as an empty box on old phones)
  const okCache = {};
  function emojiSupported(e) {
    if (okCache[e] !== undefined) return okCache[e];
    try {
      const c = document.createElement("canvas"); c.width = 64; c.height = 40;
      const x = c.getContext("2d", { willReadFrequently: true });
      x.font = "28px sans-serif"; x.textBaseline = "top";
      const w = x.measureText(e).width, w1 = x.measureText("😀").width;
      if (w > w1 * 1.7) return (okCache[e] = false);       // ZWJ sequence drawn as separate pieces
      x.clearRect(0, 0, 64, 40); x.fillText(e, 2, 2);
      const a = x.getImageData(0, 0, 64, 40).data;
      x.clearRect(0, 0, 64, 40); x.fillText("\u{10FFFF}", 2, 2);
      const b = x.getImageData(0, 0, 64, 40).data;
      let same = true; for (let i = 0; i < a.length; i += 4) { if (a[i + 3] !== b[i + 3]) { same = false; break; } }
      return (okCache[e] = !same);
    } catch (err) { return (okCache[e] = true); }
  }
  const emoji = (e, fb) => (fb && !emojiSupported(e)) ? fb : e;

  let root, R = {}, theme = "day", rig = null, strips = [], dist = 0, job = null, camT = { x: 0, y: 0 }, camNow = { x: 0, y: 0 };

  function mount(container) {
    const T = tiles();
    root = document.createElement("div");
    root.className = "stage";
    root.style.setProperty("--m-far", T.far); root.style.setProperty("--m-mid", T.mid);
    root.style.setProperty("--m-trees", T.trees); root.style.setProperty("--m-grass", T.grass); root.style.setProperty("--m-fore", T.fore);
    root.innerHTML = `
      <div class="sky"></div>
      <div class="stars"></div>
      <div class="sun"><svg viewBox="0 0 100 100"><g class="rays"><g stroke="currentColor" stroke-width="6" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="6" x2="50" y2="16" transform="rotate(${i * 30} 50 50)"/>`).join("")}</g></g><circle cx="50" cy="50" r="27" fill="currentColor"/><circle cx="41" cy="46" r="3.4" fill="#5a2d0c"/><circle cx="59" cy="46" r="3.4" fill="#5a2d0c"/><path d="M40 57 Q50 66 60 57" stroke="#5a2d0c" stroke-width="3.2" fill="none" stroke-linecap="round"/><ellipse cx="35" cy="55" rx="4" ry="2.5" fill="#ff7a59" opacity=".5"/><ellipse cx="65" cy="55" rx="4" ry="2.5" fill="#ff7a59" opacity=".5"/></svg></div>
      <div class="clouds"><i class="cloud c1"></i><i class="cloud c2"></i><i class="cloud c3"></i></div>
      <div class="critters"><span class="bird b1">🐦</span><span class="bird b2">🦋</span><span class="bird b3">🐦</span></div>
      <div class="cam">
        <div class="layer far"><div class="strip" data-f="0.05"></div></div>
        <div class="layer mid"><div class="strip" data-f="0.14"></div></div>
        <div class="layer trees"><div class="strip" data-f="0.38"></div></div>
        <div class="river"><i></i><i></i><i></i></div>
        <div class="props-wrap"></div>
        <div class="ground"><div class="path"></div><div class="layer grass"><div class="strip" data-f="1"></div></div></div>
        <div class="flowers"><div class="strip" data-f="1"></div></div>
        <div class="spot"><div class="spot-glow"></div><div class="object"></div></div>
        <div class="actor nelao"></div>
        <div class="layer fore"><div class="strip" data-f="1.75"></div></div>
      </div>
      <div class="bubble" aria-live="polite"><div class="bubble-text"></div></div>
      <div class="stage-fx"></div>`;
    container.appendChild(root);
    ["sky", "sun", "stars", "river", "spot", "nelao", "bubble", "cam"].forEach(k => R[k] = root.querySelector("." + k));
    R.propsWrap = root.querySelector(".props-wrap");
    R.path = root.querySelector(".path");
    R.object = root.querySelector(".object");
    R.bubbleText = root.querySelector(".bubble-text");
    R.fx = root.querySelector(".stage-fx");
    rig = Rig.create(R.nelao);
    rig.onStep(() => SFX.play("step"));
    R.stars.innerHTML = Array.from({ length: 36 }, () => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 55}%;animation-delay:${(Math.random() * 3).toFixed(2)}s;--sz:${(2 + Math.random() * 3).toFixed(1)}px"></i>`).join("");
    const fl = ["🌼", "🌸", "🌺", "🌷", "🌻", "🍄"]; let half = "";
    for (let i = 0; i < 9; i++) half += `<span style="left:${(i * 11 + Math.random() * 6).toFixed(1)}%;bottom:${(Math.random() * 12).toFixed(1)}%">${fl[i % fl.length]}</span>`;
    root.querySelector(".flowers .strip").innerHTML = `<div class="half">${half}</div><div class="half">${half}</div>`;
    strips = [...root.querySelectorAll(".strip[data-f]")].map(el => ({ el, f: Number(el.dataset.f), w: 1 }));
    const measure = () => { root.style.setProperty("--u", (root.clientHeight / 100) + "px"); strips.forEach(o => { o.w = Math.max(100, o.el.parentElement.clientWidth); }); };
    new ResizeObserver(measure).observe(root); measure();
    root.addEventListener("pointermove", e => { const r = root.getBoundingClientRect(); camT.x = ((e.clientX - r.left) / r.width - 0.5) * 2; camT.y = ((e.clientY - r.top) / r.height - 0.5) * 2; });
    root.addEventListener("pointerleave", () => { camT.x = 0; camT.y = 0; });
    setTheme("day", true);
    setProps(THEMES.day.props, "instant");
    let last = performance.now(), clock = 0;
    const tick = now => {
      requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now; clock += dt;
      const v = rig.groundSpeedPx();
      dist += v * dt;
      for (const o of strips) o.el.style.transform = `translate3d(${(-((dist * o.f) % o.w)).toFixed(2)}px,0,0)`;
      R.path.style.backgroundPosition = `${(-dist).toFixed(1)}px 50%`;
      if (job) stepJob(v, dt);
      camNow.x += (camT.x - camNow.x) * (1 - Math.exp(-dt * 3)); camNow.y += (camT.y - camNow.y) * (1 - Math.exp(-dt * 3));
      const walkLean = Math.min(1, v / 120);
      R.cam.style.transform = `rotateY(${(Math.sin(clock * 0.31) * 1.1 + camNow.x * 2.6 - walkLean * 0.9).toFixed(3)}deg) rotateX(${(-camNow.y * 1.2 + Math.sin(clock * 0.23) * 0.4).toFixed(3)}deg)`;
    };
    requestAnimationFrame(tick);
    return root;
  }

  function setTheme(name, instant) {
    const t = THEMES[name] || THEMES.day; theme = name;
    const s = root.style;
    s.setProperty("--sky1", t.sky1); s.setProperty("--sky2", t.sky2);
    s.setProperty("--far", t.far); s.setProperty("--mid", t.mid); s.setProperty("--tree", t.tree);
    s.setProperty("--ground", t.ground); s.setProperty("--ground2", t.ground2);
    s.setProperty("--sunC", t.sunC); s.setProperty("--sunY", t.sunY + "%"); s.setProperty("--night", t.night);
    root.classList.toggle("is-night", t.night >= 0.99);
    root.classList.toggle("has-water", !!t.water);
    root.dataset.theme = name;
  }

  const propHtml = (e) => e === "BAOBAB" ? BAOBAB : e;
  function makeProps(list) {
    const d = document.createElement("div"); d.className = "props";
    list.forEach(([e, x, y, size], i) => {
      const p = document.createElement("span");
      p.className = "prop " + (e === "BAOBAB" ? "baobab" : "emoji") + (i % 2 ? " alt" : "");
      p.style.left = x + "%"; p.style.bottom = y + "%"; p.style.setProperty("--s", size);
      p.innerHTML = propHtml(e);
      d.appendChild(p);
    });
    return d;
  }
  function setProps(list) {                // instant swap (story pages, menus)
    R.propsWrap.innerHTML = ""; const f = makeProps(list); f.classList.add("cur"); R.propsWrap.appendChild(f);
  }
  function setDeco(list) { setProps((list || []).slice(0, 2).map((e, i) => [e, i ? 90 : 49, i ? 24 : 16, i ? 22 : 30])); }

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* Walking: the scenery moves exactly as fast as her planted foot, so she never moonwalks.
     She speeds up, walks, slows down for the last metres and stops, then turns to face the child. */
  function stepJob(v, dt) {
    const j = job; if (!j) return;
    if (rig.view() === "side" && !rig.turning()) j.trav = Math.min(j.D, j.trav + v * dt);
    const rem = j.D - j.trav;
    j.fresh.style.transform = `translate3d(${(rem).toFixed(1)}px,0,0)`;
    if (j.old) j.old.style.transform = `translate3d(${(-j.trav).toFixed(1)}px,0,0)`;
    rig.setSpeed(Math.max(0.2, Math.min(1, 0.2 + 0.8 * Math.sqrt(Math.max(0, rem) / (j.D * 0.42)))));
    if (rem <= 0.6 || performance.now() - j.t0 > 20000) {
      j.fresh.style.transform = ""; if (j.old) j.old.remove();
      job = null; rig.setSpeed(0); rig.setPose("idle");
      setTimeout(j.resolve, 380);
    }
  }
  function walkTo(name) {
    return new Promise(resolve => {
      setTheme(name);
      const old = R.propsWrap.querySelector(".props.cur"); if (old) old.classList.remove("cur");
      const fresh = makeProps(THEMES[name].props); fresh.classList.add("cur");
      const D = root.clientWidth * 0.9;
      fresh.style.transform = `translate3d(${D}px,0,0)`; R.propsWrap.appendChild(fresh);
      hideObject(); lookAtXY(0.9, -0.1);
      job = { D, trav: 0, old, fresh, resolve, t0: performance.now() };
      rig.setPose("walk"); rig.setSpeed(0.6);
    });
  }

  function setMood(m) { if (m === "walk" && job) return; rig.setPose(m || "idle"); }
  function talk(on) { rig.setTalk(on); }
  function mouth(v) { rig.setMouth(v); }
  function lookAtXY(x, y) { rig.lookAt(x, y); }
  function lookAtEl(el) {                 // eyes follow an element on screen (or the child, when null)
    if (!el) { rig.lookAt(0, 0.1); return; }
    const a = R.nelao.getBoundingClientRect(), b = el.getBoundingClientRect();
    const cx = a.left + a.width * 0.5, cy = a.top + a.height * 0.25;
    rig.lookAt(Math.max(-1, Math.min(1, (b.left + b.width / 2 - cx) / (root.clientWidth * 0.3))), Math.max(-1, Math.min(1, (b.top + b.height / 2 - cy) / (root.clientHeight * 0.35))));
  }

  // --- discovery spot ---
  function showObject(html, kind) {
    R.object.innerHTML = html;
    R.object.className = "object " + (kind || "");
    R.spot.classList.remove("show"); void R.spot.offsetWidth; R.spot.classList.add("show");
    SFX.play("pop");
  }
  function hideObject() { R.spot.classList.remove("show"); }
  function objectRect() { return R.object.getBoundingClientRect(); }

  // --- bubble with live captions ---
  let hideTimer = null;
  const bubble = {
    show(text) {
      clearTimeout(hideTimer);
      R.bubbleText.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w" data-i="${i}">${w.replace(/[<>&]/g, "")}</span>`).join(" ");
      R.bubble.classList.add("show");
    },
    mark(i) {
      const ws = R.bubbleText.querySelectorAll(".w");
      ws.forEach((w, k) => { w.classList.toggle("now", k === i); w.classList.toggle("done", k < i); });
    },
    finish() { R.bubbleText.querySelectorAll(".w").forEach(w => { w.classList.remove("now"); w.classList.add("done"); }); },
    hide(delay = 1400) { clearTimeout(hideTimer); hideTimer = setTimeout(() => R.bubble.classList.remove("show"), delay); },
    hideNow() { clearTimeout(hideTimer); R.bubble.classList.remove("show"); }
  };

  // --- Lulu the firefly (fixed layer, so she can fly to the answer cards) ---
  const lulu = {
    el: null,
    mount(layer) {
      this.el = document.createElement("div");
      this.el.className = "lulu"; this.el.innerHTML = Characters.lulu();
      layer.appendChild(this.el); this.home(true);
    },
    placeAt(x, y, instant) {
      const e = this.el; if (!e) return;
      if (instant) e.style.transition = "none";
      e.style.transform = `translate(${x}px, ${y}px)`;
      if (instant) { void e.offsetWidth; e.style.transition = ""; }
    },
    home(instant) {
      const r = R.nelao.getBoundingClientRect(); if (!r.width) return;
      this.placeAt(r.right - 6, r.top + r.height * 0.18, instant);
      this.el.classList.remove("pointing");
    },
    flyTo(target) {
      const r = target.getBoundingClientRect();
      this.el.classList.add("pointing");
      this.placeAt(r.left + r.width * 0.5 - 30, r.top - 52);
    }
  };

  return {
    THEMES, ADVENTURE_THEMES, mount, setTheme, setProps, setDeco, walkTo, setMood, talk, mouth, lookAtEl, lookAtXY, showObject, hideObject, objectRect,
    bubble, lulu, emoji, el: () => root, nelaoEl: () => R.nelao, spotEl: () => R.spot, fxEl: () => R.fx, sleep, rig: () => rig
  };
})();
