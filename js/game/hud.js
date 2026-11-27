/* HUD Partita, Barra 6 Carte, Pannello Ispettore (Bottom Sheet) e Input Piazzole */
import { TIERS, TOWER_DEFS, MODULES, TARGET_MODES } from '../config/towers.js';
import { getTowerSvg } from '../assets/svg-icons.js';
import { profile, game, getSkill } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast } from '../core/ui-utils.js';
import { getTowerStats, getBaseStats, getUpgradeDiscountMult } from './stats.js';
import { screenToWorld, findClosestPad, spawnShockwave, spawnParticles } from './renderer.js';

export function updateGameHud(forceInspector = false) {
    if (!game.base) return;
    document.getElementById('ui-hp').textContent = `${Math.ceil(game.base.hp)}/${game.base.maxHp}`;
    document.getElementById('ui-hp-fill').style.width = `${Math.max(0, (game.base.hp / game.base.maxHp) * 100)}%`;
    document.getElementById('ui-coins').textContent = game.coins;
    document.getElementById('ui-wave').textContent = `${game.wave}/${game.level.waves}`;
    renderGameDeck(false);
    if (game.inspected) renderInspector(forceInspector);
}

export function renderGameDeck(rebuild = true) {
    const bar = document.getElementById('game-deck-bar');
    if (rebuild || bar.children.length !== profile.deck.length) {
        bar.innerHTML = '';
        profile.deck.forEach((tid, idx) => {
            const def = TOWER_DEFS[tid];
            if (!def) return;
            const btn = document.createElement('button');
            btn.dataset.tid = tid;
            btn.className = 'deck-card-btn';
            btn.title = `${def.name} (${def.cost}🪙) — ${def.desc}`;
            btn.innerHTML = `
                <span class="deck-hotkey">${idx + 1}</span>
                <div class="tower-svg-box" style="width:30px; height:30px;">${getTowerSvg(tid)}</div>
                <div style="font-size:11px; font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%;">${def.name}</div>
                <div style="font-size:11px; color:#fbbf24; font-weight:800;">🪙 ${def.cost}</div>
            `;
            btn.addEventListener('click', () => {
                game.selectedCard = (game.selectedCard === tid) ? null : tid;
                if (game.selectedCard) closeInspector();
                renderGameDeck(false);
            });
            bar.appendChild(btn);
        });
    }
    Array.from(bar.children).forEach((btn) => {
        const tid = btn.dataset.tid;
        const def = TOWER_DEFS[tid];
        if (!def) return;
        btn.classList.toggle('selected', game.selectedCard === tid);
        btn.classList.toggle('unaffordable', game.coins < def.cost);
    });
}

export function closeInspector() {
    game.inspected = null;
    game.inspectorSignature = '';
    document.getElementById('inspector-panel').style.display = 'none';
}

export function getInspectorSignature() {
    if (!game.inspected) return '';
    if (game.inspected.type === 'base') {
        const b = game.base;
        const upgCost = Math.round(b.level * 85 * getUpgradeDiscountMult());
        return `base|${b.level}|${b.hp < b.maxHp}|${game.coins >= upgCost}|${game.coins >= 35}|${b.kills}`;
    }
    const pad = game.inspected.pad;
    const t = pad?.tower;
    if (!t) return '';
    const def = TOWER_DEFS[t.id];
    const upgCost = Math.round(def.cost * (0.85 + t.level * 0.55) * getUpgradeDiscountMult());
    return `pad|${pad.id}|${t.id}|${t.level}|${t.module}|${t.targetMode || ''}|${game.coins >= upgCost}|${t.spent}|${t.kills || 0}`;
}

export function renderInspector(force = false) {
    const panel = document.getElementById('inspector-panel');
    if (!game.inspected) { panel.style.display = 'none'; return; }
    const sig = getInspectorSignature();
    if (!force && sig === game.inspectorSignature && panel.style.display === 'flex') return;
    game.inspectorSignature = sig;
    panel.style.display = 'flex';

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
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong>🛡️ Base Centrale</strong>
                <button class="icon-btn" style="width:28px; height:28px;" id="insp-close">✕</button>
            </div>
            <div style="color:${tier.color}; font-weight:800; font-size:13px;">${tier.name} (Lv.${b.level}/5) ${tier.stars}</div>
            <div class="insp-stat-grid">
                <div class="insp-stat-box">⚔️ Danno: <strong>${st.dmg}</strong>${nextSt ? ` <span style="color:#34d399;">→${nextSt.dmg}</span>` : ''}</div>
                <div class="insp-stat-box">⚡ Rateo: <strong>${st.rate.toFixed(2)}/s</strong></div>
                <div class="insp-stat-box">📏 Gittata: <strong>${st.range}</strong>${nextSt ? ` <span style="color:#34d399;">→${nextSt.range}</span>` : ''}</div>
                <div class="insp-stat-box">📊 DPS: <strong>${Math.round(st.dmg * st.rate)}</strong></div>
            </div>
            <div class="insp-meta-row">
                <span>💀 Kill: <strong>${b.kills || 0}</strong></span>
                <span>💥 Danno: <strong>${Math.round(b.totalDmg || 0)}</strong></span>
            </div>
            <button class="btn-primary" id="insp-upg-base" ${canUpg ? '' : 'disabled'}>
                ${b.level >= 5 ? '✨ TIER CRISTALLO MAX' : `⬆️ ${TIERS[b.level].name} (+40 HP • ${upgCost}🪙)`}
            </button>
            <button class="btn-secondary" id="insp-rep-base" ${canRep ? '' : 'disabled'}>
                🔧 Ripara +60 HP (${repCost}🪙)
            </button>
        `;
        panel.querySelector('#insp-close').onclick = closeInspector;
        panel.querySelector('#insp-upg-base').onclick = () => {
            if (b.level >= 5 || game.coins < upgCost) return;
            game.coins -= upgCost; b.level++; b.maxHp += 40; b.hp = Math.min(b.maxHp, b.hp + 40);
            playSfx('upgrade'); spawnShockwave(0, 0, TIERS[b.level - 1].color, 55, 0.35);
            updateGameHud(true);
        };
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
    const supportsModules = t.id !== 'generator' && t.id !== 'beacon';
    const curMode = t.targetMode || (t.id === 'orbital' ? 'strong' : 'closest');

    panel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:8px;">
                <div class="tower-svg-box" style="width:28px; height:28px;">${getTowerSvg(t.id)}</div>
                <strong>${def.name}</strong>
            </div>
            <button class="icon-btn" style="width:28px; height:28px;" id="insp-close">✕</button>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
            <span style="color:${tier.color}; font-weight:800; font-size:13px;">${tier.name} (Lv.${t.level}/5) ${tier.stars}</span>
            ${bonusBadge}
        </div>
        <div class="insp-stat-grid">
            <div class="insp-stat-box">${t.id === 'generator'
                ? `🪙 Resa: <strong>${st.income}</strong>${nextSt ? ` <span style="color:#34d399;">→${nextSt.income}</span>` : ''}`
                : (t.id === 'beacon'
                    ? `⚔️ Aura DMG: <strong>+${st.buffDmgPct}%</strong>`
                    : `⚔️ Danno: <strong>${st.dmg}</strong>${nextSt ? ` <span style="color:#34d399;">→${nextSt.dmg}</span>` : ''}`)}</div>
            <div class="insp-stat-box">${t.id === 'beacon'
                ? `⚡ Aura VEL: <strong>+${st.buffRatePct}%</strong>`
                : `⚡ Rateo: <strong>${st.rate.toFixed(2)}/s</strong>`}</div>
            <div class="insp-stat-box">${t.id === 'barracks'
                ? `🛡️ HP Sold.: <strong>${st.soldierHp}</strong>`
                : `📏 Gittata: <strong>${st.range}</strong>${nextSt ? ` <span style="color:#34d399;">→${nextSt.range}</span>` : ''}`}</div>
            <div class="insp-stat-box">${t.id === 'inferno'
                ? `🔥 Burn: <strong>${st.burnDps}/s</strong>`
                : (t.id === 'toxic'
                    ? `☣️ Acido: <strong>${st.acidDps}/s</strong>`
                    : `🎯 Crit: <strong>${Math.round(st.crit * 100)}%</strong>`)}</div>
        </div>
        <div class="insp-meta-row">
            <span>${t.id === 'generator' ? `🪙 Generati: <strong>${Math.round(t.totalDmg || 0)}</strong>` : (t.id === 'beacon' ? '📡 Aura Supporto' : `💀 Kill: <strong>${t.kills || 0}</strong>`)}</span>
            <span>${t.id === 'generator' || t.id === 'beacon' ? `Carta Lv.${profile.cards[t.id]?.level || 1}` : `💥 Danno: <strong>${Math.round(t.totalDmg || 0)}</strong>`}</span>
        </div>
        ${isAttackTower ? `
            <div>
                <div style="font-size:11px; color:#94a3b8; font-weight:700; margin-bottom:4px;">🎯 Priorità Bersaglio:</div>
                <div class="target-row">
                    ${TARGET_MODES.map(tm => `<button class="tgt-btn ${curMode === tm.id ? 'active' : ''}" data-tgt="${tm.id}" title="${tm.title}">${tm.label}</button>`).join('')}
                </div>
            </div>
        ` : ''}
        ${supportsModules ? `
            <div>
                <div style="font-size:11.5px; color:#94a3b8; font-weight:700; margin-bottom:4px;">Modulo Speciale (una tantum):</div>
                <div class="module-row">
                    ${['crit', 'pierce', 'overclk'].map(mid => {
                        const m = MODULES[mid];
                        const active = t.module === mid;
                        return `<button class="mod-btn ${active ? 'active' : ''}" data-mod="${mid}" title="${m.desc}">${m.label}<br>${active ? 'ATTIVO' : m.cost + '🪙'}</button>`;
                    }).join('')}
                </div>
            </div>
        ` : ''}
        <button class="btn-primary" id="insp-upg-tower" ${canUpg ? '' : 'disabled'}>
            ${t.level >= 5 ? '✨ CRISTALLO MAX' : `⬆️ ${TIERS[t.level].name} (${upgCost}🪙)`}
        </button>
        <button class="btn-danger" id="insp-sell-tower">💸 Vendi (+${sellVal}🪙)</button>
    `;

    panel.querySelector('#insp-close').onclick = closeInspector;
    panel.querySelector('#insp-upg-tower').onclick = () => {
        if (t.level >= 5 || game.coins < upgCost) return;
        game.coins -= upgCost; t.spent += upgCost; t.level++;
        game.matchBuilds = (game.matchBuilds || 0) + 1;
        playSfx('upgrade'); spawnShockwave(pad.x, pad.y, TIERS[t.level - 1].color, 40, 0.3);
        updateGameHud(true);
    };
    panel.querySelector('#insp-sell-tower').onclick = () => {
        if (t.soldiers) {
            t.soldiers.forEach(s => { if (s.target) { if (s.target.blockedBy === s) s.target.blockedBy = null; s.target = null; } });
        }
        game.coins += sellVal; pad.tower = null;
        playSfx('coin'); spawnParticles(pad.x, pad.y, '#fbbf24', 8);
        closeInspector(); updateGameHud(true);
    };
    panel.querySelectorAll('.mod-btn').forEach(btn => {
        btn.onclick = () => {
            const mid = btn.dataset.mod;
            const m = MODULES[mid];
            if (t.module === mid) return;
            if (game.coins < m.cost) return showToast('Monete insufficienti per questo modulo!');
            game.coins -= m.cost; t.spent += m.cost; t.module = mid;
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
            showToast(`Servono ${hitPad.unlockCost}🪙 per sbloccare questa piazzola.`);
        }
        return;
    }

    if (hitPad.tower) {
        game.selectedCard = null;
        game.inspected = { type: 'pad', pad: hitPad };
        renderGameDeck(false); renderInspector(true);
        return;
    }

    if (game.selectedCard) {
        const def = TOWER_DEFS[game.selectedCard];
        if (game.coins < def.cost) return showToast(`Monete insufficienti (${def.cost}🪙)!`);
        game.coins -= def.cost;
        hitPad.tower = {
            id: def.id, level: 1, angle: 0, cd: 0, recoil: 0,
            module: 'none', targetMode: def.id === 'orbital' ? 'strong' : 'closest',
            spent: def.cost, kills: 0, totalDmg: 0
        };
        game.matchBuilds = (game.matchBuilds || 0) + 1;
        playSfx('build');
        spawnParticles(hitPad.x, hitPad.y, def.color, 10);
        game.selectedCard = null;
        game.inspected = { type: 'pad', pad: hitPad };
        updateGameHud(true);
    } else {
        showToast('Seleziona una torre dal mazzo in basso!');
    }
}
