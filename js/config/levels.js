/* Generatore Piazzole e 8 Zone Tematiche (Curva Difficoltà Roguelite progressiva su 8 Zone) */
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

/* 8 ZONE TEMATICHE DA 20 ROUND CON REWARD A ROUND 10 / 15 / 20 */
export const LEVELS = [
    {
        id: 1, name: 'Cintura Orbitale', diff: 'Tattico', diffColor: '#34d399', waves: 20,
        hpMult: 1.38, dmgMult: 1.15, spdMult: 1.02, powerRec: 130,
        desc: 'Stazione orbitale a 360° • Droni, Medici e Corazzati',
        theme: { bg: '#081020', glow: 'rgba(56,189,248,0.12)', grid: 'rgba(56,189,248,0.07)', ring: 'rgba(56,189,248,0.14)', weather: 'stars', accent: '#38bdf8' },
        enemies: { basic: 'drone', fast: 'scout', heavy: 'armored', special: 'medic_drone', boss: 'boss_orbital' },
        milestones: {
            10: { tech: 45, keys: 1, gems: 12, chest: 'bronze' },
            15: { tech: 75, keys: 2, gems: 18, chest: 'gold' },
            20: { tech: 115, keys: 3, gems: 35, chest: 'crystal' }
        },
        pads: [
            ...makeRingPads(6, 135, -Math.PI / 2, [0, 1, 2, 3, 4, 5], { 0: 'spd', 3: 'spd' }, 55),
            ...makeRingPads(6, 235, -Math.PI / 2 + Math.PI / 6, [], { 1: 'dmg', 4: 'rng' }, 70)
        ]
    },
    {
        id: 2, name: 'Dune Cremisi', diff: 'Impegnativo', diffColor: '#fbbf24', waves: 20,
        hpMult: 2.05, dmgMult: 1.38, spdMult: 1.05, powerRec: 250,
        desc: 'Deserto marziano • Predoni, Nidi a scissione e Scarabei',
        theme: { bg: '#160d09', glow: 'rgba(251,146,60,0.14)', grid: 'rgba(251,146,60,0.07)', ring: 'rgba(245,158,11,0.16)', weather: 'sand', accent: '#fb923c' },
        enemies: { basic: 'scorpion', fast: 'raider', heavy: 'scarab', special: 'dune_swarm', boss: 'boss_dune' },
        milestones: {
            10: { tech: 65, keys: 1, gems: 15, chest: 'bronze' },
            15: { tech: 100, keys: 2, gems: 25, chest: 'gold' },
            20: { tech: 155, keys: 4, gems: 45, chest: 'crystal' }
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
        desc: 'Abisso glaciale • Golem rigeneranti, Oracoli curatori e Spettri',
        theme: { bg: '#071521', glow: 'rgba(103,232,249,0.14)', grid: 'rgba(125,211,252,0.08)', ring: 'rgba(56,189,248,0.18)', weather: 'snow', accent: '#67e8f9' },
        enemies: { basic: 'cryo_wraith', fast: 'shard', heavy: 'frost_golem', special: 'cryo_healer', boss: 'boss_frost' },
        milestones: {
            10: { tech: 90, keys: 2, gems: 20, chest: 'bronze' },
            15: { tech: 135, keys: 3, gems: 30, chest: 'gold' },
            20: { tech: 205, keys: 4, gems: 55, chest: 'crystal' }
        },
        pads: [
            ...makeRingPads(6, 130, 0, [0, 1, 2, 3, 4, 5], { 1: 'dmg', 4: 'dmg' }, 65),
            ...makeRingPads(8, 240, Math.PI / 8, [], { 0: 'rng', 2: 'spd', 4: 'rng', 6: 'spd' }, 80)
        ]
    },
    {
        id: 4, name: 'Forgia Vulcanica', diff: 'Difficile', diffColor: '#fb923c', waves: 20,
        hpMult: 4.35, dmgMult: 1.98, spdMult: 1.11, powerRec: 660,
        desc: 'Caldera lavica • Colossi d\'Ossidiana e Furie infuocate',
        theme: { bg: '#18090c', glow: 'rgba(239,68,68,0.16)', grid: 'rgba(248,113,113,0.07)', ring: 'rgba(239,68,68,0.18)', weather: 'embers', accent: '#f87171' },
        enemies: { basic: 'pyro', fast: 'magma_imp', heavy: 'obsidian', special: 'ash_runner', boss: 'boss_magma' },
        milestones: {
            10: { tech: 120, keys: 2, gems: 25, chest: 'bronze' },
            15: { tech: 175, keys: 3, gems: 40, chest: 'gold' },
            20: { tech: 265, keys: 5, gems: 70, chest: 'crystal' }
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
        desc: 'Tempio runico • Scudi energetici, Sacerdoti e Costrutti antimagia',
        theme: { bg: '#120a24', glow: 'rgba(192,132,252,0.16)', grid: 'rgba(192,132,252,0.08)', ring: 'rgba(232,121,249,0.18)', weather: 'arcane', accent: '#c084fc' },
        enemies: { basic: 'acolyte', fast: 'weaver', heavy: 'runic', special: 'arcane_medic', boss: 'boss_arcane' },
        milestones: {
            10: { tech: 160, keys: 2, gems: 35, chest: 'bronze' },
            15: { tech: 235, keys: 4, gems: 50, chest: 'gold' },
            20: { tech: 350, keys: 6, gems: 85, chest: 'crystal' }
        },
        pads: [
            ...makeRingPads(8, 145, 0, [0, 1, 3, 4, 6, 7], { 0: 'dmg', 2: 'spd', 4: 'dmg', 6: 'spd' }, 75),
            ...makeRingPads(8, 250, Math.PI / 8, [], { 1: 'rng', 3: 'dmg', 5: 'rng', 7: 'spd' }, 95)
        ]
    },
    {
        id: 6, name: 'Singolarità del Vuoto', diff: 'Estremo', diffColor: '#f43f5e', waves: 20,
        hpMult: 9.60, dmgMult: 2.85, spdMult: 1.18, powerRec: 1450,
        desc: 'Confine cosmico • Divoratori a scissione e Assassini di Fase',
        theme: { bg: '#140819', glow: 'rgba(244,63,94,0.18)', grid: 'rgba(244,114,182,0.07)', ring: 'rgba(244,63,94,0.20)', weather: 'void', accent: '#f43f5e' },
        enemies: { basic: 'void_split', fast: 'phase_stalk', heavy: 'juggernaut', special: 'void_split', boss: 'boss_void' },
        milestones: {
            10: { tech: 210, keys: 3, gems: 45, chest: 'gold' },
            15: { tech: 310, keys: 5, gems: 65, chest: 'crystal' },
            20: { tech: 460, keys: 8, gems: 110, chest: 'crystal' }
        },
        pads: [
            ...makeRingPads(6, 128, -Math.PI / 2, [0, 1, 2, 3, 4, 5], { 0: 'dmg', 2: 'spd', 4: 'dmg' }, 80),
            ...makeRingPads(10, 238, 0, [], { 0: 'rng', 2: 'dmg', 4: 'spd', 6: 'rng', 8: 'dmg' }, 100)
        ]
    },
    {
        id: 7, name: 'Cittadella Cybernetica', diff: 'Incubo', diffColor: '#10b981', waves: 20,
        hpMult: 13.80, dmgMult: 3.35, spdMult: 1.21, powerRec: 2050,
        desc: 'Rete neurale ostile • Spettri olografici, Riparatori Nano e Sentinelle',
        theme: { bg: '#041614', glow: 'rgba(16,185,129,0.16)', grid: 'rgba(52,211,153,0.08)', ring: 'rgba(16,185,129,0.20)', weather: 'cyber', accent: '#10b981' },
        enemies: { basic: 'cyber_bot', fast: 'cyber_stealth', heavy: 'cyber_titan', special: 'cyber_medic', boss: 'boss_cyber' },
        milestones: {
            10: { tech: 270, keys: 4, gems: 55, chest: 'gold' },
            15: { tech: 390, keys: 6, gems: 80, chest: 'crystal' },
            20: { tech: 580, keys: 10, gems: 140, chest: 'mythic' }
        },
        pads: [
            ...makeRingPads(8, 138, Math.PI / 8, [0, 1, 2, 4, 5, 6], { 0: 'spd', 3: 'dmg', 4: 'spd', 7: 'dmg' }, 90),
            ...makeRingPads(10, 248, 0, [], { 1: 'rng', 3: 'dmg', 5: 'spd', 7: 'rng', 9: 'dmg' }, 115)
        ]
    },
    {
        id: 8, name: 'Nucleo Solare', diff: 'Mitico', diffColor: '#facc15', waves: 20,
        hpMult: 19.50, dmgMult: 3.95, spdMult: 1.24, powerRec: 2900,
        desc: 'Corona stellare finale • Sciami solari, Guardiani al Plasma e Ipernova',
        theme: { bg: '#1a1104', glow: 'rgba(250,204,21,0.18)', grid: 'rgba(251,191,36,0.08)', ring: 'rgba(245,158,11,0.22)', weather: 'embers', accent: '#facc15' },
        enemies: { basic: 'solar_flare', fast: 'solar_spark', heavy: 'solar_guard', special: 'solar_swarm', boss: 'boss_solar' },
        milestones: {
            10: { tech: 340, keys: 5, gems: 70, chest: 'gold' },
            15: { tech: 500, keys: 8, gems: 100, chest: 'crystal' },
            20: { tech: 750, keys: 12, gems: 180, chest: 'mythic' }
        },
        pads: [
            ...makeRingPads(8, 132, 0, [0, 1, 2, 3, 4, 5], { 0: 'dmg', 2: 'spd', 4: 'dmg', 6: 'spd' }, 95),
            ...makeRingPads(10, 242, Math.PI / 10, [], { 0: 'rng', 2: 'dmg', 4: 'spd', 6: 'rng', 8: 'dmg' }, 125)
        ]
    }
];
