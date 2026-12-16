export const LAYOUTS = [
  { id: 'blueprint-grid', label: 'Blueprint', fullName: 'Blueprint Grid', desc: 'Równa siatka inżynieryjna 3 kolumn.' },
  { id: 'feature-hero', label: 'Feature', fullName: 'Feature Hero', desc: 'Pierwszy efekt wyróżniony na całą szerokość.' },
  { id: 'deck-rows', label: 'Deck', fullName: 'Wide Lab Deck', desc: 'Poziome wiersze z kodem obok sceny.' },
  { id: 'micro-atlas', label: 'Atlas', fullName: 'Micro Atlas', desc: 'Gęsty przegląd kompaktowych kafelków.' },
  { id: 'lab-workbench', label: 'Workbench', fullName: 'Lab Workbench', desc: 'Lista po lewej i przypięty warsztat po prawej.' },
  { id: 'conveyor-strip', label: 'Conveyor', fullName: 'Conveyor Strip', desc: 'Przewijany poziomy pas ze snapowaniem.' },
  { id: 'checker-editorial', label: 'Checker', fullName: 'Checker Editorial', desc: 'Naprzemienny układ magazynu 2-kolumnowego.' },
  { id: 'waterfall-cols', label: 'Waterfall', fullName: 'Waterfall Masonry', desc: 'Dynamiczny układ kaskadowy o różnej wysokości.' },
];

export const THEMES = [
  { id: 'graphite-cyan', label: 'Graphite', fullName: 'Graphite Cyan', swatch: '#00e5ff', bg: '#090d12' },
  { id: 'ivory-vermilion', label: 'Ivory', fullName: 'Ivory Vermilion', swatch: '#e13d1c', bg: '#f8f5ef' },
  { id: 'midnight-gold', label: 'Gold', fullName: 'Midnight Gold', swatch: '#f5c451', bg: '#0a0e1a' },
  { id: 'mint-blueprint', label: 'Mint', fullName: 'Mint Blueprint', swatch: '#047857', bg: '#edf7f3' },
  { id: 'slate-coral', label: 'Coral', fullName: 'Slate Coral', swatch: '#ff6b6b', bg: '#101620' },
  { id: 'tokyo-neon', label: 'Tokyo', fullName: 'Tokyo Neon', swatch: '#f43f8e', bg: '#0c0814' },
  { id: 'sand-espresso', label: 'Sand', fullName: 'Sand Espresso', swatch: '#9a3412', bg: '#f4efe6' },
  { id: 'carbon-lime', label: 'Carbon', fullName: 'Carbon Lime', swatch: '#a3e635', bg: '#0a0c0a' },
];

export const CATEGORIES = [
  { id: 'all', label: 'Wszystkie' },
  { id: 'draggable', label: 'Draggable & Snap' },
  { id: 'inertia', label: 'Inertia & Throw' },
  { id: 'observer', label: 'Observer & Gestures' },
  { id: 'physics2d', label: 'Physics2D' },
  { id: 'physicsprops', label: 'PhysicsProps' },
  { id: 'eases', label: 'CustomEase & EasePack' },
  { id: 'scrollto', label: 'ScrollTo & Nav' },
  { id: 'transitions', label: 'Loaders & Transitions' },
];

export const CATEGORY_LABELS = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));
