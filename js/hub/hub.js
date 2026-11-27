/* Coordinatore Hub: 5 Tab (Battaglia, Pass, Mazzo, Negozio, Ricerca), Indicatore Sliding & Badge */
import { TOWER_DEFS, MAX_CARD_LEVEL, getCardCopyCost, getCardGearCost } from '../config/towers.js';
import { SKILL_NODES, BOUNTY_DEFS, getBountySpec } from '../config/progression.js';
import { SVG_SPEAKER_ON, SVG_SPEAKER_OFF } from '../assets/svg-icons.js';
import { profile, getZoneProg, uiState, callbacks } from '../core/state.js';
import { updateAccountHeaderUI } from '../core/storage.js';
import { applyHubThemeVars } from './ambient.js';
import { renderHomeTab } from './home.js';
import { renderPassTab, countClaimablePassRewards } from './pass.js';
import { renderDeckTab, clearDeckSwapMode } from './deck.js';
import { renderShopTab } from './shop.js';
import { renderSkillTreeTab, isSkillUnlocked } from './skills.js';

const TAB_ORDER = ['home', 'pass', 'deck', 'shop', 'skills'];
const TAB_RENDERERS = {
    home: renderHomeTab,
    pass: renderPassTab,
    deck: renderDeckTab,
    shop: renderShopTab,
    skills: renderSkillTreeTab
};

const dirtyTabs = { home: true, pass: true, deck: true, shop: true, skills: true };
const tabScrollTop = { home: 0, pass: 0, deck: 0, shop: 0, skills: 0 };

function renderTabIfDirty(tabName) {
    if (!dirtyTabs[tabName]) return;
    dirtyTabs[tabName] = false;
    const fn = TAB_RENDERERS[tabName];
    if (fn) fn();
}

export function updateNavIndicator() {
    const ind = document.getElementById('nav-indicator');
    const inner = document.getElementById('bottom-nav-inner');
    if (!ind || !inner) return;
    const count = TAB_ORDER.length;
    const idx = Math.max(0, TAB_ORDER.indexOf(uiState.activeHubTab || 'home'));
    const gap = 5;
    const slotW = (inner.clientWidth - gap * (count - 1)) / count;
    if (slotW > 0) {
        ind.style.width = slotW + 'px';
        ind.style.transform = `translate3d(${idx * (slotW + gap)}px, 0, 0)`;
    }
}

export function switchHubTab(tabName) {
    if (!TAB_RENDERERS[tabName]) return;
    const prevTab = uiState.activeHubTab || 'home';
    const contentEl = document.getElementById('hub-content');
    if (contentEl && prevTab !== tabName) {
        tabScrollTop[prevTab] = contentEl.scrollTop;
    }

    if (tabName !== 'deck') clearDeckSwapMode();
    uiState.activeHubTab = tabName;

    renderTabIfDirty(tabName);

    const prevIdx = TAB_ORDER.indexOf(prevTab);
    const nextIdx = TAB_ORDER.indexOf(tabName);
    const dirCls = prevTab === tabName ? '' : (nextIdx > prevIdx ? 'dir-right' : 'dir-left');

    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
    document.querySelectorAll('.tab-panel').forEach(p => {
        const isTarget = p.id === 'tab-' + tabName;
        p.classList.remove('dir-right', 'dir-left');
        p.classList.toggle('active', isTarget);
        if (isTarget && dirCls) p.classList.add(dirCls);
    });

    if (contentEl && prevTab !== tabName) {
        contentEl.scrollTop = tabScrollTop[tabName] || 0;
    }

    applyHubThemeVars();
    updateNavIndicator();
}

export function updateNavBadges() {
    // 1. Badge Home
    let claimableCount = 0;
    for (let z = 1; z <= profile.unlockedLevel; z++) {
        const zp = getZoneProg(profile, z);
        for (const ms of [10, 15, 20]) {
            if (zp.bestRound >= ms && !zp.claimed[ms]) claimableCount++;
        }
    }
    for (const def of BOUNTY_DEFS) {
        const st = profile.bounties?.[def.key];
        if (st && st.progress >= getBountySpec(def, st.tier).target) claimableCount++;
    }
    if (Date.now() >= (profile.supplyReadyAt || 0)) claimableCount++;

    const bHome = document.getElementById('badge-home');
    if (bHome) {
        bHome.textContent = claimableCount;
        bHome.classList.toggle('show', claimableCount > 0);
    }

    // 2. Badge Pass Battaglia
    const passReady = countClaimablePassRewards();
    const bPass = document.getElementById('badge-pass');
    if (bPass) {
        bPass.textContent = passReady;
        bPass.classList.toggle('show', passReady > 0);
    }

    // 3. Badge Mazzo (fino a Lv.25!)
    let upgCards = 0;
    for (const def of Object.values(TOWER_DEFS)) {
        const st = profile.cards[def.id];
        if (st && st.owned && st.level < MAX_CARD_LEVEL && st.copies >= getCardCopyCost(st.level) && profile.tech >= getCardGearCost(st.level)) {
            upgCards++;
        }
    }
    const bDeck = document.getElementById('badge-deck');
    if (bDeck) {
        bDeck.textContent = upgCards;
        bDeck.classList.toggle('show', upgCards > 0);
    }

    // 4. Badge Negozio
    const bShop = document.getElementById('badge-shop');
    if (bShop) {
        bShop.textContent = profile.keys >= 1 ? '!' : '';
        bShop.classList.toggle('show', profile.keys >= 1);
    }

    // 5. Badge Ricerca
    let buySkills = 0;
    for (const n of SKILL_NODES) {
        const lv = profile.skills[n.id] || 0;
        if (isSkillUnlocked(n) && lv < n.maxLv && profile.tech >= n.baseCost + lv * n.stepCost) buySkills++;
    }
    const bSkills = document.getElementById('badge-skills');
    if (bSkills) {
        bSkills.textContent = buySkills;
        bSkills.classList.toggle('show', buySkills > 0);
    }
}

export function renderHub() {
    document.getElementById('curr-tech').textContent = profile.tech;
    document.getElementById('curr-keys').textContent = profile.keys;
    document.getElementById('curr-gems').textContent = profile.gems;
    const sfxBtn = document.getElementById('btn-hub-sfx');
    if (sfxBtn) sfxBtn.innerHTML = profile.settings.sfx ? SVG_SPEAKER_ON : SVG_SPEAKER_OFF;

    updateAccountHeaderUI();
    updateNavBadges();

    for (const t of TAB_ORDER) dirtyTabs[t] = true;
    renderTabIfDirty(uiState.activeHubTab || 'home');
    applyHubThemeVars();
    updateNavIndicator();
}

callbacks.renderHub = renderHub;
