// Results: final grade, statistics, certificate (70 percent or more) or a focused retake plan.
import { COURSE, MODULES, moduleUrl, loadContent } from './course.js';
import { initLayout, esc, formatDuration, announce } from './layout.js';
import { getState, save, gradeReport, readyToGrade, finishAttempt, isRequirementDone, nextStep, completedCount, lastResult } from './store.js';
import { drawCertificate, downloadPdf, verificationCode, newCertificateId } from './certificate.js';
import { attachDatePicker } from './datepicker.js';

/** The verify form's fields. Each check returns a message saying exactly what is wrong, or '' when the value is fine. */
const VERIFY_FIELDS = [
  { id: 'v-name', label: 'Name', example: 'e.g. Ada Lovelace', check: (s) => (s ? '' : 'Name is empty. Type the name exactly as it is printed on the certificate.') },
  { id: 'v-grade', label: 'Final grade (percent)', example: 'e.g. 83', numeric: true, check: (s) => {
    if (!s) return 'Final grade is empty. Type the percentage printed on the certificate, for example 83.';
    const t = s.replace(/\s*%$/, '');
    if (!/^\d+$/.test(t)) return `Final grade "${s}" is not a whole number. Type digits only, for example 83.`;
    const n = Number(t);
    if (n > 100) return `Final grade ${n} is above 100. Grades run from 0 to 100.`;
    if (n < 70) return `Final grade ${n} is below 70. Certificates are only issued at 70 percent or higher, so check the number again.`;
    return '';
  } },
  { id: 'v-date', label: 'Issue date (YYYY-MM-DD)', example: 'e.g. 2026-12-04', check: (s) => {
    if (!s) return 'Issue date is empty. Type the date printed on the certificate as YYYY-MM-DD, for example 2026-12-04.';
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return `Issue date "${s}" is not in the YYYY-MM-DD format. Use four digits for the year and two each for the month and day, separated by hyphens, for example 2026-12-04.`;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return `Issue date "${s}" is not a real calendar date. Check the month (01 to 12) and the day.`;
    if (d.getTime() > Date.now()) return `Issue date ${s} is in the future. A certificate can only carry a date that has already passed.`;
    return '';
  } },
  { id: 'v-id', label: 'Certificate ID', example: 'e.g. 3FA91C07', check: (s) => {
    if (!s) return 'Certificate ID is empty. Type the 8-character ID printed on the certificate, for example 3FA91C07.';
    if (!/^[0-9a-f]{8}$/i.test(s)) return `Certificate ID "${s}" should be exactly 8 characters using only the digits 0 to 9 and the letters A to F. It has ${s.length} character${s.length === 1 ? '' : 's'}${/[^0-9a-f]/i.test(s) ? ', including characters outside that set' : ''}.`;
    return '';
  } },
  { id: 'v-code', label: 'Verification code', example: 'e.g. 1A2B-3C4D-5E6F', check: (s) => {
    if (!s) return 'Verification code is empty. Type the code printed on the certificate, for example 1A2B-3C4D-5E6F.';
    if (!/^[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}$/i.test(s)) return `Verification code "${s}" is not in the right format. It is three groups of 4 characters (digits 0 to 9 and letters A to F) separated by hyphens, for example 1A2B-3C4D-5E6F.`;
    return '';
  } },
];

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
      <div class="progress-goal${done >= MODULES.length ? ' is-done' : ''}"><div class="progress" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="${MODULES.length}" aria-valuenow="${done}"><span style="width:${Math.round((done / MODULES.length) * 100)}%"></span></div><span class="goal-flag" aria-hidden="true"><i class="fa-solid fa-flag-checkered"></i></span></div>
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
      <p class="w3-col m12 req-note">Fields marked <span class="req" aria-hidden="true">*</span> are required.</p>
      ${VERIFY_FIELDS.map((fd) => `<div class="w3-col m6"><label for="${fd.id}">${fd.label}<span class="req" aria-hidden="true">*</span></label>${fieldInput(fd)}</div>`).join('')}
      <div class="w3-col m12"><div class="btn-row"><button class="btn btn-primary btn-verify" type="submit" aria-disabled="true">Verify</button></div><div role="status" aria-live="polite" id="v-out"></div></div>
    </form>
    <p class="hint-cost">This check happens entirely in your browser. It confirms that the details are consistent with the code; a course without a server cannot prove who earned a certificate.</p>
  </section>`;
}

/** A verify field's input; the issue date also gets a calendar button that opens the site's date picker. */
function fieldInput(fd) {
  const input = `<input type="text" id="${fd.id}" autocomplete="off" aria-required="true" placeholder="${esc(fd.example)}"${fd.numeric ? ' inputmode="numeric"' : ''}>`;
  if (fd.id !== 'v-date') return input;
  return `<div class="date-field">${input}
    <button type="button" class="date-btn" id="v-date-btn" aria-label="Choose the issue date from a calendar"><i class="fa-solid fa-calendar-days" aria-hidden="true"></i></button></div>`;
}

function wireVerify() {
  const f = main.querySelector('#verify');
  if (!f) return;
  const btn = f.querySelector('.btn-verify');
  const out = f.querySelector('#v-out');
  const input = (fd) => f.querySelector(`#${fd.id}`);
  const v = (fd) => input(fd).value.trim();
  const mark = (fd, bad) => { if (bad) input(fd).setAttribute('aria-invalid', 'true'); else input(fd).removeAttribute('aria-invalid'); };
  // The button looks unavailable until every field has something in it; pressing it early still lists what is missing.
  const sync = () => btn.setAttribute('aria-disabled', String(!VERIFY_FIELDS.every((fd) => v(fd))));
  f.addEventListener('input', (e) => {
    sync();
    const fd = VERIFY_FIELDS.find((x) => x.id === e.target.id);
    if (fd && input(fd).getAttribute('aria-invalid') === 'true' && !fd.check(v(fd))) mark(fd, false); // clear the outline once fixed
  });
  sync();
  attachDatePicker(f.querySelector('#v-date'), f.querySelector('#v-date-btn'));
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const problems = VERIFY_FIELDS.map((fd) => ({ fd, msg: fd.check(v(fd)) }));
    problems.forEach(({ fd, msg }) => mark(fd, msg));
    const bad = problems.filter((p) => p.msg);
    if (bad.length) {
      out.innerHTML = `<p><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> ${bad.length === 1 ? 'One field needs' : `${bad.length} fields need`} attention before the certificate can be checked:</p>
        <ul>${bad.map((p) => `<li>${esc(p.msg)}</li>`).join('')}</ul>`;
      input(bad[0].fd).focus();
      return;
    }
    const byId = (id) => v(VERIFY_FIELDS.find((x) => x.id === id));
    const code = await verificationCode({ name: byId('v-name').replace(/\s+/g, ' '), grade: Number(byId('v-grade').replace(/\s*%$/, '')), date: byId('v-date'), id: byId('v-id').toUpperCase() });
    const ok = code === byId('v-code').toUpperCase();
    out.innerHTML = ok
      ? '<p><i class="fa-solid fa-circle-check" aria-hidden="true"></i> The details match the verification code. This certificate is consistent.</p>'
      : '<p><i class="fa-solid fa-circle-xmark" aria-hidden="true"></i> Every field is in the right format, but together they do not match the verification code, so at least one value differs from the certificate. Compare each field with what is printed: the name must match exactly, including capital letters, and the grade, date, ID and code must match character for character.</p>';
  });
}
