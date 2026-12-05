// An exercise: editor, Run, Check (hidden tests), and paid hints.
import { compileAndRun, fetchSource, parseResults, isJavaStarted, startJava, errorText } from './java-runner.js';
import { containsIf, checkVariables, checkRequirements } from './static-checks.js';
import { task as taskState, save, nextHintCost, taskScore, hintPenalty, isRequired } from './store.js';
import { COURSE, pad } from './course.js';
import { esc, announce } from './layout.js';
import { highlightJava } from './highlight.js';
import { attachAutocomplete } from './autocomplete.js';
import { confirmDialog } from './confirm.js';

const draftKey = (m, t, f) => `jzb-code-m${m}-${t}-${f}`;

/** Fetches the starter files (or saved drafts) and the read-only provided files. */
async function loadFiles(moduleId, task) {
  const editable = await Promise.all(task.files.map(async (name) => {
    const starter = await fetchSource(`java/m${pad(moduleId)}/${name}`);
    let code = starter;
    try { code = localStorage.getItem(draftKey(moduleId, task.id, name)) ?? starter; } catch (e) { /* ignore */ }
    return { name, code, starter, readOnly: false };
  }));
  const provided = await Promise.all((task.provided || []).map(async (p) => {
    const path = p.startsWith('common/') ? `java/${p}` : `java/m${pad(moduleId)}/${p}`;
    return { name: p.split('/').pop(), code: await fetchSource(path), readOnly: true };
  }));
  return [...editable, ...provided];
}

/** A plain textarea editor with line numbers, Tab indentation and an escape hatch for keyboard users. */
export function createEditor(container, files, { label, onChange }) {
  const uid = Math.random().toString(36).slice(2, 8);
  let active = 0;
  container.innerHTML = `
    <div class="file-tabs" role="tablist" aria-label="Files for ${esc(label)}">
      ${files.map((f, i) => `<button type="button" role="tab" id="tab-${uid}-${i}" aria-controls="pane-${uid}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
        ${f.readOnly ? '<i class="fa-solid fa-lock" aria-hidden="true"></i>' : '<img class="logo-icon" src="img/favicon.svg" alt="" aria-hidden="true">'} ${esc(f.name)}${f.readOnly ? ' <span class="sr-only">(read only, provided)</span>' : ''}</button>`).join('')}
    </div>
    <div class="editor" id="pane-${uid}" role="tabpanel" aria-labelledby="tab-${uid}-0">
      <div class="gutter" aria-hidden="true"></div>
      <div class="code-wrap">
        <pre class="code-hl" aria-hidden="true"><code></code></pre>
        <textarea class="code-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"
          aria-describedby="help-${uid}"></textarea>
      </div>
      <div class="lock-layer" hidden><div class="lock-modal" role="group" aria-labelledby="lock-h-${uid}">
        <span class="lock-modal-icon" aria-hidden="true"><i class="fa-solid fa-lock"></i></span>
        <p class="lock-modal-title" id="lock-h-${uid}"></p>
        <p class="lock-modal-text"></p>
        <button type="button" class="btn btn-primary btn-small lock-view"><i class="fa-solid fa-eye" aria-hidden="true"></i> View code</button>
      </div></div>
      <button type="button" class="lock-badge" hidden><i class="fa-solid fa-lock" aria-hidden="true"></i> This tab is locked</button>
    </div>
    <p class="editor-help" id="help-${uid}">Tab inserts four spaces, and Backspace in the indentation removes four. Brackets close themselves. Suggestions appear as you type: use the arrow keys, then Enter or Tab to insert one, or press Control and Space to ask for them. To leave the editor with the keyboard, press Escape and then Tab, or use Shift and Tab.</p>`;
  const tabs = [...container.querySelectorAll('[role="tab"]')];
  const pane = container.querySelector('.editor');
  const ta = container.querySelector('textarea');
  const gutter = container.querySelector('.gutter');
  const hl = container.querySelector('.code-hl');
  const hlCode = hl.firstElementChild;
  // The colored copy sits under the transparent textarea and follows its scrolling.
  const syncScroll = () => { gutter.scrollTop = ta.scrollTop; hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; };
  // The editor grows with the code, so the colored copy and the line numbers never drift from the text.
  const fit = () => { ta.style.height = 'auto'; ta.style.height = `${ta.scrollHeight + 2}px`; };
  const paint = () => { hlCode.innerHTML = highlightJava(ta.value) + '\n'; fit(); syncScroll(); };
  let escaped = false;

  // Locked (provided) files: the first time one is opened, the code is blurred behind a short explanation.
  // "View code" clears the blur and leaves a "This tab is locked" button that brings the explanation back.
  const codeWrap = container.querySelector('.code-wrap');
  const lockLayer = container.querySelector('.lock-layer');
  const lockModal = container.querySelector('.lock-modal');
  const lockBadge = container.querySelector('.lock-badge');
  const seenLocked = new Set();
  // The card is position: sticky inside a layer that covers the editor, so the browser keeps it centered in the
  // window while scrolling (no script runs on scroll, so it never lags or jumps) and stops it at the editor's edges.
  // Only its sticky offset is measured, when it opens and when the window is resized.
  // An editor no taller than the window just centers the card in itself, with no sticky behavior.
  const placeModal = () => {
    if (lockLayer.hidden) return;
    lockLayer.classList.toggle('is-centered', pane.offsetHeight <= window.innerHeight);
    const header = document.querySelector('.site-header');
    const headerH = header ? header.offsetHeight : 0;
    const top = Math.max(headerH + 16, (window.innerHeight + headerH - lockModal.offsetHeight) / 2);
    lockModal.style.setProperty('--lock-top', `${Math.round(top)}px`);
  };
  const setLock = (state) => { // 'none', 'modal' or 'badge'
    const wasOpen = !lockLayer.hidden;
    pane.classList.toggle('is-blurred', state === 'modal');
    gutter.inert = state === 'modal';
    codeWrap.inert = state === 'modal';
    lockLayer.hidden = state !== 'modal';
    lockBadge.hidden = state !== 'badge';
    if (state === 'modal') {
      const name = files[active].name;
      lockModal.querySelector('.lock-modal-title').textContent = `${name} is locked`;
      lockModal.querySelector('.lock-modal-text').textContent = `${name} is provided for you. Your code works with it, but it is not part of the exercise, so it is read-only: changes here would not be used when your code is checked. Read it to see the methods and fields you can use.`;
      placeModal();
      if (!wasOpen) window.addEventListener('resize', placeModal);
    } else if (wasOpen) {
      window.removeEventListener('resize', placeModal);
    }
  };
  lockModal.querySelector('.lock-view').addEventListener('click', () => {
    seenLocked.add(active);
    setLock('badge');
    ta.focus();
  });
  lockBadge.addEventListener('click', () => {
    setLock('modal');
    lockModal.querySelector('.lock-view').focus();
  });

  const syncGutter = () => {
    const lines = ta.value.split('\n').length;
    let text = '';
    for (let i = 1; i <= lines; i++) text += i + '\n';
    gutter.textContent = text;
    paint();
  };
  const show = (i) => {
    active = i;
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
    pane.setAttribute('aria-labelledby', tabs[i].id);
    ta.value = files[i].code;
    ta.readOnly = files[i].readOnly;
    ta.setAttribute('aria-label', `${files[i].name}${files[i].readOnly ? ', provided, read only' : ', code editor'}`);
    ta.scrollTop = 0;
    if (typeof ac !== 'undefined') ac.close();
    syncGutter();
    setLock(!files[i].readOnly ? 'none' : seenLocked.has(i) ? 'badge' : 'modal');
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const n = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
        tabs[n].focus();
        show(n);
        e.preventDefault();
      }
    });
  });
  ta.addEventListener('scroll', syncScroll, { passive: true });
  ta.addEventListener('input', () => {
    files[active].code = ta.value;
    syncGutter();
    onChange && onChange(files[active]);
  });
  // Suggestions for the learner's own methods and variables, keywords, and everyday Java methods.
  const ac = attachAutocomplete(ta, container.querySelector('.code-wrap'), { getSources: () => files.map((f) => f.code), announce });
  ta.addEventListener('keydown', (e) => {
    if (ac.handleKey(e)) return;
    if (e.key === 'Escape') { escaped = true; announce('Press Tab to move to the next control.'); return; }
    if (e.key === 'Tab' && !e.shiftKey && !escaped && !ta.readOnly) {
      e.preventDefault();
      insert(INDENT);
      return;
    }
    if (e.key === 'Enter' && !ta.readOnly && !e.ctrlKey && !e.metaKey) {
      const start = ta.selectionStart;
      const lineStart = ta.value.lastIndexOf('\n', start - 1) + 1;
      const line = ta.value.slice(lineStart, start);
      const base = (line.match(/^[ \t]*/) || [''])[0];
      let indent = base;
      if (/[{(\[]\s*$/.test(line)) indent += INDENT;
      e.preventDefault();
      // Between a pair such as {|}, open an indented line and put the closer on its own line below.
      if (ta.selectionStart === ta.selectionEnd && PAIRS[ta.value[start - 1]] === ta.value[start]) {
        insert('\n' + indent + '\n' + base);
        const caret = ta.selectionStart - ('\n' + base).length;
        ta.setSelectionRange(caret, caret);
      } else {
        insert('\n' + indent);
      }
      return;
    }
    if (!ta.readOnly && !e.ctrlKey && !e.metaKey && !e.altKey && handleEditingKey(e)) return;
    escaped = false;
  });

  // Auto-closing brackets, typing over a closer, and Backspace that removes whole indent levels.
  function handleEditingKey(e) {
    const { selectionStart: start, selectionEnd: end, value } = ta;
    if (PAIRS[e.key]) {
      e.preventDefault();
      if (start !== end) {
        // Wrap the selection in the pair and keep it selected.
        const inner = value.slice(start, end);
        insert(e.key + inner + PAIRS[e.key]);
        ta.setSelectionRange(start + 1, start + 1 + inner.length);
        return true;
      }
      // Only close the pair when the next character is not part of a word, as most IDEs do.
      if (/[\w$]/.test(value[start] || '')) { insert(e.key); return true; }
      insert(e.key + PAIRS[e.key]);
      ta.setSelectionRange(start + 1, start + 1);
      return true;
    }
    if (CLOSERS.has(e.key) && start === end && value[start] === e.key) {
      // The closer is already there (it was auto-closed): step over it.
      e.preventDefault();
      ta.setSelectionRange(start + 1, start + 1);
      return true;
    }
    if (e.key === 'Backspace' && start === end && start > 0) {
      // Deleting the opener of an empty pair, such as (|), removes both.
      if (PAIRS[value[start - 1]] && PAIRS[value[start - 1]] === value[start]) {
        e.preventDefault();
        replaceRange(start - 1, start + 1, '');
        return true;
      }
      // In the indentation at the start of a line, remove back to the previous indent level.
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const before = value.slice(lineStart, start);
      if (before.length > 0 && /^ +$/.test(before)) {
        e.preventDefault();
        const remove = before.length % INDENT.length || INDENT.length;
        replaceRange(start - remove, start, '');
        return true;
      }
    }
    return false;
  }

  function replaceRange(from, to, text) {
    ta.setSelectionRange(from, to);
    const ok = text ? document.execCommand && document.execCommand('insertText', false, text) : document.execCommand && document.execCommand('delete');
    if (!ok) {
      ta.setRangeText(text, from, to, 'end');
      ta.dispatchEvent(new Event('input'));
    }
  }
  ta.addEventListener('blur', () => { escaped = false; });

  function insert(text) {
    // execCommand keeps the browser's undo history; fall back to setRangeText.
    if (!document.execCommand || !document.execCommand('insertText', false, text)) {
      ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
    }
  }

  show(0);
  return {
    files,
    refresh() { show(active); },
    focus() { ta.focus(); },
  };
}

const INDENT = '    ';
const PAIRS = { '(': ')', '[': ']', '{': '}' };
const CLOSERS = new Set(Object.values(PAIRS));

function consoleHtml(text, kind) {
  return `<span class="${kind || ''}">${esc(text)}</span>`;
}

const SLOW_MS = 25000;

/** Renders one exercise into container. */
export async function renderExercise(container, { moduleId, task, onPassed, justPassed = false, nextLabel = '', onNext = null }) {
  const t = taskState(moduleId, task.id);
  const required = isRequired('task', moduleId, task.id);
  const files = await loadFiles(moduleId, task);
  const checkIds = Object.keys(task.checks);
  const uid = `${moduleId}-${task.id}`;

  container.className = `panel exercise reveal${t.passed ? ' is-passed' : ''}`;
  container.innerHTML = `
    <h2 id="h-${uid}"><img class="logo-icon" src="img/favicon.svg" alt="" aria-hidden="true"> ${esc(task.title)} ${required ? '<span class="badge badge-redo"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Redo required</span>' : ''}</h2>
    <div class="brief">${task.brief}</div>
    <div class="editor-stage"><div class="editor-host"></div></div>
    <div class="btn-row">
      <button type="button" class="btn btn-run" data-act="run"><i class="fa-solid fa-play" aria-hidden="true"></i> Run</button>
      <button type="button" class="btn btn-primary" data-act="check"><i class="fa-solid fa-list-check" aria-hidden="true"></i> Check</button>
      <button type="button" class="btn btn-danger btn-small" data-act="reset"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Reset code</button>
    </div>
    <p class="status-line" role="status" aria-live="polite"></p>
    <h3 class="sr-only" id="out-${uid}">Program output</h3>
    <pre class="console" tabindex="0" aria-labelledby="out-${uid}">Press Run to compile and run your code. Output appears here.</pre>
    <div class="checks-host"></div>
    <div class="hints-host"></div>`;

  const editor = createEditor(container.querySelector('.editor-host'), files, {
    label: task.title,
    onChange: (f) => {
      if (f.readOnly) return;
      try { localStorage.setItem(draftKey(moduleId, task.id, f.name), f.code); } catch (e) { /* ignore */ }
    },
  });
  const statusEl = container.querySelector('.status-line');
  const out = container.querySelector('.console');
  const btnRun = container.querySelector('[data-act="run"]');
  const btnCheck = container.querySelector('[data-act="check"]');

  const setStatus = (html) => { statusEl.innerHTML = html; };
  const busy = (on) => { btnRun.disabled = on; btnCheck.disabled = on; };

  renderChecks(null);
  renderHints();
  if (justPassed) showPassed();

  /** The big green check over the editor, with the way forward. */
  function showPassed() {
    const stage = container.querySelector('.editor-stage');
    stage.querySelector('.pass-overlay')?.remove();
    const overlay = document.createElement('div');
    overlay.className = 'pass-overlay';
    overlay.setAttribute('role', 'group');
    overlay.setAttribute('aria-labelledby', `pass-${uid}`);
    overlay.innerHTML = `
      <svg class="pass-check" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        <circle cx="60" cy="60" r="54" />
        <path d="M34 62 l18 18 l36 -40" pathLength="100" />
      </svg>
      <p class="pass-title" id="pass-${uid}">All checks passed</p>
      <p class="pass-score">Exercise score: ${taskScore(t)} out of 100.</p>
      <div class="btn-row">
        ${onNext ? `<button type="button" class="btn btn-primary" data-act="next">${esc(nextLabel)} <i class="fa-solid fa-arrow-down" aria-hidden="true"></i></button>` : ''}
        <button type="button" class="btn btn-ghost" data-act="view"><img class="logo-icon" src="img/favicon.svg" alt="" aria-hidden="true"> Back to my code</button>
      </div>`;
    stage.append(overlay);
    const close = () => { overlay.remove(); editor.focus(); };
    overlay.querySelector('[data-act="view"]').addEventListener('click', close);
    overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } });
    overlay.querySelector('[data-act="next"]')?.addEventListener('click', () => { overlay.remove(); onNext(); });
    (overlay.querySelector('[data-act="next"]') || overlay.querySelector('[data-act="view"]')).focus({ preventScroll: true });
  }

  // Warm the Java runtime when the learner reaches an exercise, unless they asked to save data.
  if (!isJavaStarted() && !(navigator.connection && navigator.connection.saveData)) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); startJava().catch(() => {}); }
    });
    io.observe(container);
  }

  async function withSlowNotice(promise, phaseLabel) {
    const firstRun = !isJavaStarted();
    setStatus(`<i class="fa-solid fa-hourglass-half" aria-hidden="true"></i> ${firstRun ? 'Starting Java in your browser. The first start downloads the runtime and can take a minute; later runs are faster.' : phaseLabel}`);
    const timer = setTimeout(() => {
      setStatus(`<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> This is taking longer than usual. If your code contains a loop that never ends, it keeps running. <button type="button" class="btn btn-ghost btn-small" data-act="restart">Restart Java</button> (reloads the page; your code is saved).`);
      const b = statusEl.querySelector('[data-act="restart"]');
      if (b) b.addEventListener('click', () => location.reload());
    }, SLOW_MS);
    try {
      return await promise;
    } finally {
      clearTimeout(timer);
    }
  }

  function learnerSources() {
    return editor.files.map((f) => ({ name: f.name, code: f.code }));
  }

  function showCompileErrors(result, forTests) {
    const testFile = `${task.test}.java`;
    const errorFiles = [...result.compilerOutput.matchAll(/^([\w$]+\.java):\d+: error/gm)].map((m) => m[1]);
    const onlyTests = forTests && errorFiles.length > 0 && errorFiles.every((f) => f === testFile);
    // Variables the learner still has to create show up as "cannot find symbol ... variable name".
    const missingVars = (task.variables || []).map(([, n]) => n)
      .filter((n) => new RegExp(String.raw`symbol:\s+variable ${n}\b`).test(result.compilerOutput));
    const lead = onlyTests
      ? 'Your code compiles, but the checks could not call it. Keep the class names, method names and parameter types from the starter code so the checks can find them.'
      : missingVars.length
        ? `Java cannot find ${missingVars.length === 1 ? 'this variable' : 'these variables'} yet: ${missingVars.join(', ')}. Create each one above the receipt line, with the type and name from the instructions. The messages below shrink as you go.`
        : 'The compiler found something to fix. Each message gives the file, the line number and what it expected. This is useful information, not a judgment.';
    out.innerHTML = consoleHtml(lead + '\n\n', 'err') + consoleHtml(result.compilerOutput.trim());
    setStatus('<i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> Compilation stopped. See the output for the line to change.');
  }

  btnRun.addEventListener('click', async () => {
    busy(true);
    out.textContent = '';
    try {
      const result = await withSlowNotice(compileAndRun({
        sources: learnerSources(),
        mainClass: task.run,
        onPhase: (p) => setStatus(p === 'compiling' ? 'Compiling...' : 'Running...'),
      }), 'Compiling...');
      t.runs += 1;
      save();
      if (!result.compiled) {
        showCompileErrors(result, false);
      } else {
        out.innerHTML = consoleHtml(result.output || '(The program finished without printing anything.)');
        setStatus(`<i class="fa-solid fa-circle-check" aria-hidden="true"></i> Ran in ${(result.ms / 1000).toFixed(1)} s. Press Check when you are ready to run the hidden tests.`);
      }
    } catch (e) {
      out.innerHTML = consoleHtml(await errorText(e), 'err');
      setStatus('Java could not start.');
    } finally {
      busy(false);
    }
  });

  btnCheck.addEventListener('click', async () => {
    busy(true);
    const results = {};
    if (task.noIf) {
      const anyIf = editor.files.filter((f) => !f.readOnly).some((f) => containsIf(f.code));
      results['no-if'] = anyIf ? { pass: false, msg: 'An if statement is still in the code. Replace it with a ternary or a switch expression.' } : { pass: true, msg: '' };
    }
    if (task.requires) {
      Object.assign(results, checkRequirements(editor.files.filter((f) => !f.readOnly).map((f) => f.code).join('\n'), task.requires));
    }
    if (task.variables) {
      Object.assign(results, checkVariables(editor.files.filter((f) => !f.readOnly).map((f) => f.code).join('\n'), task.variables));
    }
    try {
      const [check, test] = await Promise.all([fetchSource('java/common/Check.java'), fetchSource(`java/m${pad(moduleId)}/${task.test}.java`)]);
      const result = await withSlowNotice(compileAndRun({
        sources: [...learnerSources(), { name: 'Check.java', code: check }, { name: `${task.test}.java`, code: test }],
        mainClass: task.test,
        wantResults: true,
        onPhase: (p) => setStatus(p === 'compiling' ? 'Compiling your code with the hidden tests...' : 'Running the hidden tests...'),
      }), 'Compiling your code with the hidden tests...');
      if (!t.passed) { t.checks += 1; t.totalChecks = (t.totalChecks || 0) + 1; }
      if (!result.compiled) {
        showCompileErrors(result, true);
        renderChecks(Object.keys(results).length ? results : null, true);
        save();
        return;
      }
      Object.assign(results, parseResults(result.resultsText));
      out.innerHTML = consoleHtml(result.output ? result.output : 'Hidden tests finished.');
      const allPass = checkIds.every((id) => results[id] && results[id].pass);
      renderChecks(results);
      if (allPass && !t.passed) {
        t.passed = true;
        t.passedAt = new Date().toISOString();
        save();
        container.classList.add('is-passed');
        setStatus(`<i class="fa-solid fa-circle-check" aria-hidden="true"></i> Every check passed. Exercise score: ${taskScore(t)} out of 100.`);
        renderHints();
        onPassed && onPassed();
      } else if (allPass) {
        setStatus('<i class="fa-solid fa-circle-check" aria-hidden="true"></i> Every check still passes.');
        showPassed();
      } else {
        const failed = checkIds.filter((id) => !(results[id] && results[id].pass)).length;
        setStatus(`<i class="fa-solid fa-circle-info" aria-hidden="true"></i> ${failed} of ${checkIds.length} checks need attention. Each one below says what it expected.`);
        save();
      }
    } catch (e) {
      out.innerHTML = consoleHtml(await errorText(e), 'err');
      setStatus('The checks could not run.');
    } finally {
      busy(false);
    }
  });

  container.querySelector('[data-act="reset"]').addEventListener('click', async (e) => {
    if (!await confirmDialog({ opener: e.currentTarget, title: 'Reset your code?', message: 'This replaces your code with the original starter code. Your changes to the editable files will be lost.', confirmLabel: 'Reset code', icon: 'rotate-left', danger: true })) return;
    editor.files.forEach((f) => {
      if (f.readOnly) return;
      f.code = f.starter;
      try { localStorage.removeItem(draftKey(moduleId, task.id, f.name)); } catch (e) { /* ignore */ }
    });
    editor.refresh();
    announce('The starter code has been restored.');
  });

  // partial: only the code-reading checks ran (the code did not compile), so the others show "not run yet".
  function renderChecks(results, partial = false) {
    const host = container.querySelector('.checks-host');
    const items = checkIds.map((id) => {
      if (partial && results && !(id in results)) {
        return `<li><i class="fa-solid fa-circle" aria-hidden="true"></i><span>${esc(task.checks[id])} <span class="sr-only">(not run: the code did not compile)</span></span></li>`;
      }
      const r = results && results[id];
      const icon = !results ? 'fa-circle' : r && r.pass ? 'fa-circle-check' : 'fa-circle-xmark';
      const state = !results ? (t.passed ? 'passed previously' : 'not run yet') : r && r.pass ? 'passed' : 'needs attention';
      const msg = results && r && !r.pass && r.msg ? `<span class="msg">${esc(r.msg)}</span>` : (results && !r ? '<span class="msg">This check did not report a result.</span>' : '');
      return `<li><i class="fa-solid ${t.passed && !results ? 'fa-circle-check' : icon}" aria-hidden="true"></i><span>${esc(task.checks[id])} <span class="sr-only">(${state})</span>${msg}</span></li>`;
    }).join('');
    host.innerHTML = `<h3>Checks</h3><ul class="check-list">${items}</ul>`;
  }

  function renderHints() {
    const host = container.querySelector('.hints-host');
    const used = t.hintsUsed;
    const shown = task.hints.slice(0, used).map((h, i) => `<div class="hint-box"><h4><i class="fa-solid fa-lightbulb" aria-hidden="true"></i> Hint ${i + 1}</h4><p>${esc(h)}</p></div>`).join('');
    let control = '';
    if (t.passed) {
      control = `<p class="hint-cost">Hints used: ${used} of ${task.hints.length}. Exercise score: ${taskScore(t)} out of 100.</p>`;
    } else if (used < task.hints.length) {
      const cost = nextHintCost(used);
      control = `<p class="hint-cost">Hints used: ${used} of ${task.hints.length}. Each hint is more detailed than the last and costs more: the next one removes ${cost} points from this exercise (${hintPenalty(used + 1)} in total).</p>
        <button type="button" class="btn btn-ghost btn-small" data-act="hint"><i class="fa-solid fa-lightbulb" aria-hidden="true"></i> Show hint ${used + 1} (costs ${cost} points)</button>`;
    } else {
      control = `<p class="hint-cost">All ${task.hints.length} hints are shown. This exercise can now score at most ${100 - hintPenalty(used)}.</p>`;
    }
    host.innerHTML = `<h3>Hints</h3>${shown}${control}`;
    const btn = host.querySelector('[data-act="hint"]');
    if (btn) {
      btn.addEventListener('click', () => {
        t.hintsUsed += 1;
        t.totalHints = (t.totalHints || 0) + 1;
        save();
        renderHints();
        const boxes = host.querySelectorAll('.hint-box');
        const last = boxes[boxes.length - 1];
        last.setAttribute('tabindex', '-1');
        last.focus();
      });
    }
  }
}

export { COURSE };
