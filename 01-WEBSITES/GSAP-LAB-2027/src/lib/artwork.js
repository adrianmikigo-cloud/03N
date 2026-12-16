let uidCounter = 0;
export function nextUid(prefix = 'g') {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

export function createEditorialArt(palette = 'aurora', extraFilterId = '') {
  const id = nextUid('art');
  const palettes = {
    aurora: ['#0f172a', '#0ea5e9', '#a3e635', '#f472b6'],
    solar: ['#1c1108', '#f97316', '#facc15', '#fb7185'],
    cyber: ['#0b0820', '#7c3aed', '#22d3ee', '#f43f5e'],
    emerald: ['#052019', '#10b981', '#2dd4bf', '#fde047'],
    mono: ['#0d0f14', '#64748b', '#e2e8f0', '#38bdf8'],
  };
  const [bg, c1, c2, c3] = palettes[palette] || palettes.aurora;
  const filterAttr = extraFilterId ? `filter="url(#${extraFilterId})"` : '';

  return `<svg class="art-svg" viewBox="0 0 420 240" width="420" height="240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="${c1}" stop-opacity="0.45"/>
      </linearGradient>
      <radialGradient id="${id}-sun" cx="68%" cy="34%" r="48%">
        <stop offset="0%" stop-color="${c2}" stop-opacity="0.95"/>
        <stop offset="48%" stop-color="${c3}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="${bg}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id}-ridge" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c1}" stop-opacity="0.85"/>
        <stop offset="100%" stop-color="${bg}" stop-opacity="1"/>
      </linearGradient>
    </defs>
    <g ${filterAttr}>
      <rect width="420" height="240" fill="url(#${id}-bg)"/>
      <circle cx="285" cy="82" r="92" fill="url(#${id}-sun)"/>
      <circle cx="285" cy="82" r="34" fill="${c2}" opacity="0.92"/>
      <path d="M0 165 Q95 108 190 152 T420 130 L420 240 L0 240 Z" fill="url(#${id}-ridge)" opacity="0.65"/>
      <path d="M0 190 Q130 136 250 184 T420 162 L420 240 L0 240 Z" fill="${bg}" opacity="0.88"/>
      <path d="M0 212 Q160 176 310 210 T420 198 L420 240 L0 240 Z" fill="${c1}" opacity="0.25"/>
      <g stroke="${c2}" stroke-opacity="0.32" stroke-width="1">
        <line x1="28" y1="36" x2="112" y2="36"/>
        <line x1="28" y1="46" x2="78" y2="46"/>
      </g>
      <circle cx="48" cy="196" r="3" fill="${c2}"/>
      <circle cx="62" cy="196" r="3" fill="${c3}" opacity="0.7"/>
      <circle cx="76" cy="196" r="3" fill="${c1}" opacity="0.6"/>
      <text x="28" y="218" fill="#ffffff" fill-opacity="0.78" font-family="monospace" font-size="10" letter-spacing="2">GSAP LAB // 2027</text>
    </g>
  </svg>`;
}
