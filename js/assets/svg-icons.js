/* --- ICONE SVG VETTORIALI CUSTOM (ZERO ASSET ESTERNI) --- */
export const SVG_SPEAKER_ON = '<svg viewBox="0 0 24 24" fill="none"><path d="M11 5L6 9H3v6h3l5 4V5z" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/></svg>';
export const SVG_SPEAKER_OFF = '<svg viewBox="0 0 24 24" fill="none"><path d="M11 5L6 9H3v6h3l5 4V5z" stroke="#94a3b8" stroke-width="2" stroke-linejoin="round"/><path d="M21 9l-6 6M15 9l6 6" stroke="#f87171" stroke-width="2" stroke-linecap="round"/></svg>';

export function getChestSvg(variant = 'bronze', opened = false) {
    const palettes = {
        bronze:  { body: '#78350f', body2: '#92400e', lid: '#b45309', trim: '#f59e0b', glow: '#fbbf24', gem: '#38bdf8' },
        gold:    { body: '#854d0e', body2: '#ca8a04', lid: '#eab308', trim: '#fef08a', glow: '#fde047', gem: '#38bdf8' },
        crystal: { body: '#4c1d95', body2: '#7e22ce', lid: '#a855f7', trim: '#f0abfc', glow: '#e879f9', gem: '#38bdf8' },
        mythic:  { body: '#7f1d1d', body2: '#be123c', lid: '#e11d48', trim: '#fde047', glow: '#fb7185', gem: '#fef08a' }
    };
    const p = palettes[variant] || palettes.bronze;
    const lidTransform = opened ? 'translate(0,-14) rotate(-14 60 36)' : 'translate(0,0)';
    const innerGlow = opened
        ? `<ellipse cx="60" cy="48" rx="36" ry="12" fill="${p.glow}" opacity="0.85"/>`
        : '';
    return `
        <svg viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="60" cy="89" rx="44" ry="8" fill="#020617" opacity="0.55"/>
            <rect x="16" y="44" width="88" height="42" rx="9" fill="${p.body}" stroke="${p.trim}" stroke-width="3"/>
            <rect x="22" y="48" width="76" height="34" rx="5" fill="${p.body2}" opacity="0.55"/>
            <rect x="30" y="44" width="9" height="42" fill="${p.trim}" opacity="0.85"/>
            <rect x="81" y="44" width="9" height="42" fill="${p.trim}" opacity="0.85"/>
            ${innerGlow}
            <g transform="${lidTransform}">
                <path d="M14 45 C14 22, 26 16, 60 16 C94 16, 106 22, 106 45 Z" fill="${p.lid}" stroke="${p.trim}" stroke-width="3"/>
                <path d="M29 44 C29 24, 34 18, 39 18 L39 44 Z" fill="${p.trim}" opacity="0.85"/>
                <path d="M81 44 L81 18 C86 18, 91 24, 91 44 Z" fill="${p.trim}" opacity="0.85"/>
                <path d="M24 28 Q60 22 96 28" stroke="#ffffff" stroke-opacity="0.32" stroke-width="2.5" stroke-linecap="round"/>
            </g>
            <rect x="51" y="40" width="18" height="20" rx="5" fill="#0f172a" stroke="${p.trim}" stroke-width="2.5"/>
            <polygon points="60,44 65,50 60,56 55,50" fill="${p.gem}"/>
        </svg>
    `;
}

export function getTowerSvg(id) {
    const base = (stroke) => `<polygon points="15,4 33,4 44,15 44,33 33,44 15,44 4,33 4,15" fill="#091122"/><polygon points="15.5,5.5 32.5,5.5 42.5,15.5 42.5,32.5 32.5,42.5 15.5,42.5 5.5,32.5 5.5,15.5" fill="#243554" stroke="${stroke}" stroke-width="2.4"/><polygon points="17.5,9.5 30.5,9.5 38.5,17.5 38.5,30.5 30.5,38.5 17.5,38.5 9.5,30.5 9.5,17.5" fill="#101a30" stroke="#94a3b8" stroke-opacity="0.28" stroke-width="1"/><circle cx="13" cy="13" r="1.4" fill="#94a3b8" opacity="0.65"/><circle cx="35" cy="13" r="1.4" fill="#94a3b8" opacity="0.65"/><circle cx="13" cy="35" r="1.4" fill="#94a3b8" opacity="0.65"/><circle cx="35" cy="35" r="1.4" fill="#94a3b8" opacity="0.65"/>`;
    const icons = {
        cannon: `<svg viewBox="0 0 48 48" fill="none">${base('#60a5fa')}<rect x="21" y="18" width="20" height="12" rx="2.5" fill="#1d4ed8"/><rect x="22" y="20.5" width="18" height="7" rx="1.5" fill="#60a5fa"/><rect x="37" y="18.5" width="4" height="11" rx="1" fill="#bfdbfe"/><circle cx="21" cy="24" r="9.5" fill="#2563eb" stroke="#93c5fd" stroke-width="1.8"/><circle cx="20" cy="23" r="3.2" fill="#dbeafe"/></svg>`,
        gatling: `<svg viewBox="0 0 48 48" fill="none">${base('#fbbf24')}<rect x="21" y="14" width="20" height="6" rx="1.8" fill="#92400e"/><rect x="21" y="28" width="20" height="6" rx="1.8" fill="#92400e"/><rect x="22" y="15.5" width="19" height="3" rx="1" fill="#fbbf24"/><rect x="22" y="29.5" width="19" height="3" rx="1" fill="#fbbf24"/><rect x="34" y="14" width="3" height="20" fill="#64748b"/><rect x="13" y="15" width="15" height="18" rx="4" fill="#d97706" stroke="#fde68a" stroke-width="1.6"/><rect x="17" y="19" width="6" height="10" rx="1.5" fill="#fef3c7"/></svg>`,
        frost: `<svg viewBox="0 0 48 48" fill="none">${base('#38bdf8')}<polygon points="24,9 36,16 36,32 24,39 12,32 12,16" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.8"/><polygon points="24,13 33,24 24,35 15,24" fill="#38bdf8"/><polygon points="24,17 29,24 24,31 19,24" fill="#e0f2fe"/></svg>`,
        generator: `<svg viewBox="0 0 48 48" fill="none">${base('#34d399')}<circle cx="24" cy="24" r="12" stroke="#34d399" stroke-opacity="0.28" stroke-width="3"/><circle cx="24" cy="24" r="12" stroke="#34d399" stroke-width="3" stroke-dasharray="52 24" stroke-linecap="round"/><circle cx="24" cy="24" r="7.5" fill="#059669" stroke="#a7f3d0" stroke-width="1.6"/><path d="M25 17l-5 8h4l-1 6 5-8h-4l1-6z" fill="#ecfdf5"/></svg>`,
        sniper: `<svg viewBox="0 0 48 48" fill="none">${base('#93c5fd')}<rect x="17" y="21" width="26" height="6" rx="2" fill="#1d4ed8"/><rect x="18" y="22.5" width="24" height="3" rx="1" fill="#93c5fd"/><circle cx="19" cy="24" r="8" fill="#1d4ed8" stroke="#dbeafe" stroke-width="1.8"/><circle cx="31" cy="17" r="3.2" fill="#0f172a" stroke="#fbbf24" stroke-width="1.6"/></svg>`,
        flamethrower: `<svg viewBox="0 0 48 48" fill="none">${base('#fb923c')}<rect x="12" y="16" width="15" height="16" rx="4" fill="#9a3412" stroke="#fdba74" stroke-width="1.8"/><path d="M26 19.5h11l4 4.5-4 4.5H26z" fill="#f97316"/><path d="M33 19c4 2 6 4 6 5s-2 3-6 5c1-2 1-4 0-5 1-1 1-3 0-5z" fill="#fef08a"/></svg>`,
        barracks: `<svg viewBox="0 0 48 48" fill="none">${base('#a78bfa')}<rect x="13" y="13" width="22" height="22" rx="3.5" fill="#5b21b6" stroke="#c4b5fd" stroke-width="1.8"/><rect x="12" y="12" width="6" height="5" rx="1" fill="#a78bfa"/><rect x="30" y="12" width="6" height="5" rx="1" fill="#a78bfa"/><rect x="12" y="31" width="6" height="5" rx="1" fill="#a78bfa"/><rect x="30" y="31" width="6" height="5" rx="1" fill="#a78bfa"/><path d="M24 16l6 2.8v4.8c0 3.8-2.6 6.4-6 8-3.4-1.6-6-4.2-6-8v-4.8L24 16z" fill="#f5f3ff"/></svg>`,
        mortar: `<svg viewBox="0 0 48 48" fill="none">${base('#fb923c')}<circle cx="22" cy="26" r="11" fill="#7c2d12" stroke="#fdba74" stroke-width="1.8"/><rect x="18" y="13" width="16" height="14" rx="4" transform="rotate(-24 24 24)" fill="#ea580c"/><rect x="20" y="15" width="12" height="10" rx="3" transform="rotate(-24 24 24)" fill="#fb923c"/><circle cx="29" cy="18" r="4.8" fill="#1c1917" stroke="#fed7aa" stroke-width="1.5"/></svg>`,
        toxic: `<svg viewBox="0 0 48 48" fill="none">${base('#84cc16')}<rect x="26" y="20" width="14" height="8" rx="2" fill="#4d7c0f"/><rect x="28" y="22" width="11" height="4" rx="1" fill="#a3e635"/><circle cx="22" cy="24" r="10.5" fill="#365314" stroke="#bef264" stroke-width="1.8"/><circle cx="19" cy="21" r="3" fill="#a3e635"/><circle cx="25" cy="22" r="2.2" fill="#a3e635"/><circle cx="22" cy="28" r="2.6" fill="#ecfccb"/></svg>`,
        inferno: `<svg viewBox="0 0 48 48" fill="none">${base('#f87171')}<polygon points="24,11 35,17.5 35,30.5 24,37 13,30.5 13,17.5" fill="#991b1b" stroke="#fca5a5" stroke-width="1.6"/><path d="M24 13c4.5 5 8.5 8.5 8.5 14a8.5 8.5 0 0 1-17 0c0-3.5 1.8-6 4.2-8.5 0 2.5 1.5 3.4 2.4 3.4-.8-3.4 0-6.5 1.9-8.9z" fill="#ef4444" stroke="#fca5a5" stroke-width="1.4"/><circle cx="24" cy="28" r="3.8" fill="#fef08a"/></svg>`,
        tesla: `<svg viewBox="0 0 48 48" fill="none">${base('#22d3ee')}<circle cx="24" cy="24" r="12" stroke="#0891b2" stroke-width="2.6"/><circle cx="24" cy="24" r="8.2" stroke="#22d3ee" stroke-width="2"/><circle cx="24" cy="24" r="5.2" fill="#cffafe"/><path d="M24 9l1.8 4.2M24 39l-1.8-4.2M9 24l4.2-1.8M39 24l-4.2 1.8" stroke="#67e8f9" stroke-width="1.8" stroke-linecap="round"/></svg>`,
        emp: `<svg viewBox="0 0 48 48" fill="none">${base('#38bdf8')}<circle cx="24" cy="24" r="12" stroke="#38bdf8" stroke-width="2" stroke-dasharray="5 3"/><circle cx="24" cy="24" r="7.5" fill="#0369a1" stroke="#bae6fd" stroke-width="1.8"/><path d="M25 17.5l-5 6.5h4l-1 6.5 5-6.5h-4l1-6.5z" fill="#fde047"/></svg>`,
        missile: `<svg viewBox="0 0 48 48" fill="none">${base('#fb7185')}<rect x="13" y="13" width="22" height="9" rx="4.5" fill="#be123c" stroke="#fda4af" stroke-width="1.6"/><rect x="13" y="26" width="22" height="9" rx="4.5" fill="#be123c" stroke="#fda4af" stroke-width="1.6"/><circle cx="31" cy="17.5" r="2.3" fill="#fef08a"/><circle cx="31" cy="30.5" r="2.3" fill="#fef08a"/></svg>`,
        cryobeam: `<svg viewBox="0 0 48 48" fill="none">${base('#67e8f9')}<path d="M24 10v28M12 17l24 14M36 17L12 31" stroke="#67e8f9" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="24" r="6.5" fill="#0891b2" stroke="#ecfeff" stroke-width="1.8"/><circle cx="24" cy="24" r="2.5" fill="#ecfeff"/></svg>`,
        beacon: `<svg viewBox="0 0 48 48" fill="none">${base('#f59e0b')}<circle cx="24" cy="24" r="12.5" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="4 3"/><path d="M18 14a11 11 0 0 1 0 20" stroke="#f59e0b" stroke-width="3.4" stroke-linecap="round"/><line x1="24" y1="24" x2="35" y2="24" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><circle cx="24" cy="24" r="4.5" fill="#fffbeb" stroke="#f59e0b" stroke-width="1.5"/></svg>`,
        prism: `<svg viewBox="0 0 48 48" fill="none">${base('#e879f9')}<polygon points="24,9 38,24 24,39 10,24" fill="#a21caf" stroke="#f5d0fe" stroke-width="1.8"/><polygon points="24,14 33,24 24,34 15,24" fill="#e879f9"/><polygon points="24,18 29,24 24,30 19,24" fill="#fdf4ff"/></svg>`,
        railgun: `<svg viewBox="0 0 48 48" fill="none">${base('#38bdf8')}<rect x="13" y="15.5" width="28" height="4.8" rx="2" fill="#0284c7" stroke="#bae6fd" stroke-width="1.2"/><rect x="13" y="27.7" width="28" height="4.8" rx="2" fill="#0284c7" stroke="#bae6fd" stroke-width="1.2"/><rect x="16" y="22.4" width="24" height="3.2" rx="1.5" fill="#e0f2fe"/><circle cx="17" cy="24" r="5.2" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.4"/></svg>`,
        orbital: `<svg viewBox="0 0 48 48" fill="none">${base('#f43f5e')}<circle cx="24" cy="24" r="12" fill="#881337" stroke="#f43f5e" stroke-width="2.2"/><path d="M16 16l16 16M32 16L16 32" stroke="#fda4af" stroke-width="1.5"/><rect x="23" y="21" width="17" height="6" rx="2" fill="#fb7185"/><circle cx="24" cy="24" r="5.2" fill="#fff1f2" stroke="#f43f5e" stroke-width="1.6"/></svg>`
    };
    return icons[id] || icons.cannon;
}

export const SVG_GEAR = '<svg viewBox="0 0 28 28" fill="none"><path d="M12.1 2.6h3.8l.7 2.8c.7.2 1.4.5 2 .9l2.6-1.4 2.7 2.7-1.4 2.6c.4.6.7 1.3.9 2l2.8.7v3.8l-2.8.7c-.2.7-.5 1.4-.9 2l1.4 2.6-2.7 2.7-2.6-1.4c-.6.4-1.3.7-2 .9l-.7 2.8h-3.8l-.7-2.8c-.7-.2-1.4-.5-2-.9l-2.6 1.4-2.7-2.7 1.4-2.6c-.4-.6-.7-1.3-.9-2l-2.8-.7v-3.8l2.8-.7c.2-.7.5-1.4.9-2L4.1 7.6l2.7-2.7 2.6 1.4c.6-.4 1.3-.7 2-.9l.7-2.8z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.5" stroke-linejoin="round"/><circle cx="14" cy="14" r="6" fill="#0f172a" stroke="#bae6fd" stroke-width="1.6"/><circle cx="14" cy="14" r="2.7" fill="#fbbf24"/></svg>';

export const SVG_KEY = '<svg viewBox="0 0 28 28" fill="none"><circle cx="9.5" cy="14" r="6.2" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/><circle cx="9.5" cy="14" r="2.6" fill="#fef3c7" stroke="#b45309" stroke-width="1.2"/><path d="M15.2 12h10.2l1.2 2-1.2 2H23v2.5h-2.6V16h-2v2h-2.4v-2h-.8z" fill="#fbbf24" stroke="#78350f" stroke-width="1.3" stroke-linejoin="round"/><path d="M7.5 10.6a3.8 3.8 0 0 1 4-.5" stroke="#fffbeb" stroke-width="1.3" stroke-linecap="round"/></svg>';

export const SVG_GEM = '<svg viewBox="0 0 28 28" fill="none"><polygon points="8.5,4.2 19.5,4.2 25.2,11 14,24.8 2.8,11" fill="#38bdf8" stroke="#1e3a8a" stroke-width="1.5" stroke-linejoin="round"/><polygon points="8.5,4.2 19.5,4.2 17.5,11 10.5,11" fill="#e0f2fe" opacity="0.85"/><polygon points="10.5,11 17.5,11 14,24.8" fill="#6366f1" opacity="0.72"/><polygon points="2.8,11 10.5,11 14,24.8" fill="#0284c7" opacity="0.55"/><path d="M2.8 11h22.4" stroke="#bae6fd" stroke-width="1.2"/></svg>';

export const SVG_POWER = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.5l8 3.6v5.7c0 5-3.4 8.7-8 10.2-4.6-1.5-8-5.2-8-10.2V6.1L12 2.5z" fill="#ea580c" stroke="#0b1120" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 4.6l6 2.7v4.4c0 3.7-2.4 6.5-6 7.8-3.6-1.3-6-4.1-6-7.8V7.3L12 4.6z" fill="#fbbf24"/><path d="M9 9l6 6M15 9l-6 6" stroke="#7c2d12" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="12" r="1.8" fill="#fffbeb"/></svg>';

export const SVG_ENERGY = '<svg viewBox="0 0 24 24" fill="none"><path d="M13.8 2L4.5 13.4h6.4L9.8 22l9.7-11.6h-6.4L13.8 2z" fill="#38bdf8" stroke="#091122" stroke-width="1.6" stroke-linejoin="round"/><path d="M13.1 4.8L7.2 12.1h4.9l-.8 6.4 5.9-7.2h-4.9l.8-6.5z" fill="#bae6fd"/></svg>';

/* Icone HUD partita (piene, bordo scuro, stile mobile-game) */
export const SVG_PAUSE = '<svg viewBox="0 0 24 24" fill="none"><rect x="5" y="4" width="5" height="16" rx="1.6" fill="#e2e8f0" stroke="#0b1120" stroke-width="1.6"/><rect x="14" y="4" width="5" height="16" rx="1.6" fill="#e2e8f0" stroke="#0b1120" stroke-width="1.6"/></svg>';
export const SVG_PLAY = '<svg viewBox="0 0 24 24" fill="none"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" fill="#34d399" stroke="#0b1120" stroke-width="1.6" stroke-linejoin="round"/></svg>';
export const SVG_FAST = '<svg viewBox="0 0 24 24" fill="none"><path d="M3 5.5v13l8.5-6.5L3 5.5z" fill="#38bdf8" stroke="#0b1120" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 5.5v13l8.5-6.5L12 5.5z" fill="#7dd3fc" stroke="#0b1120" stroke-width="1.5" stroke-linejoin="round"/></svg>';
export const SVG_CROWN = '<svg viewBox="0 0 24 24" fill="none"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z" fill="#fbbf24" stroke="#0b1120" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="14.5" r="1.7" fill="#fff7ed"/></svg>';
export const SVG_COIN = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="#f59e0b" stroke="#0b1120" stroke-width="1.6"/><circle cx="12" cy="12" r="6.2" fill="#fcd34d"/><path d="M12 8.2v7.6M9.6 10h3.6a1.5 1.5 0 0 1 0 3h-2.4a1.5 1.5 0 0 0 0 3H14" stroke="#92400e" stroke-width="1.5" stroke-linecap="round"/></svg>';

export function hudIcon(svg) {
    return `<span class="hud-ico" aria-hidden="true">${svg}</span>`;
}

export function inlineCurrSvg(kind) {
    const svg = (kind === 'keys' || kind === 'key')
        ? SVG_KEY
        : ((kind === 'gems' || kind === 'gem') ? SVG_GEM : SVG_GEAR);
    return `<span class="inline-curr-ico">${svg}</span>`;
}

export function getEnemyMiniSvg(def) {
    if (!def) return '';
    const c = def.color || '#ef4444';
    const sh = def.shieldRatio
        ? `<circle cx="14" cy="14" r="12.5" fill="#67e8f9" fill-opacity="0.1" stroke="#67e8f9" stroke-width="1.4" stroke-dasharray="3 2" opacity="0.9"/>`
        : '';
    let body = '';
    if (def.shape === 'tri') {
        body = `<path d="M3 11.5h6M3 16.5h6" stroke="${c}" stroke-opacity="0.45" stroke-width="1.5" stroke-linecap="round"/><polygon points="24,14 7,6 10.5,14 7,22" fill="${c}" stroke="#0f172a" stroke-width="1.4" stroke-linejoin="round"/><polygon points="19,14 12,11 12,17" fill="#ffffff" fill-opacity="0.72"/>`;
    } else if (def.shape === 'hex') {
        body = `<rect x="7" y="4.5" width="14" height="3.2" rx="1" fill="#0f172a"/><rect x="7" y="20.3" width="14" height="3.2" rx="1" fill="#0f172a"/><polygon points="14,5 22,9.5 22,18.5 14,23 6,18.5 6,9.5" fill="${c}" stroke="#0f172a" stroke-width="1.4" stroke-linejoin="round"/><polygon points="14,9 18.5,11.5 18.5,16.5 14,19 9.5,16.5 9.5,11.5" fill="#0f172a" fill-opacity="0.48" stroke="#fff" stroke-opacity="0.35" stroke-width="1"/><rect x="15" y="12.5" width="7" height="3" rx="1" fill="#fff" fill-opacity="0.6"/>`;
    } else if (def.shape === 'diamond') {
        body = `<polygon points="24,14 14,5 5,14 14,23" fill="${c}" stroke="#0f172a" stroke-width="1.4" stroke-linejoin="round"/><polygon points="19,14 14,9.5 9,14 14,18.5" fill="#fff" fill-opacity="0.35"/><circle cx="15.5" cy="14" r="2.2" fill="#0f172a"/>`;
    } else if (def.shape === 'oct') {
        body = `<polygon points="10,4 18,4 24,10 24,18 18,24 10,24 4,18 4,10" fill="${c}" stroke="#fef08a" stroke-width="1.8" stroke-linejoin="round"/><polygon points="14,8.5 19,11.3 19,16.7 14,19.5 9,16.7 9,11.3" fill="#0f172a" stroke="#fff" stroke-opacity="0.5" stroke-width="1.1"/><circle cx="15" cy="14" r="2.8" fill="#f8fafc"/>`;
    } else {
        body = `<polygon points="6,11.5 2.5,14 6,16.5" fill="#fbbf24"/><circle cx="14.5" cy="14" r="8.2" fill="${c}" stroke="#0f172a" stroke-width="1.4"/><circle cx="17.2" cy="14" r="3" fill="#0f172a"/><circle cx="18" cy="14" r="1.3" fill="#f8fafc"/>`;
    }
    const medic = def.healAura
        ? `<path d="M14 10.5v7M10.5 14h7" stroke="#ecfdf5" stroke-width="2" stroke-linecap="round"/>`
        : '';
    return `<svg viewBox="0 0 28 28" fill="none">${sh}${body}${medic}</svg>`;
}

export function getSkillSvg(id) {
    const map = {
        baseHp:       '<svg viewBox="0 0 24 24" fill="none"><path d="M12 20s-7-4.5-7-10a4.2 4.2 0 0 1 7-3.1A4.2 4.2 0 0 1 19 10c0 5.5-7 10-7 10z" fill="#38bdf8" fill-opacity="0.25" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round"/></svg>',
        baseDmg:      '<svg viewBox="0 0 24 24" fill="none"><path d="M4 20l6-6m4-8l6 6-8 8-6-6 8-8z" stroke="#f87171" stroke-width="2" stroke-linejoin="round"/><circle cx="15" cy="9" r="2" fill="#fca5a5"/></svg>',
        baseRegen:    '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3v5c0 4.5-3 8-7 9.5C8 19 5 15.5 5 11V6l7-3z" fill="#38bdf8" fill-opacity="0.2" stroke="#38bdf8" stroke-width="2"/><path d="M12 8v6M9 11h6" stroke="#7dd3fc" stroke-width="2.2" stroke-linecap="round"/></svg>',
        startCoin:    '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" fill="#fbbf24" fill-opacity="0.2" stroke="#fbbf24" stroke-width="2"/><path d="M12 8v8M9.5 10.5c0-1 1.1-1.5 2.5-1.5s2.5.6 2.5 1.5-1 1.5-2.5 1.5-2.5.6-2.5 1.5 1.1 1.5 2.5 1.5 2.5-.6 2.5-1.5" stroke="#fde68a" stroke-width="1.6" stroke-linecap="round"/></svg>',
        elemMastery:  '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="7" stroke="#a855f7" stroke-width="2"/><path d="M12 5v14M5 12h14" stroke="#d8b4fe" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="3" fill="#c084fc"/></svg>',
        critAll:      '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="7" stroke="#f87171" stroke-width="2"/><circle cx="12" cy="12" r="2.5" fill="#fca5a5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="#f87171" stroke-width="2" stroke-linecap="round"/></svg>',
        towerRange:   '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="2.5" fill="#fb923c"/><path d="M8.5 8.5a5 5 0 0 1 7 0M5.5 5.5a9.5 9.5 0 0 1 13 0M8.5 15.5a5 5 0 0 0 7 0M5.5 18.5a9.5 9.5 0 0 0 13 0" stroke="#fb923c" stroke-width="1.8" stroke-linecap="round"/></svg>',
        baseArmor:    '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,3 20,7 19,15 12,21 5,15 4,7" fill="#6366f1" fill-opacity="0.25" stroke="#818cf8" stroke-width="2" stroke-linejoin="round"/><polygon points="12,8 16,10 15,14 12,17 9,14 8,10" fill="#a5b4fc"/></svg>',
        soldierPower: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3.5" stroke="#a78bfa" stroke-width="2"/><path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="#c4b5fd" stroke-width="2" stroke-linecap="round"/><path d="M17 5l2 2-4 4" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round"/></svg>',
        slotDisc:     '<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="11" width="16" height="9" rx="2.5" stroke="#fbbf24" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.7" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/></svg>',
        bounty:       '<svg viewBox="0 0 24 24" fill="none"><path d="M5 17l3-9 4 4 4-4 3 9H5z" fill="#34d399" fill-opacity="0.22" stroke="#34d399" stroke-width="2" stroke-linejoin="round"/><line x1="5" y1="20" x2="19" y2="20" stroke="#6ee7b7" stroke-width="2" stroke-linecap="round"/></svg>',
        fireAmp:      '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3c3.5 4.2 6.5 6.8 6.5 11.2a6.5 6.5 0 0 1-13 0c0-2.6 1.3-4.6 3.2-6.5 0 2 1.3 2.7 2 2.7-.7-2.6 0-5.2 1.3-7.4z" fill="#fb923c" fill-opacity="0.28" stroke="#fb923c" stroke-width="2" stroke-linejoin="round"/></svg>',
        chainAmp:     '<svg viewBox="0 0 24 24" fill="none"><path d="M13 3L6 13h5l-1 8 8-10h-5l0-8z" fill="#22d3ee" fill-opacity="0.26" stroke="#22d3ee" stroke-width="2" stroke-linejoin="round"/></svg>',
        critDmg:      '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,3 14.5,9 21,9.5 16,13.8 17.5,20.5 12,17 6.5,20.5 8,13.8 3,9.5 9.5,9" fill="#ef4444" fill-opacity="0.28" stroke="#f87171" stroke-width="1.9" stroke-linejoin="round"/></svg>',
        armorBreak:   '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3v5c0 4.5-3 8-7 9.5C8 19 5 15.5 5 11V6l7-3z" stroke="#f87171" stroke-width="2"/><path d="M9 7l4 4-3 3 4 4" stroke="#fef08a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        baseShield:   '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" fill="#38bdf8" fill-opacity="0.18" stroke="#67e8f9" stroke-width="2" stroke-dasharray="4 2"/><circle cx="12" cy="12" r="4.5" stroke="#bae6fd" stroke-width="2"/></svg>',
        moduleDisc:   '<svg viewBox="0 0 24 24" fill="none"><rect x="6" y="6" width="12" height="12" rx="3" fill="#fbbf24" fill-opacity="0.2" stroke="#fbbf24" stroke-width="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" stroke="#fde68a" stroke-width="1.8" stroke-linecap="round"/></svg>',
        gearLoot:     '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="5" stroke="#fbbf24" stroke-width="2.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/></svg>',
        elemRadius:   '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" fill="#c084fc"/><circle cx="12" cy="12" r="6.5" stroke="#c084fc" stroke-width="1.8" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="10" stroke="#e879f9" stroke-width="1.5" opacity="0.65"/></svg>',
        passBoost:    '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l2.4 5 5.6.8-4 4 .9 5.5L12 15.6 7.1 18.3l.9-5.5-4-4 5.6-.8L12 3z" fill="#fbbf24" fill-opacity="0.26" stroke="#fbbf24" stroke-width="1.8" stroke-linejoin="round"/></svg>',
        overcharge:   '<svg viewBox="0 0 24 24" fill="none"><path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" fill="#f97316" fill-opacity="0.32" stroke="#fb923c" stroke-width="2" stroke-linejoin="round"/></svg>',
        aegisPulse:   '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="5" fill="#38bdf8" fill-opacity="0.28" stroke="#7dd3fc" stroke-width="2"/><circle cx="12" cy="12" r="2" fill="#e0f2fe"/></svg>',
        upgradeDisc:  '<svg viewBox="0 0 24 24" fill="none"><path d="M12 4l7 7h-4.5v9h-5v-9H5l7-7z" fill="#fbbf24" fill-opacity="0.25" stroke="#fbbf24" stroke-width="2" stroke-linejoin="round"/></svg>',
        elemSurge:    '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,3 20,8 20,16 12,21 4,16 4,8" fill="#a855f7" fill-opacity="0.25" stroke="#c084fc" stroke-width="2"/><path d="M13 7l-4 5h3l-1 5 4-5h-3l1-5z" fill="#f5d0fe"/></svg>',
        apexCore:     '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,2 21,12 12,22 3,12" fill="#e879f9" fill-opacity="0.28" stroke="#f0abfc" stroke-width="2.2"/><polygon points="12,7 16,12 12,17 8,12" fill="#fdf4ff"/></svg>'
    };
    return map[id] || map.baseHp;
}
