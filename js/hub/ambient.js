/* Sfondo Ambientale Tattico del Hub (Canvas 30fps leggero, adattivo a Zona e Tab) */
import { LEVELS } from '../config/levels.js';
import { profile, uiState, game } from '../core/state.js';

const ambientCanvas = document.getElementById('hub-ambient-canvas');
const ambientCtx = ambientCanvas ? ambientCanvas.getContext('2d', { alpha: true }) : null;

let width = 0;
let height = 0;
let dpr = 1;
let lastDrawTs = 0;
let cachedGradKey = '';
let cachedGrad = null;

// Colore accent interpolato per transizioni fluide al cambio zona
const curColor = { r: 56, g: 189, b: 248 };

function hexToRgb(hex) {
    const clean = String(hex || '#38bdf8').replace('#', '');
    const n = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

// Particelle ambientali multi-profondità pre-allocate (zero GC nel loop)
const MOTES = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 0.6180339887) % 1,
    y: (i * 0.3819660113 + 0.17) % 1,
    size: 1.1 + (i % 4) * 0.65,
    speed: 0.008 + (i % 5) * 0.0045,
    depth: 0.4 + (i % 3) * 0.3,
    phase: i * 1.37
}));

// Nodi costellazione per il tab Ricerca
const CONSTELLATION = Array.from({ length: 14 }, (_, i) => ({
    x: ((i * 0.29 + 0.08) % 0.88) + 0.06,
    y: ((i * 0.43 + 0.11) % 0.78) + 0.11,
    phase: i * 0.9
}));

function syncSize() {
    if (!ambientCanvas) return;
    const w = ambientCanvas.clientWidth || window.innerWidth;
    const h = ambientCanvas.clientHeight || window.innerHeight;
    if (w < 10 || h < 10) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const tw = Math.floor(w * dpr);
    const th = Math.floor(h * dpr);
    if (ambientCanvas.width !== tw || ambientCanvas.height !== th || width !== w || height !== h) {
        width = w;
        height = h;
        ambientCanvas.width = tw;
        ambientCanvas.height = th;
        cachedGradKey = '';
    }
}

if (ambientCanvas && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncSize).observe(ambientCanvas);
}
window.addEventListener('resize', syncSize);

export function applyHubThemeVars() {
    const hub = document.getElementById('hub-screen');
    if (!hub) return;
    const lv = LEVELS.find(l => l.id === (profile.currentZone || 1)) || LEVELS[0];
    hub.dataset.zone = String(lv.id);
    hub.dataset.tab = uiState.activeHubTab || 'home';
    hub.style.setProperty('--zone-accent', lv.theme.accent);
    hub.style.setProperty('--zone-glow', lv.theme.glow);
    hub.style.setProperty('--zone-bg', lv.theme.bg);
}

export function hasOpenModal() {
    return Boolean(document.querySelector('.modal-overlay.open'));
}

export function drawHubAmbient(ts) {
    if (!ambientCtx || game.active || document.hidden || hasOpenModal()) return;
    // Cap a ~30fps per massima efficienza energetica e fluidità UI
    if (ts - lastDrawTs < 32) return;
    const dt = Math.min(0.1, (ts - lastDrawTs) / 1000 || 0.033);
    lastDrawTs = ts;

    if (width < 10 || height < 10) syncSize();
    if (width < 10 || height < 10) return;

    const lv = LEVELS.find(l => l.id === (profile.currentZone || 1)) || LEVELS[0];
    const targetRgb = hexToRgb(lv.theme.accent);
    const blend = Math.min(1, dt * 4.5);
    curColor.r += (targetRgb.r - curColor.r) * blend;
    curColor.g += (targetRgb.g - curColor.g) * blend;
    curColor.b += (targetRgb.b - curColor.b) * blend;

    const r = Math.round(curColor.r);
    const g = Math.round(curColor.g);
    const b = Math.round(curColor.b);
    const tab = uiState.activeHubTab || 'home';

    const c = ambientCtx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, width, height);

    // 1. Bagliore atmosferico di fondo + arco orizzonte planetario (cache del gradiente)
    const gradKey = `${width}x${height}_${tab}_${r}_${g}_${b}`;
    if (cachedGradKey !== gradKey) {
        const cx = tab === 'shop' ? width * 0.5 : (tab === 'deck' ? width * 0.35 : width * 0.5);
        const cy = tab === 'home' ? height * 0.22 : (tab === 'skills' ? height * 0.42 : height * 0.16);
        const rad = Math.max(width, height) * 0.76;
        const gr = c.createRadialGradient(cx, cy, 10, cx, cy, rad);
        gr.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.24)`);
        gr.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.08)`);
        gr.addColorStop(1, 'rgba(6, 10, 20, 0)');
        cachedGrad = gr;
        cachedGradKey = gradKey;
    }
    c.fillStyle = cachedGrad;
    c.fillRect(0, 0, width, height);

    // Arco orizzonte planetario soffuso in basso per dare profondità scenografica a tutte le facciate
    const horizonR = Math.max(width, height) * 1.15;
    c.save();
    c.beginPath();
    c.arc(width * 0.5, height + horizonR * 0.84, horizonR, Math.PI * 1.15, Math.PI * 1.85);
    c.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.22)`;
    c.lineWidth = 2;
    c.stroke();
    c.beginPath();
    c.arc(width * 0.5, height + horizonR * 0.84, horizonR - 14, Math.PI * 1.18, Math.PI * 1.82);
    c.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.07)`;
    c.lineWidth = 10;
    c.stroke();
    c.restore();

    // 2. Architettura tattica di sfondo (varia per tab)
    const cx = width * 0.5;
    const cy = tab === 'home' ? height * 0.38 : height * 0.48;
    const minDim = Math.min(width, height);

    if (tab === 'home') {
        // Anelli orbitali lenti + settori bussola tattica
        c.save();
        c.translate(cx, cy);
        const rot = ts * 0.00014;
        const radii = [minDim * 0.32, minDim * 0.48, minDim * 0.66];
        radii.forEach((rad, idx) => {
            c.beginPath();
            c.arc(0, 0, rad, 0, Math.PI * 2);
            c.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.12 - idx * 0.025})`;
            c.lineWidth = 1;
            if (idx === 1) c.setLineDash([8, 12]);
            else c.setLineDash([]);
            c.stroke();

            // Arco orbitale rotante
            const a0 = rot * (idx % 2 === 0 ? 1 : -1.3) + idx * 2.1;
            c.beginPath();
            c.arc(0, 0, rad, a0, a0 + 0.72);
            c.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.32)`;
            c.lineWidth = 1.8;
            c.setLineDash([]);
            c.stroke();
        });

        // Assi cardinali sottili
        c.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.075)`;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-width * 0.5, 0); c.lineTo(width * 0.5, 0);
        c.moveTo(0, -height * 0.5); c.lineTo(0, height * 0.5);
        c.stroke();
        c.restore();
    } else if (tab === 'deck') {
        // Griglia blueprint tattica da officina
        const step = 46;
        c.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.08)`;
        c.lineWidth = 1;
        c.beginPath();
        for (let x = (width * 0.5) % step; x < width; x += step) {
            c.moveTo(x, 0); c.lineTo(x, height);
        }
        for (let y = (height * 0.5) % step; y < height; y += step) {
            c.moveTo(0, y); c.lineTo(width, y);
        }
        c.stroke();
    } else if (tab === 'shop') {
        // Raggi soffusi da camera blindata / tesoreria
        c.save();
        c.translate(cx, height * 0.18);
        c.rotate(ts * 0.00008);
        for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            c.beginPath();
            c.moveTo(0, 0);
            c.arc(0, 0, Math.max(width, height) * 0.85, a, a + 0.22);
            c.closePath();
            c.fillStyle = 'rgba(251, 191, 36, 0.048)';
            c.fill();
        }
        c.restore();
    } else if (tab === 'skills') {
        // Rete neurale / costellazioni di sfondo
        c.lineWidth = 1;
        for (let i = 0; i < CONSTELLATION.length; i++) {
            const a = CONSTELLATION[i];
            const ax = a.x * width + Math.sin(ts * 0.0004 + a.phase) * 14;
            const ay = a.y * height + Math.cos(ts * 0.00035 + a.phase) * 12;
            for (let j = i + 1; j < CONSTELLATION.length; j++) {
                const bNode = CONSTELLATION[j];
                const bx = bNode.x * width + Math.sin(ts * 0.0004 + bNode.phase) * 14;
                const by = bNode.y * height + Math.cos(ts * 0.00035 + bNode.phase) * 12;
                const dist = Math.hypot(ax - bx, ay - by);
                if (dist < 240) {
                    c.strokeStyle = `rgba(167, 139, 250, ${(1 - dist / 240) * 0.2})`;
                    c.beginPath();
                    c.moveTo(ax, ay);
                    c.lineTo(bx, by);
                    c.stroke();
                }
            }
            c.fillStyle = `rgba(${r}, ${g}, ${b}, 0.36)`;
            c.beginPath();
            c.arc(ax, ay, 2.2, 0, Math.PI * 2);
            c.fill();
        }
    }

    // 3. Particelle atmosferiche del bioma (stelle, sabbia, neve, brace, arcano, vuoto)
    const weather = lv.theme.weather;
    for (let i = 0; i < MOTES.length; i++) {
        const m = MOTES[i];
        let mx, my;
        const drift = ts * 0.001 * m.speed;
        if (weather === 'embers') {
            mx = ((m.x + Math.sin(ts * 0.0008 + m.phase) * 0.025) % 1 + 1) % 1;
            my = ((m.y - drift * 1.45) % 1 + 1) % 1;
        } else if (weather === 'snow') {
            mx = ((m.x + Math.sin(ts * 0.0009 + m.phase) * 0.03 + drift * 0.25) % 1 + 1) % 1;
            my = ((m.y + drift * 1.15) % 1 + 1) % 1;
        } else if (weather === 'sand') {
            mx = ((m.x + drift * 2.1) % 1 + 1) % 1;
            my = ((m.y + drift * 0.35 + Math.sin(ts * 0.001 + m.phase) * 0.015) % 1 + 1) % 1;
        } else {
            mx = ((m.x + drift * 0.42 * m.depth) % 1 + 1) % 1;
            my = ((m.y - drift * 0.28 * m.depth) % 1 + 1) % 1;
        }
        const px = mx * width;
        const py = my * height;
        const twinkle = 0.22 + 0.26 * (0.5 + 0.5 * Math.sin(ts * 0.002 + m.phase));
        c.fillStyle = tab === 'shop' ? `rgba(251, 191, 36, ${twinkle})` : `rgba(${r}, ${g}, ${b}, ${twinkle})`;
        c.beginPath();
        c.arc(px, py, m.size * m.depth, 0, Math.PI * 2);
        c.fill();
    }
}
