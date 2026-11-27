/* Calcolo Statistiche Torri, Base Centrale, Aure Faro Tattico e Sconti */
import { TIERS, TOWER_DEFS } from '../config/towers.js';
import { profile, game, getSkill } from '../core/state.js';

export function getBeaconBuffsForPad(targetPad) {
    let dmgBonus = 0;
    let rateBonus = 0;
    if (!targetPad) return { dmgBonus, rateBonus };
    for (const p of game.pads) {
        const bt = p.tower;
        if (!bt || bt.id !== 'beacon' || p === targetPad) continue;
        const tier = TIERS[Math.max(0, Math.min(4, bt.level - 1))];
        const cardLv = profile.cards.beacon?.level || 1;
        const cardMult = 1 + (cardLv - 1) * 0.15;
        const range = TOWER_DEFS.beacon.range * tier.rngMult * (p.bonus === 'rng' ? 1.2 : 1) * (1 + getSkill('towerRange') * 0.04);
        if (Math.hypot(targetPad.x - p.x, targetPad.y - p.y) <= range) {
            dmgBonus = Math.max(dmgBonus, TOWER_DEFS.beacon.buffDmg * (1 + (bt.level - 1) * 0.25) * cardMult);
            rateBonus = Math.max(rateBonus, TOWER_DEFS.beacon.buffRate * (1 + (bt.level - 1) * 0.22) * cardMult);
        }
    }
    return { dmgBonus, rateBonus };
}

export function getUpgradeDiscountMult() {
    return Math.max(0.65, 1 - getSkill('upgradeDisc') * 0.06);
}

export function getTowerStats(tower, pad, overrideLevel = null) {
    const def = TOWER_DEFS[tower.id];
    const lv = overrideLevel !== null ? overrideLevel : tower.level;
    const tier = TIERS[Math.max(0, Math.min(4, lv - 1))];
    const cardLv = (profile.cards[tower.id]?.level || 1);
    const cardMult = 1 + (cardLv - 1) * 0.15;
    const rangeSkillMult = 1 + getSkill('towerRange') * 0.04;
    const overchargeMult = 1 + getSkill('overcharge') * 0.08;
    const apexMult = 1 + getSkill('apexCore') * 0.10;
    const soldierHpSkillMult = 1 + getSkill('baseArmor') * 0.10;

    let dmg = def.dmg * tier.dmgMult * cardMult * apexMult;
    let rate = def.rate * tier.rateMult * overchargeMult;
    let range = def.range * tier.rngMult * rangeSkillMult;
    let crit = (def.crit || 0) + getSkill('critAll') * 0.05;
    let critMult = 1.65;
    let armorPen = def.armorPen || 0;

    if (pad?.bonus === 'dmg') dmg *= 1.25;
    if (pad?.bonus === 'spd') rate *= 1.20;
    if (pad?.bonus === 'rng') range *= 1.20;

    if (tower.id !== 'beacon' && tower.id !== 'generator') {
        const bBuff = getBeaconBuffsForPad(pad);
        if (bBuff.dmgBonus > 0) dmg *= (1 + bBuff.dmgBonus);
        if (bBuff.rateBonus > 0) rate *= (1 + bBuff.rateBonus);
    }

    if (tower.module === 'crit') { crit += 0.22; critMult += 0.35; }
    if (tower.module === 'pierce') { armorPen = Math.min(1, armorPen + 0.45); }
    if (tower.module === 'overclk') { rate *= 1.28; }

    return {
        dmg: Math.round(dmg),
        rate,
        range: Math.round(range),
        crit: Math.min(0.85, crit),
        critMult,
        armorPen,
        income: def.income ? Math.round(def.income * tier.dmgMult * cardMult * apexMult) : 0,
        soldierHp: def.soldierHp ? Math.round(def.soldierHp * tier.dmgMult * cardMult * soldierHpSkillMult) : 0,
        burnDps: def.burnDps ? Math.round(def.burnDps * tier.dmgMult * cardMult * apexMult) : 0,
        acidDps: def.acidDps ? Math.round(def.acidDps * tier.dmgMult * cardMult * apexMult) : 0,
        buffDmgPct: def.buffDmg ? Math.round(def.buffDmg * (1 + (lv - 1) * 0.25) * cardMult * 100) : 0,
        buffRatePct: def.buffRate ? Math.round(def.buffRate * (1 + (lv - 1) * 0.22) * cardMult * 100) : 0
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
        critMult: 1.7,
        armorPen: 0.20
    };
}
