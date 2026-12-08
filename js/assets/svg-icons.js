/* --- ICONE SVG VETTORIALI CUSTOM (ZERO ASSET ESTERNI) --- */
export const SVG_SPEAKER_ON = '<svg viewBox="0 0 24 24" fill="none"><path d="M11 5L6 9H3v6h3l5 4V5z" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/></svg>';
export const SVG_SPEAKER_OFF = '<svg viewBox="0 0 24 24" fill="none"><path d="M11 5L6 9H3v6h3l5 4V5z" stroke="#94a3b8" stroke-width="2" stroke-linejoin="round"/><path d="M21 9l-6 6M15 9l6 6" stroke="#f87171" stroke-width="2" stroke-linecap="round"/></svg>';

export function getChestSvg(variant = 'bronze', opened = false) {
    const palettes = {
        bronze:    { body: '#78350f', body2: '#92400e', lid: '#b45309', trim: '#f59e0b', glow: '#fbbf24', gem: '#38bdf8' },
        gold:      { body: '#854d0e', body2: '#ca8a04', lid: '#eab308', trim: '#fef08a', glow: '#fde047', gem: '#38bdf8' },
        crystal:   { body: '#4c1d95', body2: '#7e22ce', lid: '#a855f7', trim: '#f0abfc', glow: '#e879f9', gem: '#38bdf8' },
        mythic:    { body: '#7f1d1d', body2: '#be123c', lid: '#e11d48', trim: '#fde047', glow: '#fb7185', gem: '#fef08a' },
        celestial: { body: '#083344', body2: '#0e7490', lid: '#22d3ee', trim: '#fef08a', glow: '#a5f3fc', gem: '#e879f9' }
    };
    const p = palettes[variant] || palettes.bronze;
    const lidTransform = opened ? 'translate(0,-14) rotate(-14 60 36)' : 'translate(0,0)';
    const innerGlow = opened
        ? `<ellipse cx="60" cy="48" rx="36" ry="12" fill="${p.glow}" opacity="0.85"/>`
        : '';
    return `
        <svg viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg" overflow="visible">
            <ellipse cx="60" cy="89" rx="44" ry="8" fill="#020617" opacity="0.55"/>
            <rect x="16" y="44" width="88" height="42" rx="9" fill="${p.body}" stroke="${p.trim}" stroke-width="3"/>
            <rect x="22" y="48" width="76" height="34" rx="5" fill="${p.body2}" opacity="0.55"/>
            <rect x="30" y="44" width="9" height="42" fill="${p.trim}" opacity="0.85"/>
            <rect x="81" y="44" width="9" height="42" fill="${p.trim}" opacity="0.85"/>
            <rect class="chest-seam-glow" x="18" y="42" width="84" height="6" rx="3" fill="${p.glow}" opacity="${opened ? '0.95' : '0'}"/>
            ${innerGlow}
            <g class="chest-lid-group" transform="${lidTransform}">
                <path d="M14 45 C14 22, 26 16, 60 16 C94 16, 106 22, 106 45 Z" fill="${p.lid}" stroke="${p.trim}" stroke-width="3"/>
                <path d="M29 44 C29 24, 34 18, 39 18 L39 44 Z" fill="${p.trim}" opacity="0.85"/>
                <path d="M81 44 L81 18 C86 18, 91 24, 91 44 Z" fill="${p.trim}" opacity="0.85"/>
                <path d="M24 28 Q60 22 96 28" stroke="#ffffff" stroke-opacity="0.32" stroke-width="2.5" stroke-linecap="round"/>
                <rect x="51" y="38" width="18" height="18" rx="5" fill="#0f172a" stroke="${p.trim}" stroke-width="2.5"/>
                <polygon points="60,42 65,47 60,52 55,47" fill="${p.gem}"/>
            </g>
        </svg>
    `;
}

export function getTowerSvg(id, starTier = 1) {
    const lv = Math.max(1, Math.min(5, Number(starTier) || 1));
    const tierStroke = lv === 5 ? '#e879f9' : (lv === 4 ? '#38bdf8' : (lv === 3 ? '#fbbf24' : (lv === 2 ? '#cbd5e1' : null)));
    const base = (stroke) => {
        const rim = tierStroke || stroke;
        const aura = lv >= 5
            ? `<circle cx="24" cy="24" r="22.8" fill="#e879f9" fill-opacity="0.16" stroke="#f0abfc" stroke-width="1.3" stroke-dasharray="4 2.5"/><circle cx="24" cy="24" r="19.5" fill="none" stroke="#fde047" stroke-opacity="0.55" stroke-width="0.9"/>`
            : (lv === 4
                ? `<circle cx="24" cy="24" r="22.2" fill="#38bdf8" fill-opacity="0.14" stroke="#7dd3fc" stroke-width="1.1" stroke-dasharray="5 3"/>`
                : (lv === 3 ? `<circle cx="24" cy="24" r="21.5" fill="#fbbf24" fill-opacity="0.10"/>` : ''));
        const sidePods = lv >= 3
            ? `<rect x="1.8" y="18.5" width="4.4" height="11" rx="2" fill="${rim}" stroke="#091122" stroke-width="1.2"/><rect x="41.8" y="18.5" width="4.4" height="11" rx="2" fill="${rim}" stroke="#091122" stroke-width="1.2"/>`
            : '';
        const brackets = lv >= 2
            ? `<path d="M9 14L14 9M39 14L34 9M9 34L14 39M39 34L34 39" stroke="${rim}" stroke-width="2" stroke-linecap="round"/>`
            : '';
        return `${aura}${sidePods}<polygon points="15,4 33,4 44,15 44,33 33,44 15,44 4,33 4,15" fill="#091122"/><polygon points="15.5,5.5 32.5,5.5 42.5,15.5 42.5,32.5 32.5,42.5 15.5,42.5 5.5,32.5 5.5,15.5" fill="#243554" stroke="${rim}" stroke-width="${lv >= 4 ? 2.8 : 2.4}"/><polygon points="17.5,9.5 30.5,9.5 38.5,17.5 38.5,30.5 30.5,38.5 17.5,38.5 9.5,30.5 9.5,17.5" fill="#101a30" stroke="#94a3b8" stroke-opacity="0.28" stroke-width="1"/>${brackets}<circle cx="13" cy="13" r="1.4" fill="${lv >= 2 ? rim : '#94a3b8'}" opacity="0.8"/><circle cx="35" cy="13" r="1.4" fill="${lv >= 2 ? rim : '#94a3b8'}" opacity="0.8"/><circle cx="13" cy="35" r="1.4" fill="${lv >= 2 ? rim : '#94a3b8'}" opacity="0.8"/><circle cx="35" cy="35" r="1.4" fill="${lv >= 2 ? rim : '#94a3b8'}" opacity="0.8"/>`;
    };
    const evoTop = lv === 5
        ? `<polygon points="24,1.2 26.2,5 24,8.2 21.8,5" fill="#fde047" stroke="#091122" stroke-width="0.9"/><circle cx="7.5" cy="9.5" r="2.2" fill="#22d3ee" stroke="#fff" stroke-width="0.8"/><circle cx="40.5" cy="9.5" r="2.2" fill="#e879f9" stroke="#fff" stroke-width="0.8"/><circle cx="24" cy="45.2" r="2.2" fill="#fde047" stroke="#fff" stroke-width="0.8"/>`
        : (lv === 4
            ? `<polygon points="24,1.8 26,4.8 24,7.4 22,4.8" fill="#7dd3fc"/><polygon points="24,40.6 26,43.2 24,46.2 22,43.2" fill="#7dd3fc"/>`
            : '');
    const icons = {
        cannon: `<svg viewBox="0 0 48 48" fill="none">${base('#60a5fa')}<rect x="21" y="18" width="20" height="12" rx="2.5" fill="#1d4ed8"/><rect x="22" y="20.5" width="18" height="7" rx="1.5" fill="#60a5fa"/><rect x="37" y="18.5" width="4" height="11" rx="1" fill="#bfdbfe"/><circle cx="21" cy="24" r="9.5" fill="#2563eb" stroke="#93c5fd" stroke-width="1.8"/><circle cx="20" cy="23" r="3.2" fill="#dbeafe"/>${evoTop}</svg>`,
        gatling: `<svg viewBox="0 0 48 48" fill="none">${base('#fbbf24')}<rect x="21" y="14" width="20" height="6" rx="1.8" fill="#92400e"/><rect x="21" y="28" width="20" height="6" rx="1.8" fill="#92400e"/><rect x="22" y="15.5" width="19" height="3" rx="1" fill="#fbbf24"/><rect x="22" y="29.5" width="19" height="3" rx="1" fill="#fbbf24"/><rect x="34" y="14" width="3" height="20" fill="#64748b"/><rect x="13" y="15" width="15" height="18" rx="4" fill="#d97706" stroke="#fde68a" stroke-width="1.6"/><rect x="17" y="19" width="6" height="10" rx="1.5" fill="#fef3c7"/>${evoTop}</svg>`,
        frost: `<svg viewBox="0 0 48 48" fill="none">${base('#38bdf8')}<polygon points="24,9 36,16 36,32 24,39 12,32 12,16" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.8"/><polygon points="24,13 33,24 24,35 15,24" fill="#38bdf8"/><polygon points="24,17 29,24 24,31 19,24" fill="#e0f2fe"/>${evoTop}</svg>`,
        generator: `<svg viewBox="0 0 48 48" fill="none">${base('#34d399')}<circle cx="24" cy="24" r="12" stroke="#34d399" stroke-opacity="0.28" stroke-width="3"/><circle cx="24" cy="24" r="12" stroke="#34d399" stroke-width="3" stroke-dasharray="52 24" stroke-linecap="round"/><circle cx="24" cy="24" r="7.5" fill="#059669" stroke="#a7f3d0" stroke-width="1.6"/><path d="M25 17l-5 8h4l-1 6 5-8h-4l1-6z" fill="#ecfdf5"/>${evoTop}</svg>`,
        pulse: `<svg viewBox="0 0 48 48" fill="none">${base('#10b981')}<circle cx="24" cy="24" r="13" stroke="#10b981" stroke-width="2" stroke-dasharray="6 3"/><circle cx="24" cy="24" r="8.5" fill="#065f46" stroke="#34d399" stroke-width="2"/><circle cx="24" cy="24" r="4" fill="#a7f3d0"/>${evoTop}</svg>`,
        ballista: `<svg viewBox="0 0 48 48" fill="none">${base('#34d399')}<path d="M16 11 Q26 24 16 37" stroke="#10b981" stroke-width="3.2" stroke-linecap="round"/><line x1="16" y1="12" x2="12" y2="24" stroke="#a7f3d0" stroke-width="1.4"/><line x1="16" y1="36" x2="12" y2="24" stroke="#a7f3d0" stroke-width="1.4"/><rect x="11" y="21.5" width="28" height="5" rx="2" fill="#059669" stroke="#6ee7b7" stroke-width="1.4"/><polygon points="42,24 35,19.5 35,28.5" fill="#ecfdf5"/>${evoTop}</svg>`,
        sniper: `<svg viewBox="0 0 48 48" fill="none">${base('#93c5fd')}<rect x="17" y="21" width="26" height="6" rx="2" fill="#1d4ed8"/><rect x="18" y="22.5" width="24" height="3" rx="1" fill="#93c5fd"/><circle cx="19" cy="24" r="8" fill="#1d4ed8" stroke="#dbeafe" stroke-width="1.8"/><circle cx="31" cy="17" r="3.2" fill="#0f172a" stroke="#fbbf24" stroke-width="1.6"/>${evoTop}</svg>`,
        flamethrower: `<svg viewBox="0 0 48 48" fill="none">${base('#fb923c')}<rect x="12" y="16" width="15" height="16" rx="4" fill="#9a3412" stroke="#fdba74" stroke-width="1.8"/><path d="M26 19.5h11l4 4.5-4 4.5H26z" fill="#f97316"/><path d="M33 19c4 2 6 4 6 5s-2 3-6 5c1-2 1-4 0-5 1-1 1-3 0-5z" fill="#fef08a"/>${evoTop}</svg>`,
        barracks: `<svg viewBox="0 0 48 48" fill="none">${base('#a78bfa')}<rect x="13" y="13" width="22" height="22" rx="3.5" fill="#5b21b6" stroke="#c4b5fd" stroke-width="1.8"/><rect x="12" y="12" width="6" height="5" rx="1" fill="#a78bfa"/><rect x="30" y="12" width="6" height="5" rx="1" fill="#a78bfa"/><rect x="12" y="31" width="6" height="5" rx="1" fill="#a78bfa"/><rect x="30" y="31" width="6" height="5" rx="1" fill="#a78bfa"/><path d="M24 16l6 2.8v4.8c0 3.8-2.6 6.4-6 8-3.4-1.6-6-4.2-6-8v-4.8L24 16z" fill="#f5f3ff"/>${evoTop}</svg>`,
        mortar: `<svg viewBox="0 0 48 48" fill="none">${base('#fb923c')}<circle cx="22" cy="26" r="11" fill="#7c2d12" stroke="#fdba74" stroke-width="1.8"/><rect x="18" y="13" width="16" height="14" rx="4" transform="rotate(-24 24 24)" fill="#ea580c"/><rect x="20" y="15" width="12" height="10" rx="3" transform="rotate(-24 24 24)" fill="#fb923c"/><circle cx="29" cy="18" r="4.8" fill="#1c1917" stroke="#fed7aa" stroke-width="1.5"/>${evoTop}</svg>`,
        toxic: `<svg viewBox="0 0 48 48" fill="none">${base('#84cc16')}<rect x="26" y="20" width="14" height="8" rx="2" fill="#4d7c0f"/><rect x="28" y="22" width="11" height="4" rx="1" fill="#a3e635"/><circle cx="22" cy="24" r="10.5" fill="#365314" stroke="#bef264" stroke-width="1.8"/><circle cx="19" cy="21" r="3" fill="#a3e635"/><circle cx="25" cy="22" r="2.2" fill="#a3e635"/><circle cx="22" cy="28" r="2.6" fill="#ecfccb"/>${evoTop}</svg>`,
        inferno: `<svg viewBox="0 0 48 48" fill="none">${base('#f87171')}<polygon points="24,11 35,17.5 35,30.5 24,37 13,30.5 13,17.5" fill="#991b1b" stroke="#fca5a5" stroke-width="1.6"/><path d="M24 13c4.5 5 8.5 8.5 8.5 14a8.5 8.5 0 0 1-17 0c0-3.5 1.8-6 4.2-8.5 0 2.5 1.5 3.4 2.4 3.4-.8-3.4 0-6.5 1.9-8.9z" fill="#ef4444" stroke="#fca5a5" stroke-width="1.4"/><circle cx="24" cy="28" r="3.8" fill="#fef08a"/>${evoTop}</svg>`,
        tesla: `<svg viewBox="0 0 48 48" fill="none">${base('#22d3ee')}<circle cx="24" cy="24" r="12" stroke="#0891b2" stroke-width="2.6"/><circle cx="24" cy="24" r="8.2" stroke="#22d3ee" stroke-width="2"/><circle cx="24" cy="24" r="5.2" fill="#cffafe"/><path d="M24 9l1.8 4.2M24 39l-1.8-4.2M9 24l4.2-1.8M39 24l-4.2 1.8" stroke="#67e8f9" stroke-width="1.8" stroke-linecap="round"/>${evoTop}</svg>`,
        emp: `<svg viewBox="0 0 48 48" fill="none">${base('#38bdf8')}<circle cx="24" cy="24" r="12" stroke="#38bdf8" stroke-width="2" stroke-dasharray="5 3"/><circle cx="24" cy="24" r="7.5" fill="#0369a1" stroke="#bae6fd" stroke-width="1.8"/><path d="M25 17.5l-5 6.5h4l-1 6.5 5-6.5h-4l1-6.5z" fill="#fde047"/>${evoTop}</svg>`,
        missile: `<svg viewBox="0 0 48 48" fill="none">${base('#fb7185')}<rect x="13" y="13" width="22" height="9" rx="4.5" fill="#be123c" stroke="#fda4af" stroke-width="1.6"/><rect x="13" y="26" width="22" height="9" rx="4.5" fill="#be123c" stroke="#fda4af" stroke-width="1.6"/><circle cx="31" cy="17.5" r="2.3" fill="#fef08a"/><circle cx="31" cy="30.5" r="2.3" fill="#fef08a"/>${evoTop}</svg>`,
        cryobeam: `<svg viewBox="0 0 48 48" fill="none">${base('#67e8f9')}<path d="M24 10v28M12 17l24 14M36 17L12 31" stroke="#67e8f9" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="24" r="6.5" fill="#0891b2" stroke="#ecfeff" stroke-width="1.8"/><circle cx="24" cy="24" r="2.5" fill="#ecfeff"/>${evoTop}</svg>`,
        beacon: `<svg viewBox="0 0 48 48" fill="none">${base('#f59e0b')}<circle cx="24" cy="24" r="12.5" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="4 3"/><path d="M18 14a11 11 0 0 1 0 20" stroke="#f59e0b" stroke-width="3.4" stroke-linecap="round"/><line x1="24" y1="24" x2="35" y2="24" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><circle cx="24" cy="24" r="4.5" fill="#fffbeb" stroke="#f59e0b" stroke-width="1.5"/>${evoTop}</svg>`,
        prism: `<svg viewBox="0 0 48 48" fill="none">${base('#e879f9')}<polygon points="24,9 38,24 24,39 10,24" fill="#a21caf" stroke="#f5d0fe" stroke-width="1.8"/><polygon points="24,14 33,24 24,34 15,24" fill="#e879f9"/><polygon points="24,18 29,24 24,30 19,24" fill="#fdf4ff"/>${evoTop}</svg>`,
        railgun: `<svg viewBox="0 0 48 48" fill="none">${base('#38bdf8')}<rect x="13" y="15.5" width="28" height="4.8" rx="2" fill="#0284c7" stroke="#bae6fd" stroke-width="1.2"/><rect x="13" y="27.7" width="28" height="4.8" rx="2" fill="#0284c7" stroke="#bae6fd" stroke-width="1.2"/><rect x="16" y="22.4" width="24" height="3.2" rx="1.5" fill="#e0f2fe"/><circle cx="17" cy="24" r="5.2" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.4"/>${evoTop}</svg>`,
        orbital: `<svg viewBox="0 0 48 48" fill="none">${base('#f43f5e')}<circle cx="24" cy="24" r="12" fill="#881337" stroke="#f43f5e" stroke-width="2.2"/><path d="M16 16l16 16M32 16L16 32" stroke="#fda4af" stroke-width="1.5"/><rect x="23" y="21" width="17" height="6" rx="2" fill="#fb7185"/><circle cx="24" cy="24" r="5.2" fill="#fff1f2" stroke="#f43f5e" stroke-width="1.6"/>${evoTop}</svg>`,
        drone_bay: `<svg viewBox="0 0 48 48" fill="none">${base('#f43f5e')}<rect x="14" y="14" width="20" height="20" rx="5" fill="#881337" stroke="#fb7185" stroke-width="1.8"/><polygon points="15,15 21,18 18,22" fill="#fde047"/><polygon points="33,33 27,30 30,26" fill="#fde047"/><circle cx="24" cy="24" r="5.5" fill="#f43f5e" stroke="#fff1f2" stroke-width="1.5"/><circle cx="24" cy="24" r="2.2" fill="#fef08a"/>${evoTop}</svg>`,
        nova_core: `<svg viewBox="0 0 48 48" fill="none">${base('#fb7185')}<polygon points="24,8 28,18 39,18 30,25 33,36 24,30 15,36 18,25 9,18 20,18" fill="#be123c" stroke="#fda4af" stroke-width="1.5"/><circle cx="24" cy="24" r="6.5" fill="#f97316" stroke="#fef08a" stroke-width="1.8"/><circle cx="24" cy="24" r="3" fill="#fffbeb"/>${evoTop}</svg>`,
        celestial_spire: `<svg viewBox="0 0 48 48" fill="none">${base('#22d3ee')}<circle cx="24" cy="24" r="12.5" stroke="#a78bfa" stroke-width="1.8" stroke-dasharray="4 2"/><polygon points="24,7 34,24 24,41 14,24" fill="#0891b2" stroke="#a5f3fc" stroke-width="1.8"/><polygon points="24,13 30,24 24,35 18,24" fill="#22d3ee"/><circle cx="24" cy="24" r="4" fill="#ffffff"/>${evoTop}</svg>`,
        chronos: `<svg viewBox="0 0 48 48" fill="none">${base('#67e8f9')}<circle cx="24" cy="24" r="12.5" fill="#083344" stroke="#22d3ee" stroke-width="2.2"/><circle cx="24" cy="24" r="8.5" stroke="#fde047" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M24 16v8l6 3.5" stroke="#ecfeff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="24" r="2.6" fill="#fde047"/>${evoTop}</svg>`
    };
    return icons[id] || icons.cannon;
}

export const SVG_GEAR = '<svg viewBox="0 0 28 28" fill="none"><defs><linearGradient id="gGear" x1="4" y1="2" x2="24" y2="26" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#7DD3FC"/><stop offset="50%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#0369A1"/></linearGradient></defs><path d="M11.4 1.6h5.2l.9 2.9c.7.2 1.4.5 2 .9l2.7-1.5 3.6 3.6-1.5 2.7c.4.6.7 1.3.9 2l2.9.9v5.2l-2.9.9c-.2.7-.5 1.4-.9 2l1.5 2.7-3.6 3.6-2.7-1.5c-.6.4-1.3.7-2 .9l-.9 2.9h-5.2l-.9-2.9c-.7-.2-1.4-.5-2-.9l-2.7 1.5-3.6-3.6 1.5-2.7c-.4-.6-.7-1.3-.9-2l-2.9-.9v-5.2l2.9-.9c.2-.7.5-1.4.9-2L2.2 7.5l3.6-3.6 2.7 1.5c.6-.4 1.3-.7 2-.9l.9-2.9z" fill="url(#gGear)" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><circle cx="14" cy="14" r="7.8" fill="#0C4A6E" stroke="#BAE6FD" stroke-width="1.3"/><circle cx="14" cy="14" r="6.1" fill="#0284C7" stroke="#0B0F1A" stroke-width="1.2"/><path d="M8.5 8.5a7.8 7.8 0 0 1 11 0" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round" opacity="0.88"/><circle cx="14" cy="14" r="3.8" fill="#0F172A" stroke="#0B0F1A" stroke-width="1.6"/><circle cx="14" cy="14" r="1.9" fill="#FACC15"/><circle cx="13.2" cy="13.1" r="0.7" fill="#FFFFFF"/></svg>';

export const SVG_KEY = '<svg viewBox="0 0 28 28" fill="none"><defs><linearGradient id="gKey" x1="4" y1="5" x2="25" y2="23" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FEF08A"/><stop offset="48%" stop-color="#FACC15"/><stop offset="100%" stop-color="#B45309"/></linearGradient></defs><polygon points="8.8,5.6 14.6,9 14.6,19 8.8,22.4 3,19 3,9" fill="url(#gKey)" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><polygon points="8.8,8.2 12.6,10.4 12.6,17.6 8.8,19.8 5,17.6 5,10.4" fill="#F59E0B" stroke="#FEF9C3" stroke-width="1"/><polygon points="8.8,11 11.1,12.3 11.1,15.7 8.8,17 6.5,15.7 6.5,12.3" fill="#0B0F1A"/><path d="M14.2 11.4h10.8l2 2.6-2 2.6h-1.8v3.6h-2.8v-3.6h-2.1v2.6h-2.5v-2.6h-1.6z" fill="url(#gKey)" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><path d="M15.6 13.1h8.8" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/><rect x="20.6" y="16.8" width="1.8" height="2.4" rx="0.5" fill="#22D3EE"/><rect x="16.4" y="16.8" width="1.4" height="1.8" rx="0.4" fill="#38BDF8"/></svg>';

export const SVG_GEM = '<svg viewBox="0 0 28 28" fill="none"><defs><linearGradient id="gGem" x1="4" y1="3" x2="24" y2="25" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#A5F3FC"/><stop offset="45%" stop-color="#00D4FF"/><stop offset="100%" stop-color="#1D4ED8"/></linearGradient></defs><polygon points="7.8,2.8 20.2,2.8 26,10.6 14,25.8 2,10.6" fill="url(#gGem)" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><polygon points="7.8,2.8 20.2,2.8 18,10.6 10,10.6" fill="#ECFEFF"/><polygon points="2,10.6 7.8,2.8 10,10.6" fill="#38BDF8"/><polygon points="20.2,2.8 26,10.6 18,10.6" fill="#7DD3FC"/><polygon points="10,10.6 18,10.6 14,25.8" fill="#2563EB" opacity="0.72"/><polygon points="2,10.6 10,10.6 14,25.8" fill="#0284C7" opacity="0.85"/><path d="M2.8 10.6h22.4" stroke="#FFFFFF" stroke-width="1.3" opacity="0.9"/><path d="M21.4 4.2l1.2 2.6 2.6 1.2-2.6 1.2-1.2 2.6-1.2-2.6-2.6-1.2 2.6-1.2 1.2-2.6z" fill="#FFFFFF"/></svg>';

export const SVG_COIN = '<svg viewBox="0 0 28 28" fill="none"><polygon points="14,2.2 24.2,8.1 24.2,19.9 14,25.8 3.8,19.9 3.8,8.1" fill="#FFD600" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><polygon points="14,5.4 21.4,9.7 21.4,18.3 14,22.6 6.6,18.3 6.6,9.7" fill="#F59E0B" opacity="0.45"/><path d="M14 7.6l1.9 3.9 4.3.6-3.1 3 .7 4.3-3.8-2-3.8 2 .7-4.3-3.1-3 4.3-.6L14 7.6z" fill="#FFFBEB" stroke="#92400E" stroke-width="1.2" stroke-linejoin="round"/><path d="M7.8 9.2l4.5-2.6" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/></svg>';

export const SVG_POWER = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.2l8.2 3.7v5.8c0 5.1-3.5 8.8-8.2 10.3-4.7-1.5-8.2-5.2-8.2-10.3V5.9L12 2.2z" fill="#F97316" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><path d="M12 4.5l6 2.7v4.4c0 3.7-2.4 6.4-6 7.7-3.6-1.3-6-4-6-7.7V7.2L12 4.5z" fill="#FACC15"/><path d="M9 9l6 6M15 9l-6 6" stroke="#7C2D12" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="2" fill="#FFFFFF"/></svg>';

export const SVG_ENERGY = '<svg viewBox="0 0 24 24" fill="none"><path d="M14 1.8L4.4 13.4h6.3L9.5 22.2l10.1-11.8h-6.4L14 1.8z" fill="#A3E635" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><path d="M13 5.2L7.6 11.8h4.2l-.7 5.2 5.4-6.4h-4.3l.8-5.4z" fill="#ECFCCB"/></svg>';

export const SVG_HEART = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 21.2C12 21.2 3.2 15.6 3.2 9.2 3.2 5.9 5.7 3.6 8.6 3.6c1.7 0 2.9.8 3.4 2 .5-1.2 1.7-2 3.4-2 2.9 0 5.4 2.3 5.4 5.6 0 6.4-8.8 12-8.8 12z" fill="#FF1744" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><path d="M6.4 8.2c0-1.5 1.1-2.5 2.4-2.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.85"/></svg>';

export const SVG_SKULL = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.6c-4.8 0-8.4 3.5-8.4 8 0 2.7 1.3 5 3.2 6.4V20a1.4 1.4 0 0 0 1.4 1.4h7.6a1.4 1.4 0 0 0 1.4-1.4v-3c1.9-1.4 3.2-3.7 3.2-6.4 0-4.5-3.6-8-8.4-8z" fill="#D500F9" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><circle cx="8.8" cy="11.2" r="2.2" fill="#0B0F1A"/><circle cx="15.2" cy="11.2" r="2.2" fill="#0B0F1A"/><circle cx="8.3" cy="10.6" r="0.7" fill="#FFFFFF"/><circle cx="14.7" cy="10.6" r="0.7" fill="#FFFFFF"/><path d="M9.6 17.6v2.6M12 17.6v2.6M14.4 17.6v2.6" stroke="#0B0F1A" stroke-width="1.8" stroke-linecap="round"/><path d="M7.5 6.4c1.2-1 2.7-1.6 4.5-1.6" stroke="#F5D0FE" stroke-width="1.8" stroke-linecap="round"/></svg>';

export const SVG_CROWN = '<svg viewBox="0 0 24 24" fill="none"><path d="M2.6 8.2l4.8 4L12 4.6l4.6 7.6 4.8-4-2 11.4H4.6L2.6 8.2z" fill="#FACC15" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="14.6" r="2" fill="#FF1744" stroke="#0B0F1A" stroke-width="1.3"/><path d="M6.4 16.8h11.2" stroke="#FFFBEB" stroke-width="1.6" stroke-linecap="round"/></svg>';

export const SVG_PAUSE = '<svg viewBox="0 0 24 24" fill="none"><rect x="4.5" y="3.8" width="5.6" height="16.4" rx="2" fill="#F8FAFC" stroke="#0B0F1A" stroke-width="2"/><rect x="13.9" y="3.8" width="5.6" height="16.4" rx="2" fill="#F8FAFC" stroke="#0B0F1A" stroke-width="2"/></svg>';

export const SVG_PLAY = '<svg viewBox="0 0 24 24" fill="none"><path d="M6.4 4.2v15.6a1.1 1.1 0 0 0 1.7.9l12.4-7.8a1.1 1.1 0 0 0 0-1.8L8.1 3.3a1.1 1.1 0 0 0-1.7.9z" fill="#22C55E" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/></svg>';

export const SVG_FAST = '<svg viewBox="0 0 24 24" fill="none"><path d="M2.6 5.2v13.6L11.4 12 2.6 5.2z" fill="#38BDF8" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><path d="M12.2 5.2v13.6L21 12l-8.8-6.8z" fill="#7DD3FC" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/></svg>';

export const SVG_LOCK = '<svg viewBox="0 0 24 24" fill="none"><path d="M7.5 10.5V7.8a4.5 4.5 0 0 1 9 0v2.7" stroke="#CBD5E1" stroke-width="2.4" stroke-linecap="round"/><rect x="4.6" y="10.2" width="14.8" height="11.2" rx="3" fill="#FACC15" stroke="#0B0F1A" stroke-width="2"/><circle cx="12" cy="15.2" r="1.7" fill="#0B0F1A"/><path d="M12 16.4v2.2" stroke="#0B0F1A" stroke-width="2" stroke-linecap="round"/></svg>';

export const SVG_TROPHY = '<svg viewBox="0 0 24 24" fill="none"><path d="M6.5 4h11v6.2a5.5 5.5 0 0 1-11 0V4z" fill="#FACC15" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><path d="M6.5 6H3.8a2.6 2.6 0 0 0 2.7 4.4M17.5 6h2.7a2.6 2.6 0 0 1-2.7 4.4" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"/><path d="M12 15.8v3.6M8.2 20.6h7.6" stroke="#FACC15" stroke-width="2.4" stroke-linecap="round"/><path d="M9 6.6v3.2" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/></svg>';

export const SVG_WAVE = '<svg viewBox="0 0 24 24" fill="none"><path d="M2.5 14.5c2.2-3.2 4.6-4.8 7.4-4.8 3.2 0 4.2 3.2 7.2 3.2 1.8 0 3.2-.8 4.4-2.2-1 4.6-4.5 7.5-9.5 7.5-4.4 0-7.7-1.4-9.5-3.7z" fill="#38BDF8" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><path d="M7.2 12.2c1.2-.9 2.5-1.1 3.9-.6" stroke="#E0F2FE" stroke-width="1.8" stroke-linecap="round"/></svg>';

export const SVG_GIFT = '<svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="9.5" width="17" height="11.2" rx="2.5" fill="#F43F5E" stroke="#0B0F1A" stroke-width="2"/><rect x="2.5" y="6.8" width="19" height="4.4" rx="1.6" fill="#FB7185" stroke="#0B0F1A" stroke-width="2"/><path d="M12 6.8v13.9" stroke="#FACC15" stroke-width="3"/><path d="M12 6.8c-1.4-3-5.2-3.2-5.2-.8 0 1.4 2.4 1.6 5.2.8zm0 0c1.4-3 5.2-3.2 5.2-.8 0 1.4-2.4 1.6-5.2.8z" fill="#FACC15" stroke="#0B0F1A" stroke-width="1.8"/></svg>';

export const SVG_HOME = '<svg viewBox="0 0 24 24" fill="none"><path d="M3.2 11.4L12 3.6l8.8 7.8v8.4a1.6 1.6 0 0 1-1.6 1.6H4.8a1.6 1.6 0 0 1-1.6-1.6v-8.4z" fill="#38BDF8" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><rect x="9.4" y="13.8" width="5.2" height="7.6" rx="1.4" fill="#FACC15" stroke="#0B0F1A" stroke-width="1.8"/></svg>';

export const SVG_RETRY = '<svg viewBox="0 0 24 24" fill="none"><path d="M19.2 12a7.2 7.2 0 1 1-2.2-5.2" stroke="#38BDF8" stroke-width="2.8" stroke-linecap="round"/><polygon points="18.6,3.2 20.6,9.2 14.6,8.2" fill="#38BDF8" stroke="#0B0F1A" stroke-width="1.6" stroke-linejoin="round"/></svg>';

export const SVG_SETTINGS = '<svg viewBox="0 0 24 24" fill="none"><path d="M10.2 2.4h3.6l.6 2.2c.6.2 1.2.4 1.7.8l2.1-1.1 2.5 2.5-1.1 2.1c.4.5.6 1.1.8 1.7l2.2.6v3.6l-2.2.6c-.2.6-.4 1.2-.8 1.7l1.1 2.1-2.5 2.5-2.1-1.1c-.5.4-1.1.6-1.7.8l-.6 2.2h-3.6l-.6-2.2c-.6-.2-1.2-.4-1.7-.8l-2.1 1.1-2.5-2.5 1.1-2.1c-.4-.5-.6-1.1-.8-1.7l-2.2-.6v-3.6l2.2-.6c.2-.6.4-1.2.8-1.7L3.3 6.8l2.5-2.5 2.1 1.1c.5-.4 1.1-.6 1.7-.8l.6-2.2z" fill="#CBD5E1" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.4" fill="#151B2E" stroke="#0B0F1A" stroke-width="1.8"/></svg>';

export const SVG_TARGET = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.6" fill="#1E293B" stroke="#F43F5E" stroke-width="2.4"/><circle cx="12" cy="12" r="4.8" fill="#F8FAFC" stroke="#0B0F1A" stroke-width="1.8"/><circle cx="12" cy="12" r="2.2" fill="#F43F5E"/></svg>';

export const SVG_UP_ARROW = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.2l7.6 8.4h-4.6v9.2H9v-9.2H4.4L12 3.2z" fill="#22C55E" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/></svg>';

export const SVG_SHIELD = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.6l8 3.4v5.6c0 5-3.4 8.6-8 10.2-4.6-1.6-8-5.2-8-10.2V6l8-3.4z" fill="#38BDF8" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><path d="M12 5l5.4 2.4v4.2c0 3.2-2.1 5.6-5.4 6.8" stroke="#E0F2FE" stroke-width="1.8" stroke-linecap="round"/></svg>';

export const SVG_SWORD = '<svg viewBox="0 0 24 24" fill="none"><path d="M19.8 4.2l-2.4 7.6-6.2 6.2-3.2-3.2 6.2-6.2 5.6-4.4z" fill="#E2E8F0" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/><path d="M6.2 13.4l4.4 4.4M4.4 19.6l3.2-3.2" stroke="#FACC15" stroke-width="2.4" stroke-linecap="round"/></svg>';

export const SVG_CLOCK = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" fill="#38BDF8" stroke="#0B0F1A" stroke-width="2"/><circle cx="12" cy="12" r="6.4" fill="#F8FAFC"/><path d="M12 7.8V12l3 2" stroke="#0B0F1A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const UI_ICONS = {
    gear: SVG_GEAR, tech: SVG_GEAR, key: SVG_KEY, keys: SVG_KEY,
    gem: SVG_GEM, gems: SVG_GEM, coin: SVG_COIN, power: SVG_POWER,
    energy: SVG_ENERGY, heart: SVG_HEART, skull: SVG_SKULL, crown: SVG_CROWN,
    pause: SVG_PAUSE, play: SVG_PLAY, fast: SVG_FAST, lock: SVG_LOCK,
    trophy: SVG_TROPHY, wave: SVG_WAVE, gift: SVG_GIFT, home: SVG_HOME,
    retry: SVG_RETRY, settings: SVG_SETTINGS, target: SVG_TARGET,
    up: SVG_UP_ARROW, shield: SVG_SHIELD, sword: SVG_SWORD, clock: SVG_CLOCK
};

export function uiIcon(name, cls = 'ui-ico') {
    const svg = UI_ICONS[name] || '';
    return svg ? `<span class="${cls}" aria-hidden="true">${svg}</span>` : '';
}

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
    if (typeof id === 'string' && id.startsWith('tower:')) {
        return getTowerSvg(id.slice(6));
    }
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
        apexCore:     '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,2 21,12 12,22 3,12" fill="#e879f9" fill-opacity="0.28" stroke="#f0abfc" stroke-width="2.2"/><polygon points="12,7 16,12 12,17 8,12" fill="#fdf4ff"/></svg>',
        // Icone generiche per i 145 nodi del Mega-Albero
        artillery:    '<svg viewBox="0 0 24 24" fill="none"><path d="M4 20l6-6m4-8l6 6-8 8-6-6 8-8z" fill="#f87171" fill-opacity="0.22" stroke="#f87171" stroke-width="2" stroke-linejoin="round"/><circle cx="15" cy="9" r="2" fill="#fecaca"/></svg>',
        crit:         '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="7" stroke="#fb923c" stroke-width="2"/><circle cx="12" cy="12" r="2.5" fill="#fed7aa"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="#fb923c" stroke-width="2" stroke-linecap="round"/></svg>',
        speed:        '<svg viewBox="0 0 24 24" fill="none"><path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" fill="#38bdf8" fill-opacity="0.28" stroke="#38bdf8" stroke-width="2" stroke-linejoin="round"/></svg>',
        range:        '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="2.5" fill="#38bdf8"/><circle cx="12" cy="12" r="6.5" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="10" stroke="#7dd3fc" stroke-width="1.4" opacity="0.65"/></svg>',
        element:      '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,2 20,7 20,17 12,22 4,17 4,7" fill="#a855f7" fill-opacity="0.22" stroke="#c084fc" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="#e9d5ff"/></svg>',
        fire:         '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3c3.5 4.2 6.5 6.8 6.5 11.2a6.5 6.5 0 0 1-13 0c0-2.6 1.3-4.6 3.2-6.5 0 2 1.3 2.7 2 2.7-.7-2.6 0-5.2 1.3-7.4z" fill="#fb923c" fill-opacity="0.3" stroke="#fb923c" stroke-width="2" stroke-linejoin="round"/></svg>',
        frost:        '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" stroke="#67e8f9" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="2.5" fill="#cffafe"/></svg>',
        bolt:         '<svg viewBox="0 0 24 24" fill="none"><path d="M13 3L6 13h5l-1 8 8-10h-5l0-8z" fill="#22d3ee" fill-opacity="0.28" stroke="#22d3ee" stroke-width="2" stroke-linejoin="round"/></svg>',
        shield:       '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3v5c0 4.5-3 8-7 9.5C8 19 5 15.5 5 11V6l7-3z" fill="#34d399" fill-opacity="0.22" stroke="#34d399" stroke-width="2" stroke-linejoin="round"/></svg>',
        heart:        '<svg viewBox="0 0 24 24" fill="none"><path d="M12 20s-7-4.5-7-10a4.2 4.2 0 0 1 7-3.1A4.2 4.2 0 0 1 19 10c0 5.5-7 10-7 10z" fill="#34d399" fill-opacity="0.26" stroke="#34d399" stroke-width="2" stroke-linejoin="round"/></svg>',
        armor:        '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3v5c0 4.5-3 8-7 9.5C8 19 5 15.5 5 11V6l7-3z" stroke="#f87171" stroke-width="2"/><path d="M9 7l4 4-3 3 4 4" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/></svg>',
        boss:         '<svg viewBox="0 0 24 24" fill="none"><path d="M5 17l2-10 5 4 5-4 2 10H5z" fill="#f43f5e" fill-opacity="0.28" stroke="#fb7185" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="14" r="1.8" fill="#fecdd3"/></svg>',
        coin:         '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" fill="#fbbf24" fill-opacity="0.22" stroke="#fbbf24" stroke-width="2"/><path d="M12 8v8M9.5 10.5c0-1 1.1-1.5 2.5-1.5s2.5.6 2.5 1.5-1 1.5-2.5 1.5-2.5.6-2.5 1.5 1.1 1.5 2.5 1.5 2.5-.6 2.5-1.5" stroke="#fde68a" stroke-width="1.6" stroke-linecap="round"/></svg>',
        wrench:       '<svg viewBox="0 0 24 24" fill="none"><rect x="5" y="5" width="14" height="14" rx="3" fill="#22d3ee" fill-opacity="0.18" stroke="#22d3ee" stroke-width="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" stroke="#a5f3fc" stroke-width="1.8" stroke-linecap="round"/></svg>',
        gear:         '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4.8" stroke="#fbbf24" stroke-width="2.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke="#fde68a" stroke-width="2" stroke-linecap="round"/></svg>',
        star:         '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l2.4 5 5.6.8-4 4 .9 5.5L12 15.6 7.1 18.3l.9-5.5-4-4 5.6-.8L12 3z" fill="#e879f9" fill-opacity="0.28" stroke="#e879f9" stroke-width="1.8" stroke-linejoin="round"/></svg>',
        apex:         '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,2 21,12 12,22 3,12" fill="#e879f9" fill-opacity="0.3" stroke="#f0abfc" stroke-width="2.2"/><polygon points="12,7 16,12 12,17 8,12" fill="#fdf4ff"/></svg>'
    };
    return map[id] || map.apex;
}


/* Icone SVG Custom Parlanti per Abilità, Moduli e Statistiche Torri (Zero Stelline Generiche!) */
export function getAbilitySvg(key) {
    const map = {
        singularity: '<svg viewBox="0 0 28 28" fill="none"><ellipse cx="14" cy="14" rx="12" ry="4.8" transform="rotate(-24 14 14)" stroke="#E879F9" stroke-width="2" opacity="0.9"/><ellipse cx="14" cy="14" rx="9" ry="3.2" transform="rotate(-24 14 14)" stroke="#38BDF8" stroke-width="1.4" stroke-dasharray="3 2"/><circle cx="14" cy="14" r="5" fill="#070B16" stroke="#F0ABFC" stroke-width="2"/><path d="M5 6l4 4M23 22l-4-4M23 6l-4 4M5 22l4-4" stroke="#C084FC" stroke-width="1.5" stroke-linecap="round"/></svg>',
        refraction:  '<svg viewBox="0 0 28 28" fill="none"><line x1="2" y1="15" x2="10.5" y2="15" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/><polygon points="14,5 22,22 6,22" fill="#38BDF8" fill-opacity="0.22" stroke="#67E8F9" stroke-width="2" stroke-linejoin="round"/><line x1="17.5" y1="13" x2="26" y2="8" stroke="#F43F5E" stroke-width="2" stroke-linecap="round"/><line x1="18.5" y1="15.5" x2="26" y2="15.5" stroke="#FACC15" stroke-width="2" stroke-linecap="round"/><line x1="19.2" y1="18" x2="26" y2="23" stroke="#A855F7" stroke-width="2" stroke-linecap="round"/></svg>',
        damage:      '<svg viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="8.5" stroke="#F87171" stroke-width="2"/><path d="M14 2v5M14 21v5M2 14h5M21 14h5" stroke="#F87171" stroke-width="2.2" stroke-linecap="round"/><polygon points="14,9 16.5,12.5 20,14 16.5,15.5 14,19 11.5,15.5 8,14 11.5,12.5" fill="#FEF08A" stroke="#EF4444" stroke-width="1.2"/></svg>',
        rate:        '<svg viewBox="0 0 28 28" fill="none"><path d="M4 9h10l3 2.5-3 2.5H4l2.5-2.5L4 9z" fill="#38BDF8" stroke="#0B0F1A" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 15h11l3.5 2.8-3.5 2.8H9l2.8-2.8L9 15z" fill="#7DD3FC" stroke="#0B0F1A" stroke-width="1.4" stroke-linejoin="round"/><path d="M14 4h8l2.5 2-2.5 2h-8l2-2-2-2z" fill="#BAE6FD" stroke="#0B0F1A" stroke-width="1.2" stroke-linejoin="round"/></svg>',
        range:       '<svg viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="10.5" stroke="#38BDF8" stroke-width="1.7" stroke-dasharray="4 2.5"/><circle cx="14" cy="14" r="6.5" stroke="#7DD3FC" stroke-width="1.7"/><path d="M14 14l7.5-7.5" stroke="#4ADE80" stroke-width="2.2" stroke-linecap="round"/><circle cx="14" cy="14" r="2.6" fill="#4ADE80"/></svg>',
        crit:        '<svg viewBox="0 0 28 28" fill="none"><polygon points="14,3 23,10 20,23 8,23 5,10" fill="#FB923C" fill-opacity="0.2" stroke="#FB923C" stroke-width="2" stroke-linejoin="round"/><path d="M15.5 5.5L9.5 14.5h5l-1.5 8 7-9.5h-5l.5-7.5z" fill="#FDE047" stroke="#0B0F1A" stroke-width="1.4" stroke-linejoin="round"/></svg>',
        frost:       '<svg viewBox="0 0 28 28" fill="none"><path d="M14 3v22M4.5 8.5l19 11M23.5 8.5l-19 11" stroke="#67E8F9" stroke-width="2.2" stroke-linecap="round"/><path d="M11.5 5.5L14 8l2.5-2.5M11.5 22.5L14 20l2.5 2.5M6 12l2.8-.6-.6-2.8M22 16l-2.8.6.6 2.8" stroke="#CFFAFE" stroke-width="1.6" stroke-linecap="round"/><polygon points="14,10.5 17,12.2 17,15.8 14,17.5 11,15.8 11,12.2" fill="#22D3EE" stroke="#ECFEFF" stroke-width="1.2"/></svg>',
        electro:     '<svg viewBox="0 0 28 28" fill="none"><circle cx="14" cy="6.5" r="3.2" fill="#22D3EE" stroke="#ECFEFF" stroke-width="1.5"/><path d="M14 10v13M9.5 14h9M10.5 18h7M8 23h12" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/><path d="M10.5 7L4 11l3 2.5-3.5 4M17.5 7L24 11l-3 2.5 3.5 4" stroke="#FDE047" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        fire:        '<svg viewBox="0 0 28 28" fill="none"><path d="M14 3c4.2 5 7.5 8 7.5 13a7.5 7.5 0 0 1-15 0c0-3 1.5-5.4 3.8-7.6 0 2.4 1.5 3.2 2.4 3.2-.8-3 0-6 1.3-8.6z" fill="#FB923C" fill-opacity="0.35" stroke="#F97316" stroke-width="2" stroke-linejoin="round"/><path d="M14 12.5c1.8 2 3 3.4 3 5.5a3 3 0 0 1-6 0c0-1.4.8-2.6 1.8-3.6 0 1 .6 1.3 1.2-1.9z" fill="#FEF08A"/></svg>',
        toxic:       '<svg viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="9.5" fill="#84CC16" fill-opacity="0.18" stroke="#84CC16" stroke-width="2"/><circle cx="14" cy="14" r="2.6" fill="#0B0F1A" stroke="#BEF264" stroke-width="1.4"/><path d="M14 6.5a7.5 7.5 0 0 1 6.5 3.8L16.5 12.5a3 3 0 0 0-5 0L7.5 10.3A7.5 7.5 0 0 1 14 6.5z" fill="#A3E635"/><path d="M10 19.5l2.2-3.8a3 3 0 0 0 3.6 0l2.2 3.8a7.5 7.5 0 0 1-8 0z" fill="#A3E635"/></svg>',
        aoe:         '<svg viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="10.5" stroke="#FB923C" stroke-width="1.8" stroke-dasharray="3 2.5"/><polygon points="14,5 16.8,10.8 23,11.5 18.2,15.6 19.8,22 14,18.6 8.2,22 9.8,15.6 5,11.5 11.2,10.8" fill="#F97316" stroke="#FEF08A" stroke-width="1.4" stroke-linejoin="round"/></svg>',
        armor:       '<svg viewBox="0 0 28 28" fill="none"><path d="M14 3l8.5 3.6v6c0 5.4-3.6 9.4-8.5 11.2-4.9-1.8-8.5-5.8-8.5-11.2v-6L14 3z" fill="#F87171" fill-opacity="0.2" stroke="#F87171" stroke-width="2"/><path d="M10 8l5 5-3.5 3.5 5 5" stroke="#FDE047" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        coin:        SVG_COIN,
        drone:       '<svg viewBox="0 0 28 28" fill="none"><polygon points="14,4 24,14 14,24 4,14" fill="#F43F5E" fill-opacity="0.25" stroke="#FB7185" stroke-width="2"/><circle cx="14" cy="14" r="4" fill="#FDE047" stroke="#0B0F1A" stroke-width="1.5"/><path d="M6 6l4 4M22 6l-4 4M6 22l4-4M22 22l-4-4" stroke="#FDA4AF" stroke-width="1.8" stroke-linecap="round"/></svg>',
        barracks:    '<svg viewBox="0 0 28 28" fill="none"><path d="M14 3l8 3.5v6c0 5-3.4 8.8-8 10.5-4.6-1.7-8-5.5-8-10.5v-6L14 3z" fill="#A78BFA" fill-opacity="0.25" stroke="#A78BFA" stroke-width="2"/><path d="M10 17l8-8M18 17l-8-8" stroke="#EDE9FE" stroke-width="2.2" stroke-linecap="round"/></svg>',
        support:     '<svg viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="9.5" stroke="#FBBF24" stroke-width="1.8" stroke-dasharray="4 2"/><path d="M14 7v14M7 14h14" stroke="#FDE047" stroke-width="2.8" stroke-linecap="round"/></svg>'
    };
    return map[key] || map.damage;
}
