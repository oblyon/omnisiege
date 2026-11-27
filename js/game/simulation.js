/* Motore di Simulazione Partita: 20 Round, AI Nemici/Soldati, Danni, Pausa & Fine Partita */
import { TIERS, TOWER_DEFS } from '../config/towers.js';
import { ENEMY_DEFS } from '../config/enemies.js';
import { LEVELS } from '../config/levels.js';
import { inlineCurrSvg } from '../assets/svg-icons.js';
import { profile, game, getZoneProg, getSkill, addBountyProgress, callbacks } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast, showWaveBanner, setWaveTimerUI } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';
import { getTowerStats, getBaseStats } from './stats.js';
import { resizeCanvas, spawnShockwave, spawnParticles } from './renderer.js';
import { updateGameHud, renderGameDeck, closeInspector } from './hud.js';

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

    game.active = true;
    game.paused = false;
    game.speed = 1;
    game.level = lvDef;
    game.coins = 130 + getSkill('startCoin') * 25;
    game.wave = 1;
    game.waveTimer = 2.0;
    game.inInterWave = false;
    game.kills = 0;
    game.matchBuilds = 0;
    game.highestCompletedRound = 0;
    game.newlyReachedMilestones = [];
    game.spawnQueue = [];
    game.spawnCd = 0;
    game.enemies = [];
    game.projectiles = [];
    game.lightningArcs = [];
    game.orbitalStrikes = [];
    game.shockwaves = [];
    game.particles = [];
    game.floatTexts = [];
    game.selectedCard = null;
    game.inspected = null;
    game.hoverPad = null;
    game.keysDown = {};
    game.lastWaveTimerText = '';
    game.inspectorSignature = '';
    game.cam = { x: 0, y: 0, zoom: 1, dragging: false, dragMoved: false, lastX: 0, lastY: 0 };

    const maxHp = 180 + getSkill('baseHp') * 45;
    game.base = {
        x: 0, y: 0, hp: maxHp, maxHp,
        level: 1, angle: 0, cd: 0, recoil: 0,
        baseDmg: Math.round(15 * (1 + getSkill('baseDmg') * 0.20)),
        baseRate: 1.4, baseRange: 205,
        kills: 0, totalDmg: 0,
        aegisCd: 6, shotCount: 0
    };

    const slotDisc = Math.max(0.4, 1 - getSkill('slotDisc') * 0.10);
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
    document.getElementById('pause-modal').classList.remove('open');
    document.getElementById('end-modal').classList.remove('open');
    document.getElementById('btn-next-wave').style.display = 'none';
    document.getElementById('ui-level-name').textContent = `Z.${lvDef.id} • ${lvDef.name}`;
    document.getElementById('btn-speed').textContent = '⏩ 1x';
    document.getElementById('btn-pause').textContent = '⏸️';

    resizeCanvas(true);
    buildWaveQueue(1);
    renderGameDeck(true);
    updateGameHud(true);
    closeInspector();
}

function buildWaveQueue(waveNum) {
    const q = [];
    const eSet = game.level.enemies;
    const total = 6 + Math.floor(waveNum * 1.55);
    for (let i = 0; i < total; i++) {
        let type = eSet.basic;
        if (waveNum >= 2 && i % 4 === 1) type = eSet.fast;
        if (waveNum >= 4 && i % 5 === 2) type = eSet.heavy;
        if (waveNum >= 11 && i % 6 === 3) type = eSet.fast;
        if (waveNum >= 14 && i % 4 === 0) type = eSet.heavy;
        q.push(type);
    }

    if (waveNum === 10) {
        q.push({ type: eSet.boss, mini: true, mult: 0.65 });
        showWaveBanner(`⚠️ MINIBOSS — ROUND 10 / 20`, 'boss');
    } else if (waveNum === 15) {
        q.push({ type: eSet.boss, mini: true, mult: 0.88 });
        showWaveBanner(`⚠️ MINIBOSS ELITE — ROUND 15 / 20`, 'boss');
    } else if (waveNum === 20) {
        q.push({ type: eSet.boss, mini: false, mult: 1.05 });
        showWaveBanner(`👑 BOSS FINALE — ROUND 20 / 20`, 'boss');
    } else {
        showWaveBanner(`ROUND ${waveNum} / ${game.level.waves}`);
    }

    game.spawnQueue = q;
    game.spawnCd = 0.52;
    game.inInterWave = false;
    document.getElementById('btn-next-wave').style.display = 'none';
}

function recordRoundCompletion(completedRound) {
    game.highestCompletedRound = Math.max(game.highestCompletedRound, completedRound);
    const zp = getZoneProg(profile, game.level.id);
    const prevBest = zp.bestRound;
    if (completedRound > zp.bestRound) {
        zp.bestRound = completedRound;
        for (const ms of [10, 15, 20]) {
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

    const angle = Math.random() * Math.PI * 2;
    const dist = 470;
    // Curva progressiva roguelite: accessibile nei primi round, muro tattico ai round 10-20 finché non si potenzia
    const lateSurge = Math.pow(Math.max(0, game.wave - 8), 1.35) * 0.065;
    const wScale = (1 + (game.wave - 1) * 0.22 + lateSurge) * game.level.hpMult * (isObj && entry.mult ? entry.mult : 1);
    const dmgScale = (game.level.dmgMult || 1) * (1 + (game.wave - 1) * 0.025);
    const spdScale = game.level.spdMult || 1;
    const bountyMult = 1 + getSkill('bounty') * 0.10 + getSkill('apexCore') * 0.10;

    const maxHp = Math.round(def.hp * wScale);
    const maxShield = def.shieldRatio ? Math.round(maxHp * def.shieldRatio) : 0;
    const sx = customPos ? customPos.x : Math.cos(angle) * dist;
    const sy = customPos ? customPos.y : Math.sin(angle) * dist;

    if (def.boss) {
        spawnShockwave(sx, sy, def.color, 68, 0.55);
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
        burnTimer: 0, burnDps: 0, burnAcc: 0, burnSource: null,
        acidTimer: 0, acidDps: 0, acidShred: 0, acidAcc: 0, acidSource: null,
        blockedBy: null,
        atkCd: 0
    });
}

function handleEnemyDeath(enemy, source = null) {
    game.coins += enemy.reward;
    game.kills++;
    if (source) source.kills = (source.kills || 0) + 1;

    // Esplosione alla morte del Piromante sui soldati vicini
    if (enemy.def.explodeOnDeath) {
        spawnShockwave(enemy.x, enemy.y, '#fb923c', 44, 0.3);
        for (const pad of game.pads) {
            if (pad.tower?.soldiers) {
                for (const s of pad.tower.soldiers) {
                    if (s.hp > 0 && Math.hypot(s.x - enemy.x, s.y - enemy.y) <= 44) {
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

    // Scissione del Divoratore del Vuoto in 2 mini-frammenti
    if (enemy.def.splitInto) {
        for (let k = 0; k < 2; k++) {
            const offA = Math.random() * Math.PI * 2;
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

function applyDamage(enemy, rawDmg, dmgType, armorPen, critChance, critMult, source = null) {
    if (!enemy || enemy.hp <= 0) return false;
    let dmg = rawDmg;
    let isCrit = false;
    if (Math.random() < critChance) {
        dmg *= critMult;
        isCrit = true;
    }
    const effectiveArmor = Math.max(0, enemy.armor - (enemy.acidShred || 0));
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
        const absorbed = Math.min(enemy.shield, remaining);
        enemy.shield -= absorbed;
        remaining -= absorbed;
    }
    const dealt = Math.min(enemy.hp, remaining);
    enemy.hp -= remaining;
    if (source) source.totalDmg = (source.totalDmg || 0) + (dmg - remaining) + dealt;

    if (profile.settings.floatingText) {
        game.floatTexts.push({
            x: enemy.x + (Math.random() - 0.5) * 14,
            y: enemy.y - enemy.radius - 4,
            text: isCrit ? `💥${dmg}` : `${dmg}`,
            color: isCrit ? '#fbbf24' : (dmgType === 'pure' ? '#e879f9' : (remaining < dmg ? '#67e8f9' : '#f8fafc')),
            life: 0.65
        });
    }

    if (enemy.hp <= 0) {
        handleEnemyDeath(enemy, source);
        return true;
    }
    return false;
}

function pickTowerTarget(pad, range, mode = 'closest') {
    let best = null;
    let bestScore = (mode === 'closest' || mode === 'weak') ? Infinity : -Infinity;
    for (const e of game.enemies) {
        if (e.hp <= 0) continue;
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
    // 0. Rigenerazione passiva Base (Nanobot) + Onda Aegis EMP
    const regenRate = getSkill('baseRegen') * 2;
    if (regenRate > 0 && game.base.hp > 0 && game.base.hp < game.base.maxHp && (game.enemies.length > 0 || game.spawnQueue.length > 0)) {
        game.base.hp = Math.min(game.base.maxHp, game.base.hp + regenRate * simDt);
    }

    const aegisLv = getSkill('aegisPulse');
    if (aegisLv > 0 && game.enemies.length > 0) {
        game.base.aegisCd -= simDt;
        if (game.base.aegisCd <= 0) {
            const pulseR = 165 + aegisLv * 15;
            const pulseDmg = aegisLv * 26;
            let hitAny = false;
            for (const e of game.enemies) {
                if (e.hp > 0 && Math.hypot(e.x, e.y) <= pulseR) {
                    hitAny = true;
                    const resist = e.def.slowResist || 0;
                    e.slowFactor = Math.min(e.slowFactor, 1 - 0.32 * (1 - resist));
                    e.slowTimer = Math.max(e.slowTimer, 2.2);
                    applyDamage(e, pulseDmg, 'magic', 0.35, 0, 1, game.base);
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

    // 1. Wave Spawner temporizzato (20 Round)
    if (game.spawnQueue.length > 0) {
        game.spawnCd -= simDt;
        if (game.spawnCd <= 0) {
            spawnEnemy(game.spawnQueue.shift());
            game.spawnCd = Math.max(0.30, 1.08 - game.wave * 0.036);
        }
        setWaveTimerUI(`👾 ${game.spawnQueue.length + game.enemies.length}`);
    } else if (game.enemies.length === 0) {
        if (!game.inInterWave) {
            recordRoundCompletion(game.wave);
            if (game.wave >= game.level.waves) {
                finishGame(true);
                return;
            }
            game.inInterWave = true;
            document.getElementById('btn-next-wave').style.display = 'inline-flex';
        }
        game.waveTimer -= simDt;
        const earlyBonus = Math.max(6, Math.round(Math.max(0, game.waveTimer) * 4));
        document.getElementById('btn-next-wave').textContent = `⚡ +${earlyBonus}🪙`;
        setWaveTimerUI(`⏱️ ${Math.max(0, game.waveTimer).toFixed(1)}s`);
        if (game.waveTimer <= 0) {
            game.wave++;
            game.waveTimer = 4.0;
            buildWaveQueue(game.wave);
            updateGameHud();
        }
    } else {
        setWaveTimerUI(`👾 ${game.enemies.length}`);
    }

    // 2. Base Centrale auto-targeting (+ Crit garantito ogni 6° colpo con Protocollo Apex)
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
                color: isApexCrit ? '#e879f9' : '#38bdf8',
                radius: isApexCrit ? 5.5 : 4,
                source: game.base
            });
            playSfx(isApexCrit ? 'laser' : 'shoot');
        }
    }

    // 3. Torri sulle piazzole
    for (const pad of game.pads) {
        const t = pad.tower;
        if (!t) continue;
        const def = TOWER_DEFS[t.id];
        const st = getTowerStats(t, pad);
        t.recoil = Math.max(0, t.recoil - simDt * 6);
        t.spin = (t.spin || 0) + simDt * 2.4;

        // Faro Tattico (supporto puro ad aura)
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

        // Caserma (2 soldati con combattimento protetto contro riferimenti null)
        if (t.id === 'barracks') {
            const maxSolHp = st.soldierHp;
            if (!t.soldiers) {
                const baseAngle = Math.atan2(pad.y, pad.x);
                t.soldiers = [0, 1].map(idx => {
                    const a = baseAngle + (idx === 0 ? -0.55 : 0.55);
                    return {
                        homeX: pad.x + Math.cos(a) * 32,
                        homeY: pad.y + Math.sin(a) * 32,
                        x: pad.x, y: pad.y, hp: maxSolHp, maxHp: maxSolHp,
                        respawn: 0, atkCd: 0, target: null
                    };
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
                                    s.respawn = 5.5;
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
                    s.hp = Math.min(s.maxHp, s.hp + 10 * simDt);
                }
            }
            continue;
        }

        // Torri d'attacco
        t.cd -= simDt;
        if (t.cd <= 0) {
            const defaultMode = t.id === 'orbital' ? 'strong' : 'closest';
            const target = pickTowerTarget(pad, st.range, t.targetMode || defaultMode);
            if (target) {
                t.angle = Math.atan2(target.y - pad.y, target.x - pad.x);
                t.cd = 1 / st.rate;
                t.recoil = 1;

                if (t.id === 'tesla') {
                    let curr = target;
                    let prevX = pad.x, prevY = pad.y;
                    const hitSet = new Set();
                    for (let c = 0; c < (def.chain || 3) && curr; c++) {
                        hitSet.add(curr);
                        game.lightningArcs.push({ x1: prevX, y1: prevY, x2: curr.x, y2: curr.y, color: '#22d3ee', life: 0.16 });
                        applyDamage(curr, st.dmg * Math.pow(0.82, c), 'magic', st.armorPen, st.crit, st.critMult, t);
                        prevX = curr.x; prevY = curr.y;
                        let next = null, nd = 135;
                        for (const e of game.enemies) {
                            if (e.hp > 0 && !hitSet.has(e)) {
                                const d = Math.hypot(e.x - prevX, e.y - prevY);
                                if (d < nd) { nd = d; next = e; }
                            }
                        }
                        curr = next;
                    }
                    playSfx('tesla');
                } else if (t.id === 'prism') {
                    game.lightningArcs.push({ x1: pad.x, y1: pad.y, x2: target.x, y2: target.y, color: '#e879f9', life: 0.22, thick: true });
                    applyDamage(target, st.dmg, 'pure', 1.0, st.crit, st.critMult, t);
                    spawnParticles(target.x, target.y, '#e879f9', 6);
                    playSfx('laser');
                } else if (t.id === 'orbital') {
                    const tx = target.x, ty = target.y;
                    game.orbitalStrikes.push({ x: tx, y: ty, color: '#f43f5e', life: 0.32, maxLife: 0.32 });
                    spawnShockwave(tx, ty, '#f43f5e', def.splash || 42, 0.35);
                    spawnParticles(tx, ty, '#fb7185', 14);
                    for (const e of game.enemies) {
                        if (e.hp > 0 && Math.hypot(e.x - tx, e.y - ty) <= (def.splash || 42)) {
                            applyDamage(e, st.dmg * (e === target ? 1.0 : 0.65), 'pure', 1.0, st.crit, st.critMult, t);
                        }
                    }
                    playSfx('orbital');
                } else {
                    game.projectiles.push({
                        x: pad.x + Math.cos(t.angle) * 16,
                        y: pad.y + Math.sin(t.angle) * 16,
                        target,
                        tx: target.x, ty: target.y,
                        speed: t.id === 'mortar' ? 280 : 470,
                        dmg: st.dmg, dmgType: def.dmgType,
                        armorPen: st.armorPen, crit: st.crit, critMult: st.critMult,
                        splash: def.splash || 0,
                        slow: def.slow || 0, slowDur: def.slowDur || 0,
                        burnDps: st.burnDps, burnDur: def.burnDur || 0,
                        acidDps: st.acidDps, acidDur: def.acidDur || 0, armorShred: def.armorShred || 0,
                        color: def.color,
                        radius: t.id === 'mortar' ? 6 : 4,
                        source: t
                    });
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
                spawnShockwave(p.tx, p.ty, '#fb923c', p.splash, 0.3);
                spawnParticles(p.tx, p.ty, '#fb923c', 12);
                for (const e of game.enemies) {
                    if (e.hp > 0 && Math.hypot(e.x - p.tx, e.y - p.ty) <= p.splash) {
                        applyDamage(e, p.dmg, p.dmgType, p.armorPen, p.crit, p.critMult, p.source);
                    }
                }
            } else if (p.target && p.target.hp > 0) {
                if (p.slow > 0) {
                    const resist = p.target.def.slowResist || 0;
                    const effSlow = p.slow * (1 - resist);
                    p.target.slowFactor = Math.min(p.target.slowFactor, 1 - effSlow);
                    p.target.slowTimer = Math.max(p.target.slowTimer, p.slowDur);
                }
                if (p.burnDps > 0 && !p.target.def.burnImmune) {
                    p.target.burnDps = Math.max(p.target.burnDps, p.burnDps);
                    p.target.burnTimer = Math.max(p.target.burnTimer, p.burnDur);
                    p.target.burnSource = p.source;
                }
                if (p.acidDps > 0) {
                    p.target.acidDps = Math.max(p.target.acidDps, p.acidDps);
                    p.target.acidTimer = Math.max(p.target.acidTimer, p.acidDur);
                    p.target.acidShred = Math.max(p.target.acidShred, p.armorShred);
                    p.target.acidSource = p.source;
                }
                applyDamage(p.target, p.dmg, p.dmgType, p.armorPen, p.crit, p.critMult, p.source);
                spawnParticles(p.tx, p.ty, p.color, 4);
            }
            game.projectiles.splice(i, 1);
        } else {
            p.x += (dx / d) * p.speed * simDt;
            p.y += (dy / d) * p.speed * simDt;
        }
    }

    // 5. Nemici (status, abilità speciali tematiche, movimento)
    for (let i = game.enemies.length - 1; i >= 0; i--) {
        const e = game.enemies[i];
        if (e.hp <= 0) { game.enemies.splice(i, 1); continue; }
        if (e.blockedBy && (e.blockedBy.hp <= 0 || e.blockedBy.target !== e)) e.blockedBy = null;

        // Rigenerazione Golem di Brina / Titano
        if (e.def.regenPct && e.hp < e.maxHp) {
            e.hp = Math.min(e.maxHp, e.hp + e.maxHp * e.def.regenPct * simDt);
        }

        if (e.slowTimer > 0) {
            e.slowTimer -= simDt;
            if (e.slowTimer <= 0) e.slowFactor = 1;
        }
        if (e.burnTimer > 0) {
            e.burnTimer -= simDt;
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

        if (!e.blockedBy) {
            const d = Math.hypot(e.x, e.y);
            if (d <= 36 + e.radius) {
                const dmgRed = Math.max(0.55, 1 - getSkill('baseArmor') * 0.07);
                const finalDmg = Math.max(1, Math.round(e.baseDmg * dmgRed));
                game.base.hp = Math.max(0, game.base.hp - finalDmg);
                spawnParticles(e.x, e.y, '#ef4444', 12);
                spawnShockwave(0, 0, '#ef4444', 52, 0.3);
                playSfx('hitBase');
                game.enemies.splice(i, 1);
                updateGameHud();
                if (game.base.hp <= 0) { finishGame(false); return; }
                continue;
            }
            const frenzy = (e.def.frenzyLowHp && e.hp < e.maxHp * 0.5) ? 1.45 : 1;
            const spd = e.speed * e.slowFactor * frenzy;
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

export function updateGame(dt) {
    const panSpd = 320 / game.cam.zoom;
    if (game.keysDown['KeyW'] || game.keysDown['ArrowUp']) game.cam.y += panSpd * dt;
    if (game.keysDown['KeyS'] || game.keysDown['ArrowDown']) game.cam.y -= panSpd * dt;
    if (game.keysDown['KeyA'] || game.keysDown['ArrowLeft']) game.cam.x += panSpd * dt;
    if (game.keysDown['KeyD'] || game.keysDown['ArrowRight']) game.cam.x -= panSpd * dt;
    game.cam.x = Math.max(-380, Math.min(380, game.cam.x));
    game.cam.y = Math.max(-380, Math.min(380, game.cam.y));

    if (game.paused) return;

    const totalSimDt = dt * game.speed;
    const steps = Math.max(1, Math.ceil(totalSimDt / 0.033));
    const stepDt = totalSimDt / steps;
    for (let s = 0; s < steps; s++) {
        if (!game.active || game.paused) break;
        stepSimulation(stepDt);
    }
}

export function openPauseMenu() {
    if (!game.active) return;
    game.paused = true;
    game.cam.dragging = false;
    document.getElementById('btn-pause').textContent = '▶️';
    document.getElementById('pause-main-view').style.display = 'flex';
    document.getElementById('pause-settings-view').style.display = 'none';
    document.getElementById('set-sfx').checked = profile.settings.sfx;
    document.getElementById('set-floating').checked = profile.settings.floatingText;
    document.getElementById('set-particles').checked = profile.settings.particles;
    document.getElementById('set-grid').checked = profile.settings.grid;
    document.getElementById('pause-modal').classList.add('open');
}

export function closePauseMenu(resume = true) {
    document.getElementById('pause-modal').classList.remove('open');
    if (resume) {
        game.paused = false;
        document.getElementById('btn-pause').textContent = '⏸️';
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
    document.getElementById('game-screen').style.display = 'none';
    document.getElementById('hub-screen').style.display = 'flex';
    callbacks.renderHub();
}

export function finishGame(victory) {
    const lv = game.level;
    const hpRemain = Math.max(0, Math.ceil(game.base.hp));
    const hpMax = game.base.maxHp;
    const completedRounds = victory ? lv.waves : Math.max(game.highestCompletedRound, game.wave - 1);
    const matchKills = game.kills;
    const matchBuilds = game.matchBuilds || 0;

    if (completedRounds > 0) recordRoundCompletion(completedRounds);

    game.active = false;
    game.cam.dragging = false;
    document.getElementById('wave-banner').classList.remove('show');

    // Ricompense calibrate per alimentare il loop di potenziamento dopo 2+ partite perse
    const rawGears = 14 + completedRounds * (3.2 + lv.id * 1.45) + Math.floor(matchKills * 0.14);
    const rGears = Math.max(18, Math.round(victory ? rawGears * 1.35 : rawGears));
    const rKeys = victory ? 2 : (completedRounds >= 12 ? 1 : 0);

    profile.tech += rGears;
    profile.keys += rKeys;
    profile.stats.gamesPlayed = (profile.stats.gamesPlayed || 0) + 1;
    profile.stats.totalKills = (profile.stats.totalKills || 0) + matchKills;
    profile.stats.totalBuilds = (profile.stats.totalBuilds || 0) + matchBuilds;

    // Aggiorna Ordini Tattici e ricarica Rifornimento Orbitale dopo una partita reale
    addBountyProgress('kills', matchKills);
    addBountyProgress('rounds', completedRounds);
    addBountyProgress('builds', matchBuilds);
    if (completedRounds >= 3 || victory) profile.supplyReadyAt = 0;

    let unlockedNewZone = false;
    if (victory) {
        profile.stats.victories = (profile.stats.victories || 0) + 1;
        if (lv.id >= profile.unlockedLevel && lv.id < LEVELS.length) {
            profile.unlockedLevel = lv.id + 1;
            profile.currentZone = lv.id + 1;
            unlockedNewZone = true;
        }
    }
    saveProfile();
    playSfx(victory ? 'victory' : 'defeat');

    document.getElementById('end-title').textContent = victory ? `🏆 Zona ${lv.id} Completata!` : '💀 Base Distrutta';
    document.getElementById('end-subtitle').textContent = victory
        ? (unlockedNewZone ? `Hai sbloccato la Zona ${lv.id + 1}: ${LEVELS[lv.id].name}!` : `Hai superato tutti i 20 round di ${lv.name}!`)
        : `Round superati: ${completedRounds} / ${lv.waves}. Usa gli Ingranaggi raccolti per potenziare Ricerca e Mazzo!`;
    document.getElementById('end-stats').innerHTML = `
        <div class="insp-stat-box">🌊 Round: <strong>${completedRounds}/${lv.waves}</strong></div>
        <div class="insp-stat-box">👾 Nemici: <strong>${matchKills}</strong></div>
        <div class="insp-stat-box">❤️ HP Base: <strong>${hpRemain}/${hpMax}</strong></div>
        <div class="insp-stat-box">🪙 Monete: <strong>${game.coins}</strong></div>
    `;
    document.getElementById('end-rewards').innerHTML = rKeys > 0
        ? `Bottino Battaglia: +${rGears} ${inlineCurrSvg('gear')} Ingranaggi &bull; +${rKeys} ${inlineCurrSvg('key')} ${rKeys === 1 ? 'Chiave' : 'Chiavi'}`
        : `Bottino Battaglia: +${rGears} ${inlineCurrSvg('gear')} Ingranaggi`;

    const msNote = document.getElementById('end-milestones-note');
    if (game.newlyReachedMilestones.length > 0) {
        msNote.style.display = 'block';
        msNote.textContent = `🎁 Nuove casse traguardo riscattabili in Home: Round ${game.newlyReachedMilestones.join(', ')}!`;
    } else {
        msNote.style.display = 'none';
    }

    const nextBtn = document.getElementById('btn-end-next');
    const hasNext = victory && lv.id < LEVELS.length;
    nextBtn.style.display = hasNext ? 'inline-flex' : 'none';
    if (hasNext) nextBtn.onclick = () => startGame(lv.id + 1);
    document.getElementById('end-modal').classList.add('open');
}
