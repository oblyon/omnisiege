/* Tier Materiali, Rarità, Definizioni 12 Torri, Moduli e Modalità Bersaglio */
export const TIERS = [
    { level: 1, name: 'Bronzo',    color: '#cd7f32', stars: '★',     dmgMult: 1.00, rateMult: 1.00, rngMult: 1.00 },
    { level: 2, name: 'Ferro',     color: '#cbd5e1', stars: '★★',    dmgMult: 1.45, rateMult: 1.12, rngMult: 1.07 },
    { level: 3, name: 'Oro',       color: '#fbbf24', stars: '★★★',   dmgMult: 2.05, rateMult: 1.26, rngMult: 1.15 },
    { level: 4, name: 'Diamante',  color: '#38bdf8', stars: '★★★★',  dmgMult: 2.85, rateMult: 1.42, rngMult: 1.24 },
    { level: 5, name: 'Cristallo', color: '#e879f9', stars: '★★★★★', dmgMult: 3.90, rateMult: 1.60, rngMult: 1.34 }
];

export const RARITY_INFO = {
    common:    { label: 'Comune',      color: '#94a3b8', cls: 'rarity-common' },
    rare:      { label: 'Rara',        color: '#38bdf8', cls: 'rarity-rare' },
    epic:      { label: 'Epica',       color: '#c084fc', cls: 'rarity-epic' },
    legendary: { label: 'Leggendaria', color: '#fbbf24', cls: 'rarity-legendary' }
};

/* 12 TORRI (9 classiche + 3 nuove: Tossica, Faro Tattico, Cannone Orbitale) */
export const TOWER_DEFS = {
    cannon: {
        id: 'cannon', name: 'Cannone', rarity: 'common', color: '#60a5fa',
        cost: 50, dmg: 22, rate: 1.05, range: 175, dmgType: 'physical', armorPen: 0.25, crit: 0.10,
        desc: 'Colpi fisici precisi con perforazione armatura.'
    },
    gatling: {
        id: 'gatling', name: 'Mitragliatrice', rarity: 'common', color: '#fbbf24',
        cost: 60, dmg: 9, rate: 3.6, range: 155, dmgType: 'physical', armorPen: 0.05, crit: 0.14,
        desc: 'Doppie canne a fuoco rapido, letale contro sciami veloci.'
    },
    frost: {
        id: 'frost', name: 'Torre Gelo', rarity: 'common', color: '#38bdf8',
        cost: 65, dmg: 12, rate: 1.15, range: 165, dmgType: 'magic', slow: 0.42, slowDur: 2.4, crit: 0.08,
        desc: 'Cristallo criogenico che rallenta i nemici del 42%.'
    },
    generator: {
        id: 'generator', name: 'Generatore', rarity: 'common', color: '#34d399',
        cost: 75, dmg: 0, rate: 0.25, range: 95, dmgType: 'eco', income: 16, crit: 0,
        desc: 'Produce monete ogni 4 secondi durante i round.'
    },
    barracks: {
        id: 'barracks', name: 'Caserma', rarity: 'rare', color: '#a78bfa',
        cost: 80, dmg: 14, rate: 1.2, range: 145, dmgType: 'physical', armorPen: 0.15, soldierHp: 90, crit: 0.10,
        desc: 'Addestra 2 soldati che bloccano fisicamente i nemici.'
    },
    mortar: {
        id: 'mortar', name: 'Mortaio', rarity: 'rare', color: '#fb923c',
        cost: 90, dmg: 38, rate: 0.62, range: 235, dmgType: 'physical', splash: 65, armorPen: 0.20, crit: 0.10,
        desc: 'Artiglieria a lunga gittata con danno esplosivo ad area.'
    },
    toxic: {
        id: 'toxic', name: 'Torre Tossica', rarity: 'rare', color: '#84cc16',
        cost: 85, dmg: 13, rate: 1.35, range: 175, dmgType: 'magic', acidDps: 11, acidDur: 4.0, armorShred: 0.35, crit: 0.10,
        desc: 'Acido corrosivo: riduce l\'armatura del 35% e infligge danno continuo.'
    },
    inferno: {
        id: 'inferno', name: 'Infernale', rarity: 'epic', color: '#f87171',
        cost: 105, dmg: 18, rate: 1.6, range: 170, dmgType: 'magic', burnDps: 15, burnDur: 3.2, crit: 0.12,
        desc: 'Fiamme elementali che infliggono bruciatura continua (DoT).'
    },
    tesla: {
        id: 'tesla', name: 'Tesla', rarity: 'epic', color: '#22d3ee',
        cost: 115, dmg: 26, rate: 1.35, range: 185, dmgType: 'magic', chain: 3, crit: 0.15,
        desc: 'Scariche elettriche a catena fino a 3 bersagli.'
    },
    beacon: {
        id: 'beacon', name: 'Faro Tattico', rarity: 'epic', color: '#f59e0b',
        cost: 100, dmg: 0, rate: 0.5, range: 185, dmgType: 'support', buffDmg: 0.18, buffRate: 0.14, crit: 0,
        desc: 'Potenzia danno (+18%+) e velocità (+14%+) delle torri alleate nel raggio.'
    },
    prism: {
        id: 'prism', name: 'Prisma Arcano', rarity: 'legendary', color: '#e879f9',
        cost: 140, dmg: 52, rate: 1.15, range: 225, dmgType: 'pure', armorPen: 1.0, crit: 0.28,
        desc: 'Raggio puro che ignora ogni armatura con altissimo critico.'
    },
    orbital: {
        id: 'orbital', name: 'Cannone Orbitale', rarity: 'legendary', color: '#f43f5e',
        cost: 155, dmg: 115, rate: 0.48, range: 340, dmgType: 'pure', splash: 42, armorPen: 1.0, crit: 0.22,
        desc: 'Laser orbitale a lunghissima gittata: devasta Tank e Boss ad area.'
    }
};

export const MODULES = {
    none:    { id: 'none',    label: 'Standard',   cost: 0,  color: '#64748b', desc: 'Nessun modulo extra' },
    crit:    { id: 'crit',    label: '🎯 Mirino',  cost: 45, color: '#fbbf24', desc: '+22% Critico & +35% Danno Crit' },
    pierce:  { id: 'pierce',  label: '🗡️ Perfor.', cost: 45, color: '#f87171', desc: '+45% Perforazione Armatura' },
    overclk: { id: 'overclk', label: '⚡ Sovracc.', cost: 50, color: '#38bdf8', desc: '+28% Velocità d\'attacco' }
};

export const TARGET_MODES = [
    { id: 'closest', label: 'Base',   title: 'Nemico più vicino alla Base' },
    { id: 'strong',  label: 'Forte',  title: 'Nemico con più HP' },
    { id: 'weak',    label: 'Debole', title: 'Nemico con meno HP' },
    { id: 'fast',    label: 'Veloce', title: 'Nemico più veloce' }
];
