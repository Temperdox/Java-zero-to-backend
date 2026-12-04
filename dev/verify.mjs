// Verifies every exercise, hidden test, starter and lesson sample with a real JDK.
// Usage: node dev/verify.mjs   (needs javac and java 21 or newer on the PATH)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, copyFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { containsIf, checkVariables, checkRequirements } from '../js/static-checks.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const javaDir = join(root, 'java');
let failures = 0;
let passes = 0;
const pad = (n) => String(n).padStart(2, '0');

function fail(msg) { failures++; console.log('  FAIL ' + msg); }
function ok(msg) { passes++; console.log('  ok   ' + msg); }

function fresh() { return mkdtempSync(join(tmpdir(), 'jcourse-')); }

function compile(dir, label) {
  const files = readdirSync(dir).filter((f) => f.endsWith('.java'));
  try {
    execFileSync('javac', ['--release', '21', '-encoding', 'UTF-8', '-d', join(dir, 'out'), ...files], { cwd: dir, stdio: 'pipe' });
    return true;
  } catch (e) {
    fail(`${label}: compile error\n${e.stderr}`);
    return false;
  }
}

function run(dir, cls, args = [], timeout = 60000) {
  return execFileSync('java', ['-cp', join(dir, 'out'), cls, ...args], { cwd: dir, stdio: 'pipe', timeout }).toString();
}

function results(dir, cls) {
  const file = join(dir, 'results.txt');
  run(dir, cls, [file]);
  return readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).map((l) => {
    const [status, id, msg] = l.split('\t');
    return { status, id, msg };
  });
}

function copyProvided(mod, task, dir) {
  copyFileSync(join(javaDir, 'common', 'Check.java'), join(dir, 'Check.java'));
  for (const p of task.provided || []) {
    const src = p.startsWith('common/') ? join(javaDir, p) : join(javaDir, `m${pad(mod)}`, p);
    copyFileSync(src, join(dir, basename(p)));
  }
  copyFileSync(join(javaDir, `m${pad(mod)}`, task.test + '.java'), join(dir, task.test + '.java'));
}

const IMPORTS = ['java.util.*', 'java.security.*', 'javax.crypto.*', 'javax.crypto.spec.*', 'java.nio.charset.StandardCharsets']
  .map((i) => `import ${i};`).join('\n');

function verifySample(mod, sample, idx) {
  const dir = fresh();
  try {
    if (sample.needs?.includes('JsonUtil')) copyFileSync(join(javaDir, 'common', 'JsonUtil.java'), join(dir, 'JsonUtil.java'));
    let cls;
    if (sample.mode === 'file') {
      cls = sample.file.replace('.java', '');
      writeFileSync(join(dir, sample.file), sample.code);
    } else {
      cls = 'Snippet';
      const body = sample.code.split('\n').map((l) => '        ' + l).join('\n');
      writeFileSync(join(dir, 'Snippet.java'), `${IMPORTS}\n\npublic class Snippet {\n    public static void main(String[] args) throws Exception {\n${body}\n    }\n}\n`);
    }
    if (!compile(dir, `m${pad(mod)} sample ${idx}`)) return;
    run(dir, cls);
    ok(`m${pad(mod)} lesson sample ${idx} compiles and runs`);
  } catch (e) {
    fail(`m${pad(mod)} sample ${idx} threw at run time: ${e.stderr || e.message}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

for (let m = 0; m <= 12; m++) {
  const content = (await import(pathToFileURL(join(root, 'js', 'content', `m${pad(m)}.js`)).href)).default;
  console.log(`Module ${m}`);
  let s = 0;
  for (const section of content.sections) {
    for (const part of section.body) {
      if (part && typeof part === 'object' && part.code && part.mode !== 'none') verifySample(m, part, ++s);
    }
  }
  for (const task of content.tasks) {
    const SOURCE_CHECKS = ['no-if', 'declares-variables', 'uses-variables', ...(task.requires || []).map((r) => r.id)];
    const expected = Object.keys(task.checks).filter((k) => !SOURCE_CHECKS.includes(k)).sort();
    // 1. Reference solution passes every hidden test.
    const dir = fresh();
    copyProvided(m, task, dir);
    for (const f of task.files) copyFileSync(join(root, 'dev', 'solutions', `m${pad(m)}`, f), join(dir, f));
    if (compile(dir, `m${pad(m)} ${task.id} solution`)) {
      const r = results(dir, task.test);
      const ids = r.map((x) => x.id).sort();
      if (JSON.stringify(ids) !== JSON.stringify(expected)) fail(`${task.id}: test ids ${ids} differ from labels ${expected}`);
      const bad = r.filter((x) => x.status !== 'PASS');
      if (bad.length) fail(`${task.id}: solution fails ${bad.map((b) => b.id + ' (' + b.msg + ')').join(', ')}`);
      else ok(`${task.id}: solution passes all ${r.length} hidden tests`);
      try { run(dir, task.run); ok(`${task.id}: ${task.run}.main runs`); } catch (e) { fail(`${task.id}: ${task.run}.main failed ${e.stderr}`); }
      if (task.requires) {
        const src = task.files.map((f) => readFileSync(join(dir, f), 'utf8')).join(String.fromCharCode(10));
        const starter = task.files.map((f) => readFileSync(join(javaDir, `m${pad(m)}`, f), 'utf8')).join(String.fromCharCode(10));
        const sol = checkRequirements(src, task.requires);
        const st = checkRequirements(starter, task.requires);
        for (const r of task.requires) {
          sol[r.id].pass ? ok(`${task.id}: solution meets "${task.checks[r.id]}"`) : fail(`${task.id}: solution misses "${task.checks[r.id]}"`);
          !st[r.id].pass ? ok(`${task.id}: starter does not yet meet it`) : fail(`${task.id}: starter already meets "${task.checks[r.id]}"`);
          if (!task.checks[r.id]) fail(`${task.id}: requirement ${r.id} has no check label`);
        }
      }
      if (task.variables) {
        const src = readFileSync(join(dir, task.files[0]), 'utf8');
        const starter = readFileSync(join(javaDir, `m${pad(m)}`, task.files[0]), 'utf8');
        const sol = checkVariables(src, task.variables);
        const st = checkVariables(starter, task.variables);
        sol['declares-variables'].pass && sol['uses-variables'].pass ? ok(`${task.id}: solution creates and uses every variable`) : fail(`${task.id}: solution variable checks: ${sol['declares-variables'].msg} ${sol['uses-variables'].msg}`);
        !st['declares-variables'].pass ? ok(`${task.id}: starter fails the variable check (comments do not count)`) : fail(`${task.id}: starter passes the variable check`);
      }
      if (task.noIf) {
        const src = readFileSync(join(dir, task.files[0]), 'utf8');
        containsIf(src) ? fail(`${task.id}: solution contains if`) : ok(`${task.id}: solution has no if statements`);
        const starter = readFileSync(join(javaDir, `m${pad(m)}`, task.files[0]), 'utf8');
        containsIf(starter) ? fail(`${task.id}: starter contains if (comments must not count)`) : ok(`${task.id}: starter passes the no-if check`);
      }
    }
    rmSync(dir, { recursive: true, force: true });
    // 2. Starter compiles with the tests and does not pass them all.
    const sdir = fresh();
    copyProvided(m, task, sdir);
    for (const f of task.files) copyFileSync(join(javaDir, `m${pad(m)}`, f), join(sdir, f));
    if (task.prebuiltLine) {
      // The starter's receipt line is written already and uses variables the learner has not created,
      // so the starter must stop compiling with "cannot find symbol" for exactly those variables.
      let err = '';
      try { execFileSync('javac', ['--release', '21', '-encoding', 'UTF-8', '-d', join(sdir, 'out'), ...readdirSync(sdir).filter((f) => f.endsWith('.java'))], { cwd: sdir, stdio: 'pipe' }); } catch (e) { err = String(e.stderr); }
      const found = [...new Set([...err.matchAll(/symbol:\s+variable (\w+)/g)].map((x) => x[1]))].sort();
      const want = task.variables.map(([, n]) => n).filter((n) => n !== 'eachCents').sort();
      JSON.stringify(found) === JSON.stringify(want)
        ? ok(`${task.id}: starter stops at the prebuilt line, missing ${found.length} variables`)
        : fail(`${task.id}: starter compile errors name ${found} instead of ${want}`);
    } else if (compile(sdir, `m${pad(m)} ${task.id} starter`)) {
      try {
        const r = results(sdir, task.test);
        const passed = r.filter((x) => x.status === 'PASS').length;
        passed < r.length ? ok(`${task.id}: starter compiles and fails ${r.length - passed} of ${r.length} tests`) : fail(`${task.id}: starter already passes everything`);
      } catch (e) { fail(`${task.id}: starter test run crashed ${e.stderr || e.message}`); }
    }
    rmSync(sdir, { recursive: true, force: true });
  }
}

// ----- Capstone -----
console.log('Capstone');
const cap = (await import(pathToFileURL(join(root, 'js', 'content', 'm13.js')).href)).default;
const capIds = cap.groups.flatMap((g) => Object.keys(g.tests)).sort();
for (const variant of ['solution', 'starter']) {
  const dir = fresh();
  for (const f of ['Request.java', 'Response.java', 'CapstoneTests.java', 'SimDriver.java']) copyFileSync(join(javaDir, 'm13', f), join(dir, f));
  copyFileSync(join(javaDir, 'common', 'Check.java'), join(dir, 'Check.java'));
  copyFileSync(join(javaDir, 'common', 'JsonUtil.java'), join(dir, 'JsonUtil.java'));
  copyFileSync(variant === 'solution' ? join(root, 'dev', 'solutions', 'm13', 'ApiHandler.java') : join(javaDir, 'm13', 'ApiHandler.java'), join(dir, 'ApiHandler.java'));
  if (compile(dir, `capstone ${variant}`)) {
    const r = results(dir, 'CapstoneTests');
    const ids = r.map((x) => x.id).sort();
    if (JSON.stringify(ids) !== JSON.stringify(capIds)) fail(`capstone ids ${ids} differ from labels ${capIds}`);
    const bad = r.filter((x) => x.status !== 'PASS');
    if (variant === 'solution') {
      bad.length ? fail('capstone solution fails ' + bad.map((b) => b.id + ' (' + b.msg + ')').join('; ')) : ok(`capstone solution passes all ${r.length} hidden tests`);
      // Preview driver: register, login, add, list.
      const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');
      const lines = [['POST', '/register', '', '{"username":"sam","password":"long-password"}'], ['POST', '/login', '', '{"username":"sam","password":"long-password"}']];
      const write = () => writeFileSync(join(dir, 'req.txt'), lines.map((l) => l.map(b64).join(' ')).join('\n'));
      write();
      run(dir, 'SimDriver', [join(dir, 'req.txt'), join(dir, 'res.txt'), '1700000000']);
      let res = readFileSync(join(dir, 'res.txt'), 'utf8').trim().split('\n');
      const token = JSON.parse(Buffer.from(res[1].split(' ')[1], 'base64').toString()).token;
      lines.push(['POST', '/tasks', token, '{"title":"Plan the week"}'], ['GET', '/tasks', token, '']);
      write();
      run(dir, 'SimDriver', [join(dir, 'req.txt'), join(dir, 'res.txt'), '1700000000']);
      res = readFileSync(join(dir, 'res.txt'), 'utf8').trim().split('\n');
      const statuses = res.map((l) => l.split(' ')[0]).join(',');
      statuses === '201,200,201,200' ? ok('preview driver replays a session deterministically') : fail('preview driver statuses ' + statuses);
    } else {
      bad.length > 0 ? ok(`capstone starter compiles and fails ${bad.length} of ${r.length} tests`) : fail('capstone starter passes everything');
    }
  }
  rmSync(dir, { recursive: true, force: true });
}

console.log(`\n${passes} checks passed, ${failures} failed.`);
process.exit(failures ? 1 : 0);
