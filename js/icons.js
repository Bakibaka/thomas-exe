/* Thomas.exe — custom app icons (inline SVG, 64×64). Each app has its own tile, colour and glyph. */
(() => {
const tile = (id, a, b, glyph, extra = "") => `<svg viewBox="0 0 64 64" aria-hidden="true">
<defs><linearGradient id="g-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="s-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<rect x="4" y="6" width="56" height="56" rx="15" fill="#000" opacity=".25"/>
<rect x="4" y="3" width="56" height="56" rx="15" fill="url(#g-${id})"/>
${extra}
<g>${glyph}</g>
<rect x="4" y="3" width="56" height="28" rx="15" fill="url(#s-${id})"/>
<rect x="4.5" y="3.5" width="55" height="55" rx="14.5" fill="none" stroke="#fff" stroke-opacity=".25"/>
</svg>`;

window.TX_ICONS = {
  fightclub: tile("fc", "#2a0608", "#0a0a0a",
    `<path d="M20 26c0-5 4-8 9-8h8c5 0 8 3 8 8v9c0 6-5 11-11 11h-4c-6 0-10-4-10-10z" fill="#e3121b"/>
     <path d="M20 30h25M28 18v12M36 18v12" stroke="#7a0008" stroke-width="2.4" stroke-linecap="round"/>
     <rect x="22" y="43" width="20" height="7" rx="2" fill="#fff"/><path d="M26 46.5h12" stroke="#e3121b" stroke-width="2"/>`,
    `<path d="M4 44 L60 22 V30 L4 52Z" fill="#e3121b" opacity=".18"/>`),
  world: tile("wd", "#1fb6ff", "#0a4fd6",
    `<circle cx="32" cy="31" r="17" fill="#0b3aa8"/>
     <path d="M19 26c4 1 6-2 9 0s1 6 5 6 4 5 1 8-6 2-7 5M38 16c-1 4 3 5 6 4s5 4 3 6" fill="none" stroke="#5cf2a6" stroke-width="3.2" stroke-linecap="round"/>
     <ellipse cx="32" cy="31" rx="25" ry="7" fill="none" stroke="#fff" stroke-width="2" transform="rotate(-20 32 31)" opacity=".85"/>
     <circle cx="54" cy="22" r="2.6" fill="#ffd23f"/>`),
  food: tile("fd", "#ffcd1f", "#ff6a13",
    `<path d="M14 32h36c0 9-8 16-18 16s-18-7-18-16z" fill="#c4161c"/>
     <path d="M14 32h36" stroke="#fff" stroke-width="2.4"/>
     <path d="M22 30c2-5 5-6 8-3M31 29c3-6 7-6 10-1" stroke="#fff6d8" stroke-width="3" fill="none" stroke-linecap="round"/>
     <path d="M40 12l-6 20M46 14l-8 18" stroke="#3a1a08" stroke-width="2.6" stroke-linecap="round"/>
     <path d="M27 22c-1-3 2-4 1-7M33 21c-1-3 2-4 1-7" stroke="#fff" stroke-width="1.8" fill="none" opacity=".8" stroke-linecap="round"/>`),
  music: tile("mu", "#f2e3c6", "#d9b98a",
    `<circle cx="29" cy="32" r="18" fill="#141414"/>
     <circle cx="29" cy="32" r="13" fill="none" stroke="#333" stroke-width="1"/>
     <circle cx="29" cy="32" r="9" fill="none" stroke="#2a2a2a" stroke-width="1"/>
     <circle cx="29" cy="32" r="6" fill="#ff6b35"/><circle cx="29" cy="32" r="1.6" fill="#f2e3c6"/>
     <path d="M50 12v20l-9 10" stroke="#7d5a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
     <rect x="38" y="40" width="7" height="5" rx="1.5" fill="#7d5a3a" transform="rotate(45 41 42)"/>`),
  cinema: tile("ci", "#7a0610", "#2a0205",
    `<path d="M6 8c6 10 6 30 2 50h12c-2-18-2-36 4-50z" fill="#c8102e"/>
     <path d="M58 8c-6 10-6 30-2 50H44c2-18 2-36-4-50z" fill="#c8102e"/>
     <path d="M12 10c3 14 3 30 0 46M52 10c-3 14-3 30 0 46" stroke="#7a0610" stroke-width="2" fill="none"/>
     <path d="M32 20l3 7 7 .6-5.4 4.6 1.7 7-6.3-3.8-6.3 3.8 1.7-7-5.4-4.6 7-.6z" fill="#ffd23f"/>
     <rect x="4" y="3" width="56" height="8" rx="4" fill="#ffd23f" opacity=".9"/>`),
  memories: tile("me", "#a7d8c8", "#5ba08e",
    `<g transform="rotate(-10 30 34)"><rect x="12" y="16" width="26" height="31" rx="1.5" fill="#fff"/><rect x="15" y="19" width="20" height="19" fill="#ffb4a2"/><circle cx="29" cy="25" r="3" fill="#fff3b0"/><path d="M15 38l7-8 5 5 3-3 5 6z" fill="#e5989b"/></g>
     <g transform="rotate(12 40 32)"><rect x="28" y="14" width="24" height="29" rx="1.5" fill="#fff"/><rect x="31" y="17" width="18" height="17" fill="#6d6875"/><path d="M31 34l6-6 4 4 3-3 5 5z" fill="#b5838d"/></g>`),
  about: tile("ab", "#9b5de5", "#3a0ca3",
    `<g shape-rendering="crispEdges" fill="#ffd6a5">
      <rect x="24" y="14" width="16" height="4" fill="#2b1b0e"/><rect x="22" y="18" width="20" height="4" fill="#2b1b0e"/>
      <rect x="22" y="22" width="20" height="12"/><rect x="26" y="26" width="3" height="3" fill="#111"/><rect x="35" y="26" width="3" height="3" fill="#111"/>
      <rect x="28" y="31" width="8" height="2" fill="#c2410c"/>
      <rect x="18" y="34" width="28" height="14" fill="#f15bb5"/><rect x="14" y="36" width="4" height="10"/><rect x="46" y="36" width="4" height="10"/>
      <rect x="22" y="48" width="8" height="6" fill="#1b1b3a"/><rect x="34" y="48" width="8" height="6" fill="#1b1b3a"/></g>
     <rect x="8" y="9" width="12" height="5" rx="1" fill="#00f5d4"/><text x="14" y="13.2" font-size="4.2" text-anchor="middle" font-family="monospace" font-weight="700" fill="#111">P1</text>`),
  quests: tile("qu", "#3b2a1a", "#1a120a",
    `<path d="M16 14h28c3 0 4 2 4 4v30c0 2-1 4-4 4H20c-3 0-4-2-4-4z" fill="#e9d8a6"/>
     <path d="M16 14c-3 0-4 2-4 4s1 4 4 4" fill="#d4bf86"/>
     <path d="M22 24h18M22 30h14M22 36h16" stroke="#7a5c2e" stroke-width="2" stroke-linecap="round"/>
     <path d="M38 40l4 4 7-9" stroke="#2a9d8f" stroke-width="3.2" fill="none" stroke-linecap="round"/>
     <path d="M48 8l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#ffd23f"/>`),
  classified: tile("cl", "#2b2b2b", "#0d0d0d",
    `<path d="M12 20h14l4 4h22v24c0 2-1 3-3 3H15c-2 0-3-1-3-3z" fill="#c9a86a"/>
     <path d="M12 26h40v22c0 2-1 3-3 3H15c-2 0-3-1-3-3z" fill="#d8ba7c"/>
     <rect x="16" y="33" width="32" height="9" fill="none" stroke="#c1121f" stroke-width="2.2" transform="rotate(-8 32 37)"/>
     <text x="32" y="40" font-size="6.6" font-weight="800" text-anchor="middle" fill="#c1121f" font-family="Arial,sans-serif" transform="rotate(-8 32 37)">SECRET</text>`),
  currently: tile("cu", "#00d1b2", "#00856f",
    `<circle cx="32" cy="31" r="17" fill="#04342c"/>
     <circle cx="32" cy="31" r="17" fill="none" stroke="#b8fff2" stroke-width="2"/>
     <path d="M20 31h5l3-8 5 16 3-8h8" stroke="#ff4f81" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
     <circle cx="49" cy="14" r="4" fill="#ff4f81"/><circle cx="49" cy="14" r="7" fill="none" stroke="#ff4f81" stroke-width="1.5" opacity=".6"/>`),
  settings: tile("se", "#5b6b84", "#2b3446",
    `<g transform="translate(32 31)"><path d="M-3-17h6l1 5 4 2 5-3 4 4-3 5 2 4 5 1v6l-5 1-2 4 3 5-4 4-5-3-4 2-1 5h-6l-1-5-4-2-5 3-4-4 3-5-2-4-5-1v-6l5-1 2-4-3-5 4-4 5 3 4-2z" fill="#d7e0ee"/><circle r="6" fill="#2b3446"/><circle r="2.5" fill="var(--acc,#ff4f3a)"/></g>`),
  bin: tile("bi", "#a9b4c2", "#6b7685",
    `<path d="M19 22h26l-2.5 26c-.2 2-1.6 3-3.5 3H25c-1.9 0-3.3-1-3.5-3z" fill="#eef2f7"/>
     <path d="M16 18h32v5H16z" fill="#fff"/><path d="M27 14h10v4H27z" fill="#fff"/>
     <path d="M27 27v18M32 27v18M37 27v18" stroke="#8792a2" stroke-width="2" stroke-linecap="round"/>
     <path d="M36 9c5 1 8 4 8 8" stroke="#ffd23f" stroke-width="2" fill="none" stroke-dasharray="2 3"/>`),
  terminal: tile("te", "#1b1f24", "#050607",
    `<rect x="10" y="12" width="44" height="38" rx="4" fill="#0b0f0c" stroke="#2a2f2b"/>
     <path d="M17 24l7 6-7 6" stroke="#3dff8a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
     <path d="M28 38h12" stroke="#3dff8a" stroke-width="3" stroke-linecap="round"/>`),
};
})();
