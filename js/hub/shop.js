/* Tab Negozio: 4 Casse con Copie Variabili per Rarità, Reveal Animato Torrette, Offerte Espande & Diamanti (Gratis solo Admin) */
import { TOWER_DEFS, RARITY_INFO, RARITY_ORDER, MAX_CARD_LEVEL, getCardCopyCost } from '../config/towers.js';
import { CRATES, SHOP_CONVERSIONS, ENERGY_CHARGE_PACKS, GEM_PACKS, PASS_PREMIUM_PRICE } from '../config/progression.js';
import { getChestSvg, getTowerSvg, inlineCurrSvg, SVG_ENERGY, uiIcon } from '../assets/svg-icons.js';
import { profile, isAdmin, callbacks, addEnergy, syncEnergy, ENERGY_OVERFLOW_MAX, getLabBonuses } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast, bumpElement } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';

let shopBuyQty = 1;

export function setShopQty(qty) {
    shopBuyQty = [1, 5, 10].includes(Number(qty)) ? Number(qty) : 1;
    renderShopTab();
}

export function skipCrateAnim() {
    const m = document.getElementById('crate-modal');
    if (m) m.classList.add('crate-modal-skip');
}

function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
}

export function renderShopTab() {
    const admin = isAdmin();

    // 1. 5 Casse Torri (Bronzo, Oro, Cristallo, Mitica, Celeste) con apertura x1 / x5 / x10
    const grid = document.getElementById('crates-grid');
    if (grid) {
        grid.innerHTML = '';
        CRATES.forEach((c) => {
            const canBuy1 = profile.keys >= c.costKeys;
            const canBuy5 = profile.keys >= c.costKeys * 5;
            const canBuy10 = profile.keys >= c.costKeys * 10;
            const card = document.createElement('div');
            card.className = `crate-card tier-${c.id}`;
            card.innerHTML = `
                <button class="crate-info-pill" onclick="showCrateInfo('${c.id}')" title="Probabilità e Copie" aria-label="Probabilità ${c.name}">i</button>
                <div class="crate-stage">
                    <div class="crate-aura" style="background:${c.aura};"></div>
                    <div class="crate-svg-art">${getChestSvg(c.id, false)}</div>
                </div>
                <div style="text-align:center;">
                    <div style="font-size:16.5px; font-weight:900;">${c.name}</div>
                    <div style="font-size:11px; color:#94a3b8; margin-top:2px;">${c.desc}</div>
                </div>
                <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:4px 8px; font-size:10px; font-weight:800; background:rgba(11,17,32,0.75); padding:6px 6px; border-radius:10px;">
                    ${RARITY_ORDER.filter(r => (c.weights[r] || 0) > 0).map(r => `<span style="color:${RARITY_INFO[r].color};">${RARITY_INFO[r].short} ${c.weights[r]}%</span>`).join('')}
                </div>
                <div class="crate-btn-stack">
                    <button class="btn-primary" ${canBuy1 ? '' : 'disabled'} onclick="openCrate('${c.id}', 1)">
                        Apri x1 (${c.cardsCount}) • ${c.costKeys} ${inlineCurrSvg('key')}
                    </button>
                    <div class="crate-multi-row">
                        <button type="button" class="crate-multi-btn" ${canBuy5 ? '' : 'disabled'} onclick="openCrate('${c.id}', 5)">
                            x5 • ${c.costKeys * 5} ${inlineCurrSvg('key')}
                        </button>
                        <button type="button" class="crate-multi-btn" ${canBuy10 ? '' : 'disabled'} onclick="openCrate('${c.id}', 10)">
                            x10 • ${c.costKeys * 10} ${inlineCurrSvg('key')}
                        </button>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    // 2. Convertitore Risorse Espanso con selettore quantità x1 / x5 / x10
    const qtyBar = document.getElementById('shop-qty-bar');
    if (qtyBar) {
        qtyBar.innerHTML = [1, 5, 10].map(q => `
            <button type="button" class="shop-qty-btn ${shopBuyQty === q ? 'active' : ''}" onclick="setShopQty(${q})">x${q}</button>
        `).join('');
    }
    const convEl = document.getElementById('shop-conversions-grid');
    if (convEl) {
        convEl.innerHTML = SHOP_CONVERSIONS.map(item => {
            const mult = item.curr === 'energy' ? 1 : shopBuyQty;
            const totAmt = item.amount * mult;
            const totCost = item.gemCost * mult;
            const titleTxt = mult > 1 ? `+${totAmt} ${item.curr === 'tech' ? 'Ingranaggi' : 'Chiavi'}` : item.title;
            return `
                <div class="shop-item">
                    <div>
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                            <span style="font-weight:800; font-size:14px; color:${item.color}; white-space:nowrap;">
                                ${titleTxt} ${item.curr === 'energy' ? `<span class="inline-curr-ico">${SVG_ENERGY}</span>` : inlineCurrSvg(item.curr === 'tech' ? 'gear' : 'key')}
                            </span>
                            ${item.badge ? `<span class="badge" style="background:rgba(52,211,153,0.18); color:#34d399;">${item.badge}</span>` : ''}
                        </div>
                        <div style="font-size:11.5px; color:#94a3b8; margin-top:2px;">${item.sub}${mult > 1 ? ` (x${mult})` : ''}</div>
                    </div>
                    <button class="btn-secondary" ${profile.gems >= totCost ? '' : 'disabled'} onclick="buyShopItem('${item.curr}', ${totAmt}, ${totCost})">
                        Compra${mult > 1 ? ` x${mult}` : ''} • ${totCost} ${inlineCurrSvg('gem')}
                    </button>
                </div>
            `;
        }).join('');
    }

    // 2b. Cariche Energia Consumabili nel Negozio (inventario + acquisto + utilizzo rapido)
    const chargeEl = document.getElementById('shop-energy-charges-grid');
    if (chargeEl) {
        const ownedCharges = profile.energyCharges || 0;
        const headerHtml = `
            <div class="energy-charge-inv-bar">
                <div style="display:flex; align-items:center; gap:8px;">
                    <span class="inline-curr-ico" style="width:22px;height:22px;">${SVG_ENERGY}</span>
                    <div>
                        <div style="font-size:14px; font-weight:900; color:#bef264;">Cariche Energia in Inventario: <strong style="color:#fde047;">${ownedCharges}</strong></div>
                        <div style="font-size:11px; color:#94a3b8;">Usa una Carica per ricaricare istantaneamente +8 Energia (anche oltre il max)</div>
                    </div>
                </div>
                <button type="button" class="btn-primary" style="min-height:42px; padding:6px 16px; white-space:nowrap;" ${ownedCharges > 0 ? '' : 'disabled'} onclick="useEnergyCharge()">
                    ⚡ Usa Carica (+8)
                </button>
            </div>
        `;
        const cardsHtml = ENERGY_CHARGE_PACKS.map(pk => {
            const hasEnough = pk.curr === 'tech' ? profile.tech >= pk.cost : profile.gems >= pk.cost;
            return `
                <div class="shop-item">
                    <div>
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                            <span style="font-weight:900; font-size:14.5px; color:#a3e635;">${pk.title}</span>
                            ${pk.badge ? `<span class="badge" style="background:rgba(163,230,53,0.18); color:#bef264;">${pk.badge}</span>` : ''}
                        </div>
                        <div style="font-size:11.5px; color:#94a3b8; margin-top:3px;">${pk.sub}</div>
                    </div>
                    <button class="btn-secondary" ${hasEnough ? '' : 'disabled'} onclick="buyEnergyCharge('${pk.id}')">
                        Compra • ${pk.cost} ${inlineCurrSvg(pk.curr === 'tech' ? 'gear' : 'gem')}
                    </button>
                </div>
            `;
        }).join('');
        chargeEl.innerHTML = `${headerHtml}<div class="shop-row-grid">${cardsHtml}</div>`;
    }

    // 3. Banner Pass Premium nel Negozio
    const passPromo = document.getElementById('shop-pass-banner');
    if (passPromo) {
        const hasPrem = Boolean(profile.battlePass?.premium);
        passPromo.innerHTML = `
            <div style="min-width:0;">
                <div style="font-size:15px; font-weight:900; color:#fde68a;">👑 Pass Battaglia Premium — Stagione 1</div>
                <div style="font-size:11.5px; color:#cbd5e1; margin-top:2px;">Sblocca 30 livelli di ricompense extra: Diamanti, Casse Cristallo/Mitiche e Torri Epiche!</div>
            </div>
            <button type="button" class="${hasPrem ? 'btn-secondary' : (admin ? 'btn-primary' : 'btn-gold')}" ${hasPrem ? 'disabled' : 'onclick="activatePremiumPass()"'} style="white-space:nowrap; flex-shrink:0;">
                ${hasPrem ? '✓ ATTIVO' : (admin ? '👑 GRATIS ADMIN' : `🔒 ${PASS_PREMIUM_PRICE}`)}
            </button>
        `;
    }

    // 4. Tesoreria Diamanti (A pagamento per giocatori, GRATIS solo per Admin)
    const gemsTitle = document.getElementById('shop-gems-title');
    if (gemsTitle) {
        gemsTitle.textContent = admin
            ? 'Tesoreria Diamanti (👑 Modalità Admin: Riscatto Gratuito)'
            : 'Tesoreria Diamanti (Negozio Ufficiale)';
    }
    const gemsGrid = document.getElementById('shop-gems-grid');
    if (gemsGrid) {
        gemsGrid.innerHTML = GEM_PACKS.map(pk => `
            <div class="shop-item ${admin ? 'admin-gem-card' : ''}">
                <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                        <span style="font-weight:800; font-size:14px; white-space:nowrap;">${pk.name}</span>
                        ${pk.badge ? `<span class="badge" style="background:rgba(251,191,36,0.2); color:#fbbf24;">${pk.badge}</span>` : ''}
                    </div>
                    <div style="font-size:17px; font-weight:900; color:#38bdf8; margin-top:4px;">+${pk.amount} ${inlineCurrSvg('gem')}</div>
                    <div style="font-size:11px; color:#94a3b8; margin-top:2px;">${pk.sub}</div>
                </div>
                ${admin
                    ? `<button class="btn-primary" onclick="claimFreeGems(${pk.amount})">👑 GRATIS ADMIN (+${pk.amount} ${inlineCurrSvg('gem')})</button>`
                    : `<button class="btn-gold" onclick="purchaseGemPack('${pk.id}')">🔒 Acquista • ${pk.priceLabel}</button>`
                }
            </div>
        `).join('');
    }
}

export function showCrateInfo(crateId) {
    const c = CRATES.find(x => x.id === crateId);
    if (!c) return;
    document.getElementById('crate-info-title').textContent = `${c.name} — Probabilità & Copie`;
    const listByRarity = RARITY_ORDER.filter(r => (c.weights[r] || 0) > 0).map((r) => {
        const towers = Object.values(TOWER_DEFS).filter(t => t.rarity === r);
        const rInfo = RARITY_INFO[r];
        const range = c.copyRanges?.[r] || [1, 2];
        const copyLbl = range[0] === range[1] ? `${range[0]} copia` : `${range[0]}–${range[1]} copie`;
        return `
            <div style="background:#1b2845; padding:10px; border-radius:12px; border-left:4px solid ${rInfo.color};">
                <div style="display:flex; justify-content:space-between; font-weight:800; color:${rInfo.color}; gap:8px;">
                    <span>${rInfo.label}</span>
                    <span>${c.weights[r]}% • ${copyLbl}</span>
                </div>
                <div style="margin-top:4px; color:#cbd5e1; font-size:11.5px;">
                    ${towers.map(t => t.name).join(' • ')}
                </div>
            </div>
        `;
    }).join('');
    document.getElementById('crate-info-body').innerHTML = `
        <p style="color:#94a3b8;">Ogni apertura estrae <strong>${c.cardsCount} slot torre</strong> con quantità di copie variabile in proporzione alla rarità.</p>
        ${listByRarity}
    `;
    document.getElementById('crate-info-modal').classList.add('open');
}

export function closeCrateInfoModal() {
    document.getElementById('crate-info-modal').classList.remove('open');
}

function rollRarity(weights, luckPct = 0) {
    const luckMult = 1 + Math.max(0, luckPct) / 100;
    const boosted = {};
    let total = 0;
    for (const [key, w] of Object.entries(weights)) {
        if (w <= 0) continue;
        const m = (key === 'legendary' || key === 'mythic' || key === 'divine') ? luckMult
            : (key === 'epic' ? 1 + (luckMult - 1) * 0.55 : 1);
        boosted[key] = w * m;
        total += boosted[key];
    }
    const r = Math.random() * total;
    let acc = 0;
    for (const [key, w] of Object.entries(boosted)) {
        acc += w;
        if (r <= acc) return key;
    }
    return 'rare';
}

export function openCrateDirect(crateId, isFreeReward = false, count = 1) {
    const c = CRATES.find(x => x.id === crateId) || CRATES[0];
    const openCount = Math.max(1, Math.min(10, Number(count) || 1));
    const totalKeyCost = c.costKeys * openCount;
    if (!isFreeReward) {
        if (profile.keys < totalKeyCost) return showToast(`Servono ${totalKeyCost} Chiavi!`);
        profile.keys -= totalKeyCost;
    }

    const lab = getLabBonuses();
    const totalRolls = c.cardsCount * openCount;
    const rewards = [];
    for (let i = 0; i < totalRolls; i++) {
        const rar = rollRarity(c.weights, lab.chestLuckPct || 0);
        const pool = Object.values(TOWER_DEFS).filter(t => t.rarity === rar);
        const picked = pool[Math.floor(Math.random() * pool.length)];
        const range = c.copyRanges?.[rar] || [1, 2];
        const copiesGained = randInt(range[0], range[1]) + (lab.extraCopies || 0);

        const st = profile.cards[picked.id];
        const isNew = !st.owned;
        st.owned = true;
        st.copies += copiesGained;
        const existing = rewards.find(r => r.def.id === picked.id);
        if (existing) {
            existing.gained += copiesGained;
            existing.totalCopies = st.copies;
            continue;
        }
        rewards.push({
            def: picked,
            isNew,
            gained: copiesGained,
            totalCopies: st.copies,
            level: st.level
        });
    }

    // Ordina le carte rivelate dalla rarità più alta alla più bassa (le nuove per prime)
    rewards.sort((a, b) => {
        if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
        return (RARITY_INFO[b.def.rarity]?.rank || 0) - (RARITY_INFO[a.def.rarity]?.rank || 0);
    });

    playSfx('chest');
    saveProfile();
    callbacks.renderHub();

    const crateModal = document.getElementById('crate-modal');
    crateModal.classList.remove('crate-modal-skip');
    document.getElementById('crate-modal-title').textContent = openCount > 1 ? `${c.name} ×${openCount} Aperte!` : `${c.name} Aperta!`;
    const heroWrap = document.getElementById('crate-open-hero');
    if (heroWrap) {
        heroWrap.style.setProperty('--crate-aura', c.aura);
        const oldRing = heroWrap.querySelector('.crate-burst-ring');
        if (oldRing) {
            const freshRing = oldRing.cloneNode(true);
            oldRing.replaceWith(freshRing);
        }
    }
    const heroSvg = document.getElementById('crate-hero-svg');
    heroSvg.style.animation = 'none';
    heroSvg.innerHTML = getChestSvg(c.id, false);
    void heroSvg.offsetWidth;
    heroSvg.style.animation = 'chestOpenShake 0.78s cubic-bezier(0.22, 1, 0.36, 1)';
    setTimeout(() => {
        heroSvg.innerHTML = getChestSvg(c.id, true);
    }, 360);

    const stepDelay = openCount > 1 ? 0.07 : 0.13;
    document.getElementById('crate-modal-body').innerHTML = `
        <div class="crate-reveal-grid">
            ${rewards.map((rw, idx) => {
                const rInfo = RARITY_INFO[rw.def.rarity];
                const isMax = rw.level >= MAX_CARD_LEVEL;
                const need = getCardCopyCost(rw.level);
                const pct = isMax ? 100 : Math.min(100, (rw.totalCopies / Math.max(1, need)) * 100);
                return `
                    <div class="crate-reveal-card ${rw.isNew ? 'is-new' : ''} ${rInfo.cls}" style="--card-rar:${rInfo.color}; animation-delay:${(0.28 + Math.min(idx, 12) * stepDelay).toFixed(2)}s;">
                        ${rw.isNew
                            ? '<span class="reveal-new-ribbon">✨ NUOVA!</span>'
                            : `<span class="reveal-lv-pill">Lv.${rw.level}${isMax ? ' MAX' : ''}</span>`}
                        <div class="reveal-turret-stage">
                            <div class="reveal-turret-glow" style="background:${rInfo.color};"></div>
                            <div class="reveal-turret-ico">${getTowerSvg(rw.def.id)}</div>
                        </div>
                        <div class="reveal-turret-name">${rw.def.name}</div>
                        <div class="reveal-turret-rar" style="color:${rInfo.color};">${rInfo.label}</div>
                        <div class="reveal-copies-badge ${rw.isNew ? 'new' : ''}">+${rw.gained} ${rw.gained === 1 ? 'Copia' : 'Copie'}</div>
                        <div class="reveal-copy-bar">
                            <div class="reveal-copy-fill ${!isMax && rw.totalCopies >= need ? 'ready' : ''}" style="width:${pct}%;"></div>
                        </div>
                        <div class="reveal-copy-sub">${isMax ? '★ MAX Lv.25' : `${rw.totalCopies}/${need} copie`}</div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
    let topRar = 'common';
    for (const r of rewards) {
        const d = r.def;
        if (d && (RARITY_INFO[d.rarity]?.rank || 0) > (RARITY_INFO[topRar]?.rank || 0)) topRar = d.rarity;
    }
    const topColor = RARITY_INFO[topRar]?.color || c.aura || '#38bdf8';
    crateModal.style.setProperty('--crate-rar-color', topColor);
    if (heroWrap) heroWrap.style.setProperty('--crate-rar-color', topColor);

    const pWrap = document.getElementById('crate-particles');
    if (pWrap) {
        const palette = [topColor, c.aura || '#fbbf24', '#ffffff', '#fde047'];
        pWrap.innerHTML = Array.from({ length: 24 }, (_, i) => {
            const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
            const dist = 74 + Math.random() * 64;
            const px = Math.round(Math.cos(ang) * dist);
            const py = Math.round(Math.sin(ang) * dist * 0.78);
            const delay = (0.16 + Math.random() * 0.22).toFixed(2);
            const col = palette[i % palette.length];
            return `<span class="crate-particle" style="--px:${px}px;--py:${py}px;--p-col:${col};animation-delay:${delay}s;"></span>`;
        }).join('');
    }

    const actWrap = document.getElementById('crate-modal-actions');
    if (actWrap) {
        const canReopen = !isFreeReward && profile.keys >= totalKeyCost;
        actWrap.innerHTML = `
            <button type="button" class="btn-secondary" onclick="skipCrateAnim()" style="flex:0.7;">⏩ Salta</button>
            ${canReopen ? `<button type="button" class="btn-gold" onclick="openCrate('${c.id}', ${openCount})">Riapri ×${openCount} (${totalKeyCost} ${inlineCurrSvg('key')})</button>` : ''}
            <button type="button" class="btn-primary" onclick="closeCrateModal()">Ottimo!</button>
        `;
    }
    crateModal.classList.add('open');
}

export function openCrate(crateId, count = 1) {
    openCrateDirect(crateId, false, count);
}

export function closeCrateModal() {
    document.getElementById('crate-modal').classList.remove('open');
}

export function claimFreeGems(amount) {
    if (!isAdmin()) {
        return showToast('🔒 I Diamanti gratuiti sono riservati agli account Admin.');
    }
    profile.gems += amount;
    playSfx('coin');
    saveProfile();
    callbacks.renderHub();
    bumpElement('curr-gems');
    showToast(`👑 Admin: riscattati +${amount} 💎 Diamanti!`);
}

export function purchaseGemPack(packId) {
    const pk = GEM_PACKS.find(p => p.id === packId);
    if (!pk) return;
    if (isAdmin()) return claimFreeGems(pk.amount);
    showToast(`🔒 ${pk.name} (${pk.priceLabel}) — Store pagamenti non ancora attivo in Beta v0.9.`);
}

export function buyEnergyCharge(packId) {
    const pk = ENERGY_CHARGE_PACKS.find(p => p.id === packId);
    if (!pk) return;
    if (pk.curr === 'tech') {
        if (profile.tech < pk.cost) return showToast('Ingranaggi insufficienti!');
        profile.tech -= pk.cost;
        bumpElement('curr-tech');
    } else {
        if (profile.gems < pk.cost) return showToast('Diamanti insufficienti!');
        profile.gems -= pk.cost;
        bumpElement('curr-gems');
    }
    profile.energyCharges = (profile.energyCharges || 0) + pk.amount;
    playSfx('upgrade');
    saveProfile();
    callbacks.renderHub();
    showToast(`⚡ Acquistat${pk.amount === 1 ? 'a' : 'e'} +${pk.amount} Caric${pk.amount === 1 ? 'a' : 'he'} Energia!`);
}

export function useEnergyCharge() {
    if ((profile.energyCharges || 0) <= 0) return showToast('Nessuna Carica Energia disponibile!');
    const st = syncEnergy(profile);
    if (st.infinite) {
        profile.energyCharges = Math.max(0, (profile.energyCharges || 0) - 1);
        saveProfile();
        callbacks.renderHub();
        return showToast('👑 Admin: Energia già infinita (Carica consumata per test).');
    }
    if (st.cur >= ENERGY_OVERFLOW_MAX) return showToast(`Energia già al massimo (${ENERGY_OVERFLOW_MAX})!`);
    profile.energyCharges -= 1;
    const lab = getLabBonuses();
    const chargeAmt = 8 + (lab.chargeBonus || 0);
    const got = addEnergy(chargeAmt);
    playSfx('upgrade');
    saveProfile();
    callbacks.renderHub();
    showToast(`⚡ Carica usata: +${got} Energia!`);
}

export function buyShopItem(curr, amount, gemCost) {
    if (profile.gems < gemCost) return showToast('Diamanti insufficienti! Guadagnali con Ordini Tattici, Zone e Pass.');
    if (curr === 'energy') {
        const st = syncEnergy(profile);
        if (st.infinite) return showToast('👑 Admin: Energia già infinita.');
        if (st.cur >= ENERGY_OVERFLOW_MAX) return showToast(`Energia già al massimo (${ENERGY_OVERFLOW_MAX}).`);
        profile.gems -= gemCost;
        const got = addEnergy(amount);
        playSfx('upgrade');
        saveProfile();
        callbacks.renderHub();
        bumpElement('curr-gems');
        return showToast(`+${got} Energia ricaricata!`);
    }
    profile.gems -= gemCost;
    profile[curr] += amount;
    playSfx('coin');
    saveProfile();
    callbacks.renderHub();
    bumpElement(curr === 'tech' ? 'curr-tech' : 'curr-keys');
    showToast(`Acquistati +${amount} ${curr === 'tech' ? '⚙️ Ingranaggi' : '🗝️ Chiavi'}!`);
}
