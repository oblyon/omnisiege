/* MEGA-ALBERO DEL LABORATORIO (145 Nodi, 4 Anelli, 8 Settori)
 * - Pan & Zoom fluidi (Mouse drag, Touch drag, Wheel zoom, Pinch-to-zoom, Toolbar + / - / Nucleo / Adatta)
 * - Doppio Click / Doppio Tap diretto su qualsiasi nodo per Potenzia +1 con VFX esplosivi (onda d'urto, scintille, floating +valore)
 * - Ricerca in tempo reale con pulse sui nodi trovati & Pulsanti salto rapido agli 8 Settori
 * - Pannello dettagli con Potenzia +1, +5, MAX + Riepilogo Cumulativo Statistiche Attive + Reset 100%
 */
import {
    TREE_SIZE, TREE_CENTER, SKILL_SECTORS, BRANCH_COLORS,
    SKILL_NODES, SKILL_NODE_MAP, getSkillCost, computeLabBonuses
} from '../config/progression.js';
import { getSkillSvg, inlineCurrSvg, uiIcon } from '../assets/svg-icons.js';
import { profile, callbacks, invalidateLabCache } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast, bumpElement } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';

const MIN_ZOOM = 0.30;
const MAX_ZOOM = 1.65;
const HUD_H_STORAGE_KEY = 'omnisiege_skill_hud_h';
const HUD_MODE_STORAGE_KEY = 'omnisiege_skill_hud_mode';
const HUD_MODES = ['standard', 'extended', 'compact', 'minimized'];
const HUD_MODE_LABELS = { standard: 'Standard', extended: 'Esteso', compact: 'Compatto', minimized: 'Minimizza' };

let hudMode = (() => {
    try {
        const v = localStorage.getItem(HUD_MODE_STORAGE_KEY);
        return HUD_MODES.includes(v) ? v : 'standard';
    } catch (_) { return 'standard'; }
})();
let hudCustomHeight = (() => {
    try {
        const n = Number(localStorage.getItem(HUD_H_STORAGE_KEY));
        return Number.isFinite(n) && n >= 140 ? n : null;
    } catch (_) { return null; }
})();

let selectedSkillId = 'core_nexus';
let activeSectorFilter = 'all';
let searchQuery = '';

/* Stato Camera Pan & Zoom */
const cam = {
    x: 0,
    y: 0,
    zoom: 0.72,
    initialized: false,
    dragging: false,
    dragMoved: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    pinchDist: 0,
    pinchZoom: 1,
    animId: null
};

let bindingsReady = false;
let ringsBuilt = false;
let lastTapId = null;
let lastTapTime = 0;

function computeMultiUpgrade(node, curLv, tech, maxSteps = 999) {
    let levels = 0;
    let totalCost = 0;
    let lv = curLv;
    while (lv < node.maxLv && levels < maxSteps) {
        const c = getSkillCost(node, lv);
        if (totalCost + c > tech) break;
        totalCost += c;
        lv++;
        levels++;
    }
    return { levels, totalCost };
}

export function isSkillUnlocked(node) {
    if (Array.isArray(node.reqAny) && node.reqAny.length > 0) {
        return node.reqAny.some(id => (profile.skills[id] || 0) > 0);
    }
    if (Array.isArray(node.req) && node.req.length > 0) {
        return node.req.every(id => (profile.skills[id] || 0) > 0);
    }
    return true;
}

export function getSkillParents(node) {
    if (Array.isArray(node.reqAny) && node.reqAny.length > 0) return node.reqAny;
    if (Array.isArray(node.req) && node.req.length > 0) return node.req;
    return [];
}

let resetConfirmArmed = false;
let resetConfirmTimer = null;

export function computeSpentSkillTech() {
    let total = 0;
    for (const node of SKILL_NODES) {
        const lv = profile.skills[node.id] || 0;
        for (let i = 0; i < lv; i++) total += getSkillCost(node, i);
    }
    return total;
}

export function resetSkillTree() {
    const spent = computeSpentSkillTech();
    if (spent <= 0) return showToast('Nessun Ingranaggio investito nel Mega-Albero.');
    if (!resetConfirmArmed) {
        resetConfirmArmed = true;
        const btn = document.getElementById('btn-reset-skills');
        if (btn) {
            btn.innerHTML = `Conferma (+${spent} ${inlineCurrSvg('gear')})`;
            btn.style.borderColor = '#fbbf24';
            btn.style.color = '#fbbf24';
        }
        clearTimeout(resetConfirmTimer);
        resetConfirmTimer = setTimeout(() => {
            resetConfirmArmed = false;
            renderSkillTreeTab();
        }, 3500);
        return;
    }
    resetConfirmArmed = false;
    clearTimeout(resetConfirmTimer);
    for (const node of SKILL_NODES) profile.skills[node.id] = 0;
    profile.tech += spent;
    invalidateLabCache();
    playSfx('coin');
    saveProfile();
    callbacks.renderHub();
    bumpElement('curr-tech');
    showToast(`Mega-Albero resettato! Rimborsati +${spent} ⚙️ Ingranaggi.`);
}

/* ============================================================================
 * CAMERA PAN & ZOOM (GPU translate3d + scale)
 * ========================================================================== */
function applyCamera() {
    const stage = document.getElementById('skill-stage');
    if (stage) {
        stage.style.transform = `translate3d(${cam.x}px, ${cam.y}px, 0) scale(${cam.zoom})`;
    }
    const ro = document.getElementById('skill-zoom-readout');
    if (ro) ro.textContent = `${Math.round(cam.zoom * 100)}%`;
}

function animateCameraTo(targetX, targetY, targetZoom, duration = 280) {
    if (cam.animId) cancelAnimationFrame(cam.animId);
    const startX = cam.x, startY = cam.y, startZ = cam.zoom;
    const t0 = performance.now();
    const step = (now) => {
        const p = Math.min(1, (now - t0) / duration);
        const ease = 1 - Math.pow(1 - p, 3);
        cam.x = startX + (targetX - startX) * ease;
        cam.y = startY + (targetY - startY) * ease;
        cam.zoom = startZ + (targetZoom - startZ) * ease;
        applyCamera();
        if (p < 1) cam.animId = requestAnimationFrame(step);
        else cam.animId = null;
    };
    cam.animId = requestAnimationFrame(step);
}

function getSafeViewportRect() {
    const vp = document.getElementById('skill-viewport');
    const rect = vp ? vp.getBoundingClientRect() : { width: 800, height: 600 };
    const w = rect.width || 800;
    const h = rect.height || 600;
    const topHud = document.getElementById('skill-top-hud');
    const topPad = topHud ? Math.min(180, topHud.getBoundingClientRect().height + 16) : 96;
    const isDesktop = window.innerWidth > 820;
    const rightPad = isDesktop ? 368 : 12;
    const bottomPad = isDesktop ? 64 : Math.min(260, Math.round(h * 0.44));
    const safeW = Math.max(220, w - rightPad - 12);
    const safeH = Math.max(200, h - topPad - bottomPad);
    return {
        cx: 12 + safeW / 2,
        cy: topPad + safeH / 2,
        safeW,
        safeH
    };
}

function centerOnPoint(wx, wy, targetZoom = null, animate = true) {
    const safe = getSafeViewportRect();
    const z = targetZoom !== null ? Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom)) : cam.zoom;
    const tx = safe.cx - wx * z;
    const ty = safe.cy - wy * z;
    if (animate) animateCameraTo(tx, ty, z, 300);
    else {
        cam.x = tx;
        cam.y = ty;
        cam.zoom = z;
        applyCamera();
    }
}

function fitTreeToViewport(animate = true) {
    const safe = getSafeViewportRect();
    const z = Math.max(0.24, Math.min(0.60, Math.min(safe.safeW, safe.safeH) / 2700));
    centerOnPoint(TREE_CENTER, TREE_CENTER, z, animate);
}

function zoomAtClientPoint(clientX, clientY, factor) {
    const vp = document.getElementById('skill-viewport');
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cam.zoom * factor));
    const ratio = nextZoom / cam.zoom;
    cam.x = mx - (mx - cam.x) * ratio;
    cam.y = my - (my - cam.y) * ratio;
    cam.zoom = nextZoom;
    applyCamera();
}

function ensureViewportBindings() {
    if (bindingsReady) return;
    const vp = document.getElementById('skill-viewport');
    if (!vp) return;
    bindingsReady = true;

    // Mouse Pan (ignora HUD destro, toolbar zoom e barra ricerca/settori)
    vp.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        if (e.target.closest('.skill-zoom-controls, .skill-top-hud, #skill-detail-card')) return;
        if (cam.animId) { cancelAnimationFrame(cam.animId); cam.animId = null; }
        cam.dragging = true;
        cam.dragMoved = false;
        cam.startX = e.clientX;
        cam.startY = e.clientY;
        cam.origX = cam.x;
        cam.origY = cam.y;
        vp.classList.add('dragging');
    });

    window.addEventListener('mousemove', (e) => {
        if (!cam.dragging) return;
        const dx = e.clientX - cam.startX;
        const dy = e.clientY - cam.startY;
        if (Math.hypot(dx, dy) > 5) cam.dragMoved = true;
        cam.x = cam.origX + dx;
        cam.y = cam.origY + dy;
        applyCamera();
    });

    window.addEventListener('mouseup', () => {
        if (!cam.dragging) return;
        cam.dragging = false;
        vp.classList.remove('dragging');
        setTimeout(() => { cam.dragMoved = false; }, 30);
    });

    // Mouse Wheel Zoom (ignora scroll dentro il pannello HUD destro)
    vp.addEventListener('wheel', (e) => {
        if (e.target.closest('#skill-detail-card, .skill-top-hud')) return;
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
        zoomAtClientPoint(e.clientX, e.clientY, factor);
    }, { passive: false });

    // Touch Pan + Pinch Zoom
    vp.addEventListener('touchstart', (e) => {
        if (e.target.closest('.skill-zoom-controls, .skill-top-hud, #skill-detail-card')) return;
        if (cam.animId) { cancelAnimationFrame(cam.animId); cam.animId = null; }
        if (e.touches.length === 1) {
            cam.dragging = true;
            cam.dragMoved = false;
            cam.startX = e.touches[0].clientX;
            cam.startY = e.touches[0].clientY;
            cam.origX = cam.x;
            cam.origY = cam.y;
        } else if (e.touches.length === 2) {
            cam.dragging = false;
            cam.pinchDist = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
            cam.pinchZoom = cam.zoom;
        }
    }, { passive: true });

    vp.addEventListener('touchmove', (e) => {
        if (e.touches.length === 1 && cam.dragging) {
            const dx = e.touches[0].clientX - cam.startX;
            const dy = e.touches[0].clientY - cam.startY;
            if (Math.hypot(dx, dy) > 6) cam.dragMoved = true;
            cam.x = cam.origX + dx;
            cam.y = cam.origY + dy;
            applyCamera();
        } else if (e.touches.length === 2 && cam.pinchDist > 0) {
            e.preventDefault();
            const d = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
            const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
            const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
            const factor = (cam.pinchZoom * (d / cam.pinchDist)) / cam.zoom;
            zoomAtClientPoint(midX, midY, factor);
        }
    }, { passive: false });

    vp.addEventListener('touchend', () => {
        cam.dragging = false;
        cam.pinchDist = 0;
        setTimeout(() => { cam.dragMoved = false; }, 40);
    });

    // Toolbar buttons
    document.getElementById('btn-skill-zoom-in')?.addEventListener('click', () => {
        const rect = vp.getBoundingClientRect();
        zoomAtClientPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, 1.22);
    });
    document.getElementById('btn-skill-zoom-out')?.addEventListener('click', () => {
        const rect = vp.getBoundingClientRect();
        zoomAtClientPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, 1 / 1.22);
    });
    document.getElementById('btn-skill-center')?.addEventListener('click', () => {
        const z = window.innerWidth <= 760 ? 0.56 : 0.74;
        centerOnPoint(TREE_CENTER, TREE_CENTER, z, true);
    });
    document.getElementById('btn-skill-fit')?.addEventListener('click', () => {
        fitTreeToViewport(true);
    });

    // Search bar
    const searchInput = document.getElementById('skill-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            searchQuery = searchInput.value.trim().toLowerCase();
            renderSkillTreeTab();
        });
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && searchQuery) {
                const match = SKILL_NODES.find(n => matchesSearch(n, searchQuery));
                if (match) {
                    selectedSkillId = match.id;
                    centerOnPoint(match.x, match.y, Math.max(cam.zoom, 0.82), true);
                    renderSkillTreeTab();
                }
            }
        });
    }
}

function matchesSearch(node, q) {
    if (!q) return false;
    return node.name.toLowerCase().includes(q)
        || node.desc.toLowerCase().includes(q)
        || node.branch.toLowerCase().includes(q)
        || (node.tags && node.tags.includes(q));
}

/* ============================================================================
 * ANELLI DECORATIVI & ETICHETTE SETTORI (Costruiti una sola volta)
 * ========================================================================== */
function buildStaticRingsSvg() {
    if (ringsBuilt) return;
    const svg = document.getElementById('skill-rings-svg');
    if (!svg) return;
    ringsBuilt = true;

    const ringDefs = [
        { r: 210,  label: 'ANELLO 1 • FONDAMENTA' },
        { r: 490,  label: 'ANELLO 2 • SPECIALIZZAZIONE' },
        { r: 810,  label: 'ANELLO 3 • MAESTRIA' },
        { r: 1130, label: 'ANELLO 4 • ASCENSIONE' }
    ];

    let html = `<defs>
        <radialGradient id="coreHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.22"/>
            <stop offset="45%" stop-color="#6366f1" stop-opacity="0.06"/>
            <stop offset="100%" stop-color="#020617" stop-opacity="0"/>
        </radialGradient>
    </defs>
    <circle cx="${TREE_CENTER}" cy="${TREE_CENTER}" r="1220" fill="url(#coreHalo)"/>`;

    for (const rd of ringDefs) {
        html += `<circle cx="${TREE_CENTER}" cy="${TREE_CENTER}" r="${rd.r}" fill="none" stroke="rgba(148,163,184,0.12)" stroke-width="2" stroke-dasharray="10 10"/>`;
    }

    // Raggi separatori dei 8 settori (offset +22.5°) + etichette esterne di settore
    SKILL_SECTORS.forEach((sec) => {
        const divRad = ((sec.angle + 22.5) * Math.PI) / 180;
        const x2 = Math.round(TREE_CENTER + Math.cos(divRad) * 1240);
        const y2 = Math.round(TREE_CENTER + Math.sin(divRad) * 1240);
        html += `<line x1="${TREE_CENTER}" y1="${TREE_CENTER}" x2="${x2}" y2="${y2}" stroke="rgba(148,163,184,0.09)" stroke-width="1.5" stroke-dasharray="6 8"/>`;

        const lblRad = (sec.angle * Math.PI) / 180;
        const lx = Math.round(TREE_CENTER + Math.cos(lblRad) * 1235);
        const ly = Math.round(TREE_CENTER + Math.sin(lblRad) * 1235);
        html += `<text x="${lx}" y="${ly}" fill="${sec.color}" fill-opacity="0.72" font-size="24" font-weight="900" font-family="Exo 2, sans-serif" text-anchor="middle" dominant-baseline="middle" letter-spacing="2">${sec.name.toUpperCase()}</text>`;
    });

    svg.innerHTML = html;
}

/* ============================================================================
 * VFX ESPLOSIVI SU DOPPIO CLICK / POTENZIAMENTO DIRETTO
 * ========================================================================== */
function spawnNodeVfx(node, color, labelText, isError = false) {
    const layer = document.getElementById('skill-vfx-layer');
    if (!layer) return;

    if (isError) {
        const err = document.createElement('div');
        err.className = 'skill-vfx-float error';
        err.style.left = `${node.x}px`;
        err.style.top = `${node.y - 38}px`;
        err.textContent = labelText;
        layer.appendChild(err);
        setTimeout(() => err.remove(), 1100);
        return;
    }

    // 1. Onda d'urto radiale
    const ring = document.createElement('div');
    ring.className = 'skill-vfx-ring';
    ring.style.left = `${node.x}px`;
    ring.style.top = `${node.y}px`;
    ring.style.setProperty('--vfx-col', color);
    layer.appendChild(ring);
    setTimeout(() => ring.remove(), 650);

    // 2. 14 Scintille nel colore del settore
    for (let i = 0; i < 14; i++) {
        const sp = document.createElement('span');
        sp.className = 'skill-vfx-spark';
        const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.28;
        const dist = 48 + Math.random() * 44;
        sp.style.left = `${node.x}px`;
        sp.style.top = `${node.y}px`;
        sp.style.setProperty('--sx', `${Math.round(Math.cos(ang) * dist)}px`);
        sp.style.setProperty('--sy', `${Math.round(Math.sin(ang) * dist)}px`);
        sp.style.setProperty('--vfx-col', color);
        layer.appendChild(sp);
        setTimeout(() => sp.remove(), 620);
    }

    // 3. Testo flottante +valore sopra il nodo
    const fl = document.createElement('div');
    fl.className = 'skill-vfx-float';
    fl.style.left = `${node.x}px`;
    fl.style.top = `${node.y - 36}px`;
    fl.style.color = color;
    fl.textContent = labelText;
    layer.appendChild(fl);
    setTimeout(() => fl.remove(), 1050);
}

function shakeNodeButton(nodeId) {
    const btn = document.querySelector(`#skill-nodes-layer .skill-node-btn[data-id="${nodeId}"]`);
    if (!btn) return;
    btn.classList.remove('skill-shake');
    void btn.offsetWidth;
    btn.classList.add('skill-shake');
    setTimeout(() => btn.classList.remove('skill-shake'), 420);
}

function tryUpgradeNode(node, steps = 1, fromDoubleClick = false) {
    const lv = profile.skills[node.id] || 0;
    const reqOk = isSkillUnlocked(node);
    const bColor = BRANCH_COLORS[node.branch] || '#38bdf8';

    if (lv >= node.maxLv) {
        if (fromDoubleClick) spawnNodeVfx(node, '#fbbf24', '★ Livello MAX!', false);
        return false;
    }
    if (!reqOk) {
        playSfx('error');
        shakeNodeButton(node.id);
        spawnNodeVfx(node, '#f87171', '🔒 Sblocca prima il nodo collegato', true);
        return false;
    }

    const plan = computeMultiUpgrade(node, lv, profile.tech, steps);
    if (plan.levels <= 0) {
        const nextCost = getSkillCost(node, lv);
        playSfx('error');
        shakeNodeButton(node.id);
        spawnNodeVfx(node, '#f87171', `Servono ${nextCost} ⚙️ Ingranaggi`, true);
        return false;
    }

    profile.tech -= plan.totalCost;
    profile.skills[node.id] = lv + plan.levels;
    invalidateLabCache();
    playSfx('upgrade');
    saveProfile();
    selectedSkillId = node.id;

    // Aggiorna UI senza perdere Pan/Zoom
    callbacks.renderHub();
    bumpElement('curr-tech');
    const popLabel = plan.levels > 1
        ? `+${plan.levels} Lv • ${node.bonusText(lv + plan.levels)}`
        : `Lv.${lv + 1} • ${node.bonusText(lv + 1)}`;
    spawnNodeVfx(node, bColor, popLabel, false);
    if (!fromDoubleClick) showToast(`${node.name} → Lv.${lv + plan.levels}!`);
    return true;
}

/* ============================================================================
 * RIEPILOGO CUMULATIVO STATISTICHE ATTIVE DEL MEGA-ALBERO
 * ========================================================================== */
function buildCumulativeSummaryHtml() {
    const b = computeLabBonuses(profile.skills);
    const rows = [
        b.dmgPct > 0 && ['Danno Globale', `+${Math.round(b.dmgPct)}%`, '#f87171'],
        b.dmgFlat > 0 && ['Danno Base Piatto', `+${Math.round(b.dmgFlat)}`, '#f87171'],
        b.baseDmgPct > 0 && ['Danno Base Centrale', `+${Math.round(b.baseDmgPct)}%`, '#f87171'],
        b.bossDmgPct > 0 && ['Danno vs Boss', `+${Math.round(b.bossDmgPct)}%`, '#fb7185'],
        b.eliteDmgPct > 0 && ['Danno vs Elite/Tank', `+${Math.round(b.eliteDmgPct)}%`, '#fb7185'],
        b.armorPen > 0 && ['Perforazione Armatura', `+${Math.round(b.armorPen)}%`, '#fca5a5'],
        b.execThreshold > 0 && ['Soglia Esecuzione', `<${Math.round(b.execThreshold)}% HP`, '#ef4444'],
        b.critChance > 0 && ['Probabilità Critico', `+${Math.round(b.critChance * 10) / 10}%`, '#fb923c'],
        b.critDmg > 0 && ['Danno Critico', `+${Math.round(b.critDmg)}%`, '#fb923c'],
        b.superCrit > 0 && ['Super-Critico (>100%)', `+${Math.round(b.superCrit)}%`, '#f97316'],
        b.critBlastPct > 0 && ['Esplosione Critica', `${Math.round(b.critBlastPct)}% AoE`, '#fb923c'],
        b.ratePct > 0 && ['Velocità d\'Attacco', `+${Math.round(b.ratePct * 10) / 10}%`, '#38bdf8'],
        b.rangePct > 0 && ['Gittata Globale', `+${Math.round(b.rangePct * 10) / 10}%`, '#38bdf8'],
        b.multishotChance > 0 && ['Prob. Multishot', `+${Math.round(b.multishotChance)}%`, '#38bdf8'],
        b.pierceBonus > 0 && ['Perforazione Extra', `+${b.pierceBonus} bersagli`, '#38bdf8'],
        b.elemDmgPct > 0 && ['Danno Elementale', `+${Math.round(b.elemDmgPct)}%`, '#a855f7'],
        b.dotPct > 0 && ['Danno Fuoco/Veleno', `+${Math.round(b.dotPct)}%`, '#c084fc'],
        b.slowPct > 0 && ['Potenza Gelo', `+${Math.round(b.slowPct)}%`, '#67e8f9'],
        b.aoePct > 0 && ['Raggio AoE & Aure', `+${Math.round(b.aoePct)}%`, '#a855f7'],
        b.chainExtra > 0 && ['Catene Fulmine Extra', `+${b.chainExtra}`, '#22d3ee'],
        b.slowVulnPct > 0 && ['Danno su Rallentati', `+${Math.round(b.slowVulnPct)}%`, '#67e8f9'],
        b.baseHpFlat > 0 && ['HP Max Base', `+${Math.round(b.baseHpFlat)}`, '#34d399'],
        b.baseHpPct > 0 && ['HP Max Base %', `+${Math.round(b.baseHpPct)}%`, '#34d399'],
        b.baseShieldFlat > 0 && ['Scudo Max Base', `+${Math.round(b.baseShieldFlat)}`, '#38bdf8'],
        b.baseRegen > 0 && ['Rigenerazione Base', `+${Math.round(b.baseRegen * 10) / 10} HP/s`, '#34d399'],
        b.shieldRegen > 0 && ['Rigenerazione Scudo', `+${Math.round(b.shieldRegen)} /s`, '#38bdf8'],
        b.baseArmorPct > 0 && ['Riduzione Danni Base', `-${Math.min(70, Math.round(b.baseArmorPct))}%`, '#34d399'],
        b.thornsPct > 0 && ['Riflessione Spine', `${Math.round(b.thornsPct)}%`, '#34d399'],
        b.waveHealPct > 0 && ['Riparazione Post-Wave', `+${Math.round(b.waveHealPct)}% HP`, '#34d399'],
        b.secondLife > 0 && ['Protocollo Fenice', `${b.secondLife}× Seconda Vita`, '#fde047'],
        b.startCoins > 0 && ['Monete Iniziali', `+${Math.round(b.startCoins)} ${uiIcon('coin', 'hud-coin-ico')}`, '#fbbf24'],
        b.killCoinsPct > 0 && ['Monete per Kill', `+${Math.round(b.killCoinsPct)}%`, '#fbbf24'],
        b.waveCoinsPct > 0 && ['Monete Fine Round', `+${Math.round(b.waveCoinsPct)}%`, '#fbbf24'],
        b.coinsPerSec > 0 && ['Monete Passive', `+${b.coinsPerSec} ${uiIcon('coin', 'hud-coin-ico')}/s`, '#fbbf24'],
        b.interestPct > 0 && ['Interessi Fine Wave', `+${Math.round(b.interestPct * 10) / 10}%`, '#fbbf24'],
        b.buildDiscPct > 0 && ['Sconto Costruzione', `-${Math.min(45, Math.round(b.buildDiscPct))}%`, '#fbbf24'],
        b.upgDiscPct > 0 && ['Sconto Upgrade Tier', `-${Math.min(45, Math.round(b.upgDiscPct))}%`, '#fbbf24'],
        b.modDiscPct > 0 && ['Sconto Moduli', `-${Math.min(50, Math.round(b.modDiscPct))}%`, '#fbbf24'],
        b.modPowerPct > 0 && ['Potenza Moduli', `+${Math.round(b.modPowerPct)}%`, '#22d3ee'],
        b.starBonusPct > 0 && ['Bonus Tier Stelle', `+${Math.round(b.starBonusPct)}%`, '#22d3ee'],
        b.adjSynergyPct > 0 && ['Sinergia Torri Vicine', `+${Math.round(b.adjSynergyPct * 10) / 10}%/torre`, '#22d3ee'],
        b.chestLuckPct > 0 && ['Fortuna Casse', `+${Math.round(b.chestLuckPct)}%`, '#e879f9'],
        b.extraCopies > 0 && ['Copie Bonus Casse', `+${b.extraCopies}`, '#e879f9'],
        b.gearLootPct > 0 && ['Ingranaggi Post-Partita', `+${Math.round(b.gearLootPct)}%`, '#e879f9'],
        b.passXpPct > 0 && ['XP Pass Battaglia', `+${Math.round(b.passXpPct)}%`, '#e879f9'],
        b.doubleRewardPct > 0 && ['Doppia Ricompensa', `${Math.min(85, Math.round(b.doubleRewardPct))}%`, '#e879f9'],
        b.chargeBonus > 0 && ['Bonus Carica Energia', `+${b.chargeBonus} ${uiIcon('energy')}`, '#fde047']
    ].filter(Boolean);

    const masteryCount = Object.keys(b.towerMastery).length;
    if (masteryCount > 0) {
        rows.push(['Maestrie Torri Attive', `${masteryCount}/24 torri`, '#22d3ee']);
    }

    if (rows.length === 0) {
        return '<div class="lab-cum-empty">Nessun bonus attivo — fai <strong>Doppio Click</strong> sul Nucleo OmniSiege al centro per iniziare!</div>';
    }
    return `<div class="lab-cum-grid">${rows.map(([k, v, c]) => `
        <div class="lab-cum-row">
            <span class="lab-cum-key">${k}</span>
            <strong class="lab-cum-val" style="color:${c};">${v}</strong>
        </div>
    `).join('')}</div>`;
}

/* ============================================================================
 * RENDER PRINCIPALE DEL MEGA-ALBERO (145 NODI)
 * ========================================================================== */
export function renderSkillTreeTab() {
    ensureViewportBindings();
    buildStaticRingsSvg();

    const nodesLayer = document.getElementById('skill-nodes-layer');
    const svg = document.getElementById('skill-svg');
    if (!nodesLayer || !svg) return;

    // Inizializza camera sul Nucleo alla prima apertura del tab
    const tabEl = document.getElementById('tab-skills');
    if (!cam.initialized && tabEl && tabEl.classList.contains('active')) {
        cam.initialized = true;
        const initZoom = window.innerWidth <= 760 ? 0.54 : 0.72;
        centerOnPoint(TREE_CENTER, TREE_CENTER, initZoom, false);
    }

    // Progresso totale
    const totalLv = SKILL_NODES.reduce((acc, n) => acc + (profile.skills[n.id] || 0), 0);
    const maxTotalLv = SKILL_NODES.reduce((acc, n) => acc + n.maxLv, 0);
    const progEl = document.getElementById('skill-total-progress');
    if (progEl) progEl.textContent = `${totalLv}/${maxTotalLv} • ${SKILL_NODES.length} Nodi`;

    // Barra salto rapido agli 8 Settori
    const secBar = document.getElementById('skill-sector-bar');
    if (secBar) {
        const chips = [
            `<button type="button" class="skill-branch-chip ${activeSectorFilter === 'all' ? 'active' : ''}" data-sector="all" style="--br-col:#e2e8f0;">
                <span class="sbr-dot" style="background:#e2e8f0;"></span>
                <span>Tutti (145)</span>
            </button>`,
            ...SKILL_SECTORS.map(sec => {
                const inSec = SKILL_NODES.filter(n => n.sector === sec.id);
                const cur = inSec.reduce((s, n) => s + (profile.skills[n.id] || 0), 0);
                const mx = inSec.reduce((s, n) => s + n.maxLv, 0);
                const active = activeSectorFilter === sec.id;
                return `<button type="button" class="skill-branch-chip ${active ? 'active' : ''}" data-sector="${sec.id}" style="--br-col:${sec.color};">
                    <span class="sbr-dot" style="background:${sec.color};"></span>
                    <span>${sec.name}</span>
                    <span class="sbr-cnt">${cur}/${mx}</span>
                </button>`;
            })
        ];
        secBar.innerHTML = chips.join('');
        secBar.querySelectorAll('.skill-branch-chip').forEach(btn => {
            btn.addEventListener('click', () => {
                const secId = btn.dataset.sector || 'all';
                activeSectorFilter = (activeSectorFilter === secId && secId !== 'all') ? 'all' : secId;
                if (activeSectorFilter === 'all') {
                    centerOnPoint(TREE_CENTER, TREE_CENTER, window.innerWidth <= 760 ? 0.52 : 0.68, true);
                } else {
                    const sec = SKILL_SECTORS.find(s => s.id === activeSectorFilter);
                    if (sec) {
                        const rad = (sec.angle * Math.PI) / 180;
                        const tx = TREE_CENTER + Math.cos(rad) * 620;
                        const ty = TREE_CENTER + Math.sin(rad) * 620;
                        centerOnPoint(tx, ty, window.innerWidth <= 760 ? 0.58 : 0.72, true);
                    }
                }
                renderSkillTreeTab();
            });
        });
    }

    // Pulsante Reset (senza spazio extra prima di ')')
    const resetBtn = document.getElementById('btn-reset-skills');
    if (resetBtn && !resetConfirmArmed) {
        const spent = computeSpentSkillTech();
        resetBtn.disabled = spent <= 0;
        resetBtn.innerHTML = spent > 0
            ? `${uiIcon('retry')} Reset (+${spent}${inlineCurrSvg('gear')})`
            : `${uiIcon('retry')} Reset (0${inlineCurrSvg('gear')})`;
        resetBtn.style.borderColor = '';
        resetBtn.style.color = '';
    }

    // Conteggio risultati ricerca
    const searchCnt = document.getElementById('skill-search-count');
    let matchSet = null;
    if (searchQuery) {
        matchSet = new Set(SKILL_NODES.filter(n => matchesSearch(n, searchQuery)).map(n => n.id));
        if (searchCnt) searchCnt.textContent = `${matchSet.size} trovati`;
    } else if (searchCnt) {
        searchCnt.textContent = '';
    }

    // 1. Disegna connessioni SVG curve/radiali luminose
    const svgParts = [];
    for (const node of SKILL_NODES) {
        const parents = getSkillParents(node);
        const branchColor = BRANCH_COLORS[node.branch] || '#38bdf8';
        const dimSec = activeSectorFilter !== 'all' && node.sector !== activeSectorFilter && node.sector !== 'core' && node.sector !== 'bridge';
        for (const pid of parents) {
            const parent = SKILL_NODE_MAP[pid];
            if (!parent) continue;
            const parentLv = profile.skills[parent.id] || 0;
            const myLv = profile.skills[node.id] || 0;
            // Curva quadratica leggera verso il centro per estetica organica PoE
            const mx = (parent.x + node.x) / 2;
            const my = (parent.y + node.y) / 2;
            const d = node.kind === 'bridge'
                ? `M ${parent.x} ${parent.y} Q ${TREE_CENTER + (mx - TREE_CENTER) * 1.12} ${TREE_CENTER + (my - TREE_CENTER) * 1.12} ${node.x} ${node.y}`
                : `M ${parent.x} ${parent.y} L ${node.x} ${node.y}`;
            if (myLv > 0 && parentLv > 0) {
                const op = dimSec ? 0.16 : 0.95;
                svgParts.push(`<path d="${d}" fill="none" stroke="${branchColor}" stroke-width="5" stroke-linecap="round" stroke-opacity="${op}" class="skill-edge-lit"/>`);
            } else if (parentLv > 0) {
                const op = dimSec ? 0.10 : 0.58;
                svgParts.push(`<path d="${d}" fill="none" stroke="${branchColor}" stroke-width="3" stroke-linecap="round" stroke-opacity="${op}"/>`);
            } else {
                const op = dimSec ? 0.08 : 0.42;
                svgParts.push(`<path d="${d}" fill="none" stroke="#334155" stroke-width="2" stroke-dasharray="6 6" stroke-opacity="${op}"/>`);
            }
        }
    }
    svg.innerHTML = svgParts.join('');

    // 2. Disegna i 145 nodi interattivi
    const frag = document.createDocumentFragment();
    for (const node of SKILL_NODES) {
        const lv = profile.skills[node.id] || 0;
        const reqOk = isSkillUnlocked(node);
        const nextCost = getSkillCost(node, lv);
        const canAfford = reqOk && lv < node.maxLv && profile.tech >= nextCost;
        const bColor = BRANCH_COLORS[node.branch] || '#38bdf8';

        const isSearchMatch = matchSet ? matchSet.has(node.id) : false;
        const dimBySearch = matchSet ? !isSearchMatch : false;
        const dimBySector = activeSectorFilter !== 'all' && node.sector !== activeSectorFilter && node.sector !== 'core' && node.sector !== 'bridge';
        const isDimmed = dimBySearch || dimBySector;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.id = node.id;
        btn.className = 'skill-node-btn'
            + (node.kind ? ' ' + node.kind : '')
            + (lv >= node.maxLv ? ' maxed' : (lv > 0 ? ' unlocked' : ''))
            + (canAfford ? ' can-buy' : '')
            + (selectedSkillId === node.id ? ' selected' : '')
            + (isSearchMatch ? ' search-hit' : '')
            + (isDimmed ? ' dimmed' : '')
            + (!reqOk && lv === 0 && !isDimmed ? ' locked' : '');
        btn.style.left = `${node.x}px`;
        btn.style.top = `${node.y}px`;
        btn.style.setProperty('--node-color', bColor);
        btn.title = `${node.name} (${lv}/${node.maxLv}) — Doppio click per potenziare`;

        btn.innerHTML = `
            ${canAfford ? '<span class="skill-can-buy-dot">+</span>' : ''}
            <span class="skill-node-icon">${getSkillSvg(node.icon)}</span>
            <span class="skill-node-lv" style="color:${lv >= node.maxLv ? '#fbbf24' : (lv > 0 ? bColor : '#94a3b8')};">${lv}/${node.maxLv}</span>
            <span class="skill-node-label">${node.name}</span>
        `;

        // Click singolo = seleziona | Doppio click / Doppio tap = Potenzia +1 istantaneo
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (cam.dragMoved) return;
            const now = Date.now();
            if (lastTapId === node.id && (now - lastTapTime) < 340) {
                lastTapId = null;
                lastTapTime = 0;
                tryUpgradeNode(node, 1, true);
                return;
            }
            lastTapId = node.id;
            lastTapTime = now;
            selectedSkillId = node.id;
            // Posiziona dinamicamente i controlli zoom sotto l'header su mobile per zero sovrapposizioni
    const topHudEl = document.getElementById('skill-top-hud');
    const zoomCtrlEl = document.querySelector('.skill-zoom-controls');
    if (zoomCtrlEl) {
        if (window.innerWidth <= 820 && topHudEl) {
            const th = topHudEl.offsetHeight;
            if (th > 0) zoomCtrlEl.style.top = `${th + 14}px`;
        } else {
            zoomCtrlEl.style.top = '';
        }
    }

    renderSkillDetailPanel();
            nodesLayer.querySelectorAll('.skill-node-btn.selected').forEach(el => el.classList.remove('selected'));
            btn.classList.add('selected');
        });

        btn.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            e.preventDefault();
            lastTapId = null;
            lastTapTime = 0;
            tryUpgradeNode(node, 1, true);
        });

        frag.appendChild(btn);
    }
    nodesLayer.innerHTML = '';
    nodesLayer.appendChild(frag);

    // Posiziona dinamicamente i controlli zoom sotto l'header su mobile per zero sovrapposizioni
    const topHudEl = document.getElementById('skill-top-hud');
    const zoomCtrlEl = document.querySelector('.skill-zoom-controls');
    if (zoomCtrlEl) {
        if (window.innerWidth <= 820 && topHudEl) {
            const th = topHudEl.offsetHeight;
            if (th > 0) zoomCtrlEl.style.top = `${th + 14}px`;
        } else {
            zoomCtrlEl.style.top = '';
        }
    }

    renderSkillDetailPanel();
}

/* ============================================================================
 * PANNELLO HUD FISSO A DESTRA DENTRO L'ALBERO (+1/+5/MAX, RESIZE & MODES)
 * ========================================================================== */
function applyHudSizeStyles(det) {
    if (!det) return;
    det.classList.remove('mode-compact', 'mode-standard', 'mode-extended', 'mode-minimized');
    det.classList.add(`mode-${hudMode}`);
    if (hudMode === 'minimized') {
        det.style.height = '';
    } else if (hudCustomHeight) {
        det.style.height = `${hudCustomHeight}px`;
    } else {
        det.style.height = '';
    }
}

function bindHudStopAndResize(det) {
    if (!det || det.dataset.hudBound === '1') return;
    det.dataset.hudBound = '1';
    // Blocca propagazione verso l'albero sottostante
    ['mousedown', 'touchstart', 'wheel', 'pointerdown', 'dblclick'].forEach(ev => {
        det.addEventListener(ev, (e) => e.stopPropagation(), { passive: ev !== 'wheel' });
    });
}

function attachResizeHandle(det) {
    const handle = det.querySelector('.skill-hud-resize-handle');
    if (!handle) return;
    const startResize = (startY) => {
        const vp = document.getElementById('skill-viewport');
        const maxH = Math.max(220, (vp?.clientHeight || window.innerHeight) - 24);
        const startH = det.getBoundingClientRect().height;
        hudMode = 'standard';
        det.classList.remove('mode-minimized', 'mode-compact', 'mode-extended');
        det.classList.add('mode-standard', 'resizing');

        const onMove = (clientY) => {
            const nextH = Math.max(170, Math.min(maxH, Math.round(startH + (clientY - startY))));
            hudCustomHeight = nextH;
            det.style.height = `${nextH}px`;
        };
        const onMouseMove = (e) => onMove(e.clientY);
        const onTouchMove = (e) => {
            if (e.touches[0]) {
                e.preventDefault();
                onMove(e.touches[0].clientY);
            }
        };
        const onEnd = () => {
            det.classList.remove('resizing');
            try {
                if (hudCustomHeight) localStorage.setItem(HUD_H_STORAGE_KEY, String(hudCustomHeight));
                localStorage.setItem(HUD_MODE_STORAGE_KEY, hudMode);
            } catch (_) {}
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onEnd);
            window.removeEventListener('touchmove', onTouchMove);
            window.removeEventListener('touchend', onEnd);
        };
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onEnd);
        window.addEventListener('touchmove', onTouchMove, { passive: false });
        window.addEventListener('touchend', onEnd);
    };

    handle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        startResize(e.clientY);
    });
    handle.addEventListener('touchstart', (e) => {
        if (!e.touches[0]) return;
        e.stopPropagation();
        startResize(e.touches[0].clientY);
    }, { passive: true });
}

function renderSkillDetailPanel() {
    const det = document.getElementById('skill-detail-card');
    if (!det) return;
    bindHudStopAndResize(det);
    applyHudSizeStyles(det);

    const node = SKILL_NODE_MAP[selectedSkillId] || SKILL_NODES[0];
    const lv = profile.skills[node.id] || 0;
    const reqOk = isSkillUnlocked(node);
    const parents = getSkillParents(node).map(id => SKILL_NODE_MAP[id]).filter(Boolean);
    const cost1 = getSkillCost(node, lv);
    const canBuy1 = reqOk && lv < node.maxLv && profile.tech >= cost1;
    const plan5 = reqOk ? computeMultiUpgrade(node, lv, profile.tech, 5) : { levels: 0, totalCost: 0 };
    const planMax = reqOk ? computeMultiUpgrade(node, lv, profile.tech, 999) : { levels: 0, totalCost: 0 };
    const bColor = BRANCH_COLORS[node.branch] || '#38bdf8';

    const totalLv = SKILL_NODES.reduce((acc, n) => acc + (profile.skills[n.id] || 0), 0);
    const maxTotalLv = SKILL_NODES.reduce((acc, n) => acc + n.maxLv, 0);

    const reqHtml = (!reqOk && parents.length > 0)
        ? `<div style="margin-top:6px; font-size:12px; color:#f87171;">
            ${uiIcon('lock')} Richiede ${node.reqAny ? 'almeno uno tra' : ''}:
            <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:5px;">
                ${parents.map(p => `<button type="button" class="btn-secondary btn-jump-req" data-req="${p.id}" style="min-height:30px; padding:4px 10px; font-size:11.5px;">→ ${p.name}</button>`).join('')}
            </div>
           </div>`
        : '';

    const pipsCount = Math.min(node.maxLv, 15);
    const pipsHtml = `<div class="skill-pips-row">${Array.from({ length: pipsCount }, (_, idx) => `<span class="skill-pip ${idx < lv ? 'filled' : ''}" style="--pip-col:${lv >= node.maxLv ? '#fbbf24' : bColor};"></span>`).join('')}</div>`;
    const fmtBonusHtml = (txt) => String(txt || '')
        .replaceAll('🪙', uiIcon('coin', 'hud-coin-ico'))
        .replaceAll('⚡', uiIcon('energy'));
    const nextMode = HUD_MODES[(HUD_MODES.indexOf(hudMode) + 1) % HUD_MODES.length];

    det.innerHTML = `
        <div class="skill-hud-header">
            <div style="display:flex; align-items:center; gap:9px; min-width:0;">
                <div style="width:40px; height:40px; border-radius:12px; background:#0b1120; border:2px solid ${bColor}; display:flex; align-items:center; justify-content:center; padding:6px; flex-shrink:0; box-shadow:0 0 14px color-mix(in srgb, ${bColor} 38%, transparent);">
                    ${getSkillSvg(node.icon)}
                </div>
                <div style="min-width:0;">
                    <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                        <span class="badge" style="background:rgba(15,23,42,0.9); color:${bColor}; border:1px solid ${bColor}; font-size:9.5px;">${node.branch}</span>
                        <span class="badge" style="background:#0f172a; color:#94a3b8; font-size:9.5px;">${node.tier}</span>
                    </div>
                    <div style="font-size:15.5px; font-weight:900; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${node.name}</div>
                </div>
            </div>
            <button type="button" class="skill-hud-mode-btn" id="btn-hud-mode" title="Cambia dimensione pannello (${HUD_MODE_LABELS[nextMode]})">
                ${hudMode === 'minimized' ? '▢ Apri' : HUD_MODE_LABELS[hudMode]}
            </button>
        </div>

        <div class="skill-hud-body">
            <div class="skill-hud-node-section">
                <div style="font-size:12.5px; color:#cbd5e1; line-height:1.42;">${node.desc}</div>
                ${pipsHtml}
                <div style="background:#0b1120; border:1px solid var(--border); padding:9px 11px; border-radius:12px; font-size:12.5px; display:flex; flex-direction:column; gap:4px;">
                    <div style="display:flex; justify-content:space-between;">
                        <span style="color:#94a3b8;">Livello attuale</span>
                        <strong style="color:#fbbf24;">${lv} / ${node.maxLv}</strong>
                    </div>
                    <div style="display:flex; justify-content:space-between; gap:8px;">
                        <span style="color:#94a3b8;">Bonus attivo</span>
                        <strong style="color:#34d399; text-align:right;">${fmtBonusHtml(node.bonusText(lv))}</strong>
                    </div>
                    ${lv < node.maxLv ? `<div style="display:flex; justify-content:space-between; gap:8px; font-size:11.5px;"><span style="color:#64748b;">Prossimo livello</span><span style="color:#38bdf8; font-weight:800; text-align:right;">${fmtBonusHtml(node.bonusText(lv + 1))}</span></div>` : ''}
                    ${reqHtml}
                </div>
                <div class="skill-buy-actions">
                    <button class="btn-primary btn-md" id="btn-buy-skill-1" ${canBuy1 ? '' : 'disabled'}>
                        ${lv >= node.maxLv ? '★ MAX' : `+1 • ${cost1} ${inlineCurrSvg('gear')}`}
                    </button>
                    ${plan5.levels >= 2 ? `<button class="btn-secondary btn-md" id="btn-buy-skill-5">+${plan5.levels} • ${plan5.totalCost} ${inlineCurrSvg('gear')}</button>` : ''}
                    ${planMax.levels >= 2 && planMax.levels !== plan5.levels ? `<button class="btn-gold btn-md" id="btn-buy-skill-max">MAX (+${planMax.levels}) • ${planMax.totalCost} ${inlineCurrSvg('gear')}</button>` : ''}
                </div>
            </div>
            <div class="lab-summary-box lab-summary-flex">
                <div class="lab-summary-title">Riepilogo Bonus Totali (${totalLv}/${maxTotalLv})</div>
                ${buildCumulativeSummaryHtml()}
            </div>
        </div>
        <div class="skill-hud-resize-handle" title="Trascina per ridimensionare verticalmente"><span></span></div>
    `;

    det.querySelector('#btn-hud-mode')?.addEventListener('click', () => {
        hudMode = nextMode;
        hudCustomHeight = null;
        try {
            localStorage.setItem(HUD_MODE_STORAGE_KEY, hudMode);
            localStorage.removeItem(HUD_H_STORAGE_KEY);
        } catch (_) {}
        // Posiziona dinamicamente i controlli zoom sotto l'header su mobile per zero sovrapposizioni
    const topHudEl = document.getElementById('skill-top-hud');
    const zoomCtrlEl = document.querySelector('.skill-zoom-controls');
    if (zoomCtrlEl) {
        if (window.innerWidth <= 820 && topHudEl) {
            const th = topHudEl.offsetHeight;
            if (th > 0) zoomCtrlEl.style.top = `${th + 14}px`;
        } else {
            zoomCtrlEl.style.top = '';
        }
    }

    renderSkillDetailPanel();
    });

    det.querySelectorAll('.btn-jump-req').forEach(b => {
        b.addEventListener('click', () => {
            const target = SKILL_NODE_MAP[b.dataset.req];
            if (!target) return;
            selectedSkillId = target.id;
            centerOnPoint(target.x, target.y, Math.max(cam.zoom, 0.78), true);
            renderSkillTreeTab();
        });
    });

    det.querySelector('#btn-buy-skill-1')?.addEventListener('click', () => tryUpgradeNode(node, 1, false));
    det.querySelector('#btn-buy-skill-5')?.addEventListener('click', () => tryUpgradeNode(node, 5, false));
    det.querySelector('#btn-buy-skill-max')?.addEventListener('click', () => tryUpgradeNode(node, 999, false));
    attachResizeHandle(det);
}
