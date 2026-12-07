/* Configurazione Persistenza, Admin, 4 Casse con Copie Variabili, Negozio, 24 Nodi Ricerca & Pass Battaglia (20 Livelli) */
export const appId = typeof __app_id !== 'undefined' ? __app_id : 'omnisiege-app';
export const LOCAL_STORAGE_KEY = 'difesa360_profile_v3';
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

/* 5 CASSE SU 7 RARITÀ CON NUMERO COPIE VARIABILE IN PROPORZIONE ALLA RARITÀ */
export const CRATES = [
    {
        id: 'bronze', name: 'Cassa di Bronzo', costKeys: 1, cardsCount: 2,
        aura: '#d97706',
        weights: { common: 48, uncommon: 28, rare: 18, epic: 5, legendary: 1, mythic: 0, divine: 0 },
        copyRanges: { common: [4, 7], uncommon: [3, 5], rare: [2, 4], epic: [1, 2], legendary: [1, 1], mythic: [1, 1], divine: [1, 1] },
        desc: 'Ottima per accumulare rapidamente carte Comuni, Non Comuni e Rare.'
    },
    {
        id: 'gold', name: 'Cassa d\'Oro', costKeys: 3, cardsCount: 4,
        aura: '#eab308',
        weights: { common: 16, uncommon: 22, rare: 34, epic: 21, legendary: 6, mythic: 1, divine: 0 },
        copyRanges: { common: [6, 11], uncommon: [5, 8], rare: [4, 7], epic: [2, 4], legendary: [1, 2], mythic: [1, 1], divine: [1, 1] },
        desc: 'Tante copie Rare ed Epiche con possibilità di Leggendarie e Mitiche.'
    },
    {
        id: 'crystal', name: 'Cassa di Cristallo', costKeys: 6, cardsCount: 5,
        aura: '#c026d3',
        weights: { common: 0, uncommon: 10, rare: 26, epic: 38, legendary: 19, mythic: 6, divine: 1 },
        copyRanges: { common: [10, 16], uncommon: [7, 12], rare: [6, 10], epic: [3, 6], legendary: [1, 3], mythic: [1, 2], divine: [1, 1] },
        desc: 'Zero Comuni! Alta probabilità di Epiche, Leggendarie e prime Mitiche.'
    },
    {
        id: 'mythic', name: 'Cassa Mitica', costKeys: 10, cardsCount: 6,
        aura: '#f43f5e',
        weights: { common: 0, uncommon: 0, rare: 14, epic: 34, legendary: 30, mythic: 17, divine: 5 },
        copyRanges: { common: [14, 20], uncommon: [10, 15], rare: [9, 14], epic: [5, 9], legendary: [2, 4], mythic: [1, 3], divine: [1, 2] },
        desc: 'Solo Rare+ con alte chance di Leggendarie, Mitiche (Droni, Nova) e Celesti!'
    },
    {
        id: 'celestial', name: 'Cassa Celeste', costKeys: 15, cardsCount: 6,
        aura: '#22d3ee',
        weights: { common: 0, uncommon: 0, rare: 0, epic: 20, legendary: 34, mythic: 30, divine: 16 },
        copyRanges: { common: [16, 22], uncommon: [12, 18], rare: [10, 16], epic: [7, 11], legendary: [3, 6], mythic: [2, 4], divine: [1, 3] },
        desc: 'Forziere Supremo! Solo Epiche, Leggendarie, Mitiche e Celesti (Guglia, Crono).'
    }
];

/* OFFERTE CONVERSIONE NEGOZIO (ESPANSE) */
export const SHOP_CONVERSIONS = [
    { id: 'energy_s', curr: 'energy', amount: 3, gemCost: 15, title: '+3 Energia',        sub: 'Tre partite extra subito',         color: '#facc15', badge: '' },
    { id: 'energy_f', curr: 'energy', amount: 8, gemCost: 30, title: 'Ricarica Completa', sub: '+8 Energia (oltre il massimo)',    color: '#facc15', badge: '-33%' },
    { id: 'gears_s',  curr: 'tech', amount: 80,   gemCost: 20,  title: '+80 Ingranaggi',   sub: 'Ricerca e potenziamento carte', color: '#38bdf8', badge: '' },
    { id: 'gears_m',  curr: 'tech', amount: 260,  gemCost: 55,  title: '+260 Ingranaggi',  sub: 'Pacchetto tattico risparmio',   color: '#38bdf8', badge: '-18%' },
    { id: 'gears_xl', curr: 'tech', amount: 650,  gemCost: 120, title: '+650 Ingranaggi',  sub: 'Scorta XL per albero Ricerca',  color: '#38bdf8', badge: '-26%' },
    { id: 'keys_s',   curr: 'keys', amount: 2,    gemCost: 25,  title: '+2 Chiavi Cassa',  sub: 'Per Casse Bronzo e Oro',        color: '#fbbf24', badge: '' },
    { id: 'keys_m',   curr: 'keys', amount: 6,    gemCost: 65,  title: '+6 Chiavi Cassa',  sub: 'Scorta per Cassa Cristallo',    color: '#fbbf24', badge: '-14%' },
    { id: 'keys_xl',  curr: 'keys', amount: 14,   gemCost: 135, title: '+14 Chiavi Cassa', sub: 'Pronto per Casse Mitiche',      color: '#fbbf24', badge: '-23%' }
];

/* PACCHETTI DIAMANTI (A PAGAMENTO PER UTENTI NORMALI, GRATIS SOLO PER ADMIN) */
export const GEM_PACKS = [
    { id: 'gem_80',   name: 'Sacchetto Diamanti', amount: 80,   priceLabel: '€0,99',  sub: 'Ricarica rapida',              badge: '' },
    { id: 'gem_260',  name: 'Scrigno Diamanti',   amount: 260,  priceLabel: '€2,99',  sub: 'Ideale per Chiavi e Pacchetti', badge: '+10%' },
    { id: 'gem_650',  name: 'Forziere Diamanti',  amount: 650,  priceLabel: '€6,99',  sub: 'Ottimo valore tattico',        badge: '+20%' },
    { id: 'gem_1500', name: 'Caveau Imperiale',   amount: 1500, priceLabel: '€14,99', sub: 'Massima convenienza',          badge: 'MIGLIORE' }
];

export const BRANCH_COLORS = {
    Radice:   '#38bdf8',
    Offesa:   '#f87171',
    Difesa:   '#38bdf8',
    Economia: '#fbbf24',
    Elementi: '#a855f7',
    Apex:     '#e879f9'
};

/* ALBERO RICERCA AMPLIATO: 24 NODI, 5 TIER, 4 RAMI (OFFESA, DIFESA, ECONOMIA, ELEMENTI) + APEX */
export const SKILL_NODES = [
    // TIER 0 — RADICE (y=93)
    {
        id: 'baseHp', name: 'Scafo Base', branch: 'Radice', tier: 'Radice',
        x: 50, y: 93, req: [], maxLv: 5, baseCost: 15, stepCost: 15,
        desc: '+45 HP massimi alla Base Centrale per livello.',
        bonusText: (lv) => `+${lv * 45} HP Base`
    },

    // TIER 1 — 4 RAMI PRINCIPALI (y=77)
    {
        id: 'baseDmg', name: 'Nucleo Offens.', branch: 'Offesa', tier: 'Tier 1',
        x: 16, y: 77, req: ['baseHp'], maxLv: 5, baseCost: 20, stepCost: 18,
        desc: '+20% Danno della Base Centrale per livello.',
        bonusText: (lv) => `+${lv * 20}% Danno Base`
    },
    {
        id: 'baseRegen', name: 'Nanobot', branch: 'Difesa', tier: 'Tier 1',
        x: 39, y: 77, req: ['baseHp'], maxLv: 5, baseCost: 20, stepCost: 18,
        desc: 'Rigenera +2 HP/sec alla Base Centrale durante il combattimento.',
        bonusText: (lv) => `+${lv * 2} HP/s Base`
    },
    {
        id: 'startCoin', name: 'Fondo Cassa', branch: 'Economia', tier: 'Tier 1',
        x: 61, y: 77, req: ['baseHp'], maxLv: 5, baseCost: 20, stepCost: 18,
        desc: '+25 Monete iniziali a inizio partita per livello.',
        bonusText: (lv) => `+${lv * 25} 🪙 Iniziali`
    },
    {
        id: 'elemMastery', name: 'Maestria Elem.', branch: 'Elementi', tier: 'Tier 1',
        x: 84, y: 77, req: ['baseHp'], maxLv: 5, baseCost: 22, stepCost: 20,
        desc: '+8% Danno a tutte le armi elementali (Fuoco, Elettro, Gelo, Acido, Arcano).',
        bonusText: (lv) => `+${lv * 8}% DMG Elem.`
    },

    // TIER 2 — 8 NODI SPECIALISTICI (y=60)
    {
        id: 'critAll', name: 'Ottica Glob.', branch: 'Offesa', tier: 'Tier 2',
        x: 8, y: 60, req: ['baseDmg'], maxLv: 5, baseCost: 28, stepCost: 24,
        desc: '+5% Probabilità Critico a tutte le torri e alla Base per livello.',
        bonusText: (lv) => `+${lv * 5}% Crit Globale`
    },
    {
        id: 'towerRange', name: 'Radar Avanz.', branch: 'Offesa', tier: 'Tier 2',
        x: 22, y: 60, req: ['baseDmg'], maxLv: 5, baseCost: 28, stepCost: 24,
        desc: '+4% Gittata a tutte le torri e alla Base Centrale per livello.',
        bonusText: (lv) => `+${lv * 4}% Gittata`
    },
    {
        id: 'baseArmor', name: 'Scudo Deflett.', branch: 'Difesa', tier: 'Tier 2',
        x: 34, y: 60, req: ['baseRegen'], maxLv: 5, baseCost: 28, stepCost: 24,
        desc: '-7% Danno subito dalla Base Centrale per livello.',
        bonusText: (lv) => `-${lv * 7}% Danno Base`
    },
    {
        id: 'soldierPower', name: 'Addestramento', branch: 'Difesa', tier: 'Tier 2',
        x: 46, y: 60, req: ['baseRegen'], maxLv: 5, baseCost: 28, stepCost: 24,
        desc: '+16% HP e +14% Danno ai soldati della Caserma per livello.',
        bonusText: (lv) => `+${lv * 16}% HP • +${lv * 14}% DMG`
    },
    {
        id: 'slotDisc', name: 'Ingegneria', branch: 'Economia', tier: 'Tier 2',
        x: 56, y: 60, req: ['startCoin'], maxLv: 5, baseCost: 25, stepCost: 20,
        desc: '-10% Costo sblocco nuove piazzole in partita per livello.',
        bonusText: (lv) => `-${lv * 10}% Piazzole`
    },
    {
        id: 'bounty', name: 'Taglia d\'Oro', branch: 'Economia', tier: 'Tier 2',
        x: 68, y: 60, req: ['startCoin'], maxLv: 5, baseCost: 28, stepCost: 24,
        desc: '+10% Monete ottenute da ogni nemico eliminato per livello.',
        bonusText: (lv) => `+${lv * 10}% Monete Kill`
    },
    {
        id: 'fireAmp', name: 'Combustione+', branch: 'Elementi', tier: 'Tier 2',
        x: 80, y: 60, req: ['elemMastery'], maxLv: 5, baseCost: 30, stepCost: 25,
        desc: '+14% DPS Bruciatura & Acido e +12% durata effetti DoT per livello.',
        bonusText: (lv) => `+${lv * 14}% DoT • +${lv * 12}% Dur.`
    },
    {
        id: 'chainAmp', name: 'Conduttore', branch: 'Elementi', tier: 'Tier 2',
        x: 92, y: 60, req: ['elemMastery'], maxLv: 5, baseCost: 30, stepCost: 25,
        desc: '+10% Potenza rallentamento Gelo/Crio e +12% danni Elettro per livello.',
        bonusText: (lv) => `+${lv * 10}% Gelo • +${lv * 12}% Elettro`
    },

    // TIER 3 — 7 NODI AVANZATI (y=42)
    {
        id: 'critDmg', name: 'Impatto Letale', branch: 'Offesa', tier: 'Tier 3',
        x: 9, y: 42, req: ['critAll'], maxLv: 5, baseCost: 38, stepCost: 30,
        desc: '+14% Moltiplicatore Danno Critico su tutte le torri e la Base.',
        bonusText: (lv) => `+${lv * 14}% Danno Crit`
    },
    {
        id: 'armorBreak', name: 'Perforatore', branch: 'Offesa', tier: 'Tier 3',
        x: 22, y: 42, req: ['towerRange'], maxLv: 5, baseCost: 38, stepCost: 30,
        desc: '+7% Perforazione Armatura globale su tutte le torri fisiche.',
        bonusText: (lv) => `+${lv * 7}% Perf. Arm.`
    },
    {
        id: 'baseShield', name: 'Barriera Base', branch: 'Difesa', tier: 'Tier 3',
        x: 39, y: 42, reqAny: ['baseArmor', 'soldierPower'], maxLv: 5, baseCost: 40, stepCost: 32,
        desc: 'Fornisce uno Scudo energetico alla Base (+40 scudo max, si ricarica tra i round).',
        bonusText: (lv) => `+${lv * 40} Scudo Base`
    },
    {
        id: 'moduleDisc', name: 'Officina Mod.', branch: 'Economia', tier: 'Tier 3',
        x: 55, y: 42, req: ['slotDisc'], maxLv: 5, baseCost: 35, stepCost: 28,
        desc: '-9% al costo in monete di tutti i Moduli Speciali in partita.',
        bonusText: (lv) => `-${lv * 9}% Costo Moduli`
    },
    {
        id: 'gearLoot', name: 'Recupero Bell.', branch: 'Economia', tier: 'Tier 3',
        x: 68, y: 42, req: ['bounty'], maxLv: 5, baseCost: 40, stepCost: 32,
        desc: '+10% Ingranaggi extra raccolti al termine di ogni partita.',
        bonusText: (lv) => `+${lv * 10}% Ingranaggi`
    },
    {
        id: 'elemRadius', name: 'Onde Espansive', branch: 'Elementi', tier: 'Tier 3',
        x: 80, y: 42, req: ['fireAmp'], maxLv: 5, baseCost: 40, stepCost: 32,
        desc: '+8% Raggio esplosioni, coni di fuoco e aure di supporto per livello.',
        bonusText: (lv) => `+${lv * 8}% Area & Aure`
    },
    {
        id: 'passBoost', name: 'Onore Tattico', branch: 'Elementi', tier: 'Tier 3',
        x: 92, y: 42, req: ['chainAmp'], maxLv: 5, baseCost: 35, stepCost: 28,
        desc: '+12% Punti Pass Battaglia guadagnati in partita per livello.',
        bonusText: (lv) => `+${lv * 12}% XP Pass`
    },

    // TIER 4 — 4 KEYSTONE (y=24)
    {
        id: 'overcharge', name: 'Sovraccarico', branch: 'Offesa', tier: 'Keystone', kind: 'keystone',
        x: 16, y: 24, reqAny: ['critDmg', 'armorBreak'], maxLv: 5, baseCost: 52, stepCost: 40,
        desc: 'Keystone Offesa: +8% Velocità d\'attacco a tutte le torri e alla Base.',
        bonusText: (lv) => `+${lv * 8}% Vel. Globale`
    },
    {
        id: 'aegisPulse', name: 'Onda Aegis', branch: 'Difesa', tier: 'Keystone', kind: 'keystone',
        x: 39, y: 24, req: ['baseShield'], maxLv: 5, baseCost: 52, stepCost: 40,
        desc: 'Keystone Difesa: ogni 12s la Base emette un impulso EMP ad area che danneggia e rallenta.',
        bonusText: (lv) => lv > 0 ? `EMP ${lv * 28} DMG • r.${165 + lv * 15}` : 'Inattivo'
    },
    {
        id: 'upgradeDisc', name: 'Logistica', branch: 'Economia', tier: 'Keystone', kind: 'keystone',
        x: 61, y: 24, reqAny: ['moduleDisc', 'gearLoot'], maxLv: 5, baseCost: 52, stepCost: 40,
        desc: 'Keystone Economia: -6% al costo di tutti i potenziamenti Tier in partita.',
        bonusText: (lv) => `-${lv * 6}% Costo Upgrade`
    },
    {
        id: 'elemSurge', name: 'Sovratensione', branch: 'Elementi', tier: 'Keystone', kind: 'keystone',
        x: 84, y: 24, reqAny: ['elemRadius', 'passBoost'], maxLv: 5, baseCost: 55, stepCost: 42,
        desc: 'Keystone Elementi: +1 salto extra per catene Elettro (a Lv.1/3/5) e +10% Danno vs Scudi.',
        bonusText: (lv) => `+${Math.ceil(lv / 2)} Catene • +${lv * 10}% vs Scudi`
    },

    // TIER 5 — APEX SUPREMO + NODI LAB ESPANSI (v2.0)
    {
        id: 'bossSlayer', name: 'Caccia Boss', branch: 'Offesa', tier: 'Tier 4',
        x: 6, y: 24, req: ['critDmg'], maxLv: 8, baseCost: 48, stepCost: 34,
        desc: '+8% Danno extra contro Boss e nemici ad alta armatura per livello.',
        bonusText: (lv) => `+${lv * 8}% DMG Boss`
    },
    {
        id: 'energyCap', name: 'Reattore Lab', branch: 'Economia', tier: 'Tier 4',
        x: 72, y: 24, req: ['gearLoot'], maxLv: 6, baseCost: 46, stepCost: 35,
        desc: '+8% Monete fine round & efficienza Cariche Energia per livello.',
        bonusText: (lv) => `+${lv * 8}% Bonus Round`
    },
    {
        id: 'modulePower', name: 'Overclock Mod.', branch: 'Elementi', tier: 'Tier 4',
        x: 94, y: 24, req: ['passBoost'], maxLv: 8, baseCost: 50, stepCost: 36,
        desc: '+6% Efficacia globale di tutti i Moduli Speciali equipaggiati.',
        bonusText: (lv) => `+${lv * 6}% Potenza Mod.`
    },
    {
        id: 'chestLuck', name: 'Fortuna Drop', branch: 'Apex', tier: 'Keystone', kind: 'keystone',
        x: 50, y: 24, reqAny: ['baseShield', 'moduleDisc', 'gearLoot'], maxLv: 8, baseCost: 55, stepCost: 42,
        desc: 'Aumenta la fortuna nelle Casse: +1 copia extra bonus garantita ogni 2 livelli!',
        bonusText: (lv) => `+${Math.floor(lv / 2)} Copie • +${lv * 4}% Fortuna`
    },
    {
        id: 'apexCore', name: 'Protocollo Apex', branch: 'Apex', tier: 'Apex', kind: 'apex',
        x: 50, y: 8, reqAny: ['overcharge', 'aegisPulse', 'upgradeDisc', 'elemSurge', 'chestLuck'], maxLv: 8, baseCost: 80, stepCost: 55,
        desc: 'Nucleo Supremo: +10% Danno globale, +10% Monete da ogni fonte e Critico garantito ogni 6 colpi Base!',
        bonusText: (lv) => `+${lv * 10}% DMG & 🪙${lv > 0 ? ' • Crit 6° colpo' : ''}`
    }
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
export const PASS_PREMIUM_PRICE = '€4,99';
export const PASS_PLUS_PRICE = '€9,99';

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
