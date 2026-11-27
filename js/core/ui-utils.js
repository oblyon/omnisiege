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
