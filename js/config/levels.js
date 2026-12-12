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
        hpMult: 2.90, dmgMult: 1.65, spdMult: 1.08, powerRec: 420,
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
        hpMult: 4.10, dmgMult: 1.98, spdMult: 1.11, powerRec: 660,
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
        hpMult: 5.80, dmgMult: 2.38, spdMult: 1.14, powerRec: 980,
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
        hpMult: 8.30, dmgMult: 2.85, spdMult: 1.18, powerRec: 1450,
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
        hpMult: 12.00, dmgMult: 3.35, spdMult: 1.21, powerRec: 2050,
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
        hpMult: 17.00, dmgMult: 3.95, spdMult: 1.24, powerRec: 2900,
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
    },
    {
        id: 9, name: 'Foresta Antica', diff: 'Mitico II', diffColor: '#22c55e', waves: 20,
        hpMult: 23.00, dmgMult: 4.50, spdMult: 1.26, powerRec: 3800,
        desc: 'Bosco bioluminescente • Spore a scissione, Colossi rigeneranti e Ninfe',
        theme: { bg: '#06170e', glow: 'rgba(34,197,94,0.17)', grid: 'rgba(74,222,128,0.07)', ring: 'rgba(34,197,94,0.22)', weather: 'forest', accent: '#22c55e' },
        enemies: { basic: 'spore_drifter', fast: 'briar_stalker', heavy: 'treant_guard', special: 'bloom_healer', boss: 'boss_forest' },
        milestones: {
            10: { tech: 420, keys: 6, gems: 85, chest: 'crystal' },
            15: { tech: 620, keys: 9, gems: 120, chest: 'mythic' },
            20: { tech: 920, keys: 14, gems: 210, chest: 'mythic' }
        },
        pads: [
            ...makeRingPads(7, 134, -Math.PI / 2, [0, 1, 2, 3, 4, 5], { 0: 'spd', 2: 'dmg', 4: 'spd', 6: 'rng' }, 100),
            ...makeRingPads(10, 245, Math.PI / 10, [], { 1: 'dmg', 3: 'rng', 5: 'dmg', 7: 'spd', 9: 'rng' }, 130)
        ]
    },
    {
        id: 10, name: 'Rovine del Deserto d\'Oro', diff: 'Leggenda', diffColor: '#f59e0b', waves: 20,
        hpMult: 31.00, dmgMult: 5.10, spdMult: 1.28, powerRec: 4900,
        desc: 'Tempio sepolto • Lame di Anubi, Obelischi corazzati e Faraone Eterno',
        theme: { bg: '#1a1206', glow: 'rgba(245,158,11,0.18)', grid: 'rgba(251,191,36,0.08)', ring: 'rgba(234,179,8,0.22)', weather: 'sand', accent: '#f59e0b' },
        enemies: { basic: 'scarab_swarm', fast: 'anubis_blade', heavy: 'sand_golem', special: 'sun_priest', boss: 'boss_pharaoh' },
        milestones: {
            10: { tech: 510, keys: 7, gems: 100, chest: 'crystal' },
            15: { tech: 760, keys: 10, gems: 145, chest: 'mythic' },
            20: { tech: 1120, keys: 16, gems: 250, chest: 'celestial' }
        },
        pads: [
            ...makeRingPads(8, 136, Math.PI / 8, [0, 1, 2, 4, 5, 6], { 0: 'dmg', 2: 'rng', 4: 'dmg', 6: 'spd' }, 105),
            ...makeRingPads(10, 248, 0, [], { 0: 'spd', 2: 'dmg', 4: 'rng', 6: 'dmg', 8: 'spd' }, 135)
        ]
    },
    {
        id: 11, name: 'Abisso Cyber-Arcano', diff: 'Sovrano', diffColor: '#a855f7', waves: 20,
        hpMult: 42.00, dmgMult: 5.80, spdMult: 1.30, powerRec: 6200,
        desc: 'Fenditura neurale • Spettri Glitch, Nuclei antimagia e Sovrano Abisso',
        theme: { bg: '#0c071b', glow: 'rgba(168,85,247,0.20)', grid: 'rgba(34,211,238,0.08)', ring: 'rgba(192,132,252,0.22)', weather: 'cyber', accent: '#a855f7' },
        enemies: { basic: 'abyss_crawler', fast: 'glitch_phantom', heavy: 'dread_core', special: 'nexus_weaver', boss: 'boss_abyss' },
        milestones: {
            10: { tech: 620, keys: 8, gems: 120, chest: 'mythic' },
            15: { tech: 920, keys: 12, gems: 175, chest: 'mythic' },
            20: { tech: 1380, keys: 18, gems: 300, chest: 'celestial' }
        },
        pads: [
            ...makeRingPads(8, 132, 0, [0, 1, 2, 3, 4, 5], { 0: 'dmg', 2: 'spd', 4: 'dmg', 6: 'rng' }, 110),
            ...makeRingPads(12, 246, Math.PI / 12, [], { 0: 'rng', 2: 'dmg', 4: 'spd', 6: 'dmg', 8: 'rng', 10: 'spd' }, 145)
        ]
    },
    {
        id: 12, name: 'Santuario Celeste', diff: 'Divino', diffColor: '#22d3ee', waves: 20,
        hpMult: 56.00, dmgMult: 6.60, spdMult: 1.33, powerRec: 7800,
        desc: 'Cittadella astrale finale • Paladini Egida, Serafini e Arconte Celeste',
        theme: { bg: '#061422', glow: 'rgba(34,211,238,0.22)', grid: 'rgba(165,243,252,0.08)', ring: 'rgba(34,211,238,0.26)', weather: 'arcane', accent: '#22d3ee' },
        enemies: { basic: 'seraph_drone', fast: 'star_lancer', heavy: 'aegis_paladin', special: 'celestial_oracle', boss: 'boss_celestial' },
        milestones: {
            10: { tech: 750, keys: 10, gems: 150, chest: 'mythic' },
            15: { tech: 1150, keys: 14, gems: 220, chest: 'celestial' },
            20: { tech: 1800, keys: 22, gems: 400, chest: 'celestial' }
        },
        pads: [
            ...makeRingPads(8, 130, Math.PI / 8, [0, 1, 2, 3, 4, 5], { 0: 'dmg', 2: 'spd', 4: 'dmg', 6: 'spd' }, 120),
            ...makeRingPads(12, 246, 0, [], { 0: 'dmg', 2: 'rng', 4: 'spd', 6: 'dmg', 8: 'rng', 10: 'spd' }, 155)
        ]
    }
];

/* Bilanciamento v4.0: Curva Difficoltà calibrata per fascia di Rarità + Sistema 4 Chiavi Progressive & 6 Casse */
const ZONE_BAL = [
    // Z1–Z2: Comuni & Non Comuni -> Chiave di Ferro (wood / reinforced)
    { hp: 1.35, dmg: 1.12, spd: 1.02, pwr: 120, keyTier: 'iron',    m10: { tech: 55,  keys: 1, gems: 14, chest: 'wood' },       m20: { tech: 95,  keys: 2, gems: 22, chest: 'wood' },       m30: { tech: 155, keys: 3, gems: 40, chest: 'reinforced' } },
    { hp: 2.15, dmg: 1.36, spd: 1.06, pwr: 260, keyTier: 'iron',    m10: { tech: 80,  keys: 1, gems: 18, chest: 'wood' },       m20: { tech: 135, keys: 2, gems: 30, chest: 'reinforced' }, m30: { tech: 215, keys: 4, gems: 55, chest: 'reinforced' } },
    // Z3–Z4: Rare & Epiche -> Chiave Dorata (gold / royal)
    { hp: 3.35, dmg: 1.68, spd: 1.10, pwr: 460, keyTier: 'gold',    m10: { tech: 115, keys: 1, gems: 24, chest: 'reinforced' }, m20: { tech: 190, keys: 2, gems: 40, chest: 'gold' },       m30: { tech: 300, keys: 3, gems: 72, chest: 'gold' } },
    { hp: 4.95, dmg: 2.05, spd: 1.13, pwr: 740, keyTier: 'gold',    m10: { tech: 155, keys: 1, gems: 32, chest: 'gold' },       m20: { tech: 250, keys: 2, gems: 52, chest: 'gold' },       m30: { tech: 395, keys: 3, gems: 92, chest: 'royal' } },
    // Z5–Z6: Leggendarie + Moduli/Lab -> Chiave Diamantata (royal / diamond)
    { hp: 7.40, dmg: 2.55, spd: 1.17, pwr: 1150, keyTier: 'diamond', m10: { tech: 210, keys: 1, gems: 42, chest: 'gold' },       m20: { tech: 340, keys: 2, gems: 68, chest: 'royal' },      m30: { tech: 530, keys: 2, gems: 118, chest: 'diamond' } },
    { hp: 10.90, dmg: 3.10, spd: 1.21, pwr: 1700, keyTier: 'diamond', m10: { tech: 275, keys: 1, gems: 54, chest: 'royal' },      m20: { tech: 445, keys: 2, gems: 88, chest: 'diamond' },    m30: { tech: 690, keys: 3, gems: 150, chest: 'diamond' } },
    // Z7–Z12: Endgame Mitiche & Celesti -> Chiave Astrale (diamond / astral)
    { hp: 16.00, dmg: 3.75, spd: 1.24, pwr: 2450, keyTier: 'astral', m10: { tech: 350, keys: 1, gems: 68, chest: 'royal' },      m20: { tech: 560, keys: 2, gems: 110, chest: 'diamond' },   m30: { tech: 880, keys: 2, gems: 190, chest: 'astral' } },
    { hp: 23.00, dmg: 4.45, spd: 1.27, pwr: 3450, keyTier: 'astral', m10: { tech: 440, keys: 1, gems: 85, chest: 'diamond' },    m20: { tech: 710, keys: 2, gems: 138, chest: 'diamond' },   m30: { tech: 1120, keys: 3, gems: 240, chest: 'astral' } },
    { hp: 31.50, dmg: 5.15, spd: 1.29, pwr: 4550, keyTier: 'astral', m10: { tech: 545, keys: 2, gems: 105, chest: 'diamond' },   m20: { tech: 880, keys: 2, gems: 168, chest: 'astral' },    m30: { tech: 1400, keys: 3, gems: 295, chest: 'astral' } },
    { hp: 42.50, dmg: 5.90, spd: 1.31, pwr: 5850, keyTier: 'astral', m10: { tech: 665, keys: 2, gems: 125, chest: 'diamond' },   m20: { tech: 1080, keys: 3, gems: 205, chest: 'astral' },   m30: { tech: 1720, keys: 4, gems: 355, chest: 'astral' } },
    { hp: 57.00, dmg: 6.75, spd: 1.34, pwr: 7400, keyTier: 'astral', m10: { tech: 810, keys: 2, gems: 150, chest: 'astral' },    m20: { tech: 1320, keys: 3, gems: 245, chest: 'astral' },   m30: { tech: 2120, keys: 4, gems: 425, chest: 'astral' } },
    { hp: 76.00, dmg: 7.70, spd: 1.37, pwr: 9400, keyTier: 'astral', m10: { tech: 980, keys: 3, gems: 185, chest: 'astral' },    m20: { tech: 1620, keys: 4, gems: 305, chest: 'astral' },   m30: { tech: 2650, keys: 5, gems: 520, chest: 'astral' } }
];

for (let i = 0; i < LEVELS.length; i++) {
    const lv = LEVELS[i];
    const b = ZONE_BAL[i] || ZONE_BAL[ZONE_BAL.length - 1];
    lv.waves = 30;
    lv.hpMult = b.hp;
    lv.dmgMult = b.dmg;
    lv.spdMult = b.spd;
    lv.powerRec = b.pwr;
    lv.keyTier = b.keyTier;
    lv.milestones = {
        10: { ...b.m10, keyTier: b.keyTier },
        20: { ...b.m20, keyTier: b.keyTier },
        30: { ...b.m30, keyTier: b.keyTier }
    };
}
