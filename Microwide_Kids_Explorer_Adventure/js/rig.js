/* Nelao - a jointed 2.5D character with human-based motion.

   Two views share one skeleton:
     "side"  : profile view, used for walking (a real gait cycle)
     "front" : faces the child, used for talking, waving, cheering, thinking, dancing, sleeping
   She turns between views with a quick paper-doll turn, like a real person turning around.

   Walking is driven by a gait cycle (hip, knee and ankle angles for each leg, opposite arm swing,
   torso counter-rotation, head stabilisation). The pelvis height is SOLVED from the feet so a foot
   is always on the ground, and the speed at which the world scrolls is taken from the planted foot,
   so her feet do not slide. Hair, backpack and dress have springs so they follow with a little lag. */
const Rig = (() => {
  const SKIN = "#9c5e36", SKIN_B = "#82502c", SKIN_D = "#7d4526", HAIR = "#2a1a14";
  const TEAL = "#17b8a6", TEAL_D = "#12988a", YEL = "#ffd23f", PINK = "#ff5d73", ORG = "#ff8a3d", ORG_B = "#e07430", PUR = "#7b5cff", PUR_D = "#6446e6";
  const VW = 300, VH = 440, GROUND = 408, HIP_Y = 270, L1 = 62, L2 = 62;
  const D2R = Math.PI / 180;

  /* ============ SIDE VIEW (faces right) ============ */
  const legSide = (id, skin, shoe) => `
    <g data-j="s-leg${id}"><rect x="-11" y="-8" width="22" height="76" rx="11" fill="${skin}"/>
      <g data-j="s-knee${id}"><rect x="-9.5" y="-6" width="19" height="72" rx="9.5" fill="${skin}"/>
        <g data-j="s-ankle${id}">
          <path d="M-13 -7 Q-16 10 -8 14 L30 14 Q43 14 41 3 Q39 -4 29 -6 Q20 -1 8 -7 Z" fill="${shoe}"/>
          <rect x="-12" y="9" width="52" height="5" rx="2.5" fill="#fff" opacity=".75"/>
        </g></g></g>`;
  const armSide = (id, skin, sleeve) => `
    <g data-j="s-arm${id}"><rect x="-9" y="-6" width="18" height="58" rx="9" fill="${skin}"/>
      ${sleeve ? `<rect x="-12.5" y="-10" width="25" height="26" rx="11" fill="${TEAL}"/>` : ""}
      <g data-j="s-elbow${id}" transform="translate(0 52)"><rect x="-8" y="-6" width="16" height="54" rx="8" fill="${skin}"/><circle cx="0" cy="49" r="10.5" fill="${skin}"/></g></g>`;

  function sideMarkup() {
    return `<g data-v="side" style="display:none">
      <ellipse data-j="s-shadow" cx="150" cy="${GROUND + 6}" rx="64" ry="9" fill="rgba(0,0,0,.24)"/>
      <g data-j="s-body">
        <g data-j="s-torsoBack">
          ${armSide("B", SKIN_B, false).replace('data-j="s-armB"', 'data-j="s-armB" ')}
          <g data-j="s-pack"><rect x="100" y="170" width="40" height="82" rx="16" fill="${PUR}"/><rect x="106" y="212" width="30" height="34" rx="10" fill="${PUR_D}"/><circle cx="121" cy="229" r="5" fill="${YEL}"/></g>
        </g>
        ${legSide("B", SKIN_B, ORG_B)}
        ${legSide("A", SKIN, ORG)}
        <g data-j="s-torsoFront">
          <rect x="144" y="144" width="17" height="34" rx="8" fill="${SKIN_D}"/>
          <path d="M136 176 Q152 168 168 176 L170 232 L134 232 Z" fill="${TEAL}"/>
          <path d="M146 170 L168 178 L170 228 L162 228 Z" fill="${ORG}" opacity=".95"/>
          <g data-j="s-skirt">
            <path d="M134 224 L170 224 Q186 262 196 306 L104 306 Q118 262 134 224 Z" fill="${TEAL}"/>
            <path d="M107 288 L117 276 L127 288 L137 276 L147 288 L157 276 L167 288 L177 276 L187 288 L194 296 L196 306 L104 306 Z" fill="${YEL}"/>
            <path d="M105 298 L115 288 L125 298 L135 288 L145 298 L155 288 L165 298 L175 288 L185 298 L195 292" stroke="${PINK}" stroke-width="5" fill="none" stroke-linejoin="round"/>
            <rect x="134" y="222" width="36" height="11" rx="5" fill="${PINK}"/>
          </g>
          ${armSide("A", SKIN, true)}
          <g data-j="s-head">
            <g data-j="s-puffs">
              <circle cx="126" cy="86" r="30" fill="${HAIR}"/><circle cx="146" cy="50" r="32" fill="${HAIR}"/>
              <circle cx="106" cy="104" r="5" fill="${PINK}"/><circle cx="112" cy="120" r="5" fill="${TEAL}"/>
            </g>
            <circle cx="160" cy="100" r="49" fill="${SKIN}"/>
            <circle cx="208" cy="106" r="8" fill="${SKIN}"/>
            <ellipse cx="141" cy="108" rx="9" ry="12" fill="${SKIN_D}"/><circle cx="141" cy="123" r="4.5" fill="${YEL}"/>
            <path d="M118 84 Q130 38 170 40 Q205 44 206 78 Q190 62 160 62 Q134 62 118 84Z" fill="${HAIR}"/>
            <path d="M112 82 Q154 38 206 70" stroke="${YEL}" stroke-width="11" fill="none" stroke-linecap="round"/>
            <path d="M118 78 Q156 46 198 66" stroke="${PINK}" stroke-width="3" stroke-dasharray="2 8" fill="none" stroke-linecap="round"/>
            <g transform="translate(192 60)"><ellipse cx="-3" cy="-5" rx="13" ry="8" fill="${PINK}" transform="rotate(-30)"/><ellipse cx="8" cy="5" rx="13" ry="8" fill="${PINK}" transform="rotate(32)"/><circle cx="2" cy="0" r="5.5" fill="${YEL}"/></g>
            <ellipse cx="184" cy="118" rx="10" ry="6.5" fill="#e0574d" opacity=".4"/>
            <g data-j="s-eye"><ellipse cx="182" cy="96" rx="11.5" ry="14.5" fill="#fff"/><circle cx="186" cy="98" r="8.5" fill="#2b1608"/><circle cx="189" cy="94" r="3.2" fill="#fff"/><circle cx="183" cy="101" r="1.6" fill="#fff"/></g>
            <g data-j="s-lid"><path d="M168 88 Q182 80 196 90" stroke="${HAIR}" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>
            <path data-j="s-brow" d="M170 78 Q184 70 198 78" stroke="${HAIR}" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path data-j="s-smile" d="M180 124 Q194 136 207 124" stroke="#5b1f12" stroke-width="4" fill="none" stroke-linecap="round"/>
            <g data-j="s-mouth" style="display:none"><path d="M180 121 Q194 119 208 121 Q204 142 194 142 Q184 142 180 121Z" fill="#7a1f2b"/><path d="M185 134 Q194 129 203 134 Q199 141 194 141 Q189 141 185 134Z" fill="#ff7b8b"/></g>
          </g>
        </g>
      </g></g>`;
  }

  /* ============ FRONT VIEW ============ */
  const legFront = (id, x, skin, shoe) => `
    <g data-j="f-leg${id}"><g data-j="f-thigh${id}"><rect x="-10.5" y="-6" width="21" height="${L1 + 6}" rx="10.5" fill="${skin}"/></g>
      <g data-j="f-shin${id}"><g data-j="f-shinS${id}"><rect x="-9" y="-6" width="18" height="${L2 + 6}" rx="9" fill="${skin}"/></g>
        <g data-j="f-shoe${id}"><ellipse cx="${x < 150 ? -3 : 3}" cy="8" rx="19" ry="11" fill="${shoe}"/><path d="M${-16} 12 h32" stroke="#fff" stroke-width="4" opacity=".75" stroke-linecap="round"/></g></g></g>`;
  const armFront = id => `
    <g data-j="f-arm${id}"><rect x="-9" y="-6" width="18" height="58" rx="9" fill="${SKIN}"/>
      <rect x="-12.5" y="-10" width="25" height="26" rx="11" fill="${TEAL}"/>
      <g data-j="f-elbow${id}" transform="translate(0 52)"><rect x="-8" y="-6" width="16" height="54" rx="8" fill="${SKIN}"/><circle cx="0" cy="49" r="10.5" fill="${SKIN}"/></g></g>`;

  function frontMarkup() {
    return `<g data-v="front">
      <ellipse data-j="f-shadow" cx="150" cy="${GROUND + 6}" rx="70" ry="9" fill="rgba(0,0,0,.24)"/>
      <g data-j="f-body">
        <rect x="106" y="172" width="88" height="86" rx="20" fill="${PUR}"/><rect x="116" y="222" width="68" height="34" rx="12" fill="${PUR_D}"/>
        ${legFront("B", 168, SKIN, ORG)}
        ${legFront("A", 132, SKIN, ORG)}
        <g data-j="f-torso">
          <rect x="142" y="144" width="16" height="34" rx="8" fill="${SKIN_D}"/>
          <path d="M116 176 Q150 164 184 176 L178 232 L122 232 Z" fill="${TEAL}"/>
          <rect x="122" y="196" width="56" height="10" rx="5" fill="${PINK}"/>
          <path d="M150 207 l5 10 11 1 -8 7 3 11 -11 -6 -11 6 3 -11 -8 -7 11 -1z" fill="${YEL}" transform="translate(0 -6) scale(.9) translate(15 0)"/>
          <g data-j="f-skirt">
            <path d="M120 226 L180 226 L206 306 Q150 322 94 306 Z" fill="${TEAL}"/>
            <path d="M99 284 L111 270 L123 284 L135 270 L147 284 L159 270 L171 284 L183 270 L195 284 L204 296 L206 306 Q150 322 94 306 L96 296 Z" fill="${YEL}"/>
            <path d="M97 296 L109 285 L121 296 L133 285 L145 296 L157 285 L169 296 L181 285 L193 296 L203 288" stroke="${PINK}" stroke-width="5" fill="none" stroke-linejoin="round"/>
          </g>
          <rect x="112" y="170" width="11" height="52" rx="5" fill="${ORG}"/><rect x="177" y="170" width="11" height="52" rx="5" fill="${ORG}"/>
          <g data-j="f-armA">${armFront("A").replace('data-j="f-armA"', "")}</g>
          <g data-j="f-armB">${armFront("B").replace('data-j="f-armB"', "")}</g>
          <g data-j="f-head">
            <g transform="translate(50 2)">
              <g data-j="f-puffL"><circle cx="56" cy="50" r="25" fill="${HAIR}"/><circle cx="34" cy="60" r="4.5" fill="${PINK}"/><circle cx="40" cy="72" r="4.5" fill="${TEAL}"/></g>
              <g data-j="f-puffR"><circle cx="144" cy="50" r="25" fill="${HAIR}"/><circle cx="166" cy="60" r="4.5" fill="${TEAL}"/><circle cx="160" cy="72" r="4.5" fill="${YEL}"/></g>
              <ellipse cx="100" cy="66" rx="52" ry="40" fill="${HAIR}"/>
              <circle cx="54" cy="100" r="9" fill="${SKIN}"/><circle cx="146" cy="100" r="9" fill="${SKIN}"/>
              <circle cx="53" cy="114" r="5" fill="${YEL}"/><circle cx="147" cy="114" r="5" fill="${YEL}"/>
              <ellipse cx="100" cy="98" rx="47" ry="48" fill="${SKIN}"/>
              <ellipse cx="78" cy="112" rx="10" ry="6.5" fill="#e0574d" opacity=".42"/><ellipse cx="122" cy="112" rx="10" ry="6.5" fill="#e0574d" opacity=".42"/>
              <path d="M52 86 Q100 20 148 86 Q124 60 100 66 Q76 60 52 86Z" fill="${HAIR}"/>
              <path d="M54 74 Q100 40 146 74" stroke="${YEL}" stroke-width="11" fill="none" stroke-linecap="round"/>
              <path d="M62 69 Q100 46 138 69" stroke="${PINK}" stroke-width="3" stroke-dasharray="2 8" fill="none" stroke-linecap="round"/>
              <g transform="translate(138 62)"><ellipse cx="-2" cy="-4" rx="13" ry="8" fill="${PINK}" transform="rotate(-25)"/><ellipse cx="9" cy="6" rx="13" ry="8" fill="${PINK}" transform="rotate(35)"/><circle cx="3" cy="0" r="5.5" fill="${YEL}"/></g>
              <g data-j="f-eyes"><ellipse cx="80" cy="96" rx="12" ry="14.5" fill="#fff"/><ellipse cx="120" cy="96" rx="12" ry="14.5" fill="#fff"/>
                <g data-j="f-pupils"><circle cx="81" cy="98" r="8.5" fill="#2b1608"/><circle cx="119" cy="98" r="8.5" fill="#2b1608"/><circle cx="84.5" cy="94" r="3.2" fill="#fff"/><circle cx="122.5" cy="94" r="3.2" fill="#fff"/><circle cx="78" cy="101" r="1.6" fill="#fff"/><circle cx="116" cy="101" r="1.6" fill="#fff"/></g></g>
              <g data-j="f-lids"><path d="M67 90 Q80 82 93 90" stroke="${HAIR}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M107 90 Q120 82 133 90" stroke="${HAIR}" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>
              <path data-j="f-browL" d="M68 78 Q80 70 92 76" stroke="${HAIR}" stroke-width="4" fill="none" stroke-linecap="round"/>
              <path data-j="f-browR" d="M108 76 Q120 70 132 78" stroke="${HAIR}" stroke-width="4" fill="none" stroke-linecap="round"/>
              <ellipse cx="100" cy="110" rx="4.5" ry="3.2" fill="${SKIN_D}"/>
              <path data-j="f-smile" d="M84 120 Q100 136 116 120" stroke="#5b1f12" stroke-width="4" fill="none" stroke-linecap="round"/>
              <g data-j="f-mouth" style="display:none"><path d="M84 119 Q100 118 116 119 Q112 140 100 140 Q88 140 84 119Z" fill="#7a1f2b"/><path d="M92 133 Q100 128 108 133 Q104 140 100 140 Q96 140 92 133Z" fill="#ff7b8b"/><path d="M86 120 Q100 124 114 120 L113 123 Q100 127 87 123Z" fill="#fff"/></g>
            </g>
          </g>
        </g>
      </g></g>`;
  }
  const zzzMarkup = `<g data-j="zzz" opacity="0"><text x="206" y="48" font-size="30" font-weight="800" fill="#6b5bd6">Z</text><text x="224" y="26" font-size="22" font-weight="800" fill="#6b5bd6">z</text><text x="238" y="8" font-size="16" font-weight="800" fill="#6b5bd6">z</text></g>`;

  /* ============ math helpers ============ */
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  function keyed(keys, u) {            // piecewise smooth interpolation over [0,2) with wrap
    u = ((u % 2) + 2) % 2;
    for (let i = 0; i < keys.length - 1; i++) { const [u0, v0] = keys[i], [u1, v1] = keys[i + 1]; if (u >= u0 && u <= u1) return lerp(v0, v1, smooth(u0, u1, u)); }
    return keys[keys.length - 1][1];
  }
  const FOOT_KEYS = [[0, 30], [0.25, -6], [0.7, -10], [1.0, -14], [1.25, 0], [1.65, 0], [2.0, 30]];

  /* leg angles for gait phase (radians). amp in degrees. Returns hip/knee/foot in degrees. */
  function gaitLeg(phi, amp) {
    const h = 3 + amp * Math.sin(phi);
    const u = ((phi + Math.PI / 2) / Math.PI);         // u in [0,2): 0..1 swing, 1..2 stance
    const uu = ((u % 2) + 2) % 2;
    let k;
    if (uu < 1) k = 6 + (12 + amp * 1.6) * Math.pow(Math.sin(Math.PI * uu), 1.5);       // swing: knee folds to clear the ground
    else k = 6 + 10 * Math.exp(-Math.pow((uu - 1.2) / 0.16, 2)) + 22 * smooth(1.72, 2.0, uu);   // loading response, then pre-swing
    const ampN = amp / 24;
    return { h, k: k * (0.35 + 0.65 * ampN), f: keyed(FOOT_KEYS, uu) * (0.3 + 0.7 * ampN) };
  }

  /* ============ poses (return only what differs from the defaults) ============ */
  const DEFAULTS = { dx: 0, air: 0, lean: 0, hipA: 0, hipB: 0, kneeA: 5, kneeB: 5, footA: 0, footB: 0, abA: 0, abB: 0, shA: 6, shB: 6, elA: 10, elB: 10, headRot: 0, headY: 0, brow: 0, smile: 0.4, closed: 0, breath: 0, zzz: 0, pelvisRot: 0 };
  const POSES = {
    idle: S => {
      const s = Math.sin(S.t * 0.55), b = Math.sin(S.t * 1.7), g = S.talk;
      return { view: "front", dx: 5 * s, lean: -1.6 * s, abA: 3 + 2 * s, abB: -3 + 2 * s, kneeA: 5 + 4 * Math.max(0, s), kneeB: 5 + 4 * Math.max(0, -s), hipA: 2 * Math.max(0, s), hipB: 2 * Math.max(0, -s),
        shA: 7 + b * 1.4 + g * (16 + 14 * Math.sin(S.t * 2.1)), shB: 7 - b * 1.4 + g * 4 * Math.sin(S.t * 1.7),
        elA: 12 + g * (34 + 22 * Math.sin(S.t * 2.1 + 1)), elB: 12 + g * 10, headRot: 2.2 * Math.sin(S.t * 0.7) + g * (3 * Math.sin(S.t * 4.6)), headY: g * 1.5 * Math.sin(S.t * 4.6), brow: g * Math.max(0, Math.sin(S.t * 3.1)), smile: 0.45 + g * 0.2, breath: b };
    },
    walk: S => ({ view: "side", walk: true }),
    wave: S => {
      const s = Math.sin(S.t * 0.7), w = Math.sin(S.t * 7.5);
      return { view: "front", dx: 4 * s, lean: -2 + 1.5 * s, abA: 3, abB: -3, kneeA: 6, kneeB: 6, shA: 8, shB: 146 + 6 * Math.sin(S.t * 3.7), elA: 12, elB: 38 + 30 * w, headRot: 6 + 2 * Math.sin(S.t * 1.7), smile: 1, brow: 0.7, breath: Math.sin(S.t * 1.7) };
    },
    cheer: S => {
      const p = S.t * 2 * Math.PI * 1.7, s = Math.sin(p), c = Math.max(0, -s), a = Math.max(0, s);
      return { view: "front", air: 46 * Math.pow(a, 1.4), kneeA: 8 + 52 * c, kneeB: 8 + 52 * c, hipA: 4 + 34 * c, hipB: 4 + 34 * c, abA: 4 + 8 * a, abB: -4 - 8 * a,
        shA: 118 + 36 * s, shB: 118 + 36 * s, elA: 18 + 22 * c, elB: 18 + 22 * c, lean: 2 * Math.sin(p / 2), headRot: 4 * Math.sin(p / 2), smile: 1, brow: 1, breath: 0.5 };
    },
    think: S => {
      const s = Math.sin(S.t * 0.5);
      return { view: "front", dx: 3 * s, lean: -2, abA: 3, abB: -3, kneeA: 6, kneeB: 6, shA: 8, shB: -22, elA: 14, elB: 150, headRot: 9 + 2 * s, headY: 0, brow: 0.9, smile: 0.1, breath: Math.sin(S.t * 1.5), lookX: 0.8, lookY: -0.7 };
    },
    sleep: S => ({ view: "front", dx: 0, lean: 1, headRot: 12 + 1.2 * Math.sin(S.t * 0.9), headY: 6, kneeA: 10, kneeB: 10, hipA: 6, hipB: 6, shA: 4, shB: 4, elA: 6, elB: 6, closed: 1, smile: 0.2, breath: 2.2 * Math.sin(S.t * 1.1), zzz: 1 }),
    dance: S => {
      const p = S.t * 2 * Math.PI * 1.9, s = Math.sin(p), sw = Math.sin(p / 2);
      const kA = 34 * Math.max(0, s), kB = 34 * Math.max(0, -s);
      return { view: "front", dx: 14 * sw, lean: 7 * sw, air: 6 * Math.abs(s), kneeA: 8 + kA, kneeB: 8 + kB, hipA: 0.9 * kA, hipB: 0.9 * kB, abA: 5 + 8 * Math.max(0, s), abB: -5 - 8 * Math.max(0, -s),
        shA: 95 + 50 * s, shB: 95 - 50 * s, elA: 38 + 16 * s, elB: 38 - 16 * s, headRot: 8 * sw, headY: 2 * Math.abs(s), smile: 1, brow: 0.8, breath: 0.6 };
    }
  };

  /* ============ the instance ============ */
  function create(host) {
    host.innerHTML = `<svg class="nelao-svg" viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Nelao the explorer"><g data-j="char">${sideMarkup()}${frontMarkup()}</g>${zzzMarkup}</svg>`;
    const svg = host.firstElementChild, J = {};
    svg.querySelectorAll("[data-j]").forEach(e => J[e.dataset.j] = e);
    const V = { side: svg.querySelector('[data-v="side"]'), front: svg.querySelector('[data-v="front"]') };
    const tr = (el, str) => el && el.setAttribute("transform", str);

    const S = { t: 0, view: "front", pose: "idle", talk: 0, talkWant: 0, mouth: 0, mouthWant: 0, look: { x: 0, y: 0 }, lookWant: { x: 0, y: 0 }, speed: 0, speedTarget: 0, phase: 0, nextBlink: 2, blink: -1, turn: null, cur: { ...DEFAULTS }, groundPx: 0, px: 1, prevDy: 0, prevX: null, vSmooth: 0, onStep: null, stepA: false, stepB: false };
    const spr = { puff: { x: 0, v: 0 }, pack: { x: 0, v: 0 }, hem: { x: 0, v: 0 } };
    const spring = (sp, target, k, c, dt) => { const n = Math.ceil(dt / 0.008); const h = dt / n; for (let i = 0; i < n; i++) { const a = k * (target - sp.x) - c * sp.v; sp.v += a * h; sp.x += sp.v * h; } return sp.x; };
    let last = performance.now(), raf = 0, frames = 0;

    function turnTo(v) {
      if (S.view === v && !S.turn) return;
      if (S.turn && S.turn.to === v) return;
      S.turn = { to: v, t: 0, swapped: false };
    }
    function pickView(v) { V.side.style.display = v === "side" ? "" : "none"; V.front.style.display = v === "front" ? "" : "none"; S.view = v; }
    pickView("front");

    function legFK(h, k, f) {                         // side view: ankle + sole contact points relative to the hip
      const kx = L1 * Math.sin(h * D2R), ky = L1 * Math.cos(h * D2R);
      const ax = kx + L2 * Math.sin((h - k) * D2R), ay = ky + L2 * Math.cos((h - k) * D2R);
      const fr = f * D2R, c = Math.cos(fr), s = Math.sin(fr);
      const pts = [-12, 13, 38].map(px => ({ x: ax + px * c - 14 * s, y: ay + px * s + 14 * c }));
      return { ax, ay, pts };
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = clamp((now - last) / 1000, 0.001, 0.05); last = now; S.t += dt; frames++;
      if (frames % 30 === 1) { const r = svg.getBoundingClientRect(); if (r.height) S.px = r.height / VH; }

      // eased state
      S.talk += (S.talkWant - S.talk) * (1 - Math.exp(-dt * 4));
      S.mouth += (S.mouthWant - S.mouth) * (1 - Math.exp(-dt * 28));
      S.look.x += (S.lookWant.x - S.look.x) * (1 - Math.exp(-dt * 7)); S.look.y += (S.lookWant.y - S.look.y) * (1 - Math.exp(-dt * 7));
      S.nextBlink -= dt; if (S.nextBlink <= 0 && S.blink < 0) { S.blink = 0; S.nextBlink = 1.8 + Math.random() * 3.6; }
      let closeBlink = 0; if (S.blink >= 0) { S.blink += dt / 0.16; closeBlink = Math.sin(clamp(S.blink, 0, 1) * Math.PI); if (S.blink >= 1) S.blink = -1; }

      // pose target
      const P = POSES[S.pose](S);
      const want = P.view || "front";
      if (S.turn == null && want !== S.view) turnTo(want);
      const walking = !!P.walk && S.view === "side" && !S.turn;
      const tgt = { ...DEFAULTS, ...P };

      // gait
      let ground = 0;
      if (P.walk) {
        S.speed += (S.speedTarget - S.speed) * (1 - Math.exp(-dt * 2.6));
        if (!walking) S.speed *= 0.9;
      } else S.speed += (0 - S.speed) * (1 - Math.exp(-dt * 6));
      const sp = clamp(S.speed, 0, 1);
      if (P.walk || sp > 0.02) {
        const amp = 5 + 21 * sp, f = 0.5 + 0.86 * sp;                // cycles per second
        S.phase += 2 * Math.PI * f * dt;
        const A = gaitLeg(S.phase, amp), B = gaitLeg(S.phase + Math.PI, amp);
        tgt.hipA = A.h; tgt.kneeA = A.k; tgt.footA = A.f; tgt.hipB = B.h; tgt.kneeB = B.k; tgt.footB = B.f;
        const sw = 0.95 * amp;                                       // arms swing opposite to the legs
        tgt.shA = 6 - sw * Math.sin(S.phase) * 1.15; tgt.shB = 6 + sw * Math.sin(S.phase) * 1.15;
        tgt.elA = 14 + 20 * sp + 16 * Math.max(0, -Math.sin(S.phase)) * sp; tgt.elB = 14 + 20 * sp + 16 * Math.max(0, Math.sin(S.phase)) * sp;
        tgt.lean = 2 + 6 * sp + 1.6 * Math.cos(2 * S.phase) * sp;
        tgt.headRot = -1.5 * sp - tgt.lean * 0.35 + 1.2 * Math.sin(S.phase) * sp;
        tgt.smile = 0.9; tgt.brow = 0.2 + 0.2 * sp;
        // footsteps: heel strike when the leading leg reaches the front of the stride
        const stepA = Math.cos(S.phase) < 0 && Math.sin(S.phase) > 0.3 ? true : false;
        const stepB = Math.cos(S.phase + Math.PI) < 0 && Math.sin(S.phase + Math.PI) > 0.3 ? true : false;
        if (sp > 0.25 && S.onStep) { if (stepA && !S.stepA) S.onStep("A"); if (stepB && !S.stepB) S.onStep("B"); }
        S.stepA = stepA; S.stepB = stepB;
      }

      // ease current toward target (gait angles follow tightly, gestures follow softly)
      const rate = (P.walk || sp > 0.05) ? 30 : 9, e = 1 - Math.exp(-dt * rate), eg = 1 - Math.exp(-dt * (P.walk ? 30 : 7));
      const C = S.cur;
      for (const k in tgt) { if (typeof tgt[k] !== "number") continue; C[k] += (tgt[k] - C[k]) * ((k === "closed" || k === "smile" || k === "brow") ? 1 - Math.exp(-dt * 10) : (/^(hip|knee|foot)/.test(k) ? eg : e)); }
      const lookX = (P.lookX != null ? P.lookX : S.look.x), lookY = (P.lookY != null ? P.lookY : S.look.y);

      // turning (paper-doll turn with a small hop)
      let sx = 1, hop = 0;
      if (S.turn) {
        const T = S.turn; T.t += dt / 0.28;
        if (T.t < 0.5) sx = 1 - 0.88 * smooth(0, 0.5, T.t); else { if (!T.swapped) { pickView(T.to); T.swapped = true; } sx = 0.12 + 0.88 * smooth(0.5, 1, T.t); }
        hop = 8 * Math.sin(clamp(T.t, 0, 1) * Math.PI);
        if (T.t >= 1) S.turn = null;
      }
      tr(J.char, `translate(150 0) scale(${sx.toFixed(3)} 1) translate(-150 0)`);

      // ---------- apply ----------
      const dxAdd = 0;
      if (S.view === "side") {
        const lg = {}; ["A", "B"].forEach(id => { lg[id] = legFK(C["hip" + id], C["knee" + id], C["foot" + id]); });
        // pelvis height from the lowest sole point, so a foot is always on the ground
        let maxY = -1e9; ["A", "B"].forEach(id => lg[id].pts.forEach(p => { if (p.y > maxY) maxY = p.y; }));
        const dy = GROUND - HIP_Y - maxY + C.breath * 0.4;
        // ground speed from the planted foot (soft-min over sole points)
        let wsum = 0, xs = 0;
        ["A", "B"].forEach(id => lg[id].pts.forEach(p => { const w = Math.exp(0.55 * (p.y - maxY)); wsum += w; xs += w * p.x; }));
        const cx = xs / wsum;
        if (S.prevX != null && walking) { const v = (S.prevX - cx) / dt; S.vSmooth += (clamp(v, 0, 900) - S.vSmooth) * (1 - Math.exp(-dt * 30)); } else S.vSmooth *= 0.8;
        S.prevX = cx;
        S.groundPx = walking ? S.vSmooth * S.px * (S.scaleX || 1) : 0;

        const bodyY = dy - C.air;
        tr(J["s-body"], `translate(0 ${bodyY.toFixed(2)})`);
        const lean = C.lean + C.breath * 0.25;
        const torso = `translate(150 ${HIP_Y}) rotate(${lean.toFixed(2)}) translate(-150 -${HIP_Y})`;
        tr(J["s-torsoBack"], torso); tr(J["s-torsoFront"], torso);
        ["A", "B"].forEach(id => {
          tr(J["s-leg" + id], `translate(150 ${HIP_Y}) rotate(${(-C["hip" + id]).toFixed(2)})`);
          tr(J["s-knee" + id], `translate(0 ${L1}) rotate(${C["knee" + id].toFixed(2)})`);
          tr(J["s-ankle" + id], `translate(0 ${L2}) rotate(${(C["foot" + id] + C["hip" + id] - C["knee" + id]).toFixed(2)})`);
          tr(J["s-arm" + id], `translate(${id === "A" ? 152 : 148} 178) rotate(${(-C["sh" + id]).toFixed(2)})`);
          tr(J["s-elbow" + id], `translate(0 52) rotate(${(-C["el" + id]).toFixed(2)})`);
        });
        tr(J["s-head"], `translate(0 ${(C.headY - dy * 0.35).toFixed(2)}) translate(152 150) rotate(${(C.headRot).toFixed(2)}) translate(-152 -150)`);
        // springs: hair, backpack, dress follow with a little lag
        const vy = (bodyY - S.prevDy) / dt; S.prevDy = bodyY;
        const puff = spring(spr.puff, clamp(-vy * 0.05, -9, 9) - C.lean * 0.3, 160, 11, dt);
        const pack = spring(spr.pack, clamp(vy * 0.03, -6, 6) + C.lean * 0.4, 120, 9, dt);
        const hem = spring(spr.hem, clamp(-(C.hipA - C.hipB) * 0.12, -6, 6), 140, 9, dt);
        tr(J["s-puffs"], `rotate(${puff.toFixed(2)} 140 76)`); tr(J["s-pack"], `rotate(${pack.toFixed(2)} 121 176)`); tr(J["s-skirt"], `rotate(${hem.toFixed(2)} 152 226)`);
        const cl = Math.max(C.closed, closeBlink);
        tr(J["s-eye"], `translate(182 96) scale(1 ${(1 - 0.92 * cl).toFixed(3)}) translate(-182 -96)`);
        J["s-lid"].style.opacity = cl > 0.5 ? 1 : 0.0; tr(J["s-lid"], `translate(0 ${(cl * 12).toFixed(1)})`);
        tr(J["s-brow"], `translate(0 ${(-C.brow * 5).toFixed(2)})`);
        const m = S.mouth;
        J["s-smile"].style.display = m > 0.08 ? "none" : ""; tr(J["s-smile"], `translate(194 124) scale(1 ${(0.5 + C.smile).toFixed(2)}) translate(-194 -124)`);
        J["s-mouth"].style.display = m > 0.08 ? "" : "none"; tr(J["s-mouth"], `translate(194 121) scale(${(0.8 + 0.25 * m).toFixed(2)} ${(0.2 + 0.85 * m).toFixed(2)}) translate(-194 -121)`);
        tr(J["s-shadow"], "translate(0 0)"); J["s-shadow"].setAttribute("rx", (64 - C.air * 0.4).toFixed(1)); J["s-shadow"].setAttribute("opacity", (1 - C.air / 120).toFixed(2));
      } else {
        // front view: knee bends shorten the legs (foreshortening); contact solved from the feet
        const hipX = { A: 132, B: 168 };
        const fy = {};
        ["A", "B"].forEach(id => {
          const h = C["hip" + id] * D2R, k = C["knee" + id] * D2R;
          const th = Math.cos(h), sh = Math.cos(h - k);
          fy[id] = { th: Math.max(0.2, th), sh: Math.max(0.2, sh), foot: L1 * Math.max(0.2, th) + L2 * Math.max(0.2, sh) + 14 };
        });
        const maxFoot = Math.max(fy.A.foot, fy.B.foot);
        const dy = GROUND - HIP_Y - maxFoot + C.breath * 0.5;
        S.groundPx = 0; S.prevX = null; S.vSmooth = 0;
        const bodyY = dy - C.air;
        tr(J["f-body"], `translate(${(C.dx).toFixed(2)} ${bodyY.toFixed(2)})`);
        ["A", "B"].forEach(id => {
          const f = fy[id];
          tr(J["f-leg" + id], `translate(${hipX[id]} ${HIP_Y}) rotate(${(C["ab" + id]).toFixed(2)})`);
          tr(J["f-thigh" + id], `scale(1 ${f.th.toFixed(3)})`);
          tr(J["f-shin" + id], `translate(0 ${(L1 * f.th).toFixed(2)})`);
          tr(J["f-shinS" + id], `scale(1 ${f.sh.toFixed(3)})`);
          tr(J["f-shoe" + id], `translate(0 ${(L2 * f.sh).toFixed(2)})`);
        });
        const torso = `translate(150 ${HIP_Y}) rotate(${(C.lean + C.breath * 0.2).toFixed(2)}) translate(-150 -${HIP_Y})`;
        tr(J["f-torso"], torso);
        tr(J["f-armA"], `translate(114 180) rotate(${C.shA.toFixed(2)})`);
        tr(J["f-armB"], `translate(186 180) rotate(${(-C.shB).toFixed(2)})`);
        tr(J["f-elbowA"], `translate(0 52) rotate(${(-C.elA).toFixed(2)})`);
        tr(J["f-elbowB"], `translate(0 52) rotate(${(C.elB).toFixed(2)})`);
        tr(J["f-head"], `translate(0 ${C.headY.toFixed(2)}) translate(150 150) rotate(${C.headRot.toFixed(2)}) translate(-150 -150)`);
        const vx = (C.dx - (S.prevDx || 0)) / dt; S.prevDx = C.dx;
        const vy = (bodyY - S.prevDy) / dt; S.prevDy = bodyY;
        const pl = spring(spr.puff, clamp(-vx * 0.03 - vy * 0.03, -9, 9), 150, 10, dt);
        const hem = spring(spr.hem, clamp(-vx * 0.02, -5, 5), 140, 9, dt);
        tr(J["f-puffL"], `rotate(${pl.toFixed(2)} 70 70)`); tr(J["f-puffR"], `rotate(${(-pl).toFixed(2)} 130 70)`);
        tr(J["f-skirt"], `rotate(${hem.toFixed(2)} 150 226)`);
        const cl = Math.max(C.closed, closeBlink);
        const px = clamp(lookX, -1, 1) * 4.5, py = clamp(lookY, -1, 1) * 3.5;
        tr(J["f-pupils"], `translate(${px.toFixed(2)} ${py.toFixed(2)})`);
        tr(J["f-eyes"], `translate(100 96) scale(1 ${(1 - 0.92 * cl).toFixed(3)}) translate(-100 -96)`);
        J["f-lids"].style.opacity = cl > 0.5 ? 1 : 0; tr(J["f-lids"], `translate(0 ${(cl * 10).toFixed(1)})`);
        tr(J["f-browL"], `translate(0 ${(-C.brow * 5).toFixed(2)})`); tr(J["f-browR"], `translate(0 ${(-C.brow * 5).toFixed(2)})`);
        const m = S.mouth;
        J["f-smile"].style.display = m > 0.08 ? "none" : ""; tr(J["f-smile"], `translate(100 120) scale(${(1 + C.smile * 0.1).toFixed(2)} ${(0.5 + C.smile * 1.1).toFixed(2)}) translate(-100 -120)`);
        J["f-mouth"].style.display = m > 0.08 ? "" : "none"; tr(J["f-mouth"], `translate(100 119) scale(${(0.85 + 0.2 * m).toFixed(2)} ${(0.2 + 0.9 * m).toFixed(2)}) translate(-100 -119)`);
        J["f-shadow"].setAttribute("rx", (70 - C.air * 0.4).toFixed(1)); J["f-shadow"].setAttribute("opacity", (1 - C.air / 120).toFixed(2));
      }
      J.zzz.setAttribute("opacity", (C.zzz * (0.5 + 0.5 * Math.sin(S.t * 2.2))).toFixed(2));
      J.zzz.setAttribute("transform", `translate(0 ${(-6 * Math.sin(S.t * 1.4)).toFixed(1)})`);
      svg.style.transform = hop ? `translateY(${-hop}px)` : "";
    }
    raf = requestAnimationFrame(frame);

    return {
      el: svg,
      setPose(name) { if (!POSES[name]) name = "idle"; if (name !== S.pose) { S.pose = name; if (name === "walk") S.speedTarget = Math.max(S.speedTarget, 0.5); if (name !== "walk") S.speedTarget = 0; } },
      setSpeed(v) { S.speedTarget = clamp(v, 0, 1); },
      speed: () => S.speed,
      pose: () => S.pose, view: () => S.view, turning: () => !!S.turn,
      groundSpeedPx: () => S.groundPx,
      setTalk(on) { S.talkWant = on ? 1 : 0; },
      setMouth(v) { S.mouthWant = clamp(v, 0, 1); },
      lookAt(x, y) { S.lookWant.x = x; S.lookWant.y = y; },
      onStep(fn) { S.onStep = fn; },
      get time() { return S.t; },
      destroy() { cancelAnimationFrame(raf); }
    };
  }
  return { create, POSES, gaitLeg };
})();
