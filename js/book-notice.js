const KEY = 'snu-book-6b-added-2026-11';
const WEEK = 7 * 24 * 60 * 60 * 1000;
function read(storage, key) { try { return window[storage].getItem(key); } catch { return null; } }
function write(storage, key, value) { try { window[storage].setItem(key, value); } catch {} }
// Shown to signed-in learners only, and at most once per page load even when
// session storage is unavailable.
let shown = false;
export function initBookNotice() {
  if (shown || document.querySelector('#book-update-notice')) return;
  if (read('sessionStorage', KEY) === 'closed' || Number(read('localStorage', KEY)) > Date.now()) return;
  shown = true;
  const previous = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.id = 'book-update-notice';
  dialog.setAttribute('aria-labelledby', 'book-update-title');
  dialog.setAttribute('aria-describedby', 'book-update-description');
  dialog.innerHTML = `<button type="button" class="secondary book-notice-x" aria-label="Close book update notice" autofocus>×</button>
    <p class="eyebrow">Library update</p>
    <h2 id="book-update-title">SNU Korean 6B is now available!</h2>
    <p id="book-update-description">All 12 books are now available. 6B adds eight chapters, 971 vocabulary cards and 64 grammar questions. Standard covers topic glossaries; Hard covers other glossary entries and workbook notes. Reminder: 6A workbook page 42 is missing from both source copies; any notes on that page are not included.</p>
    <p class="muted">Choose Level 6, select book B, and start learning.</p>
    <div class="book-notice-actions"><button type="button" data-dismiss="visit">Close</button><button type="button" class="secondary" data-dismiss="week">Hide for a week</button></div>`;
  const dismiss = week => {
    if (week) write('localStorage', KEY, String(Date.now() + WEEK));
    else write('sessionStorage', KEY, 'closed');
    dialog.close();
  };
  dialog.querySelector('.book-notice-x').onclick = () => dismiss(false);
  dialog.querySelector('[data-dismiss="visit"]').onclick = () => dismiss(false);
  dialog.querySelector('[data-dismiss="week"]').onclick = () => dismiss(true);
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(false); });
  dialog.addEventListener('close', () => { dialog.remove(); if (previous?.isConnected) previous.focus(); }, {once:true});
  document.body.append(dialog);
  dialog.showModal();
}
