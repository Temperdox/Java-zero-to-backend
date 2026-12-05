// Progress, gating and scoring. Everything is saved in this browser only (localStorage).
import { COURSE, MODULES } from './course.js';

const KEY = 'jzb-progress-v1';
const listeners = new Set();

function blank() {
  return {
    version: 1,
    startedAt: new Date().toISOString(),
    attempt: 1,
    freeNav: false,          // true after a failed attempt: any content may be revisited
    remediation: null,       // { attempt, required: [ { type, module, task? } ] }
    history: [],             // finished attempts: { attempt, grade, passed, at }
    modules: {},
    capstone: { briefingDone: false, hints: [], submissions: [], practiceRuns: 0, timeMs: 0 },
    name: '',
    certificate: null,
  };
}

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1) return Object.assign(blank(), parsed);
    }
  } catch (e) {
    /* storage unavailable or corrupt: start fresh */
  }
  return blank();
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    /* private mode or quota: progress lasts for this visit only */
  }
  listeners.forEach((fn) => fn(state));
}

export function onChange(fn) {
  listeners.add(fn);
}

export function getState() {
  return state;
}

export function resetAll() {
  state = blank();
  save();
}

export function mod(id) {
  if (!state.modules[id]) {
    state.modules[id] = { lessonDone: false, tasks: {}, quiz: null, completedAt: null, timeMs: 0, opened: false };
  }
  return state.modules[id];
}

export function task(moduleId, taskId) {
  const m = mod(moduleId);
  if (!m.tasks[taskId]) {
    m.tasks[taskId] = { passed: false, hintsUsed: 0, runs: 0, checks: 0, passedAt: null, totalHints: 0, totalChecks: 0 };
  }
  return m.tasks[taskId];
}

// ---------- Scoring ----------

export function hintPenalty(count) {
  return COURSE.hintCosts.slice(0, count).reduce((a, b) => a + b, 0);
}

export function nextHintCost(count) {
  return COURSE.hintCosts[count] ?? 0;
}

export function capstoneHintPenalty(count) {
  return COURSE.capstoneHintCosts.slice(0, count).reduce((a, b) => a + b, 0);
}

export function taskScore(t) {
  if (!t || !t.passed) return 0;
  if (typeof t.devScore === 'number') return t.devScore; // set only by the temporary dev tools
  return Math.max(0, 100 - hintPenalty(t.hintsUsed));
}

export function quizScore(q) {
  if (!q || !q.submitted) return 0;
  if (typeof q.devPct === 'number') return q.devPct; // set only by the temporary dev tools
  return Math.round((q.correct / q.total) * 100);
}

/** Module score: exercises 70 percent, quiz 30 percent. Needs the module's task ids. */
export function moduleScore(id, taskIds) {
  const m = mod(id);
  const tasks = taskIds.map((tid) => taskScore(m.tasks[tid]));
  const tasksAvg = tasks.length ? tasks.reduce((a, b) => a + b, 0) / tasks.length : 100;
  return Math.round(tasksAvg * COURSE.moduleWeights.tasks + quizScore(m.quiz) * COURSE.moduleWeights.quiz);
}

export function bestSubmission() {
  const subs = state.capstone.submissions;
  if (!subs.length) return null;
  return subs.reduce((best, s) => (s.pct > best.pct ? s : best), subs[0]);
}

export function capstoneScore() {
  const best = bestSubmission();
  if (!best) return 0;
  return Math.max(0, Math.round(best.pct - capstoneHintPenalty(state.capstone.hints.length)));
}

// ---------- Gating ----------

/** Task ids per module, registered by pages from the content files (and cached for other pages). */
const TASK_IDS_KEY = 'jzb-task-ids';
let taskIds = {};
try { taskIds = JSON.parse(localStorage.getItem(TASK_IDS_KEY) || '{}'); } catch (e) { taskIds = {}; }
// Fallback so gating works before a module page has been opened.
const DEFAULT_TASKS = { 0: ['hello'], 1: ['split'], 2: ['grade', 'ticket'], 3: ['fizzbuzz', 'guess'], 4: ['mathutils'], 5: ['bankaccount'], 6: ['concise'], 7: ['contacts'], 8: ['safebank'], 9: ['shapes'], 10: ['factory', 'builder'], 11: ['bookjson', 'router'], 12: ['hasher', 'jwt'] };

export function registerTasks(id, ids) {
  taskIds[id] = ids;
  try { localStorage.setItem(TASK_IDS_KEY, JSON.stringify(taskIds)); } catch (e) { /* ignore */ }
}

export function tasksOf(id) {
  return taskIds[id] || DEFAULT_TASKS[id] || [];
}

export function isModuleComplete(id) {
  if (id === 13) return !!state.capstone.completedAt;
  const m = state.modules[id];
  if (!m || !m.lessonDone || !m.quiz || !m.quiz.submitted) return false;
  return tasksOf(id).every((tid) => m.tasks[tid] && m.tasks[tid].passed);
}

export function isUnlocked(id) {
  if (state.freeNav || id === 0) return true;
  return isModuleComplete(id - 1);
}

/** The next module to work on: a required redo item, else the first incomplete module. */
export function nextStep() {
  if (state.remediation) {
    const item = state.remediation.required.find((r) => !isRequirementDone(r));
    if (item) return item.module;
  }
  for (const m of MODULES) {
    if (!isModuleComplete(m.id)) return m.id;
  }
  return null;
}

export function completedCount() {
  return MODULES.filter((m) => isModuleComplete(m.id)).length;
}

// ---------- Remediation after a failed attempt ----------

export function isRequired(type, moduleId, taskId) {
  if (!state.remediation) return false;
  return state.remediation.required.some((r) => r.type === type && r.module === moduleId && (taskId === undefined || r.task === taskId));
}

export function isRequirementDone(r) {
  if (r.type === 'task') return !!(state.modules[r.module]?.tasks[r.task]?.passed);
  if (r.type === 'quiz') return !!(state.modules[r.module]?.quiz?.submitted);
  if (r.type === 'capstone') return !!state.capstone.completedAt;
  return true;
}

export function remediationDone() {
  return !!state.remediation && state.remediation.required.every(isRequirementDone);
}

/** Computes the full grade report from current state. */
export function gradeReport() {
  const modules = MODULES.filter((m) => !m.capstone).map((m) => {
    const data = mod(m.id);
    const ids = tasksOf(m.id);
    const tasks = ids.map((tid) => {
      const t = data.tasks[tid] || {};
      return { id: tid, score: taskScore(t), hints: t.hintsUsed || 0, checks: t.checks || 0, passed: !!t.passed, totalHints: t.totalHints || 0, totalChecks: t.totalChecks || 0 };
    });
    const quiz = data.quiz && data.quiz.submitted ? data.quiz : null;
    return {
      id: m.id,
      title: m.title,
      score: moduleScore(m.id, ids),
      tasks,
      quiz: quiz ? { correct: quiz.correct, total: quiz.total, score: quizScore(quiz) } : null,
      timeMs: data.timeMs || 0,
    };
  });
  const modulesAvg = modules.reduce((a, b) => a + b.score, 0) / modules.length;
  const cap = capstoneScore();
  const best = bestSubmission();
  const grade = Math.round(modulesAvg * COURSE.weights.modules + cap * COURSE.weights.capstone);
  const hintsTotal = modules.reduce((a, m) => a + m.tasks.reduce((s, t) => s + t.hints, 0), 0) + state.capstone.hints.length;
  const timeMs = modules.reduce((a, m) => a + m.timeMs, 0) + (state.capstone.timeMs || 0);
  return {
    grade,
    passed: grade >= COURSE.passMark,
    modulesAvg: Math.round(modulesAvg),
    capstone: { score: cap, best, hints: state.capstone.hints.length, penalty: capstoneHintPenalty(state.capstone.hints.length), submissions: state.capstone.submissions.length },
    modules,
    hintsTotal,
    timeMs,
    attempt: state.attempt,
    firstTryTasks: modules.reduce((a, m) => a + m.tasks.filter((t) => t.passed && t.checks === 1).length, 0),
    taskCount: modules.reduce((a, m) => a + m.tasks.length, 0),
  };
}

/** Items below the pass mark become the required redo list. */
export function challengingItems(report) {
  const items = [];
  for (const m of report.modules) {
    for (const t of m.tasks) {
      if (t.score < COURSE.passMark) items.push({ type: 'task', module: m.id, task: t.id });
    }
    if (!m.quiz || m.quiz.score < COURSE.passMark) items.push({ type: 'quiz', module: m.id });
  }
  if (report.capstone.score < COURSE.passMark) items.push({ type: 'capstone', module: 13 });
  return items;
}

/** Records the result of a finished attempt. On a fail, resets the challenging items for a focused retake. */
export function finishAttempt() {
  const report = gradeReport();
  state.history.push({ attempt: state.attempt, grade: report.grade, passed: report.passed, at: new Date().toISOString() });
  if (report.passed) {
    state.remediation = null;
  } else {
    const required = challengingItems(report);
    for (const r of required) {
      if (r.type === 'task') {
        const t = task(r.module, r.task);
        t.passed = false;
        t.hintsUsed = 0;
        t.checks = 0;
        t.passedAt = null;
      } else if (r.type === 'quiz') {
        mod(r.module).quiz = null;
      } else if (r.type === 'capstone') {
        state.capstone.submissions = [];
        state.capstone.hints = [];
        state.capstone.completedAt = null;
      }
      if (r.type !== 'capstone') mod(r.module).completedAt = null;
    }
    state.freeNav = true;
    state.attempt += 1;
    state.remediation = { attempt: state.attempt, required };
    state.certificate = null;
  }
  save();
  return { report, required: state.remediation ? state.remediation.required : [] };
}

/** Whether the current attempt is ready to be graded. */
export function readyToGrade() {
  if (state.remediation) return remediationDone() && !!state.capstone.completedAt;
  return MODULES.every((m) => isModuleComplete(m.id));
}

export function lastResult() {
  return state.history[state.history.length - 1] || null;
}

// ---------- Time on task ----------

export function trackTime(onTick) {
  let last = Date.now();
  const tick = () => {
    const now = Date.now();
    if (document.visibilityState === 'visible') onTick(Math.min(now - last, 60000));
    last = now;
  };
  const id = setInterval(() => { tick(); save(); }, 15000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { tick(); save(); } else { last = Date.now(); }
  });
  window.addEventListener('pagehide', () => { tick(); save(); });
  return () => clearInterval(id);
}

/** One status per module for menus and the course map: next, redo, done, open or locked. */
export function moduleStatus(id) {
  const redo = isRequired('task', id) || isRequired('quiz', id) || (id === 13 && isRequired('capstone', 13));
  if (redo) return id === nextStep() ? 'next redo' : 'redo';
  if (isModuleComplete(id)) return 'done';
  if (id === nextStep()) return 'next';
  return isUnlocked(id) ? 'open' : 'locked';
}
