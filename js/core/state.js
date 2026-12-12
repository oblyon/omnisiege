/* Stato Condiviso Applicazione, Profilo Giocatore (Lv.25, Pass Battaglia, Admin) e Stato Partita */
import { LOCAL_STORAGE_KEY, ADMIN_EMAILS, SKILL_NODES, BATTLE_PASS_TIERS, PASS_XP_PER_TIER, PASS_SEASON_ID, getLocalDateKey, createDailyMissions, DAILY_MISSION_POOL, computeLabBonuses } from '../config/progression.js';
import { TOWER_DEFS, MAX_CARD_LEVEL } from '../config/towers.js';
import { LEVELS } from '../config/levels.js';

const STARTER_TOWERS = new Set(['cannon', 'gatling', 'frost', 'generator', 'barracks', 'mortar']);

export function defaultProfile() {
    const cards = {};
    for (const tid of Object.keys(TOWER_DEFS)) {
        cards[tid] = { owned: STARTER_TOWERS.has(tid), level: 1, copies: 0 };
    }
    const skills = {};
    for (const node of SKILL_NODES) {
        skills[node.id] = 0;
    }
    return {
        tech: 15,
        keys: 1,
        keyBag: { iron: 1, gold: 0, diamond: 0, astral: 0 },
        gems: 20,
        unlockedLevel: 1,
        currentZone: 1,
        deck: ['cannon', 'gatling', 'frost', 'mortar', 'barracks', 'generator'],
        cards,
        skills,
        settings: { sfx: true, floatingText: true, particles: true, grid: true, vibrate: true, quality: 'auto', music: 40 },
        levelStars: {},
        zoneProgress: {},
        bounties: {
            kills:  { progress: 0, tier: 0 },
            rounds: { progress: 0, tier: 0 },
            builds: { progress: 0, tier: 0 }
        },
        battlePass: {
            seasonId: PASS_SEASON_ID,
            xp: 0,
            premium: false,
            premiumPlus: false,
            claimedFree: {},
            claimedPrem: {},
            claimedPlus: {}
        },
        dailyMissions: createDailyMissions(),
        tutorialDone: false,
        supplyReadyAt: 0,
        energy: 8,
        energyCharges: 1,
        energyUpdatedAt: Date.now(),
        stats: { gamesPlayed: 0, victories: 0, totalKills: 0, totalBuilds: 0 },
        accountMeta: { displayName: '', updatedAt: 0, avatarTowerId: 'cannon', avatarFrameId: 'steel', ownedFrames: ['steel'] }
    };
}

export const MAX_ENERGY = 8;
export const ENERGY_REGEN_MS = 4 * 60 * 1000;
export const ENERGY_COST = 1;
/* Le ricompense (Pass, Negozio) possono superare il massimo fino a 2x; la rigenerazione si ferma a MAX_ENERGY */
export const ENERGY_OVERFLOW_MAX = MAX_ENERGY * 2;

export function syncEnergy(prof = profile) {
    const now = Date.now();
    if (isAdmin()) {
        return { cur: MAX_ENERGY, max: MAX_ENERGY, nextSec: 0, pct: 100, infinite: true };
    }
    let cur = Number.isFinite(Number(prof.energy)) ? Math.floor(Number(prof.energy)) : MAX_ENERGY;
    cur = Math.max(0, Math.min(ENERGY_OVERFLOW_MAX, cur));
    let updatedAt = Number(prof.energyUpdatedAt) || now;

    if (cur >= MAX_ENERGY) {
        prof.energy = cur;
        prof.energyUpdatedAt = now;
        return { cur, max: MAX_ENERGY, nextSec: 0, pct: 100, overflow: cur > MAX_ENERGY };
    }

    const elapsed = Math.max(0, now - updatedAt);
    const gained = Math.floor(elapsed / ENERGY_REGEN_MS);
    if (gained > 0) {
        cur = Math.min(MAX_ENERGY, cur + gained);
        updatedAt = cur >= MAX_ENERGY ? now : updatedAt + gained * ENERGY_REGEN_MS;
    }
    prof.energy = cur;
    prof.energyUpdatedAt = updatedAt;

    if (cur >= MAX_ENERGY) {
        return { cur: MAX_ENERGY, max: MAX_ENERGY, nextSec: 0, pct: 100 };
    }
    const remMs = Math.max(1000, ENERGY_REGEN_MS - (now - updatedAt));
    return {
        cur,
        max: MAX_ENERGY,
        nextSec: Math.ceil(remMs / 1000),
        pct: Math.round((cur / MAX_ENERGY) * 100)
    };
}

export function consumeEnergy(amount = ENERGY_COST, prof = profile) {
    if (isAdmin()) return true;
    const st = syncEnergy(prof);
    if (st.cur < amount) return false;
    const wasFull = st.cur >= MAX_ENERGY;
    prof.energy = Math.max(0, st.cur - amount);
    if (wasFull && prof.energy < MAX_ENERGY) prof.energyUpdatedAt = Date.now();
    return true;
}

/* Aggiunge Energia da ricompense/acquisti (può superare MAX fino a ENERGY_OVERFLOW_MAX) */
export function addEnergy(amount, prof = profile) {
    if (!amount || amount <= 0) return 0;
    const st = syncEnergy(prof);
    const next = Math.min(ENERGY_OVERFLOW_MAX, st.cur + amount);
    const gained = next - st.cur;
    prof.energy = next;
    if (next >= MAX_ENERGY) prof.energyUpdatedAt = Date.now();
    return gained;
}

export function formatEnergyTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
}

export function getZoneProg(prof, zoneId) {
    if (!prof.zoneProgress || typeof prof.zoneProgress !== 'object') prof.zoneProgress = {};
    if (!prof.zoneProgress[zoneId]) {
        prof.zoneProgress[zoneId] = { bestRound: 0, claimed: { 10: false, 20: false, 30: false } };
    }
    const zp = prof.zoneProgress[zoneId];
    if (!zp.claimed || typeof zp.claimed !== 'object') zp.claimed = { 10: false, 20: false, 30: false };
    return zp;
}

export function mergeProfile(parsed) {
    const def = defaultProfile();
    if (!parsed || typeof parsed !== 'object') return def;

    const mergedCards = {};
    for (const [tid, cDef] of Object.entries(def.cards)) {
        const src = parsed.cards && parsed.cards[tid];
        mergedCards[tid] = src && typeof src === 'object'
            ? {
                owned: Boolean(src.owned),
                level: Math.max(1, Math.min(MAX_CARD_LEVEL, Number(src.level) || 1)),
                copies: Math.max(0, Number(src.copies) || 0)
            }
            : { ...cDef };
    }

    let validDeck = [];
    if (Array.isArray(parsed.deck)) {
        const seen = new Set();
        for (const tid of parsed.deck) {
            if (TOWER_DEFS[tid] && mergedCards[tid]?.owned && !seen.has(tid) && validDeck.length < 6) {
                seen.add(tid);
                validDeck.push(tid);
            }
        }
    }
    if (validDeck.length === 0) validDeck = [...def.deck];

    const unlockedLevel = Math.max(1, Math.min(LEVELS.length, Number(parsed.unlockedLevel) || 1));
    const currentZone = Math.max(1, Math.min(unlockedLevel, Number(parsed.currentZone) || unlockedLevel));

    const mergedSkills = { ...def.skills };
    if (parsed.skills && typeof parsed.skills === 'object') {
        for (const node of SKILL_NODES) {
            if (parsed.skills[node.id] !== undefined) {
                mergedSkills[node.id] = Math.max(0, Math.min(node.maxLv, Number(parsed.skills[node.id]) || 0));
            }
        }
    }

    const mergedZoneProg = {};
    if (parsed.zoneProgress && typeof parsed.zoneProgress === 'object') {
        for (const [zid, zVal] of Object.entries(parsed.zoneProgress)) {
            if (zVal && typeof zVal === 'object') {
                mergedZoneProg[zid] = {
                    bestRound: Math.max(0, Math.min(30, Number(zVal.bestRound) || 0)),
                    claimed: {
                        10: Boolean(zVal.claimed && zVal.claimed[10]),
                        20: Boolean(zVal.claimed && (zVal.claimed[20] || zVal.claimed[15])),
                        30: Boolean(zVal.claimed && zVal.claimed[30])
                    }
                };
            }
        }
    }
    for (let id = 1; id < unlockedLevel; id++) {
        if (!mergedZoneProg[id]) {
            mergedZoneProg[id] = { bestRound: 30, claimed: { 10: false, 20: false, 30: false } };
        } else if (mergedZoneProg[id].bestRound < 30) {
            mergedZoneProg[id].bestRound = 30;
        }
    }

    const mergedBounties = {};
    for (const [bKey, bDef] of Object.entries(def.bounties)) {
        const src = parsed.bounties && parsed.bounties[bKey];
        mergedBounties[bKey] = src && typeof src === 'object'
            ? {
                progress: Math.max(0, Number(src.progress) || 0),
                tier: Math.max(0, Number(src.tier) || 0)
            }
            : { ...bDef };
    }

    const bpSrc = parsed.battlePass && typeof parsed.battlePass === 'object' ? parsed.battlePass : {};
    /* Profili legacy senza seasonId appartengono alla Stagione 1: nessun reset. Stagione diversa = reset XP e riscatti */
    const srcSeason = bpSrc.seasonId || PASS_SEASON_ID;
    const sameSeason = srcSeason === PASS_SEASON_ID;
    const mergedPass = {
        seasonId: PASS_SEASON_ID,
        xp: sameSeason ? Math.min(BATTLE_PASS_TIERS.length * PASS_XP_PER_TIER, Math.max(0, Number(bpSrc.xp) || 0)) : 0,
        premium: sameSeason && Boolean(bpSrc.premium),
        premiumPlus: sameSeason && Boolean(bpSrc.premiumPlus),
        claimedFree: sameSeason && bpSrc.claimedFree && typeof bpSrc.claimedFree === 'object' ? { ...bpSrc.claimedFree } : {},
        claimedPrem: sameSeason && bpSrc.claimedPrem && typeof bpSrc.claimedPrem === 'object' ? { ...bpSrc.claimedPrem } : {},
        claimedPlus: sameSeason && bpSrc.claimedPlus && typeof bpSrc.claimedPlus === 'object' ? { ...bpSrc.claimedPlus } : {}
    };

    // Migrazione retrocompatibile delle vecchie chiavi generiche -> keyBag (4 Tier)
    let keyBag;
    if (parsed.keyBag && typeof parsed.keyBag === 'object') {
        keyBag = {
            iron:    Math.max(0, Math.floor(Number(parsed.keyBag.iron) || 0)),
            gold:    Math.max(0, Math.floor(Number(parsed.keyBag.gold) || 0)),
            diamond: Math.max(0, Math.floor(Number(parsed.keyBag.diamond) || 0)),
            astral:  Math.max(0, Math.floor(Number(parsed.keyBag.astral) || 0))
        };
    } else {
        const legacy = Math.max(0, Math.floor(Number.isFinite(Number(parsed.keys)) ? Number(parsed.keys) : def.keys));
        if (unlockedLevel >= 5) {
            const g = Math.floor(legacy * 0.4);
            const d = Math.floor(legacy * 0.2);
            keyBag = { iron: Math.max(0, legacy - g - d), gold: g, diamond: d, astral: 0 };
        } else if (unlockedLevel >= 3) {
            const g = Math.floor(legacy * 0.4);
            keyBag = { iron: Math.max(0, legacy - g), gold: g, diamond: 0, astral: 0 };
        } else {
            keyBag = { iron: legacy, gold: 0, diamond: 0, astral: 0 };
        }
    }
    const totalKeys = keyBag.iron + keyBag.gold + keyBag.diamond + keyBag.astral;

    return {
        ...def,
        tech: Math.max(0, Number.isFinite(Number(parsed.tech)) ? Number(parsed.tech) : def.tech),
        keys: totalKeys,
        keyBag,
        gems: Math.max(0, Number.isFinite(Number(parsed.gems)) ? Number(parsed.gems) : def.gems),
        energyCharges: Math.max(0, Number.isFinite(Number(parsed.energyCharges)) ? Math.floor(Number(parsed.energyCharges)) : def.energyCharges),
        unlockedLevel,
        currentZone,
        deck: validDeck,
        cards: mergedCards,
        skills: mergedSkills,
        settings: { ...def.settings, ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}) },
        levelStars: { ...(parsed.levelStars && typeof parsed.levelStars === 'object' ? parsed.levelStars : {}) },
        zoneProgress: mergedZoneProg,
        bounties: mergedBounties,
        battlePass: mergedPass,
        dailyMissions: (parsed.dailyMissions && parsed.dailyMissions.dateKey === getLocalDateKey() && Array.isArray(parsed.dailyMissions.items))
            ? {
                dateKey: parsed.dailyMissions.dateKey,
                items: parsed.dailyMissions.items.slice(0, 3).map(it => ({
                    id: String(it.id || 'd_kills'),
                    progress: Math.max(0, Number(it.progress) || 0),
                    claimed: Boolean(it.claimed)
                }))
            }
            : createDailyMissions(),
        tutorialDone: Boolean(parsed.tutorialDone),
        supplyReadyAt: Math.max(0, Number(parsed.supplyReadyAt) || 0),
        energy: Number.isFinite(Number(parsed.energy)) ? Math.max(0, Math.min(ENERGY_OVERFLOW_MAX, Math.floor(Number(parsed.energy)))) : def.energy,
        energyUpdatedAt: Math.max(0, Number(parsed.energyUpdatedAt) || Date.now()),
        stats: { ...def.stats, ...(parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {}) },
        accountMeta: { ...def.accountMeta, ...(parsed.accountMeta && typeof parsed.accountMeta === 'object' ? parsed.accountMeta : {}) }
    };
}

export function loadGuestProfile() {
    try {
        const localRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (localRaw) return mergeProfile(JSON.parse(localRaw));
    } catch (_) {}
    return defaultProfile();
}

export function saveGuestProfile(prof) {
    try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(prof));
    } catch (_) {}
}

export let profile = loadGuestProfile();
let cachedLabBonuses = null;
let cachedLabRef = null;

export function invalidateLabCache() {
    cachedLabBonuses = null;
    cachedLabRef = null;
}

export function setProfile(nextProfile) {
    profile = nextProfile;
    invalidateLabCache();
}

export function ensureKeyBag(prof = profile) {
    if (!prof.keyBag || typeof prof.keyBag !== 'object') {
        prof.keyBag = { iron: Math.max(0, Math.floor(Number(prof.keys) || 0)), gold: 0, diamond: 0, astral: 0 };
    }
    return prof.keyBag;
}

export function getKeyCount(tier = 'iron', prof = profile) {
    const bag = ensureKeyBag(prof);
    return Math.max(0, Math.floor(Number(bag[tier]) || 0));
}

export function getTotalKeys(prof = profile) {
    const bag = ensureKeyBag(prof);
    const sum = (bag.iron || 0) + (bag.gold || 0) + (bag.diamond || 0) + (bag.astral || 0);
    prof.keys = sum;
    return sum;
}

export function addKeys(tier = 'iron', amount = 1, prof = profile) {
    const bag = ensureKeyBag(prof);
    const k = ['iron', 'gold', 'diamond', 'astral'].includes(tier) ? tier : 'iron';
    const amt = Math.max(0, Math.floor(Number(amount) || 0));
    bag[k] = (bag[k] || 0) + amt;
    prof.keys = getTotalKeys(prof);
    return bag[k];
}

export function spendKeys(tier = 'iron', amount = 1, prof = profile) {
    const bag = ensureKeyBag(prof);
    const k = ['iron', 'gold', 'diamond', 'astral'].includes(tier) ? tier : 'iron';
    const amt = Math.max(0, Math.floor(Number(amount) || 0));
    if ((bag[k] || 0) < amt) return false;
    bag[k] -= amt;
    prof.keys = getTotalKeys(prof);
    return true;
}

export function getSkill(id) {
    return profile.skills[id] || 0;
}

export function getLabBonuses(prof = profile) {
    if (prof === profile && cachedLabBonuses && cachedLabRef === profile.skills) {
        return cachedLabBonuses;
    }
    const res = computeLabBonuses(prof?.skills || {});
    if (prof === profile) {
        cachedLabBonuses = res;
        cachedLabRef = profile.skills;
    }
    return res;
}

export function isAdmin() {
    if (!accountState.loggedIn || !accountState.email) return false;
    return ADMIN_EMAILS.includes(String(accountState.email).trim().toLowerCase());
}

export function getPassTier(prof = profile) {
    const xp = prof?.battlePass?.xp || 0;
    return Math.min(BATTLE_PASS_TIERS.length, Math.floor(xp / PASS_XP_PER_TIER));
}

export function addPassXp(rawXp) {
    if (!rawXp || rawXp <= 0) return 0;
    if (!profile.battlePass) profile.battlePass = defaultProfile().battlePass;
    const lab = getLabBonuses(profile);
    const mult = 1 + (lab.passXpPct || 0) / 100;
    const gained = Math.max(1, Math.round(rawXp * mult));
    const maxXp = BATTLE_PASS_TIERS.length * PASS_XP_PER_TIER;
    profile.battlePass.xp = Math.min(maxXp, (profile.battlePass.xp || 0) + gained);
    return gained;
}

export function computeCommanderPower(prof = profile) {
    let deckScore = 0;
    for (const tid of (prof.deck || [])) {
        const st = prof.cards?.[tid];
        const def = TOWER_DEFS[tid];
        if (!st || !def) continue;
        const rarMult = def.rarity === 'legendary' ? 1.5 : (def.rarity === 'epic' ? 1.3 : (def.rarity === 'rare' ? 1.15 : 1.0));
        deckScore += Math.round((15 + (st.level - 1) * 24) * rarMult);
    }
    let skillScore = 0;
    for (const [k, lv] of Object.entries(prof.skills || {})) {
        const weight = k === 'apexCore' ? 38 : (['overcharge', 'aegisPulse', 'upgradeDisc', 'elemSurge'].includes(k) ? 26 : 16);
        skillScore += (lv || 0) * weight;
    }
    return Math.max(60, deckScore + skillScore);
}

export function computeCommanderRank(prof = profile) {
    const skillLv = Object.values(prof.skills || {}).reduce((a, b) => a + (b || 0), 0);
    const cardUpg = Object.values(prof.cards || {}).reduce((a, c) => a + (c.owned ? (c.level - 1) : 0), 0);
    const zonesCleared = Math.max(0, (prof.unlockedLevel || 1) - 1);
    const passLv = getPassTier(prof);
    return 1 + Math.floor((skillLv + cardUpg * 1.5 + zonesCleared * 4 + passLv) / 3);
}

export function syncDailyMissions(prof = profile) {
    const today = getLocalDateKey();
    if (!prof.dailyMissions || prof.dailyMissions.dateKey !== today || !Array.isArray(prof.dailyMissions.items) || prof.dailyMissions.items.length === 0) {
        prof.dailyMissions = createDailyMissions(today);
    }
    return prof.dailyMissions;
}

export function addDailyProgress(key, delta) {
    if (!delta || delta <= 0) return;
    const dm = syncDailyMissions(profile);
    for (const item of dm.items) {
        if (item.claimed) continue;
        const def = DAILY_MISSION_POOL.find(d => d.id === item.id);
        if (def && def.key === key) {
            item.progress = Math.min(def.target, (item.progress || 0) + delta);
        }
    }
}

export function addBountyProgress(key, delta) {
    if (!delta || delta <= 0) return;
    if (!profile.bounties) profile.bounties = defaultProfile().bounties;
    if (!profile.bounties[key]) profile.bounties[key] = { progress: 0, tier: 0 };
    profile.bounties[key].progress += delta;
    addDailyProgress(key, delta);
}

export const uiState = {
    activeHubTab: 'home',
    deckSwapPendingId: null
};

export const accountState = {
    mode: 'local',
    loggedIn: false,
    uid: null,
    email: '',
    emailVerified: false,
    displayName: 'Ospite',
    lastSyncedAt: 0,
    statusText: 'Salvato Locale',
    dotColor: '#34d399'
};

export const deckDrag = {
    active: false,
    moved: false,
    source: null, // 'deck' | 'collection'
    towerId: null,
    fromIndex: -1,
    startX: 0,
    startY: 0,
    srcEl: null
};

export const canvas = document.getElementById('game-canvas');
export const ctx = canvas.getContext('2d');

export const game = {
    active: false,
    paused: false,
    speed: 1,
    level: null,
    coins: 0,
    wave: 1,
    waveTimer: 2.0,
    inInterWave: false,
    kills: 0,
    matchBuilds: 0,
    highestCompletedRound: 0,
    newlyReachedMilestones: [],
    spawnQueue: [],
    spawnCd: 0,
    base: null,
    pads: [],
    enemies: [],
    projectiles: [],
    lightningArcs: [],
    orbitalStrikes: [],
    shockwaves: [],
    particles: [],
    floatTexts: [],
    weatherMotes: [],
    selectedCard: null,
    inspected: null,
    hoverPad: null,
    keysDown: {},
    lastWaveTimerText: '',
    inspectorSignature: '',
    cam: { x: 0, y: 0, zoom: 1, dragging: false, dragMoved: false, lastX: 0, lastY: 0 }
};

/* Registry callback per evitare dipendenze circolari tra storage/hub/game */
export const callbacks = {
    renderHub: () => {}
};
