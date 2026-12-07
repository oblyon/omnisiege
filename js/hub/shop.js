/* Tab Negozio: 4 Casse con Copie Variabili per Rarità, Reveal Animato Torrette, Offerte Espande & Diamanti (Gratis solo Admin) */
import { TOWER_DEFS, RARITY_INFO, RARITY_ORDER, MAX_CARD_LEVEL, getCardCopyCost } from '../config/towers.js';
import { CRATES, SHOP_CONVERSIONS, GEM_PACKS, PASS_PREMIUM_PRICE } from '../config/progression.js';
import { getChestSvg, getTowerSvg, inlineCurrSvg, SVG_ENERGY, uiIcon } from '../assets/svg-icons.js';
import { profile, isAdmin, callbacks, addEnergy, syncEnergy, ENERGY_OVERFLOW_MAX } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast, bumpElement } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';

function randInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
}

export function renderShopTab() {
    const admin = isAdmin();

    // 1. 4 Casse Torri (Bronzo, Oro, Cristallo, Mitica)
    const grid = document.getElementById('crates-grid');
    if (grid) {
        grid.innerHTML = '';
        CRATES.forEach((c) => {
            const canBuy = profile.keys >= c.costKeys;
            const card = document.createElement('div');
            card.className = `crate-card tier-${c.id}`;
            card.innerHTML = `
                <button class="crate-info-pill" onclick="showCrateInfo('${c.id}')" title="Probabilità e Copie">i</button>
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
                <button class="btn-primary" ${canBuy ? '' : 'disabled'} onclick="openCrate('${c.id}')">
                    Apri (${c.cardsCount} estraz.) • ${c.costKeys} ${inlineCurrSvg('key')}
                </button>
            `;
            grid.appendChild(card);
        });
    }

    // 2. Convertitore Risorse Espanso (6 Pacchetti)
    const convEl = document.getElementById('shop-conversions-grid');
    if (convEl) {
        convEl.innerHTML = SHOP_CONVERSIONS.map(item => `
            <div class="shop-item">
                <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                        <span style="font-weight:800; font-size:14px; color:${item.color}; white-space:nowrap;">
                            ${item.title} ${item.curr === 'energy' ? `<span class="inline-curr-ico">${SVG_ENERGY}</span>` : inlineCurrSvg(item.curr === 'tech' ? 'gear' : 'key')}
                        </span>
                        ${item.badge ? `<span class="badge" style="background:rgba(52,211,153,0.18); color:#34d399;">${item.badge}</span>` : ''}
                    </div>
                    <div style="font-size:11.5px; color:#94a3b8; margin-top:2px;">${item.sub}</div>
                </div>
                <button class="btn-secondary" onclick="buyShopItem('${item.curr}', ${item.amount}, ${item.gemCost})">
                    Compra • ${item.gemCost} ${inlineCurrSvg('gem')}
                </button>
            </div>
        `).join('');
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

function rollRarity(weights) {
    const r = Math.random() * 100;
    let acc = 0;
    for (const [key, w] of Object.entries(weights)) {
        if (w <= 0) continue;
        acc += w;
        if (r <= acc) return key;
    }
    return 'rare';
}

export function openCrateDirect(crateId, isFreeReward = false) {
    const c = CRATES.find(x => x.id === crateId) || CRATES[0];
    if (!isFreeReward) {
        if (profile.keys < c.costKeys) return showToast('Chiavi insufficienti!');
        profile.keys -= c.costKeys;
    }

    const rewards = [];
    for (let i = 0; i < c.cardsCount; i++) {
        const rar = rollRarity(c.weights);
        const pool = Object.values(TOWER_DEFS).filter(t => t.rarity === rar);
        const picked = pool[Math.floor(Math.random() * pool.length)];
        const range = c.copyRanges?.[rar] || [1, 2];
        const copiesGained = randInt(range[0], range[1]);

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

    playSfx('chest');
    saveProfile();
    callbacks.renderHub();

    document.getElementById('crate-modal-title').textContent = `${c.name} Aperta!`;
    const heroWrap = document.getElementById('crate-open-hero');
    if (heroWrap) {
        heroWrap.style.setProperty('--crate-aura', c.aura);
    }
    const heroSvg = document.getElementById('crate-hero-svg');
    heroSvg.style.animation = 'none';
    heroSvg.innerHTML = getChestSvg(c.id, false);
    void heroSvg.offsetWidth;
    heroSvg.style.animation = 'chestOpenShake 0.65s ease';
    setTimeout(() => {
        heroSvg.innerHTML = getChestSvg(c.id, true);
    }, 360);

    document.getElementById('crate-modal-body').innerHTML = `
        <div class="crate-reveal-grid">
            ${rewards.map((rw, idx) => {
                const rInfo = RARITY_INFO[rw.def.rarity];
                const isMax = rw.level >= MAX_CARD_LEVEL;
                const need = getCardCopyCost(rw.level);
                const pct = isMax ? 100 : Math.min(100, (rw.totalCopies / Math.max(1, need)) * 100);
                return `
                    <div class="crate-reveal-card ${rw.isNew ? 'is-new' : ''} ${rInfo.cls}" style="--card-rar:${rInfo.color}; animation-delay:${(0.32 + idx * 0.14).toFixed(2)}s;">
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
    const crateModal = document.getElementById('crate-modal');
    crateModal.style.setProperty('--crate-rar-color', topColor);
    if (heroWrap) heroWrap.style.setProperty('--crate-rar-color', topColor);

    const pWrap = document.getElementById('crate-particles');
    if (pWrap) {
        const palette = [topColor, c.aura || '#fbbf24', '#ffffff', '#fde047'];
        pWrap.innerHTML = Array.from({ length: 18 }, (_, i) => {
            const ang = (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
            const dist = 62 + Math.random() * 52;
            const px = Math.round(Math.cos(ang) * dist);
            const py = Math.round(Math.sin(ang) * dist * 0.78);
            const delay = (0.18 + Math.random() * 0.22).toFixed(2);
            const col = palette[i % palette.length];
            return `<span class="crate-particle" style="--px:${px}px;--py:${py}px;--p-col:${col};animation-delay:${delay}s;"></span>`;
        }).join('');
    }
    crateModal.classList.add('open');
}

export function openCrate(crateId) {
    openCrateDirect(crateId, false);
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
