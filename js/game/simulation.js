/* Motore di Simulazione Partita: 20 Round, 18 Torri, Moduli per Arma, AI Nemici/Medici/Soldati, Scudo Base, Pass XP */
import { TIERS, TOWER_DEFS } from '../config/towers.js';
import { ENEMY_DEFS } from '../config/enemies.js';
import { LEVELS } from '../config/levels.js';
import { KEY_TIERS, getZoneKeyTier } from '../config/progression.js';
import { inlineCurrSvg, inlineKeySvg, uiIcon } from '../assets/svg-icons.js';
import { profile, game, getZoneProg, getSkill, getLabBonuses, addBountyProgress, addDailyProgress, addPassXp, callbacks, syncEnergy, consumeEnergy, addEnergy, formatEnergyTimer, ENERGY_COST, addKeys } from '../core/state.js';
import { playSfx, startBiomeMusic, setMusicBossMode, stopBiomeMusic } from '../core/audio.js';
import { showToast, showWaveBanner, setWaveTimerUI } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';
import { getTowerStats, getBaseStats } from './stats.js';
import { resizeCanvas, spawnShockwave, spawnParticles, triggerScreenShake } from './renderer.js';
import { updateGameHud, renderGameDeck, closeInspector, setPauseButtonState, setSpeedButtonState, setNextWaveButtonContent, resetNextWaveButtonCache, updateBossHud } from './hud.js';
import { startTutorialIfNeeded, stopTutorial, notifyTutorialEvent } from './tutorial.js';


function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function computeWaveCorridors(zoneId, waveNum) {
    const rng = mulberry32(zoneId * 31337 + waveNum * 131 + 7);
    const count = waveNum <= 3 ? 2 : (waveNum <= 11 ? 3 : 4);
    const baseAngle = rng() * Math.PI * 2;
    const step = (Math.PI * 2) / count;
    const corridors = [];
    for (let i = 0; i < count; i++) {
        corridors.push(baseAngle + i * step + (rng() - 0.5) * 0.45);
    }
    return corridors;
}

function initWeatherMotes() {
    game.weatherMotes = Array.from({ length: 42 }, () => ({
        x: (Math.random() - 0.5) * 1100,
        y: (Math.random() - 0.5) * 1100,
        size: 1.5 + Math.random() * 2.5,
        speed: 18 + Math.random() * 40,
        phase: Math.random() * Math.PI * 2
    }));
}

export function startGame(zoneId) {
    const lvDef = LEVELS.find(l => l.id === zoneId) || LEVELS[0];
    if (profile.deck.length === 0) profile.deck = ['cannon'];
    if (!consumeEnergy(ENERGY_COST, profile)) {
        const st = syncEnergy(profile);
        playSfx('error');
        showToast(`Energia esaurita! +1 tra ${formatEnergyTimer(st.nextSec)}`);
        return;
    }
    saveProfile();

    const lab = getLabBonuses();
    game.active = true;
    game.paused = false;
    game.speed = 1;
    game.level = lvDef;
    game.coins = Math.round(130 + lab.startCoins);
    game.passiveCoinAcc = 0;
    game.wave = 1;
    game.waveTimer = 2.0;
    game.inInterWave = false;
    game.kills = 0;
    game.matchBuilds = 0;
    game.highestCompletedRound = 0;
    game.newlyReachedMilestones = [];
    game.spawnQueue = [];
    game.spawnCorridors = [];
    game.corridorHintTimer = 0;
    game.spawnCd = 0;
    game.enemies = [];
    game.projectiles = [];
    game.lightningArcs = [];
    game.orbitalStrikes = [];
    game.shockwaves = [];
    game.particles = [];
    game.floatTexts = [];
    game.shakeTime = 0;
    game.shakeMag = 0;
    game.baseHurtFlash = 0;
    game.selectedCard = null;
    game.inspected = null;
    game.hoverPad = null;
    game.keysDown = {};
    game.lastWaveTimerText = '';
    game.inspectorSignature = '';
    const initMinDim = Math.min(window.innerWidth || 800, window.innerHeight || 600);
    const initZoom = initMinDim < 500 ? Math.max(0.66, Math.min(0.88, initMinDim / 520)) : 1;
    game.cam = { x: 0, y: 0, zoom: initZoom, dragging: false, dragMoved: false, lastX: 0, lastY: 0, anim: null };

    const maxHp = Math.round((180 + lab.baseHpFlat) * (1 + lab.baseHpPct / 100));
    const maxShield = Math.round(lab.baseShieldFlat);
    game.base = {
        x: 0, y: 0, hp: maxHp, maxHp,
        shield: maxShield, maxShield,
        level: 1, angle: 0, cd: 0, recoil: 0,
        baseDmg: Math.round(15 * (1 + lab.baseDmgPct / 100)),
        baseRate: 1.4, baseRange: 205,
        kills: 0, totalDmg: 0,
        aegisCd: 6, shotCount: 0,
        revivesLeft: lab.secondLife || 0
    };

    const slotDisc = Math.max(0.4, 1 - lab.slotDiscPct / 100);
    game.pads = lvDef.pads.map((p, idx) => ({
        id: idx, x: p.x, y: p.y,
        unlocked: p.unlocked,
        unlockCost: Math.round(p.unlockCost * slotDisc),
        bonus: p.bonus,
        tower: null
    }));

    initWeatherMotes();

    document.getElementById('hub-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'flex';
    document.getElementById('app-ver-badge')?.classList.add('ver-hidden');
    document.getElementById('pause-modal').classList.remove('open');
    document.getElementById('end-modal').classList.remove('open');
    document.getElementById('btn-next-wave').style.display = 'none';
    document.getElementById('ui-level-name').textContent = `Z.${lvDef.id} • ${lvDef.name}`;
    resetNextWaveButtonCache();
    setSpeedButtonState(1);
    setPauseButtonState(false);

    resizeCanvas(true);
    buildWaveQueue(1);
    renderGameDeck(true);
    updateGameHud(true);
    closeInspector();
    updateBossHud(null);
    startTutorialIfNeeded(false);
    startBiomeMusic(lvDef.id, false);
}

function buildWaveQueue(waveNum) {
    const q = [];
    const eSet = game.level.enemies;
    const rng = mulberry32(game.level.id * 10007 + waveNum * 97);
    game.spawnCorridors = computeWaveCorridors(game.level.id, waveNum);
    game.corridorHintTimer = 3.5;

    const baseTotal = 6 + Math.floor(waveNum * 1.55);
    let total = baseTotal;
    let themeLabel = '';

    // Pesi dinamici interpolati da R1 a R20
    const p = Math.min(1, (waveNum - 1) / 19);
    let wBasic = Math.max(0.18, 0.78 - p * 0.52);
    let wFast = waveNum >= 2 ? 0.18 + p * 0.14 : 0;
    let wHeavy = waveNum >= 4 ? 0.10 + p * 0.22 : 0;
    let wSpecial = (eSet.special && waveNum >= 6) ? 0.08 + p * 0.18 : 0;

    // Round a tema
    if (waveNum === 5) {
        total = Math.round(baseTotal * 1.4);
        wBasic = 0; wFast = 1; wHeavy = 0; wSpecial = 0;
        themeLabel = 'SCIAME VELOCE — ROUND 5 / 20';
    } else if (waveNum === 8) {
        wBasic = 0.15; wFast = 0.10; wHeavy = 0.65; wSpecial = eSet.special ? 0.10 : 0;
        themeLabel = 'AVANGUARDIA CORAZZATA — ROUND 8 / 20';
    } else if (waveNum === 12) {
        wBasic = 0.10; wFast = 0.15; wHeavy = 0.35; wSpecial = eSet.special ? 0.40 : 0;
        themeLabel = 'ONDATA SCUDI — ROUND 12 / 20';
    } else if (waveNum === 18) {
        total = Math.round(baseTotal * 1.25);
        wBasic = 0.10; wFast = 0.30; wHeavy = 0.35; wSpecial = eSet.special ? 0.25 : 0;
        themeLabel = 'ASSALTO FINALE — ROUND 18 / 20';
    }

    const wSum = wBasic + wFast + wHeavy + wSpecial || 1;
    for (let i = 0; i < total; i++) {
        let r = rng() * wSum;
        let type = eSet.basic;
        if ((r -= wBasic) > 0) {
            if ((r -= wFast) <= 0) type = eSet.fast;
            else if ((r -= wHeavy) <= 0) type = eSet.heavy;
            else type = eSet.special || eSet.heavy;
        }
        q.push(type);
    }

    if (waveNum === 10) {
        q.push({ type: eSet.boss, mini: true, mult: 0.65 });
        showWaveBanner('⚠️ MINIBOSS — ROUND 10 / 20', 'boss');
    } else if (waveNum === 15) {
        q.push({ type: eSet.boss, mini: true, mult: 0.88 });
        showWaveBanner('⚠️ MINIBOSS ELITE — ROUND 15 / 20', 'boss');
    } else if (waveNum === 20) {
        q.push({ type: eSet.boss, mini: false, mult: 1.05 });
        showWaveBanner('👑 BOSS FINALE — ROUND 20 / 20', 'boss');
    } else if (themeLabel) {
        showWaveBanner(`⚡ ${themeLabel}`, 'milestone');
    } else {
        showWaveBanner(`ROUND ${waveNum} / ${game.level.waves}`);
    }

    // Ricarica parziale Scudo Base tra un round e l'altro
    if (game.base && game.base.maxShield > 0) {
        game.base.shield = Math.min(game.base.maxShield, game.base.shield + Math.round(game.base.maxShield * 0.45));
    }

    game.spawnQueue = q;
    game.spawnCd = 0.52;
    game.inInterWave = false;
    document.getElementById('btn-next-wave').style.display = 'none';
}

function recordRoundCompletion(completedRound) {
    game.highestCompletedRound = Math.max(game.highestCompletedRound, completedRound);
    const lab = getLabBonuses();
    // Riparazione HP Base post-wave (Fortezza)
    if (game.active && game.base && lab.waveHealPct > 0 && game.base.hp < game.base.maxHp) {
        const heal = Math.max(1, Math.round(game.base.maxHp * (lab.waveHealPct / 100)));
        game.base.hp = Math.min(game.base.maxHp, game.base.hp + heal);
        if (profile.settings.floatingText) {
            game.floatTexts.push({ x: 0, y: -74, text: `+${heal} HP Ripar.`, color: '#34d399', life: 1.0 });
        }
    }
    // Bonus Monete Fine Round + Interessi composti (Reattore)
    if (game.active) {
        const waveBonus = Math.round((8 + completedRound * 2) * (lab.waveCoinsPct / 100));
        const intRate = 0.05 + lab.interestPct / 100;
        const intCap = Math.round(40 + lab.interestPct * 8);
        const interest = game.coins >= 20 ? Math.min(intCap, Math.floor(game.coins * intRate)) : 0;
        const totWaveCoins = waveBonus + interest;
        if (totWaveCoins > 0) {
            game.coins += totWaveCoins;
            if (profile.settings.floatingText) {
                game.floatTexts.push({ x: 0, y: -56, text: `+${totWaveCoins}🪙 Fine Round`, color: '#fbbf24', life: 1.1 });
            }
        }
    }
    const zp = getZoneProg(profile, game.level.id);
    const prevBest = zp.bestRound;
    if (completedRound > zp.bestRound) {
        zp.bestRound = completedRound;
        for (const ms of [10, 20, 30]) {
            if (completedRound >= ms && prevBest < ms) {
                game.newlyReachedMilestones.push(ms);
                showWaveBanner(`🎁 TRAGUARDO ROUND ${ms} SBLOCCATO!`, 'milestone');
                playSfx('upgrade');
            }
        }
        saveProfile();
    }
}

export function callNextWaveEarly() {
    if (!game.active || game.paused || !game.inInterWave) return;
    const bonus = Math.max(6, Math.round(game.waveTimer * 4));
    game.coins += bonus;
    game.wave++;
    game.waveTimer = 4.0;
    buildWaveQueue(game.wave);
    notifyTutorialEvent('early_wave');
    playSfx('coin');
    if (profile.settings.floatingText) {
        game.floatTexts.push({ x: 0, y: -42, text: `+${bonus}🪙 Anticipo!`, color: '#38bdf8', life: 1.0 });
    }
    updateGameHud();
}

function spawnEnemy(entry, customPos = null) {
    const isObj = typeof entry === 'object' && entry !== null;
    const type = isObj ? entry.type : entry;
    const def = ENEMY_DEFS[type] || ENEMY_DEFS.drone;

    const corridors = (game.spawnCorridors && game.spawnCorridors.length) ? game.spawnCorridors : [Math.random() * Math.PI * 2];
    const baseCorridor = corridors[Math.floor(Math.random() * corridors.length)];
    const angle = baseCorridor + (Math.random() - 0.5) * 0.34;
    const dist = 470;
    const lateSurge = Math.pow(Math.max(0, game.wave - 8), 1.35) * 0.065;
    const wScale = (1 + (game.wave - 1) * 0.22 + lateSurge) * game.level.hpMult * (isObj && entry.mult ? entry.mult : 1);
    const dmgScale = (game.level.dmgMult || 1) * (1 + (game.wave - 1) * 0.025);
    const spdScale = game.level.spdMult || 1;
    const lab = getLabBonuses();
    const bountyMult = 1 + lab.killCoinsPct / 100;

    const maxHp = Math.round(def.hp * wScale);
    const maxShield = def.shieldRatio ? Math.round(maxHp * def.shieldRatio) : 0;
    const sx = customPos ? customPos.x : Math.cos(angle) * dist;
    const sy = customPos ? customPos.y : Math.sin(angle) * dist;

    if (def.boss) {
        spawnShockwave(sx, sy, def.color, 74, 0.55);
        triggerScreenShake(7, 0.3);
        playSfx('boom');
    }

    game.enemies.push({
        type,
        def,
        isBoss: Boolean(def.boss),
        isMiniBoss: Boolean(isObj && entry.mini),
        x: sx, y: sy,
        hp: maxHp, maxHp,
        shield: maxShield, maxShield,
        speed: def.spd * spdScale,
        armor: def.armor,
        baseDmg: Math.round(def.dmg * dmgScale * (isObj && entry.mini ? 0.7 : 1)),
        reward: Math.round(def.reward * bountyMult * (isObj && entry.mini ? 0.7 : 1)),
        radius: isObj && entry.mini ? Math.round(def.r * 0.85) : def.r,
        color: def.color,
        slowTimer: 0, slowFactor: 1,
        stunTimer: 0,
        brittleBonus: 0, brittleTimer: 0,
        burnTimer: 0, burnDps: 0, burnAcc: 0, burnSource: null, burnExplode: false, burnShred: 0,
        acidTimer: 0, acidDps: 0, acidShred: 0, acidAcc: 0, acidSource: null,
        healCd: 1.8,
        dashTimer: Math.random() * 2.5,
        blockedBy: null,
        atkCd: 0
    });
}

function handleEnemyDeath(enemy, source = null) {
    if (enemy.isBoss) triggerScreenShake(8, 0.32);
    game.coins += enemy.reward;
    game.kills++;
    if (source) source.kills = (source.kills || 0) + 1;

    // Modulo Fuoco Pirolisi: esplosione termica ad area alla morte se incendiato
    if (enemy.burnTimer > 0 && enemy.burnExplode) {
        const blastDmg = Math.max(18, Math.round(enemy.burnDps * 2.2));
        spawnShockwave(enemy.x, enemy.y, '#f97316', 64, 0.3);
        spawnParticles(enemy.x, enemy.y, '#fb923c', 10);
        for (const other of game.enemies) {
            if (other !== enemy && other.hp > 0 && Math.hypot(other.x - enemy.x, other.y - enemy.y) <= 64) {
                applyDamage(other, blastDmg, 'magic', 0.25, 0, 1, enemy.burnSource || source);
            }
        }
    }

    // Esplosione alla morte di nemici kamikaze (Piromante / Ipernova) sui soldati vicini
    if (enemy.def.explodeOnDeath) {
        spawnShockwave(enemy.x, enemy.y, '#fb923c', 46, 0.3);
        for (const pad of game.pads) {
            if (pad.tower?.soldiers) {
                for (const s of pad.tower.soldiers) {
                    if (s.hp > 0 && Math.hypot(s.x - enemy.x, s.y - enemy.y) <= 46) {
                        s.hp = Math.max(0, s.hp - enemy.def.explodeOnDeath);
                        if (s.hp <= 0) {
                            if (s.target && s.target.blockedBy === s) s.target.blockedBy = null;
                            s.target = null;
                            s.respawn = 5.5;
                        }
                    }
                }
            }
        }
    }

    // Scissione in mini-nemici (Nido Sabbia / Divoratore / Nucleo Corona)
    if (enemy.def.splitInto) {
        const cnt = enemy.def.splitCount || 2;
        for (let k = 0; k < cnt; k++) {
            const offA = (Math.PI * 2 * k) / cnt + Math.random() * 0.5;
            spawnEnemy(enemy.def.splitInto, { x: enemy.x + Math.cos(offA) * 14, y: enemy.y + Math.sin(offA) * 14 });
        }
    }

    if (enemy.blockedBy) {
        if (enemy.blockedBy.target === enemy) enemy.blockedBy.target = null;
        enemy.blockedBy = null;
    }
    spawnParticles(enemy.x, enemy.y, enemy.color, enemy.isBoss ? 26 : 9);
    if (enemy.isBoss) {
        spawnShockwave(enemy.x, enemy.y, enemy.color, 95, 0.5);
        playSfx('boom');
    }
    updateGameHud();
}

function applyDamage(enemy, rawDmg, dmgType, armorPen, critChance, critMult, source = null, shieldMult = 1, isSecondary = false) {
    if (!enemy || enemy.hp <= 0) return false;
    const lab = getLabBonuses();
    enemy.hitFlash = 0.06;
    let dmg = rawDmg;

    // Bonus Artiglieria: Boss, Elite/Tank, Corto/Lungo Raggio, Vulnerabilità su Rallentati
    if (enemy.isBoss && lab.bossDmgPct > 0) dmg *= (1 + lab.bossDmgPct / 100);
    if (!enemy.isBoss && (enemy.armor >= 0.25 || enemy.isMiniBoss) && lab.eliteDmgPct > 0) dmg *= (1 + lab.eliteDmgPct / 100);
    const distFromBase = Math.hypot(enemy.x, enemy.y);
    if (distFromBase <= 210 && lab.closeDmgPct > 0) dmg *= (1 + lab.closeDmgPct / 100);
    else if (distFromBase > 210 && lab.farDmgPct > 0) dmg *= (1 + lab.farDmgPct / 100);
    if (enemy.slowTimer > 0 && lab.slowVulnPct > 0) dmg *= (1 + lab.slowVulnPct / 100);

    let isCrit = false;
    let isSuperCrit = false;
    if (critChance >= 1.0) {
        dmg *= critMult;
        isCrit = true;
        const superChance = critChance - 1.0;
        if (superChance > 0 && Math.random() < superChance) {
            dmg *= (1.45 + lab.superCrit / 100);
            isSuperCrit = true;
        }
    } else if (Math.random() < critChance) {
        dmg *= critMult;
        isCrit = true;
    }
    if (enemy.brittleTimer > 0 && enemy.brittleBonus > 0) {
        dmg *= (1 + enemy.brittleBonus);
    }

    const totalShred = Math.max(enemy.acidShred || 0, enemy.burnShred || 0);
    const effectiveArmor = Math.max(0, enemy.armor - totalShred);
    if (dmgType === 'physical') {
        const effA = Math.max(0, effectiveArmor * (1 - armorPen));
        dmg *= (1 - effA);
    } else if (dmgType === 'magic') {
        const mRes = enemy.def.magicResist || 0;
        dmg *= (1 - effectiveArmor * 0.35) * (1 - mRes);
    }
    dmg = Math.max(1, Math.round(dmg));

    let remaining = dmg;
    if (enemy.shield > 0) {
        const shieldHit = Math.round(remaining * shieldMult);
        const absorbed = Math.min(enemy.shield, shieldHit);
        enemy.shield -= absorbed;
        remaining = Math.max(0, remaining - Math.round(absorbed / Math.max(1, shieldMult)));
    }
    const dealt = Math.min(enemy.hp, remaining);
    enemy.hp -= remaining;
    if (source) source.totalDmg = (source.totalDmg || 0) + (dmg - remaining) + dealt;

    // Keystone Ghigliottina: esecuzione istantanea sotto soglia HP (non-Boss) o danno extra su Boss feriti
    if (lab.execThreshold > 0 && enemy.hp > 0) {
        const hpRatio = enemy.hp / enemy.maxHp;
        if (!enemy.isBoss && hpRatio <= Math.min(0.32, lab.execThreshold / 100)) {
            enemy.hp = 0;
            if (profile.settings.floatingText) {
                game.floatTexts.push({ x: enemy.x, y: enemy.y - enemy.radius - 14, text: '☠️ EXEC', color: '#ef4444', life: 0.7 });
            }
        }
    }

    // Effetti Critici del Settore Precisione: Sanguinamento & Esplosione Critica AoE
    if (isCrit && !isSecondary) {
        if (lab.critBleedPct > 0 && enemy.hp > 0) {
            const bleedDps = Math.max(4, Math.round(dmg * (lab.critBleedPct / 100) * 0.45));
            enemy.burnDps = Math.max(enemy.burnDps || 0, bleedDps);
            enemy.burnTimer = Math.max(enemy.burnTimer || 0, 2.4);
            enemy.burnSource = source || enemy.burnSource;
        }
        if (lab.critBlastPct > 0) {
            const blastDmg = Math.max(5, Math.round(dmg * (lab.critBlastPct / 100)));
            const blastR = Math.round(52 * (1 + lab.aoePct / 100));
            spawnShockwave(enemy.x, enemy.y, '#fb923c', blastR, 0.24);
            for (const other of game.enemies) {
                if (other !== enemy && other.hp > 0 && Math.hypot(other.x - enemy.x, other.y - enemy.y) <= blastR) {
                    applyDamage(other, blastDmg, 'physical', armorPen, 0, 1, source, shieldMult, true);
                }
            }
        }
    }

    if (profile.settings.floatingText) {
        game.floatTexts.push({
            x: enemy.x + (Math.random() - 0.5) * 14,
            y: enemy.y - enemy.radius - 4,
            text: isSuperCrit ? `⚡${dmg}!` : (isCrit ? `💥${dmg}` : `${dmg}`),
            color: isSuperCrit ? '#f43f5e' : (isCrit ? '#fbbf24' : (dmgType === 'pure' ? '#e879f9' : (remaining < dmg ? '#67e8f9' : '#f8fafc'))),
            life: isSuperCrit ? 0.85 : 0.65
        });
    }

    // Abilità attiva Boss fase 2 (<50% HP)
    if (enemy.isBoss && !enemy.isMiniBoss && !enemy.phase2Triggered && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.5) {
        enemy.phase2Triggered = true;
        spawnShockwave(enemy.x, enemy.y, enemy.color, 95, 0.55);
        playSfx('boom');
        if (enemy.type === 'boss_frost' || enemy.type === 'boss_magma') {
            const towers = game.pads.filter(p => p.tower).sort((a, b) => Math.hypot(a.x - enemy.x, a.y - enemy.y) - Math.hypot(b.x - enemy.x, b.y - enemy.y));
            towers.slice(0, 2).forEach(p => {
                p.tower.freezeTimer = enemy.type === 'boss_frost' ? 3.0 : 2.5;
                spawnParticles(p.x, p.y, enemy.color, 8);
            });
            showWaveBanner(`⚠️ ${enemy.def.name.toUpperCase()}: FASE 2 — TORRI BLOCCATE!`, 'boss');
        } else if (enemy.type === 'boss_arcane' || enemy.type === 'boss_cyber') {
            const regen = Math.round((enemy.maxShield || enemy.maxHp * 0.35) * 0.6);
            enemy.maxShield = Math.max(enemy.maxShield || 0, regen);
            enemy.shield = Math.min(enemy.maxShield, (enemy.shield || 0) + regen);
            showWaveBanner(`⚠️ ${enemy.def.name.toUpperCase()}: FASE 2 — SCUDO RIGENERATO!`, 'boss');
        } else {
            const minionType = game.level.enemies.fast || game.level.enemies.basic;
            for (let k = 0; k < 4; k++) {
                const a = (k * Math.PI) / 2;
                spawnEnemy(minionType, { x: enemy.x + Math.cos(a) * 28, y: enemy.y + Math.sin(a) * 28 });
            }
            showWaveBanner(`⚠️ ${enemy.def.name.toUpperCase()}: FASE 2 — RINFORZI!`, 'boss');
        }
    }
    if (enemy.hp <= 0) {
        handleEnemyDeath(enemy, source);
        return true;
    }
    return false;
}

function applyStatusEffects(enemy, opts, source) {
    if (!enemy || enemy.hp <= 0) return;
    if (opts.slow > 0) {
        const resist = enemy.def.slowResist || 0;
        const effSlow = opts.slow * (1 - resist);
        enemy.slowFactor = Math.min(enemy.slowFactor, 1 - effSlow);
        enemy.slowTimer = Math.max(enemy.slowTimer, opts.slowDur || 2.2);
    }
    if (opts.brittleBonus > 0) {
        enemy.brittleBonus = Math.max(enemy.brittleBonus || 0, opts.brittleBonus);
        enemy.brittleTimer = Math.max(enemy.brittleTimer || 0, opts.slowDur || 2.6);
    }
    if (opts.stunDur > 0 && !enemy.isBoss) {
        enemy.stunTimer = Math.max(enemy.stunTimer || 0, opts.stunDur);
    } else if (opts.stunDur > 0 && enemy.isBoss) {
        enemy.stunTimer = Math.max(enemy.stunTimer || 0, opts.stunDur * 0.35);
    }
    if (opts.burnDps > 0 && !enemy.def.burnImmune) {
        enemy.burnDps = Math.max(enemy.burnDps, opts.burnDps);
        enemy.burnTimer = Math.max(enemy.burnTimer, opts.burnDur || 3.0);
        enemy.burnSource = source;
        if (opts.burnExplode) enemy.burnExplode = true;
        if (opts.burnShred > 0) enemy.burnShred = Math.max(enemy.burnShred || 0, opts.burnShred);
    }
    if (opts.acidDps > 0) {
        enemy.acidDps = Math.max(enemy.acidDps, opts.acidDps);
        enemy.acidTimer = Math.max(enemy.acidTimer, opts.acidDur || 3.8);
        enemy.acidShred = Math.max(enemy.acidShred, opts.armorShred || 0.35);
        enemy.acidSource = source;
    }
}

function pickTowerTarget(pad, range, mode = 'closest', exclude = null) {
    let best = null;
    let bestScore = (mode === 'closest' || mode === 'weak') ? Infinity : -Infinity;
    for (const e of game.enemies) {
        if (e.hp <= 0 || e === exclude) continue;
        if (Math.hypot(e.x - pad.x, e.y - pad.y) > range) continue;
        let score;
        if (mode === 'strong') score = e.hp + e.shield;
        else if (mode === 'weak') score = e.hp + e.shield;
        else if (mode === 'fast') score = e.speed * e.slowFactor;
        else score = Math.hypot(e.x, e.y);

        const isBetter = (mode === 'closest' || mode === 'weak') ? score < bestScore : score > bestScore;
        if (isBetter) { bestScore = score; best = e; }
    }
    return best;
}

function stepSimulation(simDt) {
    const lab = getLabBonuses();
    // 0. Rigenerazione passiva Base (Nanobot), Scudo/s, Monete/s + Onda Aegis EMP
    const inCombat = game.enemies.length > 0 || game.spawnQueue.length > 0;
    if (inCombat) {
        if (lab.baseRegen > 0 && game.base.hp > 0 && game.base.hp < game.base.maxHp) {
            game.base.hp = Math.min(game.base.maxHp, game.base.hp + lab.baseRegen * simDt);
        }
        if (lab.shieldRegen > 0 && game.base.maxShield > 0 && game.base.shield < game.base.maxShield) {
            game.base.shield = Math.min(game.base.maxShield, game.base.shield + lab.shieldRegen * simDt);
        }
        if (lab.coinsPerSec > 0) {
            game.passiveCoinAcc = (game.passiveCoinAcc || 0) + lab.coinsPerSec * simDt;
            if (game.passiveCoinAcc >= 1) {
                const add = Math.floor(game.passiveCoinAcc);
                game.passiveCoinAcc -= add;
                game.coins += add;
            }
        }
    }

    const aegisLv = lab.aegisPulseLv || 0;
    if (aegisLv > 0 && game.enemies.length > 0) {
        game.base.aegisCd -= simDt;
        if (game.base.aegisCd <= 0) {
            const pulseR = 165 + aegisLv * 15;
            const pulseDmg = aegisLv * 28;
            let hitAny = false;
            for (const e of game.enemies) {
                if (e.hp > 0 && Math.hypot(e.x, e.y) <= pulseR) {
                    hitAny = true;
                    const resist = e.def.slowResist || 0;
                    e.slowFactor = Math.min(e.slowFactor, 1 - 0.32 * (1 - resist));
                    e.slowTimer = Math.max(e.slowTimer, 2.2);
                    applyDamage(e, pulseDmg, 'magic', 0.35, 0, 1, game.base, 1.5);
                }
            }
            if (hitAny) {
                game.base.aegisCd = 12;
                spawnShockwave(0, 0, '#38bdf8', pulseR, 0.48);
                playSfx('frost');
            } else {
                game.base.aegisCd = 1.2;
            }
        }
    }

    // 1. Wave Spawner temporizzato (20 Round) & contatore centrale sotto la ribbon
    if (game.spawnQueue.length > 0) {
        game.spawnCd -= simDt;
        if (game.spawnCd <= 0) {
            spawnEnemy(game.spawnQueue.shift());
            game.spawnCd = Math.max(0.28, 1.06 - game.wave * 0.036);
        }
        const rem = game.spawnQueue.length + game.enemies.length;
        setWaveTimerUI(`${uiIcon('skull')} ${rem} rimasti`);
    } else if (game.enemies.length === 0) {
        if (!game.inInterWave) {
            recordRoundCompletion(game.wave);
            if (game.wave >= game.level.waves) {
                finishGame(true);
                return;
            }
            game.inInterWave = true;
            game.spawnCorridors = computeWaveCorridors(game.level.id, game.wave + 1);
            game.corridorHintTimer = 4.0;
            document.getElementById('btn-next-wave').style.display = 'inline-flex';
        }
        game.waveTimer -= simDt;
        const earlyBonus = Math.max(6, Math.round(Math.max(0, game.waveTimer) * 4));
        setNextWaveButtonContent(earlyBonus);
        setWaveTimerUI(`${uiIcon('clock')} Prossima: ${Math.max(0, game.waveTimer).toFixed(1)}s`);
        if (game.waveTimer <= 0) {
            game.wave++;
            game.waveTimer = 4.0;
            buildWaveQueue(game.wave);
            updateGameHud();
        }
    } else {
        setWaveTimerUI(`${uiIcon('skull')} ${game.enemies.length} rimasti`);
    }

    // 2. Base Centrale auto-targeting
    const bSt = getBaseStats();
    game.base.cd -= simDt;
    game.base.recoil = Math.max(0, game.base.recoil - simDt * 6);
    if (game.base.cd <= 0) {
        let best = null, bestD = bSt.range;
        for (const e of game.enemies) {
            if (e.hp <= 0) continue;
            const d = Math.hypot(e.x, e.y);
            if (d <= bestD) { bestD = d; best = e; }
        }
        if (best) {
            game.base.angle = Math.atan2(best.y, best.x);
            game.base.cd = 1 / bSt.rate;
            game.base.recoil = 1;
            game.base.shotCount = (game.base.shotCount || 0) + 1;
            const isApexCrit = getSkill('apexCore') > 0 && (game.base.shotCount % 6 === 0);
            game.projectiles.push({
                x: Math.cos(game.base.angle) * 24, y: Math.sin(game.base.angle) * 24,
                target: best, tx: best.x, ty: best.y,
                speed: 460, dmg: bSt.dmg, dmgType: isApexCrit ? 'pure' : 'physical',
                armorPen: isApexCrit ? 1.0 : bSt.armorPen,
                crit: isApexCrit ? 1.0 : bSt.crit,
                critMult: bSt.critMult,
                shieldMult: 1,
                color: isApexCrit ? '#e879f9' : '#38bdf8',
                radius: isApexCrit ? 5.5 : 4,
                source: game.base
            });
            playSfx(isApexCrit ? 'laser' : 'shoot');
        }
    }

    // 3. Torri sulle piazzole (18 torri + moduli specifici per arma)
    if (game.corridorHintTimer > 0) game.corridorHintTimer = Math.max(0, game.corridorHintTimer - simDt);
    if (game.shakeTime > 0) game.shakeTime = Math.max(0, game.shakeTime - simDt);
    if (game.baseHurtFlash > 0) game.baseHurtFlash = Math.max(0, game.baseHurtFlash - simDt);
    for (const pad of game.pads) {
        const t = pad.tower;
        if (!t) continue;
        if (t.buildAnim > 0) t.buildAnim = Math.max(0, t.buildAnim - simDt);
        if (t.freezeTimer > 0) { t.freezeTimer = Math.max(0, t.freezeTimer - simDt); continue; }
        const def = TOWER_DEFS[t.id];
        const st = getTowerStats(t, pad);
        t.recoil = Math.max(0, t.recoil - simDt * 6);
        t.spin = (t.spin || 0) + simDt * 2.4;

        if (t.id === 'beacon') continue;

        // Generatore economico
        if (t.id === 'generator') {
            t.cycleDur = 1 / st.rate;
            if (game.enemies.length > 0 || game.spawnQueue.length > 0) {
                t.cd -= simDt;
                if (t.cd <= 0) {
                    t.cd = t.cycleDur;
                    game.coins += st.income;
                    t.totalDmg = (t.totalDmg || 0) + st.income;
                    playSfx('coin');
                    if (profile.settings.floatingText) {
                        game.floatTexts.push({ x: pad.x, y: pad.y - 20, text: `+${st.income}🪙`, color: '#34d399', life: 0.9 });
                    }
                    updateGameHud();
                }
            }
            continue;
        }

        // Caserma (2 o 3 soldati con modulo bar_squad)
        if (t.id === 'barracks') {
            const maxSolHp = st.soldierHp;
            const desiredCount = st.soldierCount || 2;
            if (!t.soldiers) t.soldiers = [];
            while (t.soldiers.length < desiredCount) {
                const idx = t.soldiers.length;
                const baseAngle = Math.atan2(pad.y, pad.x);
                const off = idx === 0 ? -0.55 : (idx === 1 ? 0.55 : 0);
                const a = baseAngle + off;
                t.soldiers.push({
                    homeX: pad.x + Math.cos(a) * 32,
                    homeY: pad.y + Math.sin(a) * 32,
                    x: pad.x, y: pad.y, hp: maxSolHp, maxHp: maxSolHp,
                    respawn: 0, atkCd: 0, target: null
                });
            }
            for (const s of t.soldiers) {
                if (maxSolHp > s.maxHp) {
                    const hpGain = maxSolHp - s.maxHp;
                    s.maxHp = maxSolHp;
                    if (s.hp > 0) s.hp = Math.min(s.maxHp, s.hp + hpGain);
                } else {
                    s.maxHp = maxSolHp;
                }

                if (s.hp <= 0) {
                    if (s.target) {
                        if (s.target.blockedBy === s) s.target.blockedBy = null;
                        s.target = null;
                    }
                    s.respawn -= simDt;
                    if (s.respawn <= 0) {
                        s.hp = s.maxHp;
                        s.x = pad.x; s.y = pad.y;
                        spawnParticles(pad.x, pad.y, '#a78bfa', 5);
                    }
                    continue;
                }

                if (s.target && (s.target.hp <= 0 || Math.hypot(s.target.x - pad.x, s.target.y - pad.y) > st.range + 35)) {
                    if (s.target.blockedBy === s) s.target.blockedBy = null;
                    s.target = null;
                }

                if (!s.target) {
                    let chosen = null, bestDist = Infinity;
                    for (const e of game.enemies) {
                        if (e.hp > 0 && !e.blockedBy) {
                            const dp = Math.hypot(e.x - pad.x, e.y - pad.y);
                            if (dp <= st.range && dp < bestDist) { bestDist = dp; chosen = e; }
                        }
                    }
                    if (chosen) { s.target = chosen; chosen.blockedBy = s; }
                }

                const tgt = s.target;
                if (tgt && tgt.hp > 0) {
                    const dist = Math.hypot(tgt.x - s.x, tgt.y - s.y);
                    if (dist > tgt.radius + 11) {
                        s.x += ((tgt.x - s.x) / dist) * 98 * simDt;
                        s.y += ((tgt.y - s.y) / dist) * 98 * simDt;
                    } else {
                        s.atkCd -= simDt;
                        if (s.atkCd <= 0) {
                            s.atkCd = 1 / st.rate;
                            const ex = tgt.x, ey = tgt.y;
                            applyDamage(tgt, st.dmg, 'physical', st.armorPen, st.crit, st.critMult, t);
                            spawnParticles(ex, ey, '#a78bfa', 4);
                        }
                        if (tgt.hp > 0 && s.target === tgt) {
                            tgt.atkCd -= simDt;
                            if (tgt.atkCd <= 0) {
                                tgt.atkCd = tgt.type === 'scorpion' ? 0.72 : 1.05;
                                s.hp -= Math.max(4, Math.round(tgt.baseDmg * 0.55));
                                if (s.hp <= 0) {
                                    s.hp = 0;
                                    if (tgt.blockedBy === s) tgt.blockedBy = null;
                                    s.target = null;
                                    s.respawn = 5.5 * (st.soldierRespawnMult || 1);
                                    spawnParticles(s.x, s.y, '#c4b5fd', 7);
                                }
                            }
                        }
                    }
                } else {
                    if (s.target) {
                        if (s.target.blockedBy === s) s.target.blockedBy = null;
                        s.target = null;
                    }
                    const dh = Math.hypot(s.homeX - s.x, s.homeY - s.y);
                    if (dh > 2) {
                        s.x += ((s.homeX - s.x) / dh) * 78 * simDt;
                        s.y += ((s.homeY - s.y) / dh) * 78 * simDt;
                    }
                    s.hp = Math.min(s.maxHp, s.hp + 10 * (st.soldierRegenMult || 1) * simDt);
                }
            }
            continue;
        }

        // Hangar Droni (Evocatore: droni autonomi pattugliatori)
        if (t.id === 'drone_bay') {
            const desiredDrones = Math.max(2, st.droneCount || 2);
            if (!t.drones) t.drones = [];
            while (t.drones.length < desiredDrones) {
                const idx = t.drones.length;
                const a = (idx * Math.PI * 2) / desiredDrones;
                t.drones.push({
                    x: pad.x + Math.cos(a) * 28,
                    y: pad.y + Math.sin(a) * 28,
                    angle: a,
                    orbitA: a,
                    atkCd: 0.15 * idx,
                    target: null
                });
            }
            const dSpeed = 165 * (st.droneSpeedMult || 1);
            for (const d of t.drones) {
                d.orbitA += simDt * 1.9;
                if (d.target && (d.target.hp <= 0 || Math.hypot(d.target.x - pad.x, d.target.y - pad.y) > st.range + 55)) {
                    d.target = null;
                }
                if (!d.target) {
                    d.target = pickTowerTarget(pad, st.range + 30, t.targetMode || 'closest');
                }
                if (d.target && d.target.hp > 0) {
                    const dx = d.target.x - d.x;
                    const dy = d.target.y - d.y;
                    const dist = Math.hypot(dx, dy);
                    d.angle = Math.atan2(dy, dx);
                    if (dist > 44) {
                        d.x += (dx / dist) * dSpeed * simDt;
                        d.y += (dy / dist) * dSpeed * simDt;
                    } else {
                        d.x += Math.cos(d.orbitA) * 32 * simDt;
                        d.y += Math.sin(d.orbitA) * 32 * simDt;
                    }
                    d.atkCd -= simDt;
                    if (d.atkCd <= 0 && dist <= 95) {
                        d.atkCd = 1 / st.rate;
                        game.lightningArcs.push({ x1: d.x, y1: d.y, x2: d.target.x, y2: d.target.y, color: '#fb7185', life: 0.13, straight: true });
                        applyDamage(d.target, st.dmg, 'physical', st.armorPen, st.crit, st.critMult, t, st.shieldMult);
                        spawnParticles(d.target.x, d.target.y, '#fda4af', 3);
                        playSfx('shoot');
                    }
                } else {
                    const hx = pad.x + Math.cos(d.orbitA) * 34;
                    const hy = pad.y + Math.sin(d.orbitA) * 34;
                    const dx = hx - d.x, dy = hy - d.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist > 2) {
                        d.angle = Math.atan2(dy, dx);
                        d.x += (dx / dist) * Math.min(dist, dSpeed * 0.75 * simDt);
                        d.y += (dy / dist) * Math.min(dist, dSpeed * 0.75 * simDt);
                    }
                }
            }
            continue;
        }

        // Torri d'attacco
        t.cd -= simDt;
        if (t.cd <= 0) {
            const defaultMode = (t.id === 'orbital' || t.id === 'sniper' || t.id === 'railgun' || t.id === 'celestial_spire') ? 'strong' : 'closest';
            const target = pickTowerTarget(pad, st.range, t.targetMode || defaultMode);
            if (!target && t.id === 'celestial_spire') {
                t.lockTarget = null;
                t.lockStacks = 0;
            }
            if (target) {
                t.angle = Math.atan2(target.y - pad.y, target.x - pad.x);
                t.cd = 1 / st.rate;
                t.recoil = 1;

                if (t.id === 'tesla' || t.id === 'emp') {
                    let curr = target;
                    let prevX = pad.x, prevY = pad.y;
                    const hitSet = new Set();
                    const chains = Math.max(1, st.chain || 3);
                    if (t.id === 'emp') {
                        spawnShockwave(target.x, target.y, '#38bdf8', st.splash || 74, 0.34);
                        for (const e of game.enemies) {
                            if (e.hp > 0 && Math.hypot(e.x - target.x, e.y - target.y) <= (st.splash || 74)) {
                                hitSet.add(e);
                                applyStatusEffects(e, st, t);
                                applyDamage(e, st.dmg, 'magic', st.armorPen, st.crit, st.critMult, t, st.shieldMult);
                            }
                        }
                        game.lightningArcs.push({ x1: pad.x, y1: pad.y, x2: target.x, y2: target.y, color: '#38bdf8', life: 0.18, thick: true });
                        prevX = target.x; prevY = target.y;
                        // Catena EMP secondaria su bersagli fuori dallo splash
                        for (let c = 0; c < chains; c++) {
                            let next = null, nd = st.chainRange || 140;
                            for (const e of game.enemies) {
                                if (e.hp > 0 && !hitSet.has(e)) {
                                    const d = Math.hypot(e.x - prevX, e.y - prevY);
                                    if (d < nd) { nd = d; next = e; }
                                }
                            }
                            if (!next) break;
                            hitSet.add(next);
                            game.lightningArcs.push({ x1: prevX, y1: prevY, x2: next.x, y2: next.y, color: '#38bdf8', life: 0.16 });
                            applyStatusEffects(next, st, t);
                            applyDamage(next, st.dmg * 0.8, 'magic', st.armorPen, st.crit, st.critMult, t, st.shieldMult);
                            prevX = next.x; prevY = next.y;
                        }
                    } else {
                        for (let c = 0; c < chains && curr; c++) {
                            hitSet.add(curr);
                            game.lightningArcs.push({ x1: prevX, y1: prevY, x2: curr.x, y2: curr.y, color: '#22d3ee', life: 0.16 });
                            applyStatusEffects(curr, st, t);
                            applyDamage(curr, st.dmg * Math.pow(0.84, c), 'magic', st.armorPen, st.crit, st.critMult, t, st.shieldMult);
                            prevX = curr.x; prevY = curr.y;
                            let next = null, nd = st.chainRange || 135;
                            for (const e of game.enemies) {
                                if (e.hp > 0 && !hitSet.has(e)) {
                                    const d = Math.hypot(e.x - prevX, e.y - prevY);
                                    if (d < nd) { nd = d; next = e; }
                                }
                            }
                            curr = next;
                        }
                    }
                    playSfx('tesla');
                } else if (t.id === 'flamethrower') {
                    // Cono di fiamme ad area frontale
                    const coneAngle = 0.62; // ~35 deg per lato
                    const fx = pad.x + Math.cos(t.angle) * (st.range * 0.55);
                    const fy = pad.y + Math.sin(t.angle) * (st.range * 0.55);
                    spawnParticles(fx, fy, '#fb923c', 7);
                    spawnParticles(fx, fy, '#fef08a', 4);
                    for (const e of game.enemies) {
                        if (e.hp <= 0) continue;
                        const dx = e.x - pad.x, dy = e.y - pad.y;
                        const dist = Math.hypot(dx, dy);
                        if (dist > st.range + 12) continue;
                        let da = Math.atan2(dy, dx) - t.angle;
                        while (da > Math.PI) da -= Math.PI * 2;
                        while (da < -Math.PI) da += Math.PI * 2;
                        if (Math.abs(da) <= coneAngle) {
                            applyStatusEffects(e, st, t);
                            applyDamage(e, st.dmg, 'magic', st.armorPen, st.crit, st.critMult, t, st.shieldMult);
                        }
                    }
                    playSfx('shoot');
                } else if (t.id === 'cryobeam') {
                    game.lightningArcs.push({ x1: pad.x, y1: pad.y, x2: target.x, y2: target.y, color: '#67e8f9', life: 0.22, thick: true, straight: true });
                    if (st.splash > 0) {
                        spawnShockwave(target.x, target.y, '#67e8f9', st.splash, 0.28);
                        for (const e of game.enemies) {
                            if (e.hp > 0 && Math.hypot(e.x - target.x, e.y - target.y) <= st.splash) {
                                applyStatusEffects(e, st, t);
                                applyDamage(e, st.dmg * (e === target ? 1 : 0.72), 'magic', st.armorPen, st.crit, st.critMult, t, st.shieldMult);
                            }
                        }
                    } else {
                        applyStatusEffects(target, st, t);
                        applyDamage(target, st.dmg, 'magic', st.armorPen, st.crit, st.critMult, t, st.shieldMult);
                    }
                    spawnParticles(target.x, target.y, '#bae6fd', 5);
                    playSfx('frost');
                } else if (t.id === 'railgun') {
                    // Raggio elettromagnetico perforante su TUTTI i nemici lungo la linea
                    const ex = pad.x + Math.cos(t.angle) * st.range;
                    const ey = pad.y + Math.sin(t.angle) * st.range;
                    game.lightningArcs.push({ x1: pad.x, y1: pad.y, x2: ex, y2: ey, color: '#38bdf8', life: 0.26, thick: true, straight: true });
                    game.lightningArcs.push({ x1: pad.x, y1: pad.y, x2: ex, y2: ey, color: '#e0f2fe', life: 0.16, straight: true });
                    const ux = Math.cos(t.angle), uy = Math.sin(t.angle);
                    for (const e of game.enemies) {
                        if (e.hp <= 0) continue;
                        const vx = e.x - pad.x, vy = e.y - pad.y;
                        const proj = vx * ux + vy * uy;
                        if (proj < 0 || proj > st.range + e.radius) continue;
                        const perp = Math.abs(vx * uy - vy * ux);
                        if (perp <= e.radius + 14) {
                            applyDamage(e, st.dmg, 'pure', 1.0, st.crit, st.critMult, t, st.shieldMult);
                            spawnParticles(e.x, e.y, '#7dd3fc', 5);
                        }
                    }
                    playSfx('laser');
                } else if (t.id === 'prism') {
                    game.lightningArcs.push({ x1: pad.x, y1: pad.y, x2: target.x, y2: target.y, color: '#e879f9', life: 0.22, thick: true, straight: true });
                    applyDamage(target, st.dmg, 'pure', 1.0, st.crit, st.critMult, t, st.shieldMult);
                    spawnParticles(target.x, target.y, '#e879f9', 6);
                    if (st.splitBeam) {
                        const second = pickTowerTarget(pad, st.range, t.targetMode || 'closest', target);
                        if (second) {
                            game.lightningArcs.push({ x1: pad.x, y1: pad.y, x2: second.x, y2: second.y, color: '#c084fc', life: 0.20, straight: true });
                            applyDamage(second, st.dmg * 0.55, 'pure', 1.0, st.crit, st.critMult, t, st.shieldMult);
                        }
                    }
                    playSfx('laser');
                } else if (t.id === 'pulse') {
                    // Onda d'urto sonica a 360°
                    spawnShockwave(pad.x, pad.y, '#10b981', st.range, 0.34);
                    spawnParticles(pad.x, pad.y, '#34d399', 8);
                    for (const e of game.enemies) {
                        if (e.hp > 0 && Math.hypot(e.x - pad.x, e.y - pad.y) <= st.range) {
                            applyStatusEffects(e, st, t);
                            applyDamage(e, st.dmg, 'magic', st.armorPen, st.crit, st.critMult, t, st.shieldMult);
                        }
                    }
                    playSfx('frost');
                } else if (t.id === 'ballista') {
                    // Dardo perforante che attraversa fino a 2 nemici in linea
                    const ex = pad.x + Math.cos(t.angle) * st.range;
                    const ey = pad.y + Math.sin(t.angle) * st.range;
                    const ux = Math.cos(t.angle), uy = Math.sin(t.angle);
                    const hits = [];
                    for (const e of game.enemies) {
                        if (e.hp <= 0) continue;
                        const vx = e.x - pad.x, vy = e.y - pad.y;
                        const proj = vx * ux + vy * uy;
                        if (proj < 0 || proj > st.range + e.radius) continue;
                        const perp = Math.abs(vx * uy - vy * ux);
                        if (perp <= e.radius + 12) hits.push({ e, proj });
                    }
                    hits.sort((a, b) => a.proj - b.proj);
                    const maxP = Math.max(2, st.pierceCount || 2);
                    const pierced = hits.slice(0, maxP);
                    const last = pierced[pierced.length - 1]?.e || target;
                    game.lightningArcs.push({ x1: pad.x, y1: pad.y, x2: last ? last.x : ex, y2: last ? last.y : ey, color: '#34d399', life: 0.16, thick: true, straight: true });
                    pierced.forEach((h, idx) => {
                        applyDamage(h.e, st.dmg * (idx === 0 ? 1 : 0.78), 'physical', st.armorPen, st.crit, st.critMult, t, st.shieldMult);
                        spawnParticles(h.e.x, h.e.y, '#6ee7b7', 4);
                    });
                    playSfx('shoot');
                } else if (t.id === 'nova_core') {
                    // Esplosione termonucleare a 360° con armor shred
                    spawnShockwave(pad.x, pad.y, '#f43f5e', st.range, 0.40);
                    spawnShockwave(pad.x, pad.y, '#fbbf24', st.range * 0.65, 0.28);
                    spawnParticles(pad.x, pad.y, '#fb7185', 14);
                    for (const e of game.enemies) {
                        if (e.hp > 0 && Math.hypot(e.x - pad.x, e.y - pad.y) <= st.range) {
                            applyStatusEffects(e, st, t);
                            applyDamage(e, st.dmg, 'pure', 1.0, st.crit, st.critMult, t, st.shieldMult);
                        }
                    }
                    playSfx('orbital');
                } else if (t.id === 'celestial_spire') {
                    // Laser continuo celeste con ramp-up fino a 3.2x sullo stesso bersaglio
                    if (t.lockTarget === target && target.hp > 0) {
                        t.lockStacks = Math.min(11, (t.lockStacks || 0) + 1);
                    } else {
                        t.lockTarget = target;
                        t.lockStacks = 0;
                    }
                    const rampMult = 1 + (t.lockStacks || 0) * 0.20;
                    const beamCol = rampMult >= 2.2 ? '#fde047' : '#22d3ee';
                    game.lightningArcs.push({ x1: pad.x, y1: pad.y, x2: target.x, y2: target.y, color: beamCol, life: 0.46, thick: true, straight: true });
                    game.lightningArcs.push({ x1: pad.x, y1: pad.y, x2: target.x, y2: target.y, color: '#ffffff', life: 0.22, straight: true });
                    applyDamage(target, st.dmg * rampMult, 'pure', 1.0, st.crit, st.critMult, t, st.shieldMult);
                    spawnParticles(target.x, target.y, beamCol, 5 + Math.floor(t.lockStacks / 3));
                    if (st.splitBeam) {
                        const second = pickTowerTarget(pad, st.range, t.targetMode || 'strong', target);
                        if (second) {
                            game.lightningArcs.push({ x1: pad.x, y1: pad.y, x2: second.x, y2: second.y, color: '#a78bfa', life: 0.30, straight: true });
                            applyDamage(second, st.dmg * rampMult * 0.55, 'pure', 1.0, st.crit, st.critMult, t, st.shieldMult);
                        }
                    }
                    playSfx('laser');
                } else if (t.id === 'chronos') {
                    // Campo temporale celeste a impulsi (danno puro + slow 55% + aura buff torri)
                    spawnShockwave(pad.x, pad.y, '#22d3ee', st.range, 0.44);
                    spawnParticles(pad.x, pad.y, '#a5f3fc', 10);
                    for (const e of game.enemies) {
                        if (e.hp > 0 && Math.hypot(e.x - pad.x, e.y - pad.y) <= st.range) {
                            applyStatusEffects(e, st, t);
                            applyDamage(e, st.dmg, 'pure', 1.0, st.crit, st.critMult, t, st.shieldMult);
                        }
                    }
                    playSfx('frost');
                } else if (t.id === 'orbital') {
                    const strikeAt = (tg, mult = 1) => {
                        const tx = tg.x, ty = tg.y;
                        game.orbitalStrikes.push({ x: tx, y: ty, color: '#f43f5e', life: 0.32, maxLife: 0.32 });
                        spawnShockwave(tx, ty, '#f43f5e', st.splash || 46, 0.35);
                        spawnParticles(tx, ty, '#fb7185', 12);
                        for (const e of game.enemies) {
                            if (e.hp > 0 && Math.hypot(e.x - tx, e.y - ty) <= (st.splash || 46)) {
                                applyDamage(e, st.dmg * mult * (e === tg ? 1.0 : 0.65), 'pure', 1.0, st.crit, st.critMult, t, st.shieldMult);
                            }
                        }
                    };
                    strikeAt(target, 1.0);
                    if (st.splitBeam) {
                        const second = pickTowerTarget(pad, st.range, 'strong', target);
                        if (second) strikeAt(second, 0.55);
                    }
                    playSfx('orbital');
                } else if (t.id === 'missile') {
                    // Salva di 2 micro-missili a ricerca
                    const salvo = def.salvo || 2;
                    for (let m = 0; m < salvo; m++) {
                        const altT = m === 1 ? (pickTowerTarget(pad, st.range, t.targetMode || 'closest', target) || target) : target;
                        const side = (m === 0 ? -1 : 1) * 9;
                        const perpA = t.angle + Math.PI / 2;
                        game.projectiles.push({
                            x: pad.x + Math.cos(t.angle) * 14 + Math.cos(perpA) * side,
                            y: pad.y + Math.sin(t.angle) * 14 + Math.sin(perpA) * side,
                            target: altT, tx: altT.x, ty: altT.y,
                            speed: 350, dmg: st.dmg, dmgType: def.dmgType,
                            armorPen: st.armorPen, crit: st.crit, critMult: st.critMult,
                            shieldMult: st.shieldMult,
                            splash: st.splash, clusterBombs: st.clusterBombs,
                            color: '#fb7185', radius: 5, source: t
                        });
                    }
                    playSfx('shoot');
                } else {
                    const projSpdMult = 1 + lab.projSpeedPct / 100;
                    const shotCount = (lab.multishotChance > 0 && Math.random() * 100 < lab.multishotChance) ? 2 : 1;
                    for (let ms = 0; ms < shotCount; ms++) {
                        const offAngle = shotCount === 2 ? (ms === 0 ? -0.10 : 0.10) : 0;
                        const ang = t.angle + offAngle;
                        game.projectiles.push({
                            x: pad.x + Math.cos(ang) * 16,
                            y: pad.y + Math.sin(ang) * 16,
                            target,
                            tx: target.x, ty: target.y,
                            speed: (t.id === 'mortar' ? 280 : (t.id === 'sniper' ? 920 : 470)) * projSpdMult,
                            dmg: st.dmg, dmgType: def.dmgType,
                            armorPen: st.armorPen, crit: st.crit, critMult: st.critMult,
                            shieldMult: st.shieldMult,
                            splash: st.splash || 0,
                            clusterBombs: st.clusterBombs || 0,
                            slow: st.slow || 0, slowDur: st.slowDur || 0, brittleBonus: st.brittleBonus || 0,
                            burnDps: st.burnDps, burnDur: st.burnDur || 0, burnExplode: st.burnExplode, burnShred: st.burnShred || 0,
                            acidDps: st.acidDps, acidDur: st.acidDur || 0, armorShred: st.armorShred || 0,
                            color: def.color,
                            radius: t.id === 'mortar' ? 6 : (t.id === 'sniper' ? 3.5 : 4),
                            source: t
                        });
                    }
                    playSfx(t.id === 'gatling' ? 'gatling' : (t.id === 'frost' ? 'frost' : (t.id === 'toxic' ? 'toxic' : 'shoot')));
                }
            }
        }
    }

    // 4. Proiettili
    for (let i = game.projectiles.length - 1; i >= 0; i--) {
        const p = game.projectiles[i];
        if (p.target && p.target.hp > 0) { p.tx = p.target.x; p.ty = p.target.y; }
        const dx = p.tx - p.x, dy = p.ty - p.y;
        const d = Math.hypot(dx, dy);
        if (d <= p.speed * simDt + 6) {
            if (p.splash > 0) {
                playSfx('boom');
                spawnShockwave(p.tx, p.ty, p.color, p.splash, 0.3);
                spawnParticles(p.tx, p.ty, p.color, 11);
                for (const e of game.enemies) {
                    if (e.hp > 0 && Math.hypot(e.x - p.tx, e.y - p.ty) <= p.splash) {
                        applyStatusEffects(e, p, p.source);
                        applyDamage(e, p.dmg, p.dmgType, p.armorPen, p.crit, p.critMult, p.source, p.shieldMult || 1);
                    }
                }
                // Modulo Grappolo: 3 mini-esplosioni a schegge
                if (p.clusterBombs > 0) {
                    for (let k = 0; k < p.clusterBombs; k++) {
                        const ca = (Math.PI * 2 * k) / p.clusterBombs + Math.random() * 0.6;
                        const cx = p.tx + Math.cos(ca) * 34;
                        const cy = p.ty + Math.sin(ca) * 34;
                        spawnShockwave(cx, cy, '#fbbf24', 34, 0.24);
                        for (const e of game.enemies) {
                            if (e.hp > 0 && Math.hypot(e.x - cx, e.y - cy) <= 34) {
                                applyDamage(e, p.dmg * 0.42, p.dmgType, p.armorPen, p.crit, p.critMult, p.source, 1);
                            }
                        }
                    }
                }
            } else if (p.target && p.target.hp > 0) {
                applyStatusEffects(p.target, p, p.source);
                applyDamage(p.target, p.dmg, p.dmgType, p.armorPen, p.crit, p.critMult, p.source, p.shieldMult || 1);
                spawnParticles(p.tx, p.ty, p.color, 4);
            }
            game.projectiles.splice(i, 1);
        } else {
            p.x += (dx / d) * p.speed * simDt;
            p.y += (dy / d) * p.speed * simDt;
        }
    }

    // 5. Nemici (status, abilità speciali tematiche: rigenerazione, aura medico, dash, movimento)
    for (let i = game.enemies.length - 1; i >= 0; i--) {
        const e = game.enemies[i];
        if (e.hp <= 0) { game.enemies.splice(i, 1); continue; }
        if (e.blockedBy && (e.blockedBy.hp <= 0 || e.blockedBy.target !== e)) e.blockedBy = null;

        if (e.def.regenPct && e.hp < e.maxHp) {
            e.hp = Math.min(e.maxHp, e.hp + e.maxHp * e.def.regenPct * simDt);
        }

        // Aura Curativa Nemici Medici
        if (e.def.healAura) {
            e.healCd -= simDt;
            if (e.healCd <= 0) {
                e.healCd = 2.0;
                const hRange = e.def.healRange || 95;
                let healedAny = false;
                for (const ally of game.enemies) {
                    if (ally.hp > 0 && ally.hp < ally.maxHp && Math.hypot(ally.x - e.x, ally.y - e.y) <= hRange) {
                        ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * e.def.healAura);
                        healedAny = true;
                    }
                }
                if (healedAny) spawnShockwave(e.x, e.y, '#34d399', hRange * 0.65, 0.35);
            }
        }

        if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - simDt);
        if (e.slowTimer > 0) {
            e.slowTimer -= simDt;
            if (e.slowTimer <= 0) e.slowFactor = 1;
        }
        if (e.brittleTimer > 0) {
            e.brittleTimer -= simDt;
            if (e.brittleTimer <= 0) e.brittleBonus = 0;
        }
        if (e.stunTimer > 0) {
            e.stunTimer -= simDt;
        }

        if (e.burnTimer > 0) {
            e.burnTimer -= simDt;
            if (e.burnTimer <= 0) e.burnShred = 0;
            const tick = e.burnDps * simDt;
            const dealt = Math.min(e.hp, tick);
            e.hp -= tick;
            e.burnAcc += dealt;
            if (e.burnSource) e.burnSource.totalDmg = (e.burnSource.totalDmg || 0) + dealt;
            if (e.burnAcc >= 7) {
                const shown = Math.round(e.burnAcc);
                e.burnAcc -= shown;
                if (profile.settings.floatingText) {
                    game.floatTexts.push({ x: e.x + (Math.random() - 0.5) * 10, y: e.y - e.radius - 4, text: `🔥${shown}`, color: '#fb923c', life: 0.48 });
                }
            }
            if (e.hp <= 0) { handleEnemyDeath(e, e.burnSource); game.enemies.splice(i, 1); continue; }
        }
        if (e.acidTimer > 0) {
            e.acidTimer -= simDt;
            if (e.acidTimer <= 0) e.acidShred = 0;
            const tick = e.acidDps * simDt;
            const dealt = Math.min(e.hp, tick);
            e.hp -= tick;
            e.acidAcc += dealt;
            if (e.acidSource) e.acidSource.totalDmg = (e.acidSource.totalDmg || 0) + dealt;
            if (e.acidAcc >= 7) {
                const shown = Math.round(e.acidAcc);
                e.acidAcc -= shown;
                if (profile.settings.floatingText) {
                    game.floatTexts.push({ x: e.x + (Math.random() - 0.5) * 10, y: e.y - e.radius - 4, text: `☣️${shown}`, color: '#a3e635', life: 0.48 });
                }
            }
            if (e.hp <= 0) { handleEnemyDeath(e, e.acidSource); game.enemies.splice(i, 1); continue; }
        }

        if (!e.blockedBy && e.stunTimer <= 0) {
            const d = Math.hypot(e.x, e.y);
            if (d <= 36 + e.radius) {
                const dmgRed = Math.max(0.30, 1 - lab.baseArmorPct / 100);
                let finalDmg = Math.max(1, Math.round(e.baseDmg * dmgRed));
                const rawHit = finalDmg;
                if (game.base.shield > 0) {
                    const abs = Math.min(game.base.shield, finalDmg);
                    game.base.shield -= abs;
                    finalDmg -= abs;
                }
                if (finalDmg > 0) game.base.hp = Math.max(0, game.base.hp - finalDmg);
                // Spine / Riflessione danni sui nemici vicini alla Base
                if (lab.thornsPct > 0) {
                    const thornDmg = Math.max(6, Math.round(rawHit * (lab.thornsPct / 100)));
                    spawnShockwave(0, 0, '#34d399', 120, 0.28);
                    for (const other of game.enemies) {
                        if (other !== e && other.hp > 0 && Math.hypot(other.x, other.y) <= 125) {
                            applyDamage(other, thornDmg, 'pure', 1.0, 0, 1, game.base, 1, true);
                        }
                    }
                }
                spawnParticles(e.x, e.y, finalDmg > 0 ? '#ef4444' : '#67e8f9', 12);
                spawnShockwave(0, 0, finalDmg > 0 ? '#ef4444' : '#67e8f9', 52, 0.3);
                playSfx('hitBase');
                game.enemies.splice(i, 1);
                // Keystone Protocollo Fenice (Seconda Vita)
                if (game.base.hp <= 0 && (game.base.revivesLeft || 0) > 0) {
                    game.base.revivesLeft--;
                    game.base.hp = Math.max(1, Math.round(game.base.maxHp * 0.35));
                    game.base.shield = game.base.maxShield;
                    spawnShockwave(0, 0, '#fde047', 260, 0.55);
                    for (const other of game.enemies) {
                        if (other.hp > 0 && Math.hypot(other.x, other.y) <= 260) {
                            other.stunTimer = Math.max(other.stunTimer, 2.5);
                        }
                    }
                    showWaveBanner('🔥 PROTOCOLLO FENICE ATTIVATO! (+35% HP)', 'milestone');
                    playSfx('upgrade');
                }
                updateGameHud();
                if (game.base.hp <= 0) { finishGame(false); return; }
                continue;
            }
            let dashMult = 1;
            if (e.def.dashBurst) {
                e.dashTimer = (e.dashTimer || 0) + simDt;
                if (e.dashTimer % 3.2 < 0.75) dashMult = 1.48;
            }
            const frenzy = (e.def.frenzyLowHp && e.hp < e.maxHp * 0.5) ? 1.45 : 1;
            const spd = e.speed * e.slowFactor * frenzy * dashMult;
            e.x -= (e.x / d) * spd * simDt;
            e.y -= (e.y / d) * spd * simDt;
        }
    }

    // 6. Effetti visivi & meteo ambientale
    for (let i = game.lightningArcs.length - 1; i >= 0; i--) {
        game.lightningArcs[i].life -= simDt;
        if (game.lightningArcs[i].life <= 0) game.lightningArcs.splice(i, 1);
    }
    for (let i = game.orbitalStrikes.length - 1; i >= 0; i--) {
        game.orbitalStrikes[i].life -= simDt;
        if (game.orbitalStrikes[i].life <= 0) game.orbitalStrikes.splice(i, 1);
    }
    for (let i = game.shockwaves.length - 1; i >= 0; i--) {
        const sw = game.shockwaves[i];
        sw.life -= simDt;
        sw.r = 6 + (sw.maxR - 6) * (1 - Math.max(0, sw.life / sw.maxLife));
        if (sw.life <= 0) game.shockwaves.splice(i, 1);
    }
    for (let i = game.particles.length - 1; i >= 0; i--) {
        const p = game.particles[i];
        p.x += p.vx * simDt; p.y += p.vy * simDt; p.life -= simDt;
        if (p.life <= 0) game.particles.splice(i, 1);
    }
    for (let i = game.floatTexts.length - 1; i >= 0; i--) {
        const f = game.floatTexts[i];
        f.y -= 28 * simDt; f.life -= simDt;
        if (f.life <= 0) game.floatTexts.splice(i, 1);
    }
    if (profile.settings.particles) {
        const wType = game.level.theme.weather;
        for (const m of game.weatherMotes) {
            if (wType === 'sand') { m.x += m.speed * 1.4 * simDt; m.y += m.speed * 0.3 * simDt; }
            else if (wType === 'snow') { m.y += m.speed * 0.7 * simDt; m.x += Math.sin(m.phase + performance.now() * 0.001) * 14 * simDt; }
            else if (wType === 'embers') { m.y -= m.speed * 0.9 * simDt; m.x += Math.sin(m.phase + performance.now() * 0.002) * 18 * simDt; }
            else { m.x += Math.cos(m.phase) * m.speed * 0.35 * simDt; m.y += Math.sin(m.phase) * m.speed * 0.35 * simDt; }
            if (m.x > 550) m.x = -550; if (m.x < -550) m.x = 550;
            if (m.y > 550) m.y = -550; if (m.y < -550) m.y = 550;
        }
    }
}

export function clampCamera() {
    const rect = document.getElementById('game-canvas')?.getBoundingClientRect();
    const w = rect?.width || window.innerWidth || 800;
    const h = rect?.height || window.innerHeight || 600;
    const maxX = Math.max(180, Math.round(480 * game.cam.zoom - w * 0.32));
    const maxY = Math.max(180, Math.round(480 * game.cam.zoom - h * 0.32));
    game.cam.x = Math.max(-maxX, Math.min(maxX, game.cam.x));
    game.cam.y = Math.max(-maxY, Math.min(maxY, game.cam.y));
}

export function updateGame(dt) {
    if (game.cam.anim) {
        const a = game.cam.anim;
        a.t += dt;
        const p = Math.min(1, a.t / a.dur);
        const e = 1 - Math.pow(1 - p, 3);
        game.cam.x = a.sx + (a.tx - a.sx) * e;
        game.cam.y = a.sy + (a.ty - a.sy) * e;
        game.cam.zoom = a.sz + (a.tz - a.sz) * e;
        if (p >= 1) game.cam.anim = null;
    }
    const panSpd = 320 / game.cam.zoom;
    if (game.keysDown['KeyW'] || game.keysDown['ArrowUp']) { game.cam.anim = null; game.cam.y += panSpd * dt; }
    if (game.keysDown['KeyS'] || game.keysDown['ArrowDown']) { game.cam.anim = null; game.cam.y -= panSpd * dt; }
    if (game.keysDown['KeyA'] || game.keysDown['ArrowLeft']) { game.cam.anim = null; game.cam.x += panSpd * dt; }
    if (game.keysDown['KeyD'] || game.keysDown['ArrowRight']) { game.cam.anim = null; game.cam.x -= panSpd * dt; }
    clampCamera();

    if (game.paused) return;

    const totalSimDt = dt * game.speed;
    // Sub-stepping fisso fine: anche a velocità Admin 3x e 5x le collisioni restano precise
    const steps = Math.max(1, Math.ceil(totalSimDt / 0.025));
    const stepDt = totalSimDt / steps;
    for (let s = 0; s < steps; s++) {
        if (!game.active || game.paused) break;
        stepSimulation(stepDt);
    }
    const activeBoss = game.enemies.find(e => e.isBoss && e.hp > 0) || null;
    updateBossHud(activeBoss);
    setMusicBossMode(Boolean(activeBoss));
}

export function openPauseMenu() {
    if (!game.active) return;
    game.paused = true;
    game.cam.dragging = false;
    const sumEl = document.getElementById('pause-match-summary');
    if (sumEl && game.level) {
        const towersPlaced = game.pads.filter(p => p.tower).length;
        sumEl.innerHTML = `Zona ${game.level.id}: ${game.level.name} • Ondata ${game.wave}/${game.level.waves} • ${uiIcon('skull')} ${game.matchKills || 0} • ${uiIcon('shield')} ${towersPlaced}`;
    }
    document.getElementById('pause-main-view').style.display = 'flex';
    document.getElementById('pause-settings-view').style.display = 'none';
    document.getElementById('set-sfx').checked = profile.settings.sfx;
    document.getElementById('set-floating').checked = profile.settings.floatingText;
    document.getElementById('set-particles').checked = profile.settings.particles;
    document.getElementById('set-grid').checked = profile.settings.grid;
    const vibEl = document.getElementById('set-vibrate');
    if (vibEl) vibEl.checked = profile.settings.vibrate !== false;
    const qEl = document.getElementById('set-quality');
    if (qEl) qEl.value = profile.settings.quality || 'auto';
    const mEl = document.getElementById('set-music');
    if (mEl) mEl.value = String(profile.settings.music ?? 40);
    document.getElementById('pause-modal').classList.add('open');
    setPauseButtonState(true);
}

export function closePauseMenu(resume = true) {
    document.getElementById('pause-modal').classList.remove('open');
    if (resume) {
        game.paused = false;
        setPauseButtonState(false);
    } else {
        setPauseButtonState(game.paused);
    }
}

export function clearGameState() {
    game.active = false;
    game.paused = false;
    game.inInterWave = false;
    game.spawnQueue = [];
    game.enemies = [];
    game.projectiles = [];
    game.lightningArcs = [];
    game.orbitalStrikes = [];
    game.shockwaves = [];
    game.particles = [];
    game.floatTexts = [];
    game.pads = [];
    game.selectedCard = null;
    game.hoverPad = null;
    game.keysDown = {};
    game.cam.dragging = false;
    closeInspector();
}

export function exitToHub() {
    clearGameState();
    document.getElementById('pause-modal').classList.remove('open');
    document.getElementById('end-modal').classList.remove('open');
    document.getElementById('wave-banner').classList.remove('show');
    document.getElementById('arena-paused-overlay')?.classList.remove('show');
    updateBossHud(null);
    stopTutorial(false);
    stopBiomeMusic();
    document.getElementById('game-screen').style.display = 'none';
    document.getElementById('hub-screen').style.display = 'flex';
    document.getElementById('app-ver-badge')?.classList.toggle('ver-hidden', document.getElementById('tab-home')?.classList.contains('active') === false);
    callbacks.renderHub();
}

export function finishGame(victory, { abandoned = false } = {}) {
    const lv = game.level;
    if (!lv) { exitToHub(); return; }
    const hpRemain = Math.max(0, Math.ceil(game.base.hp));
    const hpMax = game.base.maxHp;
    const completedRounds = victory ? lv.waves : Math.max(game.highestCompletedRound, game.wave - 1);
    const matchKills = game.kills;
    const matchBuilds = game.matchBuilds || 0;

    if (completedRounds > 0) recordRoundCompletion(completedRounds);

    game.active = false;
    game.cam.dragging = false;
    document.getElementById('pause-modal').classList.remove('open');
    document.getElementById('wave-banner').classList.remove('show');
    document.getElementById('arena-paused-overlay')?.classList.remove('show');

    const isOldZone = lv.id < (profile.unlockedLevel || 1) - 1;
    const oldZoneMult = isOldZone ? 0.6 : 1;
    const abandonMult = abandoned ? 0.5 : 1;
    const lab = getLabBonuses();
    const gearBonusMult = 1 + lab.gearLootPct / 100;
    const rawGears = (14 + completedRounds * (3.2 + lv.id * 1.45) + Math.floor(matchKills * 0.14)) * gearBonusMult * oldZoneMult;
    let rGears = abandoned && completedRounds === 0
        ? 0
        : Math.max(abandoned ? 6 : 18, Math.round((victory ? rawGears * 1.35 : rawGears) * abandonMult));
    if (!abandoned && rGears > 0 && lab.doubleRewardPct > 0 && Math.random() * 100 < Math.min(85, lab.doubleRewardPct)) {
        rGears *= 2;
        showToast('✨ ANOMALIA COSMICA: Ingranaggi Raddoppiati (2x)!');
    }
    const rKeys = abandoned ? 0 : (victory ? (isOldZone ? 1 : 2) : (completedRounds >= 15 ? 1 : 0));
    const zoneKeyTier = lv.keyTier || getZoneKeyTier(lv.id);
    const zoneKeyMeta = KEY_TIERS[zoneKeyTier] || KEY_TIERS.iron;
    const rawPassXp = Math.round((victory ? (80 + lv.id * 25) : Math.max(abandoned && completedRounds === 0 ? 0 : 8, completedRounds * 4)) * oldZoneMult * abandonMult);
    const gainedPassXp = rawPassXp > 0 ? addPassXp(rawPassXp) : 0;

    let energyRefunded = false;
    if (!victory && !abandoned && completedRounds < 3) {
        addEnergy(ENERGY_COST, profile);
        energyRefunded = true;
    }

    profile.tech += rGears;
    if (rKeys > 0) addKeys(zoneKeyTier, rKeys);
    profile.stats.gamesPlayed = (profile.stats.gamesPlayed || 0) + 1;
    profile.stats.totalKills = (profile.stats.totalKills || 0) + matchKills;
    profile.stats.totalBuilds = (profile.stats.totalBuilds || 0) + matchBuilds;

    addBountyProgress('kills', matchKills);
    addBountyProgress('rounds', completedRounds);
    addBountyProgress('builds', matchBuilds);
    if (completedRounds >= 3 || victory) profile.supplyReadyAt = 0;

    let unlockedNewZone = false;
    let earnedStars = 0;
    if (victory) {
        earnedStars = hpRemain >= hpMax ? 3 : (hpRemain >= hpMax * 0.5 ? 2 : 1);
        if (!profile.levelStars) profile.levelStars = {};
        profile.levelStars[lv.id] = Math.max(profile.levelStars[lv.id] || 0, earnedStars);
        addDailyProgress('wins', 1);
        profile.stats.victories = (profile.stats.victories || 0) + 1;
        if (lv.id >= profile.unlockedLevel && lv.id < LEVELS.length) {
            profile.unlockedLevel = lv.id + 1;
            profile.currentZone = lv.id + 1;
            unlockedNewZone = true;
        }
    }
    saveProfile();
    if (energyRefunded) showToast('Energia rimborsata (sconfitta prima del round 3)');
    if (abandoned) {
        if (rGears > 0 || gainedPassXp > 0) showToast(`Ritirata: +${rGears} Ingranaggi${gainedPassXp > 0 ? `, +${gainedPassXp} XP Pass` : ''}`);
        exitToHub();
        return;
    }
    playSfx(victory ? 'victory' : 'defeat');

    const notes = [];
    if (isOldZone) notes.push('Bottino ridotto (×0.6) per zona già superata.');
    if (energyRefunded) notes.push('Energia rimborsata (sconfitta prima del round 3).');
    updateBossHud(null);
    stopTutorial(false);
    stopBiomeMusic();
    const starsStr = earnedStars ? (' ' + '★'.repeat(earnedStars) + '☆'.repeat(3 - earnedStars)) : '';
    document.getElementById('end-title').innerHTML = victory ? `${uiIcon('trophy')} Zona ${lv.id} Completata!${starsStr}` : `${uiIcon('skull')} Base Distrutta`;
    document.getElementById('end-subtitle').textContent = (victory
        ? (unlockedNewZone ? `Hai sbloccato la Zona ${lv.id + 1}: ${LEVELS[lv.id].name}!` : `Hai superato tutti i 20 round di ${lv.name}!`)
        : `Round superati: ${completedRounds} / ${lv.waves}. Usa gli Ingranaggi raccolti per potenziare Ricerca e Mazzo!`)
        + (notes.length ? ` • ${notes.join(' ')}` : '');
    document.getElementById('end-stats').innerHTML = `
        <div class="insp-stat-box">${uiIcon('wave')} Round: <strong>${completedRounds}/${lv.waves}</strong></div>
        <div class="insp-stat-box">${uiIcon('skull')} Nemici: <strong>${matchKills}</strong></div>
        <div class="insp-stat-box">${uiIcon('heart')} HP Base: <strong>${hpRemain}/${hpMax}</strong></div>
        <div class="insp-stat-box">${uiIcon('crown')} Pass XP: <strong style="color:#fbbf24;">+${gainedPassXp} XP</strong></div>
    `;
    document.getElementById('end-rewards').innerHTML = rKeys > 0
        ? `Bottino Battaglia: +${rGears} ${inlineCurrSvg('gear')} Ingranaggi &bull; +${rKeys} ${inlineKeySvg(zoneKeyTier)} <strong style="color:${zoneKeyMeta.color};">${zoneKeyMeta.name}</strong> &bull; +${gainedPassXp} XP Pass`
        : `Bottino Battaglia: +${rGears} ${inlineCurrSvg('gear')} Ingranaggi &bull; +${gainedPassXp} XP Pass`;

    const msNote = document.getElementById('end-milestones-note');
    if (game.newlyReachedMilestones.length > 0) {
        msNote.style.display = 'block';
        msNote.innerHTML = `${uiIcon('gift')} Nuove casse traguardo riscattabili in Home: Round ${game.newlyReachedMilestones.join(', ')}!`;
    } else {
        msNote.style.display = 'none';
    }

    const nextBtn = document.getElementById('btn-end-next');
    const hasNext = victory && lv.id < LEVELS.length;
    nextBtn.style.display = hasNext ? 'inline-flex' : 'none';
    if (hasNext) nextBtn.onclick = () => startGame(lv.id + 1);
    document.getElementById('end-modal').classList.add('open');
}
