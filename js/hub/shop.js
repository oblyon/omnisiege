/* Tab Negozio: Casse Animate, Probabilità, Tesoreria e Conversione Valute */
import { TOWER_DEFS, RARITY_INFO } from '../config/towers.js';
import { CRATES } from '../config/progression.js';
import { getChestSvg, getTowerSvg, inlineCurrSvg } from '../assets/svg-icons.js';
import { profile, callbacks } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast, bumpElement } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';

export function renderShopTab() {
    const grid = document.getElementById('crates-grid');
    grid.innerHTML = '';
    CRATES.forEach((c) => {
        const canBuy = profile.keys >= c.costKeys;
        const card = document.createElement('div');
        card.className = `crate-card tier-${c.id}`;
        card.innerHTML = `
            <button class="crate-info-pill" onclick="showCrateInfo('${c.id}')" title="Probabilità Drop">i</button>
            <div class="crate-stage">
                <div class="crate-aura" style="background:${c.aura};"></div>
                <div class="crate-svg-art">${getChestSvg(c.id, false)}</div>
            </div>
            <div style="text-align:center;">
                <div style="font-size:17px; font-weight:900;">${c.name}</div>
                <div style="font-size:11.5px; color:#94a3b8; margin-top:2px;">${c.desc}</div>
            </div>
            <div style="display:flex; justify-content:space-around; font-size:11px; font-weight:800; background:rgba(11,17,32,0.75); padding:7px 8px; border-radius:10px;">
                <span style="color:#94a3b8;">Com ${c.weights.common}%</span>
                <span style="color:#38bdf8;">Rar ${c.weights.rare}%</span>
                <span style="color:#c084fc;">Epi ${c.weights.epic}%</span>
                <span style="color:#fbbf24;">Leg ${c.weights.legendary}%</span>
            </div>
            <button class="btn-primary" ${canBuy ? '' : 'disabled'} onclick="openCrate('${c.id}')">
                Apri (${c.cardsCount} carte) • ${c.costKeys} ${inlineCurrSvg('key')}
            </button>
        `;
        grid.appendChild(card);
    });
}

export function showCrateInfo(crateId) {
    const c = CRATES.find(x => x.id === crateId);
    if (!c) return;
    document.getElementById('crate-info-title').textContent = `${c.name} — Probabilità`;
    const listByRarity = ['common', 'rare', 'epic', 'legendary'].map((r) => {
        const towers = Object.values(TOWER_DEFS).filter(t => t.rarity === r);
        const rInfo = RARITY_INFO[r];
        return `
            <div style="background:#1b2845; padding:10px; border-radius:12px; border-left:4px solid ${rInfo.color};">
                <div style="display:flex; justify-content:space-between; font-weight:800; color:${rInfo.color};">
                    <span>${rInfo.label}</span>
                    <span>${c.weights[r]}%</span>
                </div>
                <div style="margin-top:4px; color:#cbd5e1; font-size:12px;">
                    ${towers.map(t => t.name).join(' • ')}
                </div>
            </div>
        `;
    }).join('');
    document.getElementById('crate-info-body').innerHTML = `
        <p style="color:#94a3b8;">Ogni apertura estrae <strong>${c.cardsCount} carte</strong> casuali (sbloccando nuove torri o aggiungendo copie per il level-up).</p>
        ${listByRarity}
    `;
    document.getElementById('crate-info-modal').classList.add('open');
}

export function closeCrateInfoModal() {
    document.getElementById('crate-info-modal').classList.remove('open');
}

function rollRarity(weights) {
    const r = Math.random() * 100;
    let acc = 0;
    for (const [key, w] of Object.entries(weights)) {
        acc += w;
        if (r <= acc) return key;
    }
    return 'common';
}

export function openCrate(crateId) {
    const c = CRATES.find(x => x.id === crateId);
    if (!c || profile.keys < c.costKeys) return showToast('Chiavi insufficienti!');
    profile.keys -= c.costKeys;
    const rewards = [];
    for (let i = 0; i < c.cardsCount; i++) {
        const rar = rollRarity(c.weights);
        const pool = Object.values(TOWER_DEFS).filter(t => t.rarity === rar);
        const picked = pool[Math.floor(Math.random() * pool.length)];
        const st = profile.cards[picked.id];
        const isNew = !st.owned;
        st.owned = true;
        st.copies += isNew ? 1 : 2;
        rewards.push({ def: picked, isNew, gained: isNew ? 1 : 2 });
    }
    playSfx('chest');
    saveProfile();
    callbacks.renderHub();

    document.getElementById('crate-modal-title').textContent = `${c.name} Aperta!`;
    const heroSvg = document.getElementById('crate-hero-svg');
    heroSvg.style.animation = 'none';
    heroSvg.innerHTML = getChestSvg(c.id, false);
    void heroSvg.offsetWidth;
    heroSvg.style.animation = 'chestOpenShake 0.65s ease';
    setTimeout(() => {
        heroSvg.innerHTML = getChestSvg(c.id, true);
    }, 380);

    document.getElementById('crate-modal-body').innerHTML = rewards.map((rw, idx) => {
        const rInfo = RARITY_INFO[rw.def.rarity];
        return `
            <div class="crate-reward-row" style="border-color:${rInfo.color}; animation-delay:${(0.18 + idx * 0.11).toFixed(2)}s;">
                <div style="display:flex; align-items:center; gap:10px;">
                    <div class="tower-svg-box" style="width:34px; height:34px;">${getTowerSvg(rw.def.id)}</div>
                    <div style="text-align:left;">
                        <div style="font-weight:800; font-size:13.5px;">${rw.def.name}</div>
                        <div style="font-size:11px; color:${rInfo.color}; font-weight:700;">${rInfo.label}</div>
                    </div>
                </div>
                <div style="font-weight:900; font-size:12.5px; color:${rw.isNew ? '#fbbf24' : '#34d399'};">
                    ${rw.isNew ? '✨ SBLOCCATA!' : `+${rw.gained} Copie`}
                </div>
            </div>
        `;
    }).join('');
    document.getElementById('crate-modal').classList.add('open');
}

export function closeCrateModal() {
    document.getElementById('crate-modal').classList.remove('open');
}

export function claimFreeGems(amount) {
    profile.gems += amount;
    playSfx('coin');
    saveProfile();
    callbacks.renderHub();
    bumpElement('curr-gems');
    showToast(`Riscattati +${amount} 💎!`);
}

export function buyShopItem(curr, amount, gemCost) {
    if (profile.gems < gemCost) return showToast('Diamanti insufficienti! Riscattali gratis sotto 💎');
    profile.gems -= gemCost;
    profile[curr] += amount;
    playSfx('coin');
    saveProfile();
    callbacks.renderHub();
    bumpElement(curr === 'tech' ? 'curr-tech' : 'curr-keys');
    showToast(`Acquistati +${amount} ${curr === 'tech' ? '⚙️ Ingranaggi' : '🗝️ Chiavi'}!`);
}
