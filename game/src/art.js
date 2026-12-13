// Original procedural SVG art: icons, card illustrations, hero and enemies.
// Everything is drawn from shapes here; no external assets.

const ICONS = {
  heart: '<path d="M12 21s-7.5-4.9-9.7-9.2C.7 8.6 2.6 5 6.1 5c2 0 3.4 1.1 4.4 2.6h3C14.5 6.1 15.9 5 17.9 5c3.5 0 5.4 3.6 3.8 6.8C19.5 16.1 12 21 12 21z" fill="#ff6b5e" transform="scale(.92) translate(1,0)"/>',
  coin: '<circle cx="12" cy="12" r="9" fill="#f4c542" stroke="#9a6a12" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#9a6a12" stroke-width="1.6"/>',
  deck: '<rect x="5" y="3" width="13" height="18" rx="2" fill="#7fb2e8" stroke="#274a7c" stroke-width="2"/><rect x="8" y="6" width="7" height="9" rx="1" fill="#dceaff"/>',
  sword: '<path d="M5 19 L16.5 7.5 M14 4l6 6-3 1-4-4z M4 15l5 5-2.5 1L5 18.5z" stroke="#e8eef7" stroke-width="2.4" fill="#c8d6ea" stroke-linecap="round"/>',
  shield: '<path d="M12 2l8 3v6c0 5-3.4 8.6-8 11-4.6-2.4-8-6-8-11V5z" fill="#5b9bd5" stroke="#274a7c" stroke-width="1.8"/>',
  flame: '<path d="M12 2c1 4-4 6-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5 .2 2-.8 3-2 3 .8-3 0-6-1-8z" fill="#ff8a3d" stroke="#a83c0d" stroke-width="1.4"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" fill="#e8dcff" stroke="#5a4390" stroke-width="1.8"/><circle cx="12" cy="12" r="3.4" fill="#5a4390"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="#b7a8d8" stroke="#5a4390" stroke-width="1.6"/>',
  up: '<path d="M12 3l7 8h-4v10h-6V11H5z" fill="#ffd75e" stroke="#9a6a12" stroke-width="1.6"/>',
  leaf: '<path d="M20 4C10 4 4 10 4 20c10 0 16-6 16-16z" fill="#6fce62" stroke="#2e6b27" stroke-width="1.6"/><path d="M4 20C8 14 12 10 18 6" stroke="#2e6b27" stroke-width="1.6" fill="none"/>',
  thorn: '<path d="M12 22V8 M12 13L6 7 M12 10l6-6 M12 17l-5-4 M12 15l5-4" stroke="#8a5a2b" stroke-width="2.4" stroke-linecap="round" fill="none"/>',
  jar: '<rect x="7" y="6" width="10" height="14" rx="3" fill="#ffe9a8" stroke="#9a6a12" stroke-width="1.8"/><rect x="8.5" y="3" width="7" height="4" rx="1" fill="#9a6a12"/><circle cx="10.5" cy="12" r="1.6" fill="#f0a832"/><circle cx="14" cy="16" r="1.3" fill="#f0a832"/>',
  bark: '<path d="M7 3h10l1 18H6z" fill="#8a5a2b" stroke="#54340f" stroke-width="1.8"/><path d="M10 5v14 M14 5v14" stroke="#54340f" stroke-width="1.6"/>',
  moth: '<ellipse cx="7" cy="10" rx="5.5" ry="7" fill="#c9b8e8" transform="rotate(-24 7 10)"/><ellipse cx="17" cy="10" rx="5.5" ry="7" fill="#c9b8e8" transform="rotate(24 17 10)"/><ellipse cx="12" cy="13" rx="2.4" ry="7" fill="#5a4390"/>',
  acorn: '<path d="M6 10a6 6 0 0 0 12 0z" fill="#9a6a12"/><path d="M7 10c0 6 2.5 9 5 11 2.5-2 5-5 5-11z" fill="#c98d3d"/><path d="M12 4c1-1.6 3-2 4-2" stroke="#2e6b27" stroke-width="2" fill="none"/>',
  crown: '<path d="M3 18l-1-9 6 4 4-8 4 8 6-4-1 9z" fill="#f4c542" stroke="#9a6a12" stroke-width="1.8"/>',
  bell: '<path d="M12 3a6 6 0 0 1 6 6c0 5 2 6 2 6H4s2-1 2-6a6 6 0 0 1 6-6z" fill="#ffd75e" stroke="#9a6a12" stroke-width="1.8"/><circle cx="12" cy="19" r="2.4" fill="#9a6a12"/>',
  map: '<path d="M4 5l5-2 6 2 5-2v16l-5 2-6-2-5 2z" fill="#f3dfae" stroke="#9a6a12" stroke-width="1.8"/><path d="M9 3v16 M15 5v16" stroke="#9a6a12" stroke-width="1.4"/>',
  roots: '<path d="M12 3v7 M12 10c0 4-5 4-6 10 M12 10c0 5 5 5 6 10 M12 10v12" stroke="#8a5a2b" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  wisp: '<path d="M12 2c2 5-5 7-5 12a5 5 0 0 0 10 0c0-5-7-7-5-12z" fill="#9fe8ff" stroke="#2b7a9e" stroke-width="1.6"/><circle cx="10" cy="14" r="1.3" fill="#123"/><circle cx="14" cy="14" r="1.3" fill="#123"/>',
  camp: '<path d="M12 4l9 16H3z" fill="#e08a1e" stroke="#7a4a0d" stroke-width="1.8"/><path d="M12 12l4.5 8h-9z" fill="#5d3206"/>',
  shop: '<path d="M4 9l1.5-5h13L20 9a3.4 3.4 0 0 1-6.5 1.4A3.4 3.4 0 0 1 7 9 3.4 3.4 0 0 1 4 9z" fill="#d96a8a" stroke="#7c2440" stroke-width="1.6"/><path d="M5 13v8h14v-8" fill="#f3dfae" stroke="#9a6a12" stroke-width="1.6"/>',
  star: '<path d="M12 2l2.8 6.6L22 9.6l-5.3 4.8 1.5 7.1L12 17.9 5.8 21.5l1.5-7.1L2 9.6l7.2-1z" fill="#ffe9a8" stroke="#9a6a12" stroke-width="1.6"/>',
  skull: '<path d="M12 3a8 8 0 0 1 8 8c0 3-1.6 4.6-3 5.6V20h-10v-3.4C5.6 15.6 4 14 4 11a8 8 0 0 1 8-8z" fill="#e8e2d2" stroke="#6b6250" stroke-width="1.6"/><circle cx="8.6" cy="12" r="2" fill="#332c42"/><circle cx="15.4" cy="12" r="2" fill="#332c42"/>',
  boss: '<path d="M12 2l3 6 7-2-4 6 4 6-7-2-3 6-3-6-7 2 4-6-4-6 7 2z" fill="#8a2f4d" stroke="#471426" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="#ffd75e"/>',
};

export function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.star}</svg>`;
}

// Card illustrations: a glowing motif over a deep gradient.
const CARD_BG = {
  attack: ["#5c2418", "#2c1008"], skill: ["#23401e", "#101f0e"],
  power: ["#37245c", "#1a1030"], curse: ["#241d33", "#0e0a18"],
};
const CARD_MOTIF = {
  spark: "flame", bark: "bark", ember: "flame", flare: "star", kindle: "flame",
  roots: "roots", sap: "leaf", thorn: "thorn", eye: "eye", pollen: "moon",
  twin: "flame", sweep: "jar", pyre: "flame", wildfire: "flame", stoke: "up",
  flies: "jar", moth: "moth", sprout: "leaf", dawn: "bell", heartwood: "roots",
  sun: "star", phoenix: "flame", bolt: "star", gloam: "moon",
};

export function cardArt(card) {
  const [a, b] = CARD_BG[card.type] || CARD_BG.attack;
  const motif = ICONS[CARD_MOTIF[card.art] || "star"];
  let stars = "";
  let s = card.name.length * 37;
  for (let i = 0; i < 14; i++) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const x = 6 + (s % 150), y = 5 + ((s >> 8) % 74), r = 0.9 + ((s >> 16) % 10) / 7;
    stars += `<circle cx="${x}" cy="${y}" r="${r.toFixed(1)}" fill="#ffe9b0" opacity="0.75"/>`;
  }
  return `<svg viewBox="0 0 162 84" preserveAspectRatio="none">
    <defs><linearGradient id="g${card.art}${card.cost}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect width="162" height="84" fill="url(#g${card.art}${card.cost})"/>${stars}
    <ellipse cx="81" cy="46" rx="34" ry="30" fill="#ffc53d" opacity="0.20"/>
    <g transform="translate(57,18) scale(2)">${motif}</g></svg>`;
}

export function heroArt() {
  return `<svg viewBox="0 0 190 250">
    <ellipse cx="95" cy="238" rx="62" ry="11" fill="rgba(0,0,0,.45)"/>
    <path d="M95 34 C66 58 56 108 60 238 L132 238 C136 108 124 58 95 34Z" fill="#1f4d3a"/>
    <path d="M95 34 C74 56 66 104 68 238 L96 238 C94 150 92 84 95 34Z" fill="#2a6b4f"/>
    <path d="M60 238 L132 238 L126 206 L66 206Z" fill="#173b2c"/>
    <circle cx="95" cy="62" r="27" fill="#f0c8a0"/>
    <path d="M64 58 C66 26 124 26 126 58 C112 44 78 44 64 58Z" fill="#2a6b4f"/>
    <path d="M60 60 L130 60 L122 46 L68 46Z" fill="#173b2c"/>
    <circle cx="86" cy="64" r="3" fill="#26221c"/><circle cx="104" cy="64" r="3" fill="#26221c"/>
    <path d="M88 76 Q95 81 102 76" stroke="#a86a42" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M70 104 Q95 118 120 104 L118 132 Q95 144 72 132Z" fill="#c9a44a"/>
    <path d="M124 118 Q152 128 156 156" stroke="#f0c8a0" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="160" cy="168" r="42" fill="#ffc53d" opacity="0.22"/>
    <circle cx="160" cy="168" r="27" fill="#ffd75e" opacity="0.35"/>
    <rect x="146" y="146" width="28" height="42" rx="7" fill="#3a2c14" stroke="#c9a44a" stroke-width="3"/>
    <rect x="151" y="152" width="18" height="30" rx="4" fill="#ffe9a8"/>
    <path d="M160 158c3 5-4 6-4 11a4.4 4.4 0 0 0 8.8 0c0-5-7-6-4.8-11z" fill="#ff8a3d"/>
    <path d="M152 146 Q160 134 168 146" stroke="#c9a44a" stroke-width="3.4" fill="none"/>
  </svg>`;
}

const ENEMY_ART = {
  moth: `<ellipse cx="52" cy="96" rx="46" ry="66" fill="#8f7cc0" transform="rotate(-26 52 96)"/>
    <ellipse cx="148" cy="96" rx="46" ry="66" fill="#8f7cc0" transform="rotate(26 148 96)"/>
    <ellipse cx="58" cy="158" rx="34" ry="44" fill="#6f5aa8" transform="rotate(-18 58 158)"/>
    <ellipse cx="142" cy="158" rx="34" ry="44" fill="#6f5aa8" transform="rotate(18 142 158)"/>
    <circle cx="46" cy="80" r="13" fill="#e8dcff" opacity=".8"/><circle cx="154" cy="80" r="13" fill="#e8dcff" opacity=".8"/>
    <ellipse cx="100" cy="128" rx="27" ry="76" fill="#46356e"/>
    <circle cx="100" cy="56" r="25" fill="#57458a"/>
    <circle cx="91" cy="54" r="5.5" fill="#ffd75e"/><circle cx="109" cy="54" r="5.5" fill="#ffd75e"/>
    <path d="M86 36 Q70 12 52 10 M114 36 Q130 12 148 10" stroke="#46356e" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  sprout: `<path d="M100 238 C92 180 92 130 100 92 C108 130 108 180 100 238Z" fill="#2e6b27"/>
    <path d="M100 150 Q48 138 34 92 Q84 96 100 132Z" fill="#3f9e4d"/>
    <path d="M100 128 Q152 116 166 70 Q116 74 100 110Z" fill="#57b866"/>
    <circle cx="100" cy="76" r="34" fill="#e86a8a"/>
    <circle cx="100" cy="76" r="20" fill="#c94a6e"/>
    <path d="M84 70 l7 8 M100 64 v12 M116 70 l-7 8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    <circle cx="88" cy="58" r="4.5" fill="#26221c"/><circle cx="112" cy="58" r="4.5" fill="#26221c"/>
    <path d="M60 238 Q100 218 140 238 L140 250 L60 250Z" fill="#54340f"/>`,
  beetle: `<ellipse cx="100" cy="140" rx="72" ry="88" fill="#4a3421"/>
    <path d="M100 54 L100 228" stroke="#2c1e0e" stroke-width="5"/>
    <path d="M34 110 Q100 84 166 110 M32 160 Q100 134 168 160" stroke="#2c1e0e" stroke-width="4" fill="none"/>
    <circle cx="100" cy="52" r="30" fill="#5d422a"/>
    <circle cx="88" cy="48" r="6" fill="#ffd75e"/><circle cx="112" cy="48" r="6" fill="#ffd75e"/>
    <path d="M78 66 Q58 84 50 104 M122 66 Q142 84 150 104" stroke="#2c1e0e" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M36 190 L14 226 M164 190 L186 226 M40 140 L12 158 M160 140 L188 158" stroke="#2c1e0e" stroke-width="8" stroke-linecap="round"/>
    <circle cx="70" cy="120" r="9" fill="#c9a44a" opacity=".85"/><circle cx="132" cy="176" r="11" fill="#c9a44a" opacity=".85"/>`,
  wisp: `<circle cx="100" cy="118" r="76" fill="#9fe8ff" opacity="0.16"/>
    <path d="M100 22 C122 70 152 96 152 142 a52 52 0 0 1 -104 0 C48 96 78 70 100 22Z" fill="#7fd4f2" opacity=".92"/>
    <path d="M100 66 C112 96 130 110 130 140 a30 30 0 0 1 -60 0 C70 110 88 96 100 66Z" fill="#dff6ff"/>
    <circle cx="86" cy="132" r="6" fill="#123a4d"/><circle cx="114" cy="132" r="6" fill="#123a4d"/>
    <path d="M88 154 Q100 146 112 154" stroke="#123a4d" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  fox: `<path d="M48 210 Q20 150 52 108 Q66 168 84 196Z" fill="#e08a1e"/>
    <path d="M152 210 Q182 146 148 104 Q136 168 118 196Z" fill="#e08a1e"/>
    <ellipse cx="100" cy="168" rx="56" ry="66" fill="#c46a12"/>
    <path d="M58 66 L44 14 L92 44Z" fill="#c46a12"/><path d="M142 66 L156 14 L108 44Z" fill="#c46a12"/>
    <path d="M62 58 L54 30 L84 46Z" fill="#7a3d08"/><path d="M138 58 L146 30 L116 46Z" fill="#7a3d08"/>
    <ellipse cx="100" cy="88" rx="52" ry="48" fill="#e08a1e"/>
    <path d="M66 108 Q100 150 134 108 Q126 140 100 144 Q74 140 66 108Z" fill="#fdf3d8"/>
    <circle cx="80" cy="84" r="6" fill="#26221c"/><circle cx="120" cy="84" r="6" fill="#26221c"/>
    <ellipse cx="100" cy="118" rx="9" ry="7" fill="#26221c"/>
    <path d="M84 132 l6 10 M116 132 l-6 10" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  owl: `<ellipse cx="100" cy="140" rx="66" ry="92" fill="#5d4a7c"/>
    <path d="M40 120 Q18 190 44 232 Q58 170 58 128Z" fill="#46356e"/>
    <path d="M160 120 Q182 190 156 232 Q142 170 142 128Z" fill="#46356e"/>
    <circle cx="100" cy="76" r="52" fill="#6f5aa8"/>
    <circle cx="78" cy="74" r="21" fill="#e8dcff"/><circle cx="122" cy="74" r="21" fill="#e8dcff"/>
    <circle cx="78" cy="74" r="9" fill="#26221c"/><circle cx="122" cy="74" r="9" fill="#26221c"/>
    <path d="M92 96 L108 96 L100 110Z" fill="#f0a832"/>
    <path d="M58 34 L48 8 L80 26Z M142 34 L152 8 L120 26Z" fill="#46356e"/>
    <path d="M70 170 q10 12 20 0 q10 12 20 0 q10 12 20 0" stroke="#c9b8e8" stroke-width="4" fill="none"/>`,
  stag: `<ellipse cx="100" cy="176" rx="62" ry="62" fill="#6b4a2b"/>
    <path d="M62 96 Q40 40 18 22 M62 96 Q66 44 48 16 M138 96 Q160 40 182 22 M138 96 Q134 44 152 16"
      stroke="#c9a44a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="116" rx="44" ry="52" fill="#8a5f36"/>
    <ellipse cx="100" cy="146" rx="24" ry="26" fill="#a87c4c"/>
    <circle cx="82" cy="106" r="6" fill="#ffd75e"/><circle cx="118" cy="106" r="6" fill="#ffd75e"/>
    <ellipse cx="100" cy="140" rx="8" ry="6" fill="#33200e"/>
    <path d="M52 210 Q30 238 44 250 M148 210 Q170 238 156 250 M84 232 L80 250 M116 232 L120 250"
      stroke="#3f9e4d" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  spider: `<path d="M52 110 L10 70 M48 140 L6 132 M52 172 L16 214 M148 110 L190 70 M152 140 L194 132 M148 172 L184 214"
      stroke="#332c42" stroke-width="9" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="166" rx="58" ry="66" fill="#4a4258"/>
    <path d="M100 118 l14 26 -14 26 -14 -26Z" fill="#c62f4d"/>
    <circle cx="100" cy="96" r="34" fill="#5d5470"/>
    <circle cx="84" cy="90" r="6" fill="#ff6b5e"/><circle cx="100" cy="84" r="7" fill="#ff6b5e"/><circle cx="116" cy="90" r="6" fill="#ff6b5e"/>
    <path d="M84 116 l5 14 M116 116 l-5 14" stroke="#e8e2d2" stroke-width="5" stroke-linecap="round"/>`,
  boss: `<path d="M100 250 C70 200 58 140 66 84 C74 40 126 40 134 84 C142 140 130 200 100 250Z" fill="#2c1e33"/>
    <path d="M66 110 Q22 96 12 52 M134 110 Q178 96 188 52 M60 168 Q16 170 6 138 M140 168 Q184 170 194 138"
      stroke="#2c1e33" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="128" r="46" fill="#471426"/>
    <circle cx="100" cy="128" r="34" fill="#8a2f4d"/>
    <circle cx="100" cy="128" r="18" fill="#c62f4d"/>
    <circle cx="100" cy="128" r="8" fill="#ffd75e"/>
    <path d="M72 128 h-26 M128 128 h26 M100 100 V74 M100 156 v26" stroke="#c62f4d" stroke-width="5" stroke-linecap="round"/>
    <circle cx="82" cy="66" r="7" fill="#ff6b5e"/><circle cx="118" cy="66" r="7" fill="#ff6b5e"/>
    <path d="M78 84 Q100 72 122 84" stroke="#ff6b5e" stroke-width="4" fill="none"/>`,
};

export function enemyArt(art) {
  return `<svg class="body" viewBox="0 0 200 250">
    <ellipse cx="100" cy="240" rx="64" ry="10" fill="rgba(0,0,0,.45)"/>
    ${ENEMY_ART[art] || ENEMY_ART.moth}</svg>`;
}

export const NODE_ICON = {
  combat: "sword", elite: "skull", rest: "camp", shop: "shop", event: "star", boss: "boss",
};
export const NODE_LABEL = {
  combat: "Combat", elite: "Elite", rest: "Campfire", shop: "Shop", event: "Mystery", boss: "The Gloamheart",
};
