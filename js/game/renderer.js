/* Rendering Canvas 2D HiDPI, Camera, Proiezioni, Effetti Particellari e Grafica Torri */
import { TIERS, TOWER_DEFS, MODULES } from '../config/towers.js';
import { profile, game, canvas, ctx, getLabBonuses } from '../core/state.js';
import { getTowerStats, getBaseStats } from './stats.js';
import { getBiomeCanvas, drawBiomeAbyssParallax, drawBaseCloudRing } from './biomes.js';
import { drawEnemySprite } from '../assets/enemy-sprites.js';

export function spawnShockwave(x, y, color, maxRadius, duration = 0.35) {
    if (!profile.settings.particles) return;
    game.shockwaves.push({ x, y, color, r: 6, maxR: maxRadius, life: duration, maxLife: duration });
}

export function triggerScreenShake(mag = 5, dur = 0.22) {
    if (game.lowQuality) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    game.shakeMag = Math.max(game.shakeMag || 0, mag);
    game.shakeTime = Math.max(game.shakeTime || 0, dur);
}

export function spawnParticles(x, y, color, count) {
    if (!profile.settings.particles) return;
    const isLow = Boolean(game.lowQuality) || (window.innerWidth <= 600);
    const maxP = isLow ? 250 : 600;
    if (game.particles.length >= maxP) return;
    if (game.lowQuality) count = Math.max(1, Math.ceil(count * 0.5));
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
    const lv = Math.max(1, Math.min(5, tower.level || 1));
    const tier = TIERS[lv - 1];
    const recoil = (tower.recoil || 0) * 4;
    const now = performance.now();
    const baseR = lv >= 5 ? 19.6 : (lv >= 4 ? 19.0 : (lv >= 3 ? 18.4 : (lv >= 2 ? 18.0 : 17.6)));
    const extrudeH = lv >= 5 ? 8.2 : (lv >= 4 ? 7.5 : (lv >= 3 ? 6.8 : 6.2));
    // Solleva la torretta di ~extrudeH*0.85 cosi il piedistallo 2.5D resta centrato dentro il pad ottagonale
    const liftY = extrudeH * 0.85;
    // Centro geometrico reale della torretta sul pad (usato per ancorare aura e anello 5★ esattamente al centro!)
    const ringCenterY = liftY - 1.6;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y - liftY);

    // --- EVOLUZIONE SKIN PER STAR TIER (3★ Aura, 4★ Glow+Schegge, 5★ Corona Ascended CENTRATA) ---
    if (alpha === 1 && lv >= 3) {
        const pulse = 0.5 + 0.5 * Math.sin(now * 0.005);
        const auraR = lv === 5 ? 27.5 : (lv === 4 ? 24.5 : 21.5);
        const auraGrad = ctx.createRadialGradient(0, ringCenterY, 8, 0, ringCenterY, auraR);
        if (lv === 5) {
            auraGrad.addColorStop(0, 'rgba(232, 121, 249, 0.36)');
            auraGrad.addColorStop(0.55, 'rgba(250, 204, 21, 0.18)');
            auraGrad.addColorStop(1, 'rgba(232, 121, 249, 0)');
        } else if (lv === 4) {
            auraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
            auraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        } else {
            auraGrad.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
            auraGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        }
        ctx.fillStyle = auraGrad;
        ctx.beginPath(); ctx.arc(0, ringCenterY, auraR, 0, Math.PI * 2); ctx.fill();

        // 5★ Corona energetica rotante perfettamente centrata sul pivot della torretta
        if (lv === 5) {
            ctx.save();
            ctx.translate(0, ringCenterY);
            ctx.rotate(now * 0.0018);
            ctx.strokeStyle = `rgba(240, 171, 252, ${0.60 + pulse * 0.30})`;
            ctx.lineWidth = 1.8;
            ctx.setLineDash([7, 4]);
            ctx.beginPath(); ctx.arc(0, 0, 23.8, 0, Math.PI * 2); ctx.stroke();
            ctx.rotate(-now * 0.0032);
            ctx.strokeStyle = `rgba(253, 224, 71, ${0.48 + pulse * 0.28})`;
            ctx.lineWidth = 1.2;
            ctx.setLineDash([4, 6]);
            ctx.beginPath(); ctx.arc(0, 0, 20.6, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
        }
    }

    // --- SEMI-2.5D OMBRA A TERRA + PIEDISTALLO OTTAGONALE ESTRUSO (EVOLUZIONE BASE 1★→5★) ---
    ctx.fillStyle = 'rgba(2, 6, 23, 0.58)';
    ctx.beginPath(); ctx.ellipse(2, extrudeH + 3.5, baseR + 2.8, 13.8, 0, 0, Math.PI * 2); ctx.fill();

    // 3★+ 4 Stabilizzatori idraulici/meccanici angolari sul piedistallo + condotti luminosi
    if (lv >= 3) {
        for (let s = 0; s < 4; s++) {
            const sa = Math.PI / 4 + (s * Math.PI) / 2;
            const sx = Math.cos(sa) * (baseR + 1.4);
            const sy = Math.sin(sa) * (baseR + 1.4);
            ctx.fillStyle = '#070c18';
            ctx.beginPath(); ctx.arc(sx, sy + 2.8, 4.4, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = lv === 5 ? '#fde047' : tier.color;
            ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.arc(sx, sy, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = lv >= 4 ? (lv === 5 ? '#fde047' : '#38bdf8') : '#fbbf24';
            ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI * 2); ctx.fill();
        }
    }

    // Parete verticale estrusa 2.5D del piedistallo ottagonale
    drawPolygon(0, extrudeH, 8, baseR, Math.PI / 8);
    ctx.fillStyle = '#090f1f'; ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = '#04070f'; ctx.stroke();

    // Facce laterali frontali del piedistallo (danno spessore solido 3D)
    for (let i = 0; i < 8; i++) {
        const a1 = Math.PI / 8 + (i * Math.PI * 2) / 8;
        const a2 = Math.PI / 8 + ((i + 1) * Math.PI * 2) / 8;
        const midY = (Math.sin(a1) + Math.sin(a2)) * 0.5;
        if (midY > -0.15) {
            ctx.beginPath();
            ctx.moveTo(Math.cos(a1) * baseR, Math.sin(a1) * baseR);
            ctx.lineTo(Math.cos(a2) * baseR, Math.sin(a2) * baseR);
            ctx.lineTo(Math.cos(a2) * baseR, Math.sin(a2) * baseR + extrudeH);
            ctx.lineTo(Math.cos(a1) * baseR, Math.sin(a1) * baseR + extrudeH);
            ctx.closePath();
            ctx.fillStyle = midY > 0.55 ? (lv >= 5 ? '#26203d' : '#121d36') : '#0c1427';
            ctx.fill();
            ctx.strokeStyle = lv >= 5 ? 'rgba(253, 224, 71, 0.25)' : 'rgba(148, 163, 184, 0.14)';
            ctx.lineWidth = 0.8;
            ctx.stroke();
        }
    }

    // Piastra superiore ottagonale con gradiente metallico direzionale (luce top-left)
    drawPolygon(0, 0, 8, baseR, Math.PI / 8);
    const topGrad = ctx.createLinearGradient(-baseR, -baseR, baseR, baseR);
    topGrad.addColorStop(0, lv === 5 ? '#4c2c73' : (lv >= 4 ? '#334873' : '#2d3f63'));
    topGrad.addColorStop(0.55, lv === 5 ? '#261847' : (lv >= 4 ? '#1e2c4a' : '#1b2640'));
    topGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = topGrad; ctx.fill();
    ctx.lineWidth = lv >= 5 ? 3.0 : (lv >= 4 ? 2.6 : 2.2);
    ctx.strokeStyle = lv === 5 ? '#fde047' : tier.color;
    ctx.stroke();

    // 3★+ Secondo gradino rialzato 3D del piedistallo + 5★ rune/circuiti dorati incisi
    if (lv >= 3) {
        drawPolygon(0, 1.4, 8, 15.2, Math.PI / 8);
        ctx.fillStyle = '#070c18'; ctx.fill();
        drawPolygon(0, -0.6, 8, 15.0, Math.PI / 8);
        ctx.fillStyle = lv === 5 ? '#1e1638' : '#16233d'; ctx.fill();
        ctx.strokeStyle = lv === 5 ? '#e879f9' : tier.color;
        ctx.lineWidth = 1.4; ctx.stroke();
    }

    // Incavo interno + 4★ nucleo energetico pulsante sul perimetro base
    drawPolygon(0, 0, 8, 12.8, Math.PI / 8);
    ctx.fillStyle = '#0c1324'; ctx.fill();
    ctx.strokeStyle = lv >= 2 ? tier.color : 'rgba(148, 163, 184, 0.25)';
    ctx.globalAlpha = alpha * (lv >= 2 ? 0.65 : 1);
    ctx.lineWidth = lv >= 2 ? 1.3 : 1; ctx.stroke();
    ctx.globalAlpha = alpha;

    if (lv >= 4) {
        const corePulse = 0.55 + 0.45 * Math.sin(now * 0.008);
        ctx.save();
        ctx.rotate(now * 0.0012);
        ctx.strokeStyle = lv === 5 ? `rgba(253, 224, 71, ${corePulse})` : `rgba(56, 189, 248, ${corePulse})`;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.arc(0, 0, 13.6, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
    }

    // Collare meccanico 2.5D rialzato su cui poggia la testa della torretta
    ctx.beginPath(); ctx.arc(0, 2.2, 11.4, 0, Math.PI * 2);
    ctx.fillStyle = '#060b16'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -0.4, 11.2, 0, Math.PI * 2);
    ctx.fillStyle = '#182642'; ctx.fill();
    ctx.strokeStyle = lv >= 5 ? '#fde047' : 'rgba(148, 163, 184, 0.36)'; ctx.lineWidth = 1.2; ctx.stroke();

    // 2★+ Piastre angolari imbullonate sulla base
    if (lv >= 2) {
        ctx.fillStyle = tier.color;
        for (let k = 0; k < 4; k++) {
            const ka = Math.PI / 4 + (k * Math.PI) / 2;
            ctx.beginPath();
            ctx.arc(Math.cos(ka) * 14.8, Math.sin(ka) * 14.8, lv >= 4 ? 2.2 : 1.7, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // 2.5D elevazione della testa torretta (-1.8px Y) con ombra netta sul piedistallo
    ctx.translate(0, -1.8);
    if (alpha === 1 && !game.lowQuality) {
        ctx.shadowColor = 'rgba(2, 6, 23, 0.86)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 1.2;
        ctx.shadowOffsetY = 4.4;
    }

    // --- EVOLUZIONE 3D DEL CORPO TORRETTA STESSO (ruota insieme alla torretta!) ---
    const isNonRotTurret = tower.id === 'generator' || tower.id === 'beacon' || tower.id === 'barracks' || tower.id === 'drone_bay';
    const turretAngle = isNonRotTurret ? 0 : (tower.angle || 0);
    if (lv >= 2) {
        ctx.save();
        ctx.rotate(turretAngle);
        // 2★+: Piastre corazzate 3D sulle spalle della torretta + rinforzo bocca di fuoco
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = lv === 5 ? '#fde047' : tier.color;
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.roundRect(-9.5, -11.8, 11, 3.6, 1.5); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-9.5, 8.2, 11, 3.6, 1.5); ctx.fill(); ctx.stroke();

        // 3★+: Doppie canne/emettitori laterali affiancati + mirino ottico laser superiore
        if (lv >= 3 && !isNonRotTurret) {
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = tier.color;
            ctx.lineWidth = 1.1;
            ctx.fillRect(2 - recoil, -11.6, 15, 3.4); ctx.strokeRect(2 - recoil, -11.6, 15, 3.4);
            ctx.fillRect(2 - recoil, 8.2, 15, 3.4);  ctx.strokeRect(2 - recoil, 8.2, 15, 3.4);
            // Terminali bocca rinforzati
            ctx.fillStyle = tier.color;
            ctx.fillRect(15 - recoil, -11.9, 2.5, 4.0);
            ctx.fillRect(15 - recoil, 7.9, 2.5, 4.0);
            // Mirino ottico laser superiore
            ctx.fillStyle = '#0b1120';
            ctx.beginPath(); ctx.arc(2.5, -7.2, 2.8, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = lv >= 5 ? '#fde047' : '#f43f5e';
            ctx.beginPath(); ctx.arc(3.4, -7.2, 1.3, 0, Math.PI * 2); ctx.fill();
        }

        // 4★+: Alette di raffreddamento / condensatori energetici laterali pulsanti + reattore dorsale 3D
        if (lv >= 4) {
            const cGlow = 0.55 + 0.45 * Math.sin(now * 0.009);
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = lv === 5 ? '#e879f9' : '#38bdf8';
            ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.roundRect(-12.5, -13.5, 8.5, 4.2, 1.8); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(-12.5, 9.3, 8.5, 4.2, 1.8); ctx.fill(); ctx.stroke();
            ctx.fillStyle = lv === 5 ? `rgba(240, 171, 252, ${cGlow})` : `rgba(56, 189, 248, ${cGlow})`;
            ctx.fillRect(-10.8, -12.2, 5.2, 1.7);
            ctx.fillRect(-10.8, 10.5, 5.2, 1.7);
            // Reattore dorsale 3D sul retro della torretta
            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = lv === 5 ? '#fde047' : '#38bdf8';
            ctx.beginPath(); ctx.arc(-9.2, 0, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = lv === 5 ? `rgba(253, 224, 71, ${cGlow})` : `rgba(125, 211, 252, ${cGlow})`;
            ctx.beginPath(); ctx.arc(-9.2, 0, 2.3, 0, Math.PI * 2); ctx.fill();
        }

        // 5★: Corazza apicale dorata/energetica + sovralimentatore centrale
        if (lv === 5) {
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-7, -8.5); ctx.lineTo(4, -5.5); ctx.lineTo(4, 5.5); ctx.lineTo(-7, 8.5);
            ctx.stroke();
            if (!isNonRotTurret) {
                ctx.fillStyle = '#e879f9';
                ctx.fillRect(16 - recoil, -2.2, 5.5, 4.4);
            }
        }
        ctx.restore();
    }

    if (tower.id === 'cannon') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#1d4ed8'; ctx.fillRect(-3 - recoil, -5.5, 22, 11);
        ctx.fillStyle = '#60a5fa'; ctx.fillRect(-2 - recoil, -3.5, 21, 6);
        ctx.fillStyle = '#bfdbfe'; ctx.fillRect(16 - recoil, -5.2, 3.5, 10.4);
        ctx.beginPath(); ctx.arc(-1, 0, 9.5, 0, Math.PI * 2);
        ctx.fillStyle = '#2563eb'; ctx.fill();
        ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.beginPath(); ctx.arc(-2, -1, 3.5, 0, Math.PI * 2); ctx.fillStyle = '#dbeafe'; ctx.fill();
    } else if (tower.id === 'gatling') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-2 - recoil, -8, 22, 5.2); ctx.fillRect(-2 - recoil, 2.8, 22, 5.2);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-1 - recoil, -7, 21, 3); ctx.fillRect(-1 - recoil, 3.8, 21, 3);
        ctx.fillStyle = '#475569'; ctx.fillRect(13 - recoil, -8, 3, 16);
        ctx.fillStyle = '#d97706';
        ctx.beginPath(); ctx.roundRect(-9, -8, 16, 16, 4); ctx.fill();
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(-5, -4, 6, 8);
    } else if (tower.id === 'frost') {
        ctx.rotate(tower.spin || 0);
        drawPolygon(0, 0, 6, 12.5, 0);
        ctx.fillStyle = '#0284c7'; ctx.fill();
        ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 1.6; ctx.stroke();
        drawPolygon(0, 0, 6, 8.2, Math.PI / 6);
        ctx.fillStyle = '#38bdf8'; ctx.fill();
        drawPolygon(0, 0, 3, 5.5, 0);
        ctx.fillStyle = '#e0f2fe'; ctx.fill();
    } else if (tower.id === 'generator') {
        const dur = tower.cycleDur || 4;
        const prog = tower.cd !== undefined ? Math.max(0, Math.min(1, 1 - tower.cd / dur)) : 0.5;
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.22)'; ctx.lineWidth = 3.2; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 12, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3.2; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
        ctx.fillStyle = '#059669'; ctx.fill();
        ctx.strokeStyle = '#a7f3d0'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fillStyle = '#ecfdf5'; ctx.fill();
    } else if (tower.id === 'barracks') {
        ctx.fillStyle = '#5b21b6';
        ctx.beginPath(); ctx.roundRect(-10.5, -10.5, 21, 21, 3.5); ctx.fill();
        ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#a78bfa';
        ctx.fillRect(-11.5, -11.5, 5.5, 5); ctx.fillRect(6, -11.5, 5.5, 5);
        ctx.fillRect(-11.5, 6.5, 5.5, 5); ctx.fillRect(6, 6.5, 5.5, 5);
        ctx.beginPath();
        ctx.moveTo(0, -6); ctx.lineTo(5.5, -3.5); ctx.lineTo(4.5, 3); ctx.lineTo(0, 6.5); ctx.lineTo(-4.5, 3); ctx.lineTo(-5.5, -3.5);
        ctx.closePath();
        ctx.fillStyle = '#f5f3ff'; ctx.fill();
    } else if (tower.id === 'mortar') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.arc(-1, 0, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fdba74'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#ea580c'; ctx.fillRect(-3 - recoil, -7.5, 17, 15);
        ctx.fillStyle = '#fb923c'; ctx.fillRect(-2 - recoil, -5.5, 15, 11);
        ctx.fillStyle = '#1c1917'; ctx.beginPath(); ctx.arc(11 - recoil, 0, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fed7aa'; ctx.lineWidth = 1.3; ctx.stroke();
    } else if (tower.id === 'toxic') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#4d7c0f'; ctx.fillRect(2 - recoil, -4.5, 16, 9);
        ctx.fillStyle = '#a3e635'; ctx.fillRect(4 - recoil, -2.2, 13, 4.4);
        ctx.beginPath(); ctx.arc(-1, 0, 10.5, 0, Math.PI * 2);
        ctx.fillStyle = '#365314'; ctx.fill();
        ctx.strokeStyle = '#bef264'; ctx.lineWidth = 1.8; ctx.stroke();
        const bShift = Math.sin(now * 0.005) * 1.4;
        ctx.fillStyle = '#a3e635'; ctx.beginPath(); ctx.arc(-3, -3 + bShift, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ecfccb'; ctx.beginPath(); ctx.arc(2, 3 - bShift, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (tower.id === 'inferno') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#991b1b'; ctx.fillRect(3 - recoil, -4.5, 15, 9);
        ctx.fillStyle = '#fca5a5'; ctx.fillRect(14 - recoil, -3.2, 4, 6.4);
        drawPolygon(0, 0, 6, 11.5, 0);
        ctx.fillStyle = '#dc2626'; ctx.fill();
        ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 1.5; ctx.stroke();
        const fR = 5.2 + Math.sin(now * 0.015) * 1.2;
        ctx.beginPath(); ctx.arc(0, 0, fR, 0, Math.PI * 2); ctx.fillStyle = '#fb923c'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, fR * 0.55, 0, Math.PI * 2); ctx.fillStyle = '#fef08a'; ctx.fill();
    } else if (tower.id === 'tesla') {
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.strokeStyle = '#0891b2'; ctx.lineWidth = 2.6; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
        ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = '#cffafe'; ctx.fill();
        const sa = now * 0.006;
        ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 1.3;
        for (let i = 0; i < 3; i++) {
            const a = sa + (i * Math.PI * 2) / 3;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * 5.5, Math.sin(a) * 5.5);
            ctx.lineTo(Math.cos(a + 0.25) * 11, Math.sin(a + 0.25) * 11);
            ctx.stroke();
        }
    } else if (tower.id === 'beacon') {
        ctx.rotate(tower.spin || 0);
        ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(0, 0, 9.5, -Math.PI * 0.65, Math.PI * 0.65);
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3.2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, 0);
        ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fillStyle = '#fffbeb'; ctx.fill();
    } else if (tower.id === 'prism') {
        ctx.rotate(-(tower.spin || 0));
        drawPolygon(0, 0, 4, 13.5, 0);
        ctx.fillStyle = '#a21caf'; ctx.fill();
        ctx.strokeStyle = '#f5d0fe'; ctx.lineWidth = 1.6; ctx.stroke();
        drawPolygon(0, 0, 4, 8.5, Math.PI / 4);
        ctx.fillStyle = '#e879f9'; ctx.fill();
        drawPolygon(0, 0, 4, 4.5, 0);
        ctx.fillStyle = '#fdf4ff'; ctx.fill();
    } else if (tower.id === 'sniper') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#1e3a8a'; ctx.fillRect(0 - recoil * 1.4, -3.5, 25, 7);
        ctx.fillStyle = '#93c5fd'; ctx.fillRect(1 - recoil * 1.4, -2, 23, 4);
        ctx.beginPath(); ctx.arc(-1, 0, 9, 0, Math.PI * 2);
        ctx.fillStyle = '#1d4ed8'; ctx.fill();
        ctx.strokeStyle = '#dbeafe'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(6, -6.5, 3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.4; ctx.stroke();
    } else if (tower.id === 'flamethrower') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#9a3412';
        ctx.beginPath(); ctx.roundRect(-10, -8.5, 16, 17, 3.5); ctx.fill();
        ctx.strokeStyle = '#fdba74'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#ea580c'; ctx.fillRect(4 - recoil, -5, 13, 10);
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(16 - recoil, 0, 3.5, 0, Math.PI * 2); ctx.fill();
    } else if (tower.id === 'emp') {
        ctx.rotate(tower.spin || 0);
        ctx.beginPath(); ctx.arc(0, 0, 12.2, 0, Math.PI * 2);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.setLineDash([5, 3]); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = '#0369a1'; ctx.fill();
        ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fillStyle = '#fde047'; ctx.fill();
    } else if (tower.id === 'missile') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#881337';
        ctx.beginPath(); ctx.roundRect(-10, -10, 20, 20, 3); ctx.fill();
        ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.fillStyle = '#fb7185'; ctx.fillRect(-4 - recoil, -8, 16, 6); ctx.fillRect(-4 - recoil, 2, 16, 6);
        ctx.fillStyle = '#fef08a'; ctx.fillRect(10 - recoil, -7, 3, 4); ctx.fillRect(10 - recoil, 3, 3, 4);
    } else if (tower.id === 'cryobeam') {
        ctx.rotate(tower.angle || 0);
        drawPolygon(0, 0, 6, 11.5, 0);
        ctx.fillStyle = '#0891b2'; ctx.fill();
        ctx.strokeStyle = '#a5f3fc'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#67e8f9'; ctx.fillRect(2 - recoil, -3.2, 18, 6.4);
        ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, Math.PI * 2); ctx.fillStyle = '#ecfeff'; ctx.fill();
    } else if (tower.id === 'railgun') {
        ctx.rotate(tower.angle || 0);
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(-2, 0, 10, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#0284c7'; ctx.fillRect(-4 - recoil, -8, 25, 4.2); ctx.fillRect(-4 - recoil, 3.8, 25, 4.2);
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(-2 - recoil, -1.8, 23, 3.6);
    } else if (tower.id === 'orbital') {
        ctx.rotate(tower.angle || 0);
        ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
        ctx.fillStyle = '#881337'; ctx.fill();
        ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.fillStyle = '#fb7185'; ctx.fillRect(-3 - recoil, -3.2, 22, 6.4);
        ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(7, 7); ctx.moveTo(7, -7); ctx.lineTo(-7, 7); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, Math.PI * 2); ctx.fillStyle = '#fff1f2'; ctx.fill();
    } else if (tower.id === 'pulse') {
        const pR = 8.5 + Math.sin(now * 0.008) * 1.6;
        ctx.beginPath(); ctx.arc(0, 0, 12.2, 0, Math.PI * 2);
        ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2; ctx.setLineDash([5, 3]); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(0, 0, pR, 0, Math.PI * 2);
        ctx.fillStyle = '#065f46'; ctx.fill();
        ctx.strokeStyle = '#34d399'; ctx.lineWidth = 1.8; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, Math.PI * 2); ctx.fillStyle = '#a7f3d0'; ctx.fill();
    } else if (tower.id === 'ballista') {
        ctx.rotate(tower.angle || 0);
        ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(-4, -12); ctx.quadraticCurveTo(6, 0, -4, 12); ctx.stroke();
        ctx.strokeStyle = '#a7f3fc'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(-4, -11); ctx.lineTo(-9 - recoil, 0); ctx.lineTo(-4, 11); ctx.stroke();
        ctx.fillStyle = '#059669'; ctx.fillRect(-8 - recoil, -2.5, 25, 5);
        ctx.fillStyle = '#ecfdf5';
        ctx.beginPath(); ctx.moveTo(21 - recoil, 0); ctx.lineTo(14 - recoil, -4); ctx.lineTo(14 - recoil, 4); ctx.closePath(); ctx.fill();
    } else if (tower.id === 'drone_bay') {
        ctx.fillStyle = '#881337';
        ctx.beginPath(); ctx.roundRect(-10, -10, 20, 20, 4); ctx.fill();
        ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(7, 7); ctx.moveTo(7, -7); ctx.lineTo(-7, 7); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = '#f43f5e'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, Math.PI * 2); ctx.fillStyle = '#fef08a'; ctx.fill();
    } else if (tower.id === 'nova_core') {
        ctx.rotate(tower.spin || 0);
        drawPolygon(0, 0, 5, 13, 0);
        ctx.fillStyle = '#be123c'; ctx.fill();
        ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 1.5; ctx.stroke();
        const nR = 6 + Math.sin(now * 0.012) * 1.4;
        ctx.beginPath(); ctx.arc(0, 0, nR, 0, Math.PI * 2); ctx.fillStyle = '#f97316'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, nR * 0.5, 0, Math.PI * 2); ctx.fillStyle = '#fffbeb'; ctx.fill();
    } else if (tower.id === 'celestial_spire') {
        ctx.rotate(-(tower.spin || 0) * 1.1);
        ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
        ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
        drawPolygon(0, 0, 4, 13.5, 0);
        ctx.fillStyle = '#0891b2'; ctx.fill();
        ctx.strokeStyle = '#a5f3fc'; ctx.lineWidth = 1.8; ctx.stroke();
        drawPolygon(0, 0, 4, 7.5, Math.PI / 4);
        ctx.fillStyle = '#22d3ee'; ctx.fill();
        ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
    } else if (tower.id === 'chronos') {
        ctx.beginPath(); ctx.arc(0, 0, 12.2, 0, Math.PI * 2);
        ctx.fillStyle = '#083344'; ctx.fill();
        ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2; ctx.stroke();
        ctx.save();
        ctx.rotate(now * 0.002);
        ctx.beginPath(); ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
        ctx.strokeStyle = '#ecfeff'; ctx.lineWidth = 2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -6.5); ctx.moveTo(0, 0); ctx.lineTo(5, 2.5); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 2.4, 0, Math.PI * 2); ctx.fillStyle = '#fde047'; ctx.fill();
    }
    // Muzzle flash direzionale alla bocca di fuoco quando la torre spara (recoil attivo)
    if (alpha === 1 && (tower.recoil || 0) > 0.42 && tower.id !== 'generator' && tower.id !== 'beacon' && tower.id !== 'barracks') {
        ctx.save();
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        const flashA = Math.min(1, ((tower.recoil || 0) - 0.35) * 1.7);
        const mx = 21 - recoil;
        ctx.globalAlpha = flashA;
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.ellipse(mx + 3, 0, 7 * flashA, 4.2 * flashA, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(mx + 1, 0, 3.2 * flashA, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    ctx.restore();
    // --- OVERLAY EVOLUZIONE SKIN 4★ (Anello + Schegge) e 5★ (3 Mini-Torrette Satelliti Orbitali 3D + Corona CENTRATA) ---
    if (alpha === 1 && lv >= 4) {
        ctx.save();
        ctx.translate(x, y - 1.6);
        const orbitCount = lv === 5 ? 3 : 2;
        const orbitR = lv === 5 ? 24.5 : 21;
        const speed = lv === 5 ? 0.0032 : 0.0022;
        for (let i = 0; i < orbitCount; i++) {
            const a = now * speed + (i * Math.PI * 2) / orbitCount;
            const ox = Math.cos(a) * orbitR;
            const oy = Math.sin(a) * orbitR;
            if (lv === 5) {
                // Mini-torretta satellite 3D flottante con ombra e nucleo energetico
                ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
                ctx.beginPath(); ctx.ellipse(ox + 1, oy + 4, 4.5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#1e293b';
                ctx.strokeStyle = i === 0 ? '#fde047' : (i === 1 ? '#22d3ee' : '#e879f9');
                ctx.lineWidth = 1.4;
                ctx.beginPath(); ctx.arc(ox, oy, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(ox, oy, 1.7, 0, Math.PI * 2); ctx.fill();
            } else {
                ctx.fillStyle = '#7dd3fc';
                ctx.beginPath();
                ctx.moveTo(ox, oy - 3.4);
                ctx.lineTo(ox + 2.8, oy);
                ctx.lineTo(ox, oy + 3.4);
                ctx.lineTo(ox - 2.8, oy);
                ctx.closePath();
                ctx.fill();
            }
        }
        ctx.restore();
    }

    if (alpha === 1 && tower.module && tower.module !== 'none') {
        const mod = MODULES[tower.module];
        if (mod) {
            ctx.save();
            ctx.beginPath(); ctx.arc(x + 14, y - liftY - 14, 5, 0, Math.PI * 2);
            ctx.fillStyle = mod.color; ctx.fill();
            ctx.strokeStyle = '#0b1120'; ctx.lineWidth = 1.5; ctx.stroke();
            ctx.restore();
        }
    }

    if (alpha === 1) drawStarsBelow(x, y + 20, tower.level);
}

export function drawGame() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const theme = game.level.theme;
    const now = performance.now();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 0. Livello inferiore in profondità (Parallasse 2.5D personalizzata per tutti i 12 Mondi)
    drawBiomeAbyssParallax(ctx, game.level.id, rect, game.cam, now);

    ctx.save();
    let sx = 0, sy = 0;
    if (game.shakeTime > 0 && game.shakeMag > 0) {
        sx = (Math.random() - 0.5) * 2 * game.shakeMag;
        sy = (Math.random() - 0.5) * 2 * game.shakeMag;
    }
    ctx.translate(rect.width / 2 + game.cam.x + sx, rect.height / 2 + game.cam.y + sy);
    ctx.scale(game.cam.zoom, game.cam.zoom);

    // Bagliore radiale tematico
    const bgGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, 500);
    bgGrad.addColorStop(0, theme.glow);
    bgGrad.addColorStop(0.7, 'rgba(0,0,0,0)');
    bgGrad.addColorStop(1, 'rgba(239, 68, 68, 0.06)');
    ctx.fillStyle = bgGrad;
    ctx.beginPath(); ctx.arc(0, 0, 500, 0, Math.PI * 2); ctx.fill();

    // Bioma procedurale cached specifico per la Zona (mix con griglia tattica)
    const biomeCanvas = getBiomeCanvas(game.level.id);
    if (biomeCanvas) {
        ctx.drawImage(biomeCanvas, -biomeCanvas.width / 2, -biomeCanvas.height / 2);
    }

    // Decorazione tematica sottile sul terreno (rune arcane / anello gravitazionale)
    if (theme.weather === 'arcane' || theme.weather === 'void') {
        ctx.save();
        ctx.rotate(now * 0.00025);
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
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Linee aura Faro Tattico & Crono-Obelisco verso torri alleate potenziate
    for (const bp of game.pads) {
        if (bp.tower?.id !== 'beacon' && bp.tower?.id !== 'chronos') continue;
        const isChrono = bp.tower.id === 'chronos';
        const bRange = getTowerStats(bp.tower, bp).range;
        ctx.save();
        ctx.beginPath(); ctx.arc(bp.x, bp.y, bRange, 0, Math.PI * 2);
        ctx.fillStyle = isChrono ? 'rgba(34, 211, 238, 0.055)' : 'rgba(245, 158, 11, 0.05)'; ctx.fill();
        ctx.strokeStyle = isChrono ? 'rgba(103, 232, 249, 0.25)' : 'rgba(251, 191, 36, 0.22)'; ctx.lineWidth = 1; ctx.stroke();
        for (const tp of game.pads) {
            if (!tp.tower || tp === bp || tp.tower.id === 'beacon' || tp.tower.id === 'generator' || tp.tower.id === 'chronos') continue;
            if (Math.hypot(tp.x - bp.x, tp.y - bp.y) <= bRange) {
                ctx.beginPath(); ctx.moveTo(bp.x, bp.y); ctx.lineTo(tp.x, tp.y);
                ctx.strokeStyle = isChrono ? 'rgba(103, 232, 249, 0.28)' : 'rgba(251, 191, 36, 0.25)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.stroke();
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

    const pulse = 0.5 + 0.5 * Math.sin(now * 0.006);

    // Piazzole fisse ottagonali metalliche con rilievo e bulloni
    // Indicatori corridoi di ingresso nemici (visibili 3.5s a inizio ondata e in inter-wave)
    if (game.corridorHintTimer > 0 && game.spawnCorridors && game.spawnCorridors.length) {
        const pulse = 0.5 + 0.5 * Math.sin(now / 140);
        const fade = Math.min(1, game.corridorHintTimer / 0.8);
        ctx.save();
        for (const ang of game.spawnCorridors) {
            const ox = Math.cos(ang) * 440;
            const oy = Math.sin(ang) * 440;
            const ix = Math.cos(ang) * 340;
            const iy = Math.sin(ang) * 340;
            ctx.strokeStyle = `rgba(248, 113, 113, ${(0.25 + pulse * 0.35) * fade})`;
            ctx.lineWidth = 2;
            ctx.setLineDash([7, 6]);
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(ix, iy);
            ctx.stroke();
            ctx.setLineDash([]);

            // Freccia pulsante verso il centro
            ctx.save();
            ctx.translate(Math.cos(ang) * 408, Math.sin(ang) * 408);
            ctx.rotate(ang + Math.PI);
            ctx.fillStyle = `rgba(248, 113, 113, ${(0.55 + pulse * 0.45) * fade})`;
            ctx.strokeStyle = `rgba(15, 23, 42, ${0.85 * fade})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(13, 0);
            ctx.lineTo(-9, -9);
            ctx.lineTo(-4, 0);
            ctx.lineTo(-9, 9);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
        ctx.restore();
    }

    for (const pad of game.pads) {
        const isSel = game.inspected?.type === 'pad' && game.inspected.pad === pad;
        const isHov = game.hoverPad === pad;
        const bonusColor = pad.bonus === 'spd' ? '#fbbf24' : (pad.bonus === 'dmg' ? '#f87171' : (pad.bonus === 'rng' ? '#38bdf8' : null));
        const bonusLbl = pad.bonus === 'spd' ? '+20% VEL' : (pad.bonus === 'dmg' ? '+25% DMG' : (pad.bonus === 'rng' ? '+20% RNG' : ''));

        ctx.save();
        if (!pad.unlocked) {
            drawPolygon(pad.x, pad.y, 8, 25, Math.PI / 8);
            ctx.fillStyle = isHov && game.coins >= pad.unlockCost ? 'rgba(30, 41, 59, 0.92)' : 'rgba(11, 17, 32, 0.76)';
            ctx.fill();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = game.coins >= pad.unlockCost ? '#fbbf24' : '#475569';
            ctx.lineWidth = isHov ? 2.5 : 1.9;
            ctx.stroke();
            ctx.setLineDash([]);
            const canBuyPad = game.coins >= pad.unlockCost;
            ctx.strokeStyle = canBuyPad ? '#FACC15' : '#94A3B8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(pad.x, pad.y - 8, 4.2, Math.PI, 0);
            ctx.stroke();
            ctx.fillStyle = canBuyPad ? '#FACC15' : '#64748B';
            ctx.strokeStyle = '#0B0F1A';
            ctx.lineWidth = 1.6;
            ctx.fillRect(pad.x - 6, pad.y - 8, 12, 9);
            ctx.strokeRect(pad.x - 6, pad.y - 8, 12, 9);
            ctx.fillStyle = canBuyPad ? '#FFD600' : '#94A3B8';
            ctx.font = '900 11px "Lilita One", Nunito, sans-serif'; ctx.textAlign = 'center';
            ctx.strokeStyle = '#0B0F1A'; ctx.lineWidth = 2.6;
            ctx.strokeText(`${pad.unlockCost}`, pad.x, pad.y + 14);
            ctx.fillText(`${pad.unlockCost}`, pad.x, pad.y + 14);
            if (bonusLbl) {
                ctx.fillStyle = bonusColor;
                ctx.font = 'bold 8.5px sans-serif';
                ctx.fillText(bonusLbl, pad.x, pad.y + 35);
            }
        } else {
            ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
            drawPolygon(pad.x, pad.y + 9.5, 8, 27, Math.PI / 8);
            ctx.fill();
            drawPolygon(pad.x, pad.y + 5.5, 8, 25.5, Math.PI / 8);
            ctx.fillStyle = '#090D18';
            ctx.fill();
            ctx.strokeStyle = '#0B0F1A';
            ctx.lineWidth = 2;
            ctx.stroke();

            drawPolygon(pad.x, pad.y, 8, 25, Math.PI / 8);
            ctx.fillStyle = pad.tower ? '#162035' : '#1e293b';
            ctx.fill();

            let bColor = bonusColor || theme.accent;
            if (!pad.tower && game.selectedCard) bColor = `rgba(52, 211, 153, ${0.5 + pulse * 0.5})`;
            if (isSel) bColor = '#ffffff';
            ctx.strokeStyle = bColor;
            ctx.globalAlpha = (!pad.tower && !bonusColor && !isSel && !isHov && !game.selectedCard) ? 0.42 : 0.95;
            ctx.lineWidth = isSel ? 2.8 : (isHov ? 2.4 : 1.8);
            ctx.stroke();
            ctx.globalAlpha = 1;

            drawPolygon(pad.x, pad.y, 8, 19.5, Math.PI / 8);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
            ctx.lineWidth = 1;
            ctx.stroke();

            if (!pad.tower) {
                ctx.fillStyle = 'rgba(148, 163, 184, 0.42)';
                for (let b = 0; b < 4; b++) {
                    const ba = Math.PI / 4 + (b * Math.PI) / 2;
                    ctx.beginPath();
                    ctx.arc(pad.x + Math.cos(ba) * 16.5, pad.y + Math.sin(ba) * 16.5, 1.5, 0, Math.PI * 2);
                    ctx.fill();
                }
                if (bonusLbl) {
                    ctx.fillStyle = bonusColor;
                    ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
                    ctx.fillText(bonusLbl, pad.x, pad.y + 3);
                }
            }
        }
        ctx.restore();

        if (pad.tower) {
            if (pad.tower.freezeTimer > 0) {
                ctx.save();
                ctx.strokeStyle = 'rgba(125, 211, 252, 0.88)';
                ctx.fillStyle = 'rgba(56, 189, 248, 0.26)';
                ctx.lineWidth = 2.4;
                ctx.beginPath();
                ctx.arc(pad.x, pad.y, 24, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }
            if (pad.tower.buildAnim > 0) {
                const bp = Math.max(0, pad.tower.buildAnim / 0.22);
                const dropY = -18 * bp * bp;
                const sc = 1 + 0.22 * bp;
                ctx.save();
                ctx.translate(pad.x, pad.y + dropY);
                ctx.scale(sc, sc);
                drawTowerGraphic(0, 0, pad.tower, 1);
                ctx.restore();
            } else {
                drawTowerGraphic(pad.x, pad.y, pad.tower, 1);
            }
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
            if (pad.tower.drones) {
                for (const d of pad.tower.drones) {
                    ctx.save();
                    ctx.translate(d.x, d.y);
                    ctx.rotate(d.angle || 0);
                    ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
                    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = '#f43f5e';
                    ctx.strokeStyle = '#fde047';
                    ctx.lineWidth = 1.4;
                    ctx.beginPath();
                    ctx.moveTo(9, 0); ctx.lineTo(-6, -6); ctx.lineTo(-3, 0); ctx.lineTo(-6, 6);
                    ctx.closePath();
                    ctx.fill(); ctx.stroke();
                    ctx.fillStyle = '#fffbeb';
                    ctx.beginPath(); ctx.arc(1, 0, 2, 0, Math.PI * 2); ctx.fill();
                    ctx.restore();
                }
            }
        }
    }

    // Anteprima piazzamento su hover
    if (game.selectedCard && game.hoverPad && game.hoverPad.unlocked && !game.hoverPad.tower) {
        const def = TOWER_DEFS[game.selectedCard];
        const lab = getLabBonuses();
        const previewRange = def.range * (game.hoverPad.bonus === 'rng' ? 1.2 : 1) * (1 + lab.rangePct / 100);
        const buildCost = Math.max(10, Math.round(def.cost * Math.max(0.55, 1 - lab.buildDiscPct / 100)));
        const canAfford = game.coins >= buildCost;
        ctx.beginPath(); ctx.arc(game.hoverPad.x, game.hoverPad.y, previewRange, 0, Math.PI * 2);
        ctx.fillStyle = canAfford ? 'rgba(52, 211, 153, 0.10)' : 'rgba(248, 113, 113, 0.10)'; ctx.fill();
        ctx.strokeStyle = canAfford ? 'rgba(52, 211, 153, 0.55)' : 'rgba(248, 113, 113, 0.55)'; ctx.stroke();
        drawTowerGraphic(game.hoverPad.x, game.hoverPad.y, { id: def.id, level: 1, angle: 0 }, 0.65);
    }

    // Corona di nuvole / nebbia volumetrica animata attorno al cerchio della Base Centrale (tutti i 12 Mondi)
    drawBaseCloudRing(ctx, game.level.id, now);

    // Base Centrale Fortezza Multi-Livello Semi-2.5D con Reattore Pulsante
    const bTier = TIERS[game.base.level - 1];
    const bLv = game.base.level || 1;
    ctx.save();
    if (game.inspected?.type === 'base') {
        ctx.beginPath(); ctx.arc(0, 0, 48, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'; ctx.lineWidth = 2; ctx.stroke();
    }

    // 1. Ombra morbida ellittica della cittadella sul terreno
    ctx.fillStyle = 'rgba(2, 6, 23, 0.68)';
    ctx.beginPath(); ctx.ellipse(3, 18, 47, 38, 0, 0, Math.PI * 2); ctx.fill();

    // 2. Fondazione Esagonale Estrusa 2.5D (spessore 14px + facce laterali frontali)
    const hexR = 40;
    const hexH = 13 + bLv * 0.8;
    drawPolygon(0, hexH, 6, hexR, Math.PI / 6);
    ctx.fillStyle = '#070b15';
    ctx.fill();
    ctx.strokeStyle = '#03060d';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
        const a1 = Math.PI / 6 + (i * Math.PI) / 3;
        const a2 = Math.PI / 6 + ((i + 1) * Math.PI) / 3;
        const midY = (Math.sin(a1) + Math.sin(a2)) * 0.5;
        if (midY > -0.1) {
            ctx.beginPath();
            ctx.moveTo(Math.cos(a1) * hexR, Math.sin(a1) * hexR);
            ctx.lineTo(Math.cos(a2) * hexR, Math.sin(a2) * hexR);
            ctx.lineTo(Math.cos(a2) * hexR, Math.sin(a2) * hexR + hexH);
            ctx.lineTo(Math.cos(a1) * hexR, Math.sin(a1) * hexR + hexH);
            ctx.closePath();
            ctx.fillStyle = midY > 0.5 ? '#121c35' : '#0b1224';
            ctx.fill();
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }

    // Piastra superiore della piattaforma esagonale con luce direzionale
    drawPolygon(0, 0, 6, hexR, Math.PI / 6);
    const hexTopGrad = ctx.createLinearGradient(-hexR, -hexR, hexR, hexR);
    hexTopGrad.addColorStop(0, '#2a3c63');
    hexTopGrad.addColorStop(0.55, '#19243f');
    hexTopGrad.addColorStop(1, '#0e1529');
    ctx.fillStyle = hexTopGrad;
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // 6 bulloni + LED pulsanti sugli angoli della piattaforma esagonale
    const ledPulse = 0.55 + 0.45 * Math.sin(now / 260);
    for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + (i * Math.PI) / 3;
        const bx = Math.cos(a) * 33;
        const by = Math.sin(a) * 33;
        ctx.fillStyle = '#0B0F1A';
        ctx.beginPath(); ctx.arc(bx, by, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = i % 2 === 0 ? `rgba(56, 189, 248, ${ledPulse})` : `rgba(163, 230, 53, ${ledPulse})`;
        ctx.beginPath(); ctx.arc(bx, by, 1.7, 0, Math.PI * 2); ctx.fill();
    }

    // 3. Secondo Livello Cittadella Ottagonale centrato sulla base con spessore 2.5D
    const octR = 31;
    drawPolygon(0, 4.5, 8, octR, Math.PI / 8);
    ctx.fillStyle = '#080e1c'; ctx.fill();
    drawPolygon(0, 0, 8, octR, Math.PI / 8);
    const octGrad = ctx.createLinearGradient(-octR, -octR, octR, octR);
    octGrad.addColorStop(0, '#26395e');
    octGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = octGrad; ctx.fill();
    ctx.lineWidth = 3.0; ctx.strokeStyle = bTier.color; ctx.stroke();

    drawPolygon(0, 0, 8, 24.5, Math.PI / 8);
    ctx.fillStyle = '#131d33'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'; ctx.stroke();

    ctx.fillStyle = theme.accent;
    for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 21, Math.sin(a) * 21, 2.6, 0, Math.PI * 2);
        ctx.fill();
    }

    // Aura del reattore centrale
    ctx.beginPath(); ctx.arc(0, 0, 17 + pulse * 1.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)'; ctx.fill();

    // 4. Torretta Comando centrata (0, 0) con ombra morbida 2.5D sulla cittadella
    ctx.save();
    if (!game.lowQuality) {
        ctx.shadowColor = 'rgba(2, 6, 23, 0.78)';
        ctx.shadowBlur = 7;
        ctx.shadowOffsetX = 1.5;
        ctx.shadowOffsetY = 4.5;
    }
    ctx.rotate(game.base.angle);
    const bRec = game.base.recoil * 5;
    if (bLv >= 3) {
        // Doppie alette laterali corazzate da Lv.3+
        ctx.fillStyle = '#0c4a6e';
        ctx.fillRect(-6 - bRec, -11.5, 22, 4);
        ctx.fillRect(-6 - bRec, 7.5, 22, 4);
    }
    ctx.fillStyle = '#0369a1'; ctx.fillRect(-4 - bRec, -6.5, 31, 13);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(-2 - bRec, -4, 29, 8);
    ctx.fillStyle = '#e0f2fe'; ctx.fillRect(23 - bRec, -5.5, 4, 11);

    // Cupola 3D sferica del reattore con riflesso speculare
    const domeGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, 15);
    domeGrad.addColorStop(0, '#7dd3fc');
    domeGrad.addColorStop(0.55, '#0284c7');
    domeGrad.addColorStop(1, '#0c4a6e');
    ctx.beginPath(); ctx.arc(0, 0, 14.5, 0, Math.PI * 2);
    ctx.fillStyle = domeGrad; ctx.fill();
    ctx.strokeStyle = bTier.color; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 6.2 + pulse * 0.8, 0, Math.PI * 2);
    ctx.fillStyle = '#f0f9ff'; ctx.fill();
    ctx.restore();

    if (game.base.shield > 0) {
        // Cupola scudo 2.5D semi-trasparente con griglia esagonale e anello energetico pulsante
        const shGrad = ctx.createRadialGradient(-10, -10, 6, 0, 0, 44);
        shGrad.addColorStop(0, 'rgba(186, 230, 253, 0.04)');
        shGrad.addColorStop(0.75, 'rgba(56, 189, 248, 0.14)');
        shGrad.addColorStop(1, 'rgba(103, 232, 249, 0.34)');
        ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fillStyle = shGrad; ctx.fill();
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.88)'; ctx.lineWidth = 2.4; ctx.setLineDash([7, 4]); ctx.stroke(); ctx.setLineDash([]);
        ctx.save();
        ctx.rotate(now * 0.0005);
        drawPolygon(0, 0, 6, 36, 0);
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.restore();
    }
    ctx.restore();
    drawStarsBelow(0, 41, game.base.level);

    // Barra HP ingrandita + Barra Scudo dedicata sopra la Base Centrale (testo mai tagliato, zero contatto col pad 12h)
    {
        const hpRatio = Math.max(0, Math.min(1, game.base.hp / Math.max(1, game.base.maxHp)));
        const hpCol = hpRatio > 0.55 ? '#22c55e' : (hpRatio > 0.25 ? '#fbbf24' : '#ef4444');
        const hasSh = game.base.shield > 0;
        const bw = 114, bh = 16, bx = -bw / 2;
        const by = hasSh ? -68 : -58;
        ctx.save();
        // Contenitore HP
        ctx.fillStyle = 'rgba(6, 11, 22, 0.94)';
        ctx.strokeStyle = '#476294';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 9); ctx.fill(); ctx.stroke();

        if (hpRatio > 0) {
            ctx.fillStyle = hpCol;
            ctx.beginPath(); ctx.roundRect(bx + 2.5, by + 2.5, Math.max(6, (bw - 5) * hpRatio), bh - 5, 6.5); ctx.fill();
        }
        const hpLabel = `HP ${Math.ceil(game.base.hp)} / ${game.base.maxHp}`;
        ctx.font = '800 10.5px "Exo 2", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#060b16';
        ctx.lineWidth = 3;
        ctx.strokeText(hpLabel, 0, by + bh / 2 + 0.5);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(hpLabel, 0, by + bh / 2 + 0.5);

        // Barra Scudo dedicata separata subito sotto (zero sovrapposizione testi)
        if (hasSh) {
            const sy = by + bh + 3;
            const shH = 12;
            const shMax = Math.max(game.base.maxShield || game.base.shield, game.base.maxHp * 0.5, 1);
            const shRatio = Math.max(0, Math.min(1, game.base.shield / shMax));
            ctx.fillStyle = 'rgba(6, 11, 22, 0.92)';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.roundRect(bx + 6, sy, bw - 12, shH, 6); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath(); ctx.roundRect(bx + 8, sy + 2, Math.max(4, (bw - 16) * shRatio), shH - 4, 4); ctx.fill();
            const shLabel = `SCUDO +${Math.ceil(game.base.shield)}`;
            ctx.font = '800 8.5px "Exo 2", sans-serif';
            ctx.strokeStyle = '#060b16';
            ctx.lineWidth = 2.6;
            ctx.strokeText(shLabel, 0, sy + shH / 2 + 0.5);
            ctx.fillStyle = '#e0f2fe';
            ctx.fillText(shLabel, 0, sy + shH / 2 + 0.5);
        }
        ctx.restore();
    }

    // Onde d'urto doppie scenografiche & Colpi Orbitali
    for (const sw of game.shockwaves) {
        const prog = Math.max(0, sw.life / sw.maxLife);
        ctx.save();
        ctx.globalAlpha = prog * 0.22;
        ctx.fillStyle = sw.color;
        ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = prog * 0.85;
        ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color; ctx.lineWidth = 3.2; ctx.stroke();
        ctx.globalAlpha = prog * 0.65;
        ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r * 0.78, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4; ctx.stroke();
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

    // Nemici tematici (sprite orientati + scudi + medico + stun + status)
    for (const e of game.enemies) {
        drawEnemySprite(ctx, e, now);
    }

    // Proiettili con scia luminosa potenziata & Fulmini / Raggi Laser multi-segmento
    for (const p of game.projectiles) {
        const tx = p.target && p.target.hp > 0 ? p.target.x : p.tx;
        const ty = p.target && p.target.hp > 0 ? p.target.y : p.ty;
        const dx = tx - p.x;
        const dy = ty - p.y;
        const dist = Math.hypot(dx, dy) || 1;
        const tailLen = Math.min(24, p.radius * 4.4);
        ctx.save();
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = Math.max(2.6, p.radius * 1.35);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - (dx / dist) * tailLen, p.y - (dy / dist) * tailLen);
        ctx.stroke();
        ctx.globalAlpha = 0.28;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.radius * 2.1, 0, Math.PI * 2);
        ctx.fillStyle = p.color; ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.radius * 1.1, 0, Math.PI * 2);
        ctx.fillStyle = p.color; ctx.fill();
        ctx.beginPath(); ctx.arc(p.x, p.y, p.radius * 0.52, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; ctx.fill();
        ctx.restore();
    }
    for (const a of game.lightningArcs) {
        ctx.save();
        ctx.beginPath(); ctx.moveTo(a.x1, a.y1);
        if (a.straight) {
            ctx.lineTo(a.x2, a.y2);
        } else {
            const p1x = a.x1 + (a.x2 - a.x1) * 0.33 + (Math.random() - 0.5) * 16;
            const p1y = a.y1 + (a.y2 - a.y1) * 0.33 + (Math.random() - 0.5) * 16;
            const p2x = a.x1 + (a.x2 - a.x1) * 0.66 + (Math.random() - 0.5) * 16;
            const p2y = a.y1 + (a.y2 - a.y1) * 0.66 + (Math.random() - 0.5) * 16;
            ctx.lineTo(p1x, p1y); ctx.lineTo(p2x, p2y); ctx.lineTo(a.x2, a.y2);
        }
        ctx.strokeStyle = a.color;
        ctx.globalAlpha = 0.38;
        ctx.lineWidth = a.thick ? 9 : 5.5;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.lineWidth = a.thick ? 3.8 : 2.2;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = a.thick ? 1.6 : 0.9;
        ctx.stroke();
        ctx.restore();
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
        const maxL = f.maxLife || 0.85;
        const age = Math.max(0, maxL - f.life);
        const popScale = age < 0.09
            ? (0.5 + (age / 0.09) * 0.75)
            : (age < 0.2 ? (1.25 - ((age - 0.09) / 0.11) * 0.25) : 1.0);
        const isCrit = String(f.text).includes('!');
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.scale(popScale, popScale);
        ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.6));
        ctx.font = isCrit ? '900 18px "Exo 2", sans-serif' : '800 13px "Exo 2", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#0B0F1A';
        ctx.lineWidth = isCrit ? 3.5 : 2.6;
        ctx.lineJoin = 'round';
        ctx.strokeText(f.text, 0, 0);
        ctx.fillStyle = isCrit ? '#FACC15' : f.color;
        ctx.fillText(f.text, 0, 0);
        ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Vignettatura rossa quando la base subisce danno
    if (game.baseHurtFlash > 0) {
        const a = Math.min(0.45, game.baseHurtFlash * 1.15);
        const vg = ctx.createRadialGradient(rect.width / 2, rect.height / 2, Math.min(rect.width, rect.height) * 0.28, rect.width / 2, rect.height / 2, Math.max(rect.width, rect.height) * 0.68);
        vg.addColorStop(0, 'rgba(220, 38, 38, 0)');
        vg.addColorStop(1, `rgba(220, 38, 38, ${a})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, rect.width, rect.height);
    }
}
