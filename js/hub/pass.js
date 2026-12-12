/* Tab Pass Battaglia: Stagione 1 (30 Livelli • 3 Colonne: Gratis / Premium / Premium Plus + Resoconto Vantaggi) */
import { BATTLE_PASS_TIERS, PASS_SEASON_NAME, PASS_XP_PER_TIER, PASS_PREMIUM_PRICE, PASS_PLUS_PRICE, PASS_SEASON_ENDS_AT, CRATES, resolveCrateById, getZoneKeyTier, KEY_TIERS } from '../config/progression.js';
import { TOWER_DEFS, RARITY_INFO } from '../config/towers.js';
import { getChestSvg, getTowerSvg, inlineCurrSvg, inlineKeySvg, SVG_ENERGY, uiIcon } from '../assets/svg-icons.js';
import { profile, isAdmin, getPassTier, callbacks, addEnergy, addKeys } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast, bumpElement, flyRewardToCounter, haptic } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';
import { openCrateDirect } from './shop.js';

export function countClaimablePassRewards() {
    const curTier = getPassTier(profile);
    const bp = profile.battlePass || { premium: false, premiumPlus: false, claimedFree: {}, claimedPrem: {}, claimedPlus: {} };
    let cnt = 0;
    for (const row of BATTLE_PASS_TIERS) {
        if (row.tier > curTier) break;
        if (!bp.claimedFree?.[row.tier]) cnt++;
        if (bp.premium && !bp.claimedPrem?.[row.tier]) cnt++;
        if (bp.premiumPlus && !bp.claimedPlus?.[row.tier]) cnt++;
    }
    return cnt;
}

function summarizeTrack(key) {
    const t = { gems: 0, tech: 0, keys: 0, charges: 0, crates: 0, mythicPlusCrates: 0, cards: 0 };
    for (const row of BATTLE_PASS_TIERS) {
        const rw = row[key];
        if (!rw) continue;
        if (rw.type === 'gems') t.gems += rw.amount;
        else if (rw.type === 'tech') t.tech += rw.amount;
        else if (rw.type === 'keys') t.keys += rw.amount;
        else if (rw.type === 'charge') t.charges += rw.amount;
        else if (rw.type === 'crate') {
            t.crates += 1;
            if (rw.crateId === 'mythic' || rw.crateId === 'celestial') t.mythicPlusCrates += 1;
        } else if (rw.type === 'card') t.cards += rw.amount;
    }
    return t;
}

function renderRewardIcon(rw) {
    if (!rw) return '';
    if (rw.type === 'tech') return `<div class="pass-rw-ico curr">${inlineCurrSvg('gear')}</div><div class="pass-rw-val">+${rw.amount}</div>`;
    if (rw.type === 'keys') return `<div class="pass-rw-ico curr">${inlineCurrSvg('key')}</div><div class="pass-rw-val">+${rw.amount}</div>`;
    if (rw.type === 'gems') return `<div class="pass-rw-ico curr">${inlineCurrSvg('gem')}</div><div class="pass-rw-val">+${rw.amount}</div>`;
    if (rw.type === 'energy') return `<div class="pass-rw-ico curr energy">${SVG_ENERGY}</div><div class="pass-rw-val">+${rw.amount}</div>`;
    if (rw.type === 'charge') return `<div class="pass-rw-ico curr energy">${SVG_ENERGY}</div><div class="pass-rw-val">+${rw.amount} Caric${rw.amount === 1 ? 'a' : 'he'}</div>`;
    if (rw.type === 'crate') {
        const c = resolveCrateById(rw.crateId);
        return `<div class="pass-rw-ico chest">${getChestSvg(c.id, false)}</div><div class="pass-rw-val">${c.name.replace('Cassa di ', '').replace('Cassa d\'', '').replace('Cassa ', '')}</div>`;
    }
    if (rw.type === 'card') {
        const def = TOWER_DEFS[rw.towerId];
        const col = def ? RARITY_INFO[def.rarity].color : '#38bdf8';
        return `<div class="pass-rw-ico tower" style="border-color:${col};">${getTowerSvg(rw.towerId)}</div><div class="pass-rw-val pass-rw-tower-name">+${rw.amount} ${def ? def.name : ''}</div>`;
    }
    return '';
}

function applyPassReward(rw, openCrateModal = true) {
    if (!rw) return '';
    if (rw.type === 'tech') {
        profile.tech += rw.amount;
        flyRewardToCounter('tech');
        return `+${rw.amount} ⚙️ Ingranaggi`;
    }
    if (rw.type === 'keys') {
        const kTier = rw.keyTier || getZoneKeyTier(profile.unlockedLevel || 1);
        const km = KEY_TIERS[kTier] || KEY_TIERS.iron;
        addKeys(kTier, rw.amount);
        flyRewardToCounter('keys');
        return `+${rw.amount} ${km.name}`;
    }
    if (rw.type === 'gems') {
        profile.gems += rw.amount;
        flyRewardToCounter('gems');
        return `+${rw.amount} 💎 Diamanti`;
    }
    if (rw.type === 'energy') {
        const got = addEnergy(rw.amount);
        callbacks.updateEnergyUI?.();
        return `+${got} Energia`;
    }
    if (rw.type === 'charge') {
        profile.energyCharges = (profile.energyCharges || 0) + rw.amount;
        return `+${rw.amount} ⚡ Caric${rw.amount === 1 ? 'a' : 'he'} Energia`;
    }
    if (rw.type === 'card') {
        const st = profile.cards[rw.towerId];
        const def = TOWER_DEFS[rw.towerId];
        if (st && def) {
            const wasLocked = !st.owned;
            st.owned = true;
            st.copies += rw.amount;
            return wasLocked ? `✨ ${def.name} Sbloccata (+${rw.amount})` : `+${rw.amount} Copie ${def.name}`;
        }
    }
    if (rw.type === 'crate') {
        if (openCrateModal) {
            openCrateDirect(rw.crateId, true);
        } else {
            const c = resolveCrateById(rw.crateId);
            addKeys(c.keyTier || 'iron', c.costKeys);
        }
        return `Cassa ${rw.crateId.toUpperCase()}`;
    }
    return '';
}

export function claimPassReward(tierNum, track) {
    const curTier = getPassTier(profile);
    if (tierNum > curTier) return;
    const bp = profile.battlePass;
    if (!bp.claimedPlus) bp.claimedPlus = {};
    const row = BATTLE_PASS_TIERS.find(r => r.tier === tierNum);
    if (!row) return;

    if (track === 'plus') {
        if (!bp.premiumPlus) return showToast('Attiva il Pass Premium Plus per riscattare questa ricompensa!');
        if (bp.claimedPlus[tierNum]) return;
        bp.claimedPlus[tierNum] = true;
        const msg = applyPassReward(row.plus, true);
        playSfx('chest');
        saveProfile();
        callbacks.renderHub();
        if (row.plus.type !== 'crate') showToast(`💎 Pass Premium Plus Lv.${tierNum}: ${msg}!`);
    } else if (track === 'prem') {
        if (!bp.premium) return showToast('Attiva il Pass Premium per riscattare questa ricompensa!');
        if (bp.claimedPrem[tierNum]) return;
        bp.claimedPrem[tierNum] = true;
        const msg = applyPassReward(row.prem, true);
        playSfx('chest');
        saveProfile();
        callbacks.renderHub();
        if (row.prem.type !== 'crate') showToast(`👑 Pass Premium Lv.${tierNum}: ${msg}!`);
    } else {
        if (bp.claimedFree[tierNum]) return;
        bp.claimedFree[tierNum] = true;
        const msg = applyPassReward(row.free, true);
        playSfx('coin');
        saveProfile();
        callbacks.renderHub();
        if (row.free.type !== 'crate') showToast(`🎖️ Pass Lv.${tierNum}: ${msg}!`);
    }
}

export function claimAllPassRewards() {
    const curTier = getPassTier(profile);
    const bp = profile.battlePass;
    if (!bp.claimedPlus) bp.claimedPlus = {};
    let claimed = 0;
    let firstCrate = null;
    for (const row of BATTLE_PASS_TIERS) {
        if (row.tier > curTier) break;
        if (!bp.claimedFree[row.tier]) {
            bp.claimedFree[row.tier] = true;
            if (row.free.type === 'crate' && !firstCrate) firstCrate = row.free.crateId;
            else applyPassReward(row.free, false);
            claimed++;
        }
        if (bp.premium && !bp.claimedPrem[row.tier]) {
            bp.claimedPrem[row.tier] = true;
            if (row.prem.type === 'crate' && !firstCrate) firstCrate = row.prem.crateId;
            else applyPassReward(row.prem, false);
            claimed++;
        }
        if (bp.premiumPlus && !bp.claimedPlus[row.tier]) {
            bp.claimedPlus[row.tier] = true;
            if (row.plus?.type === 'crate' && !firstCrate) firstCrate = row.plus.crateId;
            else applyPassReward(row.plus, false);
            claimed++;
        }
    }
    if (claimed <= 0) return showToast('Nessuna ricompensa pronta da riscattare.');
    playSfx('chest');
    saveProfile();
    callbacks.renderHub();
    if (firstCrate) openCrateDirect(firstCrate, true);
    showToast(`🎁 Riscattate ${claimed} ricompense del Pass Battaglia!`);
}

export function activatePremiumPass() {
    const bp = profile.battlePass;
    if (bp.premium) return showToast('👑 Pass Premium già attivo!');
    if (isAdmin()) {
        bp.premium = true;
        playSfx('victory');
        saveProfile();
        callbacks.renderHub();
        showToast('👑 Pass Premium attivato GRATIS (Privilegio Admin)!');
    } else {
        showToast(`🔒 Pass Premium (${PASS_PREMIUM_PRICE}) — Acquisti Store in arrivo al lancio!`);
    }
}

export function activatePremiumPlusPass() {
    const bp = profile.battlePass;
    if (bp.premiumPlus) return showToast('💎 Pass Premium Plus già attivo!');
    if (isAdmin()) {
        bp.premium = true;
        bp.premiumPlus = true;
        playSfx('victory');
        saveProfile();
        callbacks.renderHub();
        showToast('💎 Pass Premium Plus attivato GRATIS (Privilegio Admin)!');
    } else {
        showToast(`🔒 Pass Premium Plus (${PASS_PLUS_PRICE}) — Include anche Premium!`);
    }
}

export function openPassInfoModal(tierType = 'prem') {
    const box = document.getElementById('pass-info-box');
    const modal = document.getElementById('pass-info-modal');
    if (!box || !modal) return;
    const isPlus = tierType === 'plus';
    const bp = profile.battlePass || {};
    const admin = isAdmin();
    const pSum = summarizeTrack('prem');
    const plusSum = summarizeTrack('plus');
    const active = isPlus ? bp.premiumPlus : bp.premium;
    const stdPrice = isPlus ? '9,99 € / 1.200 Gemme' : '4,99 € / 500 Gemme';

    const items = isPlus ? [
        [uiIcon('crown'), 'Include TUTTO il Pass Premium', 'Sblocca immediatamente sia la traccia Premium che la traccia Plus.'],
        [inlineCurrSvg('gem'), `+${plusSum.gems} Diamanti Extra`, `Oltre ai +${pSum.gems} Diamanti della traccia Premium!`],
        [uiIcon('energy'), `+${plusSum.charges} Cariche Energia`, 'Consumabili per ricaricare +8 Energia quando vuoi.'],
        [uiIcon('gift'), `${plusSum.crates} Casse Alte (${plusSum.mythicPlusCrates} Mitiche/Celesti)`, 'Massima probabilità di sbloccare Torri Mitiche e Celesti.'],
        [uiIcon('shield'), 'Carte Esclusive Stagione 1', 'Hangar Droni, Nucleo Nova, Guglia Celeste e Crono-Obelisco.'],
        [uiIcon('trophy'), 'Cornice Profilo Esclusiva', 'Sblocca la cornice "Aura Cosmica" nel Profilo!']
    ] : [
        [inlineCurrSvg('gem'), `+${pSum.gems} Diamanti Totali`, 'Riscattabili avanzando nei 30 livelli della Stagione 1.'],
        [inlineCurrSvg('gear'), `+${pSum.tech} Ingranaggi Lab`, 'Perfetti per potenziare carte e il Mega-Albero da 145 nodi.'],
        [uiIcon('gift'), `${pSum.crates} Casse + ${pSum.keys} Chiavi`, `Incluse ${pSum.mythicPlusCrates} Casse Mitiche ad alta rarità.`],
        [uiIcon('shield'), `+${pSum.cards} Copie Torri Epiche & Leggendarie`, 'Accelera il level-up fino a Lv.25 del tuo Mazzo.'],
        [uiIcon('energy'), 'Bonus Passivo +15% XP Pass', 'Avanza più velocemente nel Pass a fine partita.'],
        [uiIcon('crown'), 'Cornice Profilo Esclusiva', 'Sblocca la cornice "Corona Dorata" nel Profilo!']
    ];

    box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px;">
            <div style="display:flex; align-items:center; gap:8px;">
                <span style="display:inline-flex;width:24px;height:24px;">${isPlus ? inlineCurrSvg('gem') : uiIcon('crown')}</span>
                <div>
                    <h2 style="font-size:18.5px; color:${isPlus ? '#67e8f9' : '#fde047'}; margin:0;">${isPlus ? 'Pass Premium Plus' : 'Pass Premium'}</h2>
                    <div style="font-size:11.5px; color:#94a3b8;">${PASS_SEASON_NAME}</div>
                </div>
            </div>
            <button type="button" class="icon-btn btn-sm" style="width:36px;min-width:36px;padding:0!important;" onclick="closePassInfoModal()" title="Chiudi">${uiIcon('close')}</button>
        </div>
        <div class="pass-info-list">
            ${items.map(([ico, title, sub]) => `
                <div class="pass-info-item">
                    <span class="pass-info-ico">${ico}</span>
                    <div>
                        <div class="pass-info-t">${title}</div>
                        <div class="pass-info-s">${sub}</div>
                    </div>
                </div>
            `).join('')}
        </div>
        <div class="pass-info-foot">
            <div style="font-size:11.5px; color:#94a3b8;">
                ${admin ? `${uiIcon('crown')} Account Admin: <strong style="color:#34d399;">GRATIS</strong> • Standard: ${stdPrice}` : `Costo standard: <strong style="color:#fde047;">${stdPrice}</strong>`}
            </div>
            <button type="button" class="${active ? 'btn-secondary' : (admin ? 'btn-primary' : (isPlus ? 'btn-accent' : 'btn-gold'))} btn-md" style="width:100%;" ${active ? 'disabled' : `onclick="closePassInfoModal(); ${isPlus ? 'activatePremiumPlusPass()' : 'activatePremiumPass()'}"`}>
                ${active ? '✓ GIÀ ATTIVO' : (admin ? `${uiIcon('crown')} ATTIVA GRATIS` : `${uiIcon('lock')} Sblocca • ${isPlus ? '9,99 €' : '4,99 €'}`)}
            </button>
        </div>
    `;
    modal.classList.add('open');
}

export function closePassInfoModal() {
    document.getElementById('pass-info-modal')?.classList.remove('open');
}

/* Riquadri Compatti a Riga Singola (Nome | ⓘ Info 36px | Costo 36px) condivisi tra Pass e Negozio */
export function renderCompactPassBoxesHtml() {
    const bp = profile.battlePass || {};
    const admin = isAdmin();
    const renderRow = (type) => {
        const isPlus = type === 'plus';
        const active = isPlus ? bp.premiumPlus : bp.premium;
        const name = isPlus ? `${inlineCurrSvg('gem')} Pass Premium Plus` : `${uiIcon('crown')} Pass Premium`;
        const stdRef = isPlus ? 'Standard: 9,99 € / 1.200 Gemme' : 'Standard: 4,99 € / 500 Gemme';
        const priceLbl = isPlus ? '9,99 €' : '4,99 €';
        const actFn = isPlus ? 'activatePremiumPlusPass()' : 'activatePremiumPass()';
        return `
            <div class="pass-compact-row ${isPlus ? 'plus' : 'prem'}">
                <div class="pass-compact-name">
                    <strong style="color:${isPlus ? '#67e8f9' : '#fde047'};">${name}</strong>
                    ${admin ? `<span class="pass-std-ref">${stdRef}</span>` : ''}
                </div>
                <button type="button" class="pass-info-btn btn-sm" onclick="openPassInfoModal('${type}')" title="Scopri tutte le ricompense incluse" aria-label="Dettagli ${isPlus ? 'Pass Premium Plus' : 'Pass Premium'}">i</button>
                <button type="button" class="pass-compact-cta btn-sm ${active ? 'btn-secondary' : (admin ? 'btn-primary' : (isPlus ? 'btn-accent' : 'btn-gold'))}" ${active ? 'disabled' : `onclick="${actFn}"`}>
                    ${active ? '✓ ATTIVO' : (admin ? 'GRATIS' : `${uiIcon('lock')} ${priceLbl}`)}
                </button>
            </div>
        `;
    };
    return renderRow('prem') + renderRow('plus');
}

export function renderPassTab() {
    const bp = profile.battlePass;
    if (!bp.claimedPlus) bp.claimedPlus = {};
    const maxTier = BATTLE_PASS_TIERS.length;
    const curTier = getPassTier(profile);
    const xp = bp.xp || 0;
    const xpInTier = curTier >= maxTier ? PASS_XP_PER_TIER : (xp % PASS_XP_PER_TIER);
    const pct = curTier >= maxTier ? 100 : Math.min(100, (xpInTier / PASS_XP_PER_TIER) * 100);
    const admin = isAdmin();
    const claimable = countClaimablePassRewards();

    const titleEl = document.getElementById('pass-season-title');
    if (titleEl) {
        const daysLeft = Math.max(0, Math.ceil((PASS_SEASON_ENDS_AT - Date.now()) / 86400000));
        titleEl.textContent = `${PASS_SEASON_NAME} • ${daysLeft > 0 ? `termina tra ${daysLeft} g` : 'in chiusura'}`;
    }
    const tierEl = document.getElementById('pass-cur-tier');
    if (tierEl) tierEl.textContent = `Livello ${curTier} / ${maxTier}`;
    const xpTxt = document.getElementById('pass-xp-text');
    if (xpTxt) xpTxt.textContent = curTier >= maxTier ? 'PASS COMPLETATO!' : `${xpInTier} / ${PASS_XP_PER_TIER} XP al Lv.${curTier + 1}`;
    const barEl = document.getElementById('pass-xp-fill');
    if (barEl) barEl.style.width = `${pct}%`;

    const claimAllBtn = document.getElementById('btn-pass-claim-all');
    if (claimAllBtn) {
        claimAllBtn.disabled = claimable <= 0;
        claimAllBtn.innerHTML = claimable > 0 ? `${uiIcon('gift')} Riscatta Tutto (${claimable})` : 'Tutto Riscattato';
    }

    const premBtn = document.getElementById('btn-pass-premium');
    if (premBtn) {
        if (bp.premium) {
            premBtn.className = 'btn-secondary pass-prem-active-btn';
            premBtn.disabled = true;
            premBtn.innerHTML = `${uiIcon('crown')} PREMIUM ATTIVO`;
        } else if (admin) {
            premBtn.className = 'btn-primary pass-prem-admin-btn';
            premBtn.disabled = false;
            premBtn.innerHTML = `${uiIcon('crown')} Premium GRATIS`;
        } else {
            premBtn.className = 'btn-gold pass-prem-buy-btn';
            premBtn.disabled = false;
            premBtn.innerHTML = `${uiIcon('lock')} Premium • ${PASS_PREMIUM_PRICE}`;
        }
    }

    // Box Compatti a Riga Singola con ⓘ Info Popover (Premium & Premium Plus)
    const benEl = document.getElementById('pass-benefits-box');
    if (benEl) {
        benEl.innerHTML = renderCompactPassBoxesHtml();
    }

    const trackEl = document.getElementById('pass-tiers-list');
    if (!trackEl) return;
    trackEl.innerHTML = BATTLE_PASS_TIERS.map((row) => {
        const reached = curTier >= row.tier;
        const freeClaimed = Boolean(bp.claimedFree?.[row.tier]);
        const premClaimed = Boolean(bp.claimedPrem?.[row.tier]);
        const plusClaimed = Boolean(bp.claimedPlus?.[row.tier]);
        const freeReady = reached && !freeClaimed;
        const premReady = reached && bp.premium && !premClaimed;
        const plusReady = reached && bp.premiumPlus && !plusClaimed;

        const freeCls = freeClaimed ? 'claimed' : (freeReady ? 'ready' : 'locked');
        const premCls = premClaimed ? 'claimed' : (premReady ? 'ready' : (bp.premium ? 'locked' : 'prem-locked'));
        const plusCls = plusClaimed ? 'claimed' : (plusReady ? 'ready' : (bp.premiumPlus ? 'locked' : 'plus-locked'));
        const tierAllClaimed = reached && freeClaimed && (!bp.premium || premClaimed) && (!bp.premiumPlus || plusClaimed);

        const stampFor = (cls) => cls === 'claimed'
            ? '<span class="pass-state-stamp claimed" title="Già riscattato">✓</span>'
            : (cls === 'ready'
                ? '<span class="pass-state-stamp ready" title="Pronto da riscattare">!</span>'
                : `<span class="pass-state-stamp locked" title="Da sbloccare">${uiIcon('lock')}</span>`);

        return `
            <div class="pass-tier-row pass-3col ${reached ? 'reached' : ''} ${tierAllClaimed ? 'tier-completed' : ''}">
                <div class="pass-tier-num ${reached ? 'reached' : ''} ${tierAllClaimed ? 'completed' : ''}">
                    <span>Lv.${row.tier}</span>
                    ${tierAllClaimed ? '<small class="pass-tier-done">✓</small>' : ''}
                </div>
                <button type="button" class="pass-cell free ${freeCls}" ${freeReady ? `onclick="claimPassReward(${row.tier}, 'free')"` : 'disabled'}>
                    ${stampFor(freeCls)}
                    <div class="pass-cell-tag">GRATIS</div>
                    <div class="pass-cell-main">${renderRewardIcon(row.free)}</div>
                    <div class="pass-cell-state">${freeClaimed ? '✓ RISCATTATO' : (freeReady ? 'RISCATTA!' : `${row.tier * PASS_XP_PER_TIER} XP`)}</div>
                </button>
                <button type="button" class="pass-cell prem ${premCls}" ${premReady ? `onclick="claimPassReward(${row.tier}, 'prem')"` : (bp.premium ? 'disabled' : 'onclick="activatePremiumPass()"')}>
                    ${stampFor(premCls)}
                    <div class="pass-cell-tag prem-tag">${uiIcon('crown')} PREMIUM</div>
                    <div class="pass-cell-main">${renderRewardIcon(row.prem)}</div>
                    <div class="pass-cell-state">${premClaimed ? '✓ RISCATTATO' : (premReady ? 'RISCATTA!' : (bp.premium ? `${row.tier * PASS_XP_PER_TIER} XP` : `${uiIcon('lock')} PREMIUM`))}</div>
                </button>
                <button type="button" class="pass-cell plus ${plusCls}" ${plusReady ? `onclick="claimPassReward(${row.tier}, 'plus')"` : (bp.premiumPlus ? 'disabled' : 'onclick="activatePremiumPlusPass()"')}>
                    ${stampFor(plusCls)}
                    <div class="pass-cell-tag plus-tag">${inlineCurrSvg('gem')} PLUS</div>
                    <div class="pass-cell-main">${renderRewardIcon(row.plus)}</div>
                    <div class="pass-cell-state">${plusClaimed ? '✓ RISCATTATO' : (plusReady ? 'RISCATTA!' : (bp.premiumPlus ? `${row.tier * PASS_XP_PER_TIER} XP` : `${uiIcon('lock')} PLUS`))}</div>
                </button>
            </div>
        `;
    }).join('');
}
