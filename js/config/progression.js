/* Configurazione chiavi persistenza, Firebase, Casse e Albero Ricerca */
export const appId = typeof __app_id !== 'undefined' ? __app_id : 'omnisiege-app';
export const LOCAL_STORAGE_KEY = 'difesa360_profile_v3';
export const LOCAL_USERS_KEY = 'omnisiege_local_users_v1';
export const LOCAL_SESSION_KEY = 'omnisiege_local_session_v1';
export const CUSTOM_FB_CONFIG_KEY = 'omnisiege_firebase_config_v1';

export const FIREBASE_CONFIG = {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: ''
};

export const CRATES = [
    {
        id: 'bronze', name: 'Cassa di Bronzo', costKeys: 1, cardsCount: 2,
        aura: '#d97706', weights: { common: 68, rare: 26, epic: 5, legendary: 1 },
        desc: 'Perfetta per accumulare copie e potenziare il tuo mazzo.'
    },
    {
        id: 'gold', name: 'Cassa d\'Oro', costKeys: 3, cardsCount: 4,
        aura: '#eab308', weights: { common: 26, rare: 46, epic: 22, legendary: 6 },
        desc: 'Alta probabilità di torri Rare ed Epiche come Faro e Tossica.'
    },
    {
        id: 'crystal', name: 'Cassa di Cristallo', costKeys: 6, cardsCount: 5,
        aura: '#c026d3', weights: { common: 8, rare: 28, epic: 42, legendary: 22 },
        desc: 'Massima probabilità per Prisma Arcano e Cannone Orbitale!'
    }
];

export const BRANCH_COLORS = {
    Radice:   '#38bdf8',
    Offesa:   '#f87171',
    Difesa:   '#38bdf8',
    Economia: '#fbbf24',
    Apex:     '#e879f9'
};

export const SKILL_NODES = [
    {
        id: 'baseHp', name: 'Scafo Base', branch: 'Radice', tier: 'Radice',
        x: 50, y: 88, req: [], maxLv: 5, baseCost: 15, stepCost: 15,
        desc: '+45 HP massimi alla Base Centrale per livello.',
        bonusText: (lv) => `+${lv * 45} HP Base`
    },
    {
        id: 'baseDmg', name: 'Nucleo Offens.', branch: 'Offesa', tier: 'Tier 1',
        x: 20, y: 68, req: ['baseHp'], maxLv: 5, baseCost: 20, stepCost: 20,
        desc: '+20% Danno della Base Centrale per livello.',
        bonusText: (lv) => `+${lv * 20}% Danno Base`
    },
    {
        id: 'baseRegen', name: 'Nanobot', branch: 'Difesa', tier: 'Tier 1',
        x: 50, y: 68, req: ['baseHp'], maxLv: 5, baseCost: 20, stepCost: 20,
        desc: 'Rigenera +2 HP/sec alla Base Centrale durante il combattimento.',
        bonusText: (lv) => `+${lv * 2} HP/s Base`
    },
    {
        id: 'startCoin', name: 'Fondo Cassa', branch: 'Economia', tier: 'Tier 1',
        x: 80, y: 68, req: ['baseHp'], maxLv: 5, baseCost: 20, stepCost: 20,
        desc: '+25 Monete iniziali a inizio partita per livello.',
        bonusText: (lv) => `+${lv * 25} 🪙 Iniziali`
    },
    {
        id: 'critAll', name: 'Ottica Glob.', branch: 'Offesa', tier: 'Tier 2',
        x: 11, y: 48, req: ['baseDmg'], maxLv: 5, baseCost: 30, stepCost: 25,
        desc: '+5% Probabilità Critico a tutte le torri e alla Base per livello.',
        bonusText: (lv) => `+${lv * 5}% Crit Globale`
    },
    {
        id: 'towerRange', name: 'Radar Avanz.', branch: 'Offesa', tier: 'Tier 2',
        x: 31, y: 48, req: ['baseDmg'], maxLv: 5, baseCost: 30, stepCost: 25,
        desc: '+4% Gittata a tutte le torri e alla Base Centrale per livello.',
        bonusText: (lv) => `+${lv * 4}% Gittata`
    },
    {
        id: 'baseArmor', name: 'Scudo Deflett.', branch: 'Difesa', tier: 'Tier 2',
        x: 50, y: 48, req: ['baseRegen'], maxLv: 5, baseCost: 30, stepCost: 25,
        desc: '-7% danno subito dalla Base e +10% HP ai soldati Caserma per livello.',
        bonusText: (lv) => `-${lv * 7}% Danno • +${lv * 10}% HP Sold.`
    },
    {
        id: 'slotDisc', name: 'Ingegneria', branch: 'Economia', tier: 'Tier 2',
        x: 69, y: 48, req: ['startCoin'], maxLv: 5, baseCost: 25, stepCost: 20,
        desc: '-10% Costo sblocco nuove piazzole in partita per livello.',
        bonusText: (lv) => `-${lv * 10}% Costo Piazzole`
    },
    {
        id: 'bounty', name: 'Taglia d\'Oro', branch: 'Economia', tier: 'Tier 2',
        x: 89, y: 48, req: ['startCoin'], maxLv: 5, baseCost: 30, stepCost: 25,
        desc: '+10% Monete droppate da ogni nemico eliminato per livello.',
        bonusText: (lv) => `+${lv * 10}% Monete Kill`
    },
    {
        id: 'overcharge', name: 'Sovraccarico', branch: 'Offesa', tier: 'Keystone', kind: 'keystone',
        x: 20, y: 28, reqAny: ['critAll', 'towerRange'], maxLv: 5, baseCost: 45, stepCost: 35,
        desc: 'Keystone Offesa: +8% Velocità d\'attacco a tutte le torri e alla Base per livello.',
        bonusText: (lv) => `+${lv * 8}% Vel. Globale`
    },
    {
        id: 'aegisPulse', name: 'Onda Aegis', branch: 'Difesa', tier: 'Keystone', kind: 'keystone',
        x: 50, y: 28, req: ['baseArmor'], maxLv: 5, baseCost: 45, stepCost: 35,
        desc: 'Keystone Difesa: ogni 12s la Base emette un impulso EMP ad area che danneggia e rallenta i nemici vicini.',
        bonusText: (lv) => lv > 0 ? `EMP ${lv * 26} DMG • r.${165 + lv * 15}` : 'Inattivo'
    },
    {
        id: 'upgradeDisc', name: 'Logistica', branch: 'Economia', tier: 'Keystone', kind: 'keystone',
        x: 80, y: 28, reqAny: ['slotDisc', 'bounty'], maxLv: 5, baseCost: 45, stepCost: 35,
        desc: 'Keystone Economia: -6% al costo di tutti i potenziamenti Tier (torri e Base) in partita.',
        bonusText: (lv) => `-${lv * 6}% Costo Upgrade`
    },
    {
        id: 'apexCore', name: 'Protocollo Apex', branch: 'Apex', tier: 'Apex', kind: 'apex',
        x: 50, y: 10, reqAny: ['overcharge', 'aegisPulse', 'upgradeDisc'], maxLv: 5, baseCost: 70, stepCost: 50,
        desc: 'Nucleo Supremo: +10% Danno globale, +10% Monete da ogni fonte e 1 colpo Critico garantito ogni 6 colpi della Base!',
        bonusText: (lv) => `+${lv * 10}% DMG & 🪙${lv > 0 ? ' • Crit 6° colpo' : ''}`
    }
];

/* ORDINI TATTICI PROGRESSIVI (alimentano Ingranaggi, Chiavi e Diamanti anche dalle sconfitte) */
export const BOUNTY_DEFS = [
    {
        key: 'kills',
        title: 'Elimina Nemici',
        baseTarget: 35,
        stepTarget: 30,
        rewardType: 'tech',
        baseReward: 35,
        stepReward: 18
    },
    {
        key: 'rounds',
        title: 'Supera Round',
        baseTarget: 10,
        stepTarget: 8,
        rewardType: 'keys',
        baseReward: 1,
        stepReward: 0.5
    },
    {
        key: 'builds',
        title: 'Costruisci / Potenzia Torri',
        baseTarget: 6,
        stepTarget: 5,
        rewardType: 'gems',
        baseReward: 15,
        stepReward: 8
    }
];

export function getBountySpec(def, tier = 0) {
    const t = Math.max(0, Math.floor(tier));
    const target = Math.round(def.baseTarget + t * def.stepTarget);
    const reward = Math.max(1, Math.round(def.baseReward + t * def.stepReward));
    return { target, reward, rewardType: def.rewardType };
}
