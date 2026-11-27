/* Coordinatore Hub: Navigazione Tab, Badge di Notifica e Rendering Globale */
import { LEVELS } from '../config/levels.js';
import { TOWER_DEFS } from '../config/towers.js';
import { SKILL_NODES } from '../config/progression.js';
import { SVG_SPEAKER_ON, SVG_SPEAKER_OFF } from '../assets/svg-icons.js';
import { profile, getZoneProg, uiState, callbacks } from '../core/state.js';
import { updateAccountHeaderUI } from '../core/storage.js';
import { renderHomeTab } from './home.js';
import { renderDeckTab, clearDeckSwapMode } from './deck.js';
import { renderShopTab } from './shop.js';
import { renderSkillTreeTab, isSkillUnlocked } from './skills.js';

export function switchHubTab(tabName) {
    if (tabName !== 'deck' && typeof clearDeckSwapMode === 'function') clearDeckSwapMode();
    uiState.activeHubTab = tabName;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + tabName));
}

export function updateNavBadges() {
    // 1. Badge Home: casse milestone riscattabili su qualsiasi zona sbloccata
    let claimableCount = 0;
    for (let z = 1; z <= profile.unlockedLevel; z++) {
        const zp = getZoneProg(profile, z);
        for (const ms of [10, 15, 20]) {
            if (zp.bestRound >= ms && !zp.claimed[ms]) claimableCount++;
        }
    }
    const bHome = document.getElementById('badge-home');
    bHome.textContent = claimableCount;
    bHome.classList.toggle('show', claimableCount > 0);

    // 2. Badge Mazzo: carte potenziabili
    let upgCards = 0;
    for (const def of Object.values(TOWER_DEFS)) {
        const st = profile.cards[def.id];
        if (st && st.owned && st.level < 5 && st.copies >= st.level * 2 && profile.tech >= st.level * 20) upgCards++;
    }
    const bDeck = document.getElementById('badge-deck');
    bDeck.textContent = upgCards;
    bDeck.classList.toggle('show', upgCards > 0);

    // 3. Badge Negozio: chiavi disponibili per almeno 1 cassa
    const bShop = document.getElementById('badge-shop');
    bShop.textContent = profile.keys >= 1 ? '!' : '';
    bShop.classList.toggle('show', profile.keys >= 1);

    // 4. Badge Ricerca: abilità acquistabili
    let buySkills = 0;
    for (const n of SKILL_NODES) {
        const lv = profile.skills[n.id] || 0;
        if (isSkillUnlocked(n) && lv < n.maxLv && profile.tech >= n.baseCost + lv * n.stepCost) buySkills++;
    }
    const bSkills = document.getElementById('badge-skills');
    bSkills.textContent = buySkills;
    bSkills.classList.toggle('show', buySkills > 0);
}

export function renderHub() {
    document.getElementById('curr-tech').textContent = profile.tech;
    document.getElementById('curr-keys').textContent = profile.keys;
    document.getElementById('curr-gems').textContent = profile.gems;
    const sfxBtn = document.getElementById('btn-hub-sfx');
    if (sfxBtn) sfxBtn.innerHTML = profile.settings.sfx ? SVG_SPEAKER_ON : SVG_SPEAKER_OFF;
    updateAccountHeaderUI();
    renderHomeTab();
    renderDeckTab();
    renderShopTab();
    renderSkillTreeTab();
    updateNavBadges();
}

callbacks.renderHub = renderHub;
