/* Utility UI condivise: Toast, Animazioni Valute, Banner e Timer Ondata */
import { game, profile } from './state.js';
import { SVG_GEAR, SVG_KEY, SVG_GEM, SVG_ENERGY } from '../assets/svg-icons.js';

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

export function haptic(ms = 10) {
    try {
        if (profile?.settings?.vibrate === false) return;
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            navigator.vibrate(ms);
        }
    } catch (_) {}
}

/* Animazione fly-to-counter quando si riscatta una valuta */
const FLY_TARGET = { tech: 'curr-tech', gear: 'curr-tech', keys: 'curr-keys', key: 'curr-keys', gems: 'curr-gems', gem: 'curr-gems', energy: 'home-energy-pill' };
const FLY_SVG = { tech: SVG_GEAR, gear: SVG_GEAR, keys: SVG_KEY, key: SVG_KEY, gems: SVG_GEM, gem: SVG_GEM, energy: SVG_ENERGY };

export function flyRewardToCounter(kind, fromEl = null) {
    const targetId = FLY_TARGET[kind];
    const svg = FLY_SVG[kind];
    if (!targetId || !svg) return;
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        bumpElement(targetId);
        return;
    }
    const tr = targetEl.getBoundingClientRect();
    const sr = fromEl && fromEl.getBoundingClientRect ? fromEl.getBoundingClientRect() : null;
    const sx = sr && sr.width > 0 ? sr.left + sr.width / 2 : window.innerWidth / 2;
    const sy = sr && sr.height > 0 ? sr.top + sr.height / 2 : window.innerHeight * 0.55;
    const tx = tr.left + tr.width / 2;
    const ty = tr.top + tr.height / 2;

    const node = document.createElement('div');
    node.className = 'fly-reward-ico';
    node.innerHTML = svg;
    node.style.left = `${sx}px`;
    node.style.top = `${sy}px`;
    document.body.appendChild(node);

    requestAnimationFrame(() => {
        node.style.transform = `translate3d(${tx - sx}px, ${ty - sy}px, 0) scale(0.55)`;
        node.style.opacity = '0.25';
    });
    setTimeout(() => {
        node.remove();
        bumpElement(targetId);
    }, 520);
}
