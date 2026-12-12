/* Utility UI condivise: Toast, Animazioni Valute, Banner e Timer Ondata */
import { game, profile } from './state.js';
import { SVG_GEAR, SVG_KEY_IRON, SVG_KEY_GOLD, SVG_KEY_DIAMOND, SVG_KEY_ASTRAL, SVG_GEM, SVG_ENERGY } from '../assets/svg-icons.js';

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
        document.getElementById('ui-wave-timer').innerHTML = text;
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

/* Animazione sciame "Flying Resources" (8-12 icone con traiettoria curva + count-up sul contatore Top Bar) */
const FLY_TARGET = {
    tech: 'curr-tech', gear: 'curr-tech',
    keys: 'curr-key-iron', key: 'curr-key-iron',
    iron: 'curr-key-iron', gold: 'curr-key-gold', diamond: 'curr-key-diamond', astral: 'curr-key-astral',
    gems: 'curr-gems', gem: 'curr-gems',
    energy: 'home-energy-pill'
};
const FLY_SVG = {
    tech: SVG_GEAR, gear: SVG_GEAR,
    keys: SVG_KEY_GOLD, key: SVG_KEY_GOLD,
    iron: SVG_KEY_IRON, gold: SVG_KEY_GOLD, diamond: SVG_KEY_DIAMOND, astral: SVG_KEY_ASTRAL,
    gems: SVG_GEM, gem: SVG_GEM,
    energy: SVG_ENERGY
};

export function spawnUiBurst(fromEl, color = '#38bdf8', count = 14) {
    if (!fromEl || typeof document === 'undefined') return;
    const r = fromEl.getBoundingClientRect();
    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.5;
    for (let i = 0; i < count; i++) {
        const p = document.createElement('span');
        p.className = 'ui-click-spark';
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const dist = 26 + Math.random() * 44;
        p.style.left = `${cx}px`;
        p.style.top = `${cy}px`;
        p.style.setProperty('--sx', `${Math.round(Math.cos(ang) * dist)}px`);
        p.style.setProperty('--sy', `${Math.round(Math.sin(ang) * dist)}px`);
        p.style.setProperty('--sc', i % 3 === 0 ? '#ffffff' : color);
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 520);
    }
}

export function animateCounterCountUp(elId, fromVal, toVal, duration = 420) {
    const el = document.getElementById(elId);
    if (!el || !Number.isFinite(fromVal) || !Number.isFinite(toVal) || fromVal === toVal) return;
    const t0 = performance.now();
    const step = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        const ease = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(fromVal + (toVal - fromVal) * ease));
        if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

export function flyRewardToCounter(kind, fromEl = null, count = 9, countUp = null) {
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

    const swarmCount = Math.max(1, Math.min(12, count));
    for (let i = 0; i < swarmCount; i++) {
        const delay = i * 38;
        const spreadX = (Math.random() - 0.5) * 76;
        const spreadY = (Math.random() - 0.5) * 44 - 22;
        const dur = 520 + Math.random() * 160;

        setTimeout(() => {
            const node = document.createElement('div');
            node.className = 'fly-reward-ico';
            node.innerHTML = svg;
            node.style.left = `${sx}px`;
            node.style.top = `${sy}px`;
            document.body.appendChild(node);

            const midX = (tx - sx) * 0.42 + spreadX;
            const midY = (ty - sy) * 0.42 + spreadY - 40;

            const anim = node.animate([
                { transform: 'translate3d(-50%, -50%, 0) scale(0.7)', opacity: 0.95 },
                { transform: `translate3d(calc(-50% + ${midX}px), calc(-50% + ${midY}px), 0) scale(1.12)`, opacity: 1, offset: 0.42 },
                { transform: `translate3d(calc(-50% + ${tx - sx}px), calc(-50% + ${ty - sy}px), 0) scale(0.55)`, opacity: 0.25 }
            ], {
                duration: dur,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'forwards'
            });

            anim.onfinish = () => {
                node.remove();
                bumpElement(targetId);
                if (i === 0 && countUp) {
                    animateCounterCountUp(targetId, countUp.from, countUp.to, 380);
                }
            };
        }, delay);
    }
}
