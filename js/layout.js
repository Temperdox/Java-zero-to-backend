// Shared page chrome: header, hamburger drawer, accessibility settings, footer, and light motion.
import { COURSE, MODULES, LEVELS, moduleUrl } from './course.js';
import { getState, moduleStatus, completedCount } from './store.js';
import { colorInlineCode } from './highlight.js';

const PREFS_KEY = 'jzb-prefs';
const PREF_DEFS = [
  { key: 'noMotion', cls: 'no-motion', label: 'Pause animations and movement', desc: 'Stops transitions, parallax scrolling and the sliding menu. On by default if your device asks for reduced motion.' },
  { key: 'hc', cls: 'hc', label: 'High-contrast mode', desc: 'Black background, white text and yellow controls.' },
  { key: 'hideDeco', cls: 'hide-deco', label: 'Hide decorative images', desc: 'Removes the illustrations and the hero image so pages are quieter and lighter.' },
  { key: 'largeText', cls: 'large-text', label: 'Larger text', desc: 'Increases all text by 25 percent.' },
];

export function getPrefs() {
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); } catch (e) { prefs = {}; }
  if (prefs.noMotion === undefined) prefs.noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefs.hc === undefined) prefs.hc = window.matchMedia('(prefers-contrast: more)').matches;
  return prefs;
}

function applyPrefs(prefs) {
  const root = document.documentElement;
  for (const def of PREF_DEFS) root.classList.toggle(def.cls, !!prefs[def.key]);
  root.classList.toggle('drawer-anim', !prefs.noMotion);
  document.dispatchEvent(new Event('motionchange'));
  document.querySelectorAll('video').forEach((v) => { if (prefs.noMotion && !v.paused) v.pause(); });
}

export function motionAllowed() {
  return !document.documentElement.classList.contains('no-motion');
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export { esc };

function currentPage() {
  const path = location.pathname.split('/').pop() || 'index.html';
  const m = new URLSearchParams(location.search).get('m');
  return { path, m: m === null ? null : Number(m) };
}

const STATUS_TEXT = { next: 'Up next', redo: 'Redo', done: 'Complete', open: 'Open', locked: 'Locked' };
const STATUS_ICON = { next: 'fa-play', redo: 'fa-rotate-left', done: 'fa-check', open: 'fa-lock-open', locked: 'fa-lock' };

/** The label and icon for a module status from moduleStatus(), for example "next redo". */
export function statusParts(status) {
  const tokens = status.split(' ');
  const key = tokens.includes('redo') ? 'redo' : tokens[0];
  const label = tokens.includes('next') && key === 'redo' ? 'Redo next' : STATUS_TEXT[key];
  return { key, label, icon: STATUS_ICON[key], next: tokens.includes('next') };
}

function drawerHtml() {
  const { path, m } = currentPage();
  const state = getState();
  const done = completedCount();
  let html = `<div class="drawer-progress">
      <p><strong>${done} of ${MODULES.length}</strong> modules complete</p>
      <div class="progress-goal${done >= MODULES.length ? ' is-done' : ''}"><div class="progress" aria-hidden="true"><span style="width:${Math.round((done / MODULES.length) * 100)}%"></span></div><span class="goal-flag" aria-hidden="true"><i class="fa-solid fa-flag-checkered"></i></span></div>
    </div>
    <ul class="drawer-pages">
    <li><a href="index.html"${path === 'index.html' ? ' aria-current="page"' : ''}><i class="fa-solid fa-house" aria-hidden="true"></i> Home and course map</a></li>
    <li><a href="results.html"${path === 'results.html' ? ' aria-current="page"' : ''}><i class="fa-solid fa-award" aria-hidden="true"></i> Results and certificate</a></li>
    <li><a href="about.html"${path === 'about.html' ? ' aria-current="page"' : ''}><i class="fa-solid fa-circle-info" aria-hidden="true"></i> About, accessibility and help</a></li>
  </ul>`;
  for (const level of LEVELS) {
    html += `<h3 class="drawer-group">${level}</h3><ul class="drawer-modules">`;
    for (const mod of MODULES.filter((x) => x.level === level)) {
      const st = statusParts(moduleStatus(mod.id));
      const current = (mod.capstone && path === 'capstone.html') || (!mod.capstone && path === 'module.html' && m === mod.id);
      const inner = `<span class="num" aria-hidden="true">${mod.capstone ? '<i class="fa-solid fa-flag-checkered"></i>' : mod.id}</span>
        <span class="name">${mod.capstone ? 'Capstone: ' : `<span class="sr-only">Module ${mod.id}: </span>`}${esc(mod.short)}</span>
        <span class="state"><i class="fa-solid ${st.icon}" aria-hidden="true"></i> ${st.label}</span>`;
      const cls = `mod is-${st.key}${st.next ? ' is-next' : ''}`;
      html += st.key === 'locked'
        ? `<li><span class="${cls}" aria-disabled="true">${inner}</span></li>`
        : `<li><a class="${cls}" href="${moduleUrl(mod.id)}"${current ? ' aria-current="page"' : ''}>${inner}</a></li>`;
    }
    html += '</ul>';
  }
  html += `<p class="drawer-note">${state.freeNav ? 'All modules are open for your retake.' : 'Modules unlock in order as you complete them.'}</p>`;
  return html;
}

function headerHtml() {
  const { path } = currentPage();
  const link = (href, label) => `<a href="${href}"${path === href ? ' aria-current="page"' : ''}>${label}</a>`;
  return `
  <div class="wrap header-row">
    <button type="button" class="burger" id="menu-btn" aria-expanded="false" aria-controls="drawer">
      <span class="burger-lines" aria-hidden="true"><span></span><span></span><span></span></span>
      <span class="burger-label">Menu</span>
    </button>
    <a class="brand" href="index.html"><img class="brand-mark" src="img/favicon.svg" alt="" width="40" height="40"><span class="brand-text">${esc(COURSE.title)}</span></a>
    <nav class="top-links" aria-label="Main">
      ${link('index.html', 'Home')}${link('capstone.html', 'Capstone')}${link('results.html', 'Results')}${link('about.html', 'About')}
    </nav>
  </div>`;
}

function settingsHtml() {
  const prefs = getPrefs();
  const rows = PREF_DEFS.map((d) => `
    <div class="toggle-row">
      <label for="pref-${d.key}">${d.label}<span class="desc" id="pref-${d.key}-desc">${d.desc}</span></label>
      <input type="checkbox" role="switch" class="switch" id="pref-${d.key}" data-key="${d.key}" aria-describedby="pref-${d.key}-desc"${prefs[d.key] ? ' checked' : ''}>
    </div>`).join('');
  return `
    <div class="drawer-head"><h2 id="settings-title">Accessibility settings</h2>
      <button type="button" class="icon-btn" data-close aria-label="Close accessibility settings"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div>
    <div class="settings-body">
      <p class="desc" style="margin-top:0">Changes apply immediately and are remembered on this device.</p>
      ${rows}
      <div class="btn-row"><button type="button" class="btn btn-ghost btn-small" id="pref-reset">Restore defaults</button></div>
    </div>`;
}

function footerHtml() {
  return `<div class="wrap footer-grid">
    <div class="footer-brand">
      <a class="brand" href="index.html"><img class="brand-mark" src="img/favicon.svg" alt="" width="40" height="40"><span class="brand-text">${esc(COURSE.title)}</span></a>
      <p>A self-paced course from your first Java program to a secured backend API. Java runs in your browser, so there is nothing to install.</p>
    </div>
    <nav aria-label="Footer">
      <h2 class="footer-h">Course</h2>
      <ul><li><a href="index.html#map">Course map</a></li><li><a href="capstone.html">Capstone</a></li><li><a href="results.html">Results and certificate</a></li></ul>
    </nav>
    <div>
      <h2 class="footer-h">Help</h2>
      <ul><li><a href="about.html#help">Get help</a></li><li><a href="about.html#accessibility">Accessibility statement</a></li><li><a href="about.html#ai">Use of AI</a></li></ul>
    </div>
  </div>
  <div class="wrap footer-base">
    <p>Code licensed under the <a href="LICENSE">MIT License</a>. Illustrations are AI-generated and labeled where they appear.</p>
  </div>`;
}

export function initLayout() {
  colorInlineCode();
  document.documentElement.classList.add('js');
  // The page scrollbar's width, so full-width pieces (wide exercises) never cause sideways scrolling.
  const setSbw = () => document.documentElement.style.setProperty('--sbw', `${window.innerWidth - document.documentElement.clientWidth}px`);
  setSbw();
  window.addEventListener('resize', setSbw);
  applyPrefs(getPrefs());
  // Icons stay transparent until their font is ready (see the FA7 Solid Swap face in site.css).
  const iconsReady = () => document.documentElement.classList.add('icons-ready');
  if (document.fonts?.load) document.fonts.load('900 1em "FA7 Solid Swap"').then(iconsReady, iconsReady);
  else iconsReady();

  // Skip link and settings button come first in the reading order, so screen reader and keyboard users reach them immediately.
  const top = document.createElement('div');
  top.innerHTML = `<a class="skip-link" href="#main">Skip to main content</a>
    <button type="button" class="settings-fab" id="settings-btn" aria-haspopup="dialog" aria-controls="settings" aria-expanded="false">
      <i class="fa-solid fa-universal-access" aria-hidden="true"></i><span class="sr-only">Accessibility settings: pause motion, high contrast, hide decorative images, larger text</span>
    </button>`;
  document.body.prepend(...top.childNodes);

  const header = document.querySelector('header.site-header');
  if (header) header.innerHTML = headerHtml();
  const footer = document.querySelector('footer.site-footer');
  if (footer) footer.innerHTML = footerHtml();

  // The course menu is a disclosure panel under the header, so the hamburger stays visible and turns into the close button.
  const drawer = document.createElement('div');
  drawer.id = 'drawer';
  drawer.className = 'drawer';
  drawer.hidden = true;
  drawer.innerHTML = `<div class="drawer-scrim" data-close></div>
    <nav class="drawer-panel" aria-label="Course menu" tabindex="-1">${drawerHtml()}</nav>`;
  header.after(drawer);

  const settings = document.createElement('dialog');
  settings.id = 'settings';
  settings.className = 'settings';
  settings.setAttribute('aria-labelledby', 'settings-title');
  settings.innerHTML = settingsHtml();
  document.body.append(settings);

  wireDrawer(drawer, document.getElementById('menu-btn'));
  wireDialog(settings, document.getElementById('settings-btn'));

  settings.addEventListener('change', (e) => {
    const input = e.target.closest('input[data-key]');
    if (!input) return;
    const prefs = getPrefs();
    prefs[input.dataset.key] = input.checked;
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    applyPrefs(prefs);
    announce(`${input.labels[0].firstChild.textContent.trim()} ${input.checked ? 'on' : 'off'}.`);
  });
  settings.querySelector('#pref-reset').addEventListener('click', () => {
    localStorage.removeItem(PREFS_KEY);
    const prefs = getPrefs();
    applyPrefs(prefs);
    settings.querySelectorAll('input[data-key]').forEach((i) => { i.checked = !!prefs[i.dataset.key]; });
    announce('Settings restored to defaults.');
  });

  initReveal();
  initParallax();
}

function wireDrawer(drawer, button) {
  const panel = drawer.querySelector('.drawer-panel');
  const header = button.closest('.site-header');
  const outside = () => [
    ...[...document.body.children].filter((el) => el !== drawer && !el.matches('header.site-header, [aria-live], dialog')),
    ...header.querySelectorAll('.brand, .top-links'),
  ];
  // The menu opens under the button, and the button travels to the menu's right edge as it extends.
  const place = () => {
    const width = Math.min(400, document.documentElement.clientWidth);
    const left = 0; // the menu opens from the left edge of the screen, under the button
    drawer.style.setProperty('--drawer-left', left + 'px');
    drawer.style.setProperty('--drawer-w', width + 'px');
    // offsetLeft ignores the transform, so this is the button's resting position (the header spans the viewport).
    const btnLeft = button.offsetLeft + header.getBoundingClientRect().left;
    const openWidth = 46;
    document.documentElement.style.setProperty('--burger-dx', Math.max(0, left + width - 12 - openWidth - btnLeft) + 'px');
  };
  const setOpen = (open, returnFocus = true) => {
    if (open) {
      panel.innerHTML = drawerHtml();
      place();
      drawer.hidden = false;
      requestAnimationFrame(() => drawer.classList.add('open'));
      outside().forEach((el) => { el.inert = true; });
      document.documentElement.classList.add('menu-open');
      (panel.querySelector('[aria-current="page"]') || panel.querySelector('a')).focus({ preventScroll: true });
    } else {
      drawer.classList.remove('open');
      outside().forEach((el) => { el.inert = false; });
      document.documentElement.classList.remove('menu-open');
      const hide = () => { if (!drawer.classList.contains('open')) drawer.hidden = true; };
      if (motionAllowed()) setTimeout(hide, 400); else hide();
      if (returnFocus) button.focus();
    }
    button.setAttribute('aria-expanded', String(open));
    button.querySelector('.burger-label').textContent = open ? 'Close' : 'Menu';
  };
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  drawer.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') { e.preventDefault(); setOpen(false); }
  });
  window.addEventListener('resize', () => { if (button.getAttribute('aria-expanded') === 'true') place(); });
  window.addEventListener('pageshow', () => { if (button.getAttribute('aria-expanded') === 'true') setOpen(false, false); });
}

function wireDialog(dialog, opener, beforeOpen) {
  opener.addEventListener('click', () => {
    if (beforeOpen) beforeOpen();
    dialog.showModal();
    opener.setAttribute('aria-expanded', 'true');
  });
  dialog.addEventListener('close', () => {
    opener.setAttribute('aria-expanded', 'false');
    opener.focus();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]') || e.target === dialog) dialog.close();
  });
}

let liveRegion;
/** Sends a short message to screen readers. */
export function announce(message) {
  if (!liveRegion) {
    liveRegion = document.createElement('div');
    liveRegion.className = 'sr-only';
    liveRegion.setAttribute('role', 'status');
    liveRegion.setAttribute('aria-live', 'polite');
    document.body.append(liveRegion);
  }
  liveRegion.textContent = '';
  setTimeout(() => { liveRegion.textContent = message; }, 50);
}

/** Fades sections in as they scroll into view. Skipped entirely when motion is paused. */
export function initReveal(root = document) {
  // Include the root itself: a step host such as the quiz becomes a .reveal panel when it renders.
  const items = [...(root.matches?.('.reveal:not(.in)') ? [root] : []), ...root.querySelectorAll('.reveal:not(.in)')];
  if (!('IntersectionObserver' in window) || !motionAllowed()) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
    }
  }, { rootMargin: '0px 0px -40px 0px' });
  items.forEach((el) => io.observe(el));
}

/**
 * Light parallax: elements with data-parallax="0.2" drift at a fraction of the scroll speed while on screen.
 * One transform per animation frame, only for visible elements, and none when motion is paused.
 */
function initParallax() {
  const items = new Set();
  const visible = new Set();
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    for (const el of visible) {
      if (!motionAllowed()) { el.style.transform = ''; continue; }
      // The image is 30 percent taller than its frame (see .parallax-layer), so it can drift up to 15 percent either way.
      const box = el.parentElement.getBoundingClientRect();
      const max = box.height * 0.15;
      const shift = Math.max(-max, Math.min(max, (vh * 0.3 - box.top) * Number(el.dataset.parallax || 0.2)));
      el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    }
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const e of entries) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); }
    request();
  }) : null;
  const scan = () => document.querySelectorAll('[data-parallax]').forEach((el) => {
    if (items.has(el)) return;
    items.add(el);
    if (io) io.observe(el); else visible.add(el);
  });
  scan();
  new MutationObserver(scan).observe(document.getElementById('main') || document.body, { childList: true, subtree: true });
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  document.addEventListener('motionchange', request);
}

/** Responsive image markup for a module illustration. */
export function pictureHtml(base, alt, sizes = '(min-width: 1100px) 1060px, 100vw', loading = 'lazy') {
  const src = (s) => `img/modules/${base}-${s}.webp`;
  // An eager image is the page's largest one (its LCP element), so it is fetched at high priority.
  const priority = loading === 'eager' ? ' fetchpriority="high"' : '';
  return `<img src="${src('md')}" srcset="${src('sm')} 480w, ${src('md')} 960w, ${src('lg')} 1344w" sizes="${sizes}" alt="${esc(alt)}" loading="${loading}"${priority} decoding="async" width="960" height="549">`;
}

/** Starts the largest image's download before the page content (and its <img>) exists. */
export function preloadPicture(base, sizes) {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.fetchPriority = 'high';
  link.setAttribute('imagesrcset', ['sm 480w', 'md 960w', 'lg 1344w'].map((s) => `img/modules/${base}-${s.replace(' ', '.webp ')}`).join(', '));
  link.setAttribute('imagesizes', sizes);
  document.head.append(link);
}

export function formatMinutes(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h} h ${m ? m + ' min' : ''}`.trim() : `${m} min`;
}

export function formatDuration(ms) {
  const min = Math.round(ms / 60000);
  return formatMinutes(min);
}
