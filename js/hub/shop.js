/* Tab Negozio Organizzato in 6 Sezioni Tematiche:
 * 1. Pass Battaglia (Compact a riga singola con ⓘ Info & Admin Gratis)
 * 2. Casse & Forzieri (Dettaglio con barre probabilità + miniature SVG torri + Sunburst & 3D Flip)
 * 3. Cariche & Pacchetti Energia
 * 4. Pacchetti Ingranaggi
 * 5. Pacchetti Gemme & Chiavi
 * 6. Convertitore Risorse (con Flying Resources swarm & count-up animato)
 */
import { TOWER_DEFS, RARITY_INFO, RARITY_ORDER, MAX_CARD_LEVEL, getCardCopyCost } from '../config/towers.js';
import { CRATES, SHOP_CONVERSIONS, ENERGY_CHARGE_PACKS, GEM_PACKS } from '../config/progression.js';
import { getChestSvg, getTowerSvg, inlineCurrSvg, SVG_ENERGY, uiIcon } from '../assets/svg-icons.js';
import { profile, isAdmin, callbacks, addEnergy, syncEnergy, ENERGY_OVERFLOW_MAX, getLabBonuses } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast, bumpElement, flyRewardToCounter } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';
import { renderCompactPassBoxesHtml } from './pass.js';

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

function renderShopCardItem(item, mult = 1) {
    const totAmt = item.amount * mult;
    const totCost = item.gemCost * mult;
    const titleTxt = mult > 1 ? `+${totAmt} ${item.curr === 'tech' ? 'Ingranaggi' : 'Chiavi'}` : item.title;
    return `
        <div class="shop-item">
            <div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:4px 6px; flex-wrap:wrap;">
                    <span style="font-weight:800; font-size:14px; color:${item.color};">
                        ${titleTxt} ${item.curr === 'energy' ? `<span class="inline-curr-ico">${SVG_ENERGY}</span>` : inlineCurrSvg(item.curr === 'tech' ? 'gear' : 'key')}
                    </span>
                    ${item.badge ? `<span class="badge" style="background:rgba(52,211,153,0.18); color:#34d399;">${item.badge}</span>` : ''}
                </div>
                <div style="font-size:11.5px; color:#94a3b8; margin-top:2px;">${item.sub}${mult > 1 ? ` (x${mult})` : ''}</div>
            </div>
            <button class="btn-secondary btn-md" ${profile.gems >= totCost ? '' : 'disabled'} onclick="buyShopItem('${item.curr}', ${totAmt}, ${totCost}, this)">
                Compra${mult > 1 ? ` x${mult}` : ''} • ${totCost}${inlineCurrSvg('gem')}
            </button>
        </div>
    `;
}

export function renderShopTab() {
    const admin = isAdmin();

    // 1. PASS BATTAGLIA (Box compatti a riga singola + ⓘ Info + Admin Gratis)
    const passPromo = document.getElementById('shop-pass-banner');
    if (passPromo) {
        passPromo.innerHTML = renderCompactPassBoxesHtml();
    }

    // 2. CASSE & FORZIERI (5 Casse su 7 Rarità con apertura x1 / x5 / x10)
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
                <button class="crate-info-pill btn-sm" onclick="showCrateInfo('${c.id}')" title="Probabilità, Copie e Torri" aria-label="Probabilità ${c.name}">i</button>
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
                    <button class="btn-primary btn-md" ${canBuy1 ? '' : 'disabled'} onclick="openCrate('${c.id}', 1)">
                        Apri x1 (${c.cardsCount}) • ${c.costKeys}${inlineCurrSvg('key')}
                    </button>
                    <div class="crate-multi-row">
                        <button type="button" class="crate-multi-btn btn-md" ${canBuy5 ? '' : 'disabled'} onclick="openCrate('${c.id}', 5)">
                            x5 • ${c.costKeys * 5}${inlineCurrSvg('key')}
                        </button>
                        <button type="button" class="crate-multi-btn btn-md" ${canBuy10 ? '' : 'disabled'} onclick="openCrate('${c.id}', 10)">
                            x10 • ${c.costKeys * 10}${inlineCurrSvg('key')}
                        </button>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    // 3. CARICHE & PACCHETTI ENERGIA
    const chargeEl = document.getElementById('shop-energy-charges-grid');
    if (chargeEl) {
        const ownedCharges = profile.energyCharges || 0;
        const lab = getLabBonuses();
        const chargeAmt = 8 + (lab.chargeBonus || 0);
        const headerHtml = `
            <div class="energy-charge-inv-bar">
                <div style="display:flex; align-items:center; gap:8px;">
                    <span class="inline-curr-ico" style="width:22px;height:22px;">${SVG_ENERGY}</span>
                    <div>
                        <div style="font-size:14px; font-weight:900; color:#bef264;">Cariche Energia in Inventario: <strong style="color:#fde047;">${ownedCharges}</strong></div>
                        <div style="font-size:11px; color:#94a3b8;">Usa una Carica per ricaricare istantaneamente +${chargeAmt} Energia (anche oltre il max)</div>
                    </div>
                </div>
                <button type="button" class="btn-primary btn-md" style="white-space:nowrap;" ${ownedCharges > 0 ? '' : 'disabled'} onclick="useEnergyCharge(this)">
                    ${uiIcon('energy')} Usa Carica (+${chargeAmt})
                </button>
            </div>
        `;
        const energyDirect = SHOP_CONVERSIONS.filter(it => it.curr === 'energy').map(it => renderShopCardItem(it, 1)).join('');
        const cardsHtml = ENERGY_CHARGE_PACKS.map(pk => {
            const hasEnough = pk.curr === 'tech' ? profile.tech >= pk.cost : profile.gems >= pk.cost;
            return `
                <div class="shop-item">
                    <div>
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:4px 6px; flex-wrap:wrap;">
                            <span style="font-weight:900; font-size:14.5px; color:#a3e635;">${pk.title}</span>
                            ${pk.badge ? `<span class="badge" style="background:rgba(163,230,53,0.18); color:#bef264;">${pk.badge}</span>` : ''}
                        </div>
                        <div style="font-size:11.5px; color:#94a3b8; margin-top:3px;">${pk.sub}</div>
                    </div>
                    <button class="btn-secondary btn-md" ${hasEnough ? '' : 'disabled'} onclick="buyEnergyCharge('${pk.id}', this)">
                        Compra • ${pk.cost}${inlineCurrSvg(pk.curr === 'tech' ? 'gear' : 'gem')}
                    </button>
                </div>
            `;
        }).join('');
        chargeEl.innerHTML = `${headerHtml}<div class="shop-row-grid shop-cols-3">${energyDirect}${cardsHtml}</div>`;
    }

    // 4. PACCHETTI INGRANAGGI (con selettore multiplo x1 / x5 / x10)
    const qtyBar = document.getElementById('shop-qty-bar');
    if (qtyBar) {
        qtyBar.innerHTML = [1, 5, 10].map(q => `
            <button type="button" class="shop-qty-btn btn-sm ${shopBuyQty === q ? 'active' : ''}" onclick="setShopQty(${q})">x${q}</button>
        `).join('');
    }
    const gearsGrid = document.getElementById('shop-gears-grid');
    if (gearsGrid) {
        gearsGrid.innerHTML = SHOP_CONVERSIONS
            .filter(it => it.curr === 'tech')
            .map(it => renderShopCardItem(it, shopBuyQty))
            .join('');
    }

    // 5. PACCHETTI GEMME & CHIAVI
    const gemsTitle = document.getElementById('shop-gems-title');
    if (gemsTitle) {
        gemsTitle.innerHTML = admin
            ? `${inlineCurrSvg('gem')} Pacchetti Gemme & Chiavi <span class="badge" style="background:rgba(251,191,36,0.2);color:#fde047;margin-left:6px;">${uiIcon('crown')} ADMIN GRATIS</span>`
            : `${inlineCurrSvg('gem')} Pacchetti Gemme & Chiavi`;
    }
    const gemsGrid = document.getElementById('shop-gems-grid');
    if (gemsGrid) {
        gemsGrid.innerHTML = GEM_PACKS.map(pk => `
            <div class="shop-item ${admin ? 'admin-gem-card' : ''}">
                <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:4px 6px; flex-wrap:wrap;">
                        <span style="font-weight:800; font-size:14px;">${pk.name}</span>
                        ${pk.badge ? `<span class="badge" style="background:rgba(251,191,36,0.2); color:#fbbf24;">${pk.badge}</span>` : ''}
                    </div>
                    <div style="font-size:17px; font-weight:900; color:#38bdf8; margin-top:4px;">+${pk.amount}${inlineCurrSvg('gem')}</div>
                    <div style="font-size:11px; color:#94a3b8; margin-top:2px;">${pk.sub}${admin ? ` • Standard: ${pk.priceLabel}` : ''}</div>
                </div>
                ${admin
                    ? `<button class="btn-primary btn-md" onclick="claimFreeGems(${pk.amount}, this)">${uiIcon('crown')} GRATIS (+${pk.amount}${inlineCurrSvg('gem')})</button>`
                    : `<button class="btn-gold btn-md" onclick="purchaseGemPack('${pk.id}')">${uiIcon('lock')} Acquista • ${pk.priceLabel}</button>`
                }
            </div>
        `).join('');
    }
    const keysGrid = document.getElementById('shop-keys-grid');
    if (keysGrid) {
        keysGrid.innerHTML = SHOP_CONVERSIONS
            .filter(it => it.curr === 'keys')
            .map(it => renderShopCardItem(it, shopBuyQty))
            .join('');
    }
}

/* DETTAGLIO CASSE MIGLIORATO: Barre Probabilità Colorate + Miniature SVG Torri per Rarità */
export function showCrateInfo(crateId) {
    const c = CRATES.find(x => x.id === crateId);
    if (!c) return;
    const lab = getLabBonuses();
    document.getElementById('crate-info-title').textContent = `${c.name} — Contenuto & Probabilità`;
    const listByRarity = RARITY_ORDER.filter(r => (c.weights[r] || 0) > 0).map((r) => {
        const towers = Object.values(TOWER_DEFS).filter(t => t.rarity === r);
        const rInfo = RARITY_INFO[r];
        const range = c.copyRanges?.[r] || [1, 2];
        const extra = lab.extraCopies || 0;
        const minC = range[0] + extra;
        const maxC = range[1] + extra;
        const copyLbl = minC === maxC ? `${minC} copia` : `${minC}–${maxC} copie`;
        const pct = c.weights[r];
        return `
            <div class="crate-info-tier" style="border-left-color:${rInfo.color};">
                <div class="crate-info-tier-head" style="color:${rInfo.color};">
                    <span>${rInfo.label}</span>
                    <span>${pct}% • ${copyLbl}${extra > 0 ? ` (+${extra} Lab)` : ''}</span>
                </div>
                <div class="crate-prob-bar">
                    <div class="crate-prob-fill" style="width:${Math.min(100, pct)}%; background:${rInfo.color};"></div>
                </div>
                <div class="crate-info-towers-strip">
                    ${towers.map(t => `
                        <div class="crate-info-tower-chip" style="border-color:color-mix(in srgb, ${rInfo.color} 50%, transparent);" title="${t.name}">
                            <span class="crate-info-tower-svg">${getTowerSvg(t.id)}</span>
                            <span class="crate-info-tower-name">${t.name}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');
    document.getElementById('crate-info-body').innerHTML = `
        <div style="display:flex; align-items:center; gap:12px; background:rgba(11,17,32,0.78); padding:10px 12px; border-radius:12px; border:1px solid var(--border);">
            <div style="width:52px; height:44px; flex-shrink:0;">${getChestSvg(c.id, false)}</div>
            <div style="font-size:12px; color:#cbd5e1; line-height:1.4;">
                Ogni apertura garantisce <strong>${c.cardsCount} slot torre</strong> con copie proporzionali alla rarità${lab.chestLuckPct > 0 ? ` • <strong style="color:#e879f9;">+${Math.round(lab.chestLuckPct)}% Fortuna Lab attiva</strong>` : ''}.
            </div>
        </div>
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

let unpackState = null;
let unpackTimers = [];

function clearUnpackTimers() {
    unpackTimers.forEach(t => clearTimeout(t));
    unpackTimers = [];
}

function triggerCrateShake(heavy = false) {
    const box = document.getElementById('crate-modal-box');
    if (!box) return;
    box.classList.remove('shake-soft', 'shake-heavy');
    void box.offsetWidth;
    box.classList.add(heavy ? 'shake-heavy' : 'shake-soft');
}

function triggerCrateFlash(color = null) {
    const fl = document.getElementById('crate-flash-overlay');
    const modal = document.getElementById('crate-modal');
    if (color && modal) modal.style.setProperty('--crate-rar-color', color);
    if (!fl) return;
    fl.classList.remove('flash-go');
    void fl.offsetWidth;
    fl.classList.add('flash-go');
}

function updateCrateBadge(remaining, isHighRar = false) {
    const badge = document.getElementById('crate-count-badge');
    if (!badge) return;
    if (remaining <= 0) {
        badge.style.display = 'none';
        return;
    }
    badge.style.display = 'inline-flex';
    badge.textContent = String(remaining);
    badge.classList.toggle('high-rar-pulse', isHighRar);
    badge.classList.remove('pop');
    void badge.offsetWidth;
    badge.classList.add('pop');
}

function spawnCrateParticles(count, palette) {
    const pWrap = document.getElementById('crate-particles');
    if (!pWrap) return;
    pWrap.innerHTML = Array.from({ length: count }, (_, i) => {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.28;
        const dist = 76 + Math.random() * 105;
        const px = Math.round(Math.cos(ang) * dist);
        const py = Math.round(Math.sin(ang) * dist * 0.86);
        const delay = (Math.random() * 0.14).toFixed(2);
        const col = palette[i % palette.length];
        const kind = i % 3 === 0 ? 'p-star' : (i % 5 === 0 ? 'p-confetti' : '');
        return `<span class="crate-particle ${kind}" style="--px:${px}px;--py:${py}px;--p-col:${col};animation-delay:${delay}s;"></span>`;
    }).join('');
}

function renderSummaryGrid() {
    if (!unpackState) return;
    const { crate: c, openCount, totalKeyCost, isFreeReward, rewards } = unpackState;
    const body = document.getElementById('crate-modal-body');
    const actWrap = document.getElementById('crate-modal-actions');
    const heroWrap = document.getElementById('crate-open-hero');
    if (heroWrap) {
        heroWrap.classList.remove('phase-drop', 'phase-charge', 'phase-hit', 'unpack-cards-mode');
        heroWrap.classList.add('phase-explode', 'unpack-summary-mode');
    }
    updateCrateBadge(0, false);
    if (body) {
        body.innerHTML = `
            <div class="crate-reveal-grid">
                ${rewards.map((rw, idx) => {
                    const rInfo = RARITY_INFO[rw.def.rarity];
                    const isMax = rw.level >= MAX_CARD_LEVEL;
                    const need = getCardCopyCost(rw.level);
                    const pct = isMax ? 100 : Math.min(100, (rw.totalCopies / Math.max(1, need)) * 100);
                    return `
                        <div class="crate-reveal-card ${rw.isNew ? 'is-new' : ''} ${rInfo.cls}" style="--card-rar:${rInfo.color}; animation-delay:${(0.04 * Math.min(idx, 10)).toFixed(2)}s;">
                            ${rw.isNew
                                ? `<span class="reveal-new-ribbon">${uiIcon('sparkles')} NUOVA!</span>`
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
    }
    if (actWrap) {
        const canReopen = !isFreeReward && profile.keys >= totalKeyCost;
        actWrap.innerHTML = `
            ${canReopen ? `<button type="button" class="btn-gold btn-md" onclick="openCrate('${c.id}', ${openCount})">Riapri ×${openCount} (${totalKeyCost}${inlineCurrSvg('key')})</button>` : ''}
            <button type="button" class="btn-primary btn-md" onclick="closeCrateModal()">Ottimo!</button>
        `;
    }
}

function renderUnpackCardStep() {
    if (!unpackState) return;
    const { rewards, idx, crate: c } = unpackState;
    if (idx >= rewards.length) {
        unpackState.phase = 'summary';
        renderSummaryGrid();
        return;
    }
    const rw = rewards[idx];
    const rInfo = RARITY_INFO[rw.def.rarity];
    const isMax = rw.level >= MAX_CARD_LEVEL;
    const need = getCardCopyCost(rw.level);
    const pct = isMax ? 100 : Math.min(100, (rw.totalCopies / Math.max(1, need)) * 100);
    const remaining = rewards.length - idx - 1;
    const isHighRar = ['epic', 'legendary', 'mythic', 'divine'].includes(rw.def.rarity);
    const isUltraRar = ['legendary', 'mythic', 'divine'].includes(rw.def.rarity);

    const crateModal = document.getElementById('crate-modal');
    if (crateModal) crateModal.style.setProperty('--crate-rar-color', rInfo.color);
    const heroWrap = document.getElementById('crate-open-hero');
    if (heroWrap) {
        heroWrap.classList.remove('phase-drop', 'phase-charge', 'phase-hit');
        heroWrap.classList.add('phase-explode', 'unpack-cards-mode');
    }
    updateCrateBadge(remaining, isHighRar);

    const body = document.getElementById('crate-modal-body');
    const actWrap = document.getElementById('crate-modal-actions');
    if (body) {
        body.innerHTML = `
            <div class="crate-unpack-stage" onclick="advanceCrateUnpack()">
                <div class="unpack-counter-pill">
                    Carta <strong>${idx + 1} / ${rewards.length}</strong>${remaining > 0 ? ` • ${remaining} rimanent${remaining === 1 ? 'e' : 'i'}` : ' • Ultima carta!'}
                </div>
                <div class="unpack-card-scene">
                    <div class="unpack-card-aura" style="--card-rar:${rInfo.color};"></div>
                    <div class="unpack-card-3d ${isHighRar ? 'high-rar' : ''} ${rInfo.cls}" id="unpack-card-3d" style="--card-rar:${rInfo.color};">
                        <div class="unpack-card-face unpack-card-back">
                            <div class="unpack-back-crest">${isHighRar ? uiIcon('sparkles') : uiIcon('star')}</div>
                            <div class="unpack-back-rar" style="color:${rInfo.color};">${rInfo.label}</div>
                            <div class="unpack-back-hint">${isUltraRar ? 'Rarità Alta! Tocca per rivelare' : 'Tocca per rivelare'}</div>
                        </div>
                        <div class="unpack-card-face unpack-card-front ${rw.isNew ? 'is-new' : ''}">
                            ${rw.isNew
                                ? `<span class="reveal-new-ribbon">${uiIcon('sparkles')} NUOVA!</span>`
                                : `<span class="reveal-lv-pill">Lv.${rw.level}${isMax ? ' MAX' : ''}</span>`}
                            <div class="reveal-turret-stage" style="width:86px;height:86px;">
                                <div class="reveal-turret-glow" style="background:${rInfo.color};"></div>
                                <div class="reveal-turret-ico">${getTowerSvg(rw.def.id)}</div>
                            </div>
                            <div class="reveal-turret-name" style="font-size:17.5px;">${rw.def.name}</div>
                            <div class="reveal-turret-rar" style="color:${rInfo.color}; font-size:11.5px;">${rInfo.label}</div>
                            <div class="reveal-copies-badge ${rw.isNew ? 'new' : ''}" style="font-size:13.5px; padding:4px 12px;">+${rw.gained} ${rw.gained === 1 ? 'Copia' : 'Copie'}</div>
                            <div class="reveal-copy-bar" style="height:7px;">
                                <div class="reveal-copy-fill ${!isMax && rw.totalCopies >= need ? 'ready' : ''}" style="width:${pct}%;"></div>
                            </div>
                            <div class="reveal-copy-sub">${isMax ? '★ MAX Lv.25' : `${rw.totalCopies}/${need} copie`}</div>
                        </div>
                    </div>
                </div>
                <div class="unpack-tap-hint">${remaining > 0 ? 'Tocca la carta per la prossima →' : 'Tocca per il riepilogo finale →'}</div>
            </div>
        `;
        unpackState.flipped = false;
        const flipDelay = isUltraRar ? 620 : (isHighRar ? 420 : 240);
        const flipTimer = setTimeout(() => {
            const cardEl = document.getElementById('unpack-card-3d');
            if (cardEl && unpackState && unpackState.idx === idx && !unpackState.flipped) {
                unpackState.flipped = true;
                cardEl.classList.add('flipped');
                if (isUltraRar) {
                    triggerCrateFlash(rInfo.color);
                    triggerCrateShake(true);
                    spawnCrateParticles(28, [rInfo.color, '#ffffff', '#fde047']);
                    playSfx('victory');
                } else if (isHighRar) {
                    triggerCrateShake(false);
                    spawnCrateParticles(18, [rInfo.color, '#ffffff', c.aura || '#fde047']);
                    playSfx('upgrade');
                } else {
                    playSfx('pop');
                }
            }
        }, flipDelay);
        unpackTimers.push(flipTimer);
    }

    if (actWrap) {
        actWrap.innerHTML = `
            <button type="button" class="btn-secondary btn-md" onclick="revealAllCrateCards()">${uiIcon('fast')} Rivela Tutte</button>
            <button type="button" class="btn-primary btn-md" onclick="advanceCrateUnpack()">${remaining > 0 ? `Prossima (${remaining}) →` : 'Riepilogo Finale →'}</button>
        `;
    }
}

function triggerCrateExplosion() {
    if (!unpackState || unpackState.phase === 'explode' || unpackState.phase === 'cards' || unpackState.phase === 'summary') return;
    clearUnpackTimers();
    unpackState.phase = 'explode';
    const { crate: c, topColor, isHighTop } = unpackState;
    const heroWrap = document.getElementById('crate-open-hero');
    if (heroWrap) {
        heroWrap.classList.remove('phase-drop', 'phase-charge', 'phase-hit');
        heroWrap.querySelectorAll('.crate-burst-ring').forEach(ring => ring.replaceWith(ring.cloneNode(true)));
        heroWrap.classList.add('phase-explode');
    }
    triggerCrateFlash(topColor);
    triggerCrateShake(true);
    playSfx(isHighTop ? 'upgrade' : 'chest');
    spawnCrateParticles(42, [topColor, c.aura || '#fbbf24', '#ffffff', '#fde047']);

    unpackTimers.push(setTimeout(() => {
        if (!unpackState || unpackState.phase === 'summary') return;
        unpackState.phase = 'cards';
        renderUnpackCardStep();
    }, 520));
}

export function advanceCrateUnpack() {
    if (!unpackState) return;
    if (unpackState.phase === 'drop' || unpackState.phase === 'charge') {
        triggerCrateExplosion();
        return;
    }
    if (unpackState.phase === 'explode') {
        clearUnpackTimers();
        unpackState.phase = 'cards';
        renderUnpackCardStep();
        return;
    }
    if (unpackState.phase !== 'cards') return;
    const cardEl = document.getElementById('unpack-card-3d');
    if (cardEl && !unpackState.flipped) {
        unpackState.flipped = true;
        cardEl.classList.add('flipped');
        const rw = unpackState.rewards[unpackState.idx];
        const isHigh = rw && ['epic', 'legendary', 'mythic', 'divine'].includes(rw.def.rarity);
        if (isHigh) {
            triggerCrateFlash(RARITY_INFO[rw.def.rarity].color);
            triggerCrateShake(true);
        }
        playSfx(isHigh ? 'upgrade' : 'pop');
        return;
    }
    unpackState.idx++;
    if (unpackState.idx >= unpackState.rewards.length) {
        unpackState.phase = 'summary';
        renderSummaryGrid();
    } else {
        renderUnpackCardStep();
    }
}

export function revealAllCrateCards() {
    if (!unpackState) return;
    clearUnpackTimers();
    unpackState.phase = 'summary';
    renderSummaryGrid();
}

export function openCrateDirect(crateId, isFreeReward = false, count = 1) {
    const c = CRATES.find(x => x.id === crateId) || CRATES[0];
    const openCount = Math.max(1, Math.min(10, Number(count) || 1));
    const totalKeyCost = c.costKeys * openCount;
    if (!isFreeReward) {
        if (profile.keys < totalKeyCost) return showToast(`Servono ${totalKeyCost} Chiavi!`);
        profile.keys -= totalKeyCost;
    }

    clearUnpackTimers();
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

    // Ordine drammatico nello spacchettamento: rarità più alte per ultime!
    rewards.sort((a, b) => {
        const ra = RARITY_INFO[a.def.rarity]?.rank || 0;
        const rb = RARITY_INFO[b.def.rarity]?.rank || 0;
        if (ra !== rb) return ra - rb;
        return a.isNew === b.isNew ? 0 : (a.isNew ? 1 : -1);
    });

    playSfx('chest');
    saveProfile();
    callbacks.renderHub();

    const crateModal = document.getElementById('crate-modal');
    crateModal.classList.remove('crate-modal-skip');
    document.getElementById('crate-modal-title').textContent = openCount > 1 ? `${c.name} ×${openCount}` : c.name;

    let topRar = 'common';
    for (const r of rewards) {
        const d = r.def;
        if (d && (RARITY_INFO[d.rarity]?.rank || 0) > (RARITY_INFO[topRar]?.rank || 0)) topRar = d.rarity;
    }
    const topColor = RARITY_INFO[topRar]?.color || c.aura || '#38bdf8';
    const isHighTop = ['epic', 'legendary', 'mythic', 'divine'].includes(topRar);
    crateModal.style.setProperty('--crate-rar-color', topColor);

    const heroWrap = document.getElementById('crate-open-hero');
    if (heroWrap) {
        heroWrap.classList.remove('phase-drop', 'phase-charge', 'phase-hit', 'phase-explode', 'unpack-cards-mode', 'unpack-summary-mode');
        heroWrap.style.setProperty('--crate-aura', topColor);
        heroWrap.style.setProperty('--crate-rar-color', topColor);
        heroWrap.querySelectorAll('.crate-burst-ring').forEach(ring => ring.replaceWith(ring.cloneNode(true)));
    }

    const heroSvg = document.getElementById('crate-hero-svg');
    heroSvg.style.animation = 'none';
    heroSvg.innerHTML = getChestSvg(c.id, false);
    void heroSvg.offsetWidth;
    heroSvg.style.animation = '';

    // FASE 1 (0.0s – 0.45s): Caduta pesante dall'alto + Squash & Screen Shake
    if (heroWrap) heroWrap.classList.add('phase-drop');
    updateCrateBadge(rewards.length, isHighTop);
    const pWrap = document.getElementById('crate-particles');
    if (pWrap) pWrap.innerHTML = '';

    unpackState = {
        crate: c,
        openCount,
        totalKeyCost,
        isFreeReward,
        rewards,
        topColor,
        isHighTop,
        idx: 0,
        flipped: false,
        phase: 'drop'
    };

    document.getElementById('crate-modal-body').innerHTML = `
        <div class="unpack-charge-msg">${uiIcon('energy')} Tocca il forziere per spaccarlo!</div>
    `;
    document.getElementById('crate-modal-actions').innerHTML = `
        <button type="button" class="btn-secondary btn-md" onclick="revealAllCrateCards()">${uiIcon('fast')} Rivela Tutte</button>
    `;

    // Impatto a terra a 240ms + passaggio a carica energetica a 440ms
    unpackTimers.push(setTimeout(() => {
        if (!unpackState || unpackState.phase !== 'drop') return;
        triggerCrateShake(false);
        spawnCrateParticles(12, [topColor, '#ffffff', '#fde047']);
    }, 240));

    unpackTimers.push(setTimeout(() => {
        if (!unpackState || unpackState.phase !== 'drop') return;
        unpackState.phase = 'charge';
        if (heroWrap) {
            heroWrap.classList.remove('phase-drop');
            heroWrap.classList.add('phase-charge');
        }
    }, 450));

    // FASE 2 (auto-detonazione a 950ms se l'utente non ha già toccato la cassa)
    unpackTimers.push(setTimeout(() => {
        if (!unpackState || (unpackState.phase !== 'drop' && unpackState.phase !== 'charge')) return;
        triggerCrateExplosion();
    }, 980));

    crateModal.classList.add('open');
}

export function openCrate(crateId, count = 1) {
    openCrateDirect(crateId, false, count);
}

export function closeCrateModal() {
    clearUnpackTimers();
    unpackState = null;
    document.getElementById('crate-modal').classList.remove('open');
}

export function claimFreeGems(amount, btnEl = null) {
    if (!isAdmin()) {
        return showToast('🔒 I Diamanti gratuiti sono riservati agli account Admin.');
    }
    const prev = profile.gems;
    profile.gems += amount;
    playSfx('coin');
    saveProfile();
    callbacks.renderHub();
    flyRewardToCounter('gems', btnEl, 10, { from: prev, to: profile.gems });
    showToast(`👑 Admin: +${amount} 💎 Diamanti riscattati gratis!`);
}

export function purchaseGemPack(packId) {
    const pk = GEM_PACKS.find(p => p.id === packId);
    if (!pk) return;
    if (isAdmin()) return claimFreeGems(pk.amount);
    showToast(`🔒 ${pk.name} (${pk.priceLabel}) — Store pagamenti in arrivo al lancio!`);
}

export function buyEnergyCharge(packId, btnEl = null) {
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
    flyRewardToCounter('energy', btnEl, 8);
    showToast(`⚡ Acquistat${pk.amount === 1 ? 'a' : 'e'} +${pk.amount} Caric${pk.amount === 1 ? 'a' : 'he'} Energia!`);
}

export function useEnergyCharge(btnEl = null) {
    if ((profile.energyCharges || 0) <= 0) return showToast('Nessuna Carica Energia disponibile!');
    const st = syncEnergy(profile);
    if (st.infinite) {
        profile.energyCharges = Math.max(0, (profile.energyCharges || 0) - 1);
        saveProfile();
        callbacks.renderHub();
        flyRewardToCounter('energy', btnEl, 8);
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
    flyRewardToCounter('energy', btnEl, 9);
    showToast(`⚡ Carica usata: +${got} Energia!`);
}

export function buyShopItem(curr, amount, gemCost, btnEl = null) {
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
        flyRewardToCounter('energy', btnEl, 9);
        return showToast(`+${got} Energia ricaricata!`);
    }
    const prev = profile[curr] || 0;
    profile.gems -= gemCost;
    profile[curr] = prev + amount;
    playSfx('coin');
    saveProfile();
    callbacks.renderHub();
    flyRewardToCounter(curr, btnEl, 10, { from: prev, to: profile[curr] });
    showToast(`Acquistati +${amount} ${curr === 'tech' ? '⚙️ Ingranaggi' : '🗝️ Chiavi'}!`);
}
