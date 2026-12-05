// About, accessibility statement, AI disclosure, license and help.
import { COURSE, TOTAL_MINUTES } from './course.js';
import { initLayout, formatMinutes } from './layout.js';
import { resetAll } from './store.js';
import { confirmDialog } from './confirm.js';

initLayout();
const main = document.getElementById('main');

if (location.pathname.endsWith('about.html')) {
  main.innerHTML = `<div class="narrow">
  <h1>About, accessibility and help</h1>

  <section class="panel" aria-labelledby="a-about">
    <h2 id="a-about">About the course</h2>
    <p>${COURSE.title} is a self-paced course of 14 modules, about ${formatMinutes(TOTAL_MINUTES)} in total, across three levels (Beginner, Intermediate and Expert) and a capstone. Every exercise runs real Java 21 inside your browser using <a href="https://cheerpj.com/">CheerpJ</a>, a Java runtime built for WebAssembly, so there is nothing to install and your code never leaves your device.</p>
    <p>Progress, code drafts, your name and your settings are stored only in this browser (local storage). Clearing your browser data, or using a different browser or device, starts the course fresh.</p>
  </section>

  <section class="panel" aria-labelledby="help">
    <h2 id="help" tabindex="-1">Help</h2>
    <h3>The first Run is slow</h3>
    <p>The first time you press Run or Check, the browser downloads the Java runtime. This can take a minute on a slow connection. Later runs reuse it, and each check usually finishes in a few seconds.</p>
    <h3>My program never finishes</h3>
    <p>A loop whose condition never becomes false keeps running. After 25 seconds the page offers a <strong>Restart Java</strong> button, which reloads the page; your code is saved first.</p>
    <h3>A check says it could not call my code</h3>
    <p>The hidden tests call the classes and methods named in the starter code. Keep those names and parameter types the same, and add any extra methods you like.</p>
    <h3>I want to start over</h3>
    <p>This removes all progress, scores, code and your certificate from this browser. It cannot be undone.</p>
    <div class="btn-row"><button type="button" class="btn btn-ghost" id="reset-progress"><i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Reset all course progress</button></div>
    <p role="status" aria-live="polite" id="reset-status"></p>
  </section>

  <section class="panel" aria-labelledby="accessibility">
    <h2 id="accessibility" tabindex="-1">Accessibility statement</h2>
    <p>This site aims to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at level AA. It was designed for keyboard, screen reader, zoom and low-vision use, and for low-powered devices.</p>
    <ul>
      <li>The <strong>accessibility settings</strong> button (bottom-left, and the second item in the reading order) can pause all animations and parallax, switch to high-contrast mode, hide decorative images, and enlarge text. Your device's reduced-motion and high-contrast preferences are honored automatically.</li>
      <li>Every page has a skip link, landmarks and a logical heading order. Menus and settings are native dialogs, so focus stays inside while they are open and Escape closes them.</li>
      <li>The code editor is a standard text area. Tab inserts spaces; press Escape and then Tab, or Shift and Tab, to leave it.</li>
      <li>Colors come from the course palette, adjusted where needed so text reaches at least 4.5:1 contrast and controls at least 3:1. Controls are at least 44 by 44 pixels.</li>
      <li>Results, errors and test outcomes are announced to screen readers through live regions, and nothing relies on color alone.</li>
      <li>The introduction video has closed captions, which are on by default, and a full transcript. The video shows no on-screen text, so the narration and captions carry all of its content.</li>
    </ul>
    <p>Known limitations: the TaskBoard preview and certificate preview are drawn for sighted users, with text alternatives provided; the PDF certificate is an image with a hidden text layer for names in Western European alphabets. If you meet a barrier, please report it through the course's GitHub issues page.</p>
  </section>

  <section class="panel" aria-labelledby="ai">
    <h2 id="ai">Responsible use of AI</h2>
    <p>The module illustrations, the introduction video and the capstone briefing deck are AI-generated, and each one is labeled where it appears. The illustrations deliberately contain no text, because image models still garble words; real code is always shown as code. Every code sample and exercise in this course was compiled and run against its tests with a Java 21 compiler before publication.</p>
    <p>Please never paste real passwords, keys, tokens or personal data into the course editor or any online tool. Use made-up practice values.</p>
    <p>Hidden tests run in your browser, so a determined learner could find them. The course is designed for learning rather than proctored certification.</p>
  </section>

  <section class="panel" aria-labelledby="license">
    <h2 id="license">License and credits</h2>
    <p>The course website code is released under the <a href="LICENSE">MIT License</a>.</p>
    <ul>
      <li><a href="https://www.w3schools.com/w3css/">W3.CSS</a> by W3Schools (free to use) for the base styles.</li>
      <li><a href="https://fontawesome.com/">Font Awesome Free</a> icons (icons CC BY 4.0, fonts SIL OFL 1.1, code MIT).</li>
      <li><a href="https://cheerpj.com/">CheerpJ</a> by Leaning Technologies runs Java in the browser (free for educational and personal use; see its license).</li>
      <li><a href="https://github.com/parallax/jsPDF">jsPDF</a> (MIT) creates the certificate PDF.</li>
    </ul>
  </section>
  </div>`;

  main.querySelector('#reset-progress').addEventListener('click', async (e) => {
    if (!await confirmDialog({ opener: e.currentTarget, title: 'Reset all progress?', message: 'This clears all course progress, scores, saved code and your certificate in this browser. It cannot be undone.', confirmLabel: 'Reset everything', icon: 'triangle-exclamation', danger: true })) return;
    Object.keys(localStorage).filter((k) => k.startsWith('jzb-') && k !== 'jzb-prefs').forEach((k) => localStorage.removeItem(k));
    resetAll();
    main.querySelector('#reset-status').textContent = 'All progress has been reset. The course map now starts from Module 0.';
  });

  if (location.hash) document.getElementById(location.hash.slice(1))?.focus();
}
