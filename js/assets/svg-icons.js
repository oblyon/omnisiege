/* --- ICONE SVG VETTORIALI CUSTOM (TEMA SUPERCELL / CLASH GLOSSY 3D) --- */
export const SVG_SPEAKER_ON = '<svg viewBox="0 0 32 32" fill="none"><path d="M15.2 6.4L8.4 11.8H4.2a2 2 0 0 0-2 2v5.4a2 2 0 0 0 2 2h4.2l6.8 5.4a1.4 1.4 0 0 0 2.3-1.1V7.5a1.4 1.4 0 0 0-2.3-1.1z" fill="#0B0F1A" transform="translate(0 1.8)"/><path d="M15.2 5.4L8.4 10.8H4.2a2 2 0 0 0-2 2v5.4a2 2 0 0 0 2 2h4.2l6.8 5.4a1.4 1.4 0 0 0 2.3-1.1V6.5a1.4 1.4 0 0 0-2.3-1.1z" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M5.4 13h3.2l4.6-3.4" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.9"/><path d="M21 11a6.4 6.4 0 0 1 0 9M25 7.4a11.4 11.4 0 0 1 0 16.2" stroke="#0B0F1A" stroke-width="4.6" stroke-linecap="round"/><path d="M21 11a6.4 6.4 0 0 1 0 9M25 7.4a11.4 11.4 0 0 1 0 16.2" stroke="url(#gGold)" stroke-width="2.4" stroke-linecap="round"/></svg>';
export const SVG_SPEAKER_OFF = '<svg viewBox="0 0 32 32" fill="none"><path d="M15.2 6.4L8.4 11.8H4.2a2 2 0 0 0-2 2v5.4a2 2 0 0 0 2 2h4.2l6.8 5.4a1.4 1.4 0 0 0 2.3-1.1V7.5a1.4 1.4 0 0 0-2.3-1.1z" fill="#0B0F1A" transform="translate(0 1.8)"/><path d="M15.2 5.4L8.4 10.8H4.2a2 2 0 0 0-2 2v5.4a2 2 0 0 0 2 2h4.2l6.8 5.4a1.4 1.4 0 0 0 2.3-1.1V6.5a1.4 1.4 0 0 0-2.3-1.1z" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M20.6 11.4l7.6 8.2M28.2 11.4l-7.6 8.2" stroke="#0B0F1A" stroke-width="5.2" stroke-linecap="round"/><path d="M20.6 11.4l7.6 8.2M28.2 11.4l-7.6 8.2" stroke="url(#gRed)" stroke-width="2.6" stroke-linecap="round"/></svg>';

export function getChestSvg(variant = 'wood', opened = false) {
    const palettes = {
        wood:       { body: '#5C3A21', body2: '#8B5A2B', lid: '#A06938', lidHi: '#D4A373', trim: '#94A3B8', trimDark: '#475569', glow: '#CBD5E1', gem: '#94A3B8', gemHi: '#F1F5F9' },
        reinforced: { body: '#334155', body2: '#475569', lid: '#64748B', lidHi: '#CBD5E1', trim: '#38BDF8', trimDark: '#0369A1', glow: '#38BDF8', gem: '#38BDF8', gemHi: '#E0F2FE' },
        gold:       { body: '#854D0E', body2: '#CA8A04', lid: '#EAB308', lidHi: '#FEF08A', trim: '#FEF9C3', trimDark: '#A16207', glow: '#FDE047', gem: '#38BDF8', gemHi: '#ECFEFF' },
        royal:      { body: '#581C87', body2: '#7E22CE', lid: '#9333EA', lidHi: '#E9D5FF', trim: '#FACC15', trimDark: '#B45309', glow: '#F59E0B', gem: '#F43F5E', gemHi: '#FFE4E6' },
        diamond:    { body: '#0C4A6E', body2: '#0284C7', lid: '#0EA5E9', lidHi: '#BAE6FD', trim: '#E0F2FE', trimDark: '#0369A1', glow: '#38BDF8', gem: '#22D3EE', gemHi: '#FFFFFF' },
        astral:     { body: '#3B0764', body2: '#6D28D9', lid: '#A855F7', lidHi: '#F5D0FE', trim: '#22D3EE', trimDark: '#0E7490', glow: '#E879F9', gem: '#FDE047', gemHi: '#FFFFFF' },
        // Alias retrocompatibilità
        bronze:     { body: '#5C3A21', body2: '#8B5A2B', lid: '#A06938', lidHi: '#D4A373', trim: '#94A3B8', trimDark: '#475569', glow: '#CBD5E1', gem: '#94A3B8', gemHi: '#F1F5F9' },
        crystal:    { body: '#0C4A6E', body2: '#0284C7', lid: '#0EA5E9', lidHi: '#BAE6FD', trim: '#E0F2FE', trimDark: '#0369A1', glow: '#38BDF8', gem: '#22D3EE', gemHi: '#FFFFFF' },
        mythic:     { body: '#581C87', body2: '#7E22CE', lid: '#9333EA', lidHi: '#E9D5FF', trim: '#FACC15', trimDark: '#B45309', glow: '#F59E0B', gem: '#F43F5E', gemHi: '#FFE4E6' },
        celestial:  { body: '#3B0764', body2: '#6D28D9', lid: '#A855F7', lidHi: '#F5D0FE', trim: '#22D3EE', trimDark: '#0E7490', glow: '#E879F9', gem: '#FDE047', gemHi: '#FFFFFF' }
    };
    const p = palettes[variant] || palettes.wood;
    const lidTransform = opened ? 'translate(0,-14) rotate(-14 60 36)' : 'translate(0,0)';
    const innerGlow = opened
        ? `<ellipse cx="60" cy="46" rx="38" ry="13" fill="${p.glow}" opacity="0.9"/><ellipse cx="60" cy="46" rx="24" ry="7" fill="#FFFFFF" opacity="0.75"/>`
        : '';
    return `
        <svg viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg" overflow="visible">
            <ellipse cx="60" cy="91" rx="46" ry="7.5" fill="#020617" opacity="0.68"/>
            <!-- Base cassa 3D con contorno #0B0F1A -->
            <rect x="14" y="43" width="92" height="45" rx="10" fill="${p.body}" stroke="#0B0F1A" stroke-width="4"/>
            <rect x="16" y="45" width="88" height="41" rx="8.5" fill="${p.body}" stroke="${p.trim}" stroke-width="2.2"/>
            <rect x="21" y="49" width="78" height="33" rx="5.5" fill="${p.body2}" opacity="0.72"/>
            <path d="M22 79h76" stroke="#0B0F1A" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round"/>
            <!-- Bande metalliche verticali + rivetti -->
            <rect x="28" y="44" width="11" height="43" fill="${p.trim}" stroke="#0B0F1A" stroke-width="1.8"/>
            <rect x="81" y="44" width="11" height="43" fill="${p.trim}" stroke="#0B0F1A" stroke-width="1.8"/>
            <circle cx="33.5" cy="52" r="1.8" fill="${p.trimDark}"/><circle cx="33.5" cy="79" r="1.8" fill="${p.trimDark}"/>
            <circle cx="86.5" cy="52" r="1.8" fill="${p.trimDark}"/><circle cx="86.5" cy="79" r="1.8" fill="${p.trimDark}"/>
            <!-- Piedini angolari corazzati -->
            <path d="M14 78h11v10H18a4 4 0 0 1-4-4v-6zM95 78h11v6a4 4 0 0 1-4 4h-7V78z" fill="${p.trim}" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/>
            <!-- Bagliore fessura -->
            <rect class="chest-seam-glow" x="17" y="41" width="86" height="6.5" rx="3.2" fill="${p.glow}" opacity="${opened ? '0.96' : '0'}"/>
            ${innerGlow}
            <!-- Coperchio bombato 3D -->
            <g class="chest-lid-group" transform="${lidTransform}">
                <path d="M12 45 C12 20, 25 14, 60 14 C95 14, 108 20, 108 45 Z" fill="${p.lid}" stroke="#0B0F1A" stroke-width="4" stroke-linejoin="round"/>
                <path d="M14 44 C14 21.5, 26 16, 60 16 C94 16, 106 21.5, 106 44 Z" fill="${p.lid}" stroke="${p.trim}" stroke-width="2.2"/>
                <path d="M21 31 C26 21, 40 18.5, 60 18.5 C80 18.5, 94 21, 99 31 Z" fill="${p.lidHi}" opacity="0.32"/>
                <!-- Bande coperchio -->
                <path d="M28 44 C28 23, 32.5 16.5, 39 16.5 L39 44 Z" fill="${p.trim}" stroke="#0B0F1A" stroke-width="1.8"/>
                <path d="M81 44 L81 16.5 C87.5 16.5, 92 23, 92 44 Z" fill="${p.trim}" stroke="#0B0F1A" stroke-width="1.8"/>
                <!-- Riflesso speculare -->
                <path d="M24 25.5 Q60 19.5 96 25.5" stroke="#FFFFFF" stroke-opacity="0.58" stroke-width="2.6" stroke-linecap="round"/>
                <!-- Serratura con gemma sfaccettata -->
                <polygon points="60,34 72,41 70,56 50,56 48,41" fill="#0F172A" stroke="#0B0F1A" stroke-width="3.2" stroke-linejoin="round"/>
                <polygon points="60,35.5 70.5,41.5 68.8,54.5 51.2,54.5 49.5,41.5" fill="#1E293B" stroke="${p.trim}" stroke-width="2"/>
                <polygon points="60,39 66.5,45.5 60,52 53.5,45.5" fill="${p.gem}" stroke="#0B0F1A" stroke-width="1.4"/>
                <polygon points="60,39 66.5,45.5 60,45.5" fill="${p.gemHi}" opacity="0.85"/>
            </g>
        </svg>
    `;
}

export function getTowerSvg(id, starTier = 1) {
    const lv = Math.max(1, Math.min(5, Number(starTier) || 1));
    const tierStroke = lv === 5 ? '#fde047' : (lv === 4 ? '#38bdf8' : (lv === 3 ? '#fbbf24' : (lv === 2 ? '#cbd5e1' : null)));
    const base = (stroke) => {
        const rim = tierStroke || stroke;
        // Anello energetico 5★ e aura 3★-4★ centrati ESATTAMENTE sul centro geometrico (24, 24)
        const aura = lv >= 5
            ? `<circle cx="24" cy="24" r="22.4" fill="#e879f9" fill-opacity="0.16" stroke="#f0abfc" stroke-width="1.5" stroke-dasharray="4.5 2.5"/><circle cx="24" cy="24" r="19.6" fill="none" stroke="#fde047" stroke-opacity="0.65" stroke-width="1.1"/>`
            : (lv === 4
                ? `<circle cx="24" cy="24" r="21.8" fill="#38bdf8" fill-opacity="0.14" stroke="#7dd3fc" stroke-width="1.2" stroke-dasharray="5 3"/>`
                : (lv === 3 ? `<circle cx="24" cy="24" r="21.2" fill="#fbbf24" fill-opacity="0.11"/>` : ''));
        // 3★+: 4 Stabilizzatori idraulici/meccanici angolari sulla base
        const stabilizers = lv >= 3
            ? `<circle cx="9.2" cy="11.2" r="3.4" fill="#1e293b" stroke="${rim}" stroke-width="1.2"/><circle cx="9.2" cy="11.2" r="1.2" fill="${rim}"/><circle cx="38.8" cy="11.2" r="3.4" fill="#1e293b" stroke="${rim}" stroke-width="1.2"/><circle cx="38.8" cy="11.2" r="1.2" fill="${rim}"/><circle cx="9.2" cy="36.8" r="3.4" fill="#1e293b" stroke="${rim}" stroke-width="1.2"/><circle cx="9.2" cy="36.8" r="1.2" fill="${rim}"/><circle cx="38.8" cy="36.8" r="3.4" fill="#1e293b" stroke="${rim}" stroke-width="1.2"/><circle cx="38.8" cy="36.8" r="1.2" fill="${rim}"/>`
            : '';
        // 3★+: Secondo gradino rialzato 3D sulla piattaforma
        const step2 = lv >= 3
            ? `<polygon points="16.8,9.2 31.2,9.2 38.8,16.8 38.8,29.2 31.2,36.8 16.8,36.8 9.2,29.2 9.2,16.8" fill="${lv === 5 ? '#1e1638' : '#16233d'}" stroke="${lv === 5 ? '#e879f9' : rim}" stroke-width="1.2"/>`
            : '';
        // 4★+: Nucleo energetico pulsante sul perimetro base
        const baseCore = lv >= 4
            ? `<circle cx="24" cy="23" r="13.8" fill="none" stroke="${lv === 5 ? '#fde047' : '#38bdf8'}" stroke-width="1.5" stroke-dasharray="3.5 3.5"/>`
            : '';
        const brackets = lv >= 2
            ? `<path d="M9.5 13.5L14.5 8.5M38.5 13.5L33.5 8.5M9.5 32.5L14.5 37.5M38.5 32.5L33.5 37.5" stroke="${rim}" stroke-width="2" stroke-linecap="round"/>`
            : '';
        return `${aura}${stabilizers}
            <ellipse cx="24.5" cy="43.5" rx="18.5" ry="4.0" fill="#020617" opacity="0.62"/>
            <polygon points="15.5,10 32.5,10 42.5,20 42.5,35.5 32.5,45 15.5,45 5.5,35.5 5.5,20" fill="#070c18" stroke="#04070f" stroke-width="1.4"/>
            <polygon points="16,38.5 32,38.5 41.5,29.5 41.5,34.8 32,43.8 16,43.8 6.5,34.8 6.5,29.5" fill="${lv === 5 ? '#26203d' : '#101a32'}"/>
            <polygon points="16,5.5 32,5.5 41.5,15 41.5,30.5 32,40 16,40 6.5,30.5 6.5,15" fill="${lv === 5 ? '#3b2461' : '#233454'}" stroke="${rim}" stroke-width="${lv >= 4 ? 2.6 : 2.2}" stroke-linejoin="round"/>
            <path d="M8.5 15.5L16.5 7.5h15l8 8" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.4" stroke-linecap="round"/>
            ${step2}
            <polygon points="18,9.5 30,9.5 37.5,17 37.5,28.5 30,36 18,36 10.5,28.5 10.5,17" fill="#0d1629" stroke="#94a3b8" stroke-opacity="0.26" stroke-width="1"/>
            ${baseCore}
            <circle cx="24" cy="24.5" r="10.8" fill="#060b16"/>
            <circle cx="24" cy="22.8" r="10.8" fill="#16233d" stroke="${lv >= 5 ? '#fde047' : '#334155'}" stroke-width="1.2"/>
            ${brackets}
            <circle cx="13.5" cy="12.5" r="1.4" fill="${lv >= 2 ? rim : '#94a3b8'}" opacity="0.85"/>
            <circle cx="34.5" cy="12.5" r="1.4" fill="${lv >= 2 ? rim : '#94a3b8'}" opacity="0.85"/>
            <circle cx="13.5" cy="33.5" r="1.4" fill="${lv >= 2 ? rim : '#94a3b8'}" opacity="0.85"/>
            <circle cx="34.5" cy="33.5" r="1.4" fill="${lv >= 2 ? rim : '#94a3b8'}" opacity="0.85"/>`;
    };
    // Evoluzione 3D sul CORPO SUPERIORE della torretta stessa (spalle corazzate 2★, doppie canne + mirino 3★, condensatori + reattore dorsale 4★, corazza dorata + satelliti centrati 5★)
    const turretEvo = (stroke) => {
        const rim = tierStroke || stroke;
        let out = '';
        if (lv >= 2) {
            out += `<rect x="13" y="10.5" width="11" height="3.6" rx="1.4" fill="#1e293b" stroke="${rim}" stroke-width="1.2"/><rect x="13" y="33.9" width="11" height="3.6" rx="1.4" fill="#1e293b" stroke="${rim}" stroke-width="1.2"/>`;
        }
        if (lv >= 3) {
            out += `<rect x="25.5" y="10.8" width="13.5" height="3.2" rx="1.1" fill="#0f172a" stroke="${rim}" stroke-width="1.1"/><rect x="25.5" y="34.0" width="13.5" height="3.2" rx="1.1" fill="#0f172a" stroke="${rim}" stroke-width="1.1"/><circle cx="25.5" cy="15.2" r="2.4" fill="#0b1120" stroke="${rim}" stroke-width="1"/><circle cx="26.2" cy="15.2" r="1.1" fill="${lv >= 5 ? '#fde047' : '#f43f5e'}"/>`;
        }
        if (lv >= 4) {
            const col = lv === 5 ? '#e879f9' : '#38bdf8';
            out += `<rect x="9.5" y="8.8" width="8.5" height="4.0" rx="1.6" fill="#0f172a" stroke="${col}" stroke-width="1.2"/><rect x="11.2" y="10.0" width="5.2" height="1.6" rx="0.8" fill="${col}"/><rect x="9.5" y="35.2" width="8.5" height="4.0" rx="1.6" fill="#0f172a" stroke="${col}" stroke-width="1.2"/><rect x="11.2" y="36.4" width="5.2" height="1.6" rx="0.8" fill="${col}"/><circle cx="12.5" cy="24" r="4.2" fill="#0f172a" stroke="${lv === 5 ? '#fde047' : '#38bdf8'}" stroke-width="1.3"/><circle cx="12.5" cy="24" r="2.0" fill="${lv === 5 ? '#fde047' : '#7dd3fc'}"/>`;
        }
        if (lv === 5) {
            out += `<path d="M16 15.5L27 18.5V29.5L16 32.5" fill="none" stroke="#fde047" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`;
        }
        return out;
    };
    // Satelliti orbitali 5★ e schegge 4★ disposti simmetricamente attorno al centro esatto (24, 24)
    const evoTop = lv === 5
        ? `<circle cx="24" cy="3.6" r="3.2" fill="#1e293b" stroke="#fde047" stroke-width="1.3"/><circle cx="24" cy="3.6" r="1.2" fill="#ffffff"/><circle cx="6.3" cy="34.2" r="3.2" fill="#1e293b" stroke="#22d3ee" stroke-width="1.3"/><circle cx="6.3" cy="34.2" r="1.2" fill="#ffffff"/><circle cx="41.7" cy="34.2" r="3.2" fill="#1e293b" stroke="#e879f9" stroke-width="1.3"/><circle cx="41.7" cy="34.2" r="1.2" fill="#ffffff"/>`
        : (lv === 4
            ? `<polygon points="24,2.8 26,5.6 24,8.2 22,5.6" fill="#7dd3fc"/><polygon points="24,39.8 26,42.4 24,45.2 22,42.4" fill="#7dd3fc"/>`
            : '');
    const wrap25D = (stroke, headSvg) => `<svg viewBox="0 0 48 48" fill="none">${base(stroke)}<g transform="translate(0 1.4)" opacity="0.48" style="filter:brightness(0.14)">${turretEvo(stroke)}${headSvg}</g><g transform="translate(0 -1.2)">${turretEvo(stroke)}${headSvg}</g>${evoTop}</svg>`;
    const heads = {
        cannon: ['#60a5fa', `<rect x="21" y="18" width="20" height="12" rx="2.5" fill="#1d4ed8"/><rect x="22" y="20.5" width="18" height="7" rx="1.5" fill="#60a5fa"/><rect x="37" y="18.5" width="4" height="11" rx="1" fill="#bfdbfe"/><circle cx="21" cy="24" r="9.5" fill="#2563eb" stroke="#93c5fd" stroke-width="1.8"/><circle cx="20" cy="23" r="3.2" fill="#dbeafe"/>`],
        gatling: ['#fbbf24', `<rect x="21" y="14" width="20" height="6" rx="1.8" fill="#92400e"/><rect x="21" y="28" width="20" height="6" rx="1.8" fill="#92400e"/><rect x="22" y="15.5" width="19" height="3" rx="1" fill="#fbbf24"/><rect x="22" y="29.5" width="19" height="3" rx="1" fill="#fbbf24"/><rect x="34" y="14" width="3" height="20" fill="#64748b"/><rect x="13" y="15" width="15" height="18" rx="4" fill="#d97706" stroke="#fde68a" stroke-width="1.6"/><rect x="17" y="19" width="6" height="10" rx="1.5" fill="#fef3c7"/>`],
        frost: ['#38bdf8', `<polygon points="24,9 36,16 36,32 24,39 12,32 12,16" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.8"/><polygon points="24,13 33,24 24,35 15,24" fill="#38bdf8"/><polygon points="24,17 29,24 24,31 19,24" fill="#e0f2fe"/>`],
        generator: ['#34d399', `<circle cx="24" cy="24" r="12" stroke="#34d399" stroke-opacity="0.28" stroke-width="3"/><circle cx="24" cy="24" r="12" stroke="#34d399" stroke-width="3" stroke-dasharray="52 24" stroke-linecap="round"/><circle cx="24" cy="24" r="7.5" fill="#059669" stroke="#a7f3d0" stroke-width="1.6"/><path d="M25 17l-5 8h4l-1 6 5-8h-4l1-6z" fill="#ecfdf5"/>`],
        pulse: ['#10b981', `<circle cx="24" cy="24" r="13" stroke="#10b981" stroke-width="2" stroke-dasharray="6 3"/><circle cx="24" cy="24" r="8.5" fill="#065f46" stroke="#34d399" stroke-width="2"/><circle cx="24" cy="24" r="4" fill="#a7f3d0"/>`],
        ballista: ['#34d399', `<path d="M16 11 Q26 24 16 37" stroke="#10b981" stroke-width="3.2" stroke-linecap="round"/><line x1="16" y1="12" x2="12" y2="24" stroke="#a7f3d0" stroke-width="1.4"/><line x1="16" y1="36" x2="12" y2="24" stroke="#a7f3d0" stroke-width="1.4"/><rect x="11" y="21.5" width="28" height="5" rx="2" fill="#059669" stroke="#6ee7b7" stroke-width="1.4"/><polygon points="42,24 35,19.5 35,28.5" fill="#ecfdf5"/>`],
        sniper: ['#93c5fd', `<rect x="17" y="21" width="26" height="6" rx="2" fill="#1d4ed8"/><rect x="18" y="22.5" width="24" height="3" rx="1" fill="#93c5fd"/><circle cx="19" cy="24" r="8" fill="#1d4ed8" stroke="#dbeafe" stroke-width="1.8"/><circle cx="31" cy="17" r="3.2" fill="#0f172a" stroke="#fbbf24" stroke-width="1.6"/>`],
        flamethrower: ['#fb923c', `<rect x="12" y="16" width="15" height="16" rx="4" fill="#9a3412" stroke="#fdba74" stroke-width="1.8"/><path d="M26 19.5h11l4 4.5-4 4.5H26z" fill="#f97316"/><path d="M33 19c4 2 6 4 6 5s-2 3-6 5c1-2 1-4 0-5 1-1 1-3 0-5z" fill="#fef08a"/>`],
        barracks: ['#a78bfa', `<rect x="13" y="13" width="22" height="22" rx="3.5" fill="#5b21b6" stroke="#c4b5fd" stroke-width="1.8"/><rect x="12" y="12" width="6" height="5" rx="1" fill="#a78bfa"/><rect x="30" y="12" width="6" height="5" rx="1" fill="#a78bfa"/><rect x="12" y="31" width="6" height="5" rx="1" fill="#a78bfa"/><rect x="30" y="31" width="6" height="5" rx="1" fill="#a78bfa"/><path d="M24 16l6 2.8v4.8c0 3.8-2.6 6.4-6 8-3.4-1.6-6-4.2-6-8v-4.8L24 16z" fill="#f5f3ff"/>`],
        mortar: ['#fb923c', `<circle cx="22" cy="26" r="11" fill="#7c2d12" stroke="#fdba74" stroke-width="1.8"/><rect x="18" y="13" width="16" height="14" rx="4" transform="rotate(-24 24 24)" fill="#ea580c"/><rect x="20" y="15" width="12" height="10" rx="3" transform="rotate(-24 24 24)" fill="#fb923c"/><circle cx="29" cy="18" r="4.8" fill="#1c1917" stroke="#fed7aa" stroke-width="1.5"/>`],
        toxic: ['#84cc16', `<rect x="26" y="20" width="14" height="8" rx="2" fill="#4d7c0f"/><rect x="28" y="22" width="11" height="4" rx="1" fill="#a3e635"/><circle cx="22" cy="24" r="10.5" fill="#365314" stroke="#bef264" stroke-width="1.8"/><circle cx="19" cy="21" r="3" fill="#a3e635"/><circle cx="25" cy="22" r="2.2" fill="#a3e635"/><circle cx="22" cy="28" r="2.6" fill="#ecfccb"/>`],
        inferno: ['#f87171', `<polygon points="24,11 35,17.5 35,30.5 24,37 13,30.5 13,17.5" fill="#991b1b" stroke="#fca5a5" stroke-width="1.6"/><path d="M24 13c4.5 5 8.5 8.5 8.5 14a8.5 8.5 0 0 1-17 0c0-3.5 1.8-6 4.2-8.5 0 2.5 1.5 3.4 2.4 3.4-.8-3.4 0-6.5 1.9-8.9z" fill="#ef4444" stroke="#fca5a5" stroke-width="1.4"/><circle cx="24" cy="28" r="3.8" fill="#fef08a"/>`],
        tesla: ['#22d3ee', `<circle cx="24" cy="24" r="12" stroke="#0891b2" stroke-width="2.6"/><circle cx="24" cy="24" r="8.2" stroke="#22d3ee" stroke-width="2"/><circle cx="24" cy="24" r="5.2" fill="#cffafe"/><path d="M24 9l1.8 4.2M24 39l-1.8-4.2M9 24l4.2-1.8M39 24l-4.2 1.8" stroke="#67e8f9" stroke-width="1.8" stroke-linecap="round"/>`],
        emp: ['#38bdf8', `<circle cx="24" cy="24" r="12" stroke="#38bdf8" stroke-width="2" stroke-dasharray="5 3"/><circle cx="24" cy="24" r="7.5" fill="#0369a1" stroke="#bae6fd" stroke-width="1.8"/><path d="M25 17.5l-5 6.5h4l-1 6.5 5-6.5h-4l1-6.5z" fill="#fde047"/>`],
        missile: ['#fb7185', `<rect x="13" y="13" width="22" height="9" rx="4.5" fill="#be123c" stroke="#fda4af" stroke-width="1.6"/><rect x="13" y="26" width="22" height="9" rx="4.5" fill="#be123c" stroke="#fda4af" stroke-width="1.6"/><circle cx="31" cy="17.5" r="2.3" fill="#fef08a"/><circle cx="31" cy="30.5" r="2.3" fill="#fef08a"/>`],
        cryobeam: ['#67e8f9', `<path d="M24 10v28M12 17l24 14M36 17L12 31" stroke="#67e8f9" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="24" r="6.5" fill="#0891b2" stroke="#ecfeff" stroke-width="1.8"/><circle cx="24" cy="24" r="2.5" fill="#ecfeff"/>`],
        beacon: ['#f59e0b', `<circle cx="24" cy="24" r="12.5" stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="4 3"/><path d="M18 14a11 11 0 0 1 0 20" stroke="#f59e0b" stroke-width="3.4" stroke-linecap="round"/><line x1="24" y1="24" x2="35" y2="24" stroke="#fef3c7" stroke-width="2.2" stroke-linecap="round"/><circle cx="24" cy="24" r="4.5" fill="#fffbeb" stroke="#f59e0b" stroke-width="1.5"/>`],
        prism: ['#e879f9', `<polygon points="24,9 38,24 24,39 10,24" fill="#a21caf" stroke="#f5d0fe" stroke-width="1.8"/><polygon points="24,14 33,24 24,34 15,24" fill="#e879f9"/><polygon points="24,18 29,24 24,30 19,24" fill="#fdf4ff"/>`],
        railgun: ['#38bdf8', `<rect x="13" y="15.5" width="28" height="4.8" rx="2" fill="#0284c7" stroke="#bae6fd" stroke-width="1.2"/><rect x="13" y="27.7" width="28" height="4.8" rx="2" fill="#0284c7" stroke="#bae6fd" stroke-width="1.2"/><rect x="16" y="22.4" width="24" height="3.2" rx="1.5" fill="#e0f2fe"/><circle cx="17" cy="24" r="5.2" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.4"/>`],
        orbital: ['#f43f5e', `<circle cx="24" cy="24" r="12" fill="#881337" stroke="#f43f5e" stroke-width="2.2"/><path d="M16 16l16 16M32 16L16 32" stroke="#fda4af" stroke-width="1.5"/><rect x="23" y="21" width="17" height="6" rx="2" fill="#fb7185"/><circle cx="24" cy="24" r="5.2" fill="#fff1f2" stroke="#f43f5e" stroke-width="1.6"/>`],
        drone_bay: ['#f43f5e', `<rect x="14" y="14" width="20" height="20" rx="5" fill="#881337" stroke="#fb7185" stroke-width="1.8"/><polygon points="15,15 21,18 18,22" fill="#fde047"/><polygon points="33,33 27,30 30,26" fill="#fde047"/><circle cx="24" cy="24" r="5.5" fill="#f43f5e" stroke="#fff1f2" stroke-width="1.5"/><circle cx="24" cy="24" r="2.2" fill="#fef08a"/>`],
        nova_core: ['#fb7185', `<polygon points="24,8 28,18 39,18 30,25 33,36 24,30 15,36 18,25 9,18 20,18" fill="#be123c" stroke="#fda4af" stroke-width="1.5"/><circle cx="24" cy="24" r="6.5" fill="#f97316" stroke="#fef08a" stroke-width="1.8"/><circle cx="24" cy="24" r="3" fill="#fffbeb"/>`],
        celestial_spire: ['#22d3ee', `<circle cx="24" cy="24" r="12.5" stroke="#a78bfa" stroke-width="1.8" stroke-dasharray="4 2"/><polygon points="24,7 34,24 24,41 14,24" fill="#0891b2" stroke="#a5f3fc" stroke-width="1.8"/><polygon points="24,13 30,24 24,35 18,24" fill="#22d3ee"/><circle cx="24" cy="24" r="4" fill="#ffffff"/>`],
        chronos: ['#67e8f9', `<circle cx="24" cy="24" r="12.5" fill="#083344" stroke="#22d3ee" stroke-width="2.2"/><circle cx="24" cy="24" r="8.5" stroke="#fde047" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M24 16v8l6 3.5" stroke="#ecfeff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="24" r="2.6" fill="#fde047"/>`]
    };
    const pair = heads[id] || heads.cannon;
    return wrap25D(pair[0], pair[1]);
}

/* Gradienti globali (definiti in <svg id="global-svg-defs"> nel body): gGold gBlue gCyan gRed gGreen gPurple gSteel gOrange
 * TEMA UFFICIALE: Supercell / Clash Glossy 3D (estrusione inferiore, contorni spessi #0B0F1A, riflessi candy lucidi) */

/* INGRANAGGIO: Grigio acciaio 3D + anello & bullone Arancione caldo */
export const SVG_GEAR = `<svg viewBox="0 0 64 64" fill="none">
    <g transform="translate(0 4.5)">
        <path d="M26 5h12l2.2 6.8c1.7.5 3.3 1.2 4.8 2.1l6.4-3.3 8.4 8.4-3.3 6.4c.9 1.5 1.6 3.1 2.1 4.8L65 32.4v12l-6.8 2.2c-.5 1.7-1.2 3.3-2.1 4.8l3.3 6.4-8.4 8.4-6.4-3.3c-1.5.9-3.1 1.6-4.8 2.1L38 71.8H26l-2.2-6.8c-1.7-.5-3.3-1.2-4.8-2.1l-6.4 3.3-8.4-8.4 3.3-6.4c-.9-1.5-1.6-3.1-2.1-4.8L-1.4 44.4v-12l6.8-2.2c.5-1.7 1.2-3.3 2.1-4.8l-3.3-6.4 8.4-8.4 6.4 3.3c1.5-.9 3.1-1.6 4.8-2.1L26 5z" transform="scale(0.84) translate(5.5 -2)" fill="#0B0F1A"/>
    </g>
    <g transform="translate(0 3)">
        <path d="M26 5h12l2.2 6.8c1.7.5 3.3 1.2 4.8 2.1l6.4-3.3 8.4 8.4-3.3 6.4c.9 1.5 1.6 3.1 2.1 4.8L65 32.4v12l-6.8 2.2c-.5 1.7-1.2 3.3-2.1 4.8l3.3 6.4-8.4 8.4-6.4-3.3c-1.5.9-3.1 1.6-4.8 2.1L38 71.8H26l-2.2-6.8c-1.7-.5-3.3-1.2-4.8-2.1l-6.4 3.3-8.4-8.4 3.3-6.4c-.9-1.5-1.6-3.1-2.1-4.8L-1.4 44.4v-12l6.8-2.2c.5-1.7 1.2-3.3 2.1-4.8l-3.3-6.4 8.4-8.4 6.4 3.3c1.5-.9 3.1-1.6 4.8-2.1L26 5z" transform="scale(0.84) translate(5.5 -2)" fill="#334155" stroke="#0B0F1A" stroke-width="3.8" stroke-linejoin="round"/>
    </g>
    <path d="M26 5h12l2.2 6.8c1.7.5 3.3 1.2 4.8 2.1l6.4-3.3 8.4 8.4-3.3 6.4c.9 1.5 1.6 3.1 2.1 4.8L65 32.4v12l-6.8 2.2c-.5 1.7-1.2 3.3-2.1 4.8l3.3 6.4-8.4 8.4-6.4-3.3c-1.5.9-3.1 1.6-4.8 2.1L38 71.8H26l-2.2-6.8c-1.7-.5-3.3-1.2-4.8-2.1l-6.4 3.3-8.4-8.4 3.3-6.4c-.9-1.5-1.6-3.1-2.1-4.8L-1.4 44.4v-12l6.8-2.2c.5-1.7 1.2-3.3 2.1-4.8l-3.3-6.4 8.4-8.4 6.4 3.3c1.5-.9 3.1-1.6 4.8-2.1L26 5z" transform="scale(0.84) translate(5.5 -2)" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="3.6" stroke-linejoin="round"/>
    <circle cx="31.5" cy="30.5" r="16" fill="url(#gOrange)" stroke="#0B0F1A" stroke-width="3"/>
    <circle cx="31.5" cy="30.5" r="11.2" fill="#7C2D12" stroke="#FED7AA" stroke-width="2"/>
    <polygon points="31.5,22 39,26.2 39,34.8 31.5,39 24,34.8 24,26.2" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="31.5" cy="30.5" r="3.4" fill="#FFFBEB"/>
    <path d="M18 19a18 18 0 0 1 22-3" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.9"/>
</svg>`;

/* 4 CHIAVI PROGRESSIVE 2.5D (Ferro, Oro, Diamante, Astrale) */
function buildKeySvg(sideFill, topGrad, gemBg, gemFill, gemHi, shineCol = '#FFFFFF') {
    return `<svg viewBox="0 0 64 64" fill="none">
    <g transform="rotate(-36 32 32)">
        <g transform="translate(0 4)" fill="#0B0F1A">
            <circle cx="19" cy="31" r="14.5"/>
            <rect x="30" y="25" width="30" height="12" rx="4"/>
            <rect x="43" y="34" width="6.5" height="11" rx="2"/>
            <rect x="52" y="34" width="6.5" height="14" rx="2"/>
        </g>
        <circle cx="19" cy="33" r="14.5" fill="${sideFill}" stroke="#0B0F1A" stroke-width="3.6"/>
        <path d="M31 27h26a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4h-1.5v10a2.5 2.5 0 0 1-2.5 2.5h-3a2.5 2.5 0 0 1-2.5-2.5V39h-3v7a2.5 2.5 0 0 1-2.5 2.5h-2.5a2.5 2.5 0 0 1-2.5-2.5v-7H31z" fill="${sideFill}" stroke="#0B0F1A" stroke-width="3.6" stroke-linejoin="round"/>
        <circle cx="19" cy="30" r="14.2" fill="${topGrad}" stroke="#0B0F1A" stroke-width="3.4"/>
        <path d="M30.5 24.5h26a3.5 3.5 0 0 1 3.5 3.5v4a3.5 3.5 0 0 1-3.5 3.5H55v9a2.2 2.2 0 0 1-2.2 2.2h-2.6a2.2 2.2 0 0 1-2.2-2.2v-9h-3.5v6.5a2.2 2.2 0 0 1-2.2 2.2h-2.4a2.2 2.2 0 0 1-2.2-2.2v-6.5h-7.2z" fill="${topGrad}" stroke="#0B0F1A" stroke-width="3.4" stroke-linejoin="round"/>
        <circle cx="19" cy="30" r="7.5" fill="${gemBg}" stroke="#0B0F1A" stroke-width="2.2"/>
        <polygon points="19,24.2 24.5,30 19,35.8 13.5,30" fill="${gemFill}" stroke="#0B0F1A" stroke-width="1.6"/>
        <polygon points="19,24.8 23.4,30 19,29.5" fill="${gemHi}"/>
        <path d="M10.5 23.5a11 11 0 0 1 11.5-4.8" stroke="${shineCol}" stroke-width="3" stroke-linecap="round"/>
        <path d="M33 27.6h21" stroke="${shineCol}" stroke-width="2.6" stroke-linecap="round" opacity="0.88"/>
    </g>
</svg>`;
}

export const SVG_KEY_IRON    = buildKeySvg('#334155', 'url(#gSteel)',  '#0F172A', '#64748B', '#E2E8F0', '#F8FAFC');
export const SVG_KEY_GOLD    = buildKeySvg('#B45309', 'url(#gGold)',   '#78350F', 'url(#gRed)', '#FECACA', '#FFFBEB');
export const SVG_KEY_DIAMOND = buildKeySvg('#0369A1', 'url(#gCyan)',   '#0C4A6E', '#38BDF8', '#E0F2FE', '#FFFFFF');
export const SVG_KEY_ASTRAL  = buildKeySvg('#581C87', 'url(#gPurple)', '#3B0764', 'url(#gGold)', '#FEF08A', '#F5D0FE');
export const KEY_SVGS = { iron: SVG_KEY_IRON, gold: SVG_KEY_GOLD, diamond: SVG_KEY_DIAMOND, astral: SVG_KEY_ASTRAL };
export const SVG_KEY = SVG_KEY_GOLD;

/* GEMMA / DIAMANTE: Tema 1 Clash esagonale lucida 9 facce + scintille */
export const SVG_GEM = `<svg viewBox="0 0 64 64" fill="none">
    <g transform="rotate(-7 32 32)">
        <polygon points="32,7 54,19 52,47 32,60 12,47 10,19" fill="#0B0F1A"/>
        <polygon points="32,4 54,16 52,44 32,57 12,44 10,16" fill="#0284C7" stroke="#0B0F1A" stroke-width="3.6" stroke-linejoin="round"/>
        <polygon points="32,6 52,17 42,24 32,14" fill="#E0F2FE"/>
        <polygon points="32,6 12,17 22,24 32,14" fill="#7DD3FC"/>
        <polygon points="12,17 22,24 22,40 13,43" fill="#0369A1"/>
        <polygon points="52,17 42,24 42,40 51,43" fill="#38BDF8"/>
        <polygon points="13,43 22,40 32,48 32,55" fill="#1E3A8A"/>
        <polygon points="51,43 42,40 32,48 32,55" fill="#0284C7"/>
        <polygon points="32,14 42,24 42,40 32,48 22,40 22,24" fill="url(#gCyan)" stroke="#BAE6FD" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M23 23l11-8 5 4-16 14z" fill="#FFFFFF" opacity="0.72"/>
        <ellipse cx="22" cy="18" rx="4.5" ry="2.2" transform="rotate(-32 22 18)" fill="#FFFFFF"/>
        <path d="M51 7l1.8 4.4 4.4 1.8-4.4 1.8-1.8 4.4-1.8-4.4-4.4-1.8 4.4-1.8L51 7z" fill="#FFFFFF" stroke="#0B0F1A" stroke-width="1.2"/>
        <circle cx="14" cy="50" r="2.2" fill="#BAE6FD"/>
    </g>
</svg>`;

/* MONETE: Migliorate — coppia di monete d'oro 3D con spessore zigrinato, bagliore diagonale, stella grande e scintilla */
export const SVG_COIN = `<svg viewBox="0 0 64 64" fill="none">
    <!-- Moneta posteriore dorata (sporge in alto a destra) -->
    <circle cx="38" cy="27" r="19.5" fill="#0B0F1A"/>
    <circle cx="38" cy="24.5" r="19" fill="#B45309" stroke="#0B0F1A" stroke-width="3.2"/>
    <circle cx="38" cy="22" r="18.5" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.2"/>
    <circle cx="38" cy="22" r="13.5" fill="#D97706" stroke="#FEF08A" stroke-width="1.6"/>
    <!-- Moneta principale in primo piano (spessa, super leggibile anche a 16px) -->
    <circle cx="27" cy="40" r="21.5" fill="#0B0F1A"/>
    <circle cx="27" cy="38" r="21" fill="#B45309" stroke="#0B0F1A" stroke-width="3.6"/>
    <circle cx="27" cy="33.5" r="21" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.6"/>
    <circle cx="27" cy="33.5" r="15.8" fill="#F59E0B" stroke="#92400E" stroke-width="2.2"/>
    <circle cx="27" cy="33.5" r="13.8" fill="url(#gGold)"/>
    <!-- Fascio di luce diagonale glossy -->
    <path d="M15 24l11-6 12 24-11 6z" fill="#FFFFFF" opacity="0.28"/>
    <!-- Stella grande in rilievo -->
    <polygon points="27,21.5 30.8,29.2 39.2,30.4 33,36.2 34.5,44.5 27,40.4 19.5,44.5 21,36.2 14.8,30.4 23.2,29.2" fill="#FFFBEB" stroke="#92400E" stroke-width="2" stroke-linejoin="round"/>
    <!-- Riflesso curvo bianco + scintilla -->
    <path d="M12.5 25a16.5 16.5 0 0 1 11.5-8" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M51 6l1.9 4.5 4.5 1.9-4.5 1.9-1.9 4.5-1.9-4.5-4.5-1.9 4.5-1.9L51 6z" fill="#FFFFFF" stroke="#0B0F1A" stroke-width="1.2"/>
</svg>`;

/* ENERGIA: Tema 1 fulmine cartoon bombato con scintille */
export const SVG_ENERGY = `<svg viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="32" r="24" fill="#84CC16" opacity="0.16"/>
    <path d="M39 7L12 36h16l-5 24 30-31H37L39 7z" fill="#0B0F1A" transform="translate(0 3)"/>
    <path d="M38.5 5.5C39 4 41.2 4.5 41 6.2L37.8 25h14.2c1.8 0 2.8 2.1 1.6 3.5L25.5 58.2c-1.2 1.3-3.4.3-3-1.4L26.2 37H12.5c-1.8 0-2.8-2.1-1.6-3.5L38.5 5.5z" fill="url(#gGreen)" stroke="#0B0F1A" stroke-width="3.8" stroke-linejoin="round"/>
    <path d="M36.5 13L18.5 32.5h12.2l-3 15.8 18-19.3H33.5L36.5 13z" fill="#FDE047"/>
    <path d="M35 12L22 27.5" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M51 12l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4z" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.2"/>
    <circle cx="14" cy="48" r="2.6" fill="#BEF264" stroke="#0B0F1A" stroke-width="1.2"/>
</svg>`;

/* TUTTE LE ICONE UI IN STILE SUPERCELL / CLASH GLOSSY 3D (viewBox 0 0 32 32) */
export const SVG_POWER = '<svg viewBox="0 0 32 32" fill="none"><path d="M16 3.5L27.5 8.5v8.2c0 6.8-4.8 11.8-11.5 14C9.3 28.5 4.5 23.5 4.5 16.7V8.5L16 3.5z" fill="#0B0F1A" transform="translate(0 1.8)"/><path d="M16 2.5L27.5 7.5v8.2c0 6.8-4.8 11.8-11.5 14C9.3 27.5 4.5 22.5 4.5 15.7V7.5L16 2.5z" fill="url(#gOrange)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 5.8l8.2 3.5v6.2c0 5-3.4 8.8-8.2 10.6-4.8-1.8-8.2-5.6-8.2-10.6V9.3L16 5.8z" fill="url(#gGold)"/><path d="M18.2 8.4L11.4 17h4.4l-1.3 6.8L21.2 15h-4.4l1.4-6.6z" fill="#7C2D12" stroke="#FFFBEB" stroke-width="1.1" stroke-linejoin="round"/><path d="M8.5 9.8L16 6.6" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.88"/></svg>';

export const SVG_HEART = '<svg viewBox="0 0 32 32" fill="none"><path d="M16 29C16 29 3.5 21 3.5 12c0-4.6 3.4-7.8 7.5-7.8 2.2 0 4 1.1 5 2.8 1-1.7 2.8-2.8 5-2.8 4.1 0 7.5 3.2 7.5 7.8C28.5 21 16 29 16 29z" fill="#0B0F1A" transform="translate(0 1.8)"/><path d="M16 28C16 28 3.5 20 3.5 11c0-4.6 3.4-7.8 7.5-7.8 2.2 0 4 1.1 5 2.8 1-1.7 2.8-2.8 5-2.8 4.1 0 7.5 3.2 7.5 7.8C28.5 20 16 28 16 28z" fill="url(#gRed)" stroke="#0B0F1A" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="10.2" cy="10.2" rx="3.4" ry="1.8" transform="rotate(-35 10.2 10.2)" fill="#FFFFFF" opacity="0.92"/><path d="M16 24.8c-4.5-3.2-8-6.6-8.8-10.6" stroke="#9F1239" stroke-width="1.8" stroke-linecap="round" opacity="0.55"/></svg>';

export const SVG_SKULL = '<svg viewBox="0 0 32 32" fill="none"><path d="M16 3.4c-6.8 0-11.8 4.8-11.8 11.2 0 3.8 1.8 6.9 4.6 8.8V27a2 2 0 0 0 2 2h10.4a2 2 0 0 0 2-2v-3.6c2.8-1.9 4.6-5 4.6-8.8 0-6.4-5-11.2-11.8-11.2z" fill="#0B0F1A" transform="translate(0 1.6)"/><path d="M16 2.6c-6.8 0-11.8 4.8-11.8 11.2 0 3.8 1.8 6.9 4.6 8.8v3.6a2 2 0 0 0 2 2h10.4a2 2 0 0 0 2-2v-3.6c2.8-1.9 4.6-5 4.6-8.8 0-6.4-5-11.2-11.8-11.2z" fill="url(#gPurple)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><circle cx="11.2" cy="14.8" r="3.4" fill="#0B0F1A"/><circle cx="20.8" cy="14.8" r="3.4" fill="#0B0F1A"/><circle cx="10.4" cy="13.8" r="1.1" fill="#F5D0FE"/><circle cx="20" cy="13.8" r="1.1" fill="#F5D0FE"/><polygon points="16,18.2 17.6,21.4 14.4,21.4" fill="#0B0F1A"/><path d="M12.6 24v3.4M16 24v3.4M19.4 24v3.4" stroke="#0B0F1A" stroke-width="2.1" stroke-linecap="round"/><path d="M9.5 8.2c2-1.8 4.4-2.6 7-2.6" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/></svg>';

export const SVG_CROWN = '<svg viewBox="0 0 32 32" fill="none"><path d="M3 11.5l6.4 5.6L16 6.2l6.6 10.9 6.4-5.6-2.8 15.6H5.8L3 11.5z" fill="#0B0F1A" transform="translate(0 1.8)"/><path d="M3 10.5l6.4 5.6L16 5.2l6.6 10.9 6.4-5.6-2.8 15.6H5.8L3 10.5z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><rect x="5.8" y="23.2" width="20.4" height="4.2" rx="1.6" fill="#B45309" stroke="#0B0F1A" stroke-width="2"/><polygon points="16,14.8 19.2,18.4 16,22 12.8,18.4" fill="url(#gRed)" stroke="#0B0F1A" stroke-width="1.5"/><circle cx="3" cy="10" r="2" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.4"/><circle cx="29" cy="10" r="2" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.4"/><circle cx="16" cy="4.8" r="2.2" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.4"/><path d="M9.2 15.5l2.4-4.2" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/></svg>';

export const SVG_PAUSE = '<svg viewBox="0 0 32 32" fill="none"><rect x="5.5" y="5.5" width="8" height="22" rx="3" fill="#0B0F1A"/><rect x="18.5" y="5.5" width="8" height="22" rx="3" fill="#0B0F1A"/><rect x="5.5" y="4" width="8" height="22" rx="3" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="2.4"/><rect x="18.5" y="4" width="8" height="22" rx="3" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="2.4"/><path d="M8 7.5v8M21 7.5v8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.9"/></svg>';

export const SVG_PLAY = '<svg viewBox="0 0 32 32" fill="none"><path d="M8 5.6v21.8a1.6 1.6 0 0 0 2.5 1.3l16.8-10.9a1.6 1.6 0 0 0 0-2.6L10.5 4.3A1.6 1.6 0 0 0 8 5.6z" fill="#0B0F1A" transform="translate(0 1.8)"/><path d="M8 4.4v21.8a1.6 1.6 0 0 0 2.5 1.3l16.8-10.9a1.6 1.6 0 0 0 0-2.6L10.5 3.1A1.6 1.6 0 0 0 8 4.4z" fill="url(#gGreen)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M11 7.6v9" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.9"/></svg>';

export const SVG_FAST = '<svg viewBox="0 0 32 32" fill="none"><path d="M3 6.8v19.4l12-9.7-12-9.7zM16.2 6.8v19.4l12.8-9.7-12.8-9.7z" fill="#0B0F1A" transform="translate(0 1.6)"/><path d="M3 5.8v19.4l12-9.7-12-9.7z" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M16.2 5.8v19.4l12.8-9.7-12.8-9.7z" fill="url(#gCyan)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M6 10.4v4.5M19.2 10.4v4.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.9"/></svg>';

export const SVG_LOCK = '<svg viewBox="0 0 32 32" fill="none"><path d="M9.6 14.2V10.4a6.4 6.4 0 0 1 12.8 0v3.8" stroke="#0B0F1A" stroke-width="5.6" stroke-linecap="round"/><path d="M9.6 14.2V10.4a6.4 6.4 0 0 1 12.8 0v3.8" stroke="url(#gSteel)" stroke-width="2.8" stroke-linecap="round"/><rect x="5.5" y="14.8" width="21" height="15" rx="4" fill="#0B0F1A"/><rect x="5.5" y="13.2" width="21" height="15" rx="4" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.4"/><circle cx="16" cy="19.6" r="2.6" fill="#0B0F1A"/><path d="M16 20.5v4.2" stroke="#0B0F1A" stroke-width="2.6" stroke-linecap="round"/><path d="M9 16.5h6.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.88"/></svg>';

export const SVG_TROPHY = '<svg viewBox="0 0 32 32" fill="none"><path d="M8.5 4.8h15v9a7.5 7.5 0 0 1-15 0v-9z" fill="#0B0F1A" transform="translate(0 1.8)"/><path d="M8.5 7.2H4.6a3.8 3.8 0 0 0 4 6.2M23.5 7.2h3.9a3.8 3.8 0 0 1-4 6.2" stroke="#0B0F1A" stroke-width="4.8" stroke-linecap="round"/><path d="M8.5 7.2H4.6a3.8 3.8 0 0 0 4 6.2M23.5 7.2h3.9a3.8 3.8 0 0 1-4 6.2" stroke="url(#gGold)" stroke-width="2.4" stroke-linecap="round"/><path d="M8.5 4.2h15v9a7.5 7.5 0 0 1-15 0v-9z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 21v4.2" stroke="#B45309" stroke-width="4" stroke-linecap="round"/><rect x="9.5" y="25" width="13" height="4" rx="1.6" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.2"/><path d="M12 7.2v5.4" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.92"/></svg>';

export const SVG_WAVE = '<svg viewBox="0 0 32 32" fill="none"><path d="M3 19.8c3-4.6 6.2-6.8 10-6.8 4.4 0 5.8 4.4 9.8 4.4 2.4 0 4.4-1.1 6.2-3.2-1.6 6.8-6.4 10.8-13.2 10.8-6.2 0-10.8-2-12.8-5.2z" fill="#0B0F1A" transform="translate(0 1.8)"/><path d="M3 18.8c3-4.6 6.2-6.8 10-6.8 4.4 0 5.8 4.4 9.8 4.4 2.4 0 4.4-1.1 6.2-3.2-1.6 6.8-6.4 10.8-13.2 10.8-6.2 0-10.8-2-12.8-5.2z" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M9.4 16c1.8-1.4 3.8-1.6 5.8-.8" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/><path d="M4.6 11c2.4-3 4.8-4.4 7.6-4.4" stroke="#7DD3FC" stroke-width="2.2" stroke-linecap="round"/></svg>';

export const SVG_GIFT = '<svg viewBox="0 0 32 32" fill="none"><rect x="4.5" y="13.5" width="23" height="15.5" rx="3.4" fill="#0B0F1A" transform="translate(0 1.4)"/><rect x="4.5" y="12.5" width="23" height="15.5" rx="3.4" fill="url(#gRed)" stroke="#0B0F1A" stroke-width="2.4"/><rect x="3" y="8.5" width="26" height="6" rx="2.4" fill="#FB7185" stroke="#0B0F1A" stroke-width="2.4"/><rect x="13.8" y="8.5" width="4.4" height="19.5" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="1.6"/><path d="M16 8.5c-2.2-4.4-7.4-4.4-7.4-1 0 2 3.5 2.4 7.4 1zm0 0c2.2-4.4 7.4-4.4 7.4-1 0 2-3.5 2.4-7.4 1z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.2" stroke-linejoin="round"/><path d="M7.5 16.5v5.5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/></svg>';

export const SVG_HOME = '<svg viewBox="0 0 32 32" fill="none"><path d="M4 15.6L16 4.6l12 11v11.2a2.4 2.4 0 0 1-2.4 2.4H6.4A2.4 2.4 0 0 1 4 26.8V15.6z" fill="#0B0F1A" transform="translate(0 1.6)"/><path d="M4 14.6L16 3.6l12 11v11.2a2.4 2.4 0 0 1-2.4 2.4H6.4A2.4 2.4 0 0 1 4 25.8V14.6z" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><rect x="12.2" y="17.2" width="7.6" height="11" rx="2" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.2"/><path d="M7.5 14.5L16 6.8" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/></svg>';

export const SVG_RETRY = '<svg viewBox="0 0 32 32" fill="none"><path d="M26 16a10 10 0 1 1-3.1-7.2" stroke="#0B0F1A" stroke-width="6.8" stroke-linecap="round"/><path d="M26 16a10 10 0 1 1-3.1-7.2" stroke="url(#gBlue)" stroke-width="3.6" stroke-linecap="round"/><polygon points="25,3.5 28.5,12.2 19.6,10.8" fill="url(#gCyan)" stroke="#0B0F1A" stroke-width="2.2" stroke-linejoin="round"/></svg>';

export const SVG_SETTINGS = SVG_GEAR;

export const SVG_TARGET = '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="17.2" r="11.5" fill="#0B0F1A"/><circle cx="16" cy="16" r="11.5" fill="url(#gRed)" stroke="#0B0F1A" stroke-width="2.4"/><circle cx="16" cy="16" r="7.4" fill="#F8FAFC" stroke="#0B0F1A" stroke-width="2"/><circle cx="16" cy="16" r="3.6" fill="url(#gRed)" stroke="#0B0F1A" stroke-width="1.6"/><path d="M16 2v5.4M16 24.6V30M2 16h5.4M24.6 16H30" stroke="#0B0F1A" stroke-width="4" stroke-linecap="round"/><path d="M16 2v5.4M16 24.6V30M2 16h5.4M24.6 16H30" stroke="#FDE047" stroke-width="2" stroke-linecap="round"/></svg>';

export const SVG_UP_ARROW = '<svg viewBox="0 0 32 32" fill="none"><path d="M16 4.4l10.8 11.6h-6.4v12H11.6V16H5.2L16 4.4z" fill="#0B0F1A" transform="translate(0 1.8)"/><path d="M16 3.2l10.8 11.6h-6.4v12H11.6v-12H5.2L16 3.2z" fill="url(#gGreen)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M10.4 13.8l4.8-5.2" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/></svg>';

export const SVG_SHIELD = '<svg viewBox="0 0 32 32" fill="none"><path d="M16 3.5l11 4.6v7.8c0 7-4.7 12-11 14.2C9.7 27.9 5 22.9 5 15.9V8.1L16 3.5z" fill="#0B0F1A" transform="translate(0 1.6)"/><path d="M16 2.5l11 4.6v7.8c0 7-4.7 12-11 14.2C9.7 26.9 5 21.9 5 14.9V7.1L16 2.5z" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 5.6l7.8 3.2v5.8c0 4.8-3 8.4-7.8 10.2V5.6z" fill="#0369A1" opacity="0.58"/><path d="M16 5.6L8.2 8.8v5.8" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/></svg>';

export const SVG_SWORD = '<svg viewBox="0 0 32 32" fill="none"><path d="M27.5 4.5l-3 10-8.6 8.6-4.4-4.4 8.6-8.6 7.4-5.6z" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M7.4 16.6l8 8" stroke="#0B0F1A" stroke-width="5.6" stroke-linecap="round"/><path d="M7.4 16.6l8 8" stroke="url(#gGold)" stroke-width="3" stroke-linecap="round"/><path d="M11.4 20.6L5.2 26.8" stroke="#B45309" stroke-width="3.8" stroke-linecap="round"/><circle cx="4.8" cy="27.2" r="2.2" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="1.6"/><path d="M16.8 14.2l5.8-5.8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.9"/></svg>';

export const SVG_CLOCK = '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="17.4" r="12.5" fill="#0B0F1A"/><circle cx="16" cy="16" r="12.5" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="2.4"/><circle cx="16" cy="16" r="9" fill="#F8FAFC" stroke="#0B0F1A" stroke-width="1.6"/><path d="M16 10v6l4.4 2.8" stroke="#0B0F1A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="16" r="1.8" fill="#F43F5E"/><path d="M7.4 9.8a10.5 10.5 0 0 1 6-4" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/></svg>';

export const SVG_STAR = '<svg viewBox="0 0 32 32" fill="none"><path d="M16 3.5l3.9 8 8.8 1.2-6.4 6.1 1.6 8.8L16 23.4 8.1 27.6l1.6-8.8-6.4-6.1 8.8-1.2L16 3.5z" fill="#0B0F1A" transform="translate(0 1.8)"/><path d="M16 2.5l3.9 8 8.8 1.2-6.4 6.1 1.6 8.8L16 22.4 8.1 26.6l1.6-8.8-6.4-6.1 8.8-1.2L16 2.5z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 11.4l3-5.2" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.92"/></svg>';

export const SVG_CHEST_MINI = '<svg viewBox="0 0 32 32" fill="none"><rect x="4" y="15.5" width="24" height="13" rx="3.2" fill="#0B0F1A" transform="translate(0 1.4)"/><rect x="4" y="14.5" width="24" height="13" rx="3.2" fill="#92400E" stroke="#0B0F1A" stroke-width="2.4"/><rect x="8.5" y="14.5" width="3.5" height="13" fill="#FBBF24"/><rect x="20" y="14.5" width="3.5" height="13" fill="#FBBF24"/><path d="M4 14.5c0-5.8 4.6-9.2 12-9.2s12 3.4 12 9.2H4z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><rect x="13" y="13" width="6" height="7.4" rx="1.6" fill="#0F172A" stroke="#FEF08A" stroke-width="1.6"/><polygon points="16,15 17.8,16.8 16,18.6 14.2,16.8" fill="#22D3EE"/></svg>';

export const SVG_CHECK = '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="17.2" r="12.5" fill="#0B0F1A"/><circle cx="16" cy="16" r="12.5" fill="url(#gGreen)" stroke="#0B0F1A" stroke-width="2.4"/><path d="M9.8 16.5l4.4 4.4 8-8.8" stroke="#0B0F1A" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.8 16.5l4.4 4.4 8-8.8" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const SVG_CLOSE = '<svg viewBox="0 0 32 32" fill="none"><path d="M8 8l16 16M24 8L8 24" stroke="#0B0F1A" stroke-width="6.8" stroke-linecap="round"/><path d="M8 8l16 16M24 8L8 24" stroke="#F1F5F9" stroke-width="3.4" stroke-linecap="round"/></svg>';

export const SVG_WRENCH = '<svg viewBox="0 0 32 32" fill="none"><path d="M19.5 4.6a7 7 0 0 0-6.4 9.6L4.6 22.7a3 3 0 0 0 4.2 4.2l8.5-8.5a7 7 0 0 0 9.6-6.4l-4.5 3.8-4.2-.8-.8-4.2 4.5-4.5a7 7 0 0 0-2.4-.7z" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><circle cx="7.2" cy="24.8" r="1.4" fill="#0B0F1A"/><path d="M9 20.5l5.5-5.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/></svg>';

export const SVG_RANGE = '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="12.5" stroke="#0B0F1A" stroke-width="4.4"/><circle cx="16" cy="16" r="12.5" stroke="url(#gBlue)" stroke-width="2.2" stroke-dasharray="5 3"/><circle cx="16" cy="16" r="7.4" stroke="#0B0F1A" stroke-width="4"/><circle cx="16" cy="16" r="7.4" stroke="url(#gGreen)" stroke-width="2.2"/><path d="M16 16l8.5-8.5" stroke="#FDE047" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="16" r="2.8" fill="#FDE047" stroke="#0B0F1A" stroke-width="1.6"/></svg>';

export const SVG_DAMAGE = '<svg viewBox="0 0 32 32" fill="none"><path d="M16 2.5l3.5 8.2 8.8-1-5.6 7 4.8 7.4-8.5-1.8L16 29.5l-1.1-9.6-8.5 1.8 4.8-7.4-5.6-7 8.8 1L16 2.5z" fill="url(#gOrange)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><circle cx="16" cy="16" r="4.6" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="1.8"/><path d="M12.5 8.5l1.6-3" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.9"/></svg>';

export const SVG_CRIT = '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="12.2" stroke="#0B0F1A" stroke-width="4.6"/><circle cx="16" cy="16" r="12.2" stroke="url(#gRed)" stroke-width="2.4"/><path d="M18.2 5L10.4 17.2h5.8l-1.6 9.8 8.4-12.6h-5.8L18.2 5z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.2" stroke-linejoin="round"/></svg>';

export const SVG_FROST = '<svg viewBox="0 0 32 32" fill="none"><path d="M16 3v26M4.8 9.5l22.4 13M27.2 9.5L4.8 22.5" stroke="#0B0F1A" stroke-width="5.6" stroke-linecap="round"/><path d="M16 3v26M4.8 9.5l22.4 13M27.2 9.5L4.8 22.5" stroke="url(#gCyan)" stroke-width="2.8" stroke-linecap="round"/><polygon points="16,11.6 19.8,13.8 19.8,18.2 16,20.4 12.2,18.2 12.2,13.8" fill="#ECFEFF" stroke="#0B0F1A" stroke-width="1.8"/></svg>';

export const SVG_FIRE = '<svg viewBox="0 0 32 32" fill="none"><path d="M16 3c5.4 6.4 9.4 10.2 9.4 16.4a9.4 9.4 0 0 1-18.8 0c0-3.8 1.9-6.8 4.8-9.6 0 3 1.9 4 3 4-1-3.8 0-7.5 1.6-10.8z" fill="url(#gOrange)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 15.5c2.4 2.4 3.8 4.4 3.8 7a3.8 3.8 0 0 1-7.6 0c0-1.8 1-3.2 2.2-4.6 0 1.2.8 1.6 1.6-2.4z" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.4"/></svg>';

export const SVG_BOLT_ARC = '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="7.5" r="4.2" fill="url(#gCyan)" stroke="#0B0F1A" stroke-width="2.2"/><path d="M16 11.8v17M10.8 17.5h10.4M12.5 22.8h7" stroke="#0B0F1A" stroke-width="5" stroke-linecap="round"/><path d="M16 11.8v17M10.8 17.5h10.4M12.5 22.8h7" stroke="url(#gBlue)" stroke-width="2.4" stroke-linecap="round"/><path d="M12.2 8L4.8 13.4l4 3.2-4.5 5.4M19.8 8l7.4 5.4-4 3.2 4.5 5.4" stroke="#0B0F1A" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.2 8L4.8 13.4l4 3.2-4.5 5.4M19.8 8l7.4 5.4-4 3.2 4.5 5.4" stroke="#FDE047" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const SVG_TOXIC = '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="17.2" r="12.5" fill="#0B0F1A"/><circle cx="16" cy="16" r="12.5" fill="url(#gGreen)" stroke="#0B0F1A" stroke-width="2.4"/><circle cx="16" cy="16" r="3.8" fill="#0B0F1A" stroke="#ECFCCB" stroke-width="1.8"/><path d="M16 7.2a8.8 8.8 0 0 1 7.6 4.4l-4.6 2.6a3.5 3.5 0 0 0-6 0l-4.6-2.6A8.8 8.8 0 0 1 16 7.2z" fill="#0B0F1A"/><path d="M11.2 23.2l2.6-4.5a3.5 3.5 0 0 0 4.4 0l2.6 4.5a8.8 8.8 0 0 1-9.6 0z" fill="#0B0F1A"/></svg>';

export const SVG_RADAR_ANTENNA = '<svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="17.5" r="4" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.2"/><path d="M16 21.5v7M11.5 28.5h9" stroke="#0B0F1A" stroke-width="4" stroke-linecap="round"/><path d="M16 21.5v7M11.5 28.5h9" stroke="url(#gSteel)" stroke-width="2" stroke-linecap="round"/><path d="M9 12a9.6 9.6 0 0 1 14 0M4.8 7.8a15.5 15.5 0 0 1 22.4 0" stroke="#0B0F1A" stroke-width="4.2" stroke-linecap="round"/><path d="M9 12a9.6 9.6 0 0 1 14 0M4.8 7.8a15.5 15.5 0 0 1 22.4 0" stroke="url(#gBlue)" stroke-width="2.2" stroke-linecap="round"/></svg>';

export const SVG_CLOUD = '<svg viewBox="0 0 32 32" fill="none"><path d="M8.8 26.8h14.6a5.8 5.8 0 0 0 1.1-11.5A8.2 8.2 0 0 0 8.4 13.2 6.4 6.4 0 0 0 8.8 26.8z" fill="#0B0F1A" transform="translate(0 1.4)"/><path d="M8.8 25.8h14.6a5.8 5.8 0 0 0 1.1-11.5A8.2 8.2 0 0 0 8.4 12.2 6.4 6.4 0 0 0 8.8 25.8z" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M11.6 12.2a5.5 5.5 0 0 1 7.2-2.4" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/></svg>';

export const SVG_SAVE = '<svg viewBox="0 0 32 32" fill="none"><path d="M5.5 4.5h16.2l5.8 5.8v16.2a2.2 2.2 0 0 1-2.2 2.2H5.5a2.2 2.2 0 0 1-2.2-2.2V6.7a2.2 2.2 0 0 1 2.2-2.2z" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><rect x="9.4" y="4.5" width="11.2" height="7.8" rx="1.4" fill="#0F172A" stroke="#0B0F1A" stroke-width="1.8"/><rect x="8.5" y="17.2" width="15" height="11.4" rx="1.8" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2"/></svg>';

export const SVG_TRASH = '<svg viewBox="0 0 32 32" fill="none"><path d="M5.6 9.2h20.8l-1.9 17.8a2.4 2.4 0 0 1-2.4 2.2H9.9a2.4 2.4 0 0 1-2.4-2.2L5.6 9.2z" fill="url(#gRed)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M4 9.2h24M12.2 9.2V6a1.6 1.6 0 0 1 1.6-1.6h4.4A1.6 1.6 0 0 1 19.8 6v3.2" stroke="#0B0F1A" stroke-width="3" stroke-linecap="round"/><path d="M12.8 14v9.2M19.2 14v9.2" stroke="#0B0F1A" stroke-width="2.6" stroke-linecap="round"/></svg>';

export const SVG_SPARKLES = '<svg viewBox="0 0 32 32" fill="none"><path d="M16 3l3 8.2 8.2 3-8.2 3-3 8.2-3-8.2-8.2-3 8.2-3L16 3z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M25.2 3.6l1.2 3.2 3.2 1.2-3.2 1.2-1.2 3.2-1.2-3.2-3.2-1.2 3.2-1.2 1.2-3.2z" fill="#FFFFFF" stroke="#0B0F1A" stroke-width="1.6" stroke-linejoin="round"/></svg>';

export const SVG_MAP = '<svg viewBox="0 0 32 32" fill="none"><polygon points="3.8,7.4 12,4.5 20,7.8 28.2,4.5 28.2,24.6 20,27.5 12,24.2 3.8,27.5" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 5v19M20 8v19" stroke="#0B0F1A" stroke-width="2.2"/><path d="M6.4 9.6l4-1.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.9"/></svg>';

export const UI_ICONS = {
    gear: SVG_GEAR, tech: SVG_GEAR, key: SVG_KEY, keys: SVG_KEY,
    gem: SVG_GEM, gems: SVG_GEM, coin: SVG_COIN, power: SVG_POWER,
    energy: SVG_ENERGY, heart: SVG_HEART, skull: SVG_SKULL, crown: SVG_CROWN,
    pause: SVG_PAUSE, play: SVG_PLAY, fast: SVG_FAST, lock: SVG_LOCK,
    trophy: SVG_TROPHY, wave: SVG_WAVE, gift: SVG_GIFT, home: SVG_HOME,
    retry: SVG_RETRY, settings: SVG_SETTINGS, target: SVG_TARGET,
    up: SVG_UP_ARROW, shield: SVG_SHIELD, sword: SVG_SWORD, clock: SVG_CLOCK,
    star: SVG_STAR, chest: SVG_CHEST_MINI, check: SVG_CHECK, close: SVG_CLOSE,
    wrench: SVG_WRENCH, range: SVG_RANGE, damage: SVG_DAMAGE, crit: SVG_CRIT,
    frost: SVG_FROST, fire: SVG_FIRE, electro: SVG_BOLT_ARC, toxic: SVG_TOXIC,
    radar: SVG_RADAR_ANTENNA, cloud: SVG_CLOUD, save: SVG_SAVE, trash: SVG_TRASH,
    sparkles: SVG_SPARKLES, map: SVG_MAP
};

/* Icone Bottom Nav in stile Supercell / Clash Glossy 3D */
export const NAV_ICONS = {
    home: '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M18 4.2l13 5.2v9c0 8-5.5 14-13 16.5C10.5 32.4 5 26.4 5 18.4v-9L18 4.2z" fill="#0B0F1A" transform="translate(0 1.8)"/><path d="M18 3l13 5.2v9c0 8-5.5 14-13 16.5C10.5 31.2 5 25.2 5 17.2v-9L18 3z" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 6.4l9.6 4v6.8c0 6-4 10.4-9.6 12.6V6.4z" fill="#0369A1" opacity="0.58"/><path d="M20.2 9.5L12.6 19.4h5.2l-1.6 7.8L23.8 17h-5.2l1.6-7.5z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="1.9" stroke-linejoin="round"/><path d="M9.2 11L18 7.4" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/></svg>',
    pass: '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M4 12.8l7 5.8 7-11.4 7 11.4 7-5.8-2.8 17.4H6.8L4 12.8z" fill="#0B0F1A" transform="translate(0 1.8)"/><path d="M4 11.6l7 5.8 7-11.4 7 11.4 7-5.8-2.8 17.4H6.8L4 11.6z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.5" stroke-linejoin="round"/><rect x="6.8" y="25.2" width="22.4" height="5" rx="2" fill="#B45309" stroke="#0B0F1A" stroke-width="2.2"/><polygon points="18,16 21.4,19.8 18,23.6 14.6,19.8" fill="url(#gRed)" stroke="#0B0F1A" stroke-width="1.6"/><circle cx="4" cy="11.2" r="2.2" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.5"/><circle cx="32" cy="11.2" r="2.2" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.5"/><circle cx="18" cy="5.6" r="2.4" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.5"/><path d="M10.2 17.2l2.4-4.2" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/></svg>',
    deck: '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><rect x="17" y="6" width="14.5" height="21.5" rx="3.4" transform="rotate(14 24 16.5)" fill="url(#gPurple)" stroke="#0B0F1A" stroke-width="2.4"/><rect x="10" y="5" width="14.5" height="22.5" rx="3.4" transform="rotate(-8 17 16.2)" fill="url(#gOrange)" stroke="#0B0F1A" stroke-width="2.4"/><rect x="5.5" y="7.5" width="17.2" height="23.5" rx="3.6" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="2.5"/><rect x="8.5" y="10.5" width="11.2" height="17.5" rx="2.2" fill="#0B1120" opacity="0.52"/><polygon points="14.1,14 18.4,19.2 14.1,24.4 9.8,19.2" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="1.8"/><path d="M8.4 9.8h4.8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.9"/></svg>',
    shop: '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><rect x="5" y="17.2" width="26" height="14.5" rx="3.6" fill="#0B0F1A" transform="translate(0 1.4)"/><rect x="5" y="16" width="26" height="14.5" rx="3.6" fill="#92400E" stroke="#0B0F1A" stroke-width="2.5"/><rect x="10" y="16" width="3.8" height="14.5" fill="#FBBF24" stroke="#0B0F1A" stroke-width="1.2"/><rect x="22.2" y="16" width="3.8" height="14.5" fill="#FBBF24" stroke="#0B0F1A" stroke-width="1.2"/><path d="M5 16c0-6.4 5-10.2 13-10.2s13 3.8 13 10.2H5z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.5" stroke-linejoin="round"/><rect x="14.6" y="14.2" width="6.8" height="8.4" rx="2" fill="#0F172A" stroke="#FEF08A" stroke-width="1.8"/><polygon points="18,16.4 20,18.4 18,20.4 16,18.4" fill="#22D3EE"/><path d="M9 12.6c2.4-2.8 5.8-4 9-4" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.9"/></svg>',
    skills: '<svg viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M18 18L7.8 9M18 18l10.2-9M18 18v11.5" stroke="#0B0F1A" stroke-width="5.6" stroke-linecap="round"/><path d="M18 18L7.8 9M18 18l10.2-9M18 18v11.5" stroke="#6EE7B7" stroke-width="2.6" stroke-linecap="round"/><circle cx="7.8" cy="9" r="4.2" fill="url(#gPurple)" stroke="#0B0F1A" stroke-width="2.2"/><circle cx="28.2" cy="9" r="4.2" fill="url(#gOrange)" stroke="#0B0F1A" stroke-width="2.2"/><circle cx="18" cy="29.5" r="4.2" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="2.2"/><circle cx="18" cy="18" r="6.2" fill="url(#gGreen)" stroke="#0B0F1A" stroke-width="2.4"/><circle cx="18" cy="18" r="2.6" fill="#FEF08A"/><path d="M6.2 7.2l1.8-1.2" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/></svg>'
};

export function uiIcon(name, cls = 'ui-ico') {
    const svg = UI_ICONS[name] || '';
    return svg ? `<span class="${cls}" aria-hidden="true">${svg}</span>` : '';
}

export function hudIcon(svg) {
    return `<span class="hud-ico" aria-hidden="true">${svg}</span>`;
}

export function inlineKeySvg(tier = 'iron') {
    const svg = KEY_SVGS[tier] || SVG_KEY_IRON;
    return `<span class="inline-curr-ico">${svg}</span>`;
}

export function inlineCurrSvg(kind) {
    if (KEY_SVGS[kind]) return `<span class="inline-curr-ico">${KEY_SVGS[kind]}</span>`;
    const svg = (kind === 'keys' || kind === 'key')
        ? SVG_KEY
        : ((kind === 'gems' || kind === 'gem') ? SVG_GEM : SVG_GEAR);
    return `<span class="inline-curr-ico">${svg}</span>`;
}

/* Icone SVG 2.5D Medievali per Ricognizione Nemici & Dossier Nemico (viewBox 0 0 48 48) */
export function getEnemyMiniSvg(def) {
    if (!def) return '';
    const c = def.color || '#ef4444';
    const sh = def.shieldRatio
        ? `<circle cx="24" cy="23" r="21.5" fill="#67e8f9" fill-opacity="0.10" stroke="#67e8f9" stroke-width="1.8" stroke-dasharray="5 3" opacity="0.92"/>`
        : '';
    const shadow = `<ellipse cx="24" cy="42.5" rx="15" ry="3.8" fill="#020617" opacity="0.62"/>`;
    let body = '';

    if (def.boss || def.shape === 'oct') {
        // BOSS MEDIEVALE 2.5D: Signore della Guerra con elmo cornuto, corona d'oro, mantello, ascia e scudo
        body = `
            <!-- Mantello reale + estrusione 2.5D -->
            <path d="M10 22L6 41h36l-4-19z" fill="#0B0F1A"/>
            <path d="M11 21L8 39h32l-3-18z" fill="${c}" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- Spallacci corazzati con spuntoni -->
            <path d="M6 21l8-5 4 9-9 4zM42 21l-8-5-4 9 9 4z" fill="#334155" stroke="#0B0F1A" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M8 21l5-3M40 21l-5-3" stroke="#fde047" stroke-width="1.8" stroke-linecap="round"/>
            <!-- Ascia da battaglia runica (destra) -->
            <path d="M38 11v27" stroke="#78350F" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M38 13c5-1 7 2 7 6s-2 7-7 6z" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/>
            <!-- Corazza torace 2.5D -->
            <rect x="14" y="23" width="20" height="15" rx="4" fill="#1e293b" stroke="#0B0F1A" stroke-width="2.4"/>
            <path d="M24 25v11M17 29h14" stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round"/>
            <!-- Corna d'acciaio -->
            <path d="M15 15C10 13 8 8 11 5c1 4 4 6 7 7zM33 15c5-2 7-7 4-10-1 4-4 6-7 7z" fill="#cbd5e1" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/>
            <!-- Elmo chiuso da Signore della Guerra -->
            <path d="M16 16c0-5 3.6-8 8-8s8 3 8 8v9c0 3-3.6 5-8 5s-8-2-8-5z" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="2.4"/>
            <path d="M19 19h10M24 19v7" stroke="#0B0F1A" stroke-width="2.6" stroke-linecap="round"/>
            <circle cx="21.5" cy="19" r="1.4" fill="#fde047"/><circle cx="26.5" cy="19" r="1.4" fill="#fde047"/>
            <!-- Corona d'oro 3 punte -->
            <path d="M17 11l2-5 5 3.5L29 6l2 5z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>`;
    } else if (def.shape === 'hex') {
        // CAVALIERE PESANTE 2.5D: Elmo da crociato, spallacci, scudo araldico e martello
        body = `
            <!-- Spallacci e busto 2.5D -->
            <rect x="10" y="22" width="28" height="17" rx="5" fill="#0B0F1A" transform="translate(0 2)"/>
            <rect x="10" y="21" width="28" height="17" rx="5" fill="#334155" stroke="#0B0F1A" stroke-width="2.4"/>
            <path d="M12 24h24" stroke="#94a3b8" stroke-width="2" opacity="0.6"/>
            <!-- Scudo a goccia araldico (sinistra/fronte) -->
            <path d="M7 21h14v10c0 6-7 10-7 10s-7-4-7-10z" fill="${c}" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M14 23v15M9.5 28h9" stroke="#f8fafc" stroke-opacity="0.85" stroke-width="2" stroke-linecap="round"/>
            <!-- Pennacchio -->
            <path d="M24 5c4 0 7 3 7 6H17c0-3 3-6 7-6z" fill="${c}" stroke="#0B0F1A" stroke-width="2"/>
            <!-- Elmo crociato 2.5D -->
            <rect x="16" y="10" width="16" height="16" rx="4.5" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="2.4"/>
            <path d="M19 17h10M24 17v6" stroke="#0B0F1A" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M19 13.5h5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>`;
    } else if (def.shape === 'tri') {
        // PREDONE / ASSASSINO MEDIEVALE 2.5D: Cappuccio a punta, mantello e doppie lame
        body = `
            <!-- Mantello sventolante -->
            <path d="M12 23L8 40l16-3 16 3-4-17z" fill="#0B0F1A" transform="translate(0 1.8)"/>
            <path d="M12 22L8 39l16-3 16 3-4-17z" fill="${c}" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- Doppie daghe d'acciaio incrociate -->
            <path d="M7 15l9 14M41 15l-9 14" stroke="#0B0F1A" stroke-width="4.4" stroke-linecap="round"/>
            <path d="M7 15l9 14M41 15l-9 14" stroke="url(#gSteel)" stroke-width="2.2" stroke-linecap="round"/>
            <!-- Cappuccio a punta 2.5D -->
            <path d="M24 6L13 22c0 5 5 8 11 8s11-3 11-8L24 6z" fill="${c}" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
            <ellipse cx="24" cy="22" rx="7" ry="5.2" fill="#0B0F1A"/>
            <circle cx="21" cy="22" r="1.7" fill="#fef08a"/><circle cx="27" cy="22" r="1.7" fill="#fef08a"/>
            <path d="M23 10l-4 7" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.5"/>`;
    } else if (def.shape === 'diamond') {
        // MAGO / ALCHIMISTA / GENIERE 2.5D: Cappello a punta / barile esplosivo o bastone runico
        const prop = def.explodeOnDeath
            ? `<rect x="31" y="22" width="11" height="14" rx="3" fill="#92400E" stroke="#0B0F1A" stroke-width="2"/><path d="M31 26h11M31 32h11" stroke="#475569" stroke-width="1.8"/><path d="M36.5 22c0-3 2.5-4 4-5" stroke="#fde047" stroke-width="2" stroke-linecap="round"/><circle cx="41" cy="16.5" r="2.4" fill="#fb923c"/>`
            : `<path d="M37 14v25" stroke="#78350F" stroke-width="3" stroke-linecap="round"/><circle cx="37" cy="12" r="4.5" fill="${c}" stroke="#0B0F1A" stroke-width="2"/><circle cx="36" cy="11" r="1.5" fill="#ffffff"/>`;
        body = `
            <!-- Tunica arcana 2.5D -->
            <path d="M13 24L10 40h24l-3-16z" fill="${c}" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M22 25v14" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>
            <!-- Volto in ombra -->
            <circle cx="22" cy="21" r="6.5" fill="#0B0F1A" stroke="#0B0F1A" stroke-width="1.6"/>
            <circle cx="19.8" cy="21" r="1.5" fill="#67e8f9"/><circle cx="24.2" cy="21" r="1.5" fill="#67e8f9"/>
            <!-- Cappello da mago a punta 2.5D -->
            <ellipse cx="22" cy="17.5" rx="13" ry="3.8" fill="${c}" stroke="#0B0F1A" stroke-width="2.2"/>
            <path d="M14 17L22 4l8 13z" fill="${c}" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M16 15.5h12" stroke="#fde047" stroke-width="2.2" stroke-linecap="round"/>
            ${prop}`;
    } else if (def.healAura) {
        // CHIERICO / MEDICO MEDIEVALE 2.5D: Saio con cappuccio, bastone sacro e croce luminosa
        body = `
            <path d="M13 23L10 40h24l-3-17z" fill="${c}" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M15 16c0-5.5 3.4-9 7.5-9S30 10.5 30 16v7H15z" fill="${c}" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
            <circle cx="22.5" cy="18" r="5" fill="#0B0F1A"/>
            <circle cx="20.7" cy="18" r="1.3" fill="#ecfdf5"/><circle cx="24.3" cy="18" r="1.3" fill="#ecfdf5"/>
            <!-- Bastone sacro dorato -->
            <path d="M37 12v27" stroke="url(#gGold)" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M33.5 15h7M37 11.5v7" stroke="#ecfdf5" stroke-width="2.4" stroke-linecap="round"/>
            <!-- Croce curativa sul petto -->
            <path d="M22.5 27v8M18.5 31h8" stroke="#ecfdf5" stroke-width="3" stroke-linecap="round"/>`;
    } else {
        // FANTE MEDIEVALE 2.5D: Elmo spangenhelm in ferro, scudo rotondo e spada
        body = `
            <!-- Tunica + mantello -->
            <path d="M13 23L11 40h26l-2-17z" fill="${c}" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- Spada d'acciaio (destra) -->
            <path d="M37 11v21" stroke="url(#gSteel)" stroke-width="3.2" stroke-linecap="round"/>
            <path d="M33 28h8" stroke="url(#gGold)" stroke-width="2.6" stroke-linecap="round"/>
            <!-- Scudo rotondo in legno/ferro (sinistra) -->
            <circle cx="13" cy="30" r="8.2" fill="#92400E" stroke="#0B0F1A" stroke-width="2.4"/>
            <circle cx="13" cy="30" r="5.5" fill="${c}" stroke="#cbd5e1" stroke-width="1.4"/>
            <circle cx="13" cy="30" r="2.1" fill="#e2e8f0" stroke="#0B0F1A" stroke-width="1.2"/>
            <!-- Elmo spangenhelm 2.5D -->
            <path d="M15 19c0-6 4-10 9-10s9 4 9 10v3H15z" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M24 9v14" stroke="#475569" stroke-width="2.2"/>
            <path d="M18 14a7 7 0 0 1 6-3" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.88"/>`;
    }

    const medic = (def.healAura && def.shape !== 'circle')
        ? `<circle cx="38" cy="11" r="6.5" fill="#059669" stroke="#0B0F1A" stroke-width="1.8"/><path d="M38 8v6M35 11h6" stroke="#ecfdf5" stroke-width="2.2" stroke-linecap="round"/>`
        : '';
    return `<svg viewBox="0 0 48 48" fill="none">${shadow}${sh}${body}${medic}</svg>`;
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

export function getModuleAbilityIconKey(m) {
    const lbl = `${m?.label || ''} ${m?.desc || ''} ${m?.effect || ''}`.toLowerCase();
    if (lbl.includes('singolar') || lbl.includes('buco') || lbl.includes('nova') || lbl.includes('gravit')) return 'singularity';
    if (lbl.includes('rifraz') || lbl.includes('sdoppia') || lbl.includes('arc_split') || lbl.includes('prisma')) return 'refraction';
    if (lbl.includes('gelo') || lbl.includes('crio') || lbl.includes('rallent') || lbl.includes('fragil')) return 'frost';
    if (lbl.includes('elett') || lbl.includes('caten') || lbl.includes('tesla') || lbl.includes('volt') || lbl.includes('bobina')) return 'electro';
    if (lbl.includes('fuoco') || lbl.includes('napalm') || lbl.includes('bruciat') || lbl.includes('pirolisi') || lbl.includes('fusione')) return 'fire';
    if (lbl.includes('acido') || lbl.includes('tossic') || lbl.includes('corros') || lbl.includes('virulen')) return 'toxic';
    if (lbl.includes('crit') || lbl.includes('iperfoco')) return 'crit';
    if (lbl.includes('esplos') || lbl.includes('grappolo') || lbl.includes('termob') || lbl.includes('area')) return 'aoe';
    if (lbl.includes('veloc') || lbl.includes('canna') || lbl.includes('caricat') || lbl.includes('cadenza')) return 'rate';
    if (lbl.includes('gittata') || lbl.includes('ottica') || lbl.includes('raggio') || lbl.includes('aura')) return 'range';
    if (lbl.includes('armat') || lbl.includes('perfor')) return 'armor';
    if (lbl.includes('droni') || lbl.includes('sciame')) return 'drone';
    if (lbl.includes('soldat') || lbl.includes('corazz') || lbl.includes('lame')) return 'barracks';
    if (lbl.includes('monet') || lbl.includes('rendit') || lbl.includes('eco')) return 'coin';
    return 'damage';
}

export function cleanModuleTitle(label) {
    return String(label || '').replace(/^[^\wÀ-ÿ+]+/u, '').trim() || String(label || '');
}

/* ============================================================================
 * PARTE 1 — EMBLEMA ESAGONALE CORAZZATO 2.5D CON 7 CORNICI DISTINTE
 * ========================================================================== */
export function getHexEmblemFrameSvg(frameId = 'steel') {
    const palettes = {
        steel:      { rim: 'url(#gSteel)',  innerRim: '#CBD5E1', wing: '#64748B', wingHi: '#E2E8F0', well: '#0E172A', accent: '#94A3B8' },
        orbital:    { rim: 'url(#gBlue)',   innerRim: '#7DD3FC', wing: '#0284C7', wingHi: '#BAE6FD', well: '#0A192F', accent: '#38BDF8' },
        solar:      { rim: 'url(#gOrange)', innerRim: '#FDE047', wing: '#EA580C', wingHi: '#FED7AA', well: '#1C100B', accent: '#FB923C' },
        cryo:       { rim: 'url(#gCyan)',   innerRim: '#CFFAFE', wing: '#0891B2', wingHi: '#ECFEFF', well: '#071B26', accent: '#22D3EE' },
        gold_crown: { rim: 'url(#gGold)',   innerRim: '#FEF08A', wing: '#D97706', wingHi: '#FEF9C3', well: '#1A1308', accent: '#FACC15' },
        cosmic:     { rim: 'url(#gPurple)', innerRim: '#F5D0FE', wing: '#9333EA', wingHi: '#E9D5FF', well: '#140A24', accent: '#E879F9' },
        legend:     { rim: 'url(#gGold)',   innerRim: '#FEF08A', wing: '#E11D48', wingHi: '#FDE047', well: '#1B0C14', accent: '#F43F5E' }
    };
    const p = palettes[frameId] || palettes.steel;

    let backDeco = '';
    let frontDeco = '';

    if (frameId === 'steel') {
        // Piastre metalliche laterali + 6 rivetti lavorati sui vertici
        frontDeco = `
            <path d="M12 18l5-3 2 3-5 3zM52 18l-5-3-2 3 5 3zM12 44l5 3 2-3-5-3zM52 44l-5 3-2-3 5-3z" fill="#CBD5E1" stroke="#0B0F1A" stroke-width="1.2"/>
            <circle cx="32" cy="7.2" r="2" fill="#E2E8F0" stroke="#0B0F1A" stroke-width="1.1"/>
            <circle cx="53.2" cy="19.2" r="1.9" fill="#E2E8F0" stroke="#0B0F1A" stroke-width="1.1"/>
            <circle cx="53.2" cy="42.8" r="1.9" fill="#E2E8F0" stroke="#0B0F1A" stroke-width="1.1"/>
            <circle cx="10.8" cy="19.2" r="1.9" fill="#E2E8F0" stroke="#0B0F1A" stroke-width="1.1"/>
            <circle cx="10.8" cy="42.8" r="1.9" fill="#E2E8F0" stroke="#0B0F1A" stroke-width="1.1"/>
            <circle cx="32" cy="54.8" r="1.9" fill="#94A3B8" stroke="#0B0F1A" stroke-width="1.1"/>
        `;
    } else if (frameId === 'orbital') {
        // Archi radar ciano + nodi circuito luminosi
        backDeco = `
            <path d="M10 11 A27 27 0 0 1 54 11" fill="none" stroke="#38BDF8" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="6 4"/>
            <path d="M54 51 A27 27 0 0 1 10 51" fill="none" stroke="#0284C7" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 4"/>
        `;
        frontDeco = `
            <circle cx="32" cy="5.5" r="2.8" fill="#38BDF8" stroke="#0B0F1A" stroke-width="1.4"/>
            <circle cx="32" cy="5.5" r="1.1" fill="#FFFFFF"/>
            <circle cx="55.5" cy="19" r="2.5" fill="#22D3EE" stroke="#0B0F1A" stroke-width="1.3"/>
            <circle cx="8.5" cy="19" r="2.5" fill="#22D3EE" stroke="#0B0F1A" stroke-width="1.3"/>
            <circle cx="55.5" cy="43" r="2.5" fill="#38BDF8" stroke="#0B0F1A" stroke-width="1.3"/>
            <circle cx="8.5" cy="43" r="2.5" fill="#38BDF8" stroke="#0B0F1A" stroke-width="1.3"/>
            <path d="M1 31h7M56 31h7" stroke="#7DD3FC" stroke-width="2.2" stroke-linecap="round"/>
        `;
    } else if (frameId === 'cryo') {
        // Punte di cristallo di ghiaccio affilate ai 6 vertici
        backDeco = `
            <polygon points="32,-3 36.5,8 27.5,8" fill="#CFFAFE" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
            <polygon points="62,15 52,22 50,14" fill="#67E8F9" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
            <polygon points="2,15 12,22 14,14" fill="#67E8F9" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
            <polygon points="62,47 50,48 52,40" fill="#22D3EE" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
            <polygon points="2,47 14,48 12,40" fill="#22D3EE" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
        `;
        frontDeco = `
            <polygon points="32,1 34.4,6.8 32,9.5 29.6,6.8" fill="#ECFEFF" stroke="#0B0F1A" stroke-width="1.2"/>
            <path d="M16 14l4 3M48 14l-4 3" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>
        `;
    } else if (frameId === 'solar') {
        // Creste angolari dorate/arancio fiammeggianti
        backDeco = `
            <polygon points="32,-3 38,8 32,5 26,8" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
            <polygon points="5,13 15,15 11,24" fill="url(#gOrange)" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
            <polygon points="59,13 49,15 53,24" fill="url(#gOrange)" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
            <polygon points="4,46 13,40 15,49" fill="url(#gRed)" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
            <polygon points="60,46 51,40 49,49" fill="url(#gRed)" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
        `;
        frontDeco = `
            <polygon points="32,3 35.5,7.5 32,11 28.5,7.5" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.3"/>
            <path d="M12 22l-4 9 4 9M52 22l4 9-4 9" stroke="#FDE047" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        `;
    } else if (frameId === 'gold_crown') {
        // Ali scolpite laterali + Corona reale a 3 punte sul vertice superiore
        backDeco = `
            <path d="M9 22L0 17l3 8-4 6 5 5 5-2z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M55 22l9-5-3 8 4 6-5 5-5-2z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
        `;
        frontDeco = `
            <path d="M21 9.5L18.5 1.5l7.5 4.2L32 -2.5l6 8.2 7.5-4.2L43 9.5z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="32" cy="5.8" r="2.2" fill="#F43F5E" stroke="#0B0F1A" stroke-width="1.1"/>
            <circle cx="24.5" cy="6.8" r="1.4" fill="#38BDF8" stroke="#0B0F1A" stroke-width="0.9"/>
            <circle cx="39.5" cy="6.8" r="1.4" fill="#38BDF8" stroke="#0B0F1A" stroke-width="0.9"/>
        `;
    } else if (frameId === 'cosmic') {
        // Anello energetico cosmico rotante + 4 gemme incastonate
        backDeco = `
            <circle class="hex-cosmic-ring" cx="32" cy="31" r="30.5" fill="none" stroke="#E879F9" stroke-width="2.2" stroke-dasharray="10 5 3 5" opacity="0.92"/>
            <circle cx="32" cy="31" r="28" fill="none" stroke="#22D3EE" stroke-width="1.2" opacity="0.65"/>
        `;
        frontDeco = `
            <polygon points="32,1 36,6 32,11 28,6" fill="#22D3EE" stroke="#0B0F1A" stroke-width="1.5"/>
            <polygon points="55,19 59,23 55,27 51,23" fill="#E879F9" stroke="#0B0F1A" stroke-width="1.4"/>
            <polygon points="9,19 13,23 9,27 5,23" fill="#E879F9" stroke="#0B0F1A" stroke-width="1.4"/>
            <polygon points="55,39 59,43 55,47 51,43" fill="#38BDF8" stroke="#0B0F1A" stroke-width="1.4"/>
            <polygon points="9,39 13,43 9,47 5,43" fill="#38BDF8" stroke="#0B0F1A" stroke-width="1.4"/>
        `;
    } else if (frameId === 'legend') {
        // Leggenda OmniSiege: doppie ali cremisi-oro + corona stellare radiante
        backDeco = `
            <circle class="hex-cosmic-ring" cx="32" cy="31" r="30.5" fill="none" stroke="#FDE047" stroke-width="2" stroke-dasharray="8 6" opacity="0.88"/>
            <path d="M9 20L-2 13l4 10-5 8 6 7 6-3z" fill="url(#gRed)" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
            <path d="M55 20l11-7-4 10 5 8-6 7-6-3z" fill="url(#gRed)" stroke="#0B0F1A" stroke-width="1.8" stroke-linejoin="round"/>
        `;
        frontDeco = `
            <polygon points="32,-4 35.2,3.5 43,4.2 37,9 39,13 32,9.5 25,13 27,9 21,4.2 28.8,3.5" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="1.7" stroke-linejoin="round"/>
            <circle cx="32" cy="5.5" r="2.1" fill="#FFFFFF"/>
            <circle cx="9.5" cy="31" r="2.2" fill="#FDE047" stroke="#0B0F1A" stroke-width="1.2"/>
            <circle cx="54.5" cy="31" r="2.2" fill="#FDE047" stroke="#0B0F1A" stroke-width="1.2"/>
        `;
    }

    return `
        <svg class="hex-frame-svg" viewBox="0 0 64 64" fill="none" overflow="visible" aria-hidden="true">
            ${backDeco}
            <!-- Alette metalliche corazzate sx/dx -->
            <polygon points="8,23 1.5,27 1.5,35 8,39" fill="${p.wing}" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/>
            <polygon points="56,23 62.5,27 62.5,35 56,39" fill="${p.wing}" stroke="#0B0F1A" stroke-width="2" stroke-linejoin="round"/>
            <path d="M3.5 28.5L7 26.5M60.5 28.5L57 26.5" stroke="${p.wingHi}" stroke-width="1.4" stroke-linecap="round"/>
            <!-- Estrusione 3D inferiore (#0B0F1A) -->
            <polygon points="32,8 56,21 56,48.5 32,61.5 8,48.5 8,21" fill="#0B0F1A" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- Scocca esagonale esterna smussata 2.5D -->
            <polygon points="32,4 56,17.5 56,44.5 32,58 8,44.5 8,17.5" fill="${p.rim}" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
            <!-- Riflesso metallico bordo superiore -->
            <path d="M10.5 18.8L32 6.8L53.5 18.8" stroke="#FFFFFF" stroke-opacity="0.62" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- Cavità esagonale interna incassata -->
            <polygon points="32,9.5 51,20 51,42 32,52.5 13,42 13,20" fill="${p.well}" stroke="${p.innerRim}" stroke-width="1.6" stroke-linejoin="round"/>
            ${frontDeco}
        </svg>
    `;
}

/* ============================================================================
 * PARTE 2 — 3 PROPOSTE RICCHE STILE VIDEOGIOCO MOBILE (viewBox 0 0 64 64)
 * Prospettiva 3/4, inclinazioni dinamiche, sfaccettature glossy, 0 gradienti duplicati!
 * ========================================================================== */
export const ICON_PROPOSALS = [
    {
        id: 1,
        name: 'Proposta 1 — Supercell / Clash Glossy 3D',
        tagline: 'Gemma esagonale lucida, chiave d\'oro inclinata -38°, pila di monete 3/4, ingranaggio estruso 3D e fulmine cartoon.',
        icons: {
            gem: `<svg viewBox="0 0 64 64" fill="none">
                <g transform="rotate(-7 32 32)">
                    <!-- Ombra 3D inferiore -->
                    <polygon points="32,7 54,19 52,47 32,60 12,47 10,19" fill="#0B0F1A"/>
                    <!-- Corpo cristallo principale -->
                    <polygon points="32,4 54,16 52,44 32,57 12,44 10,16" fill="#0284C7" stroke="#0B0F1A" stroke-width="3.6" stroke-linejoin="round"/>
                    <!-- Facce laterali illuminate/ombreggiate -->
                    <polygon points="32,6 52,17 42,24 32,14" fill="#E0F2FE"/>
                    <polygon points="32,6 12,17 22,24 32,14" fill="#7DD3FC"/>
                    <polygon points="12,17 22,24 22,40 13,43" fill="#0369A1"/>
                    <polygon points="52,17 42,24 42,40 51,43" fill="#38BDF8"/>
                    <polygon points="13,43 22,40 32,48 32,55" fill="#1E3A8A"/>
                    <polygon points="51,43 42,40 32,48 32,55" fill="#0284C7"/>
                    <!-- Tavola centrale glossy -->
                    <polygon points="32,14 42,24 42,40 32,48 22,40 22,24" fill="url(#gCyan)" stroke="#BAE6FD" stroke-width="1.4" stroke-linejoin="round"/>
                    <!-- Riflesso candy diagonale -->
                    <path d="M23 23l11-8 5 4-16 14z" fill="#FFFFFF" opacity="0.72"/>
                    <ellipse cx="22" cy="18" rx="4.5" ry="2.2" transform="rotate(-32 22 18)" fill="#FFFFFF"/>
                    <!-- Scintille -->
                    <path d="M51 7l1.8 4.4 4.4 1.8-4.4 1.8-1.8 4.4-1.8-4.4-4.4-1.8 4.4-1.8L51 7z" fill="#FFFFFF" stroke="#0B0F1A" stroke-width="1.2"/>
                    <circle cx="14" cy="50" r="2.2" fill="#BAE6FD"/>
                </g>
            </svg>`,
            key: `<svg viewBox="0 0 64 64" fill="none">
                <g transform="rotate(-36 32 32)">
                    <!-- Estrusione 3D scura sotto -->
                    <g transform="translate(0 4)" fill="#0B0F1A">
                        <circle cx="19" cy="31" r="14.5"/>
                        <rect x="30" y="25" width="30" height="12" rx="4"/>
                        <rect x="43" y="34" width="6.5" height="11" rx="2"/>
                        <rect x="52" y="34" width="6.5" height="14" rx="2"/>
                    </g>
                    <!-- Ombra metallo inferiore (oro scuro) -->
                    <circle cx="19" cy="33" r="14.5" fill="#B45309" stroke="#0B0F1A" stroke-width="3.6"/>
                    <path d="M31 27h26a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4h-1.5v10a2.5 2.5 0 0 1-2.5 2.5h-3a2.5 2.5 0 0 1-2.5-2.5V39h-3v7a2.5 2.5 0 0 1-2.5 2.5h-2.5a2.5 2.5 0 0 1-2.5-2.5v-7H31z" fill="#B45309" stroke="#0B0F1A" stroke-width="3.6" stroke-linejoin="round"/>
                    <!-- Corpo chiave oro lucido -->
                    <circle cx="19" cy="30" r="14.2" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.4"/>
                    <path d="M30.5 24.5h26a3.5 3.5 0 0 1 3.5 3.5v4a3.5 3.5 0 0 1-3.5 3.5H55v9a2.2 2.2 0 0 1-2.2 2.2h-2.6a2.2 2.2 0 0 1-2.2-2.2v-9h-3.5v6.5a2.2 2.2 0 0 1-2.2 2.2h-2.4a2.2 2.2 0 0 1-2.2-2.2v-6.5h-7.2z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.4" stroke-linejoin="round"/>
                    <!-- Gemma rubino incastonata nella testa -->
                    <circle cx="19" cy="30" r="7.5" fill="#78350F" stroke="#0B0F1A" stroke-width="2.2"/>
                    <polygon points="19,24.2 24.5,30 19,35.8 13.5,30" fill="url(#gRed)" stroke="#0B0F1A" stroke-width="1.6"/>
                    <polygon points="19,24.8 23.4,30 19,29.5" fill="#FECACA"/>
                    <!-- Riflessi glossy bianchi -->
                    <path d="M10.5 23.5a11 11 0 0 1 11.5-4.8" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
                    <path d="M33 27.6h21" stroke="#FFFBEB" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>
                </g>
            </svg>`,
            gear: `<svg viewBox="0 0 64 64" fill="none">
                <!-- Estrusione 3D inferiore -->
                <g transform="translate(0 4.5)">
                    <path d="M26 5h12l2.2 6.8c1.7.5 3.3 1.2 4.8 2.1l6.4-3.3 8.4 8.4-3.3 6.4c.9 1.5 1.6 3.1 2.1 4.8L65 32.4v12l-6.8 2.2c-.5 1.7-1.2 3.3-2.1 4.8l3.3 6.4-8.4 8.4-6.4-3.3c-1.5.9-3.1 1.6-4.8 2.1L38 71.8H26l-2.2-6.8c-1.7-.5-3.3-1.2-4.8-2.1l-6.4 3.3-8.4-8.4 3.3-6.4c-.9-1.5-1.6-3.1-2.1-4.8L-1.4 44.4v-12l6.8-2.2c.5-1.7 1.2-3.3 2.1-4.8l-3.3-6.4 8.4-8.4 6.4 3.3c1.5-.9 3.1-1.6 4.8-2.1L26 5z" transform="scale(0.84) translate(5.5 -2)" fill="#0B0F1A"/>
                </g>
                <!-- Lato 3D blu scuro -->
                <g transform="translate(0 3)">
                    <path d="M26 5h12l2.2 6.8c1.7.5 3.3 1.2 4.8 2.1l6.4-3.3 8.4 8.4-3.3 6.4c.9 1.5 1.6 3.1 2.1 4.8L65 32.4v12l-6.8 2.2c-.5 1.7-1.2 3.3-2.1 4.8l3.3 6.4-8.4 8.4-6.4-3.3c-1.5.9-3.1 1.6-4.8 2.1L38 71.8H26l-2.2-6.8c-1.7-.5-3.3-1.2-4.8-2.1l-6.4 3.3-8.4-8.4 3.3-6.4c-.9-1.5-1.6-3.1-2.1-4.8L-1.4 44.4v-12l6.8-2.2c.5-1.7 1.2-3.3 2.1-4.8l-3.3-6.4 8.4-8.4 6.4 3.3c1.5-.9 3.1-1.6 4.8-2.1L26 5z" transform="scale(0.84) translate(5.5 -2)" fill="#0C4A6E" stroke="#0B0F1A" stroke-width="3.8" stroke-linejoin="round"/>
                </g>
                <!-- Faccia superiore ingranaggio -->
                <path d="M26 5h12l2.2 6.8c1.7.5 3.3 1.2 4.8 2.1l6.4-3.3 8.4 8.4-3.3 6.4c.9 1.5 1.6 3.1 2.1 4.8L65 32.4v12l-6.8 2.2c-.5 1.7-1.2 3.3-2.1 4.8l3.3 6.4-8.4 8.4-6.4-3.3c-1.5.9-3.1 1.6-4.8 2.1L38 71.8H26l-2.2-6.8c-1.7-.5-3.3-1.2-4.8-2.1l-6.4 3.3-8.4-8.4 3.3-6.4c-.9-1.5-1.6-3.1-2.1-4.8L-1.4 44.4v-12l6.8-2.2c.5-1.7 1.2-3.3 2.1-4.8l-3.3-6.4 8.4-8.4 6.4 3.3c1.5-.9 3.1-1.6 4.8-2.1L26 5z" transform="scale(0.84) translate(5.5 -2)" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="3.6" stroke-linejoin="round"/>
                <!-- Anello interno + bullone oro -->
                <circle cx="31.5" cy="30.5" r="15.5" fill="#075985" stroke="#BAE6FD" stroke-width="2.2"/>
                <circle cx="31.5" cy="30.5" r="11" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="2.6"/>
                <polygon points="31.5,22.5 38.5,26.5 38.5,34.5 31.5,38.5 24.5,34.5 24.5,26.5" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.4" stroke-linejoin="round"/>
                <circle cx="31.5" cy="30.5" r="3" fill="#FFFBEB"/>
                <path d="M18 19a18 18 0 0 1 22-3" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.88"/>
            </svg>`,
            energy: `<svg viewBox="0 0 64 64" fill="none">
                <!-- Alone luminoso cartoon -->
                <circle cx="32" cy="32" r="24" fill="#84CC16" opacity="0.18"/>
                <!-- Estrusione 3D scura -->
                <path d="M39 7L12 36h16l-5 24 30-31H37L39 7z" fill="#0B0F1A" transform="translate(0 3)"/>
                <!-- Fulmine bombato cartoon -->
                <path d="M38.5 5.5C39 4 41.2 4.5 41 6.2L37.8 25h14.2c1.8 0 2.8 2.1 1.6 3.5L25.5 58.2c-1.2 1.3-3.4.3-3-1.4L26.2 37H12.5c-1.8 0-2.8-2.1-1.6-3.5L38.5 5.5z" fill="url(#gGreen)" stroke="#0B0F1A" stroke-width="3.8" stroke-linejoin="round"/>
                <!-- Nucleo giallo-lime super saturo -->
                <path d="M36.5 13L18.5 32.5h12.2l-3 15.8 18-19.3H33.5L36.5 13z" fill="#FDE047"/>
                <!-- Riflesso bianco lucido -->
                <path d="M35 12L22 27.5" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
                <!-- Scintille elettriche -->
                <path d="M51 12l2 4 4 2-4 2-2 4-2-4-4-2 4-2 2-4z" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.2"/>
                <circle cx="14" cy="48" r="2.6" fill="#BEF264" stroke="#0B0F1A" stroke-width="1.2"/>
            </svg>`,
            coin: `<svg viewBox="0 0 64 64" fill="none">
                <!-- Moneta inferiore (pila 3/4) -->
                <ellipse cx="34" cy="46" rx="23" ry="13" fill="#0B0F1A"/>
                <ellipse cx="34" cy="43" rx="22" ry="12" fill="#92400E" stroke="#0B0F1A" stroke-width="3.4"/>
                <ellipse cx="34" cy="39" rx="22" ry="12" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.2"/>
                <!-- Moneta superiore inclinata 3/4 -->
                <ellipse cx="29" cy="30" rx="22" ry="14" fill="#B45309" stroke="#0B0F1A" stroke-width="3.6"/>
                <ellipse cx="29" cy="24.5" rx="22" ry="14" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.6"/>
                <ellipse cx="29" cy="24.5" rx="16.2" ry="9.8" fill="#F59E0B" stroke="#92400E" stroke-width="2.2"/>
                <!-- Stella in rilievo schiacciata in prospettiva -->
                <polygon points="29,16.5 32.2,21.5 39,22.2 34,25.5 35.5,30.5 29,28 22.5,30.5 24,25.5 19,22.2 25.8,21.5" fill="#FFFBEB" stroke="#92400E" stroke-width="1.8" stroke-linejoin="round"/>
                <!-- Fascio riflesso diagonale glossy -->
                <path d="M14 19.5c3.5-3.5 9-5.5 15-5.5" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
                <path d="M49 9l1.8 4 4 1.8-4 1.8-1.8 4-1.8-4-4-1.8 4-1.8L49 9z" fill="#FFFFFF" stroke="#0B0F1A" stroke-width="1.1"/>
            </svg>`
        }
    },
    {
        id: 2,
        name: 'Proposta 2 — Brawl / Toy-Pop Isometric 3D',
        tagline: 'Cluster di cristalli viola/ciano, chiave grassoccia da forziere, ingranaggio turbo bicolore, ampolla energia e moneta Brawl.',
        icons: {
            gem: `<svg viewBox="0 0 64 64" fill="none">
                <!-- Cristallo sx -->
                <polygon points="15,24 25,30 22,52 9,46 7,32" fill="url(#gPurple)" stroke="#0B0F1A" stroke-width="3.2" stroke-linejoin="round"/>
                <!-- Cristallo dx -->
                <polygon points="49,22 57,31 54,48 41,52 40,30" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="3.2" stroke-linejoin="round"/>
                <!-- Cristallo centrale massiccio -->
                <polygon points="32,5 48,18 44,50 32,59 20,50 16,18" fill="url(#gPurple)" stroke="#0B0F1A" stroke-width="3.6" stroke-linejoin="round"/>
                <polygon points="32,7 46,19 32,26 18,19" fill="#F5D0FE"/>
                <polygon points="18,19 32,26 32,57 21,49" fill="#7E22CE"/>
                <polygon points="46,19 32,26 32,57 43,49" fill="#C084FC"/>
                <polygon points="32,16 39,24 32,42 25,24" fill="#E879F9" stroke="#FDF4FF" stroke-width="1.3"/>
                <ellipse cx="26" cy="18" rx="4.2" ry="2" transform="rotate(-35 26 18)" fill="#FFFFFF"/>
                <path d="M51 8l1.6 3.8 3.8 1.6-3.8 1.6-1.6 3.8-1.6-3.8-3.8-1.6 3.8-1.6L51 8z" fill="#FFFFFF" stroke="#0B0F1A" stroke-width="1.2"/>
            </svg>`,
            key: `<svg viewBox="0 0 64 64" fill="none">
                <g transform="rotate(-34 32 32)">
                    <!-- Testa a stella grassoccia Brawl -->
                    <polygon points="18,13 23,21 32,22 25.5,29 27,38 18,33.5 9,38 10.5,29 4,22 13,21" transform="translate(0 3.5)" fill="#0B0F1A"/>
                    <path d="M27 25.5h29a4.5 4.5 0 0 1 4.5 4.5v4a4.5 4.5 0 0 1-4.5 4.5h-2v8.5a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3v-8.5h-3v6a3 3 0 0 1-3 3h-3a3 3 0 0 1-3-3v-6h-5z" transform="translate(0 3)" fill="#0B0F1A"/>
                    <path d="M27 24h29a4.5 4.5 0 0 1 4.5 4.5v4a4.5 4.5 0 0 1-4.5 4.5h-2v8.5a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3V37h-3v6a3 3 0 0 1-3 3h-3a3 3 0 0 1-3-3v-6h-5z" fill="url(#gOrange)" stroke="#0B0F1A" stroke-width="3.6" stroke-linejoin="round"/>
                    <polygon points="18,11 23.2,20 33,21.5 26,28.5 27.6,38.5 18,33.8 8.4,38.5 10,28.5 3,21.5 12.8,20" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.6" stroke-linejoin="round"/>
                    <circle cx="18" cy="26.5" r="5" fill="#0B1120" stroke="#FEF08A" stroke-width="2"/>
                    <circle cx="18" cy="26.5" r="2.2" fill="#22D3EE"/>
                    <path d="M31 27.5h23" stroke="#FEF08A" stroke-width="2.8" stroke-linecap="round"/>
                </g>
            </svg>`,
            gear: `<svg viewBox="0 0 64 64" fill="none">
                <!-- Turbo ingranaggio bicolore arancio + acciaio 3D -->
                <g transform="translate(0 3.5)" fill="#0B0F1A">
                    <path d="M25 6h14l2.5 7.5 7-4 7 7-4 7L59 26v14l-7.5 2.5 4 7-7 7-7-4L39 60H25l-2.5-7.5-7 4-7-7 4-7L5 40V26l7.5-2.5-4-7 7-7 7 4L25 6z" transform="scale(0.88) translate(4 1)"/>
                </g>
                <path d="M25 6h14l2.5 7.5 7-4 7 7-4 7L59 26v14l-7.5 2.5 4 7-7 7-7-4L39 60H25l-2.5-7.5-7 4-7-7 4-7L5 40V26l7.5-2.5-4-7 7-7 7 4L25 6z" transform="scale(0.88) translate(4 -1)" fill="url(#gOrange)" stroke="#0B0F1A" stroke-width="3.8" stroke-linejoin="round"/>
                <circle cx="32" cy="31" r="16" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="3.2"/>
                <circle cx="32" cy="31" r="9.5" fill="#0F172A" stroke="#0B0F1A" stroke-width="2.4"/>
                <circle cx="32" cy="31" r="5.5" fill="url(#gCyan)"/>
                <circle cx="29.5" cy="28.5" r="1.8" fill="#FFFFFF"/>
                <path d="M19 20a16 16 0 0 1 19-4" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.9"/>
            </svg>`,
            energy: `<svg viewBox="0 0 64 64" fill="none">
                <!-- Ampolla / Batteria Energia da videogioco mobile -->
                <rect x="18" y="13" width="28" height="44" rx="11" fill="#0B0F1A" transform="translate(0 3)"/>
                <rect x="23" y="5" width="18" height="9" rx="3.5" fill="url(#gSteel)" stroke="#0B0F1A" stroke-width="3.4"/>
                <rect x="17" y="13" width="30" height="44" rx="11" fill="#14532D" stroke="#0B0F1A" stroke-width="3.6"/>
                <!-- Liquido neon verde interno -->
                <rect x="20.5" y="21" width="23" height="32.5" rx="7.5" fill="url(#gGreen)"/>
                <ellipse cx="32" cy="21" rx="11.5" ry="3.2" fill="#ECFCCB"/>
                <!-- Fulmine lucido al centro -->
                <path d="M35.5 20L24 35h7.2l-2 13 11.8-15.5h-7.2L35.5 20z" fill="#FEF08A" stroke="#0B0F1A" stroke-width="2.2" stroke-linejoin="round"/>
                <!-- Riflesso vetro laterale -->
                <path d="M22 19v24" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
                <circle cx="22" cy="48" r="1.8" fill="#FFFFFF" opacity="0.75"/>
            </svg>`,
            coin: `<svg viewBox="0 0 64 64" fill="none">
                <g transform="rotate(-8 32 32)">
                    <!-- Spessore 3D -->
                    <circle cx="32" cy="36" r="24" fill="#0B0F1A"/>
                    <circle cx="32" cy="34.5" r="23.5" fill="#B45309" stroke="#0B0F1A" stroke-width="3.6"/>
                    <!-- Faccia moneta -->
                    <circle cx="32" cy="30" r="23.5" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.6"/>
                    <circle cx="32" cy="30" r="17.5" fill="#D97706" stroke="#FEF08A" stroke-width="2.2"/>
                    <!-- Fascia lucida diagonale -->
                    <path d="M18 19l11-6 14 28-11 6z" fill="#FEF08A" opacity="0.32"/>
                    <!-- Corona / Scudo coniato -->
                    <path d="M20 24l5.5 5L32 19.5l6.5 9.5 5.5-5-2.5 14.5H22.5L20 24z" fill="#FFFBEB" stroke="#92400E" stroke-width="2.2" stroke-linejoin="round"/>
                    <path d="M15 21a19 19 0 0 1 13-9" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
                </g>
            </svg>`
        }
    },
    {
        id: 3,
        name: 'Proposta 3 — Rush Royale / Fantasy-SciFi 3D',
        tagline: 'Gemma zaffiro taglio reale, chiave alata arcana -40°, ingranaggio ottone/cobalto, sfera fulmine e moneta reale 3/4.',
        icons: {
            gem: `<svg viewBox="0 0 64 64" fill="none">
                <!-- Gemma zaffiro taglio goccia/ottagono reale -->
                <polygon points="32,5 53,22 46,52 32,60 18,52 11,22" fill="#0B0F1A" transform="translate(0 2.5)"/>
                <polygon points="32,4 53,21 46,50 32,59 18,50 11,21" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="3.6" stroke-linejoin="round"/>
                <polygon points="32,6 50,21 32,27 14,21" fill="#E0F2FE"/>
                <polygon points="14,21 32,27 24,48 19,49" fill="#1D4ED8"/>
                <polygon points="50,21 32,27 40,48 45,49" fill="#38BDF8"/>
                <polygon points="32,27 40,48 32,57 24,48" fill="#0284C7"/>
                <polygon points="32,14 42,23 32,44 22,23" fill="url(#gCyan)" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round"/>
                <ellipse cx="26" cy="18" rx="4.5" ry="2.2" transform="rotate(-28 26 18)" fill="#FFFFFF"/>
                <path d="M14 11l1.8 4 4 1.8-4 1.8-1.8 4-1.8-4-4-1.8 4-1.8L14 11z" fill="#FFFFFF" stroke="#0B0F1A" stroke-width="1.1"/>
            </svg>`,
            key: `<svg viewBox="0 0 64 64" fill="none">
                <g transform="rotate(-40 32 32)">
                    <!-- Chiave alata reale -->
                    <path d="M17 14c-6 0-12 5-12 13s6 13 12 13c4 0 8-2 10-5h28l5-5-5-5h-4v-6h-5v6h-4v-4h-5v4H27c-2-3-6-5-10-5z" transform="translate(0 4)" fill="#0B0F1A"/>
                    <!-- Alette sulla testa -->
                    <path d="M9 17L2 10l4 11-4 7 7 3zM27 17l5-7-2 10z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="2.6" stroke-linejoin="round"/>
                    <path d="M27 26.5h29l4.5 4.5-4.5 4.5h-2.5v9h-5v-9h-3.5v6.5h-4.5v-6.5H27z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.4" stroke-linejoin="round"/>
                    <polygon points="18,16 29,23 29,39 18,46 7,39 7,23" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.4" stroke-linejoin="round"/>
                    <polygon points="18,22 24,26 24,36 18,40 12,36 12,26" fill="#0F172A" stroke="#FEF08A" stroke-width="1.6"/>
                    <polygon points="18,25 21.5,31 18,37 14.5,31" fill="#22D3EE"/>
                    <path d="M29.5 29.5h23" stroke="#FFFBEB" stroke-width="2.4" stroke-linecap="round"/>
                </g>
            </svg>`,
            gear: `<svg viewBox="0 0 64 64" fill="none">
                <!-- Ingranaggio pesante ottone + cobalto -->
                <g transform="translate(0 3.5)" fill="#0B0F1A">
                    <path d="M26 4h12l2.5 8 7.5-4.2 6.5 11.2-7.2 4.8c.5 2 .5 4.4 0 6.4l7.2 4.8-6.5 11.2-7.5-4.2-2.5 8H26l-2.5-8-7.5 4.2-6.5-11.2 7.2-4.8c-.5-2-.5-4.4 0-6.4L9.5 19l6.5-11.2 7.5 4.2L26 4z" transform="scale(0.92) translate(2.5 2)"/>
                </g>
                <path d="M26 4h12l2.5 8 7.5-4.2 6.5 11.2-7.2 4.8c.5 2 .5 4.4 0 6.4l7.2 4.8-6.5 11.2-7.5-4.2-2.5 8H26l-2.5-8-7.5 4.2-6.5-11.2 7.2-4.8c-.5-2-.5-4.4 0-6.4L9.5 19l6.5-11.2 7.5 4.2L26 4z" transform="scale(0.92) translate(2.5 0)" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.6" stroke-linejoin="round"/>
                <circle cx="32" cy="31" r="16.5" fill="#1E3A8A" stroke="#0B0F1A" stroke-width="3"/>
                <circle cx="32" cy="31" r="13" fill="url(#gBlue)" stroke="#BAE6FD" stroke-width="1.8"/>
                <circle cx="32" cy="31" r="7" fill="#0B1120" stroke="#0B0F1A" stroke-width="2.4"/>
                <circle cx="32" cy="31" r="3.6" fill="#FEF08A"/>
                <circle cx="32" cy="18.5" r="2" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.2"/>
                <circle cx="32" cy="43.5" r="2" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.2"/>
                <circle cx="19.5" cy="31" r="2" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.2"/>
                <circle cx="44.5" cy="31" r="2" fill="#FEF08A" stroke="#0B0F1A" stroke-width="1.2"/>
            </svg>`,
            energy: `<svg viewBox="0 0 64 64" fill="none">
                <!-- Sfera energia elettrica + fulmine dorato sporgente -->
                <circle cx="32" cy="34" r="21" fill="#0B0F1A"/>
                <circle cx="32" cy="32" r="21" fill="url(#gBlue)" stroke="#0B0F1A" stroke-width="3.6"/>
                <circle cx="32" cy="32" r="16" fill="#0C4A6E" stroke="#7DD3FC" stroke-width="1.8"/>
                <path d="M18 23a17 17 0 0 1 13-7" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" opacity="0.85"/>
                <path d="M37 4L16 33h13.5l-4 27L49 27.5H35.5L37 4z" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.4" stroke-linejoin="round"/>
                <path d="M35.2 12L23 29.8h9.5l-2.4 16.5L43 30.2h-9.5L35.2 12z" fill="#FFFBEB"/>
            </svg>`,
            coin: `<svg viewBox="0 0 64 64" fill="none">
                <!-- Moneta reale 3/4 con bordo doppio e fulmine inciso -->
                <ellipse cx="32" cy="37" rx="24" ry="20" fill="#0B0F1A"/>
                <ellipse cx="32" cy="35" rx="23.5" ry="19.5" fill="#92400E" stroke="#0B0F1A" stroke-width="3.6"/>
                <ellipse cx="32" cy="29.5" rx="23.5" ry="19.5" fill="url(#gGold)" stroke="#0B0F1A" stroke-width="3.6"/>
                <ellipse cx="32" cy="29.5" rx="18" ry="14.5" fill="#B45309" stroke="#FEF08A" stroke-width="2"/>
                <ellipse cx="32" cy="29.5" rx="15" ry="12" fill="url(#gOrange)"/>
                <polygon points="32,19 36.2,26 44,27 38,32 39.5,39.5 32,35.8 24.5,39.5 26,32 20,27 27.8,26" fill="#FEF08A" stroke="#78350F" stroke-width="1.8" stroke-linejoin="round"/>
                <path d="M15 22a19 15 0 0 1 14-8" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
            </svg>`
        }
    }
];
