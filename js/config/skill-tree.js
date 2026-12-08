/* MEGA-ALBERO DEL LABORATORIO — 145 Nodi Interconnessi su 4 Anelli Concentrici e 8 Macro-Settori
 * Architettura Data-Driven (stile Path of Exile / Endgame Incremental)
 * Tutti i 145 nodi aggregano i propri bonus in computeLabBonuses() e impattano il motore di gioco reale.
 */

export const TREE_SIZE = 2600;
export const TREE_CENTER = 1300;

export const SKILL_SECTORS = [
    { id: 'artillery',   name: 'Artiglieria',  fullName: 'Artiglieria & Danno Puro',     angle: 0,   color: '#f87171', icon: 'artillery',  short: 'Danno' },
    { id: 'precision',   name: 'Precisione',   fullName: 'Precisione & Critico',          angle: 45,  color: '#fb923c', icon: 'crit',       short: 'Critico' },
    { id: 'ballistics',  name: 'Balistica',    fullName: 'Cadenza & Balistica',           angle: 90,  color: '#38bdf8', icon: 'speed',      short: 'Cadenza' },
    { id: 'elements',    name: 'Elementi',     fullName: 'Controllo & Elementi',          angle: 135, color: '#a855f7', icon: 'element',    short: 'Elementi' },
    { id: 'fortress',    name: 'Fortezza',     fullName: 'Fortezza & Scudi Base',         angle: 180, color: '#34d399', icon: 'shield',     short: 'Difesa' },
    { id: 'reactor',     name: 'Reattore',     fullName: 'Reattore & Economia',           angle: 225, color: '#fbbf24', icon: 'coin',       short: 'Economia' },
    { id: 'engineering', name: 'Ingegneria',   fullName: 'Ingegneria Torrette & Moduli',  angle: 270, color: '#22d3ee', icon: 'wrench',     short: 'Torri' },
    { id: 'fortune',     name: 'Fortuna',      fullName: 'Fortuna Cosmica & Progressione',angle: 315, color: '#e879f9', icon: 'star',       short: 'Fortuna' }
];

export const SECTOR_MAP = Object.fromEntries(SKILL_SECTORS.map(s => [s.id, s]));

export const BRANCH_COLORS = {
    Nucleo:      '#f8fafc',
    Artiglieria: '#f87171',
    Precisione:  '#fb923c',
    Balistica:   '#38bdf8',
    Elementi:    '#a855f7',
    Fortezza:    '#34d399',
    Reattore:    '#fbbf24',
    Ingegneria:  '#22d3ee',
    Fortuna:     '#e879f9',
    Ponte:       '#fde047'
};

/* Helper polare -> coordinate (x, y) su canvas 2600x2600 */
function polar(r, deg) {
    const rad = (deg * Math.PI) / 180;
    return {
        x: Math.round(TREE_CENTER + Math.cos(rad) * r),
        y: Math.round(TREE_CENTER + Math.sin(rad) * r)
    };
}

/* Formatter compatto per il testo bonus di ogni nodo */
function fmtBonus(stat, val, lv, label) {
    if (lv <= 0) return 'Inattivo';
    const v = Math.round(val * 100) / 100;
    switch (stat) {
        case 'coreNexus':       return `+${lv * 3}% DMG • +${lv * 25} HP • +${lv * 10} 🪙`;
        case 'dmgPct':          return `+${v}% Danno Globale`;
        case 'dmgFlat':         return `+${v} Danno Base Torri`;
        case 'baseDmgPct':      return `+${v}% Danno Base`;
        case 'bossDmgPct':      return `+${v}% Danno Boss`;
        case 'eliteDmgPct':     return `+${v}% Danno Elite/Tank`;
        case 'armorPen':        return `+${v}% Perf. Armatura`;
        case 'execThreshold':   return `Esecuzione <${v}% HP`;
        case 'closeDmgPct':     return `+${v}% Danno Corto Raggio`;
        case 'farDmgPct':       return `+${v}% Danno Lungo Raggio`;
        case 'critChance':      return `+${v}% Prob. Critico`;
        case 'critDmg':         return `+${v}% Danno Critico`;
        case 'superCrit':       return `+${v}% Super-Critico (>100%)`;
        case 'critBleedPct':    return `Critico +${v}% Sanguinamento`;
        case 'critBlastPct':    return `Critico Esplosivo ${v}% AoE`;
        case 'ratePct':         return `+${v}% Vel. Attacco`;
        case 'projSpeedPct':    return `+${v}% Vel. Proiettili`;
        case 'rangePct':        return `+${v}% Gittata Globale`;
        case 'multishotChance': return `+${v}% Prob. Doppio Colpo`;
        case 'pierceBonus':     return `+${v} Perforazione Extra`;
        case 'slowPct':         return `+${v}% Potenza Gelo`;
        case 'slowDurPct':      return `+${v}% Durata Gelo/Stun`;
        case 'aoePct':          return `+${v}% Raggio AoE & Aure`;
        case 'dotPct':          return `+${v}% Danno Fuoco/Veleno`;
        case 'dotDurPct':       return `+${v}% Durata DoT`;
        case 'elemDmgPct':      return `+${v}% Danno Elementale`;
        case 'electroDmgPct':   return `+${v}% Danno Elettro`;
        case 'chainExtra':      return `+${v} Catene Fulmine`;
        case 'shieldDmgPct':    return `+${v}% Danno vs Scudi`;
        case 'slowVulnPct':     return `+${v}% Danno su Rallentati`;
        case 'baseHpFlat':      return `+${v} HP Max Base`;
        case 'baseHpPct':       return `+${v}% HP Max Base`;
        case 'baseShieldFlat':  return `+${v} Scudo Max Base`;
        case 'baseRegen':       return `+${v} HP/s Base`;
        case 'shieldRegen':     return `+${v} Scudo/s Base`;
        case 'baseArmorPct':    return `-${v}% Danno Subito Base`;
        case 'thornsPct':       return `Riflette ${v}% Danno Subito`;
        case 'waveHealPct':     return `Ripara ${v}% HP a Fine Wave`;
        case 'aegisPulse':      return `EMP Base ${lv * 28} DMG • r.${165 + lv * 15}`;
        case 'secondLife':      return `${lv}× Seconda Vita (35% HP + Onda)`;
        case 'soldierPower':    return `+${lv * 14}% HP & +${lv * 12}% DMG Soldati`;
        case 'startCoins':      return `+${v} 🪙 Iniziali`;
        case 'killCoinsPct':    return `+${v}% 🪙 per Kill`;
        case 'waveCoinsPct':    return `+${v}% 🪙 Fine Round`;
        case 'coinsPerSec':     return `+${v} 🪙/sec Passivi`;
        case 'slotDiscPct':     return `-${v}% Costo Piazzole`;
        case 'buildDiscPct':    return `-${v}% Costo Costruzione`;
        case 'upgDiscPct':      return `-${v}% Costo Upgrade Tier`;
        case 'modDiscPct':      return `-${v}% Costo Moduli`;
        case 'interestPct':     return `+${v}% Interessi Fine Wave`;
        case 'modPowerPct':     return `+${v}% Potenza Moduli`;
        case 'starBonusPct':    return `+${v}% Bonus Tier Stelle`;
        case 'adjSynergyPct':   return `+${v}% Danno per Torre Vicina`;
        case 'beaconPowerPct':  return `+${v}% Potenza Aure Supporto`;
        case 'dronePowerPct':   return `+${v}% Danno & Vel. Droni`;
        case 'towerMastery':    return `+${v}% DMG & +${Math.round(v * 0.5)}% Vel. (${label || 'Torre'})`;
        case 'chestLuckPct':    return `+${v}% Fortuna Rarità Casse`;
        case 'extraCopies':     return `+${v} Copie Bonus Casse`;
        case 'gearLootPct':     return `+${v}% Ingranaggi Post-Partita`;
        case 'passXpPct':       return `+${v}% XP Pass Battaglia`;
        case 'doubleRewardPct': return `${v}% Prob. Doppia Ricompensa`;
        case 'chargeBonus':     return `+${v} Energia Extra per Carica`;
        case 'apexCore':        return `+${lv * 10}% DMG & 🪙 • Crit 6° colpo`;
        default:                return `+${v}% ${label || stat}`;
    }
}

/* Costruttore compatto di un nodo dell'albero */
function makeNode(cfg) {
    const sec = SECTOR_MAP[cfg.sector];
    const pos = cfg.pos || polar(cfg.r, cfg.deg);
    const kind = cfg.kind || 'minor';
    const maxLv = cfg.maxLv ?? (kind === 'keystone' ? 3 : (kind === 'notable' ? 5 : (kind === 'bridge' ? 3 : 10)));
    const ring = cfg.ring ?? 1;
    const baseCost = cfg.baseCost ?? (
        kind === 'apex' ? 15 :
        kind === 'keystone' ? 95 :
        kind === 'bridge' ? 75 :
        kind === 'notable' ? (28 + ring * 14) :
        (14 + ring * 8)
    );
    const stepCost = cfg.stepCost ?? (
        kind === 'apex' ? 15 :
        kind === 'keystone' ? 65 :
        kind === 'bridge' ? 45 :
        kind === 'notable' ? (20 + ring * 10) :
        (10 + ring * 5)
    );
    const tierLabel = ring === 0 ? 'Nucleo'
        : kind === 'keystone' ? 'Keystone'
        : kind === 'bridge' ? 'Ponte Ibrido'
        : kind === 'notable' ? `Notabile • Anello ${ring}`
        : `Anello ${ring}`;

    return {
        id: cfg.id,
        name: cfg.name,
        sector: cfg.sector || 'core',
        branch: cfg.branch || (sec ? sec.name : 'Nucleo'),
        tier: tierLabel,
        ring,
        kind,
        x: pos.x,
        y: pos.y,
        req: cfg.req || [],
        reqAny: cfg.reqAny || null,
        maxLv,
        baseCost,
        stepCost,
        stat: cfg.stat,
        perLv: cfg.perLv ?? 1,
        towerId: cfg.towerId || null,
        towerLabel: cfg.towerLabel || null,
        icon: cfg.icon || (cfg.towerId ? `tower:${cfg.towerId}` : (sec ? sec.icon : 'apex')),
        desc: cfg.desc,
        tags: (cfg.tags || '').toLowerCase(),
        bonusText: (lv) => fmtBonus(cfg.stat, (cfg.perLv ?? 1) * lv, lv, cfg.towerLabel)
    };
}

/* ============================================================================
 * COSTRUZIONE SISTEMATICA DEI 145 NODI (1 NUCLEO + 8 SETTORI × 17 + 8 PONTI)
 * Ring 0: 1 nodo (Nucleo Centrale)
 * Ring 1: 3 nodi × 8 settori = 24 nodi (r=210, 340)
 * Ring 2: 5 nodi × 8 settori = 40 nodi (r=490, 640)
 * Ring 3: 7 nodi × 8 settori = 56 nodi (r=810, 960) — incluse tutte le 24 torri
 * Ring 4: 2 Keystone × 8 settori (16) + 8 Nodi Ponte = 24 nodi (r=1130)
 * TOTALE = 1 + 24 + 40 + 56 + 24 = 145 NODI REALI
 * ========================================================================== */

const NODES = [];

// ─── RING 0: NUCLEO CENTRALE (1 nodo) ───────────────────────────────────────
NODES.push(makeNode({
    id: 'core_nexus', name: 'Nucleo OmniSiege', sector: 'core', branch: 'Nucleo',
    ring: 0, kind: 'apex', pos: { x: TREE_CENTER, y: TREE_CENTER },
    req: [], maxLv: 10, baseCost: 12, stepCost: 14,
    stat: 'coreNexus', perLv: 1, icon: 'apex',
    desc: 'Il cuore del Laboratorio: ogni livello potenzia +3% Danno Globale, +25 HP Base e +10 Monete iniziali.',
    tags: 'nucleo danno hp base monete inizio tutto'
}));

// Helper per definire i 17 nodi di ciascun settore con angoli relativi puliti
function addSector(sectorId, baseDeg, defs) {
    // Posizioni fisse simmetriche per i 17 slot del settore:
    // R1 (3): [0] r=210 d=0 | [1] r=340 d=-11 | [2] r=340 d=+11
    // R2 (5): [3] r=490 d=-15 | [4] r=490 d=0 | [5] r=490 d=+15 | [6] r=640 d=-10 (notable) | [7] r=640 d=+10 (notable)
    // R3 (7): [8] r=810 d=-17 | [9] r=810 d=-6 | [10] r=810 d=+6 | [11] r=810 d=+17 | [12] r=960 d=-13 | [13] r=960 d=0 | [14] r=960 d=+13
    // R4 (2): [15] r=1130 d=-10 (keystone) | [16] r=1130 d=+10 (keystone)
    const layout = [
        { r: 210,  d: 0,   ring: 1, kind: 'minor' },
        { r: 340,  d: -11, ring: 1, kind: 'minor' },
        { r: 340,  d: 11,  ring: 1, kind: 'minor' },
        { r: 490,  d: -15, ring: 2, kind: 'minor' },
        { r: 490,  d: 0,   ring: 2, kind: 'minor' },
        { r: 490,  d: 15,  ring: 2, kind: 'minor' },
        { r: 640,  d: -10, ring: 2, kind: 'notable' },
        { r: 640,  d: 10,  ring: 2, kind: 'notable' },
        { r: 810,  d: -17, ring: 3, kind: 'minor' },
        { r: 810,  d: -6,  ring: 3, kind: 'minor' },
        { r: 810,  d: 6,   ring: 3, kind: 'minor' },
        { r: 810,  d: 17,  ring: 3, kind: 'minor' },
        { r: 960,  d: -13, ring: 3, kind: 'notable' },
        { r: 960,  d: 0,   ring: 3, kind: 'notable' },
        { r: 960,  d: 13,  ring: 3, kind: 'notable' },
        { r: 1130, d: -10, ring: 4, kind: 'keystone' },
        { r: 1130, d: 10,  ring: 4, kind: 'keystone' }
    ];
    defs.forEach((d, idx) => {
        const slot = layout[idx];
        NODES.push(makeNode({
            sector: sectorId,
            r: slot.r,
            deg: baseDeg + slot.d,
            ring: slot.ring,
            kind: d.kind || slot.kind,
            ...d
        }));
    });
}

// ─── SETTORE 1: ARTIGLIERIA & DANNO PURO (0° Est) ───────────────────────────
addSector('artillery', 0, [
    // Ring 1 (3)
    { id: 'baseDmg', name: 'Nucleo Offensivo', req: ['core_nexus'], maxLv: 10, stat: 'baseDmgPct', perLv: 12, icon: 'artillery', desc: '+12% Danno della Base Centrale per livello.', tags: 'danno base offensiva' },
    { id: 'art_dmg1', name: 'Calibro Pesante', req: ['baseDmg'], maxLv: 10, stat: 'dmgPct', perLv: 3, icon: 'artillery', desc: '+3% Danno Globale a tutte le torri.', tags: 'danno globale torri' },
    { id: 'art_flat1', name: 'Cariche Esplosive', req: ['baseDmg'], maxLv: 10, stat: 'dmgFlat', perLv: 2, icon: 'artillery', desc: '+2 Danno base piatto aggiunto a ogni torre.', tags: 'danno piatto flat' },
    // Ring 2 (5)
    { id: 'art_elite', name: 'Caccia Corazzati', req: ['art_dmg1'], maxLv: 10, stat: 'eliteDmgPct', perLv: 5, icon: 'armor', desc: '+5% Danno extra contro Tank, Elite e nemici corazzati.', tags: 'danno elite tank armatura' },
    { id: 'armorBreak', name: 'Perforatore', reqAny: ['art_dmg1', 'art_flat1'], maxLv: 10, stat: 'armorPen', perLv: 4, icon: 'armor', desc: '+4% Perforazione Armatura globale per tutte le torri.', tags: 'perforazione armatura pen' },
    { id: 'art_close', name: 'Fuoco Ravvicinato', req: ['art_flat1'], maxLv: 10, stat: 'closeDmgPct', perLv: 4, icon: 'artillery', desc: '+4% Danno ai nemici vicini alla Base (<210px).', tags: 'danno corto raggio vicino' },
    { id: 'art_not_dmg', name: 'Artiglieria Suprema', reqAny: ['art_elite', 'armorBreak'], maxLv: 5, stat: 'dmgPct', perLv: 7, icon: 'artillery', desc: 'Notabile: +7% Danno Globale a tutte le torri e alla Base.', tags: 'danno notabile artiglieria' },
    { id: 'art_not_far', name: 'Tiro Lungo', reqAny: ['armorBreak', 'art_close'], maxLv: 5, stat: 'farDmgPct', perLv: 7, icon: 'range', desc: 'Notabile: +7% Danno extra ai nemici colpiti a lunga distanza (>210px).', tags: 'danno lungo raggio distanza' },
    // Ring 3 (7) — incluse 4 Maestrie Torri (Cannone, Mortaio, Lanciamissili, Orbitale)
    { id: 'm_cannon', name: 'Maestria: Cannone', req: ['art_not_dmg'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'cannon', towerLabel: 'Cannone', desc: '+6% Danno e +3% Vel. Attacco per la torretta Cannone.', tags: 'cannone maestria torre' },
    { id: 'm_mortar', name: 'Maestria: Mortaio', req: ['art_not_dmg'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'mortar', towerLabel: 'Mortaio', desc: '+6% Danno e +3% Vel. Attacco per la torretta Mortaio.', tags: 'mortaio maestria esplosivo' },
    { id: 'm_missile', name: 'Maestria: Missili', req: ['art_not_far'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'missile', towerLabel: 'Lanciamissili', desc: '+6% Danno e +3% Vel. Attacco per il Lanciamissili.', tags: 'lanciamissili missili maestria' },
    { id: 'm_orbital', name: 'Maestria: Orbitale', req: ['art_not_far'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'orbital', towerLabel: 'Cannone Orbitale', desc: '+6% Danno e +3% Vel. Attacco per il Cannone Orbitale.', tags: 'orbitale laser maestria' },
    { id: 'bossSlayer', name: 'Caccia Boss', reqAny: ['m_cannon', 'm_mortar'], maxLv: 5, stat: 'bossDmgPct', perLv: 12, icon: 'boss', desc: 'Notabile: +12% Danno devastante contro tutti i Boss.', tags: 'boss danno caccia' },
    { id: 'art_not_pen', name: 'Spezza-Scafo', reqAny: ['m_mortar', 'm_missile'], maxLv: 5, stat: 'armorPen', perLv: 8, icon: 'armor', desc: 'Notabile: +8% Perforazione Armatura aggiuntiva su ogni colpo.', tags: 'armatura perforazione' },
    { id: 'art_not_flat', name: 'Testate al Plasma', reqAny: ['m_missile', 'm_orbital'], maxLv: 5, stat: 'dmgFlat', perLv: 6, icon: 'artillery', desc: 'Notabile: +6 Danno piatto aggiunto a tutte le torrette.', tags: 'danno piatto plasma' },
    // Ring 4 (2 Keystones)
    { id: 'ks_execute', name: 'Ghigliottina', reqAny: ['bossSlayer', 'art_not_pen'], maxLv: 3, stat: 'execThreshold', perLv: 8, icon: 'boss', desc: 'Keystone: Esegue istantaneamente i nemici non-Boss sotto l\'8%/16%/24% HP (e +25% DMG ai Boss feriti).', tags: 'keystone esecuzione finish' },
    { id: 'ks_titan', name: 'Protocollo Titano', reqAny: ['art_not_pen', 'art_not_flat'], maxLv: 3, stat: 'dmgPct', perLv: 18, icon: 'apex', desc: 'Keystone: +18% Danno Globale puro per livello a tutto l\'arsenale.', tags: 'keystone danno titano' }
]);

// ─── SETTORE 2: PRECISIONE & CRITICO (45° Sud-Est) ──────────────────────────
addSector('precision', 45, [
    // Ring 1 (3)
    { id: 'critAll', name: 'Ottica Globale', req: ['core_nexus'], maxLv: 10, stat: 'critChance', perLv: 2.5, icon: 'crit', desc: '+2.5% Probabilità Critico a tutte le torri e alla Base.', tags: 'critico probabilita ottica' },
    { id: 'prec_cdmg1', name: 'Punti Deboli', req: ['critAll'], maxLv: 10, stat: 'critDmg', perLv: 8, icon: 'crit', desc: '+8% Moltiplicatore Danno Critico globale.', tags: 'critico danno moltiplicatore' },
    { id: 'prec_cc2', name: 'Mirino Laser', req: ['critAll'], maxLv: 10, stat: 'critChance', perLv: 2, icon: 'crit', desc: '+2% Probabilità Critico aggiuntiva su ogni colpo.', tags: 'critico mirino laser' },
    // Ring 2 (5)
    { id: 'critDmg', name: 'Impatto Letale', req: ['prec_cdmg1'], maxLv: 10, stat: 'critDmg', perLv: 10, icon: 'crit', desc: '+10% Moltiplicatore Danno Critico su torri e Base.', tags: 'critico danno letale' },
    { id: 'prec_bleed', name: 'Lame Seghettate', reqAny: ['prec_cdmg1', 'prec_cc2'], maxLv: 10, stat: 'critBleedPct', perLv: 6, icon: 'artillery', desc: 'I colpi critici applicano Sanguinamento (+6% del danno come DoT).', tags: 'critico sanguinamento bleed dot' },
    { id: 'prec_super1', name: 'Sovra-Precisione', req: ['prec_cc2'], maxLv: 10, stat: 'superCrit', perLv: 8, icon: 'crit', desc: '+8% Moltiplicatore Super-Critico quando la prob. Critico supera il 100%.', tags: 'super critico oltre 100' },
    { id: 'prec_not_cc', name: 'Occhio di Falco', reqAny: ['critDmg', 'prec_bleed'], maxLv: 5, stat: 'critChance', perLv: 5, icon: 'crit', desc: 'Notabile: +5% Probabilità Critico globale per livello.', tags: 'critico notabile falco' },
    { id: 'prec_not_blast', name: 'Schegge Critiche', reqAny: ['prec_bleed', 'prec_super1'], maxLv: 5, stat: 'critBlastPct', perLv: 12, icon: 'element', desc: 'Notabile: I colpi critici rilasciano un\'onda esplosiva ad area.', tags: 'critico esplosione aoe' },
    // Ring 3 (7) — incluse 3 Maestrie Torri (Cecchino, Railgun, Prisma)
    { id: 'm_sniper', name: 'Maestria: Cecchino', req: ['prec_not_cc'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'sniper', towerLabel: 'Cecchino', desc: '+6% Danno e +3% Vel. Attacco per il Cecchino.', tags: 'cecchino sniper maestria' },
    { id: 'm_railgun', name: 'Maestria: Railgun', req: ['prec_not_cc'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'railgun', towerLabel: 'Railgun', desc: '+6% Danno e +3% Vel. Attacco per il Railgun.', tags: 'railgun maestria' },
    { id: 'm_prism', name: 'Maestria: Prisma', req: ['prec_not_blast'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'prism', towerLabel: 'Prisma Arcano', desc: '+6% Danno e +3% Vel. Attacco per il Prisma Arcano.', tags: 'prisma arcano maestria' },
    { id: 'prec_cdmg3', name: 'Furia Critica', req: ['prec_not_blast'], maxLv: 10, stat: 'critDmg', perLv: 12, icon: 'crit', desc: '+12% Moltiplicatore Danno Critico avanzato.', tags: 'critico danno furia' },
    { id: 'prec_not_boss', name: 'Colpo al Cuore', reqAny: ['m_sniper', 'm_railgun'], maxLv: 5, stat: 'bossDmgPct', perLv: 10, icon: 'boss', desc: 'Notabile: +10% Danno critico e diretto contro i Boss.', tags: 'boss critico' },
    { id: 'prec_not_super', name: 'Iper-Critico', reqAny: ['m_railgun', 'm_prism'], maxLv: 5, stat: 'superCrit', perLv: 18, icon: 'crit', desc: 'Notabile: +18% Moltiplicatore Super-Critico devastante.', tags: 'super critico' },
    { id: 'prec_not_bleed', name: 'Emorragia Critica', reqAny: ['m_prism', 'prec_cdmg3'], maxLv: 5, stat: 'critBleedPct', perLv: 14, icon: 'artillery', desc: 'Notabile: +14% Danno Sanguinamento su ogni colpo critico.', tags: 'sanguinamento critico dot' },
    // Ring 4 (2 Keystones)
    { id: 'ks_redcrit', name: 'Singolarità Critica', reqAny: ['prec_not_boss', 'prec_not_super'], maxLv: 3, stat: 'critChance', perLv: 14, icon: 'crit', desc: 'Keystone: +14% Probabilità Critico pura (sblocca Super-Critici oltre 100%).', tags: 'keystone critico super' },
    { id: 'ks_critnova', name: 'Detonazione Critica', reqAny: ['prec_not_super', 'prec_not_bleed'], maxLv: 3, stat: 'critBlastPct', perLv: 28, icon: 'apex', desc: 'Keystone: Ogni critico scatena un\'esplosione ad area fino all\'84% del danno!', tags: 'keystone esplosione critico' }
]);

// ─── SETTORE 3: CADENZA & BALISTICA (90° Sud) ───────────────────────────────
addSector('ballistics', 90, [
    // Ring 1 (3)
    { id: 'towerRange', name: 'Radar Avanzato', req: ['core_nexus'], maxLv: 10, stat: 'rangePct', perLv: 3, icon: 'range', desc: '+3% Gittata globale a tutte le torri e alla Base.', tags: 'gittata range radar' },
    { id: 'bal_rate1', name: 'Meccanismi Rapidi', req: ['towerRange'], maxLv: 10, stat: 'ratePct', perLv: 3, icon: 'speed', desc: '+3% Velocità d\'attacco (cadenza) a tutte le torri.', tags: 'velocita cadenza rateo' },
    { id: 'bal_proj1', name: 'Propellente Iper', req: ['towerRange'], maxLv: 10, stat: 'projSpeedPct', perLv: 6, icon: 'speed', desc: '+6% Velocità di volo di tutti i proiettili.', tags: 'velocita proiettili balistica' },
    // Ring 2 (5)
    { id: 'bal_rate2', name: 'Otturatore Turbo', req: ['bal_rate1'], maxLv: 10, stat: 'ratePct', perLv: 3.5, icon: 'speed', desc: '+3.5% Cadenza di fuoco globale.', tags: 'velocita cadenza turbo' },
    { id: 'bal_multi1', name: 'Canna Gemella', reqAny: ['bal_rate1', 'bal_proj1'], maxLv: 10, stat: 'multishotChance', perLv: 3, icon: 'speed', desc: '+3% Probabilità di sparare un proiettile extra (Multishot).', tags: 'multishot proiettili extra doppio' },
    { id: 'bal_rng2', name: 'Telemetria Sat.', req: ['bal_proj1'], maxLv: 10, stat: 'rangePct', perLv: 3.5, icon: 'range', desc: '+3.5% Gittata d\'azione per tutte le torrette.', tags: 'gittata range telemetria' },
    { id: 'overcharge', name: 'Sovraccarico', reqAny: ['bal_rate2', 'bal_multi1'], maxLv: 5, stat: 'ratePct', perLv: 7, icon: 'speed', desc: 'Notabile: +7% Velocità d\'attacco globale a torri e Base.', tags: 'velocita sovraccarico notabile' },
    { id: 'bal_not_pierce', name: 'Munizioni Foranti', reqAny: ['bal_multi1', 'bal_rng2'], maxLv: 5, stat: 'pierceBonus', perLv: 1, icon: 'armor', desc: 'Notabile: +1 bersaglio perforato extra per proiettili perforanti.', tags: 'perforazione rimbalzo pierce' },
    // Ring 3 (7) — incluse 3 Maestrie Torri (Mitragliatrice, Balista, Hangar Droni)
    { id: 'm_gatling', name: 'Maestria: Gatling', req: ['overcharge'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'gatling', towerLabel: 'Mitragliatrice', desc: '+6% Danno e +3% Vel. Attacco per la Mitragliatrice.', tags: 'mitragliatrice gatling maestria' },
    { id: 'm_ballista', name: 'Maestria: Balista', req: ['overcharge'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'ballista', towerLabel: 'Balista', desc: '+6% Danno e +3% Vel. Attacco per la Balista.', tags: 'balista maestria perforazione' },
    { id: 'm_drone', name: 'Maestria: Droni', req: ['bal_not_pierce'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'drone_bay', towerLabel: 'Hangar Droni', desc: '+6% Danno e +3% Vel. Attacco per l\'Hangar Droni.', tags: 'droni hangar maestria' },
    { id: 'bal_proj2', name: 'Acceleratore Mag.', req: ['bal_not_pierce'], maxLv: 10, stat: 'projSpeedPct', perLv: 8, icon: 'speed', desc: '+8% Velocità proiettili e riduzione dispersione.', tags: 'proiettili velocita acceleratore' },
    { id: 'bal_not_multi', name: 'Salva Multipla', reqAny: ['m_gatling', 'm_ballista'], maxLv: 5, stat: 'multishotChance', perLv: 6, icon: 'speed', desc: 'Notabile: +6% Probabilità Multishot globale.', tags: 'multishot salva notabile' },
    { id: 'bal_not_rng', name: 'Orizzonte Esteso', reqAny: ['m_ballista', 'm_drone'], maxLv: 5, stat: 'rangePct', perLv: 6, icon: 'range', desc: 'Notabile: +6% Gittata globale a tutto l\'arsenale.', tags: 'gittata orizzonte range' },
    { id: 'bal_not_drone', name: 'Sciame Autonomo', reqAny: ['m_drone', 'bal_proj2'], maxLv: 5, stat: 'dronePowerPct', perLv: 12, icon: 'speed', desc: 'Notabile: +12% Danno e Velocità di volo a tutti i Droni.', tags: 'droni sciame' },
    // Ring 4 (2 Keystones)
    { id: 'ks_bulletstorm', name: 'Tempesta di Piombo', reqAny: ['bal_not_multi', 'bal_not_rng'], maxLv: 3, stat: 'ratePct', perLv: 16, icon: 'speed', desc: 'Keystone: +16% Cadenza di fuoco pura per livello su ogni torre.', tags: 'keystone velocita cadenza tempesta' },
    { id: 'ks_multishot', name: 'Pioggia Balistica', reqAny: ['bal_not_rng', 'bal_not_drone'], maxLv: 3, stat: 'multishotChance', perLv: 15, icon: 'apex', desc: 'Keystone: +15% Probabilità Multishot extra (fino a +45% colpi doppi!).', tags: 'keystone multishot doppio colpo' }
]);

// ─── SETTORE 4: CONTROLLO & ELEMENTI (135° Sud-Ovest) ───────────────────────
addSector('elements', 135, [
    // Ring 1 (3)
    { id: 'elemMastery', name: 'Maestria Elem.', req: ['core_nexus'], maxLv: 10, stat: 'elemDmgPct', perLv: 5, icon: 'element', desc: '+5% Danno a tutte le torri elementali (Fuoco, Gelo, Elettro, Tossico, Arcano).', tags: 'elementi danno fuoco gelo elettro acido' },
    { id: 'fireAmp', name: 'Combustione+', req: ['elemMastery'], maxLv: 10, stat: 'dotPct', perLv: 8, icon: 'fire', desc: '+8% DPS Bruciatura e Acido su tutti i nemici.', tags: 'fuoco bruciatura acido dot veleno' },
    { id: 'chainAmp', name: 'Conduttore', req: ['elemMastery'], maxLv: 10, stat: 'slowPct', perLv: 4, icon: 'frost', desc: '+4% Potenza del rallentamento Gelo/Crio/Crono.', tags: 'gelo crio rallentamento slow' },
    // Ring 2 (5)
    { id: 'elemRadius', name: 'Onde Espansive', req: ['fireAmp'], maxLv: 10, stat: 'aoePct', perLv: 5, icon: 'element', desc: '+5% Raggio esplosioni, coni di fuoco e aure elementali.', tags: 'raggio aoe area esplosione' },
    { id: 'el_dotdur', name: 'Persistenza Chimica', reqAny: ['fireAmp', 'chainAmp'], maxLv: 10, stat: 'dotDurPct', perLv: 7, icon: 'fire', desc: '+7% Durata di Bruciatura, Acido e Rallentamento.', tags: 'durata dot fuoco acido gelo' },
    { id: 'el_electro', name: 'Alta Tensione', req: ['chainAmp'], maxLv: 10, stat: 'electroDmgPct', perLv: 6, icon: 'bolt', desc: '+6% Danno a tutte le torri elettriche (Tesla, EMP).', tags: 'elettro fulmine tesla emp' },
    { id: 'el_not_vuln', name: 'Frattura Termica', reqAny: ['elemRadius', 'el_dotdur'], maxLv: 5, stat: 'slowVulnPct', perLv: 7, icon: 'frost', desc: 'Notabile: I nemici rallentati o congelati subiscono +7% danni extra.', tags: 'vulnerabilita gelo rallentati danno' },
    { id: 'elemSurge', name: 'Sovratensione', reqAny: ['el_dotdur', 'el_electro'], maxLv: 5, stat: 'shieldDmgPct', perLv: 14, icon: 'bolt', desc: 'Notabile: +14% Danno contro Scudi energetici nemici.', tags: 'scudi elettro sovratensione' },
    // Ring 3 (7) — incluse 7 Maestrie Torri Elementali (Gelo, Spira Crio, Lanciafiamme, Infernale, Tossica, Tesla, EMP)
    { id: 'm_frost', name: 'Maestria: Gelo', req: ['el_not_vuln'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'frost', towerLabel: 'Torre Gelo', desc: '+6% Danno e +3% Vel. Attacco per la Torre Gelo.', tags: 'gelo frost maestria' },
    { id: 'm_cryo', name: 'Maestria: Crio', req: ['el_not_vuln'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'cryobeam', towerLabel: 'Spira Crio', desc: '+6% Danno e +3% Vel. Attacco per la Spira Crio.', tags: 'crio cryobeam maestria' },
    { id: 'm_flame', name: 'Maestria: Fiamme', req: ['el_not_vuln'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'flamethrower', towerLabel: 'Lanciafiamme', desc: '+6% Danno e +3% Vel. Attacco per il Lanciafiamme.', tags: 'lanciafiamme fuoco maestria' },
    { id: 'm_tesla', name: 'Maestria: Tesla', req: ['elemSurge'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'tesla', towerLabel: 'Tesla', desc: '+6% Danno e +3% Vel. Attacco per la Torre Tesla.', tags: 'tesla fulmine maestria' },
    { id: 'm_inferno', name: 'Maestria: Infernale', reqAny: ['m_frost', 'm_flame'], maxLv: 5, stat: 'towerMastery', perLv: 10, towerId: 'inferno', towerLabel: 'Infernale', desc: 'Notabile: +10% Danno e +5% Vel. Attacco per la Torre Infernale.', tags: 'infernale fuoco maestria' },
    { id: 'm_toxic', name: 'Maestria: Tossica', reqAny: ['m_cryo', 'm_flame'], maxLv: 5, stat: 'towerMastery', perLv: 10, towerId: 'toxic', towerLabel: 'Torre Tossica', desc: 'Notabile: +10% Danno e +5% Vel. Attacco per la Torre Tossica.', tags: 'tossica acido veleno maestria' },
    { id: 'm_emp', name: 'Maestria: EMP', reqAny: ['m_flame', 'm_tesla'], maxLv: 5, stat: 'towerMastery', perLv: 10, towerId: 'emp', towerLabel: 'Torre EMP', desc: 'Notabile: +10% Danno e +5% Vel. Attacco per la Torre EMP.', tags: 'emp scudi elettro maestria' },
    // Ring 4 (2 Keystones)
    { id: 'ks_cataclysm', name: 'Cataclisma Elem.', reqAny: ['m_inferno', 'm_toxic'], maxLv: 3, stat: 'aoePct', perLv: 16, icon: 'element', desc: 'Keystone: +16% Raggio AoE e potenza elementale su tutte le esplosioni.', tags: 'keystone aoe cataclisma elementi' },
    { id: 'ks_stormlord', name: 'Signore Tempesta', reqAny: ['m_toxic', 'm_emp'], maxLv: 3, stat: 'chainExtra', perLv: 2, icon: 'bolt', desc: 'Keystone: +2 Catene Fulmine extra per livello a tutte le scariche elettriche!', tags: 'keystone catene fulmine tempesta' }
]);

// ─── SETTORE 5: FORTEZZA & SCUDI BASE (180° Ovest) ──────────────────────────
addSector('fortress', 180, [
    // Ring 1 (3)
    { id: 'baseHp', name: 'Scafo Base', req: ['core_nexus'], maxLv: 10, stat: 'baseHpFlat', perLv: 35, icon: 'shield', desc: '+35 HP massimi alla Base Centrale per livello.', tags: 'hp vita scafo base difesa' },
    { id: 'baseRegen', name: 'Nanobot Ripar.', req: ['baseHp'], maxLv: 10, stat: 'baseRegen', perLv: 1.5, icon: 'heart', desc: 'Rigenera +1.5 HP/sec alla Base Centrale in combattimento.', tags: 'rigenerazione cura hp base' },
    { id: 'baseArmor', name: 'Scudo Deflett.', req: ['baseHp'], maxLv: 10, stat: 'baseArmorPct', perLv: 3.5, icon: 'shield', desc: '-3.5% Danno subito dalla Base Centrale per livello.', tags: 'armatura riduzione danno base' },
    // Ring 2 (5)
    { id: 'fort_hppct', name: 'Titanio Composito', req: ['baseRegen'], maxLv: 10, stat: 'baseHpPct', perLv: 5, icon: 'shield', desc: '+5% HP Massimi della Base Centrale.', tags: 'hp percentuale base titanio' },
    { id: 'baseShield', name: 'Barriera Base', reqAny: ['baseRegen', 'baseArmor'], maxLv: 10, stat: 'baseShieldFlat', perLv: 30, icon: 'shield', desc: '+30 Scudo Energetico massimo alla Base (si ricarica tra i round).', tags: 'scudo barriera base' },
    { id: 'soldierPower', name: 'Addestramento', req: ['baseArmor'], maxLv: 10, stat: 'soldierPower', perLv: 1, icon: 'shield', desc: '+14% HP e +12% Danno ai soldati della Caserma.', tags: 'caserma soldati difesa' },
    { id: 'fort_not_sreg', name: 'Condensatore Scudo', reqAny: ['fort_hppct', 'baseShield'], maxLv: 5, stat: 'shieldRegen', perLv: 4, icon: 'shield', desc: 'Notabile: Rigenera +4 Scudo/sec alla Base durante l\'ondata.', tags: 'scudo rigenerazione base' },
    { id: 'fort_not_thorns', name: 'Corazza a Spine', reqAny: ['baseShield', 'soldierPower'], maxLv: 5, stat: 'thornsPct', perLv: 25, icon: 'armor', desc: 'Notabile: Riflette il 25% del danno subito dalla Base sui nemici vicini!', tags: 'spine riflessione thorns difesa' },
    // Ring 3 (7) — incluse 3 Maestrie Torri (Caserma, Impulso Sonico, Crono-Obelisco)
    { id: 'm_barracks', name: 'Maestria: Caserma', req: ['fort_not_sreg'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'barracks', towerLabel: 'Caserma', desc: '+6% Danno e +3% Vel. Attacco per i soldati della Caserma.', tags: 'caserma soldati maestria' },
    { id: 'm_pulse', name: 'Maestria: Impulso', req: ['fort_not_sreg'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'pulse', towerLabel: 'Impulso Sonico', desc: '+6% Danno e +3% Vel. Attacco per l\'Impulso Sonico.', tags: 'impulso sonico maestria' },
    { id: 'm_chronos', name: 'Maestria: Crono', req: ['fort_not_thorns'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'chronos', towerLabel: 'Crono-Obelisco', desc: '+6% Danno e +3% Vel. Attacco per il Crono-Obelisco.', tags: 'crono chronos tempo maestria' },
    { id: 'fort_wheal', name: 'Officina Post-Wave', req: ['fort_not_thorns'], maxLv: 10, stat: 'waveHealPct', perLv: 3, icon: 'heart', desc: 'Ripara +3% degli HP Massimi della Base al termine di ogni round.', tags: 'cura riparazione wave round' },
    { id: 'aegisPulse', name: 'Onda Aegis', reqAny: ['m_barracks', 'm_pulse'], maxLv: 5, stat: 'aegisPulse', perLv: 1, icon: 'bolt', desc: 'Notabile: Ogni 12s la Base emette un impulso EMP che danneggia e rallenta.', tags: 'aegis onda emp base difesa' },
    { id: 'fort_not_shd', name: 'Bastione Energetico', reqAny: ['m_pulse', 'm_chronos'], maxLv: 5, stat: 'baseShieldFlat', perLv: 65, icon: 'shield', desc: 'Notabile: +65 Scudo Energetico massimo alla Base per livello.', tags: 'scudo bastione difesa' },
    { id: 'fort_not_arm', name: 'Corazza Impenetr.', reqAny: ['m_chronos', 'fort_wheal'], maxLv: 5, stat: 'baseArmorPct', perLv: 5, icon: 'armor', desc: 'Notabile: Ulteriore -5% Danno subito dalla Base Centrale.', tags: 'armatura riduzione base' },
    // Ring 4 (2 Keystones)
    { id: 'ks_secondlife', name: 'Protocollo Fenice', reqAny: ['aegisPulse', 'fort_not_shd'], maxLv: 2, stat: 'secondLife', perLv: 1, icon: 'heart', desc: 'Keystone: Quando la Base raggiunge 0 HP, sopravvive con 35% HP e scatena un\'onda stordente!', tags: 'keystone seconda vita fenice sopravvivenza' },
    { id: 'ks_citadel', name: 'Cittadella Eterna', reqAny: ['fort_not_shd', 'fort_not_arm'], maxLv: 3, stat: 'baseHpPct', perLv: 22, icon: 'apex', desc: 'Keystone: +22% HP Max della Base Centrale per livello.', tags: 'keystone hp cittadella fortezza' }
]);

// ─── SETTORE 6: REATTORE & ECONOMIA (225° Nord-Ovest) ───────────────────────
addSector('reactor', 225, [
    // Ring 1 (3)
    { id: 'startCoin', name: 'Fondo Cassa', req: ['core_nexus'], maxLv: 10, stat: 'startCoins', perLv: 18, icon: 'coin', desc: '+18 Monete iniziali all\'avvio di ogni partita.', tags: 'monete energia inizio economia' },
    { id: 'bounty', name: 'Taglia d\'Oro', req: ['startCoin'], maxLv: 10, stat: 'killCoinsPct', perLv: 5, icon: 'coin', desc: '+5% Monete ottenute da ogni nemico eliminato.', tags: 'monete kill taglia oro' },
    { id: 'slotDisc', name: 'Ingegneria Slot', req: ['startCoin'], maxLv: 10, stat: 'slotDiscPct', perLv: 5, icon: 'wrench', desc: '-5% Costo sblocco nuove piazzole in partita.', tags: 'sconto piazzole slot' },
    // Ring 2 (5)
    { id: 'eco_wave1', name: 'Dividendi Round', req: ['bounty'], maxLv: 10, stat: 'waveCoinsPct', perLv: 6, icon: 'coin', desc: '+6% Monete bonus al completamento di ogni round.', tags: 'monete round wave bonus' },
    { id: 'eco_cps', name: 'Reattore Passivo', reqAny: ['bounty', 'slotDisc'], maxLv: 10, stat: 'coinsPerSec', perLv: 1, icon: 'bolt', desc: 'Genera +1 Moneta/sec passiva durante il combattimento.', tags: 'monete secondi passivo reattore' },
    { id: 'eco_build', name: 'Prefabbricazione', req: ['slotDisc'], maxLv: 10, stat: 'buildDiscPct', perLv: 2.5, icon: 'wrench', desc: '-2.5% Costo in monete per costruire nuove torrette.', tags: 'sconto costruzione piazzamento' },
    { id: 'upgradeDisc', name: 'Logistica Tier', reqAny: ['eco_wave1', 'eco_cps'], maxLv: 5, stat: 'upgDiscPct', perLv: 6, icon: 'coin', desc: 'Notabile: -6% al costo di tutti i potenziamenti Tier in partita.', tags: 'sconto upgrade potenziamento tier' },
    { id: 'moduleDisc', name: 'Officina Moduli', reqAny: ['eco_cps', 'eco_build'], maxLv: 5, stat: 'modDiscPct', perLv: 8, icon: 'wrench', desc: 'Notabile: -8% al costo di tutti i Moduli Speciali in partita.', tags: 'sconto moduli officina' },
    // Ring 3 (7) — incluse 2 Maestrie Torri (Generatore, Faro Tattico)
    { id: 'm_generator', name: 'Maestria: Generat.', req: ['upgradeDisc'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'generator', towerLabel: 'Generatore', desc: '+6% Rendita e +3% Velocità per la torretta Generatore.', tags: 'generatore monete maestria' },
    { id: 'm_beacon', name: 'Maestria: Faro', req: ['upgradeDisc'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'beacon', towerLabel: 'Faro Tattico', desc: '+6% Efficacia e raggio per il Faro Tattico.', tags: 'faro beacon supporto maestria' },
    { id: 'eco_int1', name: 'Banca Orbitale', req: ['moduleDisc'], maxLv: 10, stat: 'interestPct', perLv: 1.5, icon: 'coin', desc: 'Guadagni +1.5% di interessi sulle monete risparmiate a fine round.', tags: 'interessi banca monete wave' },
    { id: 'eco_start2', name: 'Cassa Bellica', req: ['moduleDisc'], maxLv: 10, stat: 'startCoins', perLv: 25, icon: 'coin', desc: '+25 Monete iniziali aggiuntive a inizio partita.', tags: 'monete iniziali cassa' },
    { id: 'energyCap', name: 'Reattore Lab', reqAny: ['m_generator', 'm_beacon'], maxLv: 5, stat: 'waveCoinsPct', perLv: 10, icon: 'bolt', desc: 'Notabile: +10% Monete fine round per livello.', tags: 'monete round reattore' },
    { id: 'eco_not_kill', name: 'Bottino Bellico', reqAny: ['m_beacon', 'eco_int1'], maxLv: 5, stat: 'killCoinsPct', perLv: 10, icon: 'coin', desc: 'Notabile: +10% Monete extra da ogni uccisione.', tags: 'monete kill bottino' },
    { id: 'eco_not_chg', name: 'Sovracarica Ener.', reqAny: ['eco_int1', 'eco_start2'], maxLv: 5, stat: 'chargeBonus', perLv: 1, icon: 'bolt', desc: 'Notabile: +1 Energia extra ogni volta che usi una Carica Energia.', tags: 'energia carica shop' },
    // Ring 4 (2 Keystones)
    { id: 'ks_midas', name: 'Tocco di Mida', reqAny: ['energyCap', 'eco_not_kill'], maxLv: 3, stat: 'killCoinsPct', perLv: 22, icon: 'coin', desc: 'Keystone: +22% Monete da ogni nemico eliminato!', tags: 'keystone monete mida oro' },
    { id: 'ks_compound', name: 'Capitale Composto', reqAny: ['eco_not_kill', 'eco_not_chg'], maxLv: 3, stat: 'interestPct', perLv: 4, icon: 'apex', desc: 'Keystone: +4% Interessi composti a fine round sulle monete in cassa.', tags: 'keystone interessi economia' }
]);

// ─── SETTORE 7: INGEGNERIA TORRETTE & MODULI (270° Nord) ────────────────────
addSector('engineering', 270, [
    // Ring 1 (3)
    { id: 'modulePower', name: 'Overclock Moduli', req: ['core_nexus'], maxLv: 10, stat: 'modPowerPct', perLv: 5, icon: 'wrench', desc: '+5% Efficacia di tutti i Moduli Speciali installati.', tags: 'moduli potenza overclock ingegneria' },
    { id: 'eng_star1', name: 'Lega Stellare', req: ['modulePower'], maxLv: 10, stat: 'starBonusPct', perLv: 3, icon: 'star', desc: '+3% Bonus extra per ogni Stella (Tier 2★–5★) delle torri.', tags: 'stelle tier upgrade bonus' },
    { id: 'eng_adj1', name: 'Rete Tattica', req: ['modulePower'], maxLv: 10, stat: 'adjSynergyPct', perLv: 1.2, icon: 'wrench', desc: '+1.2% Danno per ogni torretta alleata adiacente (<175px).', tags: 'sinergia torri adiacenti vicine' },
    // Ring 2 (5)
    { id: 'eng_mod2', name: 'Circuiti Quantici', req: ['eng_star1'], maxLv: 10, stat: 'modPowerPct', perLv: 6, icon: 'wrench', desc: '+6% Potenza aggiuntiva per tutti i Moduli Speciali.', tags: 'moduli circuiti potenza' },
    { id: 'eng_beacon', name: 'Amplificatore Aure', reqAny: ['eng_star1', 'eng_adj1'], maxLv: 10, stat: 'beaconPowerPct', perLv: 5, icon: 'range', desc: '+5% Potenza delle aure del Faro Tattico e Crono-Obelisco.', tags: 'faro crono aure supporto' },
    { id: 'eng_drone', name: 'IA Sciame Droni', req: ['eng_adj1'], maxLv: 10, stat: 'dronePowerPct', perLv: 6, icon: 'speed', desc: '+6% Danno e velocità ai Droni dell\'Hangar.', tags: 'droni ia velocita danno' },
    { id: 'eng_not_star', name: 'Ascensione Tier', reqAny: ['eng_mod2', 'eng_beacon'], maxLv: 5, stat: 'starBonusPct', perLv: 7, icon: 'star', desc: 'Notabile: +7% Bonus aggiuntivo per ogni Stella di potenziamento.', tags: 'stelle tier ascensione' },
    { id: 'eng_not_adj', name: 'Formazione Falange', reqAny: ['eng_beacon', 'eng_drone'], maxLv: 5, stat: 'adjSynergyPct', perLv: 2.5, icon: 'wrench', desc: 'Notabile: +2.5% Danno per ogni torretta alleata vicina.', tags: 'sinergia falange adiacenti' },
    // Ring 3 (7) — incluse le ultime 2 Maestrie Torri (Nucleo Nova, Guglia Celeste) -> 24/24 TORRI COPERTE!
    { id: 'm_nova', name: 'Maestria: Nova', req: ['eng_not_star'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'nova_core', towerLabel: 'Nucleo Nova', desc: '+6% Danno e +3% Vel. Attacco per il Nucleo Nova.', tags: 'nova nucleo mitica maestria' },
    { id: 'm_celestial', name: 'Maestria: Guglia', req: ['eng_not_star'], maxLv: 10, stat: 'towerMastery', perLv: 6, towerId: 'celestial_spire', towerLabel: 'Guglia Celeste', desc: '+6% Danno e +3% Vel. Attacco per la Guglia Celeste.', tags: 'guglia celeste laser maestria' },
    { id: 'eng_mod3', name: 'Moduli Prototipo', req: ['eng_not_adj'], maxLv: 10, stat: 'modPowerPct', perLv: 8, icon: 'wrench', desc: '+8% Efficacia globale su tutti i 72 Moduli personalizzati.', tags: 'moduli prototipo potenza' },
    { id: 'eng_sold2', name: 'Esoscheletri', req: ['eng_not_adj'], maxLv: 10, stat: 'soldierPower', perLv: 1, icon: 'shield', desc: '+14% HP e +12% Danno extra ai soldati della Caserma.', tags: 'soldati caserma esoscheletri' },
    { id: 'eng_not_all', name: 'Ingegneria Bellica', reqAny: ['m_nova', 'm_celestial'], maxLv: 5, stat: 'dmgPct', perLv: 6, icon: 'artillery', desc: 'Notabile: +6% Danno Globale su tutte le 24 torrette.', tags: 'danno ingegneria tutte torri' },
    { id: 'eng_not_aura', name: 'Risonanza di Rete', reqAny: ['m_celestial', 'eng_mod3'], maxLv: 5, stat: 'beaconPowerPct', perLv: 12, icon: 'range', desc: 'Notabile: +12% Potenza a tutte le aure di supporto.', tags: 'aure supporto faro crono' },
    { id: 'eng_not_disc', name: 'Stampa 3D Rapida', reqAny: ['eng_mod3', 'eng_sold2'], maxLv: 5, stat: 'buildDiscPct', perLv: 4, icon: 'coin', desc: 'Notabile: -4% Costo costruzione per tutte le torrette.', tags: 'sconto costruzione stampa' },
    // Ring 4 (2 Keystones)
    { id: 'ks_architect', name: 'Grande Architetto', reqAny: ['eng_not_all', 'eng_not_aura'], maxLv: 3, stat: 'starBonusPct', perLv: 14, icon: 'star', desc: 'Keystone: +14% Bonus potenza per ogni Stella (Tier 5★ devastante!).', tags: 'keystone architetto stelle tier' },
    { id: 'ks_overmod', name: 'Singolarità Moduli', reqAny: ['eng_not_aura', 'eng_not_disc'], maxLv: 3, stat: 'modPowerPct', perLv: 22, icon: 'apex', desc: 'Keystone: +22% Efficacia extra a tutti i Moduli Speciali!', tags: 'keystone moduli potenza' }
]);

// ─── SETTORE 8: FORTUNA COSMICA & PROGRESSIONE (315° Nord-Est) ──────────────
addSector('fortune', 315, [
    // Ring 1 (3)
    { id: 'gearLoot', name: 'Recupero Bellico', req: ['core_nexus'], maxLv: 10, stat: 'gearLootPct', perLv: 6, icon: 'gear', desc: '+6% Ingranaggi extra ottenuti a fine partita.', tags: 'ingranaggi gear loot progressione' },
    { id: 'passBoost', name: 'Onore Tattico', req: ['gearLoot'], maxLv: 10, stat: 'passXpPct', perLv: 8, icon: 'star', desc: '+8% XP Pass Battaglia guadagnati in partita.', tags: 'pass battaglia xp punti' },
    { id: 'fort_luck1', name: 'Occhio del Tesoro', req: ['gearLoot'], maxLv: 10, stat: 'chestLuckPct', perLv: 4, icon: 'star', desc: '+4% Fortuna per trovare carte Rare/Epiche/Leggendarie nelle Casse.', tags: 'fortuna casse drop rarita' },
    // Ring 2 (5)
    { id: 'fort_gear2', name: 'Estrazione Tech', req: ['passBoost'], maxLv: 10, stat: 'gearLootPct', perLv: 8, icon: 'gear', desc: '+8% Ingranaggi extra da vittorie e traguardi.', tags: 'ingranaggi tech estrazione' },
    { id: 'fort_dbl1', name: 'Anomalia Temporale', reqAny: ['passBoost', 'fort_luck1'], maxLv: 10, stat: 'doubleRewardPct', perLv: 3, icon: 'star', desc: '+3% Probabilità di RADDOPPIARE gli Ingranaggi a fine partita!', tags: 'doppia ricompensa fortuna' },
    { id: 'fort_luck2', name: 'Stella Fortunata', req: ['fort_luck1'], maxLv: 10, stat: 'chestLuckPct', perLv: 5, icon: 'star', desc: '+5% Fortuna extra su tutte le Casse del Negozio.', tags: 'fortuna casse stella' },
    { id: 'chestLuck', name: 'Fortuna Drop', reqAny: ['fort_gear2', 'fort_dbl1'], maxLv: 5, stat: 'extraCopies', perLv: 1, icon: 'star', desc: 'Notabile: +1 Copia Carta bonus garantita per ogni carta trovata nelle Casse!', tags: 'copie extra casse fortuna' },
    { id: 'fort_not_pass', name: 'Veterano Stagione', reqAny: ['fort_dbl1', 'fort_luck2'], maxLv: 5, stat: 'passXpPct', perLv: 15, icon: 'star', desc: 'Notabile: +15% XP Pass Battaglia da ogni fonte.', tags: 'pass xp veterano' },
    // Ring 3 (7)
    { id: 'fort_gear3', name: 'Miniere Orbitali', req: ['chestLuck'], maxLv: 10, stat: 'gearLootPct', perLv: 10, icon: 'gear', desc: '+10% Ingranaggi extra a fine partita.', tags: 'ingranaggi miniere loot' },
    { id: 'fort_dbl2', name: 'Eco Ricompense', req: ['chestLuck'], maxLv: 10, stat: 'doubleRewardPct', perLv: 4, icon: 'star', desc: '+4% Probabilità di raddoppiare le ricompense finali.', tags: 'doppia ricompensa eco' },
    { id: 'fort_luck3', name: 'Prisma Celeste', req: ['fort_not_pass'], maxLv: 10, stat: 'chestLuckPct', perLv: 6, icon: 'star', desc: '+6% Fortuna Casse verso carte Mitiche e Celesti.', tags: 'fortuna mitiche celesti casse' },
    { id: 'fort_chg2', name: 'Celle Quantiche', req: ['fort_not_pass'], maxLv: 10, stat: 'chargeBonus', perLv: 1, icon: 'bolt', desc: '+1 Energia extra per ogni Carica Energia utilizzata.', tags: 'energia carica celle' },
    { id: 'fort_not_cop', name: 'Forziere Colmo', reqAny: ['fort_gear3', 'fort_dbl2'], maxLv: 5, stat: 'extraCopies', perLv: 1, icon: 'star', desc: 'Notabile: +1 ulteriore Copia bonus garantita nelle Casse!', tags: 'copie extra forziere' },
    { id: 'fort_not_dbl', name: 'Jackpot Cosmico', reqAny: ['fort_dbl2', 'fort_luck3'], maxLv: 5, stat: 'doubleRewardPct', perLv: 8, icon: 'star', desc: 'Notabile: +8% Probabilità di raddoppiare i premi post-partita.', tags: 'jackpot doppia ricompensa' },
    { id: 'fort_not_xp', name: 'Gloria Immortale', reqAny: ['fort_luck3', 'fort_chg2'], maxLv: 5, stat: 'passXpPct', perLv: 20, icon: 'star', desc: 'Notabile: +20% XP Pass Battaglia per livello.', tags: 'xp pass gloria' },
    // Ring 4 (2 Keystones)
    { id: 'apexCore', name: 'Protocollo Apex', reqAny: ['fort_not_cop', 'fort_not_dbl'], maxLv: 5, stat: 'apexCore', perLv: 1, icon: 'apex', desc: 'Keystone Suprema: +10% Danno Globale, +10% Monete e Critico garantito ogni 6 colpi Base!', tags: 'keystone apex danno monete critico' },
    { id: 'ks_cosmos', name: 'Benedizione Cosmica', reqAny: ['fort_not_dbl', 'fort_not_xp'], maxLv: 3, stat: 'chestLuckPct', perLv: 18, icon: 'star', desc: 'Keystone: +18% Fortuna Casse verso Leggendarie, Mitiche e Celesti!', tags: 'keystone fortuna celeste casse' }
]);

// ─── RING 4: 8 NODI PONTE IBRIDI TRA SETTORI ADIACENTI (r=1090) ──────────────
const BRIDGES = [
    { id: 'br_art_prec', name: 'Ponte: Colpo Mortale',  deg: 22.5,  reqAny: ['ks_titan', 'ks_redcrit'],      stat: 'critDmg',        perLv: 25, icon: 'crit',      desc: 'Ponte Ibrido (Artiglieria ↔ Precisione): +25% Danno Critico puro.' },
    { id: 'br_prec_bal', name: 'Ponte: Raffica Critica',deg: 67.5,  reqAny: ['ks_critnova', 'ks_bulletstorm'],stat: 'multishotChance',perLv: 10, icon: 'speed',     desc: 'Ponte Ibrido (Precisione ↔ Balistica): +10% Multishot globale.' },
    { id: 'br_bal_elem', name: 'Ponte: Tempesta Arcana',deg: 112.5, reqAny: ['ks_multishot', 'ks_cataclysm'], stat: 'elemDmgPct',     perLv: 16, icon: 'element',   desc: 'Ponte Ibrido (Balistica ↔ Elementi): +16% Danno Elementale puro.' },
    { id: 'br_elem_fort',name: 'Ponte: Barriera Gelo',  deg: 157.5, reqAny: ['ks_stormlord', 'ks_secondlife'],stat: 'slowVulnPct',    perLv: 12, icon: 'frost',     desc: 'Ponte Ibrido (Elementi ↔ Fortezza): +12% Danno su nemici rallentati.' },
    { id: 'br_fort_eco', name: 'Ponte: Forte Aureo',    deg: 202.5, reqAny: ['ks_citadel', 'ks_midas'],       stat: 'waveHealPct',    perLv: 10, icon: 'shield',    desc: 'Ponte Ibrido (Fortezza ↔ Reattore): +10% Riparazione HP Base a fine round.' },
    { id: 'br_eco_eng',  name: 'Ponte: Arsenale Smart', deg: 247.5, reqAny: ['ks_compound', 'ks_architect'],  stat: 'upgDiscPct',     perLv: 5,  icon: 'wrench',    desc: 'Ponte Ibrido (Reattore ↔ Ingegneria): -5% Costo Upgrade Tier aggiuntivo.' },
    { id: 'br_eng_fort', name: 'Ponte: Tech Suprema',   deg: 292.5, reqAny: ['ks_overmod', 'apexCore'],       stat: 'gearLootPct',    perLv: 18, icon: 'gear',      desc: 'Ponte Ibrido (Ingegneria ↔ Fortuna): +18% Ingranaggi post-partita.' },
    { id: 'br_fort_art', name: 'Ponte: Furia Cosmica',  deg: 337.5, reqAny: ['ks_cosmos', 'ks_execute'],      stat: 'bossDmgPct',     perLv: 20, icon: 'boss',      desc: 'Ponte Ibrido (Fortuna ↔ Artiglieria): +20% Danno puro contro tutti i Boss.' }
];

BRIDGES.forEach(b => {
    NODES.push(makeNode({
        ...b,
        sector: 'bridge',
        branch: 'Ponte',
        r: 1090,
        ring: 4,
        kind: 'bridge',
        maxLv: 3,
        tags: `ponte ibrido ${b.name.toLowerCase()} ${b.desc.toLowerCase()}`
    }));
});

export const SKILL_NODES = NODES;
export const SKILL_NODE_MAP = Object.fromEntries(SKILL_NODES.map(n => [n.id, n]));

export function getSkillCost(node, lv) {
    return Math.round(node.baseCost + lv * node.stepCost);
}

/* ============================================================================
 * AGGREGATORE COMPLETO DEI BONUS DEL MEGA-ALBERO (ZERO NODI DECORATIVI)
 * Somma in O(N) tutti i 145 nodi in un singolo oggetto strutturato.
 * ========================================================================== */
export function computeLabBonuses(skills = {}) {
    const b = {
        dmgPct: 0,
        dmgFlat: 0,
        baseDmgPct: 0,
        bossDmgPct: 0,
        eliteDmgPct: 0,
        armorPen: 0,
        execThreshold: 0,
        closeDmgPct: 0,
        farDmgPct: 0,
        critChance: 0,
        critDmg: 0,
        superCrit: 0,
        critBleedPct: 0,
        critBlastPct: 0,
        ratePct: 0,
        projSpeedPct: 0,
        rangePct: 0,
        multishotChance: 0,
        pierceBonus: 0,
        slowPct: 0,
        slowDurPct: 0,
        aoePct: 0,
        dotPct: 0,
        dotDurPct: 0,
        elemDmgPct: 0,
        electroDmgPct: 0,
        chainExtra: 0,
        shieldDmgPct: 0,
        slowVulnPct: 0,
        baseHpFlat: 0,
        baseHpPct: 0,
        baseShieldFlat: 0,
        baseRegen: 0,
        shieldRegen: 0,
        baseArmorPct: 0,
        thornsPct: 0,
        waveHealPct: 0,
        aegisPulseLv: 0,
        secondLife: 0,
        soldierPowerLv: 0,
        startCoins: 0,
        killCoinsPct: 0,
        waveCoinsPct: 0,
        coinsPerSec: 0,
        slotDiscPct: 0,
        buildDiscPct: 0,
        upgDiscPct: 0,
        modDiscPct: 0,
        interestPct: 0,
        modPowerPct: 0,
        starBonusPct: 0,
        adjSynergyPct: 0,
        beaconPowerPct: 0,
        dronePowerPct: 0,
        chestLuckPct: 0,
        extraCopies: 0,
        gearLootPct: 0,
        passXpPct: 0,
        doubleRewardPct: 0,
        chargeBonus: 0,
        apexCoreLv: 0,
        towerMastery: {}
    };

    for (const node of SKILL_NODES) {
        const lv = skills[node.id] || 0;
        if (lv <= 0) continue;
        const val = (node.perLv ?? 1) * lv;
        switch (node.stat) {
            case 'coreNexus':
                b.dmgPct += lv * 3;
                b.baseHpFlat += lv * 25;
                b.startCoins += lv * 10;
                break;
            case 'apexCore':
                b.apexCoreLv += lv;
                b.dmgPct += lv * 10;
                b.killCoinsPct += lv * 10;
                b.waveCoinsPct += lv * 10;
                break;
            case 'aegisPulse':
                b.aegisPulseLv += lv;
                break;
            case 'soldierPower':
                b.soldierPowerLv += lv;
                break;
            case 'towerMastery':
                if (node.towerId) {
                    b.towerMastery[node.towerId] = (b.towerMastery[node.towerId] || 0) + val;
                }
                break;
            default:
                if (Object.prototype.hasOwnProperty.call(b, node.stat)) {
                    b[node.stat] += val;
                }
                break;
        }
    }
    return b;
}
