/* Rendering Canvas 2D HiDPI, Camera, Proiezioni, Effetti Particellari e Grafica Torri */
import { TIERS, TOWER_DEFS, MODULES } from '../config/towers.js';
import { profile, game, canvas, ctx, getSkill } from '../core/state.js';
import { getTowerStats, getBaseStats } from './stats.js';

export function spawnShockwave(x, y, color, maxRadius, duration = 0.35) {
    if (!profile.settings.particles) return;
    game.shockwaves.push({ x, y, color, r: 6, maxR: maxRadius, life: duration, maxLife: duration });
}

export function spawnParticles(x, y, color, count) {
    if (!profile.settings.particles) return;
    for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 30 + Math.random() * 90;
        game.particles.push({
            x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
            color, life: 0.35 + Math.random() * 0.25, size: 2 + Math.random() * 2.5
        });
    }
}

let canvasSizeDirty = true;
export function markCanvasSizeDirty() { canvasSizeDirty = true; }

export function resizeCanvas(force = false) {
    if (!force && !canvasSizeDirty && canvas.width > 1 && canvas.height > 1) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.max(1, Math.floor(rect.width * dpr));
    const targetH = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
    }
    canvasSizeDirty = false;
}

export function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
        x: (sx - rect.width / 2 - game.cam.x) / game.cam.zoom,
        y: (sy - rect.height / 2 - game.cam.y) / game.cam.zoom
    };
}

export function findClosestPad(wx, wy, maxDist = 34) {
    let best = null, bestD = maxDist;
    for (const p of game.pads) {
        const d = Math.hypot(wx - p.x, wy - p.y);
        if (d <= bestD) { bestD = d; best = p; }
    }
    return best;
}

export function drawPolygon(cx, cy, sides, r, rot = 0) {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
        const a = rot + (i * Math.PI * 2) / sides;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
}

export function drawStarsBelow(x, y, level) {
    const tier = TIERS[Math.max(0, Math.min(4, (level || 1) - 1))];
    ctx.save();
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.fillText(tier.stars, x + 1, y + 1);
    ctx.fillStyle = tier.color;
    ctx.fillText(tier.stars, x, y);
    ctx.restore();
}

export function drawTowerGraphic(x, y, tower, alpha = 1) {
    const tier = TIERS[Math.max(0, Math.min(4, (tower.level || 1) - 1))];
    const recoil = (tower.recoil || 0) * 4;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);

    if (alpha === 1 && (tower.level || 1) >= 4) {
        ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2);
        ctx.fillStyle = tower.level === 5 ? 'rgba(232, 121, 249, 0.16)' : 'rgba(56, 189, 248, 0.13)';
        ctx.fill();
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath(); ctx.ellipse(2, 6, 19, 14, 0, 0, Math.PI * 2); ctx.fill();

    drawPolygon(0, 0, 8, 17, Math.PI / 8);
    ctx.fillStyle = '#1e293b'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = tier.color; ctx.stroke();

    if (tower.id === 'cannon') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#60a5fa'; ctx.fillRect(-4 - recoil, -5, 22, 10);
        ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fillStyle = '#3b82f6'; ctx.fill();
    } else if (tower.id === 'gatling') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-2 - recoil, -7, 21, 4); ctx.fillRect(-2 - recoil, 3, 21, 4);
        ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fillStyle = '#d97706'; ctx.fill();
    } else if (tower.id === 'frost') {
        ctx.rotate(tower.spin || 0);
        drawPolygon(0, 0, 6, 11, 0); ctx.fillStyle = '#38bdf8'; ctx.fill();
        drawPolygon(0, 0, 3, 7, Math.PI / 6); ctx.fillStyle = '#e0f2fe'; ctx.fill();
    } else if (tower.id === 'generator') {
        const dur = tower.cycleDur || 4;
        const prog = tower.cd !== undefined ? Math.max(0, Math.min(1, 1 - tower.cd / dur)) : 0.5;
        ctx.beginPath(); ctx.arc(0, 0, 12, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3.5; ctx.stroke();
        ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    } else if (tower.id === 'barracks') {
        ctx.fillStyle = '#7c3aed'; ctx.fillRect(-10, -10, 20, 20);
        ctx.fillStyle = '#c4b5fd';
        ctx.fillRect(-11, -11, 6, 5); ctx.fillRect(5, -11, 6, 5);
        ctx.fillRect(-11, 6, 6, 5); ctx.fillRect(5, 6, 6, 5);
    } else if (tower.id === 'mortar') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#9a3412'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fb923c'; ctx.fillRect(-2 - recoil, -7, 17, 14);
    } else if (tower.id === 'toxic') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#3f6212'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#84cc16'; ctx.fillRect(2 - recoil, -4, 15, 8);
        ctx.fillStyle = '#d9f99d'; ctx.beginPath(); ctx.arc(-2, 0, 4.5, 0, Math.PI * 2); ctx.fill();
    } else if (tower.id === 'inferno') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#dc2626'; drawPolygon(0, 0, 5, 11, 0); ctx.fill();
        ctx.fillStyle = '#fca5a5'; ctx.fillRect(4 - recoil, -4, 14, 8);
    } else if (tower.id === 'tesla') {
        ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fillStyle = '#cffafe'; ctx.fill();
    } else if (tower.id === 'beacon') {
        ctx.rotate(tower.spin || 0);
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
        drawPolygon(0, 0, 4, 9, 0); ctx.fillStyle = '#f59e0b'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fillStyle = '#fffbeb'; ctx.fill();
    } else if (tower.id === 'prism') {
        ctx.rotate(-(tower.spin || 0));
        drawPolygon(0, 0, 4, 13, 0); ctx.fillStyle = '#e879f9'; ctx.fill();
        drawPolygon(0, 0, 4, 7, Math.PI / 4); ctx.fillStyle = '#fdf4ff'; ctx.fill();
    } else if (tower.id === 'sniper') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#93c5fd'; ctx.fillRect(0 - recoil * 1.4, -2.5, 24, 5);
        ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(6, -6, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (tower.id === 'flamethrower') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#9a3412'; ctx.fillRect(-10, -8, 16, 16);
        ctx.fillStyle = '#fb923c'; ctx.fillRect(4 - recoil, -5, 13, 10);
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(16 - recoil, 0, 3.5, 0, Math.PI * 2); ctx.fill();
    } else if (tower.id === 'emp') {
        ctx.rotate(tower.spin || 0);
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.setLineDash([5, 3]); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fillStyle = '#0369a1'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fillStyle = '#fde047'; ctx.fill();
    } else if (tower.id === 'missile') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#881337'; ctx.fillRect(-10, -10, 20, 20);
        ctx.fillStyle = '#fb7185'; ctx.fillRect(-4 - recoil, -8, 16, 6); ctx.fillRect(-4 - recoil, 2, 16, 6);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(10 - recoil, -7, 3, 4); ctx.fillRect(10 - recoil, 3, 3, 4);
    } else if (tower.id === 'cryobeam') {
        ctx.rotate(tower.angle || 0);
        drawPolygon(0, 0, 6, 11, 0); ctx.fillStyle = '#0891b2'; ctx.fill();
        ctx.fillStyle = '#67e8f9'; ctx.fillRect(2 - recoil, -3, 17, 6);
        ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fillStyle = '#ecfeff'; ctx.fill();
    } else if (tower.id === 'railgun') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(-2, 0, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0284c7'; ctx.fillRect(-4 - recoil, -8, 25, 4); ctx.fillRect(-4 - recoil, 4, 25, 4);
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(-2 - recoil, -1.8, 22, 3.6);
    } else if (tower.id === 'orbital') {
        ctx.rotate(tower.angle || 0);
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = '#fb7185'; ctx.fillRect(-3 - recoil, -3, 21, 6);
        ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fillStyle = '#fff1f2'; ctx.fill();
    }
    ctx.restore();

    if (alpha === 1 && tower.module && tower.module !== 'none') {
        const mod = MODULES[tower.module];
        if (mod) {
            ctx.save();
            ctx.beginPath(); ctx.arc(x + 14, y - 14, 5, 0, Math.PI * 2);
            ctx.fillStyle = mod.color; ctx.fill();
            ctx.strokeStyle = '#0b1120'; ctx.lineWidth = 1.5; ctx.stroke();
            ctx.restore();
        }
    }

    if (alpha === 1) drawStarsBelow(x, y + 29, tower.level);
}

export function drawGame() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const theme = game.level.theme;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.save();
    ctx.translate(rect.width / 2 + game.cam.x, rect.height / 2 + game.cam.y);
    ctx.scale(game.cam.zoom, game.cam.zoom);

    // Bagliore radiale tematico
    const bgGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, 500);
    bgGrad.addColorStop(0, theme.glow);
    bgGrad.addColorStop(0.7, 'rgba(0,0,0,0)');
    bgGrad.addColorStop(1, 'rgba(239, 68, 68, 0.06)');
    ctx.fillStyle = bgGrad;
    ctx.beginPath(); ctx.arc(0, 0, 500, 0, Math.PI * 2); ctx.fill();

    // Decorazione tematica sottile sul terreno (rune arcane / anello gravitazionale)
    if (theme.weather === 'arcane' || theme.weather === 'void') {
        ctx.save();
        ctx.rotate(performance.now() * 0.00025);
        ctx.strokeStyle = theme.ring;
        ctx.lineWidth = 1.4;
        drawPolygon(0, 0, theme.weather === 'arcane' ? 6 : 8, 305, 0);
        ctx.stroke();
        ctx.restore();
    }

    // Griglia tattica estesa + anelli radar 360°
    if (profile.settings.grid) {
        ctx.strokeStyle = theme.grid;
        ctx.lineWidth = 1;
        for (let g = -900; g <= 900; g += 50) {
            ctx.beginPath(); ctx.moveTo(g, -900); ctx.lineTo(g, 900); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-900, g); ctx.lineTo(900, g); ctx.stroke();
        }
        for (const r of [140, 260, 390, 520]) {
            ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.strokeStyle = r === 520 ? 'rgba(248, 113, 113, 0.14)' : theme.ring;
            ctx.stroke();
        }
    }

    // Perimetro di spawn
    ctx.save();
    ctx.setLineDash([8, 10]);
    ctx.beginPath(); ctx.arc(0, 0, 470, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Linee aura Faro Tattico verso torri alleate potenziate
    for (const bp of game.pads) {
        if (bp.tower?.id !== 'beacon') continue;
        const bRange = getTowerStats(bp.tower, bp).range;
        ctx.save();
        ctx.beginPath(); ctx.arc(bp.x, bp.y, bRange, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.05)'; ctx.fill();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.22)'; ctx.lineWidth = 1; ctx.stroke();
        for (const tp of game.pads) {
            if (!tp.tower || tp === bp || tp.tower.id === 'beacon' || tp.tower.id === 'generator') continue;
            if (Math.hypot(tp.x - bp.x, tp.y - bp.y) <= bRange) {
                ctx.beginPath(); ctx.moveTo(bp.x, bp.y); ctx.lineTo(tp.x, tp.y);
                ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.stroke();
            }
        }
        ctx.restore();
    }

    // Gittata oggetto ispezionato
    if (game.inspected) {
        let rx = 0, ry = 0, rr = 0;
        if (game.inspected.type === 'base') rr = getBaseStats().range;
        else if (game.inspected.type === 'pad' && game.inspected.pad.tower) {
            rx = game.inspected.pad.x; ry = game.inspected.pad.y;
            rr = getTowerStats(game.inspected.pad.tower, game.inspected.pad).range;
        }
        if (rr > 0) {
            ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.09)'; ctx.fill();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
        }
    }

    const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.006);

    // Piazzole fisse
    for (const pad of game.pads) {
        const isSel = game.inspected?.type === 'pad' && game.inspected.pad === pad;
        const isHov = game.hoverPad === pad;
        const bonusColor = pad.bonus === 'spd' ? '#fbbf24' : (pad.bonus === 'dmg' ? '#f87171' : (pad.bonus === 'rng' ? '#38bdf8' : null));
        const bonusLbl = pad.bonus === 'spd' ? '+20% VEL' : (pad.bonus === 'dmg' ? '+25% DMG' : (pad.bonus === 'rng' ? '+20% RNG' : ''));

        ctx.save();
        ctx.beginPath(); ctx.arc(pad.x, pad.y, 24, 0, Math.PI * 2);

        if (!pad.unlocked) {
            ctx.fillStyle = isHov && game.coins >= pad.unlockCost ? 'rgba(30, 41, 59, 0.9)' : 'rgba(15, 23, 42, 0.72)';
            ctx.fill();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = game.coins >= pad.unlockCost ? '#fbbf24' : '#475569';
            ctx.lineWidth = isHov ? 2.6 : 2;
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = game.coins >= pad.unlockCost ? '#fbbf24' : '#94a3b8';
            ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('🔒', pad.x, pad.y - 1);
            ctx.font = 'bold 10px sans-serif';
            ctx.fillText(`${pad.unlockCost}🪙`, pad.x, pad.y + 13);
            if (bonusLbl) {
                ctx.fillStyle = bonusColor;
                ctx.font = 'bold 8.5px sans-serif';
                ctx.fillText(bonusLbl, pad.x, pad.y + 34);
            }
        } else {
            ctx.fillStyle = pad.tower ? 'rgba(15, 23, 42, 0.9)' : 'rgba(30, 41, 59, 0.78)';
            ctx.fill();
            let bColor = bonusColor || '#334155';
            if (!pad.tower && game.selectedCard) bColor = `rgba(52, 211, 153, ${0.45 + pulse * 0.55})`;
            if (isSel) bColor = '#ffffff';
            ctx.strokeStyle = bColor; ctx.lineWidth = isSel ? 3 : (isHov ? 2.6 : 2); ctx.stroke();
            if (!pad.tower && bonusLbl) {
                ctx.fillStyle = bonusColor;
                ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
                ctx.fillText(bonusLbl, pad.x, pad.y + 3);
            }
        }
        ctx.restore();

        if (pad.tower) {
            drawTowerGraphic(pad.x, pad.y, pad.tower, 1);
            if (pad.tower.soldiers) {
                for (const s of pad.tower.soldiers) {
                    if (s.hp <= 0) continue;
                    ctx.beginPath(); ctx.arc(s.x, s.y, 7, 0, Math.PI * 2);
                    ctx.fillStyle = '#c4b5fd'; ctx.fill();
                    ctx.strokeStyle = '#5b21b6'; ctx.lineWidth = 2; ctx.stroke();
                    ctx.fillStyle = '#0f172a'; ctx.fillRect(s.x - 8, s.y - 12, 16, 3);
                    ctx.fillStyle = '#34d399'; ctx.fillRect(s.x - 8, s.y - 12, 16 * Math.max(0, s.hp / s.maxHp), 3);
                }
            }
        }
    }

    // Anteprima piazzamento su hover
    if (game.selectedCard && game.hoverPad && game.hoverPad.unlocked && !game.hoverPad.tower) {
        const def = TOWER_DEFS[game.selectedCard];
        const previewRange = def.range * (game.hoverPad.bonus === 'rng' ? 1.2 : 1) * (1 + getSkill('towerRange') * 0.04);
        const canAfford = game.coins >= def.cost;
        ctx.beginPath(); ctx.arc(game.hoverPad.x, game.hoverPad.y, previewRange, 0, Math.PI * 2);
        ctx.fillStyle = canAfford ? 'rgba(52, 211, 153, 0.10)' : 'rgba(248, 113, 113, 0.10)'; ctx.fill();
        ctx.strokeStyle = canAfford ? 'rgba(52, 211, 153, 0.55)' : 'rgba(248, 113, 113, 0.55)'; ctx.stroke();
        drawTowerGraphic(game.hoverPad.x, game.hoverPad.y, { id: def.id, level: 1, angle: 0 }, 0.65);
    }

    // Base Centrale Ottagonale
    const bTier = TIERS[game.base.level - 1];
    ctx.save();
    if (game.inspected?.type === 'base') {
        ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(3, 8, 36, 28, 0, 0, Math.PI * 2); ctx.fill();
    drawPolygon(0, 0, 8, 33, Math.PI / 8);
    ctx.fillStyle = '#1e293b'; ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = bTier.color; ctx.stroke();
    ctx.rotate(game.base.angle);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(-4 - game.base.recoil * 5, -6, 30, 12);
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fillStyle = '#0284c7'; ctx.fill();
    if (game.base.shield > 0) {
        ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.78)'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
    drawStarsBelow(0, 45, game.base.level);

    // Onde d'urto & Colpi Orbitali
    for (const sw of game.shockwaves) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife) * 0.72;
        ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color; ctx.lineWidth = 2.5; ctx.stroke();
        ctx.restore();
    }
    for (const os of game.orbitalStrikes) {
        const a = Math.max(0, os.life / os.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = os.color;
        ctx.lineWidth = 6 * a;
        ctx.beginPath(); ctx.moveTo(os.x, os.y - 420); ctx.lineTo(os.x, os.y); ctx.stroke();
        ctx.strokeStyle = '#fff1f2';
        ctx.lineWidth = 2.5 * a;
        ctx.beginPath(); ctx.moveTo(os.x, os.y - 420); ctx.lineTo(os.x, os.y); ctx.stroke();
        ctx.restore();
    }

    // Nemici tematici (sagome + scudi + medico + stun + status)
    for (const e of game.enemies) {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath(); ctx.ellipse(2, 5, e.radius, e.radius * 0.7, 0, 0, Math.PI * 2); ctx.fill();

        const sh = e.def.shape;
        if (sh === 'tri') {
            ctx.rotate(Math.atan2(-e.y, -e.x));
            drawPolygon(0, 0, 3, e.radius + 2, 0);
        } else if (sh === 'diamond') {
            ctx.rotate(Math.atan2(-e.y, -e.x));
            drawPolygon(0, 0, 4, e.radius + 1, 0);
        } else if (sh === 'hex') {
            drawPolygon(0, 0, 6, e.radius, 0);
        } else if (sh === 'oct') {
            drawPolygon(0, 0, 8, e.radius, Math.PI / 8);
        } else {
            ctx.beginPath(); ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
        }
        ctx.fillStyle = e.slowTimer > 0 ? '#38bdf8' : e.color;
        ctx.fill();
        ctx.lineWidth = (e.burnTimer > 0 || e.acidTimer > 0 || e.stunTimer > 0) ? 2.5 : 1.5;
        ctx.strokeStyle = e.stunTimer > 0 ? '#fde047' : (e.acidTimer > 0 ? '#a3e635' : (e.burnTimer > 0 ? '#fb923c' : '#0f172a'));
        ctx.stroke();

        // Croce verde per nemici Medici
        if (e.def.healAura) {
            ctx.strokeStyle = '#ecfdf5';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-4, 0); ctx.lineTo(4, 0);
            ctx.moveTo(0, -4); ctx.lineTo(0, 4);
            ctx.stroke();
        }

        // Scudo energetico blu se presente
        if (e.shield > 0) {
            ctx.beginPath(); ctx.arc(0, 0, e.radius + 4, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(103, 232, 249, 0.85)'; ctx.lineWidth = 2; ctx.stroke();
        }

        // Barra HP + barra Scudo
        const bw = e.radius * 2.25;
        ctx.fillStyle = '#0f172a'; ctx.fillRect(-bw / 2, -e.radius - 10, bw, 4);
        ctx.fillStyle = e.isBoss ? '#e879f9' : '#22c55e';
        ctx.fillRect(-bw / 2, -e.radius - 10, bw * Math.max(0, e.hp / e.maxHp), 4);
        if (e.maxShield > 0 && e.shield > 0) {
            ctx.fillStyle = '#67e8f9';
            ctx.fillRect(-bw / 2, -e.radius - 14, bw * Math.max(0, e.shield / e.maxShield), 2.5);
        }
        ctx.restore();
    }

    // Proiettili & Fulmini / Raggi Laser
    for (const p of game.projectiles) {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color; ctx.fill();
    }
    for (const a of game.lightningArcs) {
        ctx.beginPath(); ctx.moveTo(a.x1, a.y1);
        if (a.straight) {
            ctx.lineTo(a.x2, a.y2);
        } else {
            const mx = (a.x1 + a.x2) / 2 + (Math.random() - 0.5) * 14;
            const my = (a.y1 + a.y2) / 2 + (Math.random() - 0.5) * 14;
            ctx.lineTo(mx, my); ctx.lineTo(a.x2, a.y2);
        }
        ctx.strokeStyle = a.color; ctx.lineWidth = a.thick ? 3.8 : 2; ctx.stroke();
    }

    // Meteo ambientale leggero
    if (profile.settings.particles) {
        ctx.fillStyle = theme.accent;
        for (const m of game.weatherMotes) {
            ctx.globalAlpha = 0.22;
            ctx.beginPath(); ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    // Particelle & Testi fluttuanti
    for (const p of game.particles) {
        ctx.globalAlpha = Math.max(0, p.life * 2);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    for (const f of game.floatTexts) {
        ctx.globalAlpha = Math.max(0, f.life * 1.4);
        ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (game.paused && !document.getElementById('pause-modal').classList.contains('open')) {
        ctx.save();
        ctx.fillStyle = 'rgba(11, 17, 32, 0.48)';
        ctx.fillRect(0, 0, rect.width, rect.height);
        ctx.fillStyle = '#f8fafc'; ctx.font = '800 22px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('⏸️ IN PAUSA', rect.width / 2, rect.height / 2 - 6);
        ctx.fillStyle = '#94a3b8'; ctx.font = '600 13px system-ui, sans-serif';
        ctx.fillText('Puoi piazzare e potenziare torri anche in pausa', rect.width / 2, rect.height / 2 + 18);
        ctx.restore();
    }
}
