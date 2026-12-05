// TEMPORARY developer tools for testing the module page. Remove this file, its import in page-module.js
// and the .dev-tools styles in site.css before the course goes live.
// Shown on localhost automatically, or anywhere after visiting a page with ?dev=1 (?dev=0 hides it again).
import { getState, mod, save, registerTasks } from './store.js';
import { confirmDialog } from './confirm.js';

const FLAG = 'jzb-dev';

export function devToolsEnabled() {
  const p = new URLSearchParams(location.search).get('dev');
  try {
    if (p === '1') localStorage.setItem(FLAG, '1');
    if (p === '0') localStorage.removeItem(FLAG);
    if (p === '0') return false;
    return ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) || localStorage.getItem(FLAG) === '1';
  } catch (e) {
    return false;
  }
}

/** Adds the panel for one module. content is the module's content file (tasks and quiz). */
export function mountDevTools(moduleId, content) {
  mountPanel({
    title: `Module ${moduleId}`,
    resetNote: 'Reset clears the lesson, exercises, saved code, hints and quiz.',
    onReset() {
      delete getState().modules[moduleId];
      clearDrafts(`jzb-code-m${moduleId}-`);
    },
    onPass(score) { passModule(moduleId, content, score); },
  });
}

function passModule(moduleId, content, score) {
  registerTasks(moduleId, content.tasks.map((t) => t.id));
  const now = new Date().toISOString();
  const m = mod(moduleId);
  m.lessonDone = true;
  m.opened = true;
  for (const t of content.tasks) {
    m.tasks[t.id] = { passed: true, hintsUsed: 0, runs: 0, checks: 1, passedAt: now, totalHints: 0, totalChecks: 1, devScore: score };
  }
  // The quiz shows a matching number of right answers; devPct makes the module score exactly the chosen score.
  const total = content.quiz.length;
  const correct = Math.round((score / 100) * total);
  const answers = content.quiz.map((q, i) => (i < correct ? q.answer : (q.answer + 1) % q.options.length));
  m.quiz = { submitted: true, answers, correct, total, at: now, devPct: score };
  m.completedAt = now;
}

/** Adds the panel for the capstone. content is the capstone's content file (its test groups). */
export function mountCapstoneDevTools(content) {
  mountPanel({
    title: 'Capstone',
    resetNote: 'Reset clears the briefing step, saved code, hints, practice runs and every graded submission.',
    onReset() {
      getState().capstone = { briefingDone: false, hints: [], submissions: [], practiceRuns: 0, timeMs: 0 };
      clearDrafts('jzb-code-capstone-');
    },
    onPass(score) {
      // One graded submission with that percentage, no hints, and the capstone marked finished.
      const groups = content.groups.map((g) => {
        const total = Object.keys(g.tests).length;
        return { id: g.id, title: g.title, passed: Math.round((score / 100) * total), total };
      });
      const passed = groups.reduce((a, g) => a + g.passed, 0);
      const total = groups.reduce((a, g) => a + g.total, 0);
      const now = new Date().toISOString();
      const cap = getState().capstone;
      cap.briefingDone = true;
      cap.hints = [];
      cap.submissions = [{ at: now, passed, total, pct: score, groups, dev: true }];
      cap.completedAt = now;
    },
  });
}

/** On the locked capstone page: pass every module at once so the capstone opens. */
export function mountCapstoneLockedDevTools(loadContent, moduleIds) {
  mountPanel({
    title: 'Capstone (locked)',
    resetNote: 'This passes every module so the capstone opens.',
    passLabel: 'Pass all modules with this score',
    async onPass(score) {
      for (const id of moduleIds) passModule(id, await loadContent(id), score);
    },
  });
}

function mountPanel({ title, resetNote, onReset, onPass, passLabel = 'Pass with this score' }) {
  if (!devToolsEnabled()) return;
  const collapsed = sessionStorage.getItem('jzb-dev-collapsed') === '1';
  const box = document.createElement('aside');
  box.className = `dev-tools${collapsed ? ' is-collapsed' : ''}`;
  box.setAttribute('aria-labelledby', 'dev-tools-h');
  box.innerHTML = `
    <h2 id="dev-tools-h"><i class="fa-solid fa-screwdriver-wrench" aria-hidden="true"></i> Dev tools: ${title}
      <button type="button" class="dev-toggle" aria-expanded="${!collapsed}" aria-controls="dev-body"><i class="fa-solid ${collapsed ? 'fa-chevron-down' : 'fa-chevron-up'}" aria-hidden="true"></i><span class="sr-only">Show or hide dev tools</span></button></h2>
    <div class="dev-body" id="dev-body">
      ${onReset ? `<button type="button" class="btn btn-ghost" id="dev-reset"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Reset ${title === 'Capstone' ? 'the capstone' : 'this module'}</button>` : ''}
      <label for="dev-score">Score for auto-pass (0 to 100)</label>
      <input type="number" id="dev-score" min="0" max="100" step="1" value="${sessionStorage.getItem('jzb-dev-score') ?? 100}">
      <button type="button" class="btn btn-primary" id="dev-pass"><i class="fa-solid fa-forward" aria-hidden="true"></i> ${passLabel}</button>
      <p class="dev-note">Temporary, for testing. ${resetNote} The page reloads after each action.</p>
    </div>`;
  document.body.append(box);

  const toggle = box.querySelector('.dev-toggle');
  toggle.addEventListener('click', () => {
    const now = !box.classList.toggle('is-collapsed');
    toggle.setAttribute('aria-expanded', String(now));
    toggle.querySelector('i').className = `fa-solid ${now ? 'fa-chevron-up' : 'fa-chevron-down'}`;
    sessionStorage.setItem('jzb-dev-collapsed', now ? '0' : '1');
  });

  box.querySelector('#dev-reset')?.addEventListener('click', async (e) => {
    if (!await confirmDialog({ opener: e.currentTarget, title: `Reset ${title}?`, message: 'This clears its progress and saved code.', confirmLabel: 'Reset', icon: 'rotate-left', danger: true })) return;
    onReset();
    save();
    location.reload();
  });

  box.querySelector('#dev-pass').addEventListener('click', () => {
    const input = box.querySelector('#dev-score');
    const score = Math.round(Number(input.value));
    if (input.value === '' || !Number.isFinite(score) || score < 0 || score > 100) {
      input.setCustomValidity('Enter a whole number from 0 to 100.');
      input.reportValidity();
      return;
    }
    input.setCustomValidity('');
    sessionStorage.setItem('jzb-dev-score', String(score));
    Promise.resolve(onPass(score)).then(() => { save(); location.reload(); });
  });
}

function clearDrafts(prefix) {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(prefix)) keys.push(k);
  }
  keys.forEach((k) => localStorage.removeItem(k));
}
