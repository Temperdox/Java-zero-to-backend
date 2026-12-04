// Code completion for the exercise editor, in the spirit of IntelliJ IDEA: suggestions for the methods,
// fields and variables in the learner's own files, Java keywords and types, and the everyday members of
// System, Math, String, the wrapper classes and the collections. No library and no server.
//
// Accessibility: the textarea keeps its textbox role and gains aria-autocomplete="list", aria-controls and
// aria-activedescendant, so screen readers announce the highlighted suggestion. Arrow keys move, Enter or
// Tab accepts, Escape closes. Ctrl+Space opens the list on demand.

const KEYWORDS = ('abstract boolean break byte case catch char class continue default do double else enum extends final '
  + 'finally float for if implements import instanceof int interface long new private protected public record return '
  + 'short static super switch this throw throws try var void while yield true false null').split(' ');

const TYPES = ['String', 'Integer', 'Double', 'Long', 'Boolean', 'Character', 'Math', 'System', 'Object', 'StringBuilder',
  'List', 'ArrayList', 'Map', 'HashMap', 'Set', 'HashSet', 'Arrays', 'Collections', 'Optional', 'Exception',
  'RuntimeException', 'IllegalArgumentException', 'IllegalStateException', 'Override'];

// [name, signature shown to the learner, takes arguments?]
const m = (name, sig, args = true) => ({ name, sig, kind: 'method', args });
const f = (name, sig) => ({ name, sig, kind: 'field' });

const MEMBERS = {
  System: [f('out', 'PrintStream'), f('err', 'PrintStream'), f('in', 'InputStream'), m('currentTimeMillis', 'long', false), m('nanoTime', 'long', false), m('lineSeparator', 'String', false)],
  'System.out': [m('println', 'println(x): print, then a new line'), m('print', 'print(x): print, no new line'), m('printf', 'printf(format, args...)')],
  'System.err': [m('println', 'println(x)'), m('print', 'print(x)')],
  Math: [m('abs', 'abs(x)'), m('max', 'max(a, b)'), m('min', 'min(a, b)'), m('pow', 'pow(base, exponent)'), m('sqrt', 'sqrt(x)'),
    m('round', 'round(x)'), m('floor', 'floor(x)'), m('ceil', 'ceil(x)'), m('random', 'random(): 0.0 to 1.0', false), f('PI', 'double'), m('floorDiv', 'floorDiv(a, b)'), m('floorMod', 'floorMod(a, b)')],
  Integer: [m('parseInt', 'parseInt(text)'), m('valueOf', 'valueOf(x)'), m('toString', 'toString(n)'), m('compare', 'compare(a, b)'), f('MAX_VALUE', 'int'), f('MIN_VALUE', 'int')],
  Double: [m('parseDouble', 'parseDouble(text)'), m('valueOf', 'valueOf(x)'), m('compare', 'compare(a, b)'), m('isNaN', 'isNaN(x)'), f('MAX_VALUE', 'double')],
  Long: [m('parseLong', 'parseLong(text)'), m('valueOf', 'valueOf(x)'), f('MAX_VALUE', 'long')],
  Boolean: [m('parseBoolean', 'parseBoolean(text)')],
  Character: [m('isDigit', 'isDigit(c)'), m('isLetter', 'isLetter(c)'), m('isWhitespace', 'isWhitespace(c)'), m('toUpperCase', 'toUpperCase(c)'), m('toLowerCase', 'toLowerCase(c)')],
  String: [m('valueOf', 'valueOf(x)'), m('join', 'join(separator, parts)'), m('format', 'format(format, args...)')],
  Arrays: [m('toString', 'toString(array)'), m('sort', 'sort(array)'), m('asList', 'asList(items...)'), m('fill', 'fill(array, value)'), m('copyOf', 'copyOf(array, length)'), m('stream', 'stream(array)')],
  List: [m('of', 'of(items...)'), m('copyOf', 'copyOf(collection)')],
  Map: [m('of', 'of(k1, v1, ...)'), m('entry', 'entry(k, v)')],
  Set: [m('of', 'of(items...)')],
  Collections: [m('sort', 'sort(list)'), m('reverse', 'reverse(list)'), m('unmodifiableList', 'unmodifiableList(list)'), m('emptyList', 'emptyList()', false), m('max', 'max(collection)'), m('min', 'min(collection)')],
  Optional: [m('of', 'of(value)'), m('ofNullable', 'ofNullable(value)'), m('empty', 'empty()', false)],
  // Instance members by type.
  '#String': [m('length', 'int', false), m('charAt', 'charAt(index)'), m('substring', 'substring(begin, end)'), m('equals', 'equals(other)'),
    m('equalsIgnoreCase', 'equalsIgnoreCase(other)'), m('isEmpty', 'boolean', false), m('isBlank', 'boolean', false), m('toUpperCase', 'String', false), m('toLowerCase', 'String', false),
    m('trim', 'String', false), m('strip', 'String', false), m('split', 'split(regex)'), m('contains', 'contains(text)'), m('indexOf', 'indexOf(text)'),
    m('startsWith', 'startsWith(prefix)'), m('endsWith', 'endsWith(suffix)'), m('replace', 'replace(old, new)'), m('repeat', 'repeat(count)'), m('chars', 'IntStream', false), m('compareTo', 'compareTo(other)'), m('formatted', 'formatted(args...)')],
  '#StringBuilder': [m('append', 'append(x)'), m('insert', 'insert(index, x)'), m('reverse', 'StringBuilder', false), m('toString', 'String', false), m('length', 'int', false), m('setLength', 'setLength(n)'), m('deleteCharAt', 'deleteCharAt(index)')],
  '#List': [m('add', 'add(item)'), m('get', 'get(index)'), m('set', 'set(index, item)'), m('remove', 'remove(index or item)'), m('size', 'int', false), m('isEmpty', 'boolean', false),
    m('contains', 'contains(item)'), m('indexOf', 'indexOf(item)'), m('clear', 'void', false), m('forEach', 'forEach(action)'), m('stream', 'Stream', false), m('sort', 'sort(comparator)'), m('addAll', 'addAll(items)')],
  '#Map': [m('put', 'put(key, value)'), m('get', 'get(key)'), m('getOrDefault', 'getOrDefault(key, fallback)'), m('containsKey', 'containsKey(key)'), m('remove', 'remove(key)'),
    m('size', 'int', false), m('isEmpty', 'boolean', false), m('keySet', 'Set', false), m('values', 'Collection', false), m('entrySet', 'Set', false), m('putIfAbsent', 'putIfAbsent(key, value)'), m('merge', 'merge(key, value, fn)')],
  '#Set': [m('add', 'add(item)'), m('contains', 'contains(item)'), m('remove', 'remove(item)'), m('size', 'int', false), m('isEmpty', 'boolean', false), m('stream', 'Stream', false)],
  '#Optional': [m('isPresent', 'boolean', false), m('isEmpty', 'boolean', false), m('get', 'T', false), m('orElse', 'orElse(fallback)'), m('map', 'map(fn)'), m('ifPresent', 'ifPresent(action)')],
  '#array': [f('length', 'int')],
};
const TYPE_ALIAS = { ArrayList: 'List', LinkedList: 'List', HashMap: 'Map', TreeMap: 'Map', LinkedHashMap: 'Map', HashSet: 'Set', TreeSet: 'Set', LinkedHashSet: 'Set', CharSequence: 'String' };

/** Names declared in the learner's files: classes, methods (with their parameters), fields and variables. */
function scan(sources) {
  const classes = new Map(); // class name -> its members
  const locals = new Map(); // variable name -> type
  for (const code of sources) {
    const clean = code.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"/g, ' ');
    const starts = [...clean.matchAll(/\b(?:class|record|interface|enum)\s+([A-Z]\w*)/g)].map((c) => [c.index, c[1]]);
    for (const [, name] of starts) if (!classes.has(name)) classes.set(name, []);
    const ownerAt = (index) => (starts.filter(([at]) => at < index).pop() || [0, 'Main'])[1];
    if (!starts.length && !classes.has('Main')) classes.set('Main', []);
    for (const d of clean.matchAll(/\b(static\s+)?(?:final\s+)?([A-Za-z_][\w<>,\s\[\]?]*?)\s+([a-z_$][\w$]*)\s*\(([^)]*)\)\s*(?:throws[^{]*)?\{/g)) {
      const [, isStatic, ret, name, params] = d;
      if (['if', 'for', 'while', 'switch', 'catch', 'return', 'new', 'else'].includes(ret.trim()) || ['if', 'for', 'while', 'switch', 'catch'].includes(name)) continue;
      const sig = `${name}(${params.replace(/\s+/g, ' ').trim()}): ${ret.trim()}`;
      classes.get(ownerAt(d.index))?.push({ name, sig, kind: 'method', args: params.trim().length > 0, isStatic: !!isStatic });
      for (const p of params.split(',')) {
        const pm = p.trim().match(/^(?:final\s+)?([\w<>\[\],?\s]+?)\s+([a-z_$][\w$]*)$/);
        if (pm) locals.set(pm[2], pm[1].trim());
      }
    }
    for (const v of clean.matchAll(/\b([A-Z]\w*(?:<[^;=()]*>)?(?:\[\])*|int|long|double|float|boolean|char|byte|short|var)(\[\])*\s+([a-z_$][\w$]*)\s*(?=[=;,):])/g)) {
      locals.set(v[3], v[1] + (v[2] || ''));
    }
  }
  return { classes, locals };
}

function typeKey(type) {
  if (!type) return null;
  if (/\[\]$/.test(type)) return '#array';
  const base = type.replace(/<.*$/, '').trim();
  const name = TYPE_ALIAS[base] || base;
  return MEMBERS[`#${name}`] ? `#${name}` : null;
}

/**
 * Attaches completion to a textarea inside a positioned wrapper.
 * getSources() returns the code of every file the learner can see, for names from other files.
 */
export function attachAutocomplete(ta, wrap, { getSources, announce }) {
  const id = `ac-${Math.random().toString(36).slice(2, 8)}`;
  const list = document.createElement('ul');
  list.className = 'ac-list';
  list.id = id;
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', 'Code suggestions');
  list.hidden = true;
  wrap.append(list);
  ta.setAttribute('aria-autocomplete', 'list');
  ta.setAttribute('aria-controls', id);

  let items = [];
  let active = 0;
  let range = null; // [start, end] of the word being completed
  let suppress = false;

  const close = () => {
    if (list.hidden) return;
    list.hidden = true;
    items = [];
    ta.removeAttribute('aria-activedescendant');
    ta.setAttribute('aria-expanded', 'false');
  };

  function suggestions() {
    if (ta.readOnly || ta.selectionStart !== ta.selectionEnd) return null;
    const pos = ta.selectionStart;
    const before = ta.value.slice(0, pos);
    const line = before.slice(before.lastIndexOf('\n') + 1);
    const inString = ((line.replace(/\\./g, '').match(/"/g) || []).length % 2) === 1;
    const inComment = /\/\//.test(line.replace(/"(?:[^"\\]|\\.)*"/g, '""'));
    if (inString || inComment) return null; // no suggestions inside a string or a comment
    const word = (line.match(/[A-Za-z_$][\w$]*$/) || [''])[0];
    const start = pos - word.length;
    const dotted = line.slice(0, line.length - word.length).match(/([A-Za-z_$][\w$.]*(?:\(\))?)\.\s*$/);
    const { classes, locals } = scan(getSources());
    let pool = [];
    if (dotted) {
      const receiver = dotted[1].replace(/\(\)$/, '');
      if (MEMBERS[receiver]) pool = MEMBERS[receiver];
      else if (classes.has(receiver)) pool = classes.get(receiver).filter((x) => x.isStatic);
      else if (/^[a-z_$]/.test(receiver) && typeKey(locals.get(receiver))) pool = MEMBERS[typeKey(locals.get(receiver))];
      else if (/^[a-z_$]/.test(receiver)) pool = [...MEMBERS['#String'], ...MEMBERS['#List']]; // unknown type: the usual suspects
      else return null;
    } else {
      if (word.length < 2) return null;
      const own = [...classes.values()].flat();
      pool = [
        ...own,
        ...[...locals.keys()].map((n) => ({ name: n, sig: locals.get(n), kind: 'variable' })),
        ...[...classes.keys()].map((n) => ({ name: n, sig: 'your class', kind: 'class' })),
        ...TYPES.map((n) => ({ name: n, sig: 'java.lang / java.util', kind: 'class' })),
        ...KEYWORDS.map((n) => ({ name: n, sig: 'keyword', kind: 'keyword' })),
      ];
    }
    const lower = word.toLowerCase();
    const seen = new Set();
    const found = pool.filter((x) => {
      const key = x.name + x.kind;
      if (seen.has(key) || x.name === word) return false;
      seen.add(key);
      return x.name.toLowerCase().startsWith(lower);
    });
    // Then names that contain the typed text, IntelliJ-style.
    if (lower) {
      for (const x of pool) {
        if (!seen.has(x.name + x.kind + '!') && !x.name.toLowerCase().startsWith(lower) && x.name.toLowerCase().includes(lower)) { found.push(x); seen.add(x.name + x.kind + '!'); }
      }
    }
    return { found: found.slice(0, 8), start, end: pos };
  }

  function caretXY() {
    const style = getComputedStyle(ta);
    const ctx = (caretXY.ctx ||= document.createElement('canvas').getContext('2d'));
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const charW = ctx.measureText('MMMMMMMMMM').width / 10;
    const lineH = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.55;
    const before = ta.value.slice(0, range[0]);
    const lines = before.split('\n');
    const col = lines[lines.length - 1].replace(/\t/g, '    ').length;
    const x = parseFloat(style.paddingLeft) + col * charW - ta.scrollLeft;
    const y = parseFloat(style.paddingTop) + lines.length * lineH - ta.scrollTop;
    return { x, y };
  }

  function render() {
    list.innerHTML = items.map((x, i) => `<li role="option" id="${id}-${i}" aria-selected="${i === active}" class="ac-item ac-${x.kind}">
      <span class="ac-icon" aria-hidden="true">${{ method: 'm', field: 'f', variable: 'v', class: 'C', keyword: 'k' }[x.kind]}</span>
      <span class="ac-name">${x.name.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span>
      <span class="ac-sig">${String(x.sig || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</span></li>`).join('');
    ta.setAttribute('aria-activedescendant', `${id}-${active}`);
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }

  function open(result, announceIt) {
    const wasClosed = list.hidden;
    items = result.found;
    range = [result.start, result.end];
    active = 0;
    if (!items.length) { close(); return; }
    list.hidden = false;
    ta.setAttribute('aria-expanded', 'true');
    render();
    const { x, y } = caretXY();
    const maxX = wrap.clientWidth - Math.min(list.offsetWidth, wrap.clientWidth) - 8;
    list.style.left = `${Math.max(8, Math.min(x, maxX))}px`;
    list.style.top = `${y + 4}px`;
    if ((wasClosed || announceIt) && announce) announce(`${items.length} suggestion${items.length === 1 ? '' : 's'}. Use the arrow keys, then Enter or Tab to insert.`);
  }

  function accept(i = active) {
    const x = items[i];
    if (!x) return;
    const text = x.kind === 'method' ? `${x.name}()` : x.name;
    suppress = true;
    ta.focus();
    ta.setSelectionRange(range[0], ta.selectionStart);
    if (!document.execCommand || !document.execCommand('insertText', false, text)) {
      ta.setRangeText(text, range[0], ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    }
    if (x.kind === 'method' && x.args) ta.setSelectionRange(ta.selectionStart - 1, ta.selectionStart - 1); // caret inside ( )
    suppress = false;
    close();
  }

  ta.addEventListener('input', () => {
    if (suppress) return;
    const r = suggestions();
    if (r) open(r); else close();
  });
  ta.addEventListener('blur', () => setTimeout(close, 120));
  ta.addEventListener('click', close);
  list.addEventListener('mousedown', (e) => {
    const li = e.target.closest('[role="option"]');
    if (!li) return;
    e.preventDefault();
    accept(Number(li.id.split('-').pop()));
  });

  return {
    /** Returns true when the key was used by the suggestion list. */
    handleKey(e) {
      if (e.key === ' ' && e.ctrlKey) {
        const r = suggestions() || (() => { const pos = ta.selectionStart; return { found: [], start: pos, end: pos }; })();
        if (!r.found.length) {
          // Ctrl+Space with nothing typed: everything in scope.
          const { classes, locals } = scan(getSources());
          r.found = [...[...classes.values()].flat(), ...[...locals.keys()].map((n) => ({ name: n, sig: locals.get(n), kind: 'variable' }))].slice(0, 8);
        }
        open(r, true);
        e.preventDefault();
        return true;
      }
      if (list.hidden) return false;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        active = (active + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
        render();
        e.preventDefault();
        return true;
      }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); accept(); return true; }
      if (e.key === 'Escape') { e.preventDefault(); close(); return true; }
      return false;
    },
    close,
  };
}
