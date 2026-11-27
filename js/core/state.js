/* Stato Condiviso Applicazione, Profilo Giocatore e Stato Partita */
import { LOCAL_STORAGE_KEY } from '../config/progression.js';
import { TOWER_DEFS } from '../config/towers.js';
import { LEVELS } from '../config/levels.js';

export function defaultProfile() {
    return {
        tech: 15,
        keys: 1,
        gems: 20,
        unlockedLevel: 1,
        currentZone: 1,
        deck: ['cannon', 'gatling', 'frost', 'mortar', 'barracks', 'generator'],
        cards: {
            cannon:    { owned: true,  level: 1, copies: 0 },
            gatling:   { owned: true,  level: 1, copies: 0 },
            frost:     { owned: true,  level: 1, copies: 0 },
            generator: { owned: true,  level: 1, copies: 0 },
            barracks:  { owned: true,  level: 1, copies: 0 },
            mortar:    { owned: true,  level: 1, copies: 0 },
            toxic:     { owned: false, level: 1, copies: 0 },
            inferno:   { owned: false, level: 1, copies: 0 },
            tesla:     { owned: false, level: 1, copies: 0 },
            beacon:    { owned: false, level: 1, copies: 0 },
            prism:     { owned: false, level: 1, copies: 0 },
            orbital:   { owned: false, level: 1, copies: 0 }
        },
        skills: {
            baseHp: 0, baseDmg: 0, baseRegen: 0, startCoin: 0,
            critAll: 0, towerRange: 0, baseArmor: 0, slotDisc: 0, bounty: 0,
            overcharge: 0, aegisPulse: 0, upgradeDisc: 0, apexCore: 0
        },
        settings: { sfx: true, floatingText: true, particles: true, grid: true },
        levelStars: {},
        zoneProgress: {},
        bounties: {
            kills:  { progress: 0, tier: 0 },
            rounds: { progress: 0, tier: 0 },
            builds: { progress: 0, tier: 0 }
        },
        supplyReadyAt: 0,
        stats: { gamesPlayed: 0, victories: 0, totalKills: 0, totalBuilds: 0 },
        accountMeta: { displayName: '', updatedAt: 0 }
    };
}

export function getZoneProg(prof, zoneId) {
    if (!prof.zoneProgress || typeof prof.zoneProgress !== 'object') prof.zoneProgress = {};
    if (!prof.zoneProgress[zoneId]) {
        prof.zoneProgress[zoneId] = { bestRound: 0, claimed: { 10: false, 15: false, 20: false } };
    }
    const zp = prof.zoneProgress[zoneId];
    if (!zp.claimed || typeof zp.claimed !== 'object') zp.claimed = { 10: false, 15: false, 20: false };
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
                level: Math.max(1, Math.min(5, Number(src.level) || 1)),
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
        for (const k of Object.keys(def.skills)) {
            if (parsed.skills[k] !== undefined) {
                mergedSkills[k] = Math.max(0, Math.min(5, Number(parsed.skills[k]) || 0));
            }
        }
    }

    const mergedZoneProg = {};
    if (parsed.zoneProgress && typeof parsed.zoneProgress === 'object') {
        for (const [zid, zVal] of Object.entries(parsed.zoneProgress)) {
            if (zVal && typeof zVal === 'object') {
                mergedZoneProg[zid] = {
                    bestRound: Math.max(0, Math.min(20, Number(zVal.bestRound) || 0)),
                    claimed: {
                        10: Boolean(zVal.claimed && zVal.claimed[10]),
                        15: Boolean(zVal.claimed && zVal.claimed[15]),
                        20: Boolean(zVal.claimed && zVal.claimed[20])
                    }
                };
            }
        }
    }
    // Migrazione retrocompatibile per profili precedenti che avevano già superato zone
    for (let id = 1; id < unlockedLevel; id++) {
        if (!mergedZoneProg[id]) {
            mergedZoneProg[id] = { bestRound: 20, claimed: { 10: false, 15: false, 20: false } };
        } else if (mergedZoneProg[id].bestRound < 20) {
            mergedZoneProg[id].bestRound = 20;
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

    return {
        ...def,
        tech: Math.max(0, Number.isFinite(Number(parsed.tech)) ? Number(parsed.tech) : def.tech),
        keys: Math.max(0, Number.isFinite(Number(parsed.keys)) ? Number(parsed.keys) : def.keys),
        gems: Math.max(0, Number.isFinite(Number(parsed.gems)) ? Number(parsed.gems) : def.gems),
        unlockedLevel,
        currentZone,
        deck: validDeck,
        cards: mergedCards,
        skills: mergedSkills,
        settings: { ...def.settings, ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}) },
        levelStars: { ...(parsed.levelStars && typeof parsed.levelStars === 'object' ? parsed.levelStars : {}) },
        zoneProgress: mergedZoneProg,
        bounties: mergedBounties,
        supplyReadyAt: Math.max(0, Number(parsed.supplyReadyAt) || 0),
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
export function setProfile(nextProfile) {
    profile = nextProfile;
}

export function getSkill(id) {
    return profile.skills[id] || 0;
}

export function computeCommanderPower(prof = profile) {
    let deckScore = 0;
    for (const tid of (prof.deck || [])) {
        const st = prof.cards?.[tid];
        const def = TOWER_DEFS[tid];
        if (!st || !def) continue;
        const rarMult = def.rarity === 'legendary' ? 1.5 : (def.rarity === 'epic' ? 1.3 : (def.rarity === 'rare' ? 1.15 : 1.0));
        deckScore += Math.round((15 + (st.level - 1) * 28) * rarMult);
    }
    let skillScore = 0;
    for (const [k, lv] of Object.entries(prof.skills || {})) {
        const weight = k === 'apexCore' ? 38 : (['overcharge', 'aegisPulse', 'upgradeDisc'].includes(k) ? 26 : 16);
        skillScore += (lv || 0) * weight;
    }
    return Math.max(60, deckScore + skillScore);
}

export function computeCommanderRank(prof = profile) {
    const skillLv = Object.values(prof.skills || {}).reduce((a, b) => a + (b || 0), 0);
    const cardUpg = Object.values(prof.cards || {}).reduce((a, c) => a + (c.owned ? (c.level - 1) : 0), 0);
    const zonesCleared = Math.max(0, (prof.unlockedLevel || 1) - 1);
    return 1 + Math.floor((skillLv + cardUpg * 2 + zonesCleared * 4) / 3);
}

export function addBountyProgress(key, delta) {
    if (!delta || delta <= 0) return;
    if (!profile.bounties) profile.bounties = defaultProfile().bounties;
    if (!profile.bounties[key]) profile.bounties[key] = { progress: 0, tier: 0 };
    profile.bounties[key].progress += delta;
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
    coins: 130,
    wave: 1,
    waveTimer: 2.5,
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
    weatherMotes: [],
    floatTexts: [],
    selectedCard: null,
    inspected: null,
    hoverPad: null,
    cam: { x: 0, y: 0, zoom: 1, dragging: false, dragMoved: false, lastX: 0, lastY: 0 },
    keysDown: {},
    lastWaveTimerText: '',
    inspectorSignature: ''
};

export const callbacks = {
    renderHub: () => {}
};
