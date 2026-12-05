// A confirmation dialog in the site's style, used instead of the browser's confirm() box.
// Built on <dialog> with showModal(), so focus stays inside it, Escape cancels, and focus returns to the
// button that opened it. It is announced as an alert dialog with its title and message.

import { esc } from './layout.js';

let seq = 0;

/**
 * Asks the learner to confirm an action.
 * @param {{ title: string, message: string, confirmLabel: string, cancelLabel?: string, icon?: string, danger?: boolean }} o
 *   icon is a Font Awesome solid icon name without the fa- prefix; danger styles the confirm button for actions
 *   that cannot be undone; opener is the button to return focus to.
 * @returns {Promise<boolean>} true when the learner confirms
 */
export function confirmDialog({ title, message, confirmLabel, cancelLabel = 'Cancel', icon = 'circle-question', danger = false, opener: from = null }) {
  return new Promise((resolve) => {
    const id = `cd-${++seq}`;
    const opener = from || document.activeElement; // Safari does not focus a clicked button, so callers pass it
    const dlg = document.createElement('dialog');
    dlg.className = 'confirm-dialog';
    dlg.setAttribute('role', 'alertdialog');
    dlg.setAttribute('aria-labelledby', `${id}-t`);
    dlg.setAttribute('aria-describedby', `${id}-m`);
    dlg.innerHTML = `
      <span class="confirm-icon${danger ? ' is-danger' : ''}" aria-hidden="true"><i class="fa-solid fa-${esc(icon)}"></i></span>
      <h2 class="confirm-title" id="${id}-t">${esc(title)}</h2>
      <p class="confirm-message" id="${id}-m">${esc(message)}</p>
      <div class="confirm-actions">
        <button type="button" class="btn btn-ghost" data-answer="no">${esc(cancelLabel)}</button>
        <button type="button" class="btn ${danger ? 'btn-accent' : 'btn-primary'}" data-answer="yes">${esc(confirmLabel)}</button>
      </div>`;
    document.body.append(dlg);
    let answer = false;
    dlg.addEventListener('click', (e) => {
      const b = e.target.closest('[data-answer]');
      if (b) { answer = b.dataset.answer === 'yes'; dlg.close(); }
    });
    dlg.addEventListener('close', () => {
      dlg.remove();
      if (opener && document.contains(opener)) opener.focus();
      resolve(answer);
    }, { once: true });
    dlg.showModal();
    dlg.querySelector('[data-answer="no"]').focus(); // the safe choice has focus, so a stray Enter does nothing harmful
  });
}
