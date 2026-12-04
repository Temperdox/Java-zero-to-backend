// Results: final grade, statistics, certificate (70 percent or more) or a focused retake plan.
import { COURSE, MODULES, moduleUrl, loadContent } from './course.js';
import { initLayout, esc, formatDuration, announce } from './layout.js';
import { getState, save, gradeReport, readyToGrade, finishAttempt, isRequirementDone, nextStep, completedCount, lastResult } from './store.js';
import { drawCertificate, downloadPdf, verificationCode, newCertificateId } from './certificate.js';

initLayout();
const main = document.getElementById('main');
const state = getState();

// Grade a finished attempt exactly once.
if (readyToGrade() && state.gradedAttempt !== state.attempt) {
  const attempt = state.attempt;
  finishAttempt();
  state.gradedAttempt = attempt;
  save();
}
// Exercise titles for the retake list, keyed "module:task".
const taskTitles = {};
if (state.remediation) {
  await Promise.all(MODULES.filter((m) => !m.capstone).map(async (m) => {
    try { (await loadContent(m.id)).tasks.forEach((t) => { taskTitles[`${m.id}:${t.id}`] = t.title; }); } catch (e) { /* fall back to ids */ }
  }));
}
render();

function render() {
  const last = lastResult();
  if (!last) return renderInProgress();
  if (last.passed) return renderPassed();
  return renderRetake(last);
}

function renderInProgress() {
  const done = completedCount();
  const next = nextStep();
  main.innerHTML = `<div class="narrow">
    <h1>Results and certificate</h1>
    <div class="panel">
      <p>Your final grade, statistics and certificate appear here when you finish every module and the capstone.</p>
      <p><strong>${done} of ${MODULES.length}</strong> complete.</p>
      <div class="progress" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="${MODULES.length}" aria-valuenow="${done}"><span style="width:${Math.round((done / MODULES.length) * 100)}%"></span></div>
      ${next !== null ? `<div class="btn-row"><a class="btn btn-primary" href="${moduleUrl(next)}">Continue with ${next === 13 ? 'the capstone' : 'Module ' + next} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a></div>` : ''}
    </div>
    ${statsHtml(gradeReport(), false)}
    ${verifyHtml()}
  </div>`;
  wireVerify();
}

function ring(grade) {
  return `<div class="score-ring" style="--pct:${grade}" role="img" aria-label="Final grade ${grade} percent"><div>${grade}%<small>final grade</small></div></div>`;
}

function renderRetake(last) {
  const req = state.remediation ? state.remediation.required : [];
  const label = (r) => {
    if (r.type === 'capstone') return 'Capstone: the TaskBoard backend';
    const m = MODULES.find((x) => x.id === r.module);
    const title = (taskTitles[`${r.module}:${r.task}`] || r.task).replace(/^Exercise( \d+)?: /i, '').replace(/^./, (c) => c.toUpperCase());
    return r.type === 'quiz' ? `Module ${r.module} (${m.short}): quiz` : `Module ${r.module} (${m.short}): exercise "${title}"`;
  };
  const remaining = req.filter((r) => !isRequirementDone(r)).length;
  main.innerHTML = `<div class="narrow">
    <h1 class="results-title">Your results</h1>
    <div class="panel w3-row" style="display:flex;flex-wrap:wrap;gap:24px;align-items:center">
      ${ring(last.grade)}
      <div style="flex:1;min-width:240px">
        <h2 style="margin-top:0">Not yet: one focused retake to go</h2>
        <p>Attempt ${last.attempt} scored ${last.grade} percent, and a certificate needs ${COURSE.passMark}. Every score below ${COURSE.passMark} points to a topic that needs more practice, so those items are reset below. Everything else keeps its score, and you can now revisit any module freely.</p>
        <p>Many developers learn the most from exactly this kind of second pass. Errors and low scores are information about where to focus, not a verdict.</p>
      </div>
    </div>
    <section class="panel" aria-labelledby="redo-h">
      <h2 id="redo-h">Items to redo (${remaining} remaining)</h2>
      <ul class="check-list">${req.map((r) => `<li><i class="fa-solid ${isRequirementDone(r) ? 'fa-circle-check' : 'fa-rotate-left'}" aria-hidden="true"></i>
        <span><a href="${moduleUrl(r.module)}">${esc(label(r))}</a> <span class="sr-only">${isRequirementDone(r) ? '(done)' : '(to do)'}</span></span></li>`).join('')}</ul>
      ${remaining === 0 && !state.capstone.completedAt ? '<p>Finish the capstone to be graded again.</p>' : ''}
      ${remaining > 0 ? `<div class="btn-row"><a class="btn btn-primary" href="${moduleUrl(req.find((r) => !isRequirementDone(r)).module)}">Start the next item <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a></div>` : ''}
    </section>
    ${statsHtml(gradeReport(), true)}
    ${historyHtml()}
  </div>`;
}

function renderPassed() {
  const report = gradeReport();
  const cert = state.certificate;
  main.innerHTML = `<div class="narrow">
    <h1 class="results-title">Congratulations: course complete</h1>
    <div class="panel" style="display:flex;flex-wrap:wrap;gap:24px;align-items:center">
      ${ring(report.grade)}
      <div style="flex:1;min-width:240px">
        <h2 style="margin-top:0">You passed ${esc(COURSE.title)}</h2>
        <p>You built and secured a working backend in Java, from your first println to signed tokens and salted password hashes. Enter your name to create your certificate of completion.</p>
      </div>
    </div>

    <section class="panel" aria-labelledby="cert-h">
      <h2 id="cert-h"><i class="fa-solid fa-certificate" aria-hidden="true"></i> Your certificate</h2>
      <form id="cert-form" class="field" novalidate>
        <label for="cert-name">Your name, as it should appear on the certificate</label>
        <input type="text" id="cert-name" autocomplete="name" maxlength="60" value="${esc(state.name || '')}" aria-describedby="cert-help cert-err">
        <p class="help" id="cert-help">2 to 60 characters. It is saved only in this browser.</p>
        <p class="error-text" id="cert-err" role="alert"></p>
        <div class="btn-row"><button class="btn btn-primary" type="submit"><i class="fa-solid fa-certificate" aria-hidden="true"></i> Create my certificate</button></div>
      </form>
      <div id="cert-out" ${cert ? '' : 'hidden'}>
        <canvas class="cert-preview" width="2000" height="1414" role="img" aria-label=""></canvas>
        <p id="cert-meta"></p>
        <div class="btn-row"><button class="btn btn-primary" type="button" id="cert-pdf"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i> Download certificate (PDF)</button></div>
        <p class="status-line" role="status" aria-live="polite" id="cert-status"></p>
      </div>
    </section>
    ${statsHtml(report, false)}
    ${historyHtml()}
    ${verifyHtml()}
  </div>`;

  const form = main.querySelector('#cert-form');
  const input = main.querySelector('#cert-name');
  const err = main.querySelector('#cert-err');
  const out = main.querySelector('#cert-out');
  const canvas = main.querySelector('canvas');

  async function show() {
    const c = state.certificate;
    await document.fonts?.ready;
    drawCertificate(canvas, c, report);
    canvas.setAttribute('aria-label', `Certificate of completion for ${c.name}, ${COURSE.title}, final grade ${c.grade} percent, issued ${c.date}, certificate ID ${c.id}, verification code ${c.code}.`);
    main.querySelector('#cert-meta').innerHTML = `Certificate ID <strong>${esc(c.id)}</strong> · Verification code <strong>${esc(c.code)}</strong> · Issued ${esc(c.date)}`;
    out.hidden = false;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = input.value.trim().replace(/\s+/g, ' ');
    if (name.length < 2 || name.length > 60) {
      err.textContent = 'Please enter between 2 and 60 characters.';
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    err.textContent = '';
    input.removeAttribute('aria-invalid');
    state.name = name;
    const prev = state.certificate;
    const date = prev && prev.grade === report.grade ? prev.date : new Date().toISOString().slice(0, 10);
    const id = prev ? prev.id : newCertificateId();
    state.certificate = { name, grade: report.grade, date, id, code: await verificationCode({ name, grade: report.grade, date, id }) };
    save();
    await show();
    announce('Your certificate is ready. Use the download button to save it as a PDF.');
    main.querySelector('#cert-pdf').focus();
  });

  main.querySelector('#cert-pdf').addEventListener('click', async () => {
    const status = main.querySelector('#cert-status');
    status.textContent = 'Preparing your PDF...';
    try {
      await downloadPdf(canvas, state.certificate, report);
      status.textContent = 'Your PDF has been downloaded.';
    } catch (e) {
      status.textContent = `The PDF could not be created: ${e.message || e}. Check your connection and try again.`;
    }
  });

  if (cert) show();
  wireVerify();
}

function statsHtml(report, retake) {
  const best = report.capstone.best;
  const quizzes = report.modules.filter((m) => m.quiz);
  const qc = quizzes.reduce((a, m) => a + m.quiz.correct, 0);
  const qt = quizzes.reduce((a, m) => a + m.quiz.total, 0);
  const passedTasks = report.modules.reduce((a, m) => a + m.tasks.filter((t) => t.passed).length, 0);
  const checks = report.modules.reduce((a, m) => a + m.tasks.reduce((s, t) => s + t.totalChecks, 0), 0);
  return `<section class="panel" aria-labelledby="stats-h">
    <h2 id="stats-h"><i class="fa-solid fa-chart-simple" aria-hidden="true"></i> How you fared${retake ? ' so far' : ''}</h2>
    <div class="table-scroll"><table class="w3-table data-table kv-table"><caption>Summary</caption><tbody>
      <tr><th scope="row">Final grade</th><td>${report.grade} percent (modules ${report.modulesAvg} × 60 percent, capstone ${report.capstone.score} × 40 percent)</td></tr>
      <tr><th scope="row">Exercises passed</th><td>${passedTasks} of ${report.taskCount}, ${report.firstTryTasks} on the first check</td></tr>
      <tr><th scope="row">Checks run</th><td>${checks}</td></tr>
      <tr><th scope="row">Quiz answers correct</th><td>${qt ? `${qc} of ${qt} (${Math.round((qc / qt) * 100)} percent)` : 'No quizzes yet'}</td></tr>
      <tr><th scope="row">Hints used</th><td>${report.hintsTotal}</td></tr>
      <tr><th scope="row">Capstone</th><td>${best ? `${best.passed} of ${best.total} hidden tests in the best submission; ${report.capstone.hints} hint${report.capstone.hints === 1 ? '' : 's'} (${report.capstone.penalty} points); score ${report.capstone.score}` : 'Not submitted yet'}</td></tr>
      <tr><th scope="row">Time on task</th><td>${formatDuration(report.timeMs)}</td></tr>
      <tr><th scope="row">Attempt</th><td>${report.attempt}</td></tr>
    </tbody></table></div>
    ${best ? `<div class="table-scroll"><table class="w3-table data-table kv-table"><caption>Capstone test groups</caption><tbody>${best.groups.map((g) => `<tr><th scope="row">${esc(g.title)}</th><td>${g.passed} of ${g.total} tests passed</td></tr>`).join('')}</tbody></table></div>` : ''}
    <h3>By module</h3>
    <div class="table-scroll"><table class="w3-table data-table"><caption class="sr-only">Score by module</caption>
      <thead><tr><th scope="col">Module</th><th scope="col">Score</th><th scope="col">Exercises</th><th scope="col">Hints</th><th scope="col">Quiz</th><th scope="col">Time</th></tr></thead>
      <tbody>${report.modules.map((m) => `<tr><th scope="row">${m.id}. ${esc(MODULES[m.id].short)}</th><td>${m.score}</td>
        <td>${m.tasks.filter((t) => t.passed).length} of ${m.tasks.length}</td><td>${m.tasks.reduce((a, t) => a + t.hints, 0)}</td>
        <td>${m.quiz ? `${m.quiz.correct} of ${m.quiz.total}` : '-'}</td><td>${formatDuration(m.timeMs)}</td></tr>`).join('')}</tbody>
    </table></div>
  </section>`;
}

function historyHtml() {
  if (state.history.length < 2) return '';
  return `<section class="panel" aria-labelledby="hist-h"><h2 id="hist-h">Attempts</h2><ul>${state.history.map((h) => `<li>Attempt ${h.attempt}: ${h.grade} percent, ${h.passed ? 'passed' : 'retake required'} (${esc(h.at.slice(0, 10))})</li>`).join('')}</ul></section>`;
}

function verifyHtml() {
  return `<section class="panel" aria-labelledby="ver-h">
    <h2 id="ver-h"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i> Verify a certificate</h2>
    <p>Enter the details printed on a certificate. The page recomputes the verification code from them, so a changed name, grade or date will not match.</p>
    <form id="verify" class="field w3-row-padding" style="margin:0 -8px" novalidate>
      <div class="w3-col m6"><label for="v-name">Name</label><input type="text" id="v-name" autocomplete="off"></div>
      <div class="w3-col m6"><label for="v-grade">Final grade (percent)</label><input type="text" id="v-grade" inputmode="numeric" autocomplete="off"></div>
      <div class="w3-col m6"><label for="v-date">Issue date (YYYY-MM-DD)</label><input type="text" id="v-date" autocomplete="off"></div>
      <div class="w3-col m6"><label for="v-id">Certificate ID</label><input type="text" id="v-id" autocomplete="off"></div>
      <div class="w3-col m6"><label for="v-code">Verification code</label><input type="text" id="v-code" autocomplete="off"></div>
      <div class="w3-col m12"><div class="btn-row"><button class="btn btn-ghost" type="submit">Verify</button></div><p role="status" aria-live="polite" id="v-out"></p></div>
    </form>
    <p class="hint-cost">This check happens entirely in your browser. It confirms that the details are consistent with the code; a course without a server cannot prove who earned a certificate.</p>
  </section>`;
}

function wireVerify() {
  const f = main.querySelector('#verify');
  if (!f) return;
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = (id) => f.querySelector(id).value.trim();
    const code = await verificationCode({ name: v('#v-name').replace(/\s+/g, ' '), grade: Number(v('#v-grade')), date: v('#v-date'), id: v('#v-id').toUpperCase() });
    const ok = code === v('#v-code').toUpperCase();
    f.querySelector('#v-out').innerHTML = ok
      ? '<i class="fa-solid fa-circle-check" aria-hidden="true"></i> The details match the verification code.'
      : '<i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> The details do not match the verification code. Check each field for typing differences.';
  });
}
