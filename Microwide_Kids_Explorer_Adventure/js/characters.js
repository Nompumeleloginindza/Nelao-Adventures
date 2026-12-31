/* Original characters drawn as inline SVG (no image files needed):
   - Nelao: a brave little Namibian explorer girl
   - Lulu: her glowing firefly friend who gives hints
   Animation is done in css/style.css via classes on the root element. */
const Characters = (() => {
  const SKIN = "#9c5e36", SKIN_D = "#7d4526", HAIR = "#2a1a14";

  const nelao = () => `
<svg class="nelao-svg" viewBox="0 0 200 330" xmlns="http://www.w3.org/2000/svg" aria-label="Nelao the explorer" role="img">
  <ellipse class="shadow" cx="100" cy="321" rx="52" ry="8" fill="rgba(0,0,0,.22)"/>
  <g class="body-bob">
    <!-- backpack -->
    <rect x="56" y="150" width="88" height="96" rx="20" fill="#7b5cff"/>
    <rect x="66" y="196" width="68" height="40" rx="12" fill="#6446e6"/>
    <circle cx="100" cy="216" r="6" fill="#ffd23f"/>
    <!-- legs -->
    <g class="leg l" style="transform-origin:84px 250px">
      <rect x="75" y="246" width="17" height="62" rx="8.5" fill="${SKIN}"/>
      <path d="M68 306 q9 -12 28 -2 q4 10 -2 14 h-24 q-6 -4 -2 -12z" fill="#ff8a3d"/>
      <rect x="70" y="313" width="26" height="5" rx="2.5" fill="#fff" opacity=".7"/>
    </g>
    <g class="leg r" style="transform-origin:116px 250px">
      <rect x="108" y="246" width="17" height="62" rx="8.5" fill="${SKIN}"/>
      <path d="M104 306 q9 -12 28 -2 q4 10 -2 14 h-24 q-6 -4 -2 -12z" fill="#ff8a3d"/>
      <rect x="106" y="313" width="26" height="5" rx="2.5" fill="#fff" opacity=".7"/>
    </g>
    <!-- dress -->
    <path d="M70 150 Q100 138 130 150 L150 262 Q100 280 50 262 Z" fill="#17b8a6"/>
    <path d="M62 236 L72 222 L82 236 L92 222 L102 236 L112 222 L122 236 L132 222 L140 236 L146 262 Q100 280 54 262 Z" fill="#ffd23f"/>
    <path d="M60 250 L70 238 L80 250 L90 238 L100 250 L110 238 L120 250 L130 238 L140 250" stroke="#ff5d73" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <rect x="72" y="182" width="56" height="11" rx="5" fill="#ff5d73"/>
    <path d="M100 160 l4 9 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" fill="#ffd23f" transform="translate(0 -4) scale(.9) translate(11 4)"/>
    <!-- backpack straps -->
    <rect x="78" y="146" width="9" height="46" rx="4" fill="#ff8a3d"/>
    <rect x="113" y="146" width="9" height="46" rx="4" fill="#ff8a3d"/>
    <!-- neck -->
    <rect x="91" y="126" width="18" height="26" rx="8" fill="${SKIN_D}"/>
    <!-- arms -->
    <g class="arm l" style="transform-origin:68px 156px">
      <rect x="53" y="150" width="17" height="62" rx="8.5" fill="${SKIN}"/>
      <circle cx="61.5" cy="214" r="10" fill="${SKIN}"/>
      <path d="M50 150 q18 -12 24 6 l-3 20 h-22z" fill="#17b8a6"/>
    </g>
    <g class="arm r" style="transform-origin:132px 156px">
      <rect x="130" y="150" width="17" height="62" rx="8.5" fill="${SKIN}"/>
      <circle cx="138.5" cy="214" r="10" fill="${SKIN}"/>
      <path d="M150 150 q-18 -12 -24 6 l3 20 h22z" fill="#17b8a6"/>
    </g>
    <!-- head -->
    <g class="head" style="transform-origin:100px 132px">
      <circle cx="56" cy="50" r="25" fill="${HAIR}"/>
      <circle cx="144" cy="50" r="25" fill="${HAIR}"/>
      <ellipse cx="100" cy="66" rx="52" ry="40" fill="${HAIR}"/>
      <!-- ears + earrings -->
      <circle cx="54" cy="100" r="9" fill="${SKIN}"/><circle cx="146" cy="100" r="9" fill="${SKIN}"/>
      <circle cx="53" cy="114" r="5" fill="#ffd23f"/><circle cx="147" cy="114" r="5" fill="#ffd23f"/>
      <!-- face -->
      <ellipse cx="100" cy="98" rx="47" ry="48" fill="${SKIN}"/>
      <ellipse cx="78" cy="112" rx="10" ry="6.5" fill="#e0574d" opacity=".42"/>
      <ellipse cx="122" cy="112" rx="10" ry="6.5" fill="#e0574d" opacity=".42"/>
      <!-- fringe + headband -->
      <path d="M52 86 Q100 20 148 86 Q124 60 100 66 Q76 60 52 86Z" fill="${HAIR}"/>
      <path d="M54 74 Q100 40 146 74" stroke="#ffd23f" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M62 69 Q100 46 138 69" stroke="#ff5d73" stroke-width="3" stroke-dasharray="2 8" fill="none" stroke-linecap="round"/>
      <g transform="translate(138 62)"><ellipse cx="-2" cy="-4" rx="13" ry="8" fill="#ff5d73" transform="rotate(-25)"/><ellipse cx="9" cy="6" rx="13" ry="8" fill="#ff5d73" transform="rotate(35)"/><circle cx="3" cy="0" r="5.5" fill="#ffd23f"/></g>
      <!-- hair beads -->
      <circle cx="34" cy="60" r="4.5" fill="#ff5d73"/><circle cx="40" cy="72" r="4.5" fill="#17b8a6"/><circle cx="166" cy="60" r="4.5" fill="#17b8a6"/><circle cx="160" cy="72" r="4.5" fill="#ffd23f"/>
      <!-- eyes -->
      <g class="eyes" style="transform-origin:100px 96px">
        <ellipse cx="80" cy="96" rx="12" ry="14.5" fill="#fff"/>
        <ellipse cx="120" cy="96" rx="12" ry="14.5" fill="#fff"/>
        <g class="pupils">
          <circle cx="81" cy="98" r="8.5" fill="#2b1608"/><circle cx="119" cy="98" r="8.5" fill="#2b1608"/>
          <circle cx="84.5" cy="94" r="3.2" fill="#fff"/><circle cx="122.5" cy="94" r="3.2" fill="#fff"/>
          <circle cx="78" cy="101" r="1.6" fill="#fff"/><circle cx="116" cy="101" r="1.6" fill="#fff"/>
        </g>
      </g>
      <path class="brow l" d="M68 78 Q80 70 92 76" stroke="${HAIR}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path class="brow r" d="M108 76 Q120 70 132 78" stroke="${HAIR}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="100" cy="110" rx="4.5" ry="3.2" fill="${SKIN_D}"/>
      <!-- mouth -->
      <path class="m-closed" d="M84 120 Q100 136 116 120" stroke="#5b1f12" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g class="m-open" style="transform-origin:100px 121px">
        <path d="M84 119 Q100 118 116 119 Q112 140 100 140 Q88 140 84 119Z" fill="#7a1f2b"/>
        <path d="M92 133 Q100 128 108 133 Q104 140 100 140 Q96 140 92 133Z" fill="#ff7b8b"/>
        <path d="M86 120 Q100 124 114 120 L113 123 Q100 127 87 123Z" fill="#fff"/>
      </g>
    </g>
  </g>
  <g class="zzz"><text x="150" y="40" font-size="26" font-weight="800" fill="#6b5bd6">Z</text><text x="165" y="22" font-size="20" font-weight="800" fill="#6b5bd6">z</text><text x="176" y="8" font-size="15" font-weight="800" fill="#6b5bd6">z</text></g>
</svg>`;

  const lulu = () => `
<svg class="lulu-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-label="Lulu the firefly" role="img">
  <defs>
    <radialGradient id="luGlow"><stop offset="0" stop-color="#fff7a8" stop-opacity=".95"/><stop offset=".55" stop-color="#ffe45e" stop-opacity=".35"/><stop offset="1" stop-color="#ffe45e" stop-opacity="0"/></radialGradient>
  </defs>
  <circle class="glow" cx="50" cy="56" r="48" fill="url(#luGlow)"/>
  <g class="wing wl" style="transform-origin:42px 44px"><ellipse cx="30" cy="34" rx="18" ry="11" fill="#fff" opacity=".78" transform="rotate(-28 30 34)"/></g>
  <g class="wing wr" style="transform-origin:58px 44px"><ellipse cx="70" cy="34" rx="18" ry="11" fill="#fff" opacity=".78" transform="rotate(28 70 34)"/></g>
  <path d="M44 28 q-6 -12 -12 -14 M56 28 q6 -12 12 -14" stroke="#7b5cff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <circle cx="31" cy="13" r="3.2" fill="#ff5d73"/><circle cx="69" cy="13" r="3.2" fill="#ff5d73"/>
  <ellipse cx="50" cy="72" rx="12" ry="11" fill="#ff9f1c"/><ellipse cx="50" cy="73" rx="8" ry="7" fill="#ffe45e"/>
  <ellipse cx="50" cy="50" rx="19" ry="21" fill="#ffd84d"/>
  <ellipse cx="50" cy="52" rx="19" ry="21" fill="none" stroke="#f2a900" stroke-width="2" opacity=".5"/>
  <circle cx="42" cy="47" r="4.6" fill="#2b1608"/><circle cx="58" cy="47" r="4.6" fill="#2b1608"/>
  <circle cx="43.6" cy="45.4" r="1.7" fill="#fff"/><circle cx="59.6" cy="45.4" r="1.7" fill="#fff"/>
  <path d="M43 56 Q50 63 57 56" stroke="#7a2e10" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="36" cy="55" rx="4" ry="2.6" fill="#ff6b6b" opacity=".5"/><ellipse cx="64" cy="55" rx="4" ry="2.6" fill="#ff6b6b" opacity=".5"/>
</svg>`;

  return { nelao, lulu };
})();
