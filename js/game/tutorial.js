/* Tutorial Interattivo Non-Bloccante (5 step alla prima partita in Zona 1) */
import { profile, game } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';

const STEPS = [
    {
        title: '1/5 • Seleziona una Torre',
        text: 'Tocca una carta nella barra in basso (es. Cannone) per prepararti a costruire.'
    },
    {
        title: '2/5 • Posiziona nell\'Arena',
        text: 'Tocca una piazzola libera illuminata nell\'arena per schierare la torre.'
    },
    {
        title: '3/5 • Ispeziona una Torre',
        text: 'Tocca una torre già costruita (o la Base Centrale) per vedere statistiche, moduli e potenziamenti.'
    },
    {
        title: '4/5 • Potenzia la Difesa',
        text: 'Premi il pulsante Potenzia nell\'ispettore (o nel footer) per salire di Tier materiale.'
    },
    {
        title: '5/5 • Tattica Avanzata',
        text: 'Installa un Modulo Speciale su una torre oppure anticipa un\'ondata per monete bonus!'
    }
];

let curStep = -1;
let skipListenerBound = false;

function handleSkipTutorialEvent(e) {
    const skipBtn = e.target?.closest?.('#btn-tut-skip');
    if (!skipBtn) return;
    e.preventDefault();
    e.stopPropagation();
    stopTutorial(true);
}

function ensureSkipDelegation() {
    if (skipListenerBound) return;
    skipListenerBound = true;
    document.addEventListener('click', handleSkipTutorialEvent, true);
    document.addEventListener('pointerup', handleSkipTutorialEvent, true);
}

function renderTutorialBanner() {
    ensureSkipDelegation();
    const el = document.getElementById('tutorial-banner');
    if (!el) return;
    if (curStep < 0 || curStep >= STEPS.length || !game.active) {
        el.classList.remove('show');
        el.style.display = 'none';
        el.style.pointerEvents = 'none';
        return;
    }
    const st = STEPS[curStep];
    const titleEl = document.getElementById('tut-title');
    const textEl = document.getElementById('tut-text');
    if (titleEl) titleEl.textContent = st.title;
    if (textEl) textEl.textContent = st.text;
    el.style.display = 'flex';
    el.style.pointerEvents = 'auto';
    el.classList.add('show');
}

export function startTutorialIfNeeded(force = false) {
    ensureSkipDelegation();
    if (!force && (profile.tutorialDone || (game.level && game.level.id !== 1))) {
        curStep = -1;
        renderTutorialBanner();
        return;
    }
    curStep = 0;
    renderTutorialBanner();
}

export function stopTutorial(markDone = false) {
    curStep = -1;
    if (markDone) {
        profile.tutorialDone = true;
        saveProfile();
    }
    renderTutorialBanner();
}

export function notifyTutorialEvent(evt) {
    if (curStep < 0 || !game.active) return;
    const match =
        (curStep === 0 && evt === 'select_card') ||
        (curStep === 1 && evt === 'build_tower') ||
        (curStep === 2 && evt === 'inspect') ||
        (curStep === 3 && evt === 'upgrade') ||
        (curStep === 4 && (evt === 'module' || evt === 'early_wave'));
    if (!match) return;

    curStep++;
    if (curStep >= STEPS.length) {
        const firstTime = !profile.tutorialDone;
        profile.tutorialDone = true;
        if (firstTime) {
            profile.gems += 20;
            showToast('Tutorial completato! +20 💎 Diamanti');
        } else {
            showToast('Tutorial completato!');
        }
        playSfx('victory');
        saveProfile();
        curStep = -1;
    } else {
        playSfx('coin');
    }
    renderTutorialBanner();
}
