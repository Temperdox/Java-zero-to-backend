// Capstone: briefing, ApiHandler workspace, live TaskBoard preview, hints, and graded submissions.
import { COURSE, MODULES, loadContent, moduleUrl } from './course.js';
import { initLayout, esc, pictureHtml, preloadPicture, formatMinutes, initReveal, announce } from './layout.js';
import { getState, save, isUnlocked, nextStep, trackTime, capstoneScore, capstoneHintPenalty, bestSubmission, isRequired } from './store.js';
import { createEditor } from './exercise.js';
import { confirmDialog } from './confirm.js';
import { mountCapstoneDevTools, mountCapstoneLockedDevTools } from './dev-tools.js'; // TEMPORARY: remove before launch
import { compileAndRun, runCompiled, fetchSource, parseResults, writeFile, readFile, startJava, isJavaStarted, errorText } from './java-runner.js';

initLayout();
const main = document.getElementById('main');
const meta = MODULES.find((m) => m.capstone);
const state = getState();
const cap = state.capstone;

if (!isUnlocked(13)) {
  const next = nextStep();
  main.innerHTML = `<div class="narrow"><h1>The capstone is not unlocked yet</h1>
    <div class="panel"><p class="locked-note"><i class="fa-solid fa-lock" aria-hidden="true"></i> The capstone uses every earlier module, so it opens when Module 12 is complete.</p>
    <div class="btn-row">${next !== null ? `<a class="btn btn-primary" href="${moduleUrl(next)}">Go to Module ${next} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>` : ''}<a class="btn btn-ghost" href="index.html">Course map</a></div></div></div>`;
  mountCapstoneLockedDevTools(loadContent, MODULES.filter((m) => !m.capstone).map((m) => m.id)); // TEMPORARY: remove before launch
} else {
  preloadPicture(meta.image, '(min-width: 1000px) 960px, 100vw');
  render();
}

async function render() {
  const content = await loadContent(13);
  trackTime((ms) => { cap.timeMs = (cap.timeMs || 0) + ms; });
  const required = isRequired('capstone', 13);
  const deck = COURSE.media.capstoneDeck;
  const totalTests = content.groups.reduce((a, g) => a + Object.keys(g.tests).length, 0);

  main.innerHTML = `
  <div class="narrow">
    <p class="crumbs"><a href="index.html">Course map</a> / Capstone</p>
    <figure class="module-banner"><div class="parallax-layer" data-parallax="0.18">${pictureHtml(meta.image, content.imageAlt, '(min-width: 1000px) 960px, 100vw', 'eager')}</div></figure>
    <p class="ai-label"><i class="fa-solid fa-circle-info" aria-hidden="true"></i>AI-generated illustration.</p>
    <h1>Capstone: build the TaskBoard backend ${required ? '<span class="badge badge-redo"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Redo required</span>' : ''}</h1>
    <p class="meta"><span class="badge">Capstone</span> <span class="badge"><i class="fa-solid fa-clock" aria-hidden="true"></i> About ${formatMinutes(meta.minutes)}</span> <span class="badge"><i class="fa-solid fa-list-check" aria-hidden="true"></i> ${totalTests} hidden tests</span></p>
    ${content.intro}

    <section class="panel reveal" aria-labelledby="brief-h">
      <h2 id="brief-h"><i class="fa-solid fa-person-chalkboard" aria-hidden="true"></i> Step 1: the capstone briefing</h2>
      ${content.briefing}
      ${slidesHtml(COURSE.media.capstoneSlides || [])}
      ${deck ? `<div class="btn-row"><a class="btn btn-primary" href="${esc(deck)}" target="_blank" rel="noopener" id="open-deck"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Open the full briefing deck</a> <span class="hint-cost">Opens in a new tab.</span></div>` : ''}
      <h3>How TaskBoard calls your code</h3>
      <ul>${content.how.map((h) => `<li>${h}</li>`).join('')}</ul>
      <h3>Endpoints</h3>
      <div class="table-scroll"><table class="w3-table data-table">
        <caption>What each endpoint receives and returns</caption>
        <thead><tr><th scope="col">Method</th><th scope="col">Path</th><th scope="col">Sends</th><th scope="col">Returns</th><th scope="col">Revisit</th></tr></thead>
        <tbody>${content.endpoints.map((e) => `<tr><td><code>${e[0]}</code></td><td><code>${esc(e[1])}</code></td><td>${esc(e[2])}</td><td>${esc(e[3])}</td><td>${esc(e[4])}</td></tr>`).join('')}</tbody>
      </table></div>
      <p>${esc(content.tokenRules)}</p>
      <h3>Scoring</h3>
      <p>Submitting runs all ${totalTests} hidden tests in four groups: ${content.groups.map((g) => g.title.toLowerCase()).join(', ')}. You see each group's score and what every failed test expected, but not the test code. You have ${COURSE.capstoneSubmissions} graded submissions and your best one counts. A free practice check runs the happy-path group as often as you like. Capstone hints cost ${COURSE.capstoneHintCosts[0]} points for the first, rising by one point for each hint after it.</p>
      <div id="brief-gate"></div>
    </section>

    <div id="workspace"></div>
  </div>`;
  initReveal(main);
  wireSlides(main);

  const gate = main.querySelector('#brief-gate');
  const renderGate = () => {
    if (cap.briefingDone) { gate.innerHTML = '<p class="sr-only">Briefing reviewed. Code editor unlocked.</p>'; return; } // sighted users see the workspace open
    gate.innerHTML = `<div class="btn-row"><button type="button" class="btn btn-primary" id="brief-done"><img class="logo-icon" src="img/favicon.svg" alt="" aria-hidden="true"> I have reviewed the briefing: open the workspace</button></div>`;
    gate.querySelector('#brief-done').addEventListener('click', () => {
      cap.briefingDone = true;
      save();
      renderGate();
      renderWorkspace(content, true);
    });
  };
  renderGate();
  if (cap.briefingDone) renderWorkspace(content, false);
  mountCapstoneDevTools(content); // TEMPORARY: remove before launch
}

const DRAFT = 'jzb-code-capstone-ApiHandler.java';

async function renderWorkspace(content, focus) {
  const host = main.querySelector('#workspace');
  const starter = await fetchSource('java/m13/ApiHandler.java');
  let code = starter;
  try { code = localStorage.getItem(DRAFT) ?? starter; } catch (e) { /* ignore */ }
  const files = [
    { name: 'ApiHandler.java', code, starter, readOnly: false },
    { name: 'Request.java', code: await fetchSource('java/m13/Request.java'), readOnly: true },
    { name: 'Response.java', code: await fetchSource('java/m13/Response.java'), readOnly: true },
    { name: 'JsonUtil.java', code: await fetchSource('java/common/JsonUtil.java'), readOnly: true },
  ];
  const left = () => COURSE.capstoneSubmissions - cap.submissions.length;

  host.innerHTML = `
    <section class="panel exercise reveal in" aria-labelledby="ws-h">
      <h2 id="ws-h"><img class="logo-icon" src="img/favicon.svg" alt="" aria-hidden="true"> Step 2: write ApiHandler</h2>
      <p>Fill in every <code>TODO</code> in <code>ApiHandler.java</code>. Your code is saved in this browser as you type.</p>
      <div class="editor-host"></div>
      <div class="btn-row">
        <button type="button" class="btn btn-run" data-act="compile"><i class="fa-solid fa-play" aria-hidden="true"></i> Compile</button>
        <button type="button" class="btn btn-ghost" data-act="practice"><i class="fa-solid fa-list-check" aria-hidden="true"></i> Practice check (happy path, free)</button>
        <button type="button" class="btn btn-danger btn-small" data-act="reset"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Reset code</button>
      </div>
      <p class="status-line" role="status" aria-live="polite"></p>
      <pre class="console" tabindex="0" aria-label="Compiler and test output">Compile to check your code, then try it in the TaskBoard preview below.</pre>
    </section>

    <section class="panel reveal in" aria-labelledby="pv-h">
      <h2 id="pv-h"><i class="fa-solid fa-terminal" aria-hidden="true"></i> Step 3: try it in the TaskBoard preview</h2>
      <p>This simulated front end sends real requests to your compiled <code>ApiHandler</code>. Every click replays the session from the start, so it reflects your latest compiled code.</p>
      <div class="browser">
        <div class="browser-bar"><span class="dots" aria-hidden="true"><span></span><span></span><span></span></span><span class="url">taskboard.example/app</span></div>
        <div class="browser-body" id="tb"></div>
      </div>
      <h3>Requests and responses</h3>
      <pre class="tb-log" id="tb-log" tabindex="0" aria-label="Request and response log">No requests yet.</pre>
    </section>

    <section class="panel reveal in" aria-labelledby="hint-h">
      <h2 id="hint-h"><i class="fa-solid fa-lightbulb" aria-hidden="true"></i> Hints</h2>
      <div id="cap-hints"></div>
    </section>

    <section class="panel reveal in" aria-labelledby="sub-h">
      <h2 id="sub-h"><i class="fa-solid fa-flag-checkered" aria-hidden="true"></i> Step 4: submit for grading</h2>
      <p id="sub-left"></p>
      <div class="btn-row"><button type="button" class="btn btn-accent" data-act="submit" aria-describedby="sub-gate"><i class="fa-solid fa-flag-checkered" aria-hidden="true"></i> Submit for grading</button></div>
      <p class="hint-cost" id="sub-gate"></p>
      <div id="sub-results" aria-live="polite"></div>
      <div id="finish"></div>
    </section>`;

  const editor = createEditor(host.querySelector('.editor-host'), files, {
    label: 'the TaskBoard backend',
    onChange: (f) => { if (!f.readOnly) { try { localStorage.setItem(DRAFT, f.code); } catch (e) { /* ignore */ } } },
  });
  const status = host.querySelector('.status-line');
  const out = host.querySelector('.console');
  const buttons = () => host.querySelectorAll('[data-act]');
  const busy = (on) => buttons().forEach((b) => { if (b.dataset.act !== 'submit' || left() > 0) b.disabled = on; });
  const setStatus = (html) => { status.innerHTML = html; };
  if (focus) { const h = host.querySelector('#ws-h'); h.tabIndex = -1; h.focus(); }
  if (!isJavaStarted()) startJava().catch(() => {});

  const sources = () => editor.files.map((f) => ({ name: f.name, code: f.code }));
  let compiled = null; // { code, outDir }

  async function ensureCompiled() {
    const current = editor.files[0].code;
    if (compiled && compiled.code === current) return compiled;
    const driver = await fetchSource('java/m13/SimDriver.java');
    setStatus(`<i class="fa-solid fa-hourglass-half" aria-hidden="true"></i> ${isJavaStarted() ? 'Compiling...' : 'Starting Java in your browser. The first start can take a minute.'}`);
    const r = await compileAndRun({ sources: [...sources(), { name: 'SimDriver.java', code: driver }], compileOnly: true }).catch(async (e) => ({ compiled: false, compilerOutput: await errorText(e) }));
    if (!r.compiled) {
      out.innerHTML = `<span class="err">The compiler found something to fix. Each message gives the file, the line number and what it expected.\n\n</span>${esc(r.compilerOutput.trim())}`;
      setStatus('<i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> Compilation stopped. See the output for the line to change.');
      compiled = null;
      return null;
    }
    compiled = { code: current, outDir: r.outDir };
    if (!cap.compiledOnce) { cap.compiledOnce = true; save(); renderSubmissions(); }
    out.textContent = 'Compiled successfully.';
    setStatus('<i class="fa-solid fa-circle-check" aria-hidden="true"></i> Compiled. Try the preview, run the practice check, or submit.');
    return compiled;
  }

  host.querySelector('[data-act="compile"]').addEventListener('click', async () => {
    busy(true);
    try { compiled = null; await ensureCompiled(); } finally { busy(false); }
  });

  host.querySelector('[data-act="reset"]').addEventListener('click', async (e) => {
    if (!await confirmDialog({ opener: e.currentTarget, title: 'Reset ApiHandler.java?', message: 'This replaces ApiHandler.java with the original starter code. Your changes will be lost.', confirmLabel: 'Reset code', icon: 'rotate-left', danger: true })) return;
    editor.files[0].code = editor.files[0].starter;
    try { localStorage.removeItem(DRAFT); } catch (e) { /* ignore */ }
    editor.refresh();
    announce('The starter code has been restored.');
  });

  async function runTests(onlyGroup) {
    const [check, tests] = await Promise.all([fetchSource('java/common/Check.java'), fetchSource('java/m13/CapstoneTests.java')]);
    setStatus(`<i class="fa-solid fa-hourglass-half" aria-hidden="true"></i> ${isJavaStarted() ? 'Running the hidden tests...' : 'Starting Java in your browser. The first start can take a minute.'}`);
    const r = await compileAndRun({ sources: [...sources(), { name: 'Check.java', code: check }, { name: 'CapstoneTests.java', code: tests }], mainClass: 'CapstoneTests', wantResults: true });
    if (!r.compiled) {
      const onlyTests = [...r.compilerOutput.matchAll(/^([\w$]+\.java):\d+: error/gm)].every((m) => m[1] === 'CapstoneTests.java');
      out.innerHTML = `<span class="err">${onlyTests ? 'Your code compiles, but the tests could not call it. Keep the constructor ApiHandler(String, LongSupplier), handle(Request), storedCredential(String) and TOKEN_LIFETIME_SECONDS from the starter.' : 'The compiler found something to fix. Each message gives the file, the line number and what it expected.'}\n\n</span>${esc(r.compilerOutput.trim())}`;
      setStatus('<i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> Compilation stopped, so no tests ran.');
      return null;
    }
    const results = parseResults(r.resultsText);
    const groups = content.groups.filter((g) => !onlyGroup || g.id === onlyGroup).map((g) => {
      const ids = Object.keys(g.tests);
      const passed = ids.filter((id) => results[id] && results[id].pass).length;
      return { id: g.id, title: g.title, passed, total: ids.length, failures: ids.filter((id) => !(results[id] && results[id].pass)).map((id) => ({ id, label: g.tests[id], msg: results[id] ? results[id].msg : 'This test did not report a result.' })) };
    });
    out.textContent = r.output ? r.output : 'Tests finished.';
    return groups;
  }

  function groupsHtml(groups) {
    return groups.map((g) => {
      const revisit = content.groups.find((x) => x.id === g.id).modules.map((m) => `<a href="${moduleUrl(m)}">Module ${m}</a>`).join(', ');
      return `<div class="hint-box"><h4>${esc(g.title)}: ${g.passed} of ${g.total} passed</h4>
        <div class="progress" role="img" aria-label="${g.passed} of ${g.total} passed"><span style="width:${Math.round((g.passed / g.total) * 100)}%"></span></div>
        ${g.failures.length ? `<ul class="check-list">${g.failures.map((f) => `<li><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i><span>${esc(f.label)}<span class="msg">${esc(f.msg)}</span></span></li>`).join('')}</ul><p class="hint-cost">To review this area, revisit ${revisit}.</p>` : '<p><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Every test in this group passed.</p>'}
      </div>`;
    }).join('');
  }

  host.querySelector('[data-act="practice"]').addEventListener('click', async () => {
    busy(true);
    try {
      const groups = await runTests('happy');
      if (groups) {
        cap.practiceRuns = (cap.practiceRuns || 0) + 1;
        save();
        renderSubmissions();
        host.querySelector('#sub-results').innerHTML = `<h3>Practice check (not graded)</h3>${groupsHtml(groups)}`;
        setStatus(`<i class="fa-solid fa-circle-info" aria-hidden="true"></i> Practice check finished: ${groups[0].passed} of ${groups[0].total} happy-path tests passed.`);
      }
    } catch (e) {
      out.textContent = await errorText(e);
    } finally { busy(false); }
  });

  function renderSubmissions() {
    const n = left();
    host.querySelector('#sub-left').innerHTML = n > 0
      ? `You have <strong>${n} of ${COURSE.capstoneSubmissions}</strong> graded submissions left. Your best submission counts, minus hint costs.`
      : 'You have used every graded submission. Your best one counts.';
    // Grading opens once the code has been compiled or practice-checked at least once, so it cannot be used by accident.
    const tried = cap.compiledOnce || (cap.practiceRuns || 0) > 0 || cap.submissions.length > 0;
    host.querySelector('[data-act="submit"]').disabled = n <= 0 || !tried;
    host.querySelector('#sub-gate').textContent = n > 0 && !tried ? 'Compile your code or run the practice check once to turn on grading.' : '';
    const best = bestSubmission();
    const fin = host.querySelector('#finish');
    if (best) {
      fin.innerHTML = `<div class="panel panel-tight" style="background:var(--surface-2)"><p>Best submission: <strong>${best.passed} of ${best.total} tests (${best.pct} percent)</strong>. Hint costs: ${capstoneHintPenalty(cap.hints.length)} points. Capstone score: <strong>${capstoneScore()} out of 100</strong>.</p>
        <div class="btn-row"><button type="button" class="btn btn-primary" id="finish-btn"><i class="fa-solid fa-award" aria-hidden="true"></i> Finish the capstone and see my results</button></div></div>`;
      fin.querySelector('#finish-btn').addEventListener('click', async (e) => {
        if (n > 0 && best.pct < 100 && !await confirmDialog({ opener: e.currentTarget, title: 'Finish the capstone now?', message: `You still have ${n} graded submission${n === 1 ? '' : 's'} left. Finishing now locks in a capstone score of ${capstoneScore()} out of 100.`, confirmLabel: 'Finish now', cancelLabel: 'Keep working', icon: 'award' })) return;
        cap.completedAt = new Date().toISOString();
        save();
        location.href = 'results.html';
      });
    }
  }
  renderSubmissions();

  host.querySelector('[data-act="submit"]').addEventListener('click', async (e) => {
    if (left() <= 0) return;
    const n = left();
    if (!await confirmDialog({ opener: e.currentTarget, title: 'Submit for grading?', message: `This runs all ${content.groups.reduce((a, g) => a + Object.keys(g.tests).length, 0)} hidden tests and uses 1 of your ${n} remaining graded submission${n === 1 ? '' : 's'}. Your best submission counts.`, confirmLabel: 'Submit for grading', cancelLabel: 'Not yet', icon: 'flag-checkered' })) return;
    busy(true);
    try {
      const groups = await runTests(null);
      if (!groups) return; // compile errors do not use up a submission
      const passed = groups.reduce((a, g) => a + g.passed, 0);
      const total = groups.reduce((a, g) => a + g.total, 0);
      cap.submissions.push({ at: new Date().toISOString(), passed, total, pct: Math.round((passed / total) * 100), groups: groups.map(({ id, title, passed: p, total: t }) => ({ id, title, passed: p, total: t })) });
      save();
      host.querySelector('#sub-results').innerHTML = `<h3>Submission ${cap.submissions.length}: ${passed} of ${total} tests passed</h3>${groupsHtml(groups)}`;
      setStatus(`<i class="fa-solid fa-circle-info" aria-hidden="true"></i> Submission graded: ${passed} of ${total} tests passed.`);
      renderSubmissions();
      host.querySelector('#sub-results h3').setAttribute('tabindex', '-1');
      host.querySelector('#sub-results h3').focus();
    } catch (e) {
      out.textContent = await errorText(e);
    } finally { busy(false); renderSubmissions(); }
  });

  renderHints();
  function renderHints() {
    const box = host.querySelector('#cap-hints');
    const opened = cap.hints;
    const nextCost = COURSE.capstoneHintCosts[opened.length];
    box.innerHTML = `<p class="hint-cost">Hints opened: ${opened.length} of ${content.hints.length}, costing ${capstoneHintPenalty(opened.length)} points so far. ${nextCost ? `The next hint you open costs ${nextCost} points.` : ''}</p>
      ${content.groups.map((g) => `<h3>${esc(g.title)}</h3>${content.hints.map((h, i) => h.group !== g.id ? '' : opened.includes(i)
        ? `<div class="hint-box"><p style="margin:0">${esc(h.text)}</p></div>`
        : `<button type="button" class="btn btn-ghost btn-small" data-hint="${i}" style="margin:4px 8px 4px 0"><i class="fa-solid fa-lightbulb" aria-hidden="true"></i> Show a ${esc(g.title.toLowerCase())} hint (costs ${nextCost} points)</button>`).join('')}`).join('')}`;
    box.querySelectorAll('[data-hint]').forEach((b) => b.addEventListener('click', () => {
      cap.hints.push(Number(b.dataset.hint));
      save();
      renderHints();
      renderSubmissions();
      announce('Hint shown.');
    }));
  }

  // ----- TaskBoard preview -----
  const session = { start: Math.floor(Date.now() / 1000), requests: [], token: '', user: '', tasks: [], view: 'signup', message: '' };
  const tb = host.querySelector('#tb');
  const log = host.querySelector('#tb-log');
  const b64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
  const unb64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));

  async function send(method, path, body) {
    busy(true);
    try {
      const c = await ensureCompiled();
      if (!c) { session.message = 'Fix the compile errors above, then try again.'; drawPreview(); return null; }
      session.requests.push([method, path, session.token, body || '']);
      // /str/ holds files written from JavaScript; Java reads them like any file.
      writeFile('/str/taskboard-req.txt', session.requests.map((r) => r.map(b64).join(' ')).join('\n'));
      setStatus(`<i class="fa-solid fa-hourglass-half" aria-hidden="true"></i> Sending ${method} ${esc(path)} to your handler...`);
      await runCompiled({ outDir: c.outDir, mainClass: 'SimDriver', args: ['/str/taskboard-req.txt', `${c.outDir}res.txt`, String(session.start)] });
      const lines = (await readFile(`${c.outDir}res.txt`)).trim().split('\n');
      const [status, body64] = lines[lines.length - 1].split(' ');
      const res = { status: Number(status), body: unb64(body64 || '') };
      log.textContent = session.requests.map((r, i) => {
        const [s, b] = (lines[i] || '').split(' ');
        return `${r[0]} ${r[1]}${r[2] ? '  (with token)' : ''}${r[3] ? '\n  body: ' + r[3] : ''}\n  -> ${s} ${b ? unb64(b) : ''}`;
      }).join('\n\n');
      log.scrollTop = log.scrollHeight;
      setStatus(`<i class="fa-solid fa-circle-info" aria-hidden="true"></i> ${method} ${esc(path)} returned ${res.status}.`);
      return res;
    } catch (e) {
      session.message = `The preview could not run: ${await errorText(e)}`;
      drawPreview();
      return null;
    } finally { busy(false); }
  }

  const readJson = (text) => { try { return JSON.parse(text); } catch (e) { return null; } };

  function drawPreview() {
    const msg = session.message ? `<p role="alert" style="font-weight:600">${esc(session.message)}</p>` : '';
    if (!session.token) {
      const isSignup = session.view === 'signup';
      tb.innerHTML = `<h3>${isSignup ? 'Create your TaskBoard account' : 'Log in to TaskBoard'}</h3>${msg}
        <form id="tb-auth"><label for="tb-user">Username</label><input type="text" id="tb-user" autocomplete="off" required>
        <label for="tb-pass">Password${isSignup ? ' (at least 8 characters)' : ''}</label><input type="password" id="tb-pass" autocomplete="off" required>
        <p class="hint-cost" style="color:#3A4A4E">Use made-up practice values, never a real password.</p>
        <div class="btn-row"><button class="btn btn-primary btn-small" type="submit">${isSignup ? 'Sign up' : 'Log in'}</button>
        <button class="btn btn-ghost btn-small" type="button" id="tb-switch">${isSignup ? 'I have an account: log in' : 'Create an account instead'}</button></div></form>`;
      tb.querySelector('#tb-switch').addEventListener('click', () => { session.view = isSignup ? 'login' : 'signup'; session.message = ''; drawPreview(); });
      tb.querySelector('#tb-auth').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = tb.querySelector('#tb-user').value;
        const password = tb.querySelector('#tb-pass').value;
        const body = JSON.stringify({ username, password });
        const res = await send('POST', isSignup ? '/register' : '/login', body);
        if (!res) return;
        const data = readJson(res.body) || {};
        if (isSignup) {
          session.message = res.status === 201 ? 'Account created. You can log in now.' : `Sign up failed (${res.status}): ${data.error || res.body}`;
          if (res.status === 201) session.view = 'login';
        } else if (res.status === 200 && data.token) {
          session.token = data.token;
          session.user = username;
          session.message = '';
          await refreshTasks();
          return;
        } else {
          session.message = `Log in failed (${res.status}): ${data.error || res.body}`;
        }
        drawPreview();
      });
      return;
    }
    tb.innerHTML = `<h3>${esc(session.user)}'s tasks</h3>${msg}
      <ul class="tb-tasks">${session.tasks.length ? session.tasks.map((t) => `<li><span>${esc(t.title)}</span><button type="button" class="btn btn-ghost btn-small" data-del="${esc(t.id)}" aria-label="Delete task: ${esc(t.title)}">Delete</button></li>`).join('') : '<li>No tasks yet.</li>'}</ul>
      <form id="tb-add"><label for="tb-title">New task</label><input type="text" id="tb-title" autocomplete="off">
      <div class="btn-row"><button class="btn btn-primary btn-small" type="submit">Add task</button><button class="btn btn-ghost btn-small" type="button" id="tb-out">Log out</button></div></form>`;
    tb.querySelector('#tb-add').addEventListener('submit', async (e) => {
      e.preventDefault();
      const res = await send('POST', '/tasks', JSON.stringify({ title: tb.querySelector('#tb-title').value }));
      if (!res) return;
      const data = readJson(res.body) || {};
      session.message = res.status === 201 ? '' : `Adding failed (${res.status}): ${data.error || res.body}`;
      await refreshTasks();
    });
    tb.querySelector('#tb-out').addEventListener('click', () => { session.token = ''; session.user = ''; session.tasks = []; session.view = 'login'; session.message = ''; drawPreview(); });
    tb.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      const res = await send('DELETE', `/tasks/${b.dataset.del}`, '');
      if (!res) return;
      session.message = res.status === 204 ? '' : `Delete failed (${res.status}): ${(readJson(res.body) || {}).error || res.body}`;
      await refreshTasks();
    }));
  }

  async function refreshTasks() {
    const res = await send('GET', '/tasks', '');
    if (res && res.status === 200) {
      const data = readJson(res.body);
      session.tasks = Array.isArray(data) ? data : [];
      if (!Array.isArray(data)) session.message = 'GET /tasks did not return a JSON array.';
    } else if (res) {
      session.message = `Loading tasks failed (${res.status}): ${(readJson(res.body) || {}).error || res.body}`;
    }
    drawPreview();
  }

  drawPreview();
}

// ----- Briefing slides (COURSE.media.capstoneSlides) -----
function slidesHtml(slides) {
  if (!slides.length) {
    return `<div class="video-frame" style="aspect-ratio:16/9" role="note"><div><i class="fa-solid fa-person-chalkboard placeholder-icon" aria-hidden="true"></i>
      <p><strong>Briefing slides will appear here.</strong> Until they are published, the summary below has everything you need.</p></div></div>`;
  }
  // Screen readers get a button that opens every slide's text at once, so they need not step through the viewer.
  // Both stay visually hidden; the button appears if a keyboard user tabs to it.
  const transcript = slides.some((sl) => sl.text) ? `<button type="button" class="btn btn-primary btn-small sr-focusable" id="transcript-btn" aria-expanded="false" aria-controls="slides-transcript">Read the full transcript of all ${slides.length} slides</button>
    <div id="slides-transcript" class="sr-only" tabindex="-1" role="region" aria-label="Transcript of the briefing slides" hidden>
      ${slides.map((sl, i) => `<h3>Slide ${i + 1}: ${esc(sl.title || '')}</h3><p>${esc(sl.text || '')}</p>`).join('')}
      <p>End of the transcript.</p>
    </div>` : '';
  return `<div class="slides" data-count="${slides.length}">
    ${transcript}
    <p class="ai-label" id="slide-label" aria-live="polite">Slide 1 of ${slides.length}: ${esc(slides[0].title || '')}</p>
    <div class="slide-stage">
      ${slides.map((sl, i) => `<figure class="slide" data-i="${i}" ${i ? 'hidden' : ''}>
        <img src="${esc(sl.src)}" alt="Slide ${i + 1}: ${esc(sl.title || '')}" loading="${i ? 'lazy' : 'eager'}" decoding="async">
      </figure>`).join('')}
      ${slides.length > 1 ? `<div class="slide-dots" role="group" aria-label="Go to a slide">${slides.map((sl, i) => `<button type="button" class="slide-dot" data-go="${i}" aria-label="Slide ${i + 1}: ${esc(sl.title || '')}" ${i ? '' : 'aria-current="true"'}><span></span></button>`).join('')}</div>` : ''}
    </div>
    <p class="ai-label slide-ai"><i class="fa-solid fa-circle-info" aria-hidden="true"></i>Slides are AI-generated.</p>
    ${slides.length > 1 ? `<div class="slide-nav" role="group" aria-label="Slide controls">
      <button type="button" class="btn btn-primary btn-small" data-slide="-1" disabled><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Previous slide</button>
      <button type="button" class="btn btn-primary btn-small" data-slide="1">Next slide <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
    </div>` : ''}
    ${slides.map((sl, i) => (sl.text ? `<details class="deeper slide-text" data-i="${i}" ${i ? 'hidden' : ''}><summary>Slide text</summary><p>${esc(sl.text)}</p></details>` : '')).join('')}
  </div>`;
}

function wireSlides(root) {
  const box = root.querySelector('.slides');
  if (!box) return;
  const slides = COURSE.media.capstoneSlides;
  const figs = [...box.querySelectorAll('.slide')];
  const label = box.querySelector('#slide-label');
  const dots = [...box.querySelectorAll('.slide-dot')];
  const tBtn = box.querySelector('#transcript-btn');
  if (tBtn) {
    const tBox = box.querySelector('#slides-transcript');
    tBtn.addEventListener('click', () => {
      const open = tBox.hidden;
      tBox.hidden = !open;
      tBtn.setAttribute('aria-expanded', String(open));
      tBtn.textContent = open ? 'Hide the slide transcript' : `Read the full transcript of all ${figs.length} slides`;
      if (open) tBox.focus();
    });
  }
  let at = 0;
  // Slides load lazily but ahead of time: the two after the current slide and the one before it are fetched and
  // decoded in the background, and a slide is only swapped in once its image is decoded, so nothing flickers.
  const imgs = figs.map((f) => f.querySelector('img'));
  const ready = (i) => {
    const img = imgs[i];
    if (!img) return Promise.resolve();
    img.loading = 'eager';
    return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
  };
  const warm = () => [at + 1, at + 2, at - 1].filter((i) => i >= 0 && i < imgs.length).forEach(ready);
  let shown = 0;
  let token = 0;
  const goTo = (n) => {
    at = Math.min(figs.length - 1, Math.max(0, n));
    const mine = ++token;
    ready(at).then(() => {
      if (mine !== token) return; // a later click won; it will swap in its own slide
      figs[shown].hidden = true;
      figs[at].hidden = false;
      shown = at;
      warm();
    });
    dots.forEach((d, i) => { if (i === at) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    box.querySelectorAll('.slide-text').forEach((t) => { t.hidden = Number(t.dataset.i) !== at; });
    label.textContent = `Slide ${at + 1} of ${figs.length}: ${slides[at].title || ''}`;
    box.querySelector('[data-slide="-1"]').disabled = at === 0;
    box.querySelector('[data-slide="1"]').disabled = at === figs.length - 1;
  };
  box.querySelectorAll('[data-slide]').forEach((b) => b.addEventListener('click', () => goTo(at + Number(b.dataset.slide))));
  dots.forEach((d) => d.addEventListener('click', () => goTo(Number(d.dataset.go))));
  // Start warming the next slides once the page has settled.
  const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 300));
  idle(() => ready(0).then(warm));
}
