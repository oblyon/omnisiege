/* Tab Negozio Organizzato in 6 Sezioni Tematiche:
 * 1. Pass Battaglia (Compact a riga singola con ⓘ Info & Admin Gratis)
 * 2. Casse & Forzieri (Dettaglio con barre probabilità + miniature SVG torri + Sunburst & 3D Flip)
 * 3. Cariche & Pacchetti Energia
 * 4. Pacchetti Ingranaggi
 * 5. Pacchetti Gemme & Chiavi
 * 6. Convertitore Risorse (con Flying Resources swarm & count-up animato)
 */
import { TOWER_DEFS, RARITY_INFO, RARITY_ORDER, MAX_CARD_LEVEL, getCardCopyCost } from '../config/towers.js';
import { CRATES, KEY_ORDER, KEY_TIERS, resolveCrateById, SHOP_CONVERSIONS, ENERGY_CHARGE_PACKS, GEM_PACKS } from '../config/progression.js';
import { getChestSvg, getTowerSvg, inlineCurrSvg, inlineKeySvg, SVG_ENERGY, uiIcon } from '../assets/svg-icons.js';
import { profile, isAdmin, callbacks, addEnergy, syncEnergy, ENERGY_OVERFLOW_MAX, getLabBonuses, getKeyCount, addKeys, spendKeys } from '../core/state.js';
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
    const isKey = Boolean(item.keyTier);
    const keyMeta = isKey ? KEY_TIERS[item.keyTier] : null;
    // Blocco rigido progressione: nessuna chiave di tier superiore comprabile senza aver sbloccato la Zona
    const lockedByZone = isKey && (profile.unlockedLevel || 1) < (item.minZone || 1);
    const titleTxt = mult > 1
        ? `+${totAmt} ${item.curr === 'tech' ? 'Ingranaggi' : (keyMeta ? keyMeta.name : 'Chiavi')}`
        : item.title;
    const icoHtml = item.curr === 'energy'
        ? `<span class="inline-curr-ico">${SVG_ENERGY}</span>`
        : (isKey ? inlineKeySvg(item.keyTier) : inlineCurrSvg(item.curr === 'tech' ? 'gear' : 'key'));
    return `
        <div class="shop-item ${lockedByZone ? 'shop-item-locked' : ''}">
            <div>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:4px 6px; flex-wrap:wrap;">
                    <span style="font-weight:800; font-size:14px; color:${item.color};">
                        ${titleTxt} ${icoHtml}
                    </span>
                    ${item.badge ? `<span class="badge" style="background:rgba(52,211,153,0.18); color:#34d399;">${item.badge}</span>` : ''}
                </div>
                <div style="font-size:11.5px; color:#94a3b8; margin-top:2px;">${lockedByZone ? `Sblocca Zona ${item.minZone} per ottenere/acquistare` : `${item.sub}${mult > 1 ? ` (x${mult})` : ''}`}</div>
            </div>
            <button class="btn-secondary btn-md" ${(!lockedByZone && profile.gems >= totCost) ? '' : 'disabled'} onclick="buyShopItem('${item.curr}', ${totAmt}, ${totCost}, this)">
                ${lockedByZone ? `${uiIcon('lock')} Zona ${item.minZone}` : `Compra${mult > 1 ? ` x${mult}` : ''} • ${totCost}${inlineCurrSvg('gem')}`}
            </button>
        </div>
    `;
}

export function forgeKeyTier(fromTier, btnEl = null) {
    const meta = KEY_TIERS[fromTier];
    if (!meta || !meta.forgeNext) return;
    const nextMeta = KEY_TIERS[meta.forgeNext];
    if ((profile.unlockedLevel || 1) < meta.forgeReqZone) {
        return showToast(`Sblocca Zona ${meta.forgeReqZone} per ottenere/forgiare ${nextMeta.name}!`);
    }
    if (getKeyCount(fromTier) < meta.forgeCost) {
        return showToast(`Servono ${meta.forgeCost}× ${meta.name}!`);
    }
    const prevTo = getKeyCount(meta.forgeNext);
    spendKeys(fromTier, meta.forgeCost);
    addKeys(meta.forgeNext, 1);
    playSfx('upgrade');
    saveProfile();
    callbacks.renderHub();
    flyRewardToCounter(meta.forgeNext, btnEl, 10, { from: prevTo, to: getKeyCount(meta.forgeNext) });
    showToast(`Forgiata +1 ${nextMeta.name}!`);
}

export function renderShopTab() {
    const admin = isAdmin();

    // 1. PASS BATTAGLIA (Box compatti a riga singola + ⓘ Info + Admin Gratis)
    const passPromo = document.getElementById('shop-pass-banner');
    if (passPromo) {
        passPromo.innerHTML = renderCompactPassBoxesHtml();
    }

    // 2. CASSE & FORZIERI (Barra Inventario 4 Chiavi + 6 Casse con Cap Rigido di Rarità)
    const grid = document.getElementById('crates-grid');
    if (grid) {
        let keyBar = document.getElementById('shop-keybag-bar');
        if (!keyBar) {
            keyBar = document.createElement('div');
            keyBar.id = 'shop-keybag-bar';
            keyBar.className = 'shop-keybag-bar';
            grid.parentElement.insertBefore(keyBar, grid);
        }
        keyBar.innerHTML = KEY_ORDER.map(tier => {
            const km = KEY_TIERS[tier];
            const cnt = getKeyCount(tier);
            return `
                <div class="keybag-pill" style="border-color:color-mix(in srgb, ${km.color} 45%, #24375c);" title="${km.name} (${km.zonesLbl})">
                    <span class="keybag-ico">${inlineKeySvg(tier)}</span>
                    <div class="keybag-meta">
                        <span class="keybag-name" style="color:${km.color};">${km.short}</span>
                        <span class="keybag-zones">${km.zonesLbl}</span>
                    </div>
                    <strong class="keybag-val">${cnt}</strong>
                </div>
            `;
        }).join('');

        grid.innerHTML = '';
        CRATES.forEach((c) => {
            const ownedKeys = getKeyCount(c.keyTier);
            const km = KEY_TIERS[c.keyTier] || KEY_TIERS.iron;
            const maxRInfo = RARITY_INFO[c.maxRarity] || RARITY_INFO.common;
            const lockedByZone = (profile.unlockedLevel || 1) < (c.minZone || 1);
            const canBuy1 = !lockedByZone && ownedKeys >= c.costKeys;
            const canBuy5 = !lockedByZone && ownedKeys >= c.costKeys * 5;
            const canBuy10 = !lockedByZone && ownedKeys >= c.costKeys * 10;
            const card = document.createElement('div');
            card.className = `crate-card tier-${c.id}` + (lockedByZone ? ' crate-zone-locked' : '');
            card.innerHTML = `
                <button class="crate-info-pill btn-sm" onclick="showCrateInfo('${c.id}')" title="Probabilità, Copie e Torri" aria-label="Probabilità ${c.name}">i</button>
                <div class="crate-stage">
                    <div class="crate-aura" style="background:${c.aura};"></div>
                    <div class="crate-svg-art">${getChestSvg(c.id, false)}</div>
                    ${lockedByZone ? `<span class="crate-lock-badge">${uiIcon('lock')} Zona ${c.minZone}</span>` : ''}
                </div>
                <div style="text-align:center;">
                    <div style="font-size:16px; font-weight:900;">${c.name}</div>
                    <div style="font-size:10.5px; font-weight:800; color:${maxRInfo.color}; margin-top:2px;">Cap Max: ${maxRInfo.label} • ${km.name}</div>
                    <div style="font-size:11px; color:#94a3b8; margin-top:2px;">${lockedByZone ? `Sblocca Zona ${c.minZone} per sbloccare questo forziere.` : c.desc}</div>
                </div>
                <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:4px 8px; font-size:10px; font-weight:800; background:rgba(11,17,32,0.75); padding:6px 6px; border-radius:10px;">
                    ${RARITY_ORDER.filter(r => (c.weights[r] || 0) > 0).map(r => `<span style="color:${RARITY_INFO[r].color};">${RARITY_INFO[r].short} ${c.weights[r]}%</span>`).join('')}
                </div>
                <div class="crate-btn-stack">
                    <button class="btn-primary btn-md" ${canBuy1 ? '' : 'disabled'} onclick="openCrate('${c.id}', 1)">
                        ${lockedByZone ? `${uiIcon('lock')} Sblocca Zona ${c.minZone}` : `Apri x1 (${c.cardsCount}) • ${c.costKeys}${inlineKeySvg(c.keyTier)}`}
                    </button>
                    <div class="crate-multi-row">
                        <button type="button" class="crate-multi-btn btn-md" ${canBuy5 ? '' : 'disabled'} onclick="openCrate('${c.id}', 5)">
                            x5 • ${c.costKeys * 5}${inlineKeySvg(c.keyTier)}
                        </button>
                        <button type="button" class="crate-multi-btn btn-md" ${canBuy10 ? '' : 'disabled'} onclick="openCrate('${c.id}', 10)">
                            x10 • ${c.costKeys * 10}${inlineKeySvg(c.keyTier)}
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
        keysGrid.className = 'shop-row-grid shop-cols-4';
        keysGrid.innerHTML = SHOP_CONVERSIONS
            .filter(it => Boolean(it.keyTier))
            .map(it => renderShopCardItem(it, shopBuyQty))
            .join('');

        // Forgia Chiavi Anti-Accumulo (5 Tier N -> 1 Tier N+1, sbloccata solo al raggiungimento della Zona)
        let forgeWrap = document.getElementById('shop-key-forge-wrap');
        if (!forgeWrap) {
            forgeWrap = document.createElement('div');
            forgeWrap.id = 'shop-key-forge-wrap';
            keysGrid.parentElement.appendChild(forgeWrap);
        }
        const recipes = KEY_ORDER.filter(t => KEY_TIERS[t].forgeNext);
        forgeWrap.innerHTML = `
            <div class="shop-sub-heading">${uiIcon('wrench')} Forgia Chiavi (Anti-Accumulo: 5 → 1)</div>
            <div class="shop-row-grid shop-cols-3">
                ${recipes.map(fromTier => {
                    const fm = KEY_TIERS[fromTier];
                    const tm = KEY_TIERS[fm.forgeNext];
                    const owned = getKeyCount(fromTier);
                    const zoneOk = (profile.unlockedLevel || 1) >= fm.forgeReqZone;
                    const canForge = zoneOk && owned >= fm.forgeCost;
                    return `
                        <div class="shop-item ${zoneOk ? '' : 'shop-item-locked'}">
                            <div>
                                <div style="font-weight:900; font-size:13.5px; color:${tm.color};">
                                    ${fm.forgeCost}${inlineKeySvg(fromTier)} → 1${inlineKeySvg(fm.forgeNext)} ${tm.short}
                                </div>
                                <div style="font-size:11px; color:#94a3b8; margin-top:2px;">
                                    ${zoneOk ? `Possiedi ${owned}/${fm.forgeCost} ${fm.name}` : `Richiede Zona ${fm.forgeReqZone} sbloccata`}
                                </div>
                            </div>
                            <button type="button" class="btn-secondary btn-md" ${canForge ? '' : 'disabled'} onclick="forgeKeyTier('${fromTier}', this)">
                                ${zoneOk ? `Forgia +1${inlineKeySvg(fm.forgeNext)}` : `${uiIcon('lock')} Zona ${fm.forgeReqZone}`}
                            </button>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }
}

/* DETTAGLIO CASSE MIGLIORATO: Chiave Richiesta, Tetto Max Rarità, Barre Probabilità & Miniature SVG Torri */
export function showCrateInfo(crateId) {
    const c = resolveCrateById(crateId);
    if (!c) return;
    const lab = getLabBonuses();
    const km = KEY_TIERS[c.keyTier] || KEY_TIERS.iron;
    const maxR = RARITY_INFO[c.maxRarity] || RARITY_INFO.common;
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
            <div style="font-size:12px; color:#cbd5e1; line-height:1.45;">
                Richiede <strong style="color:${km.color};">${c.costKeys}× ${km.name}</strong> ${inlineKeySvg(c.keyTier)} (${km.zonesLbl}) • Tetto Max: <strong style="color:${maxR.color};">${maxR.label}</strong>.<br>
                Garantisce <strong>${c.cardsCount} slot torre</strong>${lab.chestLuckPct > 0 ? ` • <strong style="color:#e879f9;">+${Math.round(lab.chestLuckPct)}% Fortuna Lab</strong>` : ''}.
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

/* ============================================================================
 * LIVE 60FPS CANVAS VFX ENGINE PER SPACCHETTAMENTO CASSE (GOD-RAYS, EMBERS,
 * PARTICELLE FISICHE CON SCIE, STELLE ROTANTI, CORIANDOLI, SHOCKWAVE & FULMINI)
 * ========================================================================== */
const crateFx = {
    rafId: null,
    active: false,
    color: '#fbbf24',
    intensity: 1,
    angle: 0,
    particles: [],
    embers: [],
    rings: [],
    bolts: [],
    lastTs: 0
};

function stopCrateFxLoop() {
    crateFx.active = false;
    if (crateFx.rafId) {
        cancelAnimationFrame(crateFx.rafId);
        crateFx.rafId = null;
    }
    crateFx.particles = [];
    crateFx.embers = [];
    crateFx.rings = [];
    crateFx.bolts = [];
}

function getCrateFxOrigin(canvas) {
    const hero = document.getElementById('crate-open-hero');
    const box = document.getElementById('crate-modal-box');
    if (hero && box) {
        const hr = hero.getBoundingClientRect();
        const br = box.getBoundingClientRect();
        if (br.width > 0 && br.height > 0) {
            return {
                x: (hr.left - br.left) + hr.width * 0.5,
                y: (hr.top - br.top) + hr.height * 0.54
            };
        }
    }
    return { x: canvas.clientWidth * 0.5, y: Math.min(130, canvas.clientHeight * 0.3) };
}

function emitCrateShockwave(color, maxR = 190, lineWidth = 4) {
    const canvas = document.getElementById('crate-fx-canvas');
    if (!canvas) return;
    const o = getCrateFxOrigin(canvas);
    crateFx.rings.push({ x: o.x, y: o.y, r: 16, maxR, color, lw: lineWidth, life: 1 });
}

function emitCrateLightning(color, count = 4) {
    const canvas = document.getElementById('crate-fx-canvas');
    if (!canvas) return;
    const o = getCrateFxOrigin(canvas);
    for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const len = 75 + Math.random() * 115;
        const pts = [{ x: o.x, y: o.y }];
        const segs = 5;
        for (let s = 1; s <= segs; s++) {
            const t = s / segs;
            const jitter = (s === segs ? 0 : (Math.random() - 0.5) * 28);
            pts.push({
                x: o.x + Math.cos(ang) * len * t - Math.sin(ang) * jitter,
                y: o.y + Math.sin(ang) * len * t + Math.cos(ang) * jitter
            });
        }
        crateFx.bolts.push({ pts, color, life: 1 });
    }
}

function emitCrateBurst(count, palette, speedScale = 1, originYOffset = 0) {
    const canvas = document.getElementById('crate-fx-canvas');
    if (!canvas) return;
    const o = getCrateFxOrigin(canvas);
    for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (110 + Math.random() * 290) * speedScale;
        const r = Math.random();
        const kind = r < 0.36 ? 'star' : (r < 0.64 ? 'confetti' : 'spark');
        crateFx.particles.push({
            x: o.x + (Math.random() - 0.5) * 24,
            y: o.y + originYOffset + (Math.random() - 0.5) * 16,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 70 * speedScale,
            size: kind === 'star' ? (5 + Math.random() * 6) : (3 + Math.random() * 4.5),
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * 11,
            color: palette[i % palette.length],
            kind,
            life: 1,
            decay: 0.65 + Math.random() * 0.75
        });
    }
}

function drawFourPointStar(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.32;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function startCrateFxLoop(color = '#fbbf24') {
    crateFx.color = color;
    crateFx.intensity = 1;
    if (crateFx.active) return;
    crateFx.active = true;
    crateFx.lastTs = performance.now();

    const step = (ts) => {
        if (!crateFx.active) return;
        const dt = Math.min(0.05, Math.max(0.004, (ts - crateFx.lastTs) / 1000));
        crateFx.lastTs = ts;

        const canvas = document.getElementById('crate-fx-canvas');
        const box = document.getElementById('crate-modal-box');
        if (!canvas || !box || !document.getElementById('crate-modal')?.classList.contains('open')) {
            stopCrateFxLoop();
            return;
        }
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = box.clientWidth || 520;
        const h = box.clientHeight || 420;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
        }
        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const origin = getCrateFxOrigin(canvas);
        crateFx.angle += dt * (0.42 * crateFx.intensity);

        // 1. Volumetric Rotating God-Rays
        const rayCount = 14;
        const maxRad = Math.max(w, h) * 0.85;
        ctx.save();
        ctx.translate(origin.x, origin.y);
        ctx.rotate(crateFx.angle);
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < rayCount; i++) {
            const a0 = (i / rayCount) * Math.PI * 2;
            const spread = 0.085 + (i % 2) * 0.04;
            const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, maxRad);
            grad.addColorStop(0, crateFx.color);
            grad.addColorStop(0.45, crateFx.color + '44');
            grad.addColorStop(1, 'transparent');
            ctx.globalAlpha = 0.14 * Math.min(2.2, crateFx.intensity);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, maxRad, a0, a0 + spread);
            ctx.closePath();
            ctx.fill();
        }
        ctx.restore();

        // 2. Continuous Rising Magic Embers (sempre vivi!)
        if (crateFx.embers.length < 34 && Math.random() < 0.65) {
            crateFx.embers.push({
                x: Math.random() * w,
                y: h + 8,
                vx: (Math.random() - 0.5) * 24,
                vy: -(34 + Math.random() * 58),
                r: 1.5 + Math.random() * 2.8,
                color: Math.random() < 0.55 ? crateFx.color : '#fde047',
                life: 1,
                decay: 0.25 + Math.random() * 0.3
            });
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = crateFx.embers.length - 1; i >= 0; i--) {
            const e = crateFx.embers[i];
            e.x += e.vx * dt + Math.sin(ts * 0.003 + i) * 0.35;
            e.y += e.vy * dt;
            e.life -= e.decay * dt;
            if (e.life <= 0 || e.y < -12) { crateFx.embers.splice(i, 1); continue; }
            ctx.globalAlpha = e.life * 0.72;
            ctx.fillStyle = e.color;
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // 3. Expanding Neon Shockwave Rings
        for (let i = crateFx.rings.length - 1; i >= 0; i--) {
            const rg = crateFx.rings[i];
            rg.r += (rg.maxR - rg.r) * Math.min(1, dt * 8.5);
            rg.life -= dt * 1.9;
            if (rg.life <= 0) { crateFx.rings.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = rg.life * 0.88;
            ctx.strokeStyle = rg.color;
            ctx.lineWidth = Math.max(1, rg.lw * rg.life);
            ctx.beginPath();
            ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // 4. Crackling Lightning Arcs
        for (let i = crateFx.bolts.length - 1; i >= 0; i--) {
            const b = crateFx.bolts[i];
            b.life -= dt * 3.8;
            if (b.life <= 0) { crateFx.bolts.splice(i, 1); continue; }
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = b.life;
            ctx.strokeStyle = b.color;
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            b.pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
            ctx.stroke();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.4;
            ctx.stroke();
            ctx.restore();
        }

        // 5. Physics Burst Particles (sparks with trails, spinning stars, tumbling confetti)
        for (let i = crateFx.particles.length - 1; i >= 0; i--) {
            const p = crateFx.particles[i];
            const px = p.x, py = p.y;
            p.vy += 320 * dt;
            p.vx *= (1 - dt * 1.1);
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rot += p.vrot * dt;
            p.life -= p.decay * dt;
            if (p.life <= 0) { crateFx.particles.splice(i, 1); continue; }
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            if (p.kind === 'star') {
                ctx.globalCompositeOperation = 'lighter';
                drawFourPointStar(ctx, p.x, p.y, p.size * (0.5 + p.life * 0.6), p.rot);
            } else if (p.kind === 'confetti') {
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
            } else {
                ctx.globalCompositeOperation = 'lighter';
                ctx.strokeStyle = p.color;
                ctx.lineWidth = Math.max(1.5, p.size * 0.65);
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(p.x, p.y);
                ctx.stroke();
            }
            ctx.restore();
        }

        crateFx.rafId = requestAnimationFrame(step);
    };
    crateFx.rafId = requestAnimationFrame(step);
}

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
    if (color) crateFx.color = color;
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
    emitCrateBurst(count, palette, 1.0);
}

function renderHitPromptUi() {
    if (!unpackState) return;
    const hits = unpackState.hits || 0;
    const labels = [
        'Tocca il forziere! (1/3)',
        'Ancora un colpo! (2/3)',
        'COLPO FINALE — SPACCA! (3/3)'
    ];
    const body = document.getElementById('crate-modal-body');
    if (body) {
        body.innerHTML = `
            <div class="crate-hit-wrap" onclick="advanceCrateUnpack()">
                <div class="crate-hit-pips">
                    <span class="crate-hit-pip ${hits >= 1 ? 'filled' : ''}"></span>
                    <span class="crate-hit-pip ${hits >= 2 ? 'filled' : ''}"></span>
                    <span class="crate-hit-pip ${hits >= 3 ? 'filled' : ''}"></span>
                </div>
                <div class="unpack-charge-msg">${uiIcon('energy')} ${labels[Math.min(2, hits)]}</div>
            </div>
        `;
    }
}

function renderSummaryGrid() {
    if (!unpackState) return;
    const { crate: c, openCount, totalKeyCost, isFreeReward, rewards } = unpackState;
    const body = document.getElementById('crate-modal-body');
    const actWrap = document.getElementById('crate-modal-actions');
    const heroWrap = document.getElementById('crate-open-hero');
    if (heroWrap) {
        heroWrap.classList.remove('phase-drop', 'phase-idle', 'phase-charge', 'phase-hit', 'hit-lvl-1', 'hit-lvl-2', 'unpack-cards-mode');
        heroWrap.classList.add('phase-explode', 'unpack-summary-mode');
    }
    crateFx.intensity = 0.85;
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
        // Buffer obbligatorio di 2.0s prima di poter chiudere/riaprire (evita chiusure accidentali con tap extra)
        const BUFFER_MS = 2000;
        unpackState.summaryUnlockAt = Date.now() + BUFFER_MS;
        actWrap.style.display = 'flex';
        actWrap.innerHTML = `
            ${canReopen ? `<button type="button" id="crate-summary-reopen-btn" class="btn-gold btn-md" disabled onclick="openCrate('${c.id}', ${openCount})">Riapri ×${openCount} (${totalKeyCost}${inlineCurrSvg('key')})</button>` : ''}
            <button type="button" id="crate-summary-close-btn" class="btn-primary btn-md crate-buffer-btn buffering" disabled onclick="closeCrateModal()">
                <span class="crate-buffer-fill"></span>
                <span class="crate-buffer-lbl">Attendi 2s...</span>
            </button>
        `;
        unpackTimers.push(setTimeout(() => {
            const lbl = document.querySelector('#crate-summary-close-btn .crate-buffer-lbl');
            if (lbl) lbl.textContent = 'Attendi 1s...';
        }, 1000));
        unpackTimers.push(setTimeout(() => {
            if (unpackState) unpackState.summaryUnlockAt = 0;
            const closeBtn = document.getElementById('crate-summary-close-btn');
            if (closeBtn) {
                closeBtn.disabled = false;
                closeBtn.classList.remove('buffering');
                closeBtn.classList.add('ready-unlock');
                const lbl = closeBtn.querySelector('.crate-buffer-lbl');
                if (lbl) lbl.textContent = 'Continua • Raccogli';
            }
            const reopenBtn = document.getElementById('crate-summary-reopen-btn');
            if (reopenBtn) reopenBtn.disabled = false;
        }, BUFFER_MS));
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
                <div class="unpack-card-scene floating">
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
                <div class="unpack-tap-hint">Avanzamento automatico • Tocca per rivelare tutte</div>
            </div>
        `;
        unpackState.flipped = false;
        const flipDelay = isUltraRar ? 520 : (isHighRar ? 360 : 220);
        const holdDuration = isUltraRar ? 1650 : (isHighRar ? 1350 : 1050);
        const flipTimer = setTimeout(() => {
            const cardEl = document.getElementById('unpack-card-3d');
            if (cardEl && unpackState && unpackState.idx === idx && !unpackState.flipped) {
                unpackState.flipped = true;
                cardEl.classList.add('flipped');
                if (isUltraRar) {
                    crateFx.color = rInfo.color;
                    crateFx.intensity = 2.0;
                    triggerCrateFlash(rInfo.color);
                    triggerCrateShake(true);
                    emitCrateShockwave(rInfo.color, 230, 5);
                    emitCrateLightning(rInfo.color, 6);
                    emitCrateBurst(55, [rInfo.color, '#ffffff', '#fde047'], 1.15, 105);
                    playSfx('victory');
                } else if (isHighRar) {
                    crateFx.color = rInfo.color;
                    crateFx.intensity = 1.45;
                    triggerCrateShake(false);
                    emitCrateShockwave(rInfo.color, 180, 3.5);
                    emitCrateLightning(rInfo.color, 3);
                    emitCrateBurst(32, [rInfo.color, '#ffffff', c.aura || '#fde047'], 0.95, 105);
                    playSfx('upgrade');
                } else {
                    crateFx.color = rInfo.color;
                    crateFx.intensity = 1.0;
                    emitCrateBurst(16, [rInfo.color, '#ffffff'], 0.75, 105);
                    playSfx('pop');
                }
                // Timer automatico verso la carta successiva (o riepilogo finale)
                unpackTimers.push(setTimeout(() => {
                    if (!unpackState || unpackState.phase !== 'cards' || unpackState.idx !== idx) return;
                    unpackState.idx++;
                    if (unpackState.idx >= unpackState.rewards.length) {
                        unpackState.phase = 'summary';
                        renderSummaryGrid();
                    } else {
                        renderUnpackCardStep();
                    }
                }, holdDuration));
            }
        }, flipDelay);
        unpackTimers.push(flipTimer);
    }

    if (actWrap) {
        actWrap.style.display = 'none';
        actWrap.innerHTML = '';
    }
}

function triggerCrateExplosion() {
    if (!unpackState || unpackState.phase === 'explode' || unpackState.phase === 'cards' || unpackState.phase === 'summary') return;
    clearUnpackTimers();
    unpackState.phase = 'explode';
    unpackState.hits = 3;
    const { crate: c, topColor, isHighTop } = unpackState;
    const heroWrap = document.getElementById('crate-open-hero');
    if (heroWrap) {
        heroWrap.classList.remove('phase-drop', 'phase-idle', 'phase-charge', 'phase-hit', 'hit-lvl-1', 'hit-lvl-2');
        heroWrap.querySelectorAll('.crate-burst-ring').forEach(ring => ring.replaceWith(ring.cloneNode(true)));
        heroWrap.classList.add('phase-explode');
    }
    crateFx.color = topColor;
    crateFx.intensity = 2.4;
    triggerCrateFlash(topColor);
    triggerCrateShake(true);
    emitCrateShockwave(topColor, 260, 6);
    emitCrateShockwave('#FFFFFF', 190, 3.5);
    emitCrateLightning(topColor, isHighTop ? 7 : 4);
    emitCrateBurst(92, [topColor, c.aura || '#fbbf24', '#ffffff', '#fde047', '#38bdf8'], 1.25);
    playSfx(isHighTop ? 'upgrade' : 'chest');

    unpackTimers.push(setTimeout(() => {
        if (!unpackState || unpackState.phase === 'summary') return;
        unpackState.phase = 'cards';
        renderUnpackCardStep();
    }, 560));
}

export function advanceCrateUnpack() {
    if (!unpackState) return;
    if (unpackState.phase === 'drop' || unpackState.phase === 'charge') {
        unpackState.hits = (unpackState.hits || 0) + 1;
        const { crate: c, topColor } = unpackState;
        const heroWrap = document.getElementById('crate-open-hero');
        if (unpackState.hits >= 3) {
            triggerCrateExplosion();
            return;
        }
        // Colpo 1 o 2: squash violento, fulmini, scintille fisiche e carica crescente!
        unpackState.phase = 'charge';
        if (heroWrap) {
            heroWrap.classList.remove('phase-drop', 'phase-idle', 'phase-hit', 'hit-lvl-1', 'hit-lvl-2');
            void heroWrap.offsetWidth;
            heroWrap.classList.add('phase-hit', `hit-lvl-${unpackState.hits}`);
        }
        crateFx.intensity = 1.2 + unpackState.hits * 0.45;
        triggerCrateShake(unpackState.hits === 2);
        emitCrateShockwave(topColor, 120 + unpackState.hits * 35, 3);
        emitCrateLightning(topColor, unpackState.hits * 2);
        emitCrateBurst(24 + unpackState.hits * 12, [topColor, c.aura || '#fde047', '#ffffff'], 0.85 + unpackState.hits * 0.15);
        playSfx(unpackState.hits === 2 ? 'upgrade' : 'pop');
        renderHitPromptUi();
        return;
    }
    if (unpackState.phase === 'explode' || unpackState.phase === 'cards') {
        // Click durante le carte = passa subito a Rivela Tutte (riepilogo finale)
        revealAllCrateCards();
        return;
    }
}

export function revealAllCrateCards() {
    if (!unpackState) return;
    clearUnpackTimers();
    unpackState.phase = 'summary';
    renderSummaryGrid();
}

export function openCrateDirect(crateId, isFreeReward = false, count = 1) {
    const c = resolveCrateById(crateId);
    const km = KEY_TIERS[c.keyTier] || KEY_TIERS.iron;
    const openCount = Math.max(1, Math.min(10, Number(count) || 1));
    const totalKeyCost = c.costKeys * openCount;
    if (!isFreeReward) {
        if ((profile.unlockedLevel || 1) < (c.minZone || 1)) {
            return showToast(`Sblocca Zona ${c.minZone} per aprire ${c.name}!`);
        }
        if (!spendKeys(c.keyTier, totalKeyCost)) {
            return showToast(`Servono ${totalKeyCost}× ${km.name}!`);
        }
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
        heroWrap.classList.remove('phase-drop', 'phase-idle', 'phase-charge', 'phase-hit', 'hit-lvl-1', 'hit-lvl-2', 'phase-explode', 'unpack-cards-mode', 'unpack-summary-mode');
        heroWrap.style.setProperty('--crate-aura', topColor);
        heroWrap.style.setProperty('--crate-rar-color', topColor);
        heroWrap.querySelectorAll('.crate-burst-ring').forEach(ring => ring.replaceWith(ring.cloneNode(true)));
    }

    const heroSvg = document.getElementById('crate-hero-svg');
    heroSvg.style.animation = 'none';
    heroSvg.innerHTML = getChestSvg(c.id, false);
    void heroSvg.offsetWidth;
    heroSvg.style.animation = '';

    // FASE 1: Caduta pesante + 60fps Canvas VFX Engine vivo + 3 Colpi Interattivi stile Brawl Stars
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
        hits: 0,
        idx: 0,
        flipped: false,
        phase: 'drop'
    };

    renderHitPromptUi();
    const actWrap = document.getElementById('crate-modal-actions');
    if (actWrap) {
        actWrap.style.display = 'none';
        actWrap.innerHTML = '';
    }

    crateModal.classList.add('open');
    startCrateFxLoop(topColor);

    // Impatto a terra a 240ms + passaggio a idle vivo a 460ms
    unpackTimers.push(setTimeout(() => {
        if (!unpackState || unpackState.phase !== 'drop') return;
        triggerCrateShake(false);
        emitCrateShockwave(topColor, 145, 3);
        emitCrateBurst(22, [topColor, '#ffffff', '#fde047'], 0.8);
    }, 240));

    unpackTimers.push(setTimeout(() => {
        if (!unpackState || unpackState.phase !== 'drop') return;
        unpackState.phase = 'charge';
        if (heroWrap && unpackState.hits === 0) {
            heroWrap.classList.remove('phase-drop');
            heroWrap.classList.add('phase-idle');
        }
    }, 460));
}

export function openCrate(crateId, count = 1) {
    openCrateDirect(crateId, false, count);
}

export function closeCrateModal() {
    if (unpackState && unpackState.phase === 'summary' && unpackState.summaryUnlockAt && Date.now() < unpackState.summaryUnlockAt) {
        return;
    }
    clearUnpackTimers();
    stopCrateFxLoop();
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
    if (curr.startsWith('key_')) {
        const tier = curr.slice(4);
        const km = KEY_TIERS[tier] || KEY_TIERS.iron;
        if ((profile.unlockedLevel || 1) < km.minZone) {
            return showToast(`Sblocca Zona ${km.minZone} per ottenere/acquistare ${km.name}!`);
        }
        const prevTier = getKeyCount(tier);
        profile.gems -= gemCost;
        addKeys(tier, amount);
        playSfx('coin');
        saveProfile();
        callbacks.renderHub();
        flyRewardToCounter(tier, btnEl, 10, { from: prevTier, to: getKeyCount(tier) });
        return showToast(`Acquistat${amount === 1 ? 'a' : 'e'} +${amount} ${km.name}!`);
    }
    const prev = profile[curr] || 0;
    profile.gems -= gemCost;
    profile[curr] = prev + amount;
    playSfx('coin');
    saveProfile();
    callbacks.renderHub();
    flyRewardToCounter(curr, btnEl, 10, { from: prev, to: profile[curr] });
    showToast(`Acquistati +${amount} ${curr === 'tech' ? 'Ingranaggi' : 'Chiavi'}!`);
}
