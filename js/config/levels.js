/* Generatore Piazzole e 6 Zone Tematiche (Curva Difficoltà Roguelite: ~2, 3, 4, 6, 9, 12 run) */
export function makeRingPads(count, radius, startAngle, unlockedIndices, bonusMap, unlockCostBase) {
    const pads = [];
    for (let i = 0; i < count; i++) {
        const a = startAngle + (i * Math.PI * 2) / count;
        pads.push({
            x: Math.round(Math.cos(a) * radius),
            y: Math.round(Math.sin(a) * radius),
            unlocked: unlockedIndices.includes(i),
            unlockCost: unlockCostBase + (i % 3) * 15,
            bonus: bonusMap[i] || null
        });
    }
    return pads;
}

/* 6 ZONE TEMATICHE DA 20 ROUND CON REWARD A ROUND 10 / 15 / 20 */
export const LEVELS = [
    {
        id: 1, name: 'Cintura Orbitale', diff: 'Tattico', diffColor: '#34d399', waves: 20,
        hpMult: 1.38, dmgMult: 1.15, spdMult: 1.02, powerRec: 130,
        desc: 'Stazione orbitale a 360° • Droni e Corazzati',
        theme: { bg: '#081020', glow: 'rgba(56,189,248,0.12)', grid: 'rgba(56,189,248,0.07)', ring: 'rgba(56,189,248,0.14)', weather: 'stars', accent: '#38bdf8' },
        enemies: { basic: 'drone', fast: 'scout', heavy: 'armored', boss: 'boss_orbital' },
        milestones: {
            10: { tech: 40, keys: 1, gems: 12, chest: 'bronze' },
            15: { tech: 65, keys: 2, gems: 18, chest: 'gold' },
            20: { tech: 100, keys: 3, gems: 35, chest: 'crystal' }
        },
        pads: [
            ...makeRingPads(6, 135, -Math.PI / 2, [0, 1, 2, 3, 4, 5], { 0: 'spd', 3: 'spd' }, 55),
            ...makeRingPads(6, 235, -Math.PI / 2 + Math.PI / 6, [], { 1: 'dmg', 4: 'rng' }, 70)
        ]
    },
    {
        id: 2, name: 'Dune Cremisi', diff: 'Impegnativo', diffColor: '#fbbf24', waves: 20,
        hpMult: 2.05, dmgMult: 1.38, spdMult: 1.05, powerRec: 250,
        desc: 'Deserto marziano • Predoni veloci e Scarabei corazzati',
        theme: { bg: '#160d09', glow: 'rgba(251,146,60,0.14)', grid: 'rgba(251,146,60,0.07)', ring: 'rgba(245,158,11,0.16)', weather: 'sand', accent: '#fb923c' },
        enemies: { basic: 'scorpion', fast: 'raider', heavy: 'scarab', boss: 'boss_dune' },
        milestones: {
            10: { tech: 60, keys: 1, gems: 15, chest: 'bronze' },
            15: { tech: 90, keys: 2, gems: 25, chest: 'gold' },
            20: { tech: 140, keys: 4, gems: 45, chest: 'crystal' }
        },
        pads: [
            { x: 0, y: -125, unlocked: true, unlockCost: 0, bonus: 'spd' },
            { x: 125, y: 0, unlocked: true, unlockCost: 0, bonus: null },
            { x: 0, y: 125, unlocked: true, unlockCost: 0, bonus: 'spd' },
            { x: -125, y: 0, unlocked: true, unlockCost: 0, bonus: null },
            { x: -125, y: -125, unlocked: true, unlockCost: 0, bonus: 'dmg' },
            { x: 125, y: 125, unlocked: true, unlockCost: 0, bonus: 'dmg' },
            { x: 125, y: -125, unlocked: false, unlockCost: 65, bonus: 'rng' },
            { x: -125, y: 125, unlocked: false, unlockCost: 65, bonus: 'rng' },
            { x: 0, y: -235, unlocked: false, unlockCost: 80, bonus: 'dmg' },
            { x: 235, y: 0, unlocked: false, unlockCost: 80, bonus: 'spd' },
            { x: 0, y: 235, unlocked: false, unlockCost: 80, bonus: 'dmg' },
            { x: -235, y: 0, unlocked: false, unlockCost: 80, bonus: 'spd' }
        ]
    },
    {
        id: 3, name: 'Ghiacciaio Criogenico', diff: 'Avanzato', diffColor: '#38bdf8', waves: 20,
        hpMult: 2.95, dmgMult: 1.65, spdMult: 1.08, powerRec: 420,
        desc: 'Abisso glaciale • Golem rigeneranti e Spettri scudati',
        theme: { bg: '#071521', glow: 'rgba(103,232,249,0.14)', grid: 'rgba(125,211,252,0.08)', ring: 'rgba(56,189,248,0.18)', weather: 'snow', accent: '#67e8f9' },
        enemies: { basic: 'cryo_wraith', fast: 'shard', heavy: 'frost_golem', boss: 'boss_frost' },
        milestones: {
            10: { tech: 85, keys: 2, gems: 20, chest: 'bronze' },
            15: { tech: 125, keys: 3, gems: 30, chest: 'gold' },
            20: { tech: 190, keys: 4, gems: 55, chest: 'crystal' }
        },
        pads: [
            ...makeRingPads(6, 130, 0, [0, 1, 2, 3, 4, 5], { 1: 'dmg', 4: 'dmg' }, 65),
            ...makeRingPads(8, 240, Math.PI / 8, [], { 0: 'rng', 2: 'spd', 4: 'rng', 6: 'spd' }, 80)
        ]
    },
    {
        id: 4, name: 'Forgia Vulcanica', diff: 'Difficile', diffColor: '#fb923c', waves: 20,
        hpMult: 4.35, dmgMult: 1.98, spdMult: 1.11, powerRec: 660,
        desc: 'Caldera lavica • Colossi d\'Ossidiana immuni al fuoco',
        theme: { bg: '#18090c', glow: 'rgba(239,68,68,0.16)', grid: 'rgba(248,113,113,0.07)', ring: 'rgba(239,68,68,0.18)', weather: 'embers', accent: '#f87171' },
        enemies: { basic: 'pyro', fast: 'magma_imp', heavy: 'obsidian', boss: 'boss_magma' },
        milestones: {
            10: { tech: 115, keys: 2, gems: 25, chest: 'bronze' },
            15: { tech: 165, keys: 3, gems: 40, chest: 'gold' },
            20: { tech: 250, keys: 5, gems: 70, chest: 'crystal' }
        },
        pads: Array.from({ length: 14 }, (_, i) => {
            const a = i * 0.85;
            const r = 115 + i * 14;
            const bonuses = ['spd', null, 'dmg', null, 'rng'];
            return {
                x: Math.round(Math.cos(a) * r),
                y: Math.round(Math.sin(a) * r),
                unlocked: i < 6,
                unlockCost: 65 + i * 9,
                bonus: bonuses[i % bonuses.length]
            };
        })
    },
    {
        id: 5, name: 'Santuario Arcano', diff: 'Esperto', diffColor: '#c084fc', waves: 20,
        hpMult: 6.45, dmgMult: 2.38, spdMult: 1.14, powerRec: 980,
        desc: 'Tempio runico • Scudi energetici e Costrutti antimagia',
        theme: { bg: '#120a24', glow: 'rgba(192,132,252,0.16)', grid: 'rgba(192,132,252,0.08)', ring: 'rgba(232,121,249,0.18)', weather: 'arcane', accent: '#c084fc' },
        enemies: { basic: 'acolyte', fast: 'weaver', heavy: 'runic', boss: 'boss_arcane' },
        milestones: {
            10: { tech: 150, keys: 2, gems: 35, chest: 'bronze' },
            15: { tech: 220, keys: 4, gems: 50, chest: 'gold' },
            20: { tech: 330, keys: 6, gems: 85, chest: 'crystal' }
        },
        pads: [
            ...makeRingPads(8, 145, 0, [0, 1, 3, 4, 6, 7], { 0: 'dmg', 2: 'spd', 4: 'dmg', 6: 'spd' }, 75),
            ...makeRingPads(8, 250, Math.PI / 8, [], { 1: 'rng', 3: 'dmg', 5: 'rng', 7: 'spd' }, 95)
        ]
    },
    {
        id: 6, name: 'Singolarità del Vuoto', diff: 'Estremo', diffColor: '#f43f5e', waves: 20,
        hpMult: 9.60, dmgMult: 2.85, spdMult: 1.18, powerRec: 1450,
        desc: 'Confine cosmico • Divoratori a scissione e Leviatano finale',
        theme: { bg: '#090512', glow: 'rgba(244,63,94,0.16)', grid: 'rgba(244,63,94,0.07)', ring: 'rgba(244,63,94,0.2)', weather: 'void', accent: '#f43f5e' },
        enemies: { basic: 'void_split', fast: 'phase_stalk', heavy: 'juggernaut', boss: 'boss_void' },
        milestones: {
            10: { tech: 200, keys: 3, gems: 45, chest: 'bronze' },
            15: { tech: 290, keys: 5, gems: 65, chest: 'gold' },
            20: { tech: 440, keys: 8, gems: 120, chest: 'crystal' }
        },
        pads: [
            ...makeRingPads(8, 145, 0, [0, 2, 4, 6], { 0: 'dmg', 2: 'spd', 4: 'dmg', 6: 'spd' }, 80),
            ...makeRingPads(8, 255, Math.PI / 8, [], { 1: 'rng', 3: 'dmg', 5: 'rng', 7: 'spd' }, 105)
        ]
    }
];
