// Module page: lesson, then exercises in order, then the quiz. Each step unlocks the next.
import { COURSE, MODULES, loadContent, moduleUrl } from './course.js';
import { initLayout, esc, pictureHtml, preloadPicture, formatMinutes, initReveal, announce, motionAllowed } from './layout.js';
import { getState, mod, save, isUnlocked, isModuleComplete, registerTasks, moduleScore, trackTime, nextStep, isRequired } from './store.js';
import { renderExercise } from './exercise.js';
import { renderQuiz } from './quiz.js';
import { highlightJava } from './highlight.js';
import { mountDevTools } from './dev-tools.js'; // TEMPORARY: remove before launch

initLayout();
const main = document.getElementById('main');
const id = Number(new URLSearchParams(location.search).get('m'));
const meta = MODULES.find((m) => m.id === id && !m.capstone);

if (!meta) {
  main.innerHTML = `<div class="narrow"><h1>Module not found</h1><p>That module does not exist. <a href="index.html">Return to the course map</a>.</p></div>`;
} else if (!isUnlocked(id)) {
  const next = nextStep();
  document.title = `Locked: Module ${id} · ${COURSE.title}`;
  main.innerHTML = `<div class="narrow"><h1>Module ${id} is not unlocked yet</h1>
    <div class="panel"><p class="locked-note"><i class="fa-solid fa-lock" aria-hidden="true"></i> Modules open in order, so every new idea builds on the one before it. Complete Module ${id - 1} to unlock this one.</p>
    <div class="btn-row">${next !== null ? `<a class="btn btn-primary" href="${moduleUrl(next)}">Go to ${next === 13 ? 'the capstone' : 'Module ' + next} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>` : ''}
    <a class="btn btn-ghost" href="index.html">Course map</a></div></div></div>`;
} else {
  if (meta.image) preloadPicture(meta.image, '(min-width: 1000px) 960px, 100vw');
  render();
}

async function render() {
  const content = await loadContent(id);
  registerTasks(id, content.tasks.map((t) => t.id));
  const data = mod(id);
  data.opened = true;
  save();
  trackTime((ms) => { data.timeMs = (data.timeMs || 0) + ms; });
  const state = getState();
  const free = state.freeNav;
  document.title = `Module ${id}: ${meta.short} · ${COURSE.title}`;

  const lessonHtml = content.sections.map((s) => `
    <section class="reveal" aria-labelledby="sec-${slug(s.h)}">
      <h2 id="sec-${slug(s.h)}">${esc(s.h)}</h2>
      ${s.body.map(part).join('')}
    </section>`).join('');

  const videoHtml = id === 0 ? introVideo() : '';
  const nextMeta = MODULES.find((m) => m.id === id + 1);

  main.innerHTML = `
  <div class="narrow">
    <p class="crumbs"><a href="index.html">Course map</a> / ${esc(meta.level)} / Module ${id}</p>
    ${meta.image ? `<figure class="module-banner"><div class="parallax-layer" data-parallax="0.18">${pictureHtml(meta.image, content.imageAlt, '(min-width: 1000px) 960px, 100vw', 'eager')}</div></figure>
      <p class="ai-label"><i class="fa-solid fa-circle-info" aria-hidden="true"></i>AI-generated illustration.</p>` : ''}
    <h1>Module ${id}: ${esc(meta.title)}</h1>
    <p class="meta"><span class="badge">${esc(meta.level)}</span> <span class="badge"><i class="fa-solid fa-clock" aria-hidden="true"></i> About ${formatMinutes(meta.minutes)}</span> <span class="badge"><img class="logo-icon" src="img/favicon.svg" alt="" aria-hidden="true"> ${esc(meta.build)}</span></p>
    ${content.intro}
    <div class="panel panel-tight reveal"><h2 style="font-size:1.2rem;margin-top:0">By the end of this module you will be able to</h2><ul class="outcomes">${content.outcomes.map((o) => `<li>${o}</li>`).join('')}</ul></div>
    ${videoHtml}
    <div id="lesson">${lessonHtml}</div>
    <div id="lesson-gate"></div>
    <div id="tasks"></div>
    <div id="quiz"></div>
    <div id="complete"></div>
  </div>`;
  initReveal(main);

  const gate = document.getElementById('lesson-gate');
  const tasksHost = document.getElementById('tasks');
  const quizHost = document.getElementById('quiz');
  const completeHost = document.getElementById('complete');

  if (id === 0) wireVideo();

  function renderGate() {
    if (data.lessonDone || free) {
      gate.innerHTML = '';
      return;
    }
    const videoBlocked = id === 0 && !introWatched();
    gate.innerHTML = `<div class="panel step-gate"><p>${id === 0 ? 'When you have watched the video and read the lesson, the first exercise opens.' : 'When you have read the lesson, the exercises open.'}</p>
      <button type="button" class="btn btn-primary" id="lesson-done"${videoBlocked ? ' aria-disabled="true" disabled' : ''}><img class="logo-icon" src="img/favicon.svg" alt="" aria-hidden="true"> Start the exercise${content.tasks.length > 1 ? 's' : ''}</button>
      ${videoBlocked ? '<p class="hint-cost" id="video-wait">Watch the video to the end, or open its transcript, to continue.</p>' : ''}</div>`;
    const btn = document.getElementById('lesson-done');
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      data.lessonDone = true;
      save();
      renderGate();
      renderSteps(true);
    });
  }

  function lockedPanel(text) {
    return `<div class="panel"><p class="locked-note"><i class="fa-solid fa-lock" aria-hidden="true"></i> ${text}</p></div>`;
  }

  async function renderSteps(focusFirst, justPassedId = null) {
    tasksHost.innerHTML = '';
    const open = data.lessonDone || free;
    let previousPassed = true;
    for (const [i, t] of content.tasks.entries()) {
      const holder = document.createElement('section');
      holder.id = `task-${t.id}`;
      tasksHost.append(holder);
      if (!open) {
        holder.innerHTML = lockedPanel(`${esc(t.title)}: opens after the lesson.`);
        previousPassed = false;
        continue;
      }
      if (!previousPassed && !free) {
        holder.innerHTML = lockedPanel(`${esc(t.title)}: opens when the exercise above passes its checks.`);
        continue;
      }
      const next = content.tasks[i + 1];
      await renderExercise(holder, {
        moduleId: id,
        task: t,
        justPassed: t.id === justPassedId,
        nextLabel: next ? `Continue to ${next.title.replace(/^Exercise( \d+)?: /i, '')}` : 'Continue to the module quiz',
        onNext: () => {
          // Moving on is the learner's choice: nothing scrolls until they press Continue.
          const target = document.getElementById(next ? `task-${next.id}` : 'quiz');
          if (!target) return;
          target.scrollIntoView({ block: 'start', behavior: motionAllowed() ? 'smooth' : 'auto' });
          const h = target.querySelector('h2');
          if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
        },
        onPassed: () => {
          announce(`${t.title} passed.`);
          // Hold the steps' height while they re-render, so the page does not jump.
          tasksHost.style.minHeight = tasksHost.offsetHeight + 'px';
          renderSteps(false, t.id).finally(() => { tasksHost.style.minHeight = ''; });
        },
      });
      previousPassed = !!(data.tasks[t.id] && data.tasks[t.id].passed);
    }
    initReveal(tasksHost);
    const allPassed = content.tasks.every((t) => data.tasks[t.id] && data.tasks[t.id].passed);
    if (allPassed || free) {
      renderQuiz(quizHost, { moduleId: id, questions: content.quiz, onSubmitted: renderComplete });
    } else {
      quizHost.innerHTML = lockedPanel('The module quiz opens when every exercise passes its checks.');
    }
    initReveal(quizHost);
    renderComplete();
    if (focusFirst) {
      const first = tasksHost.querySelector('h2');
      if (first) { first.setAttribute('tabindex', '-1'); first.focus(); }
    }
  }

  function renderComplete() {
    const ids = content.tasks.map((t) => t.id);
    if (!isModuleComplete(id)) {
      completeHost.innerHTML = '';
      return;
    }
    if (!data.completedAt) { data.completedAt = new Date().toISOString(); save(); }
    const score = moduleScore(id, ids);
    const nextHref = nextMeta ? moduleUrl(nextMeta.id) : 'results.html';
    const nextLabel = nextMeta ? (nextMeta.capstone ? 'Continue to the capstone' : `Continue to Module ${nextMeta.id}: ${nextMeta.short}`) : 'See results';
    const redoLeft = getState().remediation ? nextStep() : null;
    completeHost.innerHTML = `<div class="panel reveal in" role="status">
      <h2 style="margin-top:0"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Module ${id} complete</h2>
      <p>Module score: <strong>${score} out of 100</strong> (exercises 70 percent, quiz 30 percent, minus any hint costs).</p>
      <div class="btn-row">
        ${getState().remediation
          ? (redoLeft !== null ? `<a class="btn btn-primary" href="${moduleUrl(redoLeft)}">Next item to redo <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>` : '<a class="btn btn-primary" href="results.html">Recalculate my grade</a>')
          : `<a class="btn btn-primary" href="${nextHref}">${esc(nextLabel)} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>`}
        <a class="btn btn-ghost" href="index.html">Course map</a>
      </div></div>`;
  }

  renderGate();
  renderSteps(false);
  mountDevTools(id, content); // TEMPORARY: remove before launch

  function wireVideo() {
    const video = main.querySelector('#intro-video video');
    const transcript = main.querySelector('#intro-transcript');
    const markWatched = () => {
      if (!introWatched()) {
        localStorage.setItem('jzb-intro-watched', '1');
        renderGate();
      }
    };
    if (video) video.addEventListener('ended', markWatched);
    if (transcript) transcript.addEventListener('click', markWatched);
  }
}

function introWatched() {
  // While the video is still in production, the placeholder does not block progress.
  if (!COURSE.media.introVideo) return true;
  return localStorage.getItem('jzb-intro-watched') === '1';
}

function introVideo() {
  const m = COURSE.media;
  if (!m.introVideo) {
    return `<section class="reveal" aria-labelledby="video-h" id="intro-video">
      <h2 id="video-h"><i class="fa-solid fa-video" aria-hidden="true"></i> Watch first: Course Introduction</h2>
      <div class="video-frame" role="img" aria-label="Placeholder for the course introduction video">
        <div><i class="fa-solid fa-circle-play placeholder-icon" aria-hidden="true"></i>
        <p><strong>The course introduction video is in production.</strong></p>
        <p>In three to five minutes it will show what Java is, where it runs, and what you will build in this course. Until it is published, the lesson below covers the same ground.</p></div>
      </div>
    </section>`;
  }
  return `<section class="reveal" aria-labelledby="video-h" id="intro-video">
    <h2 id="video-h"><i class="fa-solid fa-video" aria-hidden="true"></i> Watch first: Course Introduction</h2>
    <div class="video-frame has-video">
      <video controls preload="metadata" playsinline${m.introPoster ? ` poster="${esc(m.introPoster)}"` : ''} aria-label="Course introduction video">
        <source src="${esc(m.introVideo)}" type="video/mp4">
        ${m.introCaptions ? `<track kind="captions" src="${esc(m.introCaptions)}" srclang="en" label="English" default>` : ''}
        Your browser cannot play this video. ${m.introTranscript ? `<a href="${esc(m.introTranscript)}">Read the transcript</a>.` : ''}
      </video>
    </div>
    <p class="ai-label"><i class="fa-solid fa-circle-info" aria-hidden="true"></i>AI-generated video.${m.introTranscript ? ` <a id="intro-transcript" href="${esc(m.introTranscript)}" target="_blank" rel="noopener">Open the transcript</a> (opens in a new tab).` : ''}</p>
  </section>`;
}

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function part(p) {
  if (typeof p === 'string') return p;
  if (p.deeper) {
    return `<details class="deeper"><summary><i class="fa-solid fa-graduation-cap" aria-hidden="true"></i> Going deeper</summary>${p.deeper}</details>`;
  }
  if (p.code) {
    const label = p.file ? `<p class="hint-cost" style="margin-bottom:4px"><img class="logo-icon" src="img/favicon.svg" alt="" aria-hidden="true"> ${esc(p.file)}</p>` : '';
    return `${label}<pre class="code-sample" tabindex="0" aria-label="Code example${p.file ? ': ' + esc(p.file) : ''}"><code>${highlightJava(p.code)}</code></pre>`;
  }
  return '';
}
