// Java syntax colors in the style of IntelliJ IDEA's default dark theme. A small tokenizer, no library:
// keywords, strings, text blocks, chars, numbers, comments, annotations, method declarations and calls,
// and static constants. Colors are in site.css (.tk-*). Output is HTML-escaped.

const KEYWORDS = new Set(('abstract assert boolean break byte case catch char class const continue default do double else enum '
  + 'extends final finally float for goto if implements import instanceof int interface long native new package private '
  + 'protected public return short static strictfp super switch synchronized this throw throws transient try void volatile '
  + 'while var record yield sealed permits true false null').split(' '));

// Words that can come right before a method call, so a name after them is not a declaration.
const NOT_TYPES = new Set(['new', 'return', 'throw', 'else', 'case', 'yield', 'assert', 'do']);

const TOKEN = new RegExp([
  String.raw`(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))`, // 1 comment
  String.raw`("""[\s\S]*?(?:"""|$)|"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)`, // 2 string, text block or char
  String.raw`(@[A-Za-z_]\w*)`, // 3 annotation
  String.raw`(\b(?:0[xX][\da-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)[lLfFdD]?\b)`, // 4 number
  String.raw`([A-Za-z_$][\w$]*)`, // 5 word
].join('|'), 'g');

const escHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const span = (cls, text) => `<span class="tk-${cls}">${escHtml(text)}</span>`;

export function highlightJava(code) {
  let html = '';
  let last = 0;
  let prevWord = ''; // the previous significant token, to tell a method declaration from a call
  let prevIdent = ''; // the previous word, to spot Class.member
  TOKEN.lastIndex = 0;
  for (let m; (m = TOKEN.exec(code));) {
    if (m[0] === '') { TOKEN.lastIndex++; continue; }
    const between = code.slice(last, m.index);
    html += escHtml(between);
    if (/\S/.test(between)) prevWord = between.trim().slice(-1);
    const [text, comment, str, ann, num, word] = m;
    if (comment) html += span('com', text);
    else if (str) html += span('str', text);
    else if (ann) html += span('ann', text);
    else if (num) html += span('num', text);
    else if (word && KEYWORDS.has(word)) html += span('kw', text);
    else if (word) {
      const rest = code.slice(TOKEN.lastIndex);
      const isCall = /^\s*\(/.test(rest);
      if (isCall && /^[\w$>\]]+$/.test(prevWord) && !NOT_TYPES.has(prevWord) && !/^[A-Z]/.test(word)) html += span('fn', text); // declaration
      else if (isCall && /^[a-z_$]/.test(word)) html += span(prevWord === '.' && /^[A-Z]/.test(prevIdent) ? 'scall' : 'call', text); // method call (static: italic)
      else if (prevWord === '.' && /^[A-Z]/.test(prevIdent) && /^[a-z]/.test(word)) html += span('sfield', text); // static field, such as System.out
      else if (/^[A-Z][A-Z\d_]+$/.test(word) && word.length > 1) html += span('const', text);
      else html += escHtml(text);
    }
    if (word) prevIdent = word;
    prevWord = word || text.slice(-1);
    last = TOKEN.lastIndex;
  }
  return html + escHtml(code.slice(last));
}

/** Colors every inline code snippet (code outside a pre block) with the same IntelliJ token colors, now and as pages render. */
export function colorInlineCode(root = document) {
  const paint = (scope) => {
    for (const el of scope.querySelectorAll('code:not([data-hl])')) {
      if (el.closest('pre') || el.children.length) { el.dataset.hl = '0'; continue; }
      el.innerHTML = highlightJava(el.textContent);
      el.dataset.hl = '1';
    }
  };
  paint(root);
  new MutationObserver((records) => {
    for (const r of records) for (const n of r.addedNodes) if (n.nodeType === 1) paint(n.matches?.('code') ? n.parentNode : n);
  }).observe(root.body || root, { childList: true, subtree: true });
}
