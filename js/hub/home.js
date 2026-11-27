/* Tab Home: Zona Corrente, 20 Round, Casse Traguardo e Stage Preview Animato (30fps cached) */
import { LEVELS } from '../config/levels.js';
import { TOWER_DEFS, RARITY_INFO } from '../config/towers.js';
import { getChestSvg, getTowerSvg } from '../assets/svg-icons.js';
import { profile, getZoneProg, uiState, game, callbacks } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast, bumpElement } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';
import { applyHubThemeVars, hasOpenModal } from './ambient.js';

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

    // Indicatori 6 zone
    const dotsWrap = document.getElementById('home-zone-dots');
    if (dotsWrap) {
        dotsWrap.innerHTML = LEVELS.map(z => {
            const cls = z.id === lv.id ? 'current' : (z.id <= profile.unlockedLevel ? 'unlocked' : '');
            return `<span class="zone-dot ${cls}" title="Zona ${z.id}: ${z.name}"></span>`;
        }).join('');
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

    document.getElementById('home-best-round').textContent = zp.bestRound;
    document.getElementById('home-milestone-fill').style.width = `${Math.min(100, (zp.bestRound / 20) * 100)}%`;

    const nodesWrap = document.getElementById('home-milestone-nodes');
    nodesWrap.innerHTML = '';
    [10, 15, 20].forEach((ms) => {
        const rw = lv.milestones[ms];
        const reached = zp.bestRound >= ms;
        const claimed = Boolean(zp.claimed[ms]);
        const stateCls = claimed ? 'claimed' : (reached ? 'claimable' : 'locked');
        const btn = document.createElement('button');
        btn.className = `milestone-btn ${stateCls}`;
        btn.dataset.ms = ms;
        btn.innerHTML = `
            <div style="font-size:10.5px; font-weight:900; color:${claimed ? '#34d399' : (reached ? '#fbbf24' : '#94a3b8')};">ROUND ${ms}</div>
            <div class="ms-chest-svg">${getChestSvg(rw.chest, claimed)}</div>
            <div class="ms-rewards-line">${rw.tech}🧬 · ${rw.keys}🗝️ · ${rw.gems}💎</div>
            <span class="ms-tag" style="background:${claimed ? 'rgba(52,211,153,0.18)' : (reached ? '#fbbf24' : 'rgba(15,23,42,0.8)')}; color:${claimed ? '#34d399' : (reached ? '#0b1120' : '#64748b')};">
                ${claimed ? '✓ Riscattata' : (reached ? 'Riscatta!' : 'Bloccata')}
            </span>
        `;
        if (reached && !claimed) {
            btn.addEventListener('click', () => claimMilestoneReward(lv.id, ms));
        }
        nodesWrap.appendChild(btn);
    });

    // Anteprima rapida mazzo compatta (griglia 3x2 nel Battle Dock)
    const deckCountEl = document.getElementById('home-deck-count');
    if (deckCountEl) deckCountEl.textContent = `${profile.deck.length}/6`;

    const deckIcons = document.getElementById('home-deck-icons');
    deckIcons.innerHTML = '';
    for (let i = 0; i < 6; i++) {
        const tid = profile.deck[i];
        const def = tid ? TOWER_DEFS[tid] : null;
        const chip = document.createElement('div');
        if (def) {
            chip.className = 'home-deck-chip ' + RARITY_INFO[def.rarity].cls;
            chip.title = def.name;
            chip.innerHTML = getTowerSvg(tid);
        } else {
            chip.className = 'home-deck-chip';
            chip.style.opacity = '0.35';
            chip.style.borderStyle = 'dashed';
        }
        deckIcons.appendChild(chip);
    }

    document.getElementById('btn-home-play-label').textContent = 'GIOCA';
    document.getElementById('btn-home-play-sub').textContent = `Zona ${lv.id} • 20 Round`;
    // Forza rigenerazione cache gradiente preview al cambio zona
    cachedPreviewGradKey = '';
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
            <strong style="color:#38bdf8;">🧬 Punti Tecnologia</strong>
            <strong style="color:#34d399;">+${rw.tech}</strong>
        </div>
        <div class="crate-reward-row" style="border-color:#fbbf24; animation-delay:0.16s;">
            <strong style="color:#fbbf24;">🗝️ Chiavi Cassa</strong>
            <strong style="color:#34d399;">+${rw.keys}</strong>
        </div>
        <div class="crate-reward-row" style="border-color:#c084fc; animation-delay:0.24s;">
            <strong style="color:#c084fc;">💎 Diamanti</strong>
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

    // Bagliore tematico cached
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

    // Griglia tattica leggera dello stage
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
    c.scale(scale, scale);

    // Anelli radar
    for (const r of [125, 225, 320]) {
        c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2);
        c.strokeStyle = lv.theme.ring;
        c.lineWidth = 1.6;
        c.stroke();
    }

    // Spazzata radar animata
    const sweep = (ts * 0.0011) % (Math.PI * 2);
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 320, sweep, sweep + 0.52);
    c.closePath();
    c.fillStyle = lv.theme.glow;
    c.fill();

    // Piazzole della mappa con mini-torrette del mazzo attivo su quelle sbloccate
    let deckIdx = 0;
    for (const p of lv.pads) {
        c.beginPath();
        c.arc(p.x, p.y, 17, 0, Math.PI * 2);
        c.fillStyle = p.unlocked ? 'rgba(24, 36, 62, 0.92)' : 'rgba(12, 18, 34, 0.55)';
        c.fill();
        c.lineWidth = 2.2;
        c.strokeStyle = p.unlocked
            ? (p.bonus === 'dmg' ? '#f87171' : (p.bonus === 'spd' ? '#fbbf24' : (p.bonus === 'rng' ? '#38bdf8' : lv.theme.accent)))
            : 'rgba(148, 163, 184, 0.28)';
        c.stroke();

        if (p.unlocked && profile.deck.length > 0) {
            const tid = profile.deck[deckIdx % profile.deck.length];
            const tDef = TOWER_DEFS[tid];
            deckIdx++;
            if (tDef) {
                c.beginPath();
                c.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
                c.fillStyle = tDef.color;
                c.globalAlpha = 0.85;
                c.fill();
                c.globalAlpha = 1;
            }
        }
    }

    // Droni difensivi in orbita attorno alla Base
    for (let d = 0; d < 2; d++) {
        const a = ts * 0.0014 + d * Math.PI;
        const dx = Math.cos(a) * 66;
        const dy = Math.sin(a) * 66;
        c.beginPath();
        c.arc(dx, dy, 4, 0, Math.PI * 2);
        c.fillStyle = lv.theme.accent;
        c.fill();
    }

    // Nucleo centrale ottagonale pulsante
    const pulse = 1 + 0.045 * Math.sin(ts * 0.0038);
    c.save();
    c.scale(pulse, pulse);
    c.beginPath();
    for (let i = 0; i < 8; i++) {
        const a = Math.PI / 8 + (i * Math.PI * 2) / 8;
        const px = Math.cos(a) * 33;
        const py = Math.sin(a) * 33;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = '#1b2845';
    c.fill();
    c.lineWidth = 3.5;
    c.strokeStyle = lv.theme.accent;
    c.stroke();
    c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 2);
    c.fillStyle = lv.theme.accent;
    c.fill();
    c.restore();

    c.restore();

    // Particelle ambientali leggere nello stage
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
