/* HUD Partita (Ondata/Mostri al Centro, Monete + Potenziamenti + 6 Carte nel Footer, Ispettore con Moduli per Arma) */
import { TIERS, TOWER_DEFS, RARITY_INFO, MODULES, TARGET_MODES, getTowerModules } from '../config/towers.js';
import { getTowerSvg, getAbilitySvg, getModuleAbilityIconKey, cleanModuleTitle, SVG_PAUSE, SVG_PLAY, SVG_FAST, SVG_CROWN, SVG_COIN, hudIcon, uiIcon } from '../assets/svg-icons.js';
import { profile, game } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast, haptic } from '../core/ui-utils.js';
import { getTowerStats, getBaseStats, getBuildDiscountMult, getUpgradeDiscountMult, getModuleDiscountMult } from './stats.js';
import { screenToWorld, findClosestPad, spawnShockwave, spawnParticles } from './renderer.js';
import { notifyTutorialEvent } from './tutorial.js';

export function upgradeSelectedTower() {
    if (!game.inspected) return;
    if (game.inspected.type === 'base') {
        const b = game.base;
        const upgCost = Math.round(b.level * 85 * getUpgradeDiscountMult());
        if (b.level >= 5 || game.coins < upgCost) return;
        game.coins -= upgCost; b.level++; b.maxHp += 40; b.hp = Math.min(b.maxHp, b.hp + 40);
        game.matchBuilds = (game.matchBuilds || 0) + 1;
        notifyTutorialEvent('upgrade');
        playSfx('upgrade'); spawnShockwave(0, 0, TIERS[b.level - 1].color, 55, 0.35);
        updateGameHud(true);
        return;
    }
    const pad = game.inspected.pad;
    const t = pad?.tower;
    if (!t || t.level >= 5) return;
    const def = TOWER_DEFS[t.id];
    const upgCost = Math.round(def.cost * (0.85 + t.level * 0.55) * getUpgradeDiscountMult());
    if (game.coins < upgCost) return;
    game.coins -= upgCost; t.spent += upgCost; t.level++;
    game.matchBuilds = (game.matchBuilds || 0) + 1;
    notifyTutorialEvent('upgrade');
    playSfx('upgrade'); spawnShockwave(pad.x, pad.y, TIERS[t.level - 1].color, 40, 0.3);
    updateGameHud(true);
}

export function renderFooterUpgradeSlot() {
    const slot = document.getElementById('footer-upgrade-slot');
    if (!slot || !game.base) return;

    if (game.inspected && game.inspected.type === 'pad' && game.inspected.pad?.tower) {
        const pad = game.inspected.pad;
        const t = pad.tower;
        const def = TOWER_DEFS[t.id];
        const tier = TIERS[t.level - 1];
        const upgCost = Math.round(def.cost * (0.85 + t.level * 0.55) * getUpgradeDiscountMult());
        const canUpg = t.level < 5 && game.coins >= upgCost;
        slot.classList.add('active-target');
        slot.innerHTML = `
            <div class="fupg-info">
                <div class="tower-svg-box" style="width:32px;height:32px;">${getTowerSvg(t.id, t.level)}</div>
                <div style="min-width:0;">
                    <div class="fupg-name">${def.name}</div>
                    <div class="fupg-tier" style="color:${tier.color};">${tier.stars} Lv.${t.level}/5</div>
                </div>
            </div>
            <button type="button" class="fupg-btn ${canUpg ? 'ready' : ''}" id="btn-footer-upg" ${canUpg ? '' : 'disabled'}>
                ${t.level >= 5 ? `${uiIcon('star')} MAX` : `${uiIcon('up')} ${upgCost}${uiIcon('coin','hud-coin-ico')}`}
            </button>
        `;
        const b = slot.querySelector('#btn-footer-upg');
        if (b) b.onclick = upgradeSelectedTower;
        return;
    }

    // Default: scorciatoia potenziamento Base Centrale direttamente dal footer
    const b = game.base;
    const tier = TIERS[b.level - 1];
    const upgCost = Math.round(b.level * 85 * getUpgradeDiscountMult());
    const canUpg = b.level < 5 && game.coins >= upgCost;
    slot.classList.remove('active-target');
    slot.innerHTML = `
        <button type="button" class="fupg-info fupg-select-base" id="btn-footer-sel-base" title="Ispeziona Base Centrale">
            <span style="width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;">${uiIcon('shield')}</span>
            <div style="min-width:0;text-align:left;">
                <div class="fupg-name">Base Centrale</div>
                <div class="fupg-tier" style="color:${tier.color};">${tier.stars} Lv.${b.level}/5</div>
            </div>
        </button>
        <button type="button" class="fupg-btn ${canUpg ? 'ready' : ''}" id="btn-footer-upg-base" ${canUpg ? '' : 'disabled'}>
            ${b.level >= 5 ? `${uiIcon('star')} MAX` : `${uiIcon('up')} ${upgCost}${uiIcon('coin','hud-coin-ico')}`}
        </button>
    `;
    const selB = slot.querySelector('#btn-footer-sel-base');
    if (selB) selB.onclick = () => {
        game.selectedCard = null;
        game.inspected = { type: 'base' };
        renderGameDeck(false);
        renderInspector(true);
    };
    const upgB = slot.querySelector('#btn-footer-upg-base');
    if (upgB) upgB.onclick = () => {
        if (b.level >= 5 || game.coins < upgCost) return;
        game.inspected = { type: 'base' };
        upgradeSelectedTower();
    };
}

export function updateGameHud(forceInspector = false) {
    if (!game.base) return;
    const shTxt = game.base.shield > 0 ? ` (+${Math.ceil(game.base.shield)} SH)` : '';
    const hpPct = Math.max(0, Math.min(100, (game.base.hp / Math.max(1, game.base.maxHp)) * 100));
    document.getElementById('ui-hp').textContent = `${Math.ceil(game.base.hp)}/${game.base.maxHp}${shTxt}`;
    document.getElementById('ui-hp-fill').style.width = `${hpPct}%`;

    // Sincronizza doppia barra fissa HP + Scudo sopra il footer torrette
    const fbvHpFill = document.getElementById('fbv-hp-fill');
    const fbvHpTxt = document.getElementById('fbv-hp-txt');
    const fbvHpBar = document.getElementById('fbv-hp-bar');
    if (fbvHpFill && fbvHpTxt && fbvHpBar) {
        fbvHpFill.style.width = `${hpPct}%`;
        fbvHpTxt.textContent = `HP BASE ${Math.ceil(game.base.hp)} / ${game.base.maxHp}`;
        fbvHpBar.classList.toggle('warn', hpPct <= 55 && hpPct > 25);
        fbvHpBar.classList.toggle('danger', hpPct <= 25);
    }
    const fbvShWrap = document.getElementById('fbv-sh-wrap');
    const fbvShFill = document.getElementById('fbv-sh-fill');
    const fbvShTxt = document.getElementById('fbv-sh-txt');
    if (fbvShWrap && fbvShFill && fbvShTxt) {
        if (game.base.shield > 0 || game.base.maxShield > 0) {
            const shMax = Math.max(game.base.maxShield || game.base.shield, 1);
            fbvShWrap.style.display = 'block';
            fbvShFill.style.width = `${Math.max(0, Math.min(100, (game.base.shield / shMax) * 100))}%`;
            fbvShTxt.textContent = `SCUDO ${Math.ceil(game.base.shield)} / ${Math.ceil(shMax)}`;
        } else {
            fbvShWrap.style.display = 'none';
        }
    }

    document.getElementById('ui-coins').textContent = game.coins;
    document.getElementById('ui-wave').textContent = `Ondata ${game.wave}/${game.level.waves}`;
    renderGameDeck(false);
    renderFooterUpgradeSlot();
    if (game.inspected) renderInspector(forceInspector);
}

export function renderGameDeck(rebuild = true) {
    const bar = document.getElementById('game-deck-bar');
    if (rebuild || bar.children.length !== profile.deck.length) {
        const bDisc = getBuildDiscountMult();
        bar.innerHTML = '';
        profile.deck.forEach((tid, idx) => {
            const def = TOWER_DEFS[tid];
            if (!def) return;
            const buildCost = Math.max(10, Math.round(def.cost * bDisc));
            const btn = document.createElement('button');
            btn.dataset.tid = tid;
            btn.dataset.cost = String(buildCost);
            const rarCls = RARITY_INFO[def.rarity]?.cls || 'rarity-common';
            btn.className = `deck-card-btn ${rarCls}`;
            btn.title = `${def.name} (${buildCost}🪙) — ${def.desc}`;
            btn.innerHTML = `
                <span class="deck-hotkey">${idx + 1}</span>
                <div class="tower-svg-box" style="width:28px; height:28px;">${getTowerSvg(tid)}</div>
                <div style="font-size:10.5px; font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%;">${def.name}</div>
                <div style="font-size:10.5px; color:#fbbf24; font-weight:800;">${uiIcon('coin', 'hud-coin-ico')} ${buildCost}</div>
            `;
            btn.addEventListener('click', () => {
                game.selectedCard = (game.selectedCard === tid) ? null : tid;
                if (game.selectedCard) { closeInspector(); notifyTutorialEvent('select_card'); }
                renderGameDeck(false);
            });
            bar.appendChild(btn);
        });
    }
    const bDisc = getBuildDiscountMult();
    Array.from(bar.children).forEach((btn) => {
        const tid = btn.dataset.tid;
        const def = TOWER_DEFS[tid];
        if (!def) return;
        const buildCost = Math.max(10, Math.round(def.cost * bDisc));
        btn.classList.toggle('selected', game.selectedCard === tid);
        btn.classList.toggle('unaffordable', game.coins < buildCost);
    });
}

let sellArmTimer = null;
export function closeInspector() {
    game.inspected = null;
    game.inspectorSignature = '';
    if (sellArmTimer) { clearTimeout(sellArmTimer); sellArmTimer = null; }
    const panel = document.getElementById('inspector-panel');
    if (panel) {
        panel.style.display = 'none';
        panel.classList.remove('expanded');
    }
    renderFooterUpgradeSlot();
}

function bindInspectorSheetHandle(panel) {
    const handle = panel.querySelector('.insp-handle');
    if (!handle) return;
    let startY = 0, tracking = false;
    handle.addEventListener('pointerdown', (e) => {
        startY = e.clientY;
        tracking = true;
        handle.setPointerCapture?.(e.pointerId);
    });
    handle.addEventListener('pointerup', (e) => {
        if (!tracking) return;
        tracking = false;
        const dy = e.clientY - startY;
        if (dy > 44) {
            if (panel.classList.contains('expanded')) panel.classList.remove('expanded');
            else closeInspector();
        } else if (dy < -36) {
            panel.classList.add('expanded');
        } else {
            panel.classList.toggle('expanded');
        }
    });
}

export function getInspectorSignature() {
    if (!game.inspected) return '';
    if (game.inspected.type === 'base') {
        const b = game.base;
        const upgCost = Math.round(b.level * 85 * getUpgradeDiscountMult());
        return `base|${b.level}|${b.hp < b.maxHp}|${Math.ceil(b.shield || 0)}|${game.coins >= upgCost}|${game.coins >= 35}|${b.kills}`;
    }
    const pad = game.inspected.pad;
    const t = pad?.tower;
    if (!t) return '';
    const def = TOWER_DEFS[t.id];
    const upgCost = Math.round(def.cost * (0.85 + t.level * 0.55) * getUpgradeDiscountMult());
    const modsAfford = getTowerModules(t.id).map(m => game.coins >= Math.round(m.cost * getModuleDiscountMult()) ? '1' : '0').join('');
    return `pad|${pad.id}|${t.id}|${t.level}|${t.module}|${t.targetMode || ''}|${game.coins >= upgCost}|${modsAfford}|${t.spent}|${t.kills || 0}`;
}

const INSPECTOR_PREF_KEY = 'omnisiege_inspector_pref_v1';

function loadInspectorPref() {
    try { return JSON.parse(localStorage.getItem(INSPECTOR_PREF_KEY) || '{}'); } catch (_) { return {}; }
}

function saveInspectorPref(pref) {
    try { localStorage.setItem(INSPECTOR_PREF_KEY, JSON.stringify(pref)); } catch (_) {}
}

function attachInspectorDragAndResize(panel) {
    if (!panel) return;
    const pref = loadInspectorPref();
    panel.classList.remove('wide-mode', 'compact-mode');
    if (pref.size === 'wide') panel.classList.add('wide-mode');
    else if (pref.size === 'compact') panel.classList.add('compact-mode');

    const isMobile = window.innerWidth <= 600;
    if (!isMobile && Number.isFinite(pref.left) && Number.isFinite(pref.top)) {
        const parent = panel.parentElement;
        if (parent) {
            const pr = parent.getBoundingClientRect();
            const pw = panel.offsetWidth || 372;
            const ph = panel.offsetHeight || 280;
            const clampedL = Math.max(8, Math.min(Math.max(8, pr.width - pw - 8), pref.left));
            const clampedT = Math.max(8, Math.min(Math.max(8, pr.height - ph - 8), pref.top));
            panel.style.left = `${clampedL}px`;
            panel.style.top = `${clampedT}px`;
            panel.style.right = 'auto';
        }
    } else if (isMobile) {
        panel.style.left = '';
        panel.style.top = '';
        panel.style.right = '';
    }

    // Inserisce header draggabile + toggle dimensione in cima al pannello
    if (!panel.querySelector('.insp-drag-bar')) {
        const bar = document.createElement('div');
        bar.className = 'insp-drag-bar';
        bar.innerHTML = `
            <span class="insp-drag-grip">⠿ Sposta Pannello</span>
            <div style="display:flex; gap:4px;">
                <button type="button" class="insp-size-btn" id="insp-btn-size" title="Cambia dimensione pannello">${pref.size === 'wide' ? '◧' : (pref.size === 'compact' ? '◨' : '⤢')}</button>
            </div>
        `;
        panel.prepend(bar);

        const sizeBtn = bar.querySelector('#insp-btn-size');
        if (sizeBtn) {
            sizeBtn.addEventListener('click', (ev) => {
                ev.stopPropagation();
                const cur = loadInspectorPref();
                const next = cur.size === 'wide' ? 'compact' : (cur.size === 'compact' ? 'normal' : 'wide');
                cur.size = next;
                saveInspectorPref(cur);
                panel.classList.remove('wide-mode', 'compact-mode');
                if (next === 'wide') panel.classList.add('wide-mode');
                else if (next === 'compact') panel.classList.add('compact-mode');
                sizeBtn.textContent = next === 'wide' ? '◧' : (next === 'compact' ? '◨' : '⤢');
            });
        }

        let dragState = null;
        bar.addEventListener('pointerdown', (e) => {
            if (window.innerWidth <= 600 || e.target.closest('button')) return;
            const pr = panel.parentElement.getBoundingClientRect();
            const r = panel.getBoundingClientRect();
            dragState = {
                ox: e.clientX - r.left,
                oy: e.clientY - r.top,
                pr
            };
            bar.setPointerCapture?.(e.pointerId);
        });
        bar.addEventListener('pointermove', (e) => {
            if (!dragState) return;
            const pw = panel.offsetWidth || 372;
            const ph = panel.offsetHeight || 280;
            const left = Math.max(8, Math.min(Math.max(8, dragState.pr.width - pw - 8), e.clientX - dragState.pr.left - dragState.ox));
            const top = Math.max(8, Math.min(Math.max(8, dragState.pr.height - ph - 8), e.clientY - dragState.pr.top - dragState.oy));
            panel.style.left = `${left}px`;
            panel.style.top = `${top}px`;
            panel.style.right = 'auto';
        });
        const endDrag = () => {
            if (!dragState) return;
            const cur = loadInspectorPref();
            cur.left = parseFloat(panel.style.left) || 12;
            cur.top = parseFloat(panel.style.top) || 12;
            saveInspectorPref(cur);
            dragState = null;
        };
        bar.addEventListener('pointerup', endDrag);
        bar.addEventListener('pointercancel', endDrag);
    }
}

export function renderInspector(force = false) {
    const panel = document.getElementById('inspector-panel');
    if (!game.inspected) { panel.style.display = 'none'; return; }
    const sig = getInspectorSignature();
    if (!force && sig === game.inspectorSignature && panel.style.display === 'flex') return;
    game.inspectorSignature = sig;
    panel.style.display = 'flex';
    renderFooterUpgradeSlot();

    if (game.inspected.type === 'base') {
        const b = game.base;
        const tier = TIERS[b.level - 1];
        const st = getBaseStats();
        const nextSt = b.level < 5 ? getBaseStats(b.level + 1) : null;
        const upgCost = Math.round(b.level * 85 * getUpgradeDiscountMult());
        const repCost = 35;
        const canUpg = b.level < 5 && game.coins >= upgCost;
        const canRep = b.hp < b.maxHp && game.coins >= repCost;

        panel.innerHTML = `
            <div class="insp-handle" title="Trascina per espandere o chiudere"><span></span></div>
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong>${uiIcon('shield')} Base Centrale</strong>
                <button class="icon-btn" style="width:36px; height:36px;" id="insp-close">${uiIcon('close')}</button>
            </div>
            <div style="color:${tier.color}; font-weight:800; font-size:13px;">${tier.name} (Lv.${b.level}/5) ${tier.stars}</div>
            <div class="insp-stat-grid">
                <div class="insp-stat-box">${uiIcon('damage')} Danno: <strong>${st.dmg}</strong>${nextSt ? ` <span style="color:#34d399;">→${nextSt.dmg}</span>` : ''}</div>
                <div class="insp-stat-box">${uiIcon('energy')} Rateo: <strong>${st.rate.toFixed(2)}/s</strong></div>
                <div class="insp-stat-box">${uiIcon('range')} Gittata: <strong>${st.range}</strong>${nextSt ? ` <span style="color:#34d399;">→${nextSt.range}</span>` : ''}</div>
                <div class="insp-stat-box">${b.maxShield > 0 ? `${uiIcon('shield')} Scudo: <strong>${Math.ceil(b.shield)}/${b.maxShield}</strong>` : `${uiIcon('damage')} DPS: <strong>${Math.round(st.dmg * st.rate)}</strong>`}</div>
            </div>
            <div class="insp-meta-row">
                <span>${uiIcon('skull')} Kill: <strong>${b.kills || 0}</strong></span>
                <span>${uiIcon('damage')} Danno: <strong>${Math.round(b.totalDmg || 0)}</strong></span>
            </div>
            <button class="btn-primary" id="insp-upg-base" ${canUpg ? '' : 'disabled'}>
                ${b.level >= 5 ? `${uiIcon('star')} TIER CRISTALLO MAX` : `${uiIcon('up')} ${TIERS[b.level].name} (+40 HP • ${upgCost}${uiIcon('coin','hud-coin-ico')})`}
            </button>
            <button class="btn-secondary" id="insp-rep-base" ${canRep ? '' : 'disabled'}>
                ${uiIcon('wrench')} Ripara +60 HP (${repCost}${uiIcon('coin','hud-coin-ico')})
            </button>
        `;
        bindInspectorSheetHandle(panel);
        attachInspectorDragAndResize(panel);
        panel.querySelector('#insp-close').onclick = closeInspector;
        panel.querySelector('#insp-upg-base').onclick = upgradeSelectedTower;
        panel.querySelector('#insp-rep-base').onclick = () => {
            if (b.hp >= b.maxHp || game.coins < repCost) return;
            game.coins -= repCost; b.hp = Math.min(b.maxHp, b.hp + 60);
            playSfx('build'); updateGameHud(true);
        };
        return;
    }

    const pad = game.inspected.pad;
    const t = pad.tower;
    if (!t) { closeInspector(); return; }
    const def = TOWER_DEFS[t.id];
    const tier = TIERS[t.level - 1];
    const st = getTowerStats(t, pad);
    const nextSt = t.level < 5 ? getTowerStats(t, pad, t.level + 1) : null;
    const upgCost = Math.round(def.cost * (0.85 + t.level * 0.55) * getUpgradeDiscountMult());
    const sellVal = Math.round(t.spent * 0.70);
    const canUpg = t.level < 5 && game.coins >= upgCost;
    const bonusBadge = pad.bonus === 'spd'
        ? '<span class="badge" style="background:rgba(251,191,36,0.18); color:#fbbf24;">+20% VEL</span>'
        : (pad.bonus === 'dmg' ? '<span class="badge" style="background:rgba(248,113,113,0.18); color:#f87171;">+25% DMG</span>'
        : (pad.bonus === 'rng' ? '<span class="badge" style="background:rgba(56,189,248,0.18); color:#38bdf8;">+20% RNG</span>' : ''));

    const isAttackTower = t.id !== 'generator' && t.id !== 'barracks' && t.id !== 'beacon';
    const curMode = t.targetMode || (t.id === 'orbital' || t.id === 'sniper' || t.id === 'railgun' ? 'strong' : 'closest');
    const towerMods = getTowerModules(t.id);
    const modDisc = getModuleDiscountMult();
    const weaponLabelMap = {
        standard: 'Balistici', fire: 'Termici', electro: 'Elettrici', cryo: 'Criogenici',
        explosive: 'Esplosivi', toxic: 'Chimici', arcane: 'Arcani', barracks: 'Caserma',
        eco: 'Economici', support: 'Supporto'
    };
    const modCategoryLbl = weaponLabelMap[def.weaponType] || 'Speciali';

    panel.innerHTML = `
        <div class="insp-handle" title="Trascina per espandere o chiudere"><span></span></div>
        <div style="display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:8px;">
                <div class="tower-svg-box" style="width:28px; height:28px;">${getTowerSvg(t.id)}</div>
                <strong>${def.name}</strong>
            </div>
            <button class="icon-btn" style="width:36px; height:36px;" id="insp-close">${uiIcon('close')}</button>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
            <span style="color:${tier.color}; font-weight:800; font-size:13px;">${tier.name} (Lv.${t.level}/5) ${tier.stars}</span>
            ${bonusBadge}
        </div>
        <div class="insp-stat-grid">
            <div class="insp-stat-box">${t.id === 'generator'
                ? `${uiIcon('coin','hud-coin-ico')} Resa: <strong>${st.income}</strong>${nextSt ? ` <span style="color:#34d399;">→${nextSt.income}</span>` : ''}`
                : (t.id === 'beacon'
                    ? `${uiIcon('damage')} Aura DMG: <strong>+${st.buffDmgPct}%</strong>`
                    : `${uiIcon('damage')} Danno: <strong>${st.dmg}</strong>${nextSt ? ` <span style="color:#34d399;">→${nextSt.dmg}</span>` : ''}`)}</div>
            <div class="insp-stat-box">${t.id === 'beacon'
                ? `${uiIcon('energy')} Aura VEL: <strong>+${st.buffRatePct}%</strong>`
                : `${uiIcon('energy')} Rateo: <strong>${st.rate.toFixed(2)}/s</strong>`}</div>
            <div class="insp-stat-box">${t.id === 'barracks'
                ? `${uiIcon('shield')} Sold.: <strong>${st.soldierCount} × ${st.soldierHp}</strong>`
                : `${uiIcon('range')} Gittata: <strong>${st.range}</strong>${nextSt ? ` <span style="color:#34d399;">→${nextSt.range}</span>` : ''}`}</div>
            <div class="insp-stat-box">${st.burnDps > 0
                ? `${uiIcon('fire')} Burn: <strong>${st.burnDps}/s</strong>`
                : (st.acidDps > 0
                    ? `${uiIcon('toxic')} Acido: <strong>${st.acidDps}/s</strong>`
                    : (st.chain > 0
                        ? `${uiIcon('energy')} Catene: <strong>${st.chain}</strong>`
                        : (st.slow > 0
                            ? `${uiIcon('frost')} Slow: <strong>${Math.round(st.slow * 100)}%</strong>`
                            : `${uiIcon('crit')} Crit: <strong>${Math.round(st.crit * 100)}%</strong>`)))}</div>
        </div>
        <div class="insp-meta-row">
            <span>${t.id === 'generator' ? `${uiIcon('coin','hud-coin-ico')} Generati: <strong>${Math.round(t.totalDmg || 0)}</strong>` : (t.id === 'beacon' ? `${uiIcon('radar')} Aura Supporto` : `${uiIcon('skull')} Kill: <strong>${t.kills || 0}</strong>`)}</span>
            <span>${t.id === 'generator' || t.id === 'beacon' ? `Carta Lv.${profile.cards[t.id]?.level || 1}/25` : `${uiIcon('damage')} Danno: <strong>${Math.round(t.totalDmg || 0)}</strong>`}</span>
        </div>
        ${isAttackTower ? `
            <div>
                <div style="font-size:11px; color:#94a3b8; font-weight:700; margin-bottom:4px;">${uiIcon('crit')} Priorità Bersaglio:</div>
                <div class="target-row">
                    ${TARGET_MODES.map(tm => `<button class="tgt-btn ${curMode === tm.id ? 'active' : ''}" data-tgt="${tm.id}" title="${tm.title}">${tm.label}</button>`).join('')}
                </div>
            </div>
        ` : ''}
        <div>
            <div style="font-size:11.5px; color:#cbd5e1; font-weight:800; margin-bottom:5px;">${uiIcon('wrench')} Moduli ${modCategoryLbl} (scegli 1 variante):</div>
            <div class="module-list">
                ${towerMods.map(m => {
                    const active = t.module === m.id;
                    const mCost = Math.round(m.cost * modDisc);
                    const afford = game.coins >= mCost;
                    const modIco = getAbilitySvg(getModuleAbilityIconKey(m));
                    const cleanName = cleanModuleTitle(m.label);
                    return `
                        <button type="button" class="mod-card-btn ${active ? 'active' : ''}" data-mod="${m.id}" ${!active && !afford ? 'style="opacity:0.58;"' : ''}>
                            <div class="mod-card-top">
                                <span class="mod-card-name" style="color:${active ? '#fff' : m.color};display:inline-flex;align-items:center;gap:5px;"><span class="ui-ico" style="width:16px;height:16px;">${modIco}</span>${cleanName}</span>
                                <span class="mod-card-cost ${active ? 'is-on' : ''}">${active ? `${uiIcon('check')} ATTIVO` : `${mCost}${uiIcon('coin','hud-coin-ico')}`}</span>
                            </div>
                            <div class="mod-card-desc">${m.desc}</div>
                        </button>
                    `;
                }).join('')}
            </div>
        </div>
        <div class="insp-sticky-actions">
            <button class="btn-primary" id="insp-upg-tower" ${canUpg ? '' : 'disabled'}>
                ${t.level >= 5 ? `${uiIcon('star')} CRISTALLO MAX` : `${uiIcon('up')} ${TIERS[t.level].name} (${upgCost}${uiIcon('coin', 'hud-coin-ico')})`}
            </button>
            <button class="btn-danger" id="insp-sell-tower">Vendi (+${sellVal}${uiIcon('coin', 'hud-coin-ico')})</button>
        </div>
    `;

    bindInspectorSheetHandle(panel);
    panel.querySelector('#insp-close').onclick = closeInspector;
    panel.querySelector('#insp-upg-tower').onclick = upgradeSelectedTower;
    const sellBtn = panel.querySelector('#insp-sell-tower');
    sellBtn.onclick = () => {
        if (sellBtn.dataset.armed !== '1') {
            sellBtn.dataset.armed = '1';
            sellBtn.classList.add('sell-armed');
            sellBtn.innerHTML = `Conferma vendita (+${sellVal}${uiIcon('coin', 'hud-coin-ico')})`;
            haptic(12);
            if (sellArmTimer) clearTimeout(sellArmTimer);
            sellArmTimer = setTimeout(() => {
                if (sellBtn.isConnected) {
                    sellBtn.dataset.armed = '';
                    sellBtn.classList.remove('sell-armed');
                    sellBtn.innerHTML = `Vendi (+${sellVal}${uiIcon('coin', 'hud-coin-ico')})`;
                }
            }, 3000);
            return;
        }
        if (sellArmTimer) { clearTimeout(sellArmTimer); sellArmTimer = null; }
        if (t.soldiers) {
            t.soldiers.forEach(s => { if (s.target) { if (s.target.blockedBy === s) s.target.blockedBy = null; s.target = null; } });
        }
        game.coins += sellVal; pad.tower = null;
        haptic(15);
        playSfx('coin'); spawnParticles(pad.x, pad.y, '#fbbf24', 8);
        closeInspector(); updateGameHud(true);
    };
    panel.querySelectorAll('.mod-card-btn').forEach(btn => {
        btn.onclick = () => {
            const mid = btn.dataset.mod;
            const m = MODULES[mid];
            if (!m || t.module === mid) return;
            const mCost = Math.round(m.cost * modDisc);
            if (game.coins < mCost) return showToast('Monete insufficienti per questo modulo!');
            game.coins -= mCost; t.spent += mCost; t.module = mid;
            game.matchBuilds = (game.matchBuilds || 0) + 1;
            notifyTutorialEvent('module');
            playSfx('build'); updateGameHud(true);
        };
    });
    panel.querySelectorAll('.tgt-btn').forEach(btn => {
        btn.onclick = () => { t.targetMode = btn.dataset.tgt; renderInspector(true); };
    });
}

export function handleArenaClick(clientX, clientY) {
    const w = screenToWorld(clientX, clientY);
    if (Math.hypot(w.x, w.y) <= 38) {
        game.selectedCard = null;
        game.inspected = { type: 'base' };
        renderGameDeck(false); renderInspector(true);
        return;
    }

    const hitPad = findClosestPad(w.x, w.y, 34);
    if (!hitPad) { closeInspector(); return; }

    if (!hitPad.unlocked) {
        if (game.coins >= hitPad.unlockCost) {
            game.coins -= hitPad.unlockCost;
            hitPad.unlocked = true;
            playSfx('build');
            spawnParticles(hitPad.x, hitPad.y, '#fbbf24', 10);
            spawnShockwave(hitPad.x, hitPad.y, '#fbbf24', 36, 0.3);
            updateGameHud(); showToast('Piazzola sbloccata!');
        } else {
            showToast(`Servono ${hitPad.unlockCost} monete per sbloccare questa piazzola!`);
        }
        return;
    }

    if (hitPad.tower) {
        game.selectedCard = null;
        game.inspected = { type: 'pad', pad: hitPad };
        notifyTutorialEvent('inspect');
        renderGameDeck(false); renderInspector(true);
    } else if (game.selectedCard) {
        const def = TOWER_DEFS[game.selectedCard];
        const buildCost = Math.max(10, Math.round(def.cost * getBuildDiscountMult()));
        if (game.coins >= buildCost) {
            game.coins -= buildCost;
            hitPad.tower = {
                id: def.id, level: 1, cd: 0, angle: 0, recoil: 0, spin: 0, buildAnim: 0.22,
                module: 'none', spent: buildCost, kills: 0, totalDmg: 0,
                targetMode: (def.id === 'orbital' || def.id === 'sniper' || def.id === 'railgun') ? 'strong' : 'closest'
            };
            game.matchBuilds = (game.matchBuilds || 0) + 1;
            notifyTutorialEvent('build_tower');
            game.selectedCard = null;
            game.inspected = { type: 'pad', pad: hitPad };
            playSfx('build');
            spawnParticles(hitPad.x, hitPad.y, def.color, 10);
            spawnShockwave(hitPad.x, hitPad.y, def.color, 34, 0.25);
            updateGameHud(true);
        } else {
            showToast(`Servono ${buildCost} monete per piazzare ${def.name}!`);
        }
    } else {
        showToast('Seleziona prima una torre nella barra in basso!');
    }
}

let lastNextWaveBonus = -1;
export function setNextWaveButtonContent(bonus) {
    if (bonus === lastNextWaveBonus) return;
    lastNextWaveBonus = bonus;
    const btn = document.getElementById('btn-next-wave');
    if (btn) btn.innerHTML = `${hudIcon(SVG_FAST)} <span>+${bonus}</span> ${hudIcon(SVG_COIN)}`;
}

export function resetNextWaveButtonCache() {
    lastNextWaveBonus = -1;
}

export function setPauseButtonState(paused) {
    const btn = document.getElementById('btn-pause');
    if (btn) {
        btn.innerHTML = hudIcon(paused ? SVG_PLAY : SVG_PAUSE);
        btn.setAttribute('aria-label', paused ? 'Riprendi partita' : 'Metti in pausa');
        btn.title = paused ? 'Riprendi (Spazio)' : 'Pausa (Spazio)';
    }
    const overlay = document.getElementById('arena-paused-overlay');
    const modalOpen = document.getElementById('pause-modal')?.classList.contains('open');
    if (overlay) overlay.classList.toggle('show', Boolean(game.active && paused && !modalOpen));
}

export function setSpeedButtonState(speed) {
    const btn = document.getElementById('btn-speed');
    if (!btn) return;
    const isHighAdmin = speed >= 3;
    btn.innerHTML = `${hudIcon(isHighAdmin ? SVG_CROWN : SVG_FAST)} <span>${speed}x</span>`;
    btn.classList.toggle('admin-speed', isHighAdmin);
}

/* Ispeziona torre o base al punto (usato anche dal long-press touch) */
export function inspectAtPoint(clientX, clientY) {
    const w = screenToWorld(clientX, clientY);
    if (Math.hypot(w.x, w.y) <= 38) {
        game.selectedCard = null;
        game.inspected = { type: 'base' };
        renderGameDeck(false); renderInspector(true);
        return true;
    }
    const hitPad = findClosestPad(w.x, w.y, 36);
    if (hitPad && hitPad.tower) {
        game.selectedCard = null;
        game.inspected = { type: 'pad', pad: hitPad };
        renderGameDeck(false); renderInspector(true);
        return true;
    }
    return false;
}

export function updateBossHud(boss) {
    const hud = document.getElementById('boss-hp-hud');
    if (!hud) return;
    if (!boss || boss.hp <= 0) {
        hud.style.display = 'none';
        return;
    }
    hud.style.display = 'flex';
    const nameEl = document.getElementById('boss-hud-name');
    const hpEl = document.getElementById('boss-hud-hp');
    const fillEl = document.getElementById('boss-hud-fill');
    const shEl = document.getElementById('boss-hud-shield');
    const tag = boss.isMiniBoss ? 'MINIBOSS' : (boss.phase2Triggered ? 'BOSS • FASE 2' : 'BOSS');
    if (nameEl) nameEl.textContent = `${tag} • ${boss.def.name}`;
    if (hpEl) hpEl.textContent = `${Math.ceil(boss.hp)}/${boss.maxHp}${boss.shield > 0 ? ` (+${Math.ceil(boss.shield)})` : ''}`;
    if (fillEl) fillEl.style.width = `${Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100))}%`;
    if (shEl) shEl.style.width = boss.maxShield > 0 ? `${Math.max(0, Math.min(100, (boss.shield / boss.maxShield) * 100))}%` : '0%';
}
