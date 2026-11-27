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
    const icons = {
        cannon: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#60a5fa" stroke-width="2.5"/><rect x="20" y="19" width="22" height="10" rx="3" fill="#60a5fa"/><circle cx="22" cy="24" r="9" fill="#3b82f6" stroke="#bfdbfe" stroke-width="2"/></svg>',
        gatling: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#fbbf24" stroke-width="2.5"/><rect x="20" y="15" width="21" height="5" rx="2" fill="#fbbf24"/><rect x="20" y="28" width="21" height="5" rx="2" fill="#fbbf24"/><circle cx="21" cy="24" r="9" fill="#d97706" stroke="#fde68a" stroke-width="2"/></svg>',
        frost: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/><polygon points="24,10 36,17 36,31 24,38 12,31 12,17" fill="#0284c7" stroke="#7dd3fc" stroke-width="2"/><polygon points="24,16 30,24 24,32 18,24" fill="#e0f2fe"/></svg>',
        generator: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#34d399" stroke-width="2.5"/><circle cx="24" cy="24" r="11" stroke="#34d399" stroke-width="3" stroke-dasharray="48 16"/><path d="M25 14l-7 11h6l-1 9 7-11h-6l1-9z" fill="#6ee7b7"/></svg>',
        sniper: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#93c5fd" stroke-width="2.5"/><rect x="16" y="21.5" width="27" height="5" rx="2" fill="#93c5fd"/><circle cx="19" cy="24" r="7.5" fill="#1d4ed8" stroke="#dbeafe" stroke-width="2"/><circle cx="31" cy="17" r="3" stroke="#fbbf24" stroke-width="1.8"/></svg>',
        flamethrower: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#fb923c" stroke-width="2.5"/><rect x="13" y="17" width="14" height="14" rx="4" fill="#9a3412" stroke="#fdba74" stroke-width="2"/><path d="M27 20h10l4 4-4 4H27z" fill="#f97316"/><path d="M34 19c4 2 6 4 6 5s-2 3-6 5c1-2 1-4 0-5 1-1 1-3 0-5z" fill="#fef08a"/></svg>',
        barracks: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#a78bfa" stroke-width="2.5"/><rect x="13" y="14" width="22" height="20" rx="3" fill="#7c3aed" stroke="#ddd6fe" stroke-width="2"/><path d="M19 30l10-12M29 30L19 18" stroke="#f5f3ff" stroke-width="2.5" stroke-linecap="round"/></svg>',
        mortar: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#fb923c" stroke-width="2.5"/><circle cx="22" cy="26" r="11" fill="#9a3412" stroke="#fdba74" stroke-width="2"/><rect x="20" y="13" width="16" height="12" rx="4" transform="rotate(-24 24 24)" fill="#fb923c"/></svg>',
        toxic: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#84cc16" stroke-width="2.5"/><circle cx="24" cy="24" r="10" fill="#3f6212" stroke="#bef264" stroke-width="2"/><circle cx="20" cy="21" r="3" fill="#a3e635"/><circle cx="28" cy="22" r="2.5" fill="#a3e635"/><circle cx="24" cy="29" r="3" fill="#d9f99d"/></svg>',
        inferno: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#f87171" stroke-width="2.5"/><path d="M24 11c5 6 10 10 10 17a10 10 0 0 1-20 0c0-4 2-7 5-10 0 3 2 4 3 4-1-4 0-8 2-11z" fill="#ef4444" stroke="#fca5a5" stroke-width="1.8"/><circle cx="24" cy="29" r="4" fill="#fef08a"/></svg>',
        tesla: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#22d3ee" stroke-width="2.5"/><circle cx="24" cy="24" r="11" stroke="#22d3ee" stroke-width="2.2"/><circle cx="24" cy="24" r="6" fill="#cffafe"/><path d="M24 8v5M24 35v5M8 24h5M35 24h5" stroke="#67e8f9" stroke-width="2" stroke-linecap="round"/></svg>',
        emp: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/><circle cx="24" cy="24" r="12" stroke="#38bdf8" stroke-width="2" stroke-dasharray="5 3"/><circle cx="24" cy="24" r="7" fill="#0369a1" stroke="#bae6fd" stroke-width="2"/><path d="M25 18l-5 6h4l-1 6 5-6h-4l1-6z" fill="#fde047"/></svg>',
        missile: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#fb7185" stroke-width="2.5"/><rect x="13" y="13" width="22" height="9" rx="4.5" fill="#be123c" stroke="#fda4af" stroke-width="1.8"/><rect x="13" y="26" width="22" height="9" rx="4.5" fill="#be123c" stroke="#fda4af" stroke-width="1.8"/><circle cx="31" cy="17.5" r="2.2" fill="#fef08a"/><circle cx="31" cy="30.5" r="2.2" fill="#fef08a"/></svg>',
        cryobeam: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#67e8f9" stroke-width="2.5"/><path d="M24 10v28M12 17l24 14M36 17L12 31" stroke="#67e8f9" stroke-width="2.5" stroke-linecap="round"/><circle cx="24" cy="24" r="6" fill="#0891b2" stroke="#ecfeff" stroke-width="2"/></svg>',
        beacon: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5"/><circle cx="24" cy="24" r="12" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="4 3"/><polygon points="24,13 33,24 24,35 15,24" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.8"/><circle cx="24" cy="24" r="4" fill="#fffbeb"/></svg>',
        prism: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#e879f9" stroke-width="2.5"/><polygon points="24,9 38,24 24,39 10,24" fill="#c026d3" stroke="#f5d0fe" stroke-width="2"/><polygon points="24,16 31,24 24,32 17,24" fill="#fdf4ff"/></svg>',
        railgun: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/><rect x="13" y="16" width="28" height="4.5" rx="2" fill="#0284c7" stroke="#bae6fd" stroke-width="1.2"/><rect x="13" y="27.5" width="28" height="4.5" rx="2" fill="#0284c7" stroke="#bae6fd" stroke-width="1.2"/><rect x="16" y="22.5" width="24" height="3" rx="1.5" fill="#e0f2fe"/><circle cx="17" cy="24" r="5" fill="#38bdf8"/></svg>',
        orbital: '<svg viewBox="0 0 48 48" fill="none"><polygon points="15,6 33,6 42,15 42,33 33,42 15,42 6,33 6,15" fill="#1e293b" stroke="#f43f5e" stroke-width="2.5"/><circle cx="24" cy="24" r="11" stroke="#fb7185" stroke-width="2.2"/><path d="M24 10v28M10 24h28" stroke="#fda4af" stroke-width="1.8"/><circle cx="24" cy="24" r="5" fill="#f43f5e" stroke="#fff1f2" stroke-width="1.8"/></svg>'
    };
    return icons[id] || icons.cannon;
}

export const SVG_GEAR = '<svg viewBox="0 0 28 28" fill="none"><path d="M12.1 2.6h3.8l.7 2.8c.7.2 1.4.5 2 .9l2.6-1.4 2.7 2.7-1.4 2.6c.4.6.7 1.3.9 2l2.8.7v3.8l-2.8.7c-.2.7-.5 1.4-.9 2l1.4 2.6-2.7 2.7-2.6-1.4c-.6.4-1.3.7-2 .9l-.7 2.8h-3.8l-.7-2.8c-.7-.2-1.4-.5-2-.9l-2.6 1.4-2.7-2.7 1.4-2.6c-.4-.6-.7-1.3-.9-2l-2.8-.7v-3.8l2.8-.7c.2-.7.5-1.4.9-2L4.1 7.6l2.7-2.7 2.6 1.4c.6-.4 1.3-.7 2-.9l.7-2.8z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.5" stroke-linejoin="round"/><circle cx="14" cy="14" r="6" fill="#0f172a" stroke="#bae6fd" stroke-width="1.6"/><circle cx="14" cy="14" r="2.7" fill="#fbbf24"/></svg>';

export const SVG_KEY = '<svg viewBox="0 0 28 28" fill="none"><circle cx="9.5" cy="14" r="6.2" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/><circle cx="9.5" cy="14" r="2.6" fill="#fef3c7" stroke="#b45309" stroke-width="1.2"/><path d="M15.2 12h10.2l1.2 2-1.2 2H23v2.5h-2.6V16h-2v2h-2.4v-2h-.8z" fill="#fbbf24" stroke="#78350f" stroke-width="1.3" stroke-linejoin="round"/><path d="M7.5 10.6a3.8 3.8 0 0 1 4-.5" stroke="#fffbeb" stroke-width="1.3" stroke-linecap="round"/></svg>';

export const SVG_GEM = '<svg viewBox="0 0 28 28" fill="none"><polygon points="8.5,4.2 19.5,4.2 25.2,11 14,24.8 2.8,11" fill="#38bdf8" stroke="#1e3a8a" stroke-width="1.5" stroke-linejoin="round"/><polygon points="8.5,4.2 19.5,4.2 17.5,11 10.5,11" fill="#e0f2fe" opacity="0.85"/><polygon points="10.5,11 17.5,11 14,24.8" fill="#6366f1" opacity="0.72"/><polygon points="2.8,11 10.5,11 14,24.8" fill="#0284c7" opacity="0.55"/><path d="M2.8 11h22.4" stroke="#bae6fd" stroke-width="1.2"/></svg>';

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
        ? `<circle cx="14" cy="14" r="12" stroke="#67e8f9" stroke-width="1.4" stroke-dasharray="3 2" opacity="0.85"/>`
        : '';
    let body = '';
    if (def.shape === 'tri') {
        body = `<polygon points="23,14 7,6 10,14 7,22" fill="${c}" stroke="#fff" stroke-opacity="0.45" stroke-width="1.3" stroke-linejoin="round"/>`;
    } else if (def.shape === 'hex') {
        body = `<polygon points="14,4 22,8.5 22,19.5 14,24 6,19.5 6,8.5" fill="${c}" stroke="#fff" stroke-opacity="0.45" stroke-width="1.4" stroke-linejoin="round"/>`;
    } else if (def.shape === 'diamond') {
        body = `<polygon points="14,4 23,14 14,24 5,14" fill="${c}" stroke="#fff" stroke-opacity="0.45" stroke-width="1.4" stroke-linejoin="round"/>`;
    } else if (def.shape === 'oct') {
        body = `<polygon points="10,4 18,4 24,10 24,18 18,24 10,24 4,18 4,10" fill="${c}" stroke="#fef08a" stroke-width="1.8" stroke-linejoin="round"/><circle cx="14" cy="14" r="4" fill="#0f172a" stroke="#fff" stroke-width="1.2"/>`;
    } else {
        body = `<circle cx="14" cy="14" r="8.5" fill="${c}" stroke="#fff" stroke-opacity="0.45" stroke-width="1.4"/>`;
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
