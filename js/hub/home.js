/* Tab Home: Zona Corrente, 20 Round, Casse Traguardo e Mini-Preview Animata */
import { LEVELS } from '../config/levels.js';
import { TOWER_DEFS, RARITY_INFO } from '../config/towers.js';
import { getChestSvg, getTowerSvg } from '../assets/svg-icons.js';
import { profile, getZoneProg, uiState, game, callbacks } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast, bumpElement } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';

export function renderHomeTab() {
    const zId = Math.max(1, Math.min(profile.unlockedLevel, profile.currentZone || profile.unlockedLevel));
    profile.currentZone = zId;
    const lv = LEVELS.find(l => l.id === zId) || LEVELS[0];
    const zp = getZoneProg(profile, zId);

    const badge = document.getElementById('home-zone-badge');
    badge.textContent = `ZONA ${lv.id} / ${LEVELS.length}`;
    badge.style.color = lv.theme.accent;
    badge.style.borderColor = lv.theme.accent;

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
            <div style="font-size:11px; font-weight:900; color:${claimed ? '#34d399' : (reached ? '#fbbf24' : '#94a3b8')};">ROUND ${ms}</div>
            <div class="ms-chest-svg">${getChestSvg(rw.chest, claimed)}</div>
            <div style="font-size:10.5px; color:#cbd5e1; font-weight:700;">+${rw.tech}🧬 +${rw.keys}🗝️ +${rw.gems}💎</div>
            <span class="ms-tag" style="background:${claimed ? 'rgba(52,211,153,0.18)' : (reached ? '#fbbf24' : 'rgba(15,23,42,0.8)')}; color:${claimed ? '#34d399' : (reached ? '#0b1120' : '#64748b')};">
                ${claimed ? '✓ Riscattata' : (reached ? 'Riscatta!' : 'Bloccata')}
            </span>
        `;
        if (reached && !claimed) {
            btn.addEventListener('click', () => claimMilestoneReward(lv.id, ms));
        }
        nodesWrap.appendChild(btn);
    });

    // Anteprima rapida mazzo
    const deckIcons = document.getElementById('home-deck-icons');
    deckIcons.innerHTML = '';
    profile.deck.forEach((tid) => {
        const def = TOWER_DEFS[tid];
        if (!def) return;
        const chip = document.createElement('div');
        chip.className = 'home-deck-chip ' + RARITY_INFO[def.rarity].cls;
        chip.title = def.name;
        chip.innerHTML = getTowerSvg(tid);
        deckIcons.appendChild(chip);
    });

    document.getElementById('btn-home-play-label').textContent = `⚔️ GIOCA — ZONA ${lv.id}`;
    document.getElementById('btn-home-play-sub').textContent = `${lv.name} • 20 Round • Miniboss R.10/15 • Boss R.20`;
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

    // Apri modale cassa animata anche per i premi traguardo!
    document.getElementById('crate-modal-title').textContent = `Traguardo Round ${milestone} — ${lv.name}!`;
    document.getElementById('crate-hero-svg').innerHTML = getChestSvg(rw.chest, true);
    document.getElementById('crate-modal-body').innerHTML = `
        <div class="crate-reward-row" style="border-color:#38bdf8; animation-delay:0.1s;">
            <strong style="color:#38bdf8;">🧬 Punti Tecnologia</strong>
            <strong style="color:#34d399;">+${rw.tech}</strong>
        </div>
        <div class="crate-reward-row" style="border-color:#fbbf24; animation-delay:0.2s;">
            <strong style="color:#fbbf24;">🗝️ Chiavi Cassa</strong>
            <strong style="color:#34d399;">+${rw.keys}</strong>
        </div>
        <div class="crate-reward-row" style="border-color:#c084fc; animation-delay:0.3s;">
            <strong style="color:#c084fc;">💎 Diamanti</strong>
            <strong style="color:#34d399;">+${rw.gems}</strong>
        </div>
    `;
    document.getElementById('crate-modal').classList.add('open');
}

/* --- MINI PREVIEW ANIMATA DELLA ZONA IN HOME --- */
const homePreviewCanvas = document.getElementById('home-preview-canvas');
const homePreviewCtx = homePreviewCanvas.getContext('2d');

export function drawHomePreview(ts) {
    if (game.active || uiState.activeHubTab !== 'home') return;
    const rect = homePreviewCanvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = window.devicePixelRatio || 1;
    const tw = Math.floor(rect.width * dpr);
    const th = Math.floor(rect.height * dpr);
    if (homePreviewCanvas.width !== tw || homePreviewCanvas.height !== th) {
        homePreviewCanvas.width = tw;
        homePreviewCanvas.height = th;
    }

    const lv = LEVELS.find(l => l.id === (profile.currentZone || 1)) || LEVELS[0];
    const c = homePreviewCtx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    c.fillStyle = lv.theme.bg;
    c.fillRect(0, 0, rect.width, rect.height);

    const cx = rect.width / 2;
    const cy = rect.height * 0.46;
    const scale = Math.min(rect.width / 620, rect.height / 520);

    // Bagliore tematico
    const grad = c.createRadialGradient(cx, cy, 8, cx, cy, rect.width * 0.55);
    grad.addColorStop(0, lv.theme.glow);
    grad.addColorStop(1, 'transparent');
    c.fillStyle = grad;
    c.fillRect(0, 0, rect.width, rect.height);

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
    const sweep = (ts * 0.0012) % (Math.PI * 2);
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 320, sweep, sweep + 0.5);
    c.closePath();
    c.fillStyle = lv.theme.glow;
    c.fill();

    // Piazzole della mappa
    for (const p of lv.pads) {
        c.beginPath();
        c.arc(p.x, p.y, 17, 0, Math.PI * 2);
        c.fillStyle = p.unlocked ? 'rgba(30, 41, 59, 0.92)' : 'rgba(15, 23, 42, 0.55)';
        c.fill();
        c.lineWidth = 2.2;
        c.strokeStyle = p.unlocked
            ? (p.bonus === 'dmg' ? '#f87171' : (p.bonus === 'spd' ? '#fbbf24' : (p.bonus === 'rng' ? '#38bdf8' : lv.theme.accent)))
            : 'rgba(148, 163, 184, 0.35)';
        c.stroke();
    }

    // Nucleo centrale ottagonale pulsante
    const pulse = 1 + 0.05 * Math.sin(ts * 0.004);
    c.save();
    c.scale(pulse, pulse);
    c.beginPath();
    for (let i = 0; i < 8; i++) {
        const a = Math.PI / 8 + (i * Math.PI * 2) / 8;
        const px = Math.cos(a) * 32;
        const py = Math.sin(a) * 32;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fillStyle = '#1e293b';
    c.fill();
    c.lineWidth = 3.5;
    c.strokeStyle = lv.theme.accent;
    c.stroke();
    c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 2);
    c.fillStyle = lv.theme.accent;
    c.fill();
    c.restore();

    c.restore();

    // Particelle ambientali leggere nella preview
    for (let i = 0; i < 16; i++) {
        const px = ((i * 73 + ts * 0.022 * (1 + (i % 3) * 0.4)) % (rect.width + 20)) - 10;
        const py = ((i * 41 + ts * 0.015 * (lv.theme.weather === 'embers' ? -1 : 1)) % rect.height + rect.height) % rect.height;
        c.fillStyle = lv.theme.accent;
        c.globalAlpha = 0.25 + (i % 4) * 0.1;
        c.beginPath();
        c.arc(px, py, 1.5 + (i % 2), 0, Math.PI * 2);
        c.fill();
    }
    c.globalAlpha = 1;
}
