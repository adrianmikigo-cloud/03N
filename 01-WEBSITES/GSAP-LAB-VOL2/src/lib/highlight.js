const KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'new', 'true', 'false', 'null',
  'if', 'else', 'for', 'of', 'in', 'try', 'catch', 'import', 'from', 'export',
]);

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b(?:gsap|Draggable|InertiaPlugin|Observer|CustomEase|Physics2DPlugin|PhysicsPropsPlugin|RoughEase|SlowMo|ExpoScaleEase|ScrollToPlugin|Math|document|window)\b|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_]\w*\b)/g;

function escHtml(s) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function highlightCode(source) {
  const code = String(source ?? '');
  let out = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out += escHtml(code.slice(last, idx));
    const tok = m[0];
    if (tok.startsWith('//') || tok.startsWith('/*')) {
      out += `<span class="tok-com">${escHtml(tok)}</span>`;
    } else if (tok.startsWith("'") || tok.startsWith('"') || tok.startsWith('`')) {
      out += `<span class="tok-str">${escHtml(tok)}</span>`;
    } else if (/^\d/.test(tok)) {
      out += `<span class="tok-num">${escHtml(tok)}</span>`;
    } else if (KEYWORDS.has(tok)) {
      out += `<span class="tok-kw">${escHtml(tok)}</span>`;
    } else {
      out += `<span class="tok-fn">${escHtml(tok)}</span>`;
    }
    last = idx + tok.length;
  }
  if (last < code.length) out += escHtml(code.slice(last));
  return out;
}
