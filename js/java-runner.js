// Compiles and runs Java 21 inside the browser with CheerpJ (https://cheerpj.com).
// Nothing is sent to a server: javac and the JVM run locally as WebAssembly.
//
// One JVM stays alive in "library mode". javac is called as a library, and each program runs in
// its own class loader through a small helper, java/tools/CourseRunner.java, shipped prebuilt as
// course-runner.jar. Repeated cheerpjRunMain calls were tried first, but in testing the third or
// fourth call in a page never returned.

const LOADER = 'https://cjrtnc.leaningtech.com/5.0/loader.js';
let ready = null;
let queue = Promise.resolve();
let counter = 0;
let lib = null;
let initDone = false;
let javac = null;
let runner = null;
const sourceCache = new Map();

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('The Java runtime could not be downloaded. Check your connection and reload the page.'));
    document.head.append(s);
  });
}

function consoleEl() {
  let el = document.getElementById('console');
  if (!el) {
    // CheerpJ writes System.out and System.err into an element with id "console".
    el = document.createElement('pre');
    el.id = 'console';
    el.hidden = true;
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
  }
  return el;
}

/** Starts the Java runtime once. Safe to call many times. */
export function startJava() {
  if (!ready) {
    ready = (async () => {
      consoleEl();
      if (!window.cheerpjInit) await loadScript(LOADER);
      if (!initDone) {
        await window.cheerpjInit({ version: 21, status: 'none' });
        initDone = true;
      }
      // CheerpJ serves this site's files under /app/.
      lib = await window.cheerpjRunLibrary('/app' + new URL('java/tools/course-runner.jar', location.href).pathname);
      javac = await lib.com.sun.tools.javac.Main;
      runner = await lib.CourseRunner;
      takeConsole();
    })();
    ready.catch(() => { ready = null; });
  }
  return ready;
}

export function isJavaStarted() {
  return ready !== null;
}

/** Fetches a course Java file (hidden tests, provided classes) once. */
export async function fetchSource(path) {
  if (!sourceCache.has(path)) {
    sourceCache.set(path, fetch(path).then((r) => {
      if (!r.ok) throw new Error(`Could not load ${path}`);
      return r.text();
    }));
  }
  return sourceCache.get(path);
}

function takeConsole() {
  const el = consoleEl();
  const text = el.textContent;
  el.textContent = '';
  return text;
}

function enqueue(work) {
  const job = queue.then(async () => {
    await startJava();
    return work();
  });
  queue = job.catch(() => {});
  return job;
}

/**
 * Compiles the given sources into a fresh folder and runs mainClass.
 * sources: [{ name: 'Main.java', code }]
 * Returns { compiled, compilerOutput, output, exitCode, resultsText, ms, outDir }.
 */
export function compileAndRun({ sources, mainClass, args = [], wantResults = false, compileOnly = false, onPhase }) {
  return enqueue(async () => {
    const id = `r${Date.now().toString(36)}${counter++}`;
    const outDir = `/files/${id}/`;
    const t0 = performance.now();
    const enc = new TextEncoder();
    // /str/ is flat (no folders). Runs are queued one at a time, so reusing a file name is safe.
    const paths = sources.map((s) => {
      const p = `/str/${s.name}`;
      window.cheerpOSAddStringFile(p, enc.encode(s.code));
      return p;
    });
    takeConsole();
    onPhase && onPhase('compiling');
    const code = await javac.compile(['-encoding', 'UTF-8', '-d', outDir, ...paths]);
    const compilerOutput = takeConsole().split('/str/').join('');
    if (code !== 0) {
      return { compiled: false, compilerOutput, output: '', exitCode: code, ms: performance.now() - t0 };
    }
    if (compileOnly) {
      return { compiled: true, compilerOutput, output: '', exitCode: 0, ms: performance.now() - t0, outDir };
    }
    onPhase && onPhase('running');
    const resultsPath = `${outDir}results.txt`;
    const runArgs = wantResults ? [resultsPath, ...args] : args;
    const exitCode = await runner.run(outDir, mainClass, runArgs);
    const output = takeConsole();
    let resultsText = null;
    if (wantResults) {
      try {
        resultsText = await readFile(resultsPath);
      } catch (e) {
        resultsText = null;
      }
    }
    return { compiled: true, compilerOutput, output, exitCode, resultsText, ms: performance.now() - t0, outDir };
  });
}

/** Runs an already compiled class again, for example the TaskBoard preview driver. */
export function runCompiled({ outDir, mainClass, args = [] }) {
  return enqueue(async () => {
    takeConsole();
    const exitCode = await runner.run(outDir, mainClass, args);
    return { exitCode, output: takeConsole() };
  });
}

/** Writes a text file that Java can read. Only paths under /str/ work. */
export function writeFile(path, text) {
  window.cheerpOSAddStringFile(path, new TextEncoder().encode(text));
}

export async function readFile(path) {
  const blob = await window.cjFileBlob(path);
  return blob.text();
}

/** Turns any error, including a Java exception thrown through CheerpJ, into readable text. */
export async function errorText(e) {
  if (!e) return 'Unknown error';
  if (typeof e === 'string') return e;
  if (e instanceof Error) return e.message;
  try {
    const t = await e.toString(); // Java objects answer asynchronously
    if (typeof t === 'string') return t;
  } catch (_) { /* fall through */ }
  return 'The Java runtime stopped unexpectedly. Reload the page to try again.';
}

/** Parses the hidden-test results file: PASS/FAIL, id, message per line. */
export function parseResults(text) {
  const map = {};
  for (const line of (text || '').split('\n')) {
    if (!line.trim()) continue;
    const [status, id, msg = ''] = line.split('\t');
    map[id] = { pass: status === 'PASS', msg };
  }
  return map;
}
