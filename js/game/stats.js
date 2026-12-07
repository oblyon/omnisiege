/* Calcolo Statistiche Torri (Lv.1-25 Carte, Moduli per Arma, 24 Skill, Aure Faro & Generatore) */
import { TIERS, TOWER_DEFS, MODULES, getCardStatMult } from '../config/towers.js';
import { profile, game, getSkill } from '../core/state.js';

export function getBeaconBuffsForPad(targetPad) {
    let dmgBonus = 0;
    let rateBonus = 0;
    let critBonus = 0;
    if (!targetPad) return { dmgBonus, rateBonus, critBonus };
    const elemRadMult = 1 + getSkill('elemRadius') * 0.08;
    for (const p of game.pads) {
        const bt = p.tower;
        if (!bt || p === targetPad) continue;
        if (bt.id === 'beacon' || bt.id === 'chronos') {
            const bDef = TOWER_DEFS[bt.id];
            const tier = TIERS[Math.max(0, Math.min(4, bt.level - 1))];
            const cardLv = profile.cards[bt.id]?.level || 1;
            const cardMult = getCardStatMult(cardLv);
            const wideMult = bt.module === 'sup_wide' ? 1.32 : 1;
            const range = bDef.range * tier.rngMult * (p.bonus === 'rng' ? 1.2 : 1) * (1 + getSkill('towerRange') * 0.04) * wideMult * elemRadMult;
            if (Math.hypot(targetPad.x - p.x, targetPad.y - p.y) <= range) {
                const ampD = bt.module === 'sup_amp' ? 0.12 : 0;
                const ampR = bt.module === 'sup_amp' ? 0.10 : 0;
                dmgBonus = Math.max(dmgBonus, (bDef.buffDmg + ampD) * (1 + (bt.level - 1) * 0.25) * cardMult);
                rateBonus = Math.max(rateBonus, (bDef.buffRate + ampR) * (1 + (bt.level - 1) * 0.22) * cardMult);
                if (bt.module === 'sup_crit') critBonus = Math.max(critBonus, 0.15);
            }
        } else if (bt.id === 'generator' && bt.module === 'eco_boost') {
            if (Math.hypot(targetPad.x - p.x, targetPad.y - p.y) <= 160 * elemRadMult) {
                rateBonus = Math.max(rateBonus, 0.14);
            }
        }
    }
    return { dmgBonus, rateBonus, critBonus };
}

export function getUpgradeDiscountMult() {
    return Math.max(0.60, 1 - getSkill('upgradeDisc') * 0.06);
}

export function getModuleDiscountMult() {
    return Math.max(0.50, 1 - getSkill('moduleDisc') * 0.09);
}

export function getTowerStats(tower, pad, overrideLevel = null) {
    const def = TOWER_DEFS[tower.id];
    const lv = overrideLevel !== null ? overrideLevel : tower.level;
    const tier = TIERS[Math.max(0, Math.min(4, lv - 1))];
    const cardLv = profile.cards[tower.id]?.level || 1;
    const cardMult = getCardStatMult(cardLv);

    const rangeSkillMult = 1 + getSkill('towerRange') * 0.04;
    const overchargeMult = 1 + getSkill('overcharge') * 0.08;
    const apexMult = 1 + getSkill('apexCore') * 0.10;
    const isElem = ['fire', 'electro', 'cryo', 'toxic', 'arcane'].includes(def.weaponType);
    const elemDmgMult = isElem ? (1 + getSkill('elemMastery') * 0.08) : 1;
    const electroSkillMult = def.weaponType === 'electro' ? (1 + getSkill('chainAmp') * 0.12) : 1;
    const soldierHpSkillMult = 1 + getSkill('soldierPower') * 0.16;
    const soldierDmgSkillMult = tower.id === 'barracks' ? (1 + getSkill('soldierPower') * 0.14) : 1;
    const dotAmpMult = 1 + getSkill('fireAmp') * 0.14;
    const dotDurMult = 1 + getSkill('fireAmp') * 0.12;
    const elemRadMult = 1 + getSkill('elemRadius') * 0.08;

    let dmg = def.dmg * tier.dmgMult * cardMult * apexMult * elemDmgMult * electroSkillMult * soldierDmgSkillMult;
    let rate = def.rate * tier.rateMult * overchargeMult;
    let range = def.range * tier.rngMult * rangeSkillMult;
    let crit = (def.crit || 0) + getSkill('critAll') * 0.05;
    let critMult = 1.65 + getSkill('critDmg') * 0.14;
    let armorPen = (def.armorPen || 0) + (def.dmgType === 'physical' ? getSkill('armorBreak') * 0.07 : 0);

    let splash = (def.splash || 0) * elemRadMult;
    let coneRadius = (def.coneRadius || 0) * elemRadMult;
    let chain = (def.chain || 0) + (def.weaponType === 'electro' ? Math.ceil(getSkill('elemSurge') / 2) : 0);
    let chainRange = 135 * elemRadMult;
    let slow = def.slow ? Math.min(0.80, def.slow * (1 + getSkill('chainAmp') * 0.10)) : 0;
    let slowDur = (def.slowDur || 0);
    let brittleBonus = def.brittleBonus || 0;
    let stunDur = def.stunDur || 0;
    let shieldMult = (def.shieldMult || 1) + getSkill('elemSurge') * 0.10;
    let burnDps = def.burnDps ? def.burnDps * tier.dmgMult * cardMult * apexMult * elemDmgMult * dotAmpMult : 0;
    let burnDur = (def.burnDur || 0) * dotDurMult;
    let burnExplode = false;
    let burnShred = 0;
    let acidDps = def.acidDps ? def.acidDps * tier.dmgMult * cardMult * apexMult * elemDmgMult * dotAmpMult : 0;
    let acidDur = (def.acidDur || 0) * dotDurMult;
    let armorShred = def.armorShred || 0;
    let clusterBombs = 0;
    let splitBeam = false;
    let income = def.income ? def.income * tier.dmgMult * cardMult * apexMult : 0;
    let soldierHp = def.soldierHp ? def.soldierHp * tier.dmgMult * cardMult * soldierHpSkillMult : 0;
    let soldierCount = 2;
    let soldierRespawnMult = 1;
    let soldierRegenMult = 1;
    let droneCount = def.droneCount || 0;
    let droneSpeedMult = 1;
    let pierceCount = def.pierceCount || 0;

    if (pad?.bonus === 'dmg') dmg *= 1.25;
    if (pad?.bonus === 'spd') rate *= 1.20;
    if (pad?.bonus === 'rng') range *= 1.20;

    if (tower.id !== 'beacon' && tower.id !== 'generator') {
        const bBuff = getBeaconBuffsForPad(pad);
        if (bBuff.dmgBonus > 0) dmg *= (1 + bBuff.dmgBonus);
        if (bBuff.rateBonus > 0) rate *= (1 + bBuff.rateBonus);
        if (bBuff.critBonus > 0) crit += bBuff.critBonus;
    }

    // Applicazione Moduli Personalizzati per Torretta (mappati su effect + bonus Lab modulePower)
    const rawMod = MODULES[tower.module];
    const mod = rawMod?.effect || tower.module;
    const modLabMult = 1 + getSkill('modulePower') * 0.06;
    if (mod === 'std_dmg') { dmg *= (1 + 0.28 * modLabMult); armorPen += 0.25; }
    else if (mod === 'std_spd' || mod === 'overclk') { rate *= (1 + 0.30 * modLabMult); }
    else if (mod === 'std_rng') { range *= (1 + 0.24 * modLabMult); crit += 0.18; }
    else if (mod === 'fire_napalm') { burnDps *= (1 + 0.65 * modLabMult); burnDur += 1.8; }
    else if (mod === 'fire_nova') { burnExplode = true; burnDps *= 1.15; }
    else if (mod === 'fire_melt') { dmg *= (1 + 0.28 * modLabMult); burnShred = 0.35; }
    else if (mod === 'elec_chain') { chain += 3; chainRange += 40; }
    else if (mod === 'elec_volt') { dmg *= (1 + 0.28 * modLabMult); stunDur = Math.max(stunDur, 0.35); }
    else if (mod === 'elec_coil') { rate *= (1 + 0.28 * modLabMult); range *= 1.20; }
    else if (mod === 'cryo_deep') { slow = Math.min(0.84, slow + 0.18); slowDur += 1.6; }
    else if (mod === 'cryo_shatter') { brittleBonus = Math.max(brittleBonus, 0.25 * modLabMult); }
    else if (mod === 'cryo_storm') { splash = Math.max(splash, 68 * elemRadMult); range *= 1.20; }
    else if (mod === 'exp_blast') { splash *= 1.35; dmg *= (1 + 0.24 * modLabMult); }
    else if (mod === 'exp_cluster') { clusterBombs = 3; }
    else if (mod === 'exp_reload') { rate *= (1 + 0.30 * modLabMult); range *= 1.15; }
    else if (mod === 'tox_corrode') { armorShred = Math.max(armorShred, 0.55); dmg *= (1 + 0.30 * modLabMult); }
    else if (mod === 'tox_cloud') { splash = Math.max(splash, 70 * elemRadMult); }
    else if (mod === 'tox_virulent') { acidDps *= (1 + 0.65 * modLabMult); acidDur += 2.0; }
    else if (mod === 'arc_focus') { dmg *= (1 + 0.32 * modLabMult); crit += 0.20; }
    else if (mod === 'arc_split') { splitBeam = true; }
    else if (mod === 'arc_over') { rate *= (1 + 0.26 * modLabMult); range *= 1.20; }
    else if (mod === 'bar_armor') { soldierHp *= (1 + 0.55 * modLabMult); soldierRegenMult = 2.0; }
    else if (mod === 'bar_blade') { dmg *= (1 + 0.45 * modLabMult); armorPen += 0.35; }
    else if (mod === 'bar_squad') { soldierCount = 3; soldierRespawnMult = 0.65; }
    else if (mod === 'eco_turbo') { income *= (1 + 0.38 * modLabMult); }
    else if (mod === 'eco_fast') { rate *= (1 + 0.33 * modLabMult); }
    else if (mod === 'sup_wide') { range *= (1 + 0.32 * modLabMult); }
    else if (mod === 'drn_swarm') { droneCount += 1; }
    else if (mod === 'drn_laser') { dmg *= (1 + 0.32 * modLabMult); armorPen += 0.30; }
    else if (mod === 'drn_speed') { rate *= (1 + 0.35 * modLabMult); droneSpeedMult = 1.35; }
    else if (mod === 'crit') { crit += 0.22; critMult += 0.35; }
    else if (mod === 'pierce') { armorPen += 0.45; }

    const ampD = ((tower.id === 'beacon' || tower.id === 'chronos') && mod === 'sup_amp') ? 0.12 : 0;
    const ampR = ((tower.id === 'beacon' || tower.id === 'chronos') && mod === 'sup_amp') ? 0.10 : 0;

    return {
        dmg: Math.round(dmg),
        rate,
        range: Math.round(range),
        crit: Math.min(0.88, crit),
        critMult,
        armorPen: Math.min(1, armorPen),
        splash: Math.round(splash),
        coneRadius: Math.round(coneRadius),
        chain,
        chainRange: Math.round(chainRange),
        slow,
        slowDur,
        brittleBonus,
        stunDur,
        shieldMult,
        burnDps: Math.round(burnDps),
        burnDur,
        burnExplode,
        burnShred,
        acidDps: Math.round(acidDps),
        acidDur,
        armorShred,
        clusterBombs,
        splitBeam,
        droneCount,
        droneSpeedMult,
        pierceCount,
        income: Math.round(income),
        soldierHp: Math.round(soldierHp),
        soldierCount,
        soldierRespawnMult,
        soldierRegenMult,
        buffDmgPct: def.buffDmg ? Math.round((def.buffDmg + ampD) * (1 + (lv - 1) * 0.25) * cardMult * 100) : 0,
        buffRatePct: def.buffRate ? Math.round((def.buffRate + ampR) * (1 + (lv - 1) * 0.22) * cardMult * 100) : 0
    };
}

export function getBaseStats(overrideLevel = null) {
    const lv = overrideLevel !== null ? overrideLevel : game.base.level;
    const tier = TIERS[Math.max(0, Math.min(4, lv - 1))];
    const apexMult = 1 + getSkill('apexCore') * 0.10;
    const overchargeMult = 1 + getSkill('overcharge') * 0.08;
    return {
        dmg: Math.round(game.base.baseDmg * tier.dmgMult * apexMult),
        rate: game.base.baseRate * tier.rateMult * overchargeMult,
        range: Math.round(game.base.baseRange * tier.rngMult * (1 + getSkill('towerRange') * 0.04)),
        crit: 0.10 + getSkill('critAll') * 0.05,
        critMult: 1.7 + getSkill('critDmg') * 0.14,
        armorPen: Math.min(1, 0.20 + getSkill('armorBreak') * 0.07)
    };
}
