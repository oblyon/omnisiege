/* Tab Mazzo & Collezione: Cap Lv.25, Highlight MAX, Carte in Mazzo Disattivate in Collezione, Drag & Drop + Moduli */
import {
    TIERS, TOWER_DEFS, RARITY_INFO, MAX_CARD_LEVEL,
    getCardCopyCost, getCardGearCost, getCardStatMult, getTowerModules
} from '../config/towers.js';
import { getTowerSvg, inlineCurrSvg, uiIcon, getAbilitySvg } from '../assets/svg-icons.js';
import { profile, uiState, deckDrag, callbacks } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';

export function clearDeckSwapMode() {
    uiState.deckSwapPendingId = null;
    const banner = document.getElementById('deck-swap-banner');
    if (banner) banner.classList.remove('show');
}

export function enterDeckSwapMode(towerId) {
    uiState.deckSwapPendingId = towerId;
    const def = TOWER_DEFS[towerId];
    const banner = document.getElementById('deck-swap-banner');
    const txt = document.getElementById('deck-swap-text');
    if (txt && def) txt.textContent = `Tocca lo slot da sostituire con ${def.name}`;
    if (banner) banner.classList.add('show');
    renderDeckTab();
}

export function equipTowerAtSlot(towerId, targetSlotIdx) {
    const def = TOWER_DEFS[towerId];
    if (!def || !profile.cards[towerId]?.owned) return;
    const existingIdx = profile.deck.indexOf(towerId);

    if (existingIdx !== -1) {
        if (targetSlotIdx < profile.deck.length) {
            const tmp = profile.deck[targetSlotIdx];
            profile.deck[targetSlotIdx] = towerId;
            profile.deck[existingIdx] = tmp;
        } else {
            profile.deck.splice(existingIdx, 1);
            profile.deck.push(towerId);
        }
        playSfx('build');
    } else if (targetSlotIdx < profile.deck.length) {
        const prevName = TOWER_DEFS[profile.deck[targetSlotIdx]]?.name || '';
        profile.deck[targetSlotIdx] = towerId;
        playSfx('build');
        showToast(`${def.name} equipaggiata al posto di ${prevName}`);
    } else if (profile.deck.length < 6) {
        profile.deck.push(towerId);
        playSfx('build');
        showToast(`${def.name} aggiunta al Mazzo!`);
    }
    clearDeckSwapMode();
    saveProfile();
    callbacks.renderHub();
}

export function removeTowerFromDeckById(towerId) {
    if (!profile.deck.includes(towerId)) return;
    if (profile.deck.length <= 1) {
        showToast('Devi avere almeno 1 torre nel mazzo!');
        return;
    }
    const def = TOWER_DEFS[towerId];
    profile.deck = profile.deck.filter(x => x !== towerId);
    playSfx('shoot');
    if (def) showToast(`${def.name} rimossa dal Mazzo`);
    clearDeckSwapMode();
    saveProfile();
    callbacks.renderHub();
}

export function cleanupDeckDragUI() {
    const ghost = document.getElementById('deck-drag-ghost');
    if (ghost) ghost.style.display = 'none';
    const remZone = document.getElementById('deck-remove-zone');
    if (remZone) {
        remZone.classList.remove('show');
        remZone.classList.remove('hover');
    }
    if (deckDrag.srcEl) deckDrag.srcEl.classList.remove('dragging-src');
    document.querySelectorAll('.deck-mini-slot.drop-target').forEach(el => el.classList.remove('drop-target'));
    deckDrag.active = false;
    deckDrag.moved = false;
    deckDrag.source = null;
    deckDrag.towerId = null;
    deckDrag.fromIndex = -1;
    deckDrag.srcEl = null;
}

export function findDeckSlotAtPoint(clientX, clientY) {
    const slots = document.querySelectorAll('#deck-preview-slots .deck-mini-slot');
    for (const s of slots) {
        const r = s.getBoundingClientRect();
        if (clientX >= r.left - 4 && clientX <= r.right + 4 && clientY >= r.top - 4 && clientY <= r.bottom + 4) {
            return { el: s, index: Number(s.dataset.slotIndex) };
        }
    }
    return null;
}

export function isPointInRemoveArea(clientX, clientY) {
    const remZone = document.getElementById('deck-remove-zone');
    if (remZone) {
        const rr = remZone.getBoundingClientRect();
        if (rr.height > 0 && clientX >= rr.left - 8 && clientX <= rr.right + 8 && clientY >= rr.top - 4 && clientY <= rr.bottom + 8) {
            return true;
        }
    }
    const slotsWrap = document.getElementById('deck-preview-slots');
    if (slotsWrap) {
        const sr = slotsWrap.getBoundingClientRect();
        if (clientY > sr.bottom + 6) return true;
    }
    return false;
}

export function startDeckPointer(e, source, towerId, fromIndex, el) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    deckDrag.active = true;
    deckDrag.moved = false;
    deckDrag.source = source;
    deckDrag.towerId = towerId;
    deckDrag.fromIndex = fromIndex;
    deckDrag.startX = e.clientX;
    deckDrag.startY = e.clientY;
    deckDrag.srcEl = el;
}

function computeMaxCardUpgrades(st, tech) {
    let lv = st.level;
    let copies = st.copies;
    let totalTech = 0;
    let totalCopies = 0;
    let levels = 0;
    while (lv < MAX_CARD_LEVEL) {
        const needC = getCardCopyCost(lv);
        const needT = getCardGearCost(lv);
        if (copies < needC || totalTech + needT > tech) break;
        copies -= needC;
        totalCopies += needC;
        totalTech += needT;
        lv++;
        levels++;
    }
    return { levels, totalCopies, totalTech };
}

const STAR_EVO_DESCS = [
    '1★ Bronzo: Design base pulito e bilanciato.',
    '2★ Ferro: Rinforzi metallici angolari, canna potenziata e proiettili maggiorati.',
    '3★ Oro: Moduli stabilizzatori laterali doppi, aura dorata alla base e scia potenziata.',
    '4★ Diamante: Schegge energetiche fluttuanti rotanti e bagliore radiale intenso.',
    '5★ Cristallo (MAX): Forma Ascended con corona energetica, particelle orbitali e aura massima.'
];

const ROLE_META = {
    standard:  { label: 'DPS Singolo',  color: '#60a5fa' },
    explosive: { label: 'AoE Esplos.',  color: '#fb923c' },
    cryo:      { label: 'Gelo / Ctrl',  color: '#38bdf8' },
    fire:      { label: 'Fuoco DoT',    color: '#f87171' },
    electro:   { label: 'Elettrico',    color: '#22d3ee' },
    toxic:     { label: 'Tossico',      color: '#84cc16' },
    arcane:    { label: 'Arcano Puro',  color: '#e879f9' },
    support:   { label: 'Supporto',     color: '#fbbf24' },
    eco:       { label: 'Economia',     color: '#34d399' },
    barracks:  { label: 'Evocazione',   color: '#a78bfa' },
    drone:     { label: 'Droni Auto',   color: '#f43f5e' }
};

function getTowerRole(def) {
    if (def.novaBlast || def.splash || def.coneRadius) {
        if (def.weaponType === 'explosive') return ROLE_META.explosive;
    }
    return ROLE_META[def.weaponType] || ROLE_META.standard;
}

function getOrderedTowerIds() {
    const arr = Object.values(TOWER_DEFS);
    arr.sort((a, b) => {
        const sa = profile.cards[a.id], sb = profile.cards[b.id];
        if (sa.owned !== sb.owned) return sa.owned ? -1 : 1;
        return (RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity]) || (sb.level - sa.level);
    });
    return arr.map(t => t.id);
}

function getModuleAbilityIconKey(m) {
    const lbl = `${m.label || ''} ${m.desc || ''} ${m.effect || ''}`.toLowerCase();
    if (lbl.includes('singolar') || lbl.includes('buco') || lbl.includes('nova') || lbl.includes('gravit')) return 'singularity';
    if (lbl.includes('rifraz') || lbl.includes('sdoppia') || lbl.includes('arc_split') || lbl.includes('prisma')) return 'refraction';
    if (lbl.includes('gelo') || lbl.includes('crio') || lbl.includes('rallent') || lbl.includes('fragil')) return 'frost';
    if (lbl.includes('elett') || lbl.includes('caten') || lbl.includes('tesla') || lbl.includes('volt') || lbl.includes('bobina')) return 'electro';
    if (lbl.includes('fuoco') || lbl.includes('napalm') || lbl.includes('bruciat') || lbl.includes('pirolisi') || lbl.includes('fusione')) return 'fire';
    if (lbl.includes('acido') || lbl.includes('tossic') || lbl.includes('corros') || lbl.includes('virulen')) return 'toxic';
    if (lbl.includes('crit') || lbl.includes('iperfoco')) return 'crit';
    if (lbl.includes('esplos') || lbl.includes('grappolo') || lbl.includes('termob') || lbl.includes('area')) return 'aoe';
    if (lbl.includes('veloc') || lbl.includes('canna') || lbl.includes('caricat') || lbl.includes('cadenza')) return 'rate';
    if (lbl.includes('gittata') || lbl.includes('ottica') || lbl.includes('raggio') || lbl.includes('aura')) return 'range';
    if (lbl.includes('armat') || lbl.includes('perfor')) return 'armor';
    if (lbl.includes('droni') || lbl.includes('sciame')) return 'drone';
    if (lbl.includes('soldat') || lbl.includes('corazz') || lbl.includes('lame')) return 'barracks';
    if (lbl.includes('monet') || lbl.includes('rendit') || lbl.includes('eco')) return 'coin';
    return 'damage';
}

export function openCardDetailModal(towerId, previewStar = 1) {
    const def = TOWER_DEFS[towerId];
    const st = profile.cards[towerId];
    if (!def || !st) return;

    const orderedIds = getOrderedTowerIds();
    const curIdx = Math.max(0, orderedIds.indexOf(towerId));
    const prevId = orderedIds[(curIdx - 1 + orderedIds.length) % orderedIds.length];
    const nextId = orderedIds[(curIdx + 1) % orderedIds.length];

    const starLv = Math.max(1, Math.min(5, Number(previewStar) || 1));
    const tierInfo = TIERS[starLv - 1];
    const rInfo = RARITY_INFO[def.rarity];
    const role = getTowerRole(def);
    const inDeck = profile.deck.includes(towerId);
    const isMax = st.level >= MAX_CARD_LEVEL;
    const needCopies = getCardCopyCost(st.level);
    const upgTech = getCardGearCost(st.level);
    const canUpg = st.owned && !isMax && st.copies >= needCopies && profile.tech >= upgTech;
    const maxCardAff = st.owned && !isMax ? computeMaxCardUpgrades(st, profile.tech) : { levels: 0, totalCopies: 0, totalTech: 0 };
    const cardMult = getCardStatMult(st.level);
    const nextMult = isMax ? cardMult : getCardStatMult(st.level + 1);
    const copyPct = isMax ? 100 : Math.min(100, (st.copies / Math.max(1, needCopies)) * 100);
    const mods = getTowerModules(def.id);

    const deltaHtml = (cur, nxt, suffix = '') => {
        if (isMax || nxt <= cur) return '';
        const diff = Math.round((nxt - cur) * 10) / 10;
        return ` <span class="cd-stat-delta">+${diff}${suffix}</span>`;
    };

    const coinIco = uiIcon('coin', 'hud-coin-ico');
    const statRows = [];
    statRows.push({ ico: 'coin', lbl: 'Costo', val: `${def.cost} ${coinIco}`, delta: '' });
    if (def.id === 'generator') {
        const curV = Math.round(def.income * cardMult * tierInfo.dmgMult);
        const nxtV = Math.round(def.income * nextMult * tierInfo.dmgMult);
        statRows.push({ ico: 'coin', lbl: 'Resa / Ciclo', val: `${curV} ${coinIco}`, delta: deltaHtml(curV, nxtV) });
    } else if (def.id === 'beacon') {
        const curD = Math.round(def.buffDmg * cardMult * (1 + (starLv - 1) * 0.25) * 100);
        const nxtD = Math.round(def.buffDmg * nextMult * (1 + (starLv - 1) * 0.25) * 100);
        const curR = Math.round(def.buffRate * cardMult * (1 + (starLv - 1) * 0.22) * 100);
        const nxtR = Math.round(def.buffRate * nextMult * (1 + (starLv - 1) * 0.22) * 100);
        statRows.push({ ico: 'support', lbl: 'Aura Danno', val: `+${curD}%`, delta: deltaHtml(curD, nxtD, '%') });
        statRows.push({ ico: 'rate', lbl: 'Aura Cadenza', val: `+${curR}%`, delta: deltaHtml(curR, nxtR, '%') });
    } else {
        const curD = Math.round(def.dmg * cardMult * tierInfo.dmgMult);
        const nxtD = Math.round(def.dmg * nextMult * tierInfo.dmgMult);
        statRows.push({ ico: 'damage', lbl: 'Danno', val: `${curD}`, delta: deltaHtml(curD, nxtD) });
        statRows.push({ ico: 'rate', lbl: 'Cadenza', val: `${(def.rate * tierInfo.rateMult).toFixed(2)}/s`, delta: '' });
    }
    statRows.push({ ico: 'range', lbl: 'Gittata', val: `${Math.round(def.range * tierInfo.rngMult)} px`, delta: '' });
    if (def.crit > 0) statRows.push({ ico: 'crit', lbl: 'Critico', val: `${Math.round(def.crit * 100)}%`, delta: '' });
    if (def.armorPen > 0) statRows.push({ ico: 'armor', lbl: 'Perf. Arm.', val: `${Math.round(def.armorPen * 100)}%`, delta: '' });
    if (def.slow) statRows.push({ ico: 'frost', lbl: 'Gelo', val: `-${Math.round(def.slow * 100)}%`, delta: '' });
    if (def.splash) statRows.push({ ico: 'aoe', lbl: 'Raggio AoE', val: `${def.splash} px`, delta: '' });
    if (def.chain) statRows.push({ ico: 'electro', lbl: 'Catene', val: `${def.chain} bers.`, delta: '' });
    if (def.burnDps) {
        const cB = Math.round(def.burnDps * cardMult * tierInfo.dmgMult);
        const nB = Math.round(def.burnDps * nextMult * tierInfo.dmgMult);
        statRows.push({ ico: 'fire', lbl: 'Fuoco DoT', val: `${cB}/s`, delta: deltaHtml(cB, nB, '/s') });
    }
    if (def.acidDps) {
        const cA = Math.round(def.acidDps * cardMult * tierInfo.dmgMult);
        const nA = Math.round(def.acidDps * nextMult * tierInfo.dmgMult);
        statRows.push({ ico: 'toxic', lbl: 'Acido DoT', val: `${cA}/s`, delta: deltaHtml(cA, nA, '/s') });
    }
    if (def.soldierHp) {
        const cH = Math.round(def.soldierHp * cardMult * tierInfo.dmgMult);
        const nH = Math.round(def.soldierHp * nextMult * tierInfo.dmgMult);
        statRows.push({ ico: 'barracks', lbl: 'HP Soldati', val: `${cH}`, delta: deltaHtml(cH, nH) });
    }
    if (def.droneCount) statRows.push({ ico: 'drone', lbl: 'Droni', val: `${def.droneCount} unità`, delta: '' });

    const box = document.getElementById('card-detail-box');
    box.innerHTML = `
        <div class="cd-nav-strip">
            <button type="button" class="cd-nav-btn btn-sm" id="cd-btn-prev" title="Torre Precedente">← ${TOWER_DEFS[prevId].name}</button>
            <span class="cd-nav-pos">${curIdx + 1} / ${orderedIds.length}</span>
            <button type="button" class="cd-nav-btn btn-sm" id="cd-btn-next" title="Torre Successiva">${TOWER_DEFS[nextId].name} →</button>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
            <div style="display:flex; align-items:center; gap:12px;">
                <div id="cd-preview-ico" class="cd-hero-art" style="border-color:${starLv >= 3 ? tierInfo.color : rInfo.color}; --aura-col:${starLv >= 3 ? tierInfo.color : rInfo.color};">
                    ${getTowerSvg(def.id, starLv)}
                </div>
                <div>
                    <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                        <span class="badge" style="background:#0f172a; color:${rInfo.color}; border:1px solid ${rInfo.color};">${rInfo.label}</span>
                        <span class="badge" style="background:rgba(15,23,42,0.9); color:${role.color}; border:1px solid color-mix(in srgb, ${role.color} 55%, transparent);">${role.label}</span>
                        ${inDeck ? '<span class="coll-equipped-tag">IN MAZZO</span>' : ''}
                        ${isMax ? '<span class="card-max-pill">★ MAX</span>' : ''}
                    </div>
                    <h2 style="font-size:20px; margin-top:4px;">${def.name} ${st.owned ? `<span style="color:#fbbf24; font-size:13.5px;">Lv.${st.level}/${MAX_CARD_LEVEL}</span>` : ''}</h2>
                </div>
            </div>
            <button type="button" class="icon-btn btn-sm" style="width:36px;min-width:36px;padding:0!important;" onclick="closeCardDetailModal()" title="Chiudi">✕</button>
        </div>

        <p style="font-size:12.5px; color:#cbd5e1; line-height:1.42; margin:0;">${def.desc}</p>

        <div class="star-evo-box">
            <div class="star-evo-head">
                <span>Anteprima Evoluzione Tier</span>
                <span style="color:${tierInfo.color};">${tierInfo.stars} ${tierInfo.name}</span>
            </div>
            <div class="star-evo-bar">
                ${TIERS.map(t => `
                    <button type="button" class="star-evo-btn ${t.level === starLv ? 'active' : ''}" data-star="${t.level}" style="--tier-col:${t.color};">
                        <span>${t.level}★</span>
                    </button>
                `).join('')}
            </div>
        </div>

        <div class="cd-stats-tiles">
            ${statRows.map(r => `
                <div class="cd-stat-tile">
                    <span class="cd-tile-ico">${getAbilitySvg(r.ico)}</span>
                    <div class="cd-tile-info">
                        <span class="cd-tile-lbl">${r.lbl}</span>
                        <strong class="cd-tile-val">${r.val}${r.delta}</strong>
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="cd-modules-box">
            <div class="cd-modules-head">Moduli & Potenziamenti (${mods.length})</div>
            <div class="cd-modules-tiles">
                ${mods.map(m => {
                    const icoKey = getModuleAbilityIconKey(m);
                    const cleanTitle = String(m.label || '').replace(/^[^\wÀ-ÿ]+/u, '').trim() || m.label;
                    return `
                        <div class="cd-mod-tile" style="--mod-col:${m.color};">
                            <div class="cd-mod-tile-head">
                                <span class="cd-mod-tile-ico">${getAbilitySvg(icoKey)}</span>
                                <span class="cd-mod-cost">${m.cost} ${coinIco}</span>
                            </div>
                            <div class="cd-mod-tile-title" style="color:${m.color};">${cleanTitle}</div>
                            <div class="cd-mod-tile-desc">${m.desc}</div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>

        ${st.owned ? `
            <div style="background:#0b1120; border:1px solid ${isMax ? 'rgba(251,191,36,0.55)' : 'var(--border)'}; border-radius:12px; padding:10px 12px;">
                <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700; color:#94a3b8;">
                    <span>${isMax ? 'Livello Massimo Raggiunto' : `Copie per Lv.${st.level + 1}`}</span>
                    <span style="color:${isMax ? '#fbbf24' : (canUpg ? '#34d399' : '#38bdf8')};">${isMax ? '★ MAX 25/25' : `${st.copies} / ${needCopies}`}</span>
                </div>
                <div class="copies-bar" style="height:8px; margin-top:6px;"><div class="copies-fill ${isMax ? 'maxed' : (canUpg ? 'ready' : '')}" style="width:${copyPct}%;"></div></div>
            </div>

            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                ${inDeck
                    ? `<button type="button" class="btn-danger btn-md" id="cd-btn-remove" style="flex:1;">Rimuovi dal Mazzo</button>`
                    : `<button type="button" class="btn-accent btn-md" id="cd-btn-equip" style="flex:1;">${profile.deck.length < 6 ? 'Aggiungi al Mazzo' : 'Sostituisci nel Mazzo'}</button>`
                }
                <button type="button" class="${isMax ? 'btn-gold' : 'btn-primary'} btn-md" id="cd-btn-upg" style="flex:1.1;" ${canUpg ? '' : 'disabled'}>
                    ${isMax ? '★ LIVELLO MAX 25' : `Potenzia • ${upgTech}${inlineCurrSvg('gear')}`}
                </button>
                ${maxCardAff.levels >= 2 ? `<button type="button" class="btn-gold btn-md" id="cd-btn-upg-max" style="flex:0.95; white-space:nowrap;">+${maxCardAff.levels} MAX • ${maxCardAff.totalTech}${inlineCurrSvg('gear')}</button>` : ''}
            </div>
        ` : `
            <div style="background:rgba(245,158,11,0.12); border:1px solid rgba(251,191,36,0.4); border-radius:12px; padding:11px; text-align:center; font-size:12.5px; font-weight:800; color:#fbbf24;">
                🔒 Torre bloccata — Apri le Casse nel Negozio o avanza nel Pass per sbloccarla!
            </div>
        `}
    `;

    box.querySelector('#cd-btn-prev')?.addEventListener('click', () => openCardDetailModal(prevId, 1));
    box.querySelector('#cd-btn-next')?.addEventListener('click', () => openCardDetailModal(nextId, 1));

    if (st.owned) {
        const btnEq = box.querySelector('#cd-btn-equip');
        if (btnEq) {
            btnEq.onclick = () => {
                closeCardDetailModal();
                if (profile.deck.length < 6) equipTowerAtSlot(towerId, profile.deck.length);
                else enterDeckSwapMode(towerId);
            };
        }
        const btnRem = box.querySelector('#cd-btn-remove');
        if (btnRem) {
            btnRem.onclick = () => {
                closeCardDetailModal();
                removeTowerFromDeckById(towerId);
            };
        }
        const btnUpg = box.querySelector('#cd-btn-upg');
        if (btnUpg) {
            btnUpg.onclick = () => {
                if (!canUpg) return;
                profile.tech -= upgTech;
                st.copies -= needCopies;
                st.level++;
                playSfx('upgrade');
                saveProfile();
                callbacks.renderHub();
                openCardDetailModal(towerId, starLv);
                showToast(`${def.name} potenziata al Lv.${st.level}!`);
            };
        }
        const btnUpgMax = box.querySelector('#cd-btn-upg-max');
        if (btnUpgMax) {
            btnUpgMax.onclick = () => {
                if (maxCardAff.levels < 2 || profile.tech < maxCardAff.totalTech || st.copies < maxCardAff.totalCopies) return;
                profile.tech -= maxCardAff.totalTech;
                st.copies -= maxCardAff.totalCopies;
                st.level += maxCardAff.levels;
                playSfx('upgrade');
                saveProfile();
                callbacks.renderHub();
                openCardDetailModal(towerId, starLv);
                showToast(`${def.name} potenziata al Lv.${st.level} (+${maxCardAff.levels})!`);
            };
        }
    }

    box.querySelectorAll('.star-evo-btn').forEach((btn) => {
        btn.onclick = () => openCardDetailModal(towerId, Number(btn.dataset.star));
    });

    document.getElementById('card-detail-modal').classList.add('open');
}

export function closeCardDetailModal() {
    document.getElementById('card-detail-modal').classList.remove('open');
}

const RARITY_RANK = { divine: 7, mythic: 6, legendary: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };
let deckFilterRarity = 'all';
let deckSortBy = 'rarity';

export function setDeckFilter(rarity) {
    deckFilterRarity = rarity || 'all';
    renderDeckTab();
}
export function setDeckSort(sortBy) {
    deckSortBy = sortBy || 'rarity';
    renderDeckTab();
}

export function renderDeckTab() {
    document.getElementById('deck-count').textContent = profile.deck.length;
    const preview = document.getElementById('deck-preview-slots');
    preview.innerHTML = '';

    for (let i = 0; i < 6; i++) {
        const tid = profile.deck[i];
        const slot = document.createElement('div');
        slot.dataset.slotIndex = String(i);

        if (tid && TOWER_DEFS[tid]) {
            const def = TOWER_DEFS[tid];
            const st = profile.cards[tid];
            const isMax = st.level >= MAX_CARD_LEVEL;
            slot.className = 'deck-mini-slot ' + RARITY_INFO[def.rarity].cls
                + (isMax ? ' card-maxed' : '')
                + (uiState.deckSwapPendingId ? ' swap-pick' : '');
            slot.title = uiState.deckSwapPendingId ? `Tocca per sostituire ${def.name}` : 'Trascina per spostare o rimuovere • Tocca per dettagli';
            slot.innerHTML = `
                <span class="slot-index-tag">${i + 1}</span>
                ${isMax ? '<span class="slot-max-crown">MAX</span>' : ''}
                <div class="tower-svg-box">${getTowerSvg(tid)}</div>
                <div style="font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; width:100%;">${def.name}</div>
                <div style="font-size:10.5px; color:${isMax ? '#fde047' : '#fbbf24'}; font-weight:800;">
                    ${isMax ? '★ MAX 25' : `Lv.${st.level}`}
                </div>
            `;
            slot.addEventListener('pointerdown', (e) => {
                if (uiState.deckSwapPendingId) {
                    equipTowerAtSlot(uiState.deckSwapPendingId, i);
                    return;
                }
                startDeckPointer(e, 'deck', tid, i, slot);
            });
        } else {
            slot.className = 'deck-mini-slot empty' + (uiState.deckSwapPendingId ? ' swap-pick' : '');
            slot.innerHTML = `<span class="slot-index-tag">${i + 1}</span><span>Slot Vuoto</span>`;
            slot.addEventListener('click', () => {
                if (uiState.deckSwapPendingId) equipTowerAtSlot(uiState.deckSwapPendingId, i);
            });
        }
        preview.appendChild(slot);
    }

    document.querySelectorAll('.deck-filter-chip').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.rarity === deckFilterRarity);
    });
    const sortSel = document.getElementById('deck-sort-select');
    if (sortSel && sortSel.value !== deckSortBy) sortSel.value = deckSortBy;

    const grid = document.getElementById('collection-grid');
    grid.innerHTML = '';
    const list = Object.values(TOWER_DEFS).filter((def) => deckFilterRarity === 'all' || def.rarity === deckFilterRarity);
    list.sort((a, b) => {
        const sa = profile.cards[a.id], sb = profile.cards[b.id];
        if (sa.owned !== sb.owned) return sa.owned ? -1 : 1;
        if (deckSortBy === 'level') return (sb.level - sa.level) || (RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity]);
        if (deckSortBy === 'name') return a.name.localeCompare(b.name, 'it');
        if (deckSortBy === 'type') return (a.weaponType || '').localeCompare(b.weaponType || '') || (RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity]);
        return (RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity]) || (sb.level - sa.level);
    });
    list.forEach((def) => {
        const st = profile.cards[def.id];
        const rInfo = RARITY_INFO[def.rarity];
        const inDeck = profile.deck.includes(def.id);
        const isMax = st.level >= MAX_CARD_LEVEL;
        const needCopies = getCardCopyCost(st.level);
        const upgTech = getCardGearCost(st.level);
        const canUpg = st.owned && !isMax && st.copies >= needCopies && profile.tech >= upgTech;
        const copyPct = isMax ? 100 : Math.min(100, (st.copies / Math.max(1, needCopies)) * 100);

        const el = document.createElement('div');
        el.className = `coll-card ${rInfo.cls}`
            + (st.owned ? '' : ' locked-card')
            + (inDeck ? ' in-deck-locked' : '')
            + (isMax && st.owned ? ' card-maxed' : '');
        el.dataset.towerId = def.id;
        el.title = !st.owned
            ? 'Trovabile nelle Casse o nel Pass'
            : (inDeck ? 'Già nel Mazzo (spostala o rimuovila dagli slot in alto • tocca per dettagli/potenzia)' : 'Trascina in uno slot sopra oppure tocca per dettagli');

        const role = getTowerRole(def);
        const mods = getTowerModules(def.id);
        el.innerHTML = `
            <div class="card-clash-top">
                <span class="card-cost-pill">${uiIcon('coin', 'card-coin-ico')}<span>${def.cost}</span></span>
                <span class="card-lv-pill ${isMax && st.owned ? 'maxed' : ''}">${st.owned ? (isMax ? 'MAX' : `Lv.${st.level}`) : uiIcon('lock', 'card-lock-ico')}</span>
            </div>
            <div class="card-clash-art">
                <div class="tower-svg-box">${getTowerSvg(def.id)}</div>
                ${inDeck ? '<span class="coll-equipped-tag">IN MAZZO</span>' : ''}
                ${canUpg ? '<span class="card-ready-upg-pill">▲ UP!</span>' : ''}
            </div>
            <div class="card-clash-meta">
                <div class="card-clash-name">${def.name}</div>
                <div class="card-sub-tags">
                    <span class="badge card-rar-tag" style="color:${rInfo.color};">${rInfo.short}</span>
                    <span class="card-role-tag" style="color:${role.color}; border-color:color-mix(in srgb, ${role.color} 45%, transparent);">${role.label}</span>
                </div>
                <div class="card-mod-dots" title="${mods.length} Moduli Speciali disponibili">
                    ${mods.map(m => `<span class="card-mod-dot" style="background:${m.color};"></span>`).join('')}
                </div>
            </div>
            ${st.owned ? `
                <div class="card-xp-wrap ${canUpg ? 'upgradable' : ''}">
                    <div class="copies-bar">
                        <div class="copies-fill ${isMax ? 'maxed' : (canUpg ? 'ready' : '')}" style="width:${copyPct}%;"></div>
                        <span class="copies-overlay-txt">${isMax ? 'MAX 25' : `${st.copies}/${needCopies}`}</span>
                    </div>
                    ${canUpg ? uiIcon('up', 'upg-arrow-ico') : ''}
                </div>
            ` : `<div class="card-locked-note">${uiIcon('lock')} Casse & Pass</div>`}
        `;

        if (st.owned && !inDeck) {
            // Trascinabile solo se NON già presente nel Mazzo
            el.addEventListener('pointerdown', (e) => {
                startDeckPointer(e, 'collection', def.id, -1, el);
            });
        } else {
            // Se bloccata o già nel mazzo: disattivato il drag dalla collezione, tap apre dettagli/potenziamento
            el.addEventListener('click', () => openCardDetailModal(def.id));
        }
        grid.appendChild(el);
    });
}
