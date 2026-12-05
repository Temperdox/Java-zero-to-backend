// A small calendar popover in the site's style, used instead of the browser's date picker (which cannot be styled).
// It writes the chosen date into a text field as YYYY-MM-DD, so typing a date by hand still works.
// Clicking the month and year title switches to a month grid, and clicking again to a year grid, for coarse jumps.
// Keyboard: arrow keys move by day or week, Page Up/Down by month, Home/End to the week's ends, Enter picks, Escape closes.

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const sameDay = (a, b) => a && b && iso(a) === iso(b);
function parse(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((s || '').trim());
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getMonth() === +m[2] - 1 ? d : null;
}

/**
 * Wires a calendar popover to a text input and the button that opens it.
 * @param {HTMLInputElement} input  receives the date as YYYY-MM-DD
 * @param {HTMLButtonElement} button  opens and closes the calendar
 * @param {{ maxToday?: boolean }} options  maxToday blocks dates after today
 */
export function attachDatePicker(input, button, { maxToday = true } = {}) {
  const pop = document.createElement('div');
  pop.className = 'dp';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', 'Choose a date');
  pop.hidden = true;
  button.after(pop);
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-expanded', 'false');

  let view;   // first day of the month on show
  let focus;  // the day that has keyboard focus
  let mode = 'days'; // 'days', 'months' or 'years'
  const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  const tooLate = (d) => maxToday && d > today();

  function render() {
    if (mode === 'months') return renderMonths();
    if (mode === 'years') return renderYears();
    return renderDays();
  }

  function head(title, label, prevOff, nextOff, prevLabel, nextLabel) {
    return `<div class="dp-head">
        <button type="button" class="dp-nav" data-step="-1" aria-label="${prevLabel}" ${prevOff ? 'disabled' : ''}><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
        <button type="button" class="dp-title" data-act="zoom" aria-live="polite" aria-label="${label}">${title}${mode === 'years' ? '' : ' <i class="fa-solid fa-caret-down" aria-hidden="true"></i>'}</button>
        <button type="button" class="dp-nav" data-step="1" aria-label="${nextLabel}" ${nextOff ? 'disabled' : ''}><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
      </div>`;
  }

  const foot = `<div class="dp-foot">
        <button type="button" class="dp-link" data-act="clear">Clear</button>
        <button type="button" class="dp-link dp-today" data-act="today">Today</button>
      </div>`;

  // A 3 by 4 grid of the months in the year on show.
  function renderMonths() {
    const y = view.getFullYear();
    const sel = parse(input.value);
    const t = today();
    const cells = MONTHS.map((name, i) => {
      const off = maxToday && new Date(y, i, 1) > t;
      const cls = ['dp-cell'];
      if (y === t.getFullYear() && i === t.getMonth()) cls.push('is-today');
      if (sel && y === sel.getFullYear() && i === sel.getMonth()) cls.push('is-selected');
      return `<button type="button" class="${cls.join(' ')}" data-month="${i}" aria-label="${name} ${y}" tabindex="${i === view.getMonth() ? 0 : -1}" ${off ? 'disabled' : ''}>${name.slice(0, 3)}</button>`;
    }).join('');
    pop.innerHTML = head(String(y), `${y}, choose a year`, false, maxToday && y >= t.getFullYear(), 'Previous year', 'Next year')
      + `<div class="dp-cells" role="group" aria-label="Months of ${y}">${cells}</div>` + foot;
  }

  // A 3 by 4 grid of twelve years, paged twelve at a time.
  function renderYears() {
    const t = today();
    const first = view.getFullYear() - (((view.getFullYear() % 12) + 12) % 12);
    const sel = parse(input.value);
    let cells = '';
    for (let y = first; y < first + 12; y++) {
      const off = maxToday && y > t.getFullYear();
      const cls = ['dp-cell'];
      if (y === t.getFullYear()) cls.push('is-today');
      if (sel && y === sel.getFullYear()) cls.push('is-selected');
      cells += `<button type="button" class="${cls.join(' ')}" data-year="${y}" tabindex="${y === view.getFullYear() ? 0 : -1}" ${off ? 'disabled' : ''}>${y}</button>`;
    }
    pop.innerHTML = head(`${first} to ${first + 11}`, `Years ${first} to ${first + 11}`, false, maxToday && first + 12 > t.getFullYear(), 'Previous twelve years', 'Next twelve years')
      + `<div class="dp-cells" role="group" aria-label="Years ${first} to ${first + 11}">${cells}</div>` + foot;
  }

  function renderDays() {
    const sel = parse(input.value);
    const y = view.getFullYear();
    const m = view.getMonth();
    const start = new Date(y, m, 1 - new Date(y, m, 1).getDay()); // the Sunday on or before the 1st
    const nextDisabled = maxToday && new Date(y, m + 1, 1) > today();
    let cells = '';
    for (let i = 0; i < 42; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const cls = ['dp-day'];
      if (d.getMonth() !== m) cls.push('is-outside');
      if (sameDay(d, today())) cls.push('is-today');
      if (sameDay(d, sel)) cls.push('is-selected');
      const off = tooLate(d);
      cells += `${i % 7 === 0 ? '<div class="dp-row" role="row">' : ''}<button type="button" role="gridcell" class="${cls.join(' ')}" data-date="${iso(d)}"
        tabindex="${sameDay(d, focus) ? 0 : -1}" aria-label="${DAY_NAMES[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}${sameDay(d, today()) ? ', today' : ''}"
        ${sameDay(d, sel) ? 'aria-selected="true"' : ''} ${off ? 'disabled aria-disabled="true"' : ''}>${d.getDate()}</button>${i % 7 === 6 ? '</div>' : ''}`;
    }
    pop.innerHTML = head(`${MONTHS[m]} ${y}`, `${MONTHS[m]} ${y}, choose a month and year`, false, nextDisabled, 'Previous month', 'Next month') + `
      <div class="dp-grid" role="grid" aria-label="${MONTHS[m]} ${y}">
        <div class="dp-row dp-dow" role="row">${DAYS.map((d, i) => `<span role="columnheader" aria-label="${DAY_NAMES[i]}">${d}</span>`).join('')}</div>
        ${cells}
      </div>` + foot;
  }

  function focusDay() {
    const b = pop.querySelector(`[data-date="${iso(focus)}"]`);
    if (b) b.focus();
  }

  function moveTo(d) {
    if (tooLate(d)) d = today();
    focus = d;
    if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear()) view = new Date(d.getFullYear(), d.getMonth(), 1);
    render();
    focusDay();
  }

  function open() {
    const sel = parse(input.value);
    focus = sel && !tooLate(sel) ? sel : today();
    view = new Date(focus.getFullYear(), focus.getMonth(), 1);
    mode = 'days';
    render();
    pop.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    focusDay();
    document.addEventListener('pointerdown', outside, true);
  }

  function close(returnFocus = true) {
    if (pop.hidden) return;
    pop.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', outside, true);
    if (returnFocus) button.focus();
  }

  function pick(value) {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    close(false);
    input.focus();
  }

  function outside(e) {
    if (!pop.contains(e.target) && !button.contains(e.target)) close(false);
  }

  button.addEventListener('click', () => (pop.hidden ? open() : close()));

  pop.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || t.disabled) return;
    if (t.dataset.step && mode !== 'days') {
      const n = Number(t.dataset.step) * (mode === 'years' ? 12 : 1);
      view = new Date(view.getFullYear() + n, view.getMonth(), 1);
      render();
      pop.querySelector(`[data-step="${t.dataset.step}"]`).focus();
    } else if (t.dataset.act === 'zoom') {
      if (mode === 'years') return;
      mode = mode === 'days' ? 'months' : 'years';
      render();
      (pop.querySelector('.dp-cells [tabindex="0"]:not(:disabled)') || pop.querySelector('.dp-title')).focus();
    } else if (t.dataset.year) {
      view = new Date(Number(t.dataset.year), view.getMonth(), 1);
      mode = 'months';
      render();
      (pop.querySelector('.dp-cells [tabindex="0"]:not(:disabled)') || pop.querySelector('.dp-cells button:not(:disabled)')).focus();
    } else if (t.dataset.month) {
      view = new Date(view.getFullYear(), Number(t.dataset.month), 1);
      focus = new Date(view.getFullYear(), view.getMonth(), Math.min(focus.getDate(), new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate()));
      if (tooLate(focus)) focus = today();
      mode = 'days';
      render();
      focusDay();
    } else if (t.dataset.step) {
      view = new Date(view.getFullYear(), view.getMonth() + Number(t.dataset.step), 1);
      focus = new Date(view.getFullYear(), view.getMonth(), Math.min(focus.getDate(), 28));
      if (tooLate(focus)) focus = today();
      render();
      pop.querySelector(`[data-step="${t.dataset.step}"]`).focus();
    } else if (t.dataset.date) {
      pick(t.dataset.date);
    } else if (t.dataset.act === 'today') {
      pick(iso(today()));
    } else if (t.dataset.act === 'clear') {
      pick('');
    }
  });

  pop.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (mode === 'days') close();
      else { mode = mode === 'years' ? 'months' : 'days'; render(); (mode === 'days' ? focusDay() : pop.querySelector('.dp-title').focus()); }
      return;
    }
    if (e.target.classList.contains('dp-cell')) {
      const cells = [...pop.querySelectorAll('.dp-cell')];
      const i = cells.indexOf(e.target);
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key];
      const next = step && cells[i + step];
      if (step) e.preventDefault();
      if (next && !next.disabled) { cells.forEach((c) => (c.tabIndex = -1)); next.tabIndex = 0; next.focus(); }
      return;
    }
    if (!e.target.classList.contains('dp-day')) return;
    const f = focus;
    const by = (days) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + days);
    const moves = {
      ArrowLeft: () => by(-1), ArrowRight: () => by(1), ArrowUp: () => by(-7), ArrowDown: () => by(7),
      Home: () => by(-f.getDay()), End: () => by(6 - f.getDay()),
      PageUp: () => new Date(f.getFullYear(), f.getMonth() - 1, Math.min(f.getDate(), 28)),
      PageDown: () => new Date(f.getFullYear(), f.getMonth() + 1, Math.min(f.getDate(), 28)),
    };
    if (moves[e.key]) { e.preventDefault(); moveTo(moves[e.key]()); }
  });

  // Keep Tab inside the open calendar, like other dialogs on the site.
  pop.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const items = [...pop.querySelectorAll('button:not([disabled])')].filter((b) => !b.matches('.dp-day, .dp-cell') || b.tabIndex === 0);
    const i = items.indexOf(document.activeElement);
    const next = items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length];
    e.preventDefault();
    next.focus();
  });

  return { open, close };
}
