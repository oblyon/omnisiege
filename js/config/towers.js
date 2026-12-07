/* Tier Materiali (1-5 in partita), Livello Carte Hub (1-25), 18 Torri e Moduli Specifici per Arma */
export const MAX_CARD_LEVEL = 25;

export function getCardCopyCost(level) {
    if (level >= MAX_CARD_LEVEL) return 0;
    return Math.round(2 + (level - 1) * 2.5 + Math.pow(Math.max(0, level - 5), 1.35));
}

export function getCardGearCost(level) {
    if (level >= MAX_CARD_LEVEL) return 0;
    return Math.round(18 + (level - 1) * 16 + Math.pow(Math.max(0, level - 5), 1.42) * 3.8);
}

export function getCardStatMult(level) {
    const lv = Math.max(1, Math.min(MAX_CARD_LEVEL, Number(level) || 1));
    const early = Math.min(4, lv - 1) * 0.22;
    const mid = Math.min(10, Math.max(0, lv - 5)) * 0.14;
    const late = Math.max(0, lv - 15) * 0.10;
    return 1 + early + mid + late;
}

export const TIERS = [
    { level: 1, name: 'Bronzo',    color: '#cd7f32', stars: '★',     dmgMult: 1.00, rateMult: 1.00, rngMult: 1.00 },
    { level: 2, name: 'Ferro',     color: '#cbd5e1', stars: '★★',    dmgMult: 1.45, rateMult: 1.12, rngMult: 1.07 },
    { level: 3, name: 'Oro',       color: '#fbbf24', stars: '★★★',   dmgMult: 2.05, rateMult: 1.26, rngMult: 1.15 },
    { level: 4, name: 'Diamante',  color: '#38bdf8', stars: '★★★★',  dmgMult: 2.85, rateMult: 1.42, rngMult: 1.24 },
    { level: 5, name: 'Cristallo', color: '#e879f9', stars: '★★★★★', dmgMult: 3.90, rateMult: 1.60, rngMult: 1.34 }
];

export const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'divine'];

export const RARITY_INFO = {
    common:    { label: 'Comune',      short: 'Com', color: '#94a3b8', cls: 'rarity-common',    rank: 1 },
    uncommon:  { label: 'Non Comune',  short: 'N.C.', color: '#10b981', cls: 'rarity-uncommon',  rank: 2 },
    rare:      { label: 'Rara',        short: 'Rar', color: '#38bdf8', cls: 'rarity-rare',      rank: 3 },
    epic:      { label: 'Epica',       short: 'Epi', color: '#c084fc', cls: 'rarity-epic',      rank: 4 },
    legendary: { label: 'Leggendaria', short: 'Leg', color: '#fbbf24', cls: 'rarity-legendary', rank: 5 },
    mythic:    { label: 'Mitica',      short: 'Mit', color: '#f43f5e', cls: 'rarity-mythic',    rank: 6 },
    divine:    { label: 'Celeste',     short: 'Cel', color: '#22d3ee', cls: 'rarity-divine',    rank: 7 }
};

/* 24 TORRI TATTICHE SU 7 RARITÀ CON FAMIGLIA ARMA (weaponType) PER MODULI DEDICATI */
export const TOWER_DEFS = {
    cannon: {
        id: 'cannon', name: 'Cannone', rarity: 'common', weaponType: 'standard', color: '#60a5fa',
        cost: 50, dmg: 22, rate: 1.05, range: 175, dmgType: 'physical', armorPen: 0.25, crit: 0.10,
        desc: 'Colpi balistici precisi con perforazione armatura.'
    },
    gatling: {
        id: 'gatling', name: 'Mitragliatrice', rarity: 'common', weaponType: 'standard', color: '#fbbf24',
        cost: 60, dmg: 9, rate: 3.6, range: 155, dmgType: 'physical', armorPen: 0.05, crit: 0.14,
        desc: 'Doppie canne a fuoco rapido, letale contro sciami veloci.'
    },
    frost: {
        id: 'frost', name: 'Torre Gelo', rarity: 'common', weaponType: 'cryo', color: '#38bdf8',
        cost: 65, dmg: 12, rate: 1.15, range: 165, dmgType: 'magic', slow: 0.42, slowDur: 2.4, crit: 0.08,
        desc: 'Cristallo criogenico che rallenta i nemici del 42%.'
    },
    generator: {
        id: 'generator', name: 'Generatore', rarity: 'common', weaponType: 'eco', color: '#34d399',
        cost: 75, dmg: 0, rate: 0.25, range: 95, dmgType: 'eco', income: 16, crit: 0,
        desc: 'Produce monete ogni 4 secondi durante le ondate.'
    },
    sniper: {
        id: 'sniper', name: 'Cecchino', rarity: 'rare', weaponType: 'standard', color: '#93c5fd',
        cost: 85, dmg: 64, rate: 0.56, range: 295, dmgType: 'physical', armorPen: 0.55, crit: 0.34,
        desc: 'Gittata estrema e colpi perforanti ad altissimo critico contro Boss e Tank.'
    },
    flamethrower: {
        id: 'flamethrower', name: 'Lanciafiamme', rarity: 'uncommon', weaponType: 'fire', color: '#fb923c',
        cost: 80, dmg: 14, rate: 2.1, range: 145, dmgType: 'magic', coneRadius: 72, burnDps: 14, burnDur: 2.8, crit: 0.08,
        desc: 'Getto termico ad area che incendia interi gruppi a corto raggio.'
    },
    pulse: {
        id: 'pulse', name: 'Impulso Sonico', rarity: 'uncommon', weaponType: 'cryo', color: '#10b981',
        cost: 75, dmg: 16, rate: 0.95, range: 148, dmgType: 'magic', pulseWave: true, slow: 0.35, slowDur: 2.0, stunDur: 0.22, crit: 0.08,
        desc: 'Emette onde d\'urto a 360° che rallentano e stordiscono gli sciami vicini.'
    },
    ballista: {
        id: 'ballista', name: 'Balista', rarity: 'uncommon', weaponType: 'standard', color: '#34d399',
        cost: 78, dmg: 38, rate: 0.92, range: 235, dmgType: 'physical', pierceCount: 2, armorPen: 0.38, crit: 0.18,
        desc: 'Dardi pesanti ad alta velocità che perforano fino a 2 nemici in linea.'
    },
    barracks: {
        id: 'barracks', name: 'Caserma', rarity: 'rare', weaponType: 'barracks', color: '#a78bfa',
        cost: 80, dmg: 14, rate: 1.2, range: 145, dmgType: 'physical', armorPen: 0.15, soldierHp: 90, crit: 0.10,
        desc: 'Addestra 2 soldati che bloccano fisicamente l\'avanzata nemica.'
    },
    mortar: {
        id: 'mortar', name: 'Mortaio', rarity: 'rare', weaponType: 'explosive', color: '#f97316',
        cost: 90, dmg: 38, rate: 0.62, range: 235, dmgType: 'physical', splash: 65, armorPen: 0.20, crit: 0.10,
        desc: 'Artiglieria a lunga gittata con danno esplosivo ad area.'
    },
    toxic: {
        id: 'toxic', name: 'Torre Tossica', rarity: 'rare', weaponType: 'toxic', color: '#84cc16',
        cost: 85, dmg: 13, rate: 1.35, range: 175, dmgType: 'magic', acidDps: 11, acidDur: 4.0, armorShred: 0.35, crit: 0.10,
        desc: 'Acido corrosivo: riduce l\'armatura del 35% e infligge danno continuo.'
    },
    inferno: {
        id: 'inferno', name: 'Infernale', rarity: 'epic', weaponType: 'fire', color: '#f87171',
        cost: 105, dmg: 18, rate: 1.6, range: 170, dmgType: 'magic', burnDps: 16, burnDur: 3.4, crit: 0.12,
        desc: 'Fiamme elementali concentrate ad alta bruciatura continua (DoT).'
    },
    tesla: {
        id: 'tesla', name: 'Tesla', rarity: 'epic', weaponType: 'electro', color: '#22d3ee',
        cost: 115, dmg: 26, rate: 1.35, range: 185, dmgType: 'magic', chain: 3, crit: 0.15,
        desc: 'Scariche elettriche a catena fino a 3 bersagli contemporaneamente.'
    },
    emp: {
        id: 'emp', name: 'Torre EMP', rarity: 'epic', weaponType: 'electro', color: '#38bdf8',
        cost: 120, dmg: 22, rate: 0.95, range: 180, dmgType: 'magic', splash: 74, chain: 2, shieldMult: 2.6, stunDur: 0.45, crit: 0.10,
        desc: 'Impulsi EMP ad area: distrugge scudi energetici (2.6x) e stordisce i nemici.'
    },
    missile: {
        id: 'missile', name: 'Lanciamissili', rarity: 'epic', weaponType: 'explosive', color: '#fb7185',
        cost: 125, dmg: 34, rate: 0.82, range: 260, dmgType: 'physical', salvo: 2, splash: 54, armorPen: 0.25, crit: 0.12,
        desc: 'Lancia salve di 2 micro-missili a ricerca con esplosione ad area.'
    },
    cryobeam: {
        id: 'cryobeam', name: 'Spira Crio', rarity: 'epic', weaponType: 'cryo', color: '#67e8f9',
        cost: 115, dmg: 20, rate: 1.55, range: 195, dmgType: 'magic', slow: 0.56, slowDur: 3.0, brittleBonus: 0.18, crit: 0.12,
        desc: 'Raggio criogenico che congela i nemici e aumenta i danni subiti (+18%).'
    },
    beacon: {
        id: 'beacon', name: 'Faro Tattico', rarity: 'epic', weaponType: 'support', color: '#f59e0b',
        cost: 100, dmg: 0, rate: 0.5, range: 185, dmgType: 'support', buffDmg: 0.18, buffRate: 0.14, crit: 0,
        desc: 'Potenzia danno (+18%+) e velocità (+14%+) delle torri alleate nel raggio.'
    },
    prism: {
        id: 'prism', name: 'Prisma Arcano', rarity: 'legendary', weaponType: 'arcane', color: '#e879f9',
        cost: 140, dmg: 52, rate: 1.15, range: 225, dmgType: 'pure', armorPen: 1.0, crit: 0.28,
        desc: 'Raggio puro che ignora ogni armatura con altissimo critico.'
    },
    railgun: {
        id: 'railgun', name: 'Railgun', rarity: 'legendary', weaponType: 'standard', color: '#38bdf8',
        cost: 150, dmg: 92, rate: 0.58, range: 310, dmgType: 'pure', linePierce: true, armorPen: 1.0, crit: 0.24,
        desc: 'Fascio elettromagnetico istantaneo che perfora TUTTI i nemici in linea retta!'
    },
    orbital: {
        id: 'orbital', name: 'Cannone Orbitale', rarity: 'legendary', weaponType: 'arcane', color: '#f43f5e',
        cost: 155, dmg: 115, rate: 0.48, range: 340, dmgType: 'pure', splash: 46, armorPen: 1.0, crit: 0.22,
        desc: 'Laser orbitale a lunghissima gittata: devasta Tank e Boss ad area.'
    },
    drone_bay: {
        id: 'drone_bay', name: 'Hangar Droni', rarity: 'mythic', weaponType: 'drone', color: '#f43f5e',
        cost: 165, dmg: 30, rate: 2.2, range: 255, dmgType: 'physical', droneCount: 2, armorPen: 0.45, crit: 0.18,
        desc: 'Evoca 2 droni autonomi pattugliatori che inseguono e colpiscono i nemici.'
    },
    nova_core: {
        id: 'nova_core', name: 'Nucleo Nova', rarity: 'mythic', weaponType: 'arcane', color: '#fb7185',
        cost: 170, dmg: 88, rate: 0.62, range: 195, dmgType: 'pure', novaBlast: true, armorShred: 0.40, armorPen: 1.0, crit: 0.20,
        desc: 'Scatena esplosioni termonucleari a 360° che sciolgono armatura e gruppi.'
    },
    celestial_spire: {
        id: 'celestial_spire', name: 'Guglia Celeste', rarity: 'divine', weaponType: 'arcane', color: '#22d3ee',
        cost: 190, dmg: 46, rate: 2.4, range: 265, dmgType: 'pure', rampBeam: true, armorPen: 1.0, crit: 0.26,
        desc: 'Raggio laser continuo: più resta sullo stesso bersaglio più sale il danno (fino a 3.2x)!'
    },
    chronos: {
        id: 'chronos', name: 'Crono-Obelisco', rarity: 'divine', weaponType: 'support', color: '#67e8f9',
        cost: 185, dmg: 34, rate: 0.95, range: 215, dmgType: 'pure', chronoField: true, slow: 0.55, slowDur: 2.6, buffDmg: 0.16, buffRate: 0.20, armorPen: 1.0, crit: 0.15,
        desc: 'Distorce il tempo: rallenta i nemici (-55%), infligge danno puro e potenzia le torri vicine.'
    }
};

/* MODULI SPECIALI VARIANTI PER FAMIGLIA D'ARMA CON DESCRIZIONE CHIARA */
export const MODULES = {
    none: { id: 'none', label: 'Standard', cost: 0, color: '#64748b', desc: 'Nessun modulo installato.' },

    // Standard / Balistiche (Cannone, Mitragliatrice, Cecchino, Railgun)
    std_dmg: { id: 'std_dmg', label: '💥 Calibro Pes.', cost: 45, color: '#f87171', desc: '+28% Danno base & +25% Perforazione Armatura.' },
    std_spd: { id: 'std_spd', label: '⚡ Canna Rapida', cost: 50, color: '#38bdf8', desc: '+30% Velocità d\'attacco (cadenza di fuoco).' },
    std_rng: { id: 'std_rng', label: '🎯 Ottica Lunga', cost: 45, color: '#fbbf24', desc: '+24% Gittata & +18% Probabilità Critico.' },

    // Fuoco (Infernale, Lanciafiamme)
    fire_napalm: { id: 'fire_napalm', label: '🔥 Napalm',      cost: 50, color: '#fb923c', desc: '+65% DPS Bruciatura & +1.8s durata fuoco.' },
    fire_nova:   { id: 'fire_nova',   label: '🌋 Pirolisi',    cost: 55, color: '#ef4444', desc: 'I nemici in fiamme esplodono alla morte (danno ad area).' },
    fire_melt:   { id: 'fire_melt',   label: '🧪 Fusione',     cost: 50, color: '#f59e0b', desc: '+28% Danno diretto & scioglie -35% armatura.' },

    // Elettro (Tesla, Torre EMP)
    elec_chain: { id: 'elec_chain', label: '⚡ Arco Multiplo', cost: 55, color: '#22d3ee', desc: '+3 Catene elettriche extra & +40px salto arco.' },
    elec_volt:  { id: 'elec_volt',  label: '🔋 Alta Tens.',   cost: 55, color: '#38bdf8', desc: '+28% Danno & stordisce i nemici per 0.35s.' },
    elec_coil:  { id: 'elec_coil',  label: '🌀 Bobina Turbo',  cost: 50, color: '#818cf8', desc: '+28% Velocità d\'attacco & +20% Gittata.' },

    // Gelo / Crio (Torre Gelo, Spira Crio)
    cryo_deep:    { id: 'cryo_deep',    label: '❄️ Gelo Prof.',  cost: 45, color: '#38bdf8', desc: 'Rallentamento +18% più intenso & +1.6s durata.' },
    cryo_shatter: { id: 'cryo_shatter', label: '🧊 Fragilità',   cost: 55, color: '#67e8f9', desc: 'I nemici congelati subiscono +25% danni da tutte le torri.' },
    cryo_storm:   { id: 'cryo_storm',   label: '🌨️ Tormenta',   cost: 50, color: '#bae6fd', desc: 'Colpisce i nemici in un\'area di 68px & +20% Gittata.' },

    // Esplosivo (Mortaio, Lanciamissili)
    exp_blast:   { id: 'exp_blast',   label: '💣 Termobarica', cost: 55, color: '#f97316', desc: '+35% Raggio esplosione & +24% Danno.' },
    exp_cluster: { id: 'exp_cluster', label: '🎆 Grappolo',    cost: 60, color: '#fb7185', desc: 'Genera 3 mini-esplosioni a schegge sull\'impatto.' },
    exp_reload:  { id: 'exp_reload',  label: '⚙️ Caricatore',  cost: 50, color: '#fbbf24', desc: '+30% Velocità di tiro & +15% Gittata.' },

    // Tossico (Torre Tossica)
    tox_corrode:  { id: 'tox_corrode',  label: '☣️ Corrosivo', cost: 50, color: '#84cc16', desc: 'Riduce armatura fino a -55% & +30% Danno.' },
    tox_cloud:    { id: 'tox_cloud',    label: '☁️ Nube Acida', cost: 55, color: '#a3e635', desc: 'Diffonde l\'acido a tutti i nemici entro 70px.' },
    tox_virulent: { id: 'tox_virulent', label: '🧬 Virulento',  cost: 50, color: '#4ade80', desc: '+65% DPS Acido & +2.0s durata avvelenamento.' },

    // Arcano / Energia Pura (Prisma Arcano, Cannone Orbitale)
    arc_focus: { id: 'arc_focus', label: '💎 Iperfoco',    cost: 60, color: '#e879f9', desc: '+32% Danno puro & +20% Probabilità Critico.' },
    arc_split: { id: 'arc_split', label: '🔮 Rifrazione',  cost: 60, color: '#c084fc', desc: 'Il raggio si sdoppia su 1 bersaglio extra al 55%.' },
    arc_over:  { id: 'arc_over',  label: '✨ Risonanza',   cost: 55, color: '#f43f5e', desc: '+26% Velocità d\'attacco & +20% Gittata.' },

    // Caserma
    bar_armor: { id: 'bar_armor', label: '🛡️ Corazze',     cost: 45, color: '#a78bfa', desc: '+55% HP Soldati & rigenerazione fuori lotta 2x.' },
    bar_blade: { id: 'bar_blade', label: '⚔️ Lame Plasma', cost: 50, color: '#f472b6', desc: '+45% Danno Soldati & +35% Perforazione.' },
    bar_squad: { id: 'bar_squad', label: '🪖 +1 Soldato',  cost: 60, color: '#38bdf8', desc: 'Addestra un 3° soldato & respawn -35% più rapido.' },

    // Generatore
    eco_turbo: { id: 'eco_turbo', label: '🪙 Turbina XL',  cost: 55, color: '#34d399', desc: '+38% Monete prodotte ad ogni ciclo.' },
    eco_fast:  { id: 'eco_fast',  label: '⚡ Condensat.',  cost: 50, color: '#fbbf24', desc: 'Riduce il tempo tra i cicli di produzione del 25%.' },
    eco_boost: { id: 'eco_boost', label: '🔋 Rete Energia', cost: 55, color: '#38bdf8', desc: 'Dona +14% Velocità alle torri alleate entro 160px.' },

    // Faro Tattico
    sup_amp:  { id: 'sup_amp',  label: '📡 Amplific.',   cost: 55, color: '#f59e0b', desc: '+12% Danno & +10% Velocità extra all\'aura alleata.' },
    sup_wide: { id: 'sup_wide', label: '🌐 Onda Estesa', cost: 50, color: '#38bdf8', desc: '+32% Raggio dell\'aura di supporto.' },
    sup_crit: { id: 'sup_crit', label: '🎯 Mirino Rete', cost: 55, color: '#fbbf24', desc: 'Conferisce +15% Probabilità Critico alle torri nell\'aura.' },

    // Hangar Droni (Evocatore)
    drn_swarm: { id: 'drn_swarm', label: '🛸 +1 Drone',     cost: 65, color: '#f43f5e', desc: 'Schiera 1 drone pattugliatore extra nel settore.' },
    drn_laser: { id: 'drn_laser', label: '⚡ Micro-Laser',  cost: 60, color: '#38bdf8', desc: '+32% Danno droni & +30% Perforazione Armatura.' },
    drn_speed: { id: 'drn_speed', label: '🚀 Propulsori',   cost: 55, color: '#fbbf24', desc: '+35% Velocità di volo e cadenza dei droni.' },

    // Alias retrocompatibili (se mai referenziati)
    crit:    { id: 'crit',    label: '🎯 Mirino',  cost: 45, color: '#fbbf24', desc: '+22% Critico & +35% Danno Crit.' },
    pierce:  { id: 'pierce',  label: '🗡️ Perfor.', cost: 45, color: '#f87171', desc: '+45% Perforazione Armatura.' },
    overclk: { id: 'overclk', label: '⚡ Sovracc.', cost: 50, color: '#38bdf8', desc: '+28% Velocità d\'attacco.' }
};

export const WEAPON_MODULE_MAP = {
    standard:  ['std_dmg', 'std_spd', 'std_rng'],
    fire:      ['fire_napalm', 'fire_nova', 'fire_melt'],
    electro:   ['elec_chain', 'elec_volt', 'elec_coil'],
    cryo:      ['cryo_deep', 'cryo_shatter', 'cryo_storm'],
    explosive: ['exp_blast', 'exp_cluster', 'exp_reload'],
    toxic:     ['tox_corrode', 'tox_cloud', 'tox_virulent'],
    arcane:    ['arc_focus', 'arc_split', 'arc_over'],
    barracks:  ['bar_armor', 'bar_blade', 'bar_squad'],
    eco:       ['eco_turbo', 'eco_fast', 'eco_boost'],
    support:   ['sup_amp', 'sup_wide', 'sup_crit'],
    drone:     ['drn_swarm', 'drn_laser', 'drn_speed']
};

/* MODULI PERSONALIZZATI DEDICATI PER OGNI SINGOLA TORRETTA (24 TORRI × 3 MODULI UNICI = 72 MODULI) */
export const TOWER_CUSTOM_MODULES = {
    cannon: [
        { id: 'can_ap',     effect: 'std_dmg', label: '💥 Ogiva Perforante',  cost: 45, color: '#60a5fa', desc: '+28% Danno & +25% Perforazione Armatura sui colpi balistici.' },
        { id: 'can_auto',   effect: 'std_spd', label: '⚙️ Otturatore Rapido', cost: 48, color: '#38bdf8', desc: '+30% Cadenza di fuoco del Cannone.' },
        { id: 'can_optic',  effect: 'std_rng', label: '🎯 Telemetro Balist.', cost: 45, color: '#fbbf24', desc: '+24% Gittata & +18% Probabilità Critico.' }
    ],
    gatling: [
        { id: 'gat_rotary', effect: 'std_spd', label: '🌀 Motore Rotativo',   cost: 50, color: '#fbbf24', desc: '+30% Velocità di raffica sulle doppie canne.' },
        { id: 'gat_du',     effect: 'std_dmg', label: '💥 Munizioni Uranio',  cost: 48, color: '#f87171', desc: '+28% Danno per proiettile & +25% Perforazione.' },
        { id: 'gat_stab',   effect: 'std_rng', label: '🎯 Stabilizzatore',    cost: 45, color: '#38bdf8', desc: '+24% Gittata & +18% Critico anti-sciame.' }
    ],
    frost: [
        { id: 'fro_zero',   effect: 'cryo_deep',    label: '❄️ Zero Assoluto',    cost: 45, color: '#38bdf8', desc: 'Rallentamento +18% più intenso & +1.6s durata gelo.' },
        { id: 'fro_shard',  effect: 'cryo_shatter', label: '🧊 Schegge Ghiaccio', cost: 52, color: '#67e8f9', desc: 'I bersagli congelati subiscono +25% danni da tutte le torri.' },
        { id: 'fro_aura',   effect: 'cryo_storm',   label: '🌨️ Aura Criogenica',  cost: 50, color: '#bae6fd', desc: 'Esplosione glaciale ad area (68px) & +20% Gittata.' }
    ],
    generator: [
        { id: 'gen_turb',   effect: 'eco_turbo', label: '🪙 Turbina Sovralim.', cost: 55, color: '#34d399', desc: '+38% Monete generate ad ogni ciclo.' },
        { id: 'gen_cond',   effect: 'eco_fast',  label: '⚡ Supercondensat.',   cost: 50, color: '#fbbf24', desc: '-25% Tempo di ricarica tra i cicli economici.' },
        { id: 'gen_grid',   effect: 'eco_boost', label: '🔋 Rete Tattica',      cost: 55, color: '#38bdf8', desc: 'Dona +14% Velocità alle torri alleate entro 160px.' }
    ],
    pulse: [
        { id: 'pls_quake',  effect: 'cryo_storm',   label: '🌊 Onda Sismica',    cost: 48, color: '#10b981', desc: '+20% Raggio onda d\'urto & impatto esteso.' },
        { id: 'pls_stun',   effect: 'cryo_deep',    label: '💫 Risonanza Stun',  cost: 46, color: '#34d399', desc: '+18% Rallentamento & +1.6s durata onde.' },
        { id: 'pls_frag',   effect: 'cryo_shatter', label: '🔊 Fragilità Sonica',cost: 52, color: '#6ee7b7', desc: 'I nemici colpiti subiscono +25% danni extra.' }
    ],
    ballista: [
        { id: 'bal_bolt',   effect: 'std_dmg', label: '🗡️ Dardo d\'Acciaio',  cost: 46, color: '#34d399', desc: '+28% Danno perforante & +25% Perforazione Armatura.' },
        { id: 'bal_winch',  effect: 'std_spd', label: '⚙️ Argano Rapido',     cost: 48, color: '#38bdf8', desc: '+30% Velocità di ricarica dei dardi.' },
        { id: 'bal_sight',  effect: 'std_rng', label: '🎯 Mirino da Assedio', cost: 46, color: '#fbbf24', desc: '+24% Gittata & +18% Critico sui dardi.' }
    ],
    flamethrower: [
        { id: 'flm_napalm', effect: 'fire_napalm', label: '🔥 Gel Napalm',       cost: 50, color: '#fb923c', desc: '+65% DPS Bruciatura & +1.8s durata fiamme.' },
        { id: 'flm_nova',   effect: 'fire_nova',   label: '🌋 Innesco Pirolisi', cost: 55, color: '#ef4444', desc: 'I nemici in fiamme esplodono alla morte (AoE).' },
        { id: 'flm_melt',   effect: 'fire_melt',   label: '🧪 Fiamma Ossigeno',  cost: 50, color: '#f59e0b', desc: '+28% Danno diretto & scioglie -35% armatura.' }
    ],
    sniper: [
        { id: 'snp_ap',     effect: 'std_dmg', label: '💥 Calibro Pesante',    cost: 52, color: '#f87171', desc: '+28% Danno singolo & +25% Perforazione Armatura.' },
        { id: 'snp_therm',  effect: 'std_rng', label: '🎯 Mirino Termico',     cost: 50, color: '#fbbf24', desc: '+24% Gittata estrema & +18% Critico letale.' },
        { id: 'snp_bolt',   effect: 'std_spd', label: '⚡ Otturatore Semi',    cost: 52, color: '#38bdf8', desc: '+30% Velocità di tiro del Cecchino.' }
    ],
    barracks: [
        { id: 'bar_exo',    effect: 'bar_armor', label: '🛡️ Esoscheletri',      cost: 46, color: '#a78bfa', desc: '+55% HP Soldati & rigenerazione fuori lotta 2x.' },
        { id: 'bar_plasma', effect: 'bar_blade', label: '⚔️ Lame al Plasma',    cost: 50, color: '#f472b6', desc: '+45% Danno Soldati & +35% Perforazione.' },
        { id: 'bar_elite',  effect: 'bar_squad', label: '🪖 Squadra d\'Élite',  cost: 60, color: '#38bdf8', desc: 'Schiera un 3° soldato & respawn -35% più rapido.' }
    ],
    mortar: [
        { id: 'mrt_thermo', effect: 'exp_blast',   label: '💣 Testata Termob.',  cost: 55, color: '#f97316', desc: '+35% Raggio esplosione & +24% Danno AoE.' },
        { id: 'mrt_frag',   effect: 'exp_cluster', label: '🎆 Bomba a Grappolo', cost: 60, color: '#fb7185', desc: 'Genera 3 mini-esplosioni a schegge sull\'impatto.' },
        { id: 'mrt_auto',   effect: 'exp_reload',  label: '⚙️ Caricatore Auto',  cost: 50, color: '#fbbf24', desc: '+30% Cadenza colpi & +15% Gittata.' }
    ],
    toxic: [
        { id: 'tox_acid',   effect: 'tox_corrode',  label: '☣️ Acido Solforico', cost: 50, color: '#84cc16', desc: 'Riduce armatura fino a -55% & +30% Danno.' },
        { id: 'tox_mist',   effect: 'tox_cloud',    label: '☁️ Nebbia Tossica',  cost: 55, color: '#a3e635', desc: 'Diffonde l\'acido a tutti i nemici entro 70px.' },
        { id: 'tox_muta',   effect: 'tox_virulent', label: '🧬 Ceppo Virulento', cost: 50, color: '#4ade80', desc: '+65% DPS Acido cumulativo & +2.0s durata.' }
    ],
    inferno: [
        { id: 'inf_hell',   effect: 'fire_napalm', label: '🔥 Fuoco Infernale',  cost: 54, color: '#f87171', desc: '+65% DPS Bruciatura & +1.8s durata.' },
        { id: 'inf_blast',  effect: 'fire_nova',   label: '🌋 Detonazione Lava', cost: 58, color: '#ef4444', desc: 'I nemici bruciati esplodono alla morte.' },
        { id: 'inf_forge',  effect: 'fire_melt',   label: '🧪 Fusione Corazza',  cost: 54, color: '#fb923c', desc: '+28% Danno diretto & -35% armatura nemica.' }
    ],
    tesla: [
        { id: 'tes_chain',  effect: 'elec_chain', label: '⚡ Sovraccarico Cat.', cost: 58, color: '#22d3ee', desc: '+3 Catene elettriche extra & +40px salto arco.' },
        { id: 'tes_mag',    effect: 'elec_volt',  label: '🧲 Campo Magnetico',   cost: 56, color: '#38bdf8', desc: '+28% Danno & stordisce i bersagli per 0.35s.' },
        { id: 'tes_cap',    effect: 'elec_coil',  label: '🌀 Condensatore Rap.', cost: 52, color: '#818cf8', desc: '+28% Cadenza fulmini & +20% Gittata.' }
    ],
    emp: [
        { id: 'emp_pulse',  effect: 'elec_volt',  label: '🔋 Sovratensione EMP', cost: 58, color: '#38bdf8', desc: '+28% Danno & stordimento potenziato.' },
        { id: 'emp_arc',    effect: 'elec_chain', label: '⚡ Rimbalzo EMP',      cost: 58, color: '#22d3ee', desc: '+3 Archi EMP secondari & +40px salto.' },
        { id: 'emp_wide',   effect: 'elec_coil',  label: '📡 Antenna Amplif.',   cost: 54, color: '#818cf8', desc: '+28% Frequenza impulsi & +20% Gittata.' }
    ],
    missile: [
        { id: 'mis_war',    effect: 'exp_blast',   label: '💣 Testate Pesanti',  cost: 58, color: '#fb7185', desc: '+35% Raggio esplosione & +24% Danno.' },
        { id: 'mis_mirv',   effect: 'exp_cluster', label: '🎆 Testate MIRV',     cost: 62, color: '#f43f5e', desc: 'Ogni missile rilascia 3 micro-esplosioni.' },
        { id: 'mis_pod',    effect: 'exp_reload',  label: '⚙️ Pod Ricarica',     cost: 54, color: '#fbbf24', desc: '+30% Velocità salve & +15% Gittata.' }
    ],
    cryobeam: [
        { id: 'cry_abs',    effect: 'cryo_deep',    label: '❄️ Gelo Sub-Zero',   cost: 54, color: '#67e8f9', desc: '+18% Rallentamento estremo & +1.6s durata.' },
        { id: 'cry_brit',   effect: 'cryo_shatter', label: '🧊 Cristallizzaz.',  cost: 58, color: '#38bdf8', desc: 'Amplifica al +25% i danni subiti dai congelati.' },
        { id: 'cry_bliz',   effect: 'cryo_storm',   label: '🌨️ Tormenta Polare', cost: 54, color: '#bae6fd', desc: 'Raggio esplode in un\'area di 68px & +20% Gittata.' }
    ],
    beacon: [
        { id: 'bcn_amp',    effect: 'sup_amp',  label: '📡 Amplificatore+',  cost: 55, color: '#f59e0b', desc: '+12% Danno & +10% Velocità extra all\'aura alleata.' },
        { id: 'bcn_wide',   effect: 'sup_wide', label: '🌐 Onda Panoramica', cost: 52, color: '#38bdf8', desc: '+32% Raggio dell\'aura di supporto.' },
        { id: 'bcn_crit',   effect: 'sup_crit', label: '🎯 Link Balistico',  cost: 56, color: '#fbbf24', desc: '+15% Probabilità Critico alle torri nell\'aura.' }
    ],
    prism: [
        { id: 'prs_focus',  effect: 'arc_focus', label: '💎 Lente Iperfoco',   cost: 62, color: '#e879f9', desc: '+32% Danno puro & +20% Probabilità Critico.' },
        { id: 'prs_split',  effect: 'arc_split', label: '🔮 Rifrazione Dopp.', cost: 64, color: '#c084fc', desc: 'Sdoppia il fascio su un 2° bersaglio al 55%.' },
        { id: 'prs_res',    effect: 'arc_over',  label: '✨ Risonanza Crist.', cost: 58, color: '#f43f5e', desc: '+26% Velocità d\'attacco & +20% Gittata.' }
    ],
    railgun: [
        { id: 'rlg_coil',   effect: 'std_dmg', label: '💥 Bobina Gauss XL',   cost: 64, color: '#38bdf8', desc: '+28% Danno elettromagnetico perforante.' },
        { id: 'rlg_cap',    effect: 'std_spd', label: '⚡ Ricarica Magnet.',  cost: 62, color: '#22d3ee', desc: '+30% Velocità di ricarica del fascio.' },
        { id: 'rlg_scope',  effect: 'std_rng', label: '🎯 Sensore Orbitale',  cost: 60, color: '#fbbf24', desc: '+24% Gittata & +18% Critico perforante.' }
    ],
    orbital: [
        { id: 'orb_sat',    effect: 'arc_focus', label: '🛰️ Satellite Alpha',  cost: 65, color: '#f43f5e', desc: '+32% Danno laser orbitale & +20% Critico.' },
        { id: 'orb_dual',   effect: 'arc_split', label: '🔮 Doppio Raggio',    cost: 68, color: '#fb7185', desc: 'Colpisce un 2° bersaglio prioritario al 55%.' },
        { id: 'orb_lock',   effect: 'arc_over',  label: '✨ Puntamento Rap.',  cost: 60, color: '#fbbf24', desc: '+26% Cadenza bombardamenti & +20% Gittata.' }
    ],
    drone_bay: [
        { id: 'drn_swarm',  effect: 'drn_swarm', label: '🛸 Sciame +1 Drone',  cost: 65, color: '#f43f5e', desc: 'Schiera 1 drone pattugliatore extra nel settore.' },
        { id: 'drn_laser',  effect: 'drn_laser', label: '⚡ Micro-Laser Pl.',  cost: 60, color: '#38bdf8', desc: '+32% Danno droni & +30% Perforazione Armatura.' },
        { id: 'drn_speed',  effect: 'drn_speed', label: '🚀 Propulsori Iper',  cost: 58, color: '#fbbf24', desc: '+35% Velocità di volo e cadenza dei droni.' }
    ],
    nova_core: [
        { id: 'nov_fusion', effect: 'arc_focus', label: '☄️ Fusione Stellare', cost: 65, color: '#fb7185', desc: '+32% Danno esplosione Nova & +20% Critico.' },
        { id: 'nov_pulse',  effect: 'arc_over',  label: '✨ Ciclo Rapido',     cost: 60, color: '#f97316', desc: '+26% Frequenza esplosioni & +20% Raggio.' },
        { id: 'nov_echo',   effect: 'arc_split', label: '🔮 Eco Termico',      cost: 62, color: '#e879f9', desc: 'Risonanza energetica potenziata sul nucleo.' }
    ],
    celestial_spire: [
        { id: 'cel_solar',  effect: 'arc_focus', label: '☀️ Raggio Solare',    cost: 68, color: '#22d3ee', desc: '+32% Danno laser continuo & +20% Critico.' },
        { id: 'cel_prism',  effect: 'arc_split', label: '🔮 Rifrazione Cel.',  cost: 70, color: '#a78bfa', desc: 'Sdoppia il laser continuo su un 2° bersaglio!' },
        { id: 'cel_sing',   effect: 'arc_over',  label: '✨ Singolarità',      cost: 64, color: '#fde047', desc: '+26% Velocità ramp-up & +20% Gittata.' }
    ],
    chronos: [
        { id: 'chr_dilate', effect: 'sup_amp',  label: '⏳ Dilatazione+',     cost: 66, color: '#67e8f9', desc: '+12% Danno & +10% Velocità extra all\'aura alleata.' },
        { id: 'chr_field',  effect: 'sup_wide', label: '🌐 Orizzonte Tempo',  cost: 62, color: '#22d3ee', desc: '+32% Raggio del campo temporale.' },
        { id: 'chr_fate',   effect: 'sup_crit', label: '🎯 Destino Critico',  cost: 66, color: '#fde047', desc: '+15% Probabilità Critico alle torri nell\'aura.' }
    ]
};

// Registra automaticamente tutti i 72 moduli personalizzati in MODULES
for (const list of Object.values(TOWER_CUSTOM_MODULES)) {
    for (const m of list) {
        MODULES[m.id] = m;
    }
}

export function getTowerModules(towerId) {
    if (TOWER_CUSTOM_MODULES[towerId]) return TOWER_CUSTOM_MODULES[towerId];
    const def = TOWER_DEFS[towerId];
    const ids = WEAPON_MODULE_MAP[def?.weaponType || 'standard'] || WEAPON_MODULE_MAP.standard;
    return ids.map(id => MODULES[id]).filter(Boolean);
}

export const TARGET_MODES = [
    { id: 'closest', label: 'Base',   title: 'Nemico più vicino alla Base' },
    { id: 'strong',  label: 'Forte',  title: 'Nemico con più HP' },
    { id: 'weak',    label: 'Debole', title: 'Nemico con meno HP' },
    { id: 'fast',    label: 'Veloce', title: 'Nemico più veloce' }
];
