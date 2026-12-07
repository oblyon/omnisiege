/* Utility UI condivise: Toast, Animazioni Valute, Banner e Timer Ondata */
import { game } from './state.js';

let toastTimer = null;
export function showToast(msg) {
    const el = document.getElementById('hub-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
}

export function bumpElement(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
}

let waveBannerTimer = null;
export function showWaveBanner(text, kind = '') {
    const el = document.getElementById('wave-banner');
    if (!el) return;
    el.textContent = text;
    el.className = kind ? kind : '';
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(waveBannerTimer);
    waveBannerTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

export function setWaveTimerUI(text) {
    if (game.lastWaveTimerText !== text) {
        game.lastWaveTimerText = text;
        document.getElementById('ui-wave-timer').textContent = text;
    }
}

export function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* Modale di conferma riutilizzabile: restituisce una Promise<boolean> */
let confirmResolver = null;
export function confirmDialog({ title = 'Confermi?', html = '', okLabel = 'Conferma', cancelLabel = 'Annulla', danger = false, okDisabled = false } = {}) {
    const modal = document.getElementById('confirm-modal');
    if (!modal) return Promise.resolve(window.confirm(title));
    if (confirmResolver) confirmResolver(false);
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-body').innerHTML = html;
    const okBtn = document.getElementById('btn-confirm-ok');
    const cancelBtn = document.getElementById('btn-confirm-cancel');
    okBtn.innerHTML = okLabel;
    okBtn.className = danger ? 'btn-danger' : 'btn-primary';
    okBtn.disabled = Boolean(okDisabled);
    cancelBtn.textContent = cancelLabel;
    modal.classList.add('open');
    return new Promise((resolve) => {
        const close = (val) => {
            modal.classList.remove('open');
            okBtn.onclick = null;
            cancelBtn.onclick = null;
            modal.onclick = null;
            confirmResolver = null;
            resolve(val);
        };
        confirmResolver = close;
        okBtn.onclick = () => close(true);
        cancelBtn.onclick = () => close(false);
        modal.onclick = (e) => { if (e.target === modal) close(false); };
    });
}

export function isConfirmOpen() {
    return Boolean(confirmResolver);
}

export function cancelConfirm() {
    if (confirmResolver) confirmResolver(false);
}
