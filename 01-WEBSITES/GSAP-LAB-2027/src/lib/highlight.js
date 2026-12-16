const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\[\s\S]|[^`])*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b(?:const|let|var|function|return|new|import|from|export|if|else|for|of|in|true|false|null|undefined|async|await)\b|\b(?:gsap|ScrollTrigger|Flip|MotionPathPlugin|MorphSVGPlugin|DrawSVGPlugin|SplitText|ScrambleTextPlugin|TextPlugin|document|window|Math)\b|-?\b\d+(?:\.\d+)?\b)/g;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'new', 'import', 'from',
  'export', 'if', 'else', 'for', 'of', 'in', 'true', 'false', 'null',
  'undefined', 'async', 'await',
]);

const GLOBALS = new Set([
  'gsap', 'ScrollTrigger', 'Flip', 'MotionPathPlugin', 'MorphSVGPlugin',
  'DrawSVGPlugin', 'SplitText', 'ScrambleTextPlugin', 'TextPlugin',
  'document', 'window', 'Math',
]);

export function highlightCode(source) {
  const input = String(source || '');
  let out = '';
  let lastIndex = 0;
  TOKEN_RE.lastIndex = 0;
  let match;
  while ((match = TOKEN_RE.exec(input)) !== null) {
    if (match.index > lastIndex) {
      out += escapeHtml(input.slice(lastIndex, match.index));
    }
    const tok = match[0];
    const safe = escapeHtml(tok);
    if (tok.startsWith('//') || tok.startsWith('/*')) {
      out += `<span class="tok-com">${safe}</span>`;
    } else if (tok.startsWith("'") || tok.startsWith('"') || tok.startsWith('`')) {
      out += `<span class="tok-str">${safe}</span>`;
    } else if (KEYWORDS.has(tok)) {
      out += `<span class="tok-kw">${safe}</span>`;
    } else if (GLOBALS.has(tok)) {
      out += `<span class="tok-fn">${safe}</span>`;
    } else if (/^-?\d/.test(tok)) {
      out += `<span class="tok-num">${safe}</span>`;
    } else {
      out += safe;
    }
    lastIndex = match.index + tok.length;
  }
  if (lastIndex < input.length) {
    out += escapeHtml(input.slice(lastIndex));
  }
  return out;
}
