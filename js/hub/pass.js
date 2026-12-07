/* Tab Pass Battaglia: Stagione 1 (30 Livelli • 3 Colonne: Gratis / Premium / Premium Plus + Resoconto Vantaggi) */
import { BATTLE_PASS_TIERS, PASS_SEASON_NAME, PASS_XP_PER_TIER, PASS_PREMIUM_PRICE, PASS_PLUS_PRICE, PASS_SEASON_ENDS_AT, CRATES } from '../config/progression.js';
import { TOWER_DEFS, RARITY_INFO } from '../config/towers.js';
import { getChestSvg, getTowerSvg, inlineCurrSvg, SVG_ENERGY, uiIcon } from '../assets/svg-icons.js';
import { profile, isAdmin, getPassTier, callbacks, addEnergy } from '../core/state.js';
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
        const c = CRATES.find(x => x.id === rw.crateId) || CRATES[0];
        return `<div class="pass-rw-ico chest">${getChestSvg(c.id, false)}</div><div class="pass-rw-val">${c.name.replace('Cassa di ', '').replace('Cassa d\'', '').replace('Cassa ', '')}</div>`;
    }
    if (rw.type === 'card') {
        const def = TOWER_DEFS[rw.towerId];
        const col = def ? RARITY_INFO[def.rarity].color : '#38bdf8';
        return `<div class="pass-rw-ico tower" style="border-color:${col};">${getTowerSvg(rw.towerId)}</div><div class="pass-rw-val">+${rw.amount} ${def ? def.name.split(' ')[0] : ''}</div>`;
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
        profile.keys += rw.amount;
        flyRewardToCounter('keys');
        return `+${rw.amount} 🗝️ Chiavi`;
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
            const c = CRATES.find(x => x.id === rw.crateId) || CRATES[0];
            profile.keys += c.costKeys;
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

    // Box Resoconto Vantaggi (Premium vs Premium Plus)
    const benEl = document.getElementById('pass-benefits-box');
    if (benEl) {
        const pSum = summarizeTrack('prem');
        const plusSum = summarizeTrack('plus');
        benEl.innerHTML = `
            <div class="pass-ben-card prem">
                <div class="pass-ben-head">
                    <strong style="color:#fde047;">👑 Pass Premium</strong>
                    <span class="badge" style="background:rgba(250,204,21,0.18);color:#fde047;">${bp.premium ? 'ATTIVO' : PASS_PREMIUM_PRICE}</span>
                </div>
                <ul class="pass-ben-list">
                    <li><strong>+${pSum.gems}</strong> Diamanti & <strong>+${pSum.tech}</strong> Ingranaggi totali</li>
                    <li><strong>${pSum.crates} Casse</strong> (incluse ${pSum.mythicPlusCrates} Mitiche) + <strong>+${pSum.keys}</strong> Chiavi</li>
                    <li><strong>+${pSum.cards}</strong> Copie Torri Epiche & Leggendarie</li>
                    <li>Bonus passivo: <strong>+15% XP Pass</strong> in ogni partita</li>
                </ul>
            </div>
            <div class="pass-ben-card plus">
                <div class="pass-ben-head">
                    <strong style="color:#67e8f9;">💎 Pass Premium Plus</strong>
                    <button type="button" class="${bp.premiumPlus ? 'btn-secondary' : (admin ? 'btn-primary' : 'btn-accent')}" style="min-height:32px;padding:4px 12px;font-size:11.5px;" ${bp.premiumPlus ? 'disabled' : 'onclick="activatePremiumPlusPass()"'}>
                        ${bp.premiumPlus ? '✓ ATTIVO' : (admin ? '💎 Attiva GRATIS' : `🔒 ${PASS_PLUS_PRICE}`)}
                    </button>
                </div>
                <ul class="pass-ben-list">
                    <li><strong>Include TUTTO il Pass Premium</strong> + traccia esclusiva Plus</li>
                    <li><strong>+${plusSum.gems}</strong> Diamanti extra & <strong>+${plusSum.charges} Cariche Energia</strong></li>
                    <li><strong>${plusSum.crates} Casse Alte</strong> (<strong>${plusSum.mythicPlusCrates} Mitiche & Celesti!</strong>)</li>
                    <li>Carte esclusive: <strong>Hangar Droni, Nucleo Nova, Guglia Celeste, Crono-Obelisco</strong></li>
                </ul>
            </div>
        `;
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

        return `
            <div class="pass-tier-row pass-3col ${reached ? 'reached' : ''}">
                <div class="pass-tier-num ${reached ? 'reached' : ''}">
                    <span>Lv.${row.tier}</span>
                </div>
                <button type="button" class="pass-cell free ${freeCls}" ${freeReady ? `onclick="claimPassReward(${row.tier}, 'free')"` : 'disabled'}>
                    <div class="pass-cell-tag">GRATIS</div>
                    <div class="pass-cell-main">${renderRewardIcon(row.free)}</div>
                    <div class="pass-cell-state">${freeClaimed ? '✓ PRESO' : (freeReady ? 'RISCATTA!' : `${row.tier * PASS_XP_PER_TIER} XP`)}</div>
                </button>
                <button type="button" class="pass-cell prem ${premCls}" ${premReady ? `onclick="claimPassReward(${row.tier}, 'prem')"` : (bp.premium ? 'disabled' : 'onclick="activatePremiumPass()"')}>
                    <div class="pass-cell-tag prem-tag">${uiIcon('crown')} PREMIUM</div>
                    <div class="pass-cell-main">${renderRewardIcon(row.prem)}</div>
                    <div class="pass-cell-state">${premClaimed ? '✓ PRESO' : (premReady ? 'RISCATTA!' : (bp.premium ? `${row.tier * PASS_XP_PER_TIER} XP` : `${uiIcon('lock')} PREMIUM`))}</div>
                </button>
                <button type="button" class="pass-cell plus ${plusCls}" ${plusReady ? `onclick="claimPassReward(${row.tier}, 'plus')"` : (bp.premiumPlus ? 'disabled' : 'onclick="activatePremiumPlusPass()"')}>
                    <div class="pass-cell-tag plus-tag">💎 PLUS</div>
                    <div class="pass-cell-main">${renderRewardIcon(row.plus)}</div>
                    <div class="pass-cell-state">${plusClaimed ? '✓ PRESO' : (plusReady ? 'RISCATTA!' : (bp.premiumPlus ? `${row.tier * PASS_XP_PER_TIER} XP` : `${uiIcon('lock')} PLUS`))}</div>
                </button>
            </div>
        `;
    }).join('');
}
