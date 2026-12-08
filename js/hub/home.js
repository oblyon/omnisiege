/* Tab Home: Stage Zona, Controlli Sotto, Pass Rapido, Traguardi, Ricognizione Nemici, Ordini Tattici & Rifornimento */
import { LEVELS } from '../config/levels.js';
import { TOWER_DEFS, RARITY_INFO } from '../config/towers.js';
import { ENEMY_DEFS } from '../config/enemies.js';
import { BOUNTY_DEFS, getBountySpec, BATTLE_PASS_TIERS, PASS_XP_PER_TIER, DAILY_MISSION_POOL } from '../config/progression.js';
import { getChestSvg, getTowerSvg, inlineCurrSvg, getEnemyMiniSvg, SVG_POWER, SVG_ENERGY, uiIcon } from '../assets/svg-icons.js';
import { profile, getZoneProg, uiState, game, computeCommanderPower, getPassTier, addPassXp, callbacks, syncEnergy, addEnergy, formatEnergyTimer, syncDailyMissions } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast, bumpElement, flyRewardToCounter, haptic } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';
import { applyHubThemeVars, hasOpenModal } from './ambient.js';
import { getBiomeCanvas } from '../game/biomes.js';
import { countClaimablePassRewards } from './pass.js';

const SUPPLY_COOLDOWN_MS = 3 * 60 * 1000;

function getEnemyTraitLabel(def) {
    if (!def) return 'Standard';
    if (def.boss) return 'Boss R.30';
    if (def.healAura) return 'Medico Cura';
    if (def.splitInto) return 'Scissione';
    if (def.explodeOnDeath) return 'Esplode';
    if (def.dashBurst) return 'Scatto Fase';
    if (def.magicResist) return 'Antimagia';
    if (def.regenPct) return 'Rigenera';
    if (def.shieldRatio) return 'Scudo';
    if (def.burnImmune) return 'No Fuoco';
    if (def.slowResist) return 'No Gelo';
    if (def.frenzyLowHp) return 'Frenesia';
    if (def.armor >= 0.30) return `Arm. ${Math.round(def.armor * 100)}%`;
    if (def.spd >= 85) return 'Veloce';
    return 'Assalto';
}

export function renderHomeTab() {
    const zId = Math.max(1, Math.min(profile.unlockedLevel, profile.currentZone || profile.unlockedLevel));
    profile.currentZone = zId;
    const lv = LEVELS.find(l => l.id === zId) || LEVELS[0];
    const zp = getZoneProg(profile, zId);

    applyHubThemeVars();

    const badge = document.getElementById('home-zone-badge');
    badge.textContent = `ZONA ${lv.id} / ${LEVELS.length}`;
    badge.style.color = lv.theme.accent;
    badge.style.borderColor = lv.theme.accent;

    const dotsWrap = document.getElementById('home-zone-dots');
    if (dotsWrap) {
        dotsWrap.innerHTML = LEVELS.map(z => {
            const cls = z.id === lv.id ? 'current' : (z.id <= profile.unlockedLevel ? 'unlocked' : '');
            return `<span class="zone-dot ${cls}" title="Zona ${z.id}: ${z.name}"></span>`;
        }).join('');
    }

    const powerPill = document.getElementById('home-power-pill');
    if (powerPill) {
        const myPower = computeCommanderPower(profile);
        const rec = lv.powerRec || 130;
        const ratio = myPower / rec;
        const state = ratio >= 1 ? 'ready' : (ratio >= 0.8 ? 'warn' : 'danger');
        powerPill.className = 'power-pill ' + state;
        powerPill.title = `Potenza Comando ${myPower} • Consigliata Zona ${lv.id}: ${rec} (${Math.round(ratio * 100)}%)`;
        powerPill.innerHTML = `<span class="power-ico" aria-hidden="true">${SVG_POWER}</span><span>${myPower} / Cons. ${rec}</span>`;
    }

    document.getElementById('home-zone-title').textContent = lv.name;
    document.getElementById('home-zone-desc').textContent = lv.desc;
    const diffEl = document.getElementById('home-zone-diff');
    diffEl.textContent = lv.diff;
    diffEl.style.color = lv.diffColor;
    diffEl.style.borderColor = lv.diffColor;

    const prevBtn = document.getElementById('btn-zone-prev');
    const nextBtn = document.getElementById('btn-zone-next');
    prevBtn.disabled = zId <= 1;
    nextBtn.disabled = zId >= profile.unlockedLevel;

    // 0. Barra Rapida Pass Battaglia nella pagina Battaglia
    const passStrip = document.getElementById('home-pass-strip');
    if (passStrip) {
        const curTier = getPassTier(profile);
        const maxTier = BATTLE_PASS_TIERS.length;
        const xp = profile.battlePass?.xp || 0;
        const xpIn = curTier >= maxTier ? PASS_XP_PER_TIER : (xp % PASS_XP_PER_TIER);
        const pct = curTier >= maxTier ? 100 : Math.min(100, (xpIn / PASS_XP_PER_TIER) * 100);
        const ready = countClaimablePassRewards();
        const prem = Boolean(profile.battlePass?.premium);
        passStrip.innerHTML = `
            <div class="hps-left">
                <span class="hps-badge ${prem ? 'prem' : ''}">${prem ? uiIcon('crown') : uiIcon('trophy')} Lv.${curTier}/${maxTier}</span>
                <div class="hps-meta">
                    <div class="hps-title">Pass Battaglia • Stagione 1</div>
                    <div class="hps-bar"><div class="hps-fill" style="width:${pct}%;"></div></div>
                </div>
            </div>
            <span class="hps-cta ${ready > 0 ? 'ready' : ''}">${ready > 0 ? `${uiIcon('gift')} ${ready} Pront${ready === 1 ? 'o' : 'i'}` : `${xpIn}/${PASS_XP_PER_TIER} XP ›`}</span>
        `;
    }

    // 1. Traguardi 20 Round
    document.getElementById('home-best-round').textContent = zp.bestRound;
    document.getElementById('home-milestone-fill').style.width = `${Math.min(100, (zp.bestRound / (lv.waves || 30)) * 100)}%`;

    const nodesWrap = document.getElementById('home-milestone-nodes');
    nodesWrap.innerHTML = '';
    [10, 20, 30].forEach((ms) => {
        const rw = lv.milestones[ms];
        const reached = zp.bestRound >= ms;
        const claimed = Boolean(zp.claimed[ms]);
        const stateCls = claimed ? 'claimed' : (reached ? 'claimable' : 'locked');
        const btn = document.createElement('button');
        btn.className = `milestone-btn ${stateCls}`;
        btn.dataset.ms = ms;
        btn.innerHTML = `
            <div style="font-size:10px; font-weight:900; color:${claimed ? '#34d399' : (reached ? '#fbbf24' : '#94a3b8')};">ROUND ${ms}</div>
            <div class="ms-chest-svg">${getChestSvg(rw.chest, claimed)}</div>
            <div class="ms-rewards-line">${rw.tech}${inlineCurrSvg('tech')} ${rw.keys}${inlineCurrSvg('keys')}</div>
            <span class="ms-tag" style="background:${claimed ? 'rgba(52,211,153,0.18)' : (reached ? '#fbbf24' : 'rgba(15,23,42,0.8)')}; color:${claimed ? '#34d399' : (reached ? '#0b1120' : '#64748b')};">
                ${claimed ? '✓ Presa' : (reached ? 'Riscatta!' : 'Bloccata')}
            </span>
        `;
        if (reached && !claimed) {
            btn.addEventListener('click', () => claimMilestoneReward(lv.id, ms));
        }
        nodesWrap.appendChild(btn);
    });

    // 2. Ricognizione Nemici della Zona (fino a 4-5 minacce uniche inclusi Medici/Speciali)
    const intelWrap = document.getElementById('home-enemy-intel');
    if (intelWrap) {
        const seenIds = new Set();
        const enemyKeys = ['basic', 'fast', 'heavy', 'special', 'boss']
            .map(k => lv.enemies[k])
            .filter(id => {
                if (!id || seenIds.has(id) || !ENEMY_DEFS[id]) return false;
                seenIds.add(id);
                return true;
            });
        intelWrap.innerHTML = enemyKeys.map((id) => {
            const def = ENEMY_DEFS[id];
            return `
                <div class="enemy-intel-chip ${def.boss ? 'boss' : ''}" title="${def.name} — ${getEnemyTraitLabel(def)}">
                    <div class="enemy-intel-ico">${getEnemyMiniSvg(def)}</div>
                    <div class="enemy-intel-meta">
                        <span class="enemy-intel-name">${def.name}</span>
                        <span class="enemy-intel-trait">${getEnemyTraitLabel(def)}</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 3. Ordini Tattici (Missioni progressive + XP Pass)
    const bountiesWrap = document.getElementById('home-bounties-list');
    const bStatus = document.getElementById('home-bounties-status');
    if (bountiesWrap) {
        bountiesWrap.innerHTML = '';
        let readyCount = 0;
        for (const def of BOUNTY_DEFS) {
            const st = profile.bounties?.[def.key] || { progress: 0, tier: 0 };
            const spec = getBountySpec(def, st.tier);
            const cur = Math.min(spec.target, st.progress);
            const pct = Math.min(100, (cur / spec.target) * 100);
            const isReady = st.progress >= spec.target;
            if (isReady) readyCount++;

            const row = document.createElement('div');
            row.className = 'bounty-row' + (isReady ? ' ready' : '');
            row.innerHTML = `
                <div class="bounty-info">
                    <div class="bounty-top">
                        <span>${def.title}</span>
                        <span class="bounty-prog-txt">${cur}/${spec.target}</span>
                    </div>
                    <div class="bounty-bar"><div class="bounty-bar-fill" style="width:${pct}%;"></div></div>
                </div>
                ${isReady
                    ? `<button type="button" class="btn-primary bounty-claim-btn" data-bounty="${def.key}">+${spec.reward} ${inlineCurrSvg(spec.rewardType)}</button>`
                    : `<span class="bounty-reward-pill">+${spec.reward}${inlineCurrSvg(spec.rewardType)}</span>`
                }
            `;
            const cBtn = row.querySelector('.bounty-claim-btn');
            if (cBtn) cBtn.addEventListener('click', () => claimBounty(def.key));
            bountiesWrap.appendChild(row);
        }
        if (bStatus) {
            bStatus.textContent = readyCount > 0 ? `${readyCount} pront${readyCount === 1 ? 'o' : 'i'}!` : '+25 XP Pass per ordine';
            bStatus.style.color = readyCount > 0 ? '#34d399' : '#94a3b8';
        }
    }

    // 4. Rifornimento Orbitale
    renderDailyMissions();
    updateSupplyUI();

    // 5. Anteprima Mazzo larga con tutte e 6 le carte (icona + nome + Lv)
    const deckCountEl = document.getElementById('home-deck-count');
    if (deckCountEl) deckCountEl.textContent = `${profile.deck.length}/6`;

    const deckIcons = document.getElementById('home-deck-icons');
    deckIcons.innerHTML = '';
    for (let i = 0; i < 6; i++) {
        const tid = profile.deck[i];
        const def = tid ? TOWER_DEFS[tid] : null;
        const chip = document.createElement('div');
        if (def) {
            const cardLv = profile.cards?.[tid]?.level || 1;
            chip.className = 'home-deck-chip ' + RARITY_INFO[def.rarity].cls;
            chip.title = `${def.name} (Lv.${cardLv})`;
            chip.innerHTML = `
                <span class="hdc-ico">${getTowerSvg(tid)}</span>
                <span class="hdc-name">${def.name}</span>
                <span class="hdc-lv">Lv.${cardLv}</span>
            `;
        } else {
            chip.className = 'home-deck-chip empty-slot';
            chip.title = 'Slot vuoto — tocca per aggiungere una torre';
            chip.textContent = '+';
        }
        deckIcons.appendChild(chip);
    }

    document.getElementById('btn-home-play-label').textContent = 'GIOCA';
    document.getElementById('btn-home-play-sub').innerHTML = `Zona ${lv.id} • ${lv.waves} Round <span class="play-energy-badge">-1 <span class="inline-curr-ico">${SVG_ENERGY}</span></span>`;
    updateEnergyUI();
    cachedPreviewGradKey = '';
}

export function updateEnergyUI() {
    const pill = document.getElementById('home-energy-pill');
    const icoEl = document.getElementById('home-energy-ico');
    const valEl = document.getElementById('home-energy-val');
    const timerEl = document.getElementById('home-energy-timer');
    const playBtn = document.getElementById('btn-home-play');
    if (!pill || !valEl || !timerEl) return;

    if (icoEl && !icoEl.innerHTML) icoEl.innerHTML = SVG_ENERGY;
    const st = syncEnergy(profile);
    valEl.textContent = st.infinite ? '∞' : `${st.cur}/${st.max}`;
    pill.classList.toggle('empty', st.cur <= 0);
    pill.classList.toggle('overflow', Boolean(st.overflow));
    if (playBtn) playBtn.classList.toggle('no-energy', st.cur <= 0);

    if (st.infinite) {
        timerEl.textContent = 'ADMIN';
    } else if (st.cur >= st.max) {
        timerEl.textContent = st.overflow ? 'EXTRA' : 'CARICA';
    } else {
        timerEl.textContent = `+1 tra ${formatEnergyTimer(st.nextSec)}`;
    }
}

export function updateSupplyUI() {
    const btn = document.getElementById('btn-orbital-supply');
    const sub = document.getElementById('supply-sub-text');
    if (!btn || !sub) return;
    const now = Date.now();
    const readyAt = profile.supplyReadyAt || 0;
    const rewardGears = 20 + (profile.unlockedLevel || 1) * 10;
    if (now >= readyAt) {
        btn.disabled = false;
        btn.className = 'btn-primary supply-btn';
        btn.innerHTML = `+${rewardGears} ${inlineCurrSvg('tech')}`;
        sub.textContent = 'Scorta pronta • Ricarica dopo ogni battaglia';
    } else {
        const remSec = Math.max(1, Math.ceil((readyAt - now) / 1000));
        const m = Math.floor(remSec / 60);
        const s = String(remSec % 60).padStart(2, '0');
        btn.disabled = true;
        btn.className = 'btn-secondary supply-btn';
        btn.textContent = `${m}:${s}`;
        sub.textContent = 'Gioca una partita per ricaricare subito';
    }
}


function renderDailyMissions() {
    const list = document.getElementById('home-daily-list');
    if (!list) return;
    const dm = syncDailyMissions(profile);
    list.innerHTML = '';
    dm.items.forEach((item, idx) => {
        const def = DAILY_MISSION_POOL.find(d => d.id === item.id);
        if (!def) return;
        const pct = Math.min(100, (item.progress / def.target) * 100);
        const ready = !item.claimed && item.progress >= def.target;
        const rwIco = def.rewardType === 'energy'
            ? `<span class="inline-curr-ico">${SVG_ENERGY}</span>`
            : inlineCurrSvg(def.rewardType);
        const row = document.createElement('div');
        row.className = 'bounty-row daily-row' + (ready ? ' ready' : '') + (item.claimed ? ' claimed' : '');
        row.innerHTML = `
            <div class="bounty-info">
                <div class="bounty-top">
                    <span class="bounty-title">${def.title}</span>
                    <span class="bounty-count">${Math.min(item.progress, def.target)}/${def.target}</span>
                </div>
                <div class="bounty-bar"><div class="bounty-fill" style="width:${pct}%;"></div></div>
            </div>
            <button type="button" class="${ready ? 'btn-primary' : 'btn-secondary'} bounty-btn" ${ready ? '' : 'disabled'}>
                ${item.claimed ? '✓ Preso' : `+${def.reward} ${rwIco}`}
            </button>
        `;
        if (ready) {
            row.querySelector('button').onclick = () => claimDailyMission(idx);
        }
        list.appendChild(row);
    });
}

export function claimDailyMission(idx) {
    const dm = syncDailyMissions(profile);
    const item = dm.items[idx];
    if (!item || item.claimed) return;
    const def = DAILY_MISSION_POOL.find(d => d.id === item.id);
    if (!def || item.progress < def.target) return;
    item.claimed = true;
    if (def.rewardType === 'energy') {
        addEnergy(def.reward, profile);
    } else {
        profile[def.rewardType] = (profile[def.rewardType] || 0) + def.reward;
    }
    const xp = addPassXp(30);
    haptic(12);
    playSfx('upgrade');
    saveProfile();
    callbacks.renderHub();
    flyRewardToCounter(def.rewardType, document.getElementById('home-daily-list'));
    showToast(`Missione Giornaliera completata! (+${xp} XP Pass)`);
}

export function claimBounty(bountyKey) {
    const def = BOUNTY_DEFS.find(b => b.key === bountyKey);
    if (!def) return;
    if (!profile.bounties) return;
    const st = profile.bounties[bountyKey];
    if (!st) return;
    const spec = getBountySpec(def, st.tier);
    if (st.progress < spec.target) return;

    st.progress = Math.max(0, st.progress - spec.target);
    st.tier += 1;

    if (spec.rewardType === 'keys') {
        profile.keys += spec.reward;
        bumpElement('curr-keys');
    } else if (spec.rewardType === 'gems') {
        profile.gems += spec.reward;
        bumpElement('curr-gems');
    } else {
        profile.tech += spec.reward;
        bumpElement('curr-tech');
    }
    const gainedXp = addPassXp(25);

    playSfx('coin');
    saveProfile();
    callbacks.renderHub();
    const lbl = spec.rewardType === 'keys' ? '🗝️ Chiavi' : (spec.rewardType === 'gems' ? '💎 Diamanti' : '⚙️ Ingranaggi');
    showToast(`Ordine completato: +${spec.reward} ${lbl} • +${gainedXp} XP Pass!`);
}

export function claimOrbitalSupply() {
    const now = Date.now();
    if (now < (profile.supplyReadyAt || 0)) return;
    const rewardGears = 20 + (profile.unlockedLevel || 1) * 10;
    profile.tech += rewardGears;
    profile.supplyReadyAt = now + SUPPLY_COOLDOWN_MS;
    playSfx('chest');
    saveProfile();
    callbacks.renderHub();
    bumpElement('curr-tech');
    showToast(`Rifornimento ricevuto: +${rewardGears} ⚙️ Ingranaggi!`);
}

export function claimMilestoneReward(zoneId, milestone) {
    const lv = LEVELS.find(l => l.id === zoneId);
    if (!lv || !lv.milestones[milestone]) return;
    const zp = getZoneProg(profile, zoneId);
    if (zp.bestRound < milestone || zp.claimed[milestone]) return;

    const rw = lv.milestones[milestone];
    zp.claimed[milestone] = true;
    profile.tech += rw.tech;
    profile.keys += rw.keys;
    profile.gems += rw.gems;
    playSfx('chest');
    saveProfile();
    callbacks.renderHub();
    bumpElement('curr-tech');
    bumpElement('curr-keys');
    bumpElement('curr-gems');

    document.getElementById('crate-modal-title').textContent = `Traguardo Round ${milestone} — ${lv.name}!`;
    document.getElementById('crate-hero-svg').innerHTML = getChestSvg(rw.chest, true);
    document.getElementById('crate-modal-body').innerHTML = `
        <div class="crate-reward-row" style="border-color:#38bdf8; animation-delay:0.08s;">
            <strong style="color:#38bdf8;">${inlineCurrSvg('tech')} Ingranaggi</strong>
            <strong style="color:#34d399;">+${rw.tech}</strong>
        </div>
        <div class="crate-reward-row" style="border-color:#fbbf24; animation-delay:0.16s;">
            <strong style="color:#fbbf24;">${inlineCurrSvg('keys')} Chiavi Cassa</strong>
            <strong style="color:#34d399;">+${rw.keys}</strong>
        </div>
        <div class="crate-reward-row" style="border-color:#c084fc; animation-delay:0.24s;">
            <strong style="color:#c084fc;">${inlineCurrSvg('gems')} Diamanti</strong>
            <strong style="color:#34d399;">+${rw.gems}</strong>
        </div>
    `;
    document.getElementById('crate-modal').classList.add('open');
}

/* --- STAGE PREVIEW ANIMATO DELLA ZONA IN HOME (ZERO LAYOUT THRASH, 30FPS) --- */
const homePreviewCanvas = document.getElementById('home-preview-canvas');
const homePreviewCtx = homePreviewCanvas.getContext('2d');

let previewW = 0;
let previewH = 0;
let previewDpr = 1;
let lastPreviewTs = 0;
let cachedPreviewGradKey = '';
let cachedPreviewGrad = null;

function syncPreviewSize() {
    if (!homePreviewCanvas) return;
    const w = homePreviewCanvas.clientWidth;
    const h = homePreviewCanvas.clientHeight;
    if (w < 10 || h < 10) return;
    previewDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const tw = Math.floor(w * previewDpr);
    const th = Math.floor(h * previewDpr);
    if (homePreviewCanvas.width !== tw || homePreviewCanvas.height !== th || previewW !== w || previewH !== h) {
        previewW = w;
        previewH = h;
        homePreviewCanvas.width = tw;
        homePreviewCanvas.height = th;
        cachedPreviewGradKey = '';
    }
}

if (homePreviewCanvas && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncPreviewSize).observe(homePreviewCanvas);
}

export function drawHomePreview(ts) {
    if (game.active || uiState.activeHubTab !== 'home' || document.hidden || hasOpenModal()) return;
    if (ts - lastPreviewTs < 32) return;
    lastPreviewTs = ts;

    if (previewW < 10 || previewH < 10) syncPreviewSize();
    if (previewW < 10 || previewH < 10) return;

    const lv = LEVELS.find(l => l.id === (profile.currentZone || 1)) || LEVELS[0];
    const c = homePreviewCtx;
    c.setTransform(previewDpr, 0, 0, previewDpr, 0, 0);

    c.fillStyle = lv.theme.bg;
    c.fillRect(0, 0, previewW, previewH);

    const cx = previewW / 2;
    const cy = previewH * 0.45;
    const scale = Math.min(previewW / 600, previewH / 490);

    const gradKey = `${previewW}x${previewH}_${lv.id}`;
    if (cachedPreviewGradKey !== gradKey) {
        const grad = c.createRadialGradient(cx, cy, 8, cx, cy, previewW * 0.52);
        grad.addColorStop(0, lv.theme.glow);
        grad.addColorStop(1, 'transparent');
        cachedPreviewGrad = grad;
        cachedPreviewGradKey = gradKey;
    }
    c.fillStyle = cachedPreviewGrad;
    c.fillRect(0, 0, previewW, previewH);

    c.strokeStyle = lv.theme.grid;
    c.lineWidth = 1;
    c.beginPath();
    const gStep = 36;
    for (let x = cx % gStep; x < previewW; x += gStep) {
        c.moveTo(x, 0); c.lineTo(x, previewH);
    }
    for (let y = cy % gStep; y < previewH; y += gStep) {
        c.moveTo(0, y); c.lineTo(previewW, y);
    }
    c.stroke();

    c.save();
    c.translate(cx, cy);
    // Prospettiva semi-2.5D morbida nello stage della Home
    c.scale(scale * 1.12, scale * 0.86);

    // Bioma Semi-2.5D della zona nello stage della Home
    const biomeCanvas = getBiomeCanvas(lv.id);
    if (biomeCanvas) {
        c.save();
        c.globalAlpha = 0.95;
        c.drawImage(biomeCanvas, -biomeCanvas.width / 2, -biomeCanvas.height / 2);
        c.restore();
    }

    for (const r of [125, 225, 320]) {
        c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2);
        c.strokeStyle = lv.theme.ring;
        c.lineWidth = 1.6;
        c.stroke();
    }

    const sweep = (ts * 0.0011) % (Math.PI * 2);
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 320, sweep, sweep + 0.52);
    c.closePath();
    c.fillStyle = lv.theme.glow;
    c.fill();

    const drawOct = (ox, oy, rad) => {
        c.beginPath();
        for (let i = 0; i < 8; i++) {
            const a = Math.PI / 8 + (i * Math.PI * 2) / 8;
            const px = ox + Math.cos(a) * rad;
            const py = oy + Math.sin(a) * rad;
            if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.closePath();
    };

    let deckIdx = 0;
    for (const p of lv.pads) {
        // Estrusione 2.5D delle piazzole nella preview Home
        drawOct(p.x, p.y + 7, 20);
        c.fillStyle = 'rgba(2, 6, 23, 0.72)';
        c.fill();
        drawOct(p.x, p.y, 19);
        c.fillStyle = p.unlocked ? 'rgba(24, 36, 62, 0.95)' : 'rgba(12, 18, 34, 0.62)';
        c.fill();
        c.lineWidth = 2.2;
        c.strokeStyle = p.unlocked
            ? (p.bonus === 'dmg' ? '#f87171' : (p.bonus === 'spd' ? '#fbbf24' : (p.bonus === 'rng' ? '#38bdf8' : lv.theme.accent)))
            : 'rgba(148, 163, 184, 0.30)';
        c.stroke();

        if (p.unlocked && profile.deck.length > 0) {
            const tid = profile.deck[deckIdx % profile.deck.length];
            const tDef = TOWER_DEFS[tid];
            deckIdx++;
            if (tDef) {
                drawOct(p.x, p.y + 3, 12);
                c.fillStyle = '#070c18';
                c.fill();
                drawOct(p.x, p.y - 2, 11.5);
                c.fillStyle = '#142038';
                c.fill();
                c.strokeStyle = tDef.color;
                c.lineWidth = 1.6;
                c.stroke();
                c.beginPath();
                c.arc(p.x, p.y - 3, 5.8, 0, Math.PI * 2);
                c.fillStyle = tDef.color;
                c.fill();
            }
        }
    }

    // Piattaforma Base Centrale 2.5D nella preview Home
    drawOct(0, 11, 36);
    c.fillStyle = '#070b16';
    c.fill();
    drawOct(0, 0, 35);
    c.fillStyle = '#1a2540';
    c.fill();
    c.strokeStyle = lv.theme.accent;
    c.lineWidth = 2.4;
    c.stroke();
    c.beginPath(); c.arc(0, -2, 14, 0, Math.PI * 2);
    c.fillStyle = lv.theme.accent;
    c.globalAlpha = 0.25;
    c.fill();
    c.globalAlpha = 1;
    c.beginPath(); c.arc(0, -2, 8, 0, Math.PI * 2);
    c.fillStyle = '#e0f2fe';
    c.fill();

    for (let d = 0; d < 2; d++) {
        const a = ts * 0.0014 + d * Math.PI;
        const dx = Math.cos(a) * 68;
        const dy = Math.sin(a) * 68;
        c.beginPath();
        c.arc(dx, dy, 4, 0, Math.PI * 2);
        c.fillStyle = lv.theme.accent;
        c.fill();
    }

    const bossDef = ENEMY_DEFS[lv.enemies?.boss];
    if (bossDef) {
        const ba = -0.55 + Math.sin(ts * 0.0008) * 0.25;
        const bx = Math.cos(ba) * 290;
        const by = Math.sin(ba) * 185;
        c.save();
        c.translate(bx, by);
        c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 2);
        c.fillStyle = 'rgba(11, 17, 32, 0.72)'; c.fill();
        c.strokeStyle = bossDef.color; c.lineWidth = 1.6; c.setLineDash([4, 3]); c.stroke(); c.setLineDash([]);
        drawOct(0, 0, 15);
        c.fillStyle = bossDef.color; c.fill();
        c.strokeStyle = '#fef08a'; c.lineWidth = 1.6; c.stroke();
        c.beginPath(); c.arc(0, 0, 5.5, 0, Math.PI * 2);
        c.fillStyle = '#0f172a'; c.fill();
        c.beginPath(); c.arc(1.5, 0, 2.5, 0, Math.PI * 2);
        c.fillStyle = '#f8fafc'; c.fill();
        c.restore();
    }

    const pulse = 1 + 0.04 * Math.sin(ts * 0.0038);
    c.save();
    c.scale(pulse, pulse);
    drawOct(0, 0, 36);
    c.fillStyle = '#0f172a';
    c.fill();
    c.lineWidth = 3.2;
    c.strokeStyle = lv.theme.accent;
    c.stroke();
    drawOct(0, 0, 26);
    c.fillStyle = '#1e293b';
    c.fill();
    c.lineWidth = 1.4;
    c.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    c.stroke();
    c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2);
    c.fillStyle = lv.theme.accent;
    c.fill();
    c.beginPath(); c.arc(0, 0, 6.5, 0, Math.PI * 2);
    c.fillStyle = '#e0f2fe';
    c.fill();
    c.restore();

    c.restore();

    for (let i = 0; i < 16; i++) {
        const px = ((i * 73 + ts * 0.02 * (1 + (i % 3) * 0.35)) % (previewW + 20)) - 10;
        const py = ((i * 41 + ts * 0.014 * (lv.theme.weather === 'embers' ? -1 : 1)) % previewH + previewH) % previewH;
        c.fillStyle = lv.theme.accent;
        c.globalAlpha = 0.24 + (i % 4) * 0.09;
        c.beginPath();
        c.arc(px, py, 1.4 + (i % 2), 0, Math.PI * 2);
        c.fill();
    }
    c.globalAlpha = 1;
}

callbacks.updateEnergyUI = updateEnergyUI;
