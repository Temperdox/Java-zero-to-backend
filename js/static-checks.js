// Source checks that run in the page before the hidden tests.

/** Removes comments, string literals, text blocks and char literals so keyword checks only see code. */
export function stripJava(source) {
  let out = '';
  let i = 0;
  const n = source.length;
  while (i < n) {
    const c = source[i];
    const next = source[i + 1];
    if (c === '/' && next === '/') {
      while (i < n && source[i] !== '\n') i++;
    } else if (c === '/' && next === '*') {
      i += 2;
      while (i < n && !(source[i] === '*' && source[i + 1] === '/')) i++;
      i += 2;
      out += ' ';
    } else if (c === '"' && source.startsWith('"""', i)) {
      i += 3;
      while (i < n && !source.startsWith('"""', i)) i += source[i] === '\\' ? 2 : 1;
      i += 3;
      out += '""';
    } else if (c === '"' || c === "'") {
      const quote = c;
      i++;
      while (i < n && source[i] !== quote && source[i] !== '\n') i += source[i] === '\\' ? 2 : 1;
      i++;
      out += quote + quote;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

/** True if the code (ignoring comments and strings) contains an if statement. */
export function containsIf(source) {
  return /(^|[^\w$])if\s*\(/.test(stripJava(source));
}

/**
 * Checks that the learner created each required variable with the right type, and used it afterward.
 * vars is a list of [type, name]. Returns results for the 'declares-variables' and 'uses-variables' checks.
 */
export function checkVariables(source, vars) {
  const code = stripJava(source);
  const missing = vars.filter(([type, name]) => !new RegExp(String.raw`(^|[^\w$])(final\s+)?${type.replace(/[[\]]/g, '\\$&')}\s+${name}\s*=`).test(code));
  const count = (name) => (code.match(new RegExp(String.raw`(^|[^\w$.])${name}(?![\w$])`, 'g')) || []).length;
  const unused = vars.filter(([, name]) => count(name) < 2);
  return {
    'declares-variables': missing.length
      ? { pass: false, msg: `Create ${missing.map(([t, n]) => `${t} ${n}`).join(', ')}, with exactly that type and name, and give each a value with =.` }
      : { pass: true, msg: '' },
    'uses-variables': unused.length
      ? { pass: false, msg: `Use ${unused.map(([, n]) => n).join(', ')} after creating ${unused.length === 1 ? 'it' : 'them'}: each variable should feed a later calculation or the receipt line.` }
      : { pass: true, msg: '' },
  };
}

/**
 * Returns the body of a method declared in the code (comments and strings already stripped), or null.
 * params, when given, picks an overload by its number of parameters.
 */
export function methodBody(code, name, params) {
  const decl = new RegExp(String.raw`\b${name}\s*\(([^()]*)\)\s*(?:throws\s+[\w.,\s]+)?\{`, 'g');
  for (let m; (m = decl.exec(code));) {
    const count = m[1].trim() ? m[1].split(',').length : 0;
    if (params !== undefined && count !== params) continue;
    let depth = 1;
    let i = m.index + m[0].length;
    const start = i;
    for (; i < code.length && depth > 0; i++) {
      if (code[i] === '{') depth++;
      else if (code[i] === '}') depth--;
    }
    return code.slice(start, i - 1);
  }
  return null;
}

/**
 * Checks that the learner's code uses the constructs a lesson teaches. Each requirement is
 * { id, method?, params?, pattern, msg }: pattern is a regular expression source that must match
 * inside the named method (or anywhere in the learner's files when no method is given).
 */
export function checkRequirements(source, reqs) {
  const code = stripJava(source);
  const results = {};
  for (const r of reqs) {
    const scope = r.method ? methodBody(code, r.method, r.params) : code;
    const pass = scope !== null && new RegExp(r.pattern).test(scope);
    results[r.id] = pass ? { pass: true, msg: '' } : { pass: false, msg: r.msg };
  }
  return results;
}
