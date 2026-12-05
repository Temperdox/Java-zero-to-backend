// Home page: welcome, how the course works, grading, and the course map.
import { COURSE, MODULES, LEVELS, TOTAL_MINUTES, moduleUrl } from './course.js';
import { initLayout, esc, pictureHtml, formatMinutes, initReveal, statusParts } from './layout.js';
import { getState, nextStep, completedCount, lastResult, moduleStatus } from './store.js';

initLayout();
const main = document.getElementById('main');
const state = getState();
const next = nextStep();
const done = completedCount();
const started = Object.keys(state.modules).length > 0;
const pct = Math.round((done / MODULES.length) * 100);
const last = lastResult();

const ctaLabel = next === null ? 'See your results' : !started ? 'Start the course' : state.remediation ? 'Continue your focused retake' : `Continue: ${next === 13 ? 'the capstone' : 'Module ' + next}`;
const ctaHref = next === null ? 'results.html' : moduleUrl(next);

const levelBlurb = {
  Beginner: 'Your first program, then variables, decisions, loops and methods.',
  Intermediate: 'Model real things with classes, collections, exceptions and interfaces.',
  Expert: 'Professional patterns, APIs and security.',
  Capstone: 'Build and secure a working backend, graded by hidden tests.',
};

function card(m) {
  const st = statusParts(moduleStatus(m.id));
  const locked = st.key === 'locked';
  const title = `${m.capstone ? 'Capstone' : 'Module ' + m.id}: ${esc(m.title.replace(/^Capstone: /, ''))}`;
  return `<article class="module-card reveal is-${st.key}${st.next ? ' is-next' : ''}">
    <div class="card-media">${m.image ? pictureHtml(m.image, '', '(min-width: 1100px) 360px, (min-width: 700px) 50vw, 100vw') : ''}
      <span class="status-chip"><i class="fa-solid ${st.icon}" aria-hidden="true"></i> ${st.label}</span></div>
    <div class="body">
      <h3>${locked ? `${title}<span class="sr-only"> (locked: complete the previous module first)</span>` : `<a href="${moduleUrl(m.id)}">${title}<span class="sr-only"> (${st.label})</span></a>`}</h3>
      <p class="build">You build: ${esc(m.build)}.</p>
      <p class="meta"><span><i class="fa-solid fa-clock" aria-hidden="true"></i> ${formatMinutes(m.minutes)}</span>${st.next ? '<span class="go">Start here <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>' : ''}</p>
    </div>
  </article>`;
}

const levels = LEVELS.map((level) => {
  const mods = MODULES.filter((m) => m.level === level);
  const minutes = mods.reduce((a, m) => a + m.minutes, 0);
  return `<section aria-labelledby="lvl-${level}">
    <div class="level-head"><h2 id="lvl-${level}">${level}</h2><p>${formatMinutes(minutes)} · ${levelBlurb[level]}</p></div>
    <div class="grid map-grid">${mods.map(card).join('')}</div>
  </section>`;
}).join('');

main.innerHTML = `
<section class="hero" aria-labelledby="hero-title">
  <div class="hero-media parallax-layer" data-parallax="0.35" aria-hidden="true">${pictureHtml('00-hero', '', '100vw', 'eager')}</div>
  <div class="hero-inner">
    <h1 id="hero-title">${esc(COURSE.title)}</h1>
    <p class="lead">A self-paced course that takes you from your first line of Java to a secured backend API. You write real Java 21 in this page, press Run, and get instant feedback from hidden tests. Nothing to install.</p>
    <ul class="stat-row">
      <li><i class="fa-solid fa-route" aria-hidden="true"></i> 14 modules</li>
      <li><i class="fa-solid fa-clock" aria-hidden="true"></i> About ${formatMinutes(TOTAL_MINUTES)}</li>
      <li><i class="fa-solid fa-terminal" aria-hidden="true"></i> Java runs in your browser</li>
      <li><i class="fa-solid fa-award" aria-hidden="true"></i> Certificate at 70 percent</li>
    </ul>
    <div class="btn-row">
      <a class="btn btn-primary" href="${ctaHref}">${esc(ctaLabel)} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
      <a class="btn btn-ghost" href="#map">View the course map</a>
    </div>
    <p class="ai-label" style="color:#F4EFEB"><i class="fa-solid fa-circle-info" aria-hidden="true"></i>Background illustration is AI-generated.</p>
  </div>
</section>

<div class="wrap">
  ${state.remediation ? `<div class="panel reveal" role="status"><h2 style="margin-top:0">Your focused retake</h2><p>Your last attempt scored ${last ? last.grade : ''} percent. You only need to redo the items marked <strong>Redo required</strong>; everything else keeps its score, and all modules are open. <a href="results.html">See the full list</a>.</p></div>` : ''}

  <section class="reveal" aria-labelledby="about-h">
    <h2 id="about-h">About this course</h2>
    <p>This course teaches Java, one of the most widely used languages for business systems, Android apps and backend services, to newcomers and working professionals alike. It covers the fundamentals (variables, decisions, loops, methods), object-oriented design, collections and error handling, and then the professional skills behind real backends: design patterns, HTTP APIs and security. It takes about ${formatMinutes(TOTAL_MINUTES)} at your own pace. When you finish, you will be able to read and write idiomatic Java, structure a program into well-designed classes, and build an API that stores passwords safely and authenticates users with signed tokens.</p>
  </section>

  <section class="reveal" aria-labelledby="how-h">
    <h2 id="how-h">How each module works</h2>
    <div class="w3-row-padding" style="margin:0 -8px">
      <div class="w3-col m6 l3"><div class="card panel-tight"><h3><span class="icon-tile" aria-hidden="true"><i class="fa-solid fa-book-open"></i></span> Learn</h3><p>A short lesson explains why each idea exists before showing how to write it, with optional "Going deeper" notes.</p></div></div>
      <div class="w3-col m6 l3"><div class="card panel-tight"><h3><img class="logo-icon" src="img/favicon.svg" alt="" aria-hidden="true"> Build</h3><p>Write Java in the editor. Run shows your output; Check runs hidden tests and explains anything that needs attention.</p></div></div>
      <div class="w3-col m6 l3"><div class="card panel-tight"><h3><span class="icon-tile" aria-hidden="true"><i class="fa-solid fa-list-check"></i></span> Confirm</h3><p>A short quiz closes each module, with an explanation for every answer. The next module then unlocks.</p></div></div>
      <div class="w3-col m6 l3"><div class="card panel-tight"><h3><span class="icon-tile" aria-hidden="true"><i class="fa-solid fa-flag-checkered"></i></span> Prove</h3><p>The capstone brings it together: you build the TaskBoard backend and about twenty hidden tests grade it.</p></div></div>
    </div>
  </section>

  <section class="panel reveal" aria-labelledby="grade-h">
    <h2 id="grade-h">How grading works</h2>
    <ul>
      <li>Each exercise starts at 100 points and must pass its checks to complete. You can check as often as you like at no cost.</li>
      <li>Hints are there whenever you need them. Each one is more detailed than the last and costs more: ${COURSE.hintCosts.join(', ')} points for the first, second and third hint.</li>
      <li>A module's score is 70 percent exercises and 30 percent quiz. Your final grade is 60 percent modules and 40 percent capstone.</li>
      <li>A final grade of ${COURSE.passMark} percent or more earns a certificate of completion with your name, which you can download as a PDF. Below ${COURSE.passMark} percent, you redo only the items that were challenging, then your grade is recalculated.</li>
    </ul>
    <h3>Your progress</h3>
    <div class="progress-goal${pct >= 100 ? ' is-done' : ''}"><div class="progress" role="progressbar" aria-label="Course progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div><span class="goal-flag" aria-hidden="true"><i class="fa-solid fa-flag-checkered"></i></span></div>
    <p>${done} of ${MODULES.length} modules complete.</p>
  </section>

  <section id="map" aria-labelledby="map-h" tabindex="-1">
    <h2 id="map-h" class="sr-only">Course map</h2>
    ${levels}
  </section>
</div>`;
initReveal(main);
