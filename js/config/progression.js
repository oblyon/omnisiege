/* Configurazione Persistenza, Admin, 4 Casse con Copie Variabili, Negozio, 24 Nodi Ricerca & Pass Battaglia (20 Livelli) */
export const appId = typeof __app_id !== 'undefined' ? __app_id : 'omnisiege-app';
export const SAVE_VERSION = 5;
export const LOCAL_STORAGE_KEY = 'difesa360_profile_v5';
export const LOCAL_USERS_KEY = 'omnisiege_local_users_v1';
export const LOCAL_SESSION_KEY = 'omnisiege_local_session_v1';
export const CUSTOM_FB_CONFIG_KEY = 'omnisiege_firebase_config_v1';

/* Lista Account Amministratori (velocità 3x/5x, reset account, diamanti gratis, pass premium gratis) */
export const ADMIN_EMAILS = ['lollo.audisio@gmail.com'];

export const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyCOFdULdUUP9zLtH_FfUjOT9XlSc5SqstI',
    authDomain: 'omnisiege-3686b.firebaseapp.com',
    projectId: 'omnisiege-3686b',
    storageBucket: 'omnisiege-3686b.firebasestorage.app',
    messagingSenderId: '137663678628',
    appId: '1:137663678628:web:2697344420e837d6de3e31'
};

/* SISTEMA A 4 CHIAVI PROGRESSIVE (ANTI-CHEESE: OGNI TIER DROPPATO NELLA PROPRIA FASCIA MONDI) */
export const KEY_ORDER = ['iron', 'gold', 'diamond', 'astral'];
export const KEY_TIERS = {
    iron:    { id: 'iron',    name: 'Chiave di Ferro',      short: 'Ferro',    color: '#cbd5e1', minZone: 1, zonesLbl: 'Mondi 1–2',  forgeNext: 'gold',    forgeCost: 5, forgeReqZone: 3 },
    gold:    { id: 'gold',    name: 'Chiave Dorata',        short: 'Oro',      color: '#facc15', minZone: 3, zonesLbl: 'Mondi 3–4',  forgeNext: 'diamond', forgeCost: 5, forgeReqZone: 5 },
    diamond: { id: 'diamond', name: 'Chiave Diamantata',    short: 'Diamante', color: '#38bdf8', minZone: 5, zonesLbl: 'Mondi 5–6',  forgeNext: 'astral',  forgeCost: 5, forgeReqZone: 7 },
    astral:  { id: 'astral',  name: 'Chiave Astrale',       short: 'Astrale',  color: '#e879f9', minZone: 7, zonesLbl: 'Mondi 7–12', forgeNext: null,      forgeCost: 0, forgeReqZone: 99 }
};

export function getZoneKeyTier(zoneId = 1) {
    const z = Number(zoneId) || 1;
    if (z <= 2) return 'iron';
    if (z <= 4) return 'gold';
    if (z <= 6) return 'diamond';
    return 'astral';
}

/* 6 CASSE PROGRESSIVE CON CHIAVE DEDICATA E CAP RIGIDO DI RARITÀ (ZERO SKIP PREMATURO) */
export const CRATES = [
    {
        id: 'wood', name: 'Cassa di Legno', keyTier: 'iron', minZone: 1, costKeys: 1, cardsCount: 2,
        maxRarity: 'uncommon', aura: '#94a3b8',
        weights: { common: 75, uncommon: 25, rare: 0, epic: 0, legendary: 0, mythic: 0, divine: 0 },
        copyRanges: { common: [4, 7], uncommon: [2, 4], rare: [0, 0], epic: [0, 0], legendary: [0, 0], mythic: [0, 0], divine: [0, 0] },
        desc: 'Tetto max Non Comune. Ideale per potenziare le torri base nei Mondi 1–2.'
    },
    {
        id: 'reinforced', name: 'Cassa Rinforzata', keyTier: 'iron', minZone: 1, costKeys: 3, cardsCount: 3,
        maxRarity: 'rare', aura: '#38bdf8',
        weights: { common: 45, uncommon: 40, rare: 15, epic: 0, legendary: 0, mythic: 0, divine: 0 },
        copyRanges: { common: [6, 10], uncommon: [4, 7], rare: [2, 4], epic: [0, 0], legendary: [0, 0], mythic: [0, 0], divine: [0, 0] },
        desc: 'Tetto max Raro. Sblocca le prime torri Rare per affrontare i Mondi 3–4.'
    },
    {
        id: 'gold', name: 'Cassa d\'Oro', keyTier: 'gold', minZone: 3, costKeys: 1, cardsCount: 4,
        maxRarity: 'epic', aura: '#eab308',
        weights: { common: 0, uncommon: 45, rare: 40, epic: 15, legendary: 0, mythic: 0, divine: 0 },
        copyRanges: { common: [0, 0], uncommon: [5, 9], rare: [4, 7], epic: [2, 4], legendary: [0, 0], mythic: [0, 0], divine: [0, 0] },
        desc: 'Tetto max Epico. Zero Comuni: potenzia Rare ed Epiche per i Mondi 3–5.'
    },
    {
        id: 'royal', name: 'Cassa Reale', keyTier: 'gold', minZone: 3, costKeys: 3, cardsCount: 5,
        maxRarity: 'legendary', aura: '#a855f7',
        weights: { common: 0, uncommon: 0, rare: 45, epic: 40, legendary: 15, mythic: 0, divine: 0 },
        copyRanges: { common: [0, 0], uncommon: [0, 0], rare: [6, 10], epic: [3, 6], legendary: [1, 3], mythic: [0, 0], divine: [0, 0] },
        desc: 'Tetto max Leggendario. Solo Rare+, con prime carte Leggendarie.'
    },
    {
        id: 'diamond', name: 'Cassa di Diamante', keyTier: 'diamond', minZone: 5, costKeys: 1, cardsCount: 5,
        maxRarity: 'mythic', aura: '#0ea5e9',
        weights: { common: 0, uncommon: 0, rare: 0, epic: 45, legendary: 40, mythic: 15, divine: 0 },
        copyRanges: { common: [0, 0], uncommon: [0, 0], rare: [0, 0], epic: [5, 9], legendary: [2, 5], mythic: [1, 3], divine: [0, 0] },
        desc: 'Tetto max Mitico. Solo Epiche, Leggendarie e prime Mitiche (Mondi 5–6+).'
    },
    {
        id: 'astral', name: 'Cassa Celeste', keyTier: 'astral', minZone: 7, costKeys: 1, cardsCount: 6,
        maxRarity: 'divine', aura: '#e879f9',
        weights: { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 45, mythic: 38, divine: 17 },
        copyRanges: { common: [0, 0], uncommon: [0, 0], rare: [0, 0], epic: [0, 0], legendary: [4, 7], mythic: [2, 5], divine: [1, 3] },
        desc: 'Forziere Endgame Supremo! Solo Leggendarie, Mitiche e Celesti (Mondi 7+).'
    }
];

export const CRATE_ID_ALIAS = { bronze: 'wood', crystal: 'diamond', mythic: 'royal', celestial: 'astral' };
export function resolveCrateById(id) {
    const mapped = CRATE_ID_ALIAS[id] || id;
    return CRATES.find(c => c.id === mapped) || CRATES[0];
}

/* OFFERTE CONVERSIONE NEGOZIO (CHIAVI SEPARATE PER TIER E VINCOLATE ALLA ZONA SBLOCCATA) */
export const SHOP_CONVERSIONS = [
    { id: 'energy_s',  curr: 'energy', amount: 3,   gemCost: 15,  title: '+3 Energia',          sub: 'Tre partite extra subito',         color: '#facc15', badge: '' },
    { id: 'energy_f',  curr: 'energy', amount: 8,   gemCost: 30,  title: 'Ricarica Completa',   sub: '+8 Energia (oltre il massimo)',    color: '#facc15', badge: '-33%' },
    { id: 'gears_s',   curr: 'tech',   amount: 80,  gemCost: 20,  title: '+80 Ingranaggi',      sub: 'Ricerca e potenziamento carte',    color: '#38bdf8', badge: '' },
    { id: 'gears_m',   curr: 'tech',   amount: 260, gemCost: 55,  title: '+260 Ingranaggi',     sub: 'Pacchetto tattico risparmio',      color: '#38bdf8', badge: '-18%' },
    { id: 'gears_xl',  curr: 'tech',   amount: 650, gemCost: 120, title: '+650 Ingranaggi',     sub: 'Scorta XL per albero Ricerca',     color: '#38bdf8', badge: '-26%' },
    { id: 'key_iron',  curr: 'key_iron',    keyTier: 'iron',    minZone: 1, amount: 3, gemCost: 25,  title: '+3 Chiavi di Ferro',    sub: 'Per Casse Legno & Rinforzate', color: '#cbd5e1', badge: 'T1' },
    { id: 'key_gold',  curr: 'key_gold',    keyTier: 'gold',    minZone: 3, amount: 2, gemCost: 45,  title: '+2 Chiavi Dorate',      sub: 'Per Casse d\'Oro & Reali',     color: '#facc15', badge: 'T2' },
    { id: 'key_diam',  curr: 'key_diamond', keyTier: 'diamond', minZone: 5, amount: 1, gemCost: 75,  title: '+1 Chiave Diamantata',  sub: 'Per Casse di Diamante',        color: '#38bdf8', badge: 'T3' },
    { id: 'key_ast',   curr: 'key_astral',  keyTier: 'astral',  minZone: 7, amount: 1, gemCost: 125, title: '+1 Chiave Astrale',     sub: 'Per Casse Celesti Endgame',    color: '#e879f9', badge: 'T4' }
];

/* PACCHETTI DIAMANTI (A PAGAMENTO PER UTENTI NORMALI, GRATIS SOLO PER ADMIN) */
export const GEM_PACKS = [
    { id: 'gem_80',   name: 'Sacchetto Diamanti', amount: 80,   priceLabel: '0,99 €',  sub: 'Ricarica rapida',              badge: '' },
    { id: 'gem_260',  name: 'Scrigno Diamanti',   amount: 260,  priceLabel: '2,99 €',  sub: 'Ideale per Chiavi e Pacchetti', badge: '+10%' },
    { id: 'gem_650',  name: 'Forziere Diamanti',  amount: 650,  priceLabel: '6,99 €',  sub: 'Ottimo valore tattico',        badge: '+20%' },
    { id: 'gem_1500', name: 'Caveau Imperiale',   amount: 1500, priceLabel: '14,99 €', sub: 'Massima convenienza',          badge: 'MIGLIORE' }
];

/* Re-export Mega-Albero del Laboratorio (145 Nodi, 4 Anelli, 8 Settori) */
export {
    TREE_SIZE,
    TREE_CENTER,
    SKILL_SECTORS,
    SECTOR_MAP,
    BRANCH_COLORS,
    SKILL_NODES,
    SKILL_NODE_MAP,
    getSkillCost,
    computeLabBonuses
} from './skill-tree.js';

/* CORNICI PROFILO SBLOCCABILI (7 CORNICI) */
export const PROFILE_FRAMES = [
    { id: 'steel',      name: 'Base Acciaio',       unlockType: 'default',  desc: 'Cornice tattica standard.',                                  color: '#94a3b8' },
    { id: 'orbital',    name: 'Circuito Orbitale',  unlockType: 'zone',     reqVal: 3,   desc: 'Sblocca raggiungendo la Zona 3.',                color: '#38bdf8' },
    { id: 'solar',      name: 'Fiamma Solare',      unlockType: 'skills',   reqVal: 15,  desc: 'Sblocca investendo 15+ livelli nel Lab.',        color: '#f97316' },
    { id: 'cryo',       name: 'Gelo Criogenico',    unlockType: 'skills',   reqVal: 40,  desc: 'Sblocca investendo 40+ livelli nel Lab.',        color: '#22d3ee' },
    { id: 'gold_crown', name: 'Corona Dorata',      unlockType: 'premium',  desc: 'Esclusiva del Pass Battaglia Premium.',                     color: '#fbbf24' },
    { id: 'cosmic',     name: 'Aura Cosmica',       unlockType: 'plus',     desc: 'Esclusiva del Pass Battaglia Premium Plus.',                color: '#e879f9' },
    { id: 'legend',     name: 'Leggenda OmniSiege', unlockType: 'gems',     costGems: 250, reqRank: 20, desc: 'Rango Lv.20+ oppure 250 Diamanti.', color: '#fde047' }
];

/* PACCHETTI CARICA ENERGIA (CONSUMABILE ACQUISTABILE NEL NEGOZIO) */
export const ENERGY_CHARGE_PACKS = [
    { id: 'ec_1',  amount: 1,  cost: 15,  curr: 'gems', title: '1× Carica Energia',  sub: 'Ricarica istantanea +8 Energia quando vuoi', badge: '' },
    { id: 'ec_3',  amount: 3,  cost: 40,  curr: 'gems', title: '3× Cariche Energia', sub: 'Scorta tattica da usare in qualsiasi momento', badge: '-11%' },
    { id: 'ec_10', amount: 10, cost: 115, curr: 'gems', title: '10× Cariche Energia',sub: 'Bundle maxi per sessioni prolungate', badge: '-23%' },
    { id: 'ec_tech', amount: 1, cost: 120, curr: 'tech', title: '1× Carica (Lab)',    sub: 'Acquista una Carica usando Ingranaggi', badge: 'TECH' }
];

/* PASS BATTAGLIA — STAGIONE 1: AVANGUARDIA ORBITALE (30 LIVELLI, 3 COLONNE: FREE / PREMIUM / PREMIUM PLUS) */
export const PASS_SEASON_NAME = 'Stagione 1 • Avanguardia Orbitale';
export const PASS_SEASON_ID = 'S1';
export const PASS_SEASON_ENDS_AT = Date.UTC(2027, 2, 1, 0, 0, 0);
export const PASS_XP_PER_TIER = 150;
export const PASS_PREMIUM_PRICE = '4,99 €';
export const PASS_PLUS_PRICE = '9,99 €';

const RAW_BATTLE_PASS_TIERS = [
    { tier: 1,  free: { type: 'tech', amount: 40 },                           prem: { type: 'gems', amount: 25 },                        plus: { type: 'charge', amount: 1 } },
    { tier: 2,  free: { type: 'keys', amount: 1 },                            prem: { type: 'tech', amount: 90 },                        plus: { type: 'gems', amount: 45 } },
    { tier: 3,  free: { type: 'card', towerId: 'cannon', amount: 6 },         prem: { type: 'keys', amount: 2 },                         plus: { type: 'card', towerId: 'ballista', amount: 8 } },
    { tier: 4,  free: { type: 'tech', amount: 60 },                           prem: { type: 'card', towerId: 'sniper', amount: 5 },      plus: { type: 'tech', amount: 220 } },
    { tier: 5,  free: { type: 'crate', crateId: 'bronze' },                   prem: { type: 'crate', crateId: 'gold' },                  plus: { type: 'crate', crateId: 'crystal' } },
    { tier: 6,  free: { type: 'energy', amount: 2 },                          prem: { type: 'gems', amount: 40 },                        plus: { type: 'charge', amount: 2 } },
    { tier: 7,  free: { type: 'keys', amount: 2 },                            prem: { type: 'card', towerId: 'flamethrower', amount: 6 },plus: { type: 'keys', amount: 4 } },
    { tier: 8,  free: { type: 'card', towerId: 'frost', amount: 8 },          prem: { type: 'tech', amount: 140 },                       plus: { type: 'gems', amount: 65 } },
    { tier: 9,  free: { type: 'tech', amount: 90 },                           prem: { type: 'keys', amount: 3 },                         plus: { type: 'card', towerId: 'pulse', amount: 8 } },
    { tier: 10, free: { type: 'crate', crateId: 'gold' },                     prem: { type: 'crate', crateId: 'crystal' },               plus: { type: 'crate', crateId: 'mythic' } },
    { tier: 11, free: { type: 'tech', amount: 110 },                          prem: { type: 'gems', amount: 55 },                        plus: { type: 'tech', amount: 320 } },
    { tier: 12, free: { type: 'keys', amount: 2 },                            prem: { type: 'card', towerId: 'emp', amount: 4 },         plus: { type: 'charge', amount: 2 } },
    { tier: 13, free: { type: 'card', towerId: 'mortar', amount: 8 },         prem: { type: 'tech', amount: 180 },                       plus: { type: 'gems', amount: 85 } },
    { tier: 14, free: { type: 'energy', amount: 3 },                          prem: { type: 'keys', amount: 4 },                         plus: { type: 'keys', amount: 6 } },
    { tier: 15, free: { type: 'crate', crateId: 'gold' },                     prem: { type: 'card', towerId: 'missile', amount: 5 },     plus: { type: 'crate', crateId: 'mythic' } },
    { tier: 16, free: { type: 'keys', amount: 3 },                            prem: { type: 'gems', amount: 75 },                        plus: { type: 'card', towerId: 'drone_bay', amount: 3 } },
    { tier: 17, free: { type: 'tech', amount: 150 },                          prem: { type: 'card', towerId: 'cryobeam', amount: 5 },    plus: { type: 'tech', amount: 420 } },
    { tier: 18, free: { type: 'card', towerId: 'tesla', amount: 5 },          prem: { type: 'keys', amount: 5 },                         plus: { type: 'charge', amount: 3 } },
    { tier: 19, free: { type: 'tech', amount: 180 },                          prem: { type: 'crate', crateId: 'crystal' },               plus: { type: 'gems', amount: 110 } },
    { tier: 20, free: { type: 'crate', crateId: 'crystal' },                  prem: { type: 'crate', crateId: 'mythic' },                plus: { type: 'crate', crateId: 'celestial' } },
    { tier: 21, free: { type: 'energy', amount: 2 },                          prem: { type: 'gems', amount: 90 },                        plus: { type: 'keys', amount: 8 } },
    { tier: 22, free: { type: 'tech', amount: 210 },                          prem: { type: 'card', towerId: 'railgun', amount: 4 },     plus: { type: 'card', towerId: 'nova_core', amount: 3 } },
    { tier: 23, free: { type: 'keys', amount: 3 },                            prem: { type: 'energy', amount: 4 },                       plus: { type: 'charge', amount: 3 } },
    { tier: 24, free: { type: 'card', towerId: 'missile', amount: 4 },        prem: { type: 'tech', amount: 300 },                       plus: { type: 'tech', amount: 560 } },
    { tier: 25, free: { type: 'crate', crateId: 'gold' },                     prem: { type: 'crate', crateId: 'crystal' },               plus: { type: 'crate', crateId: 'mythic' } },
    { tier: 26, free: { type: 'energy', amount: 3 },                          prem: { type: 'keys', amount: 6 },                         plus: { type: 'gems', amount: 140 } },
    { tier: 27, free: { type: 'tech', amount: 260 },                          prem: { type: 'gems', amount: 110 },                       plus: { type: 'card', towerId: 'celestial_spire', amount: 2 } },
    { tier: 28, free: { type: 'gems', amount: 40 },                           prem: { type: 'card', towerId: 'orbital', amount: 3 },     plus: { type: 'charge', amount: 4 } },
    { tier: 29, free: { type: 'keys', amount: 4 },                            prem: { type: 'energy', amount: 6 },                       plus: { type: 'card', towerId: 'chronos', amount: 2 } },
    { tier: 30, free: { type: 'crate', crateId: 'crystal' },                  prem: { type: 'crate', crateId: 'mythic' },                plus: { type: 'crate', crateId: 'celestial' } }
];
export const BATTLE_PASS_TIERS = RAW_BATTLE_PASS_TIERS;

/* ORDINI TATTICI PROGRESSIVI */
export const BOUNTY_DEFS = [
    { key: 'kills',  title: 'Elimina Nemici',            baseTarget: 35, stepTarget: 30, rewardType: 'tech', baseReward: 35, stepReward: 18 },
    { key: 'rounds', title: 'Supera Round',              baseTarget: 10, stepTarget: 8,  rewardType: 'keys', baseReward: 1,  stepReward: 0.5 },
    { key: 'builds', title: 'Costruisci / Potenzia Torri', baseTarget: 6, stepTarget: 5, rewardType: 'gems', baseReward: 12, stepReward: 6 }
];

export function getBountySpec(def, tier = 0) {
    const t = Math.max(0, Math.floor(tier));
    const target = Math.round(def.baseTarget + t * def.stepTarget);
    const reward = Math.max(1, Math.round(def.baseReward + t * def.stepReward));
    return { target, reward, rewardType: def.rewardType };
}

/* MISSIONI GIORNALIERE (3 al giorno, reset 00:00 locale) */
export const DAILY_MISSION_POOL = [
    { id: 'd_kills',  key: 'kills',   title: 'Cacciatore Giornaliero: elimina 80 nemici', target: 80, rewardType: 'gems',   reward: 15 },
    { id: 'd_rounds', key: 'rounds',  title: 'Resistenza: supera 15 round oggi',         target: 15, rewardType: 'energy', reward: 2  },
    { id: 'd_builds', key: 'builds',  title: 'Ingegnere: costruisci o potenzia 10 torri',target: 10, rewardType: 'gems',   reward: 12 },
    { id: 'd_win',    key: 'wins',    title: 'Vittoria Tattica: completa 1 Zona oggi',   target: 1,  rewardType: 'energy', reward: 3  },
    { id: 'd_boss',   key: 'kills',   title: 'Sterminio Orbitale: elimina 140 nemici',   target: 140,rewardType: 'tech',   reward: 90 }
];

export function getLocalDateKey(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

export function createDailyMissions(dateKey = getLocalDateKey()) {
    let hash = 0;
    for (let i = 0; i < dateKey.length; i++) hash = ((hash << 5) - hash + dateKey.charCodeAt(i)) | 0;
    const start = Math.abs(hash) % DAILY_MISSION_POOL.length;
    const picked = [];
    for (let i = 0; i < 3; i++) {
        const def = DAILY_MISSION_POOL[(start + i) % DAILY_MISSION_POOL.length];
        picked.push({ id: def.id, progress: 0, claimed: false });
    }
    return { dateKey, items: picked };
}
