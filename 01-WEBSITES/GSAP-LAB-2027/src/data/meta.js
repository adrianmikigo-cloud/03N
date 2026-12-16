export const LAYOUTS = [
  { id: 'editorial-grid', label: 'Editorial', fullName: 'Editorial Grid', desc: 'Zrównoważona siatka 2–3 kolumn z dużymi scenami podglądu.' },
  { id: 'bento-lab', label: 'Bento', fullName: 'Bento Lab', desc: 'Asymetryczna siatka bento — wyróżnione karty zajmują 2 kolumny.' },
  { id: 'cinema-stack', label: 'Cinema', fullName: 'Cinema Stack', desc: 'Pełnoszerokościowe rzędy: scena po lewej, opis i kod po prawej.' },
  { id: 'compact-matrix', label: 'Matrix', fullName: 'Compact Matrix', desc: 'Gęsta siatka techniczna do szybkiego przeglądu wszystkich efektów.' },
  { id: 'split-studio', label: 'Split IDE', fullName: 'Split Studio', desc: 'Lista po lewej i przypięty duży inspektor kodu po prawej.' },
  { id: 'timeline-rail', label: 'Timeline', fullName: 'Timeline Rail', desc: 'Poziomy tor filmowy przewijany horyzontalnie.' },
  { id: 'magazine-spread', label: 'Magazine', fullName: 'Magazine Spread', desc: 'Co trzecia karta jako duży kadr wiodący, reszta w parach.' },
  { id: 'masonry-wall', label: 'Masonry', fullName: 'Masonry Wall', desc: 'Wielokolumnowy układ murkowy o zróżnicowanych wysokościach.' },
];

export const THEMES = [
  { id: 'obsidian-pulse', label: 'Obsidian', fullName: 'Obsidian Pulse', swatch: '#b8ff2c', bg: '#07080b' },
  { id: 'cobalt-studio', label: 'Cobalt', fullName: 'Cobalt Studio', swatch: '#38bdf8', bg: '#060b18' },
  { id: 'paper-ink', label: 'Paper', fullName: 'Paper Ink', swatch: '#d9480f', bg: '#f7f4ee' },
  { id: 'nordic-frost', label: 'Frost', fullName: 'Nordic Frost', swatch: '#0f766e', bg: '#f1f5f9' },
  { id: 'amber-terminal', label: 'Amber', fullName: 'Amber Terminal', swatch: '#ffb020', bg: '#0c0a08' },
  { id: 'crimson-noir', label: 'Crimson', fullName: 'Crimson Noir', swatch: '#ff4d6d', bg: '#0b0709' },
  { id: 'forest-synth', label: 'Forest', fullName: 'Forest Synth', swatch: '#34d399', bg: '#07110d' },
  { id: 'ultra-violet', label: 'Violet', fullName: 'Ultra Violet', swatch: '#a78bfa', bg: '#0a0714' },
];

export const CATEGORIES = [
  { id: 'all', label: 'Wszystkie' },
  { id: 'text', label: 'Text & Type' },
  { id: 'scroll', label: 'Scroll & Parallax' },
  { id: 'motion', label: 'Motion & Layout' },
  { id: 'svg', label: 'SVG & Morph' },
  { id: 'buttons', label: 'Buttons & Cursor' },
  { id: 'image', label: 'Image & Mask' },
  { id: 'stagger', label: 'Stagger & Timeline' },
  { id: 'physics', label: 'Physics & FX' },
];

export const CATEGORY_LABELS = Object.fromEntries(
  CATEGORIES.filter((c) => c.id !== 'all').map((c) => [c.id, c.label])
);
