const SPRITE_CACHE = new Map();

function getEnemyFamily(type) {
    if (!type) return 'orbital';
    if (/raider|scarab|scorpion|dune|sand_mite/.test(type)) return 'dune';
    if (/shard|frost|cryo/.test(type)) return 'cryo';
    if (/magma|obsidian|pyro|ash/.test(type)) return 'magma';
    if (/acolyte|runic|weaver|arcane/.test(type)) return 'arcane';
    if (/void|juggernaut|phase/.test(type)) return 'void';
    if (/cyber/.test(type)) return 'cyber';
    if (/solar/.test(type)) return 'solar';
    if (/briar|spore|treant|bloom|forest/.test(type)) return 'forest';
    if (/anubis|gold_beetle|sand_golem|sun_priest|pharaoh/.test(type)) return 'ruins';
    if (/abyss|glitch|dread|nexus/.test(type)) return 'abyss';
    if (/seraph|star_lancer|aegis|celestial/.test(type)) return 'celestial';
    return 'orbital';
}

function drawFamilyAccents(c, fam, r, col, isBoss, damaged) {
    c.save();
    if (fam === 'dune') {
        // Zampe/chele laterali
        c.strokeStyle = '#fef3c7';
        c.lineWidth = isBoss ? 2.4 : 1.5;
        for (const sgn of [-1, 1]) {
            c.beginPath();
            c.moveTo(r * 0.25, sgn * r * 0.65);
            c.lineTo(r * 0.88, sgn * r * 1.05);
            c.moveTo(-r * 0.2, sgn * r * 0.72);
            c.lineTo(-r * 0.65, sgn * r * 1.08);
            c.stroke();
        }
    } else if (fam === 'cryo') {
        // Punte cristalline
        c.strokeStyle = '#e0f2fe';
        c.lineWidth = 1.5;
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + Math.PI / 4;
            c.beginPath();
            c.moveTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5);
            c.lineTo(Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12);
            c.stroke();
        }
    } else if (fam === 'magma') {
        // Crepe laviche incandescenti
        c.strokeStyle = '#fde047';
        c.lineWidth = isBoss ? 2 : 1.3;
        c.beginPath();
        c.moveTo(-r * 0.45, -r * 0.2); c.lineTo(0, r * 0.1); c.lineTo(r * 0.42, -r * 0.3);
        c.moveTo(0, r * 0.1); c.lineTo(-r * 0.15, r * 0.5);
        c.stroke();
    } else if (fam === 'arcane') {
        // Anello runico luminoso
        c.strokeStyle = '#f5d0fe';
        c.lineWidth = 1.3;
        c.setLineDash([3, 3]);
        c.beginPath();
        c.arc(0, 0, r * 0.68, 0, Math.PI * 2);
        c.stroke();
        c.setLineDash([]);
    } else if (fam === 'void') {
        // Nucleo oscuro con fessura neon
        c.fillStyle = '#090414';
        c.beginPath();
        c.arc(0, 0, r * 0.42, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#f472b6';
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(-r * 0.45, 0); c.lineTo(r * 0.45, 0);
        c.stroke();
    } else if (fam === 'cyber') {
        // Visore rettangolare + linee circuito
        c.fillStyle = '#a7f3d0';
        c.fillRect(r * 0.18, -r * 0.26, r * 0.36, r * 0.52);
        c.strokeStyle = '#064e3b';
        c.lineWidth = 1.2;
        c.strokeRect(-r * 0.42, -r * 0.42, r * 0.84, r * 0.84);
    } else if (fam === 'solar') {
        // Raggi corona solare
        c.strokeStyle = '#fef08a';
        c.lineWidth = isBoss ? 2.2 : 1.4;
        for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            c.beginPath();
            c.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78);
            c.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15);
            c.stroke();
        }
    } else if (fam === 'forest') {
        // Germogli e spore bioluminescenti
        c.fillStyle = '#bef264';
        for (let i = 0; i < 3; i++) {
            const a = (i * Math.PI * 2) / 3;
            c.beginPath();
            c.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, isBoss ? 3.2 : 2, 0, Math.PI * 2);
            c.fill();
        }
    } else if (fam === 'ruins') {
        // Cresta dorata del deserto
        c.strokeStyle = '#fef08a';
        c.lineWidth = isBoss ? 2.2 : 1.5;
        c.beginPath();
        c.moveTo(-r * 0.45, -r * 0.55); c.lineTo(r * 0.4, 0); c.lineTo(-r * 0.45, r * 0.55);
        c.stroke();
    } else if (fam === 'abyss') {
        // Schegge glitch neon ciano/viola
        c.strokeStyle = '#22d3ee';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(-r * 0.5, -r * 0.4); c.lineTo(r * 0.5, -r * 0.15);
        c.moveTo(-r * 0.4, r * 0.35); c.lineTo(r * 0.45, r * 0.2);
        c.stroke();
    } else if (fam === 'celestial') {
        // Ali radianti celesti
        c.strokeStyle = '#fef08a';
        c.lineWidth = isBoss ? 2.4 : 1.6;
        for (const sgn of [-1, 1]) {
            c.beginPath();
            c.moveTo(0, sgn * r * 0.5);
            c.quadraticCurveTo(-r * 0.4, sgn * r * 1.25, -r * 0.95, sgn * r * 0.9);
            c.stroke();
        }
    }
    if (isBoss && damaged) {
        // Fase 2 Boss: crepe rosse luminose + anello d'allarme
        c.strokeStyle = '#ff4d4f';
        c.lineWidth = 2.2;
        c.beginPath();
        c.arc(0, 0, r * 1.06, 0, Math.PI * 2);
        c.stroke();
        c.strokeStyle = '#fef08a';
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(-r * 0.6, -r * 0.35); c.lineTo(r * 0.1, 0); c.lineTo(r * 0.55, r * 0.4);
        c.moveTo(r * 0.4, -r * 0.5); c.lineTo(-r * 0.2, r * 0.45);
        c.stroke();
    }
    c.restore();
}

/* Rendering Canvas 2D dei 25 Nemici Tematici (orientati verso la base + dettagli + status) */

function poly(ctx, sides, r, rot = 0) {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
        const a = rot + (i * Math.PI * 2) / sides;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
}

export function drawEnemySprite(ctx, e, now) {
    const r = e.radius;
    const sh = e.def?.shape || 'circle';
    const baseCol = e.slowTimer > 0 ? '#38bdf8' : e.color;
    const strokeCol = e.stunTimer > 0 ? '#fde047' : (e.acidTimer > 0 ? '#a3e635' : (e.burnTimer > 0 ? '#fb923c' : '#0b0f1a'));
    const strokeW = (e.burnTimer > 0 || e.acidTimer > 0 || e.stunTimer > 0) ? 2.4 : 1.7;
    const angle = Math.atan2(-e.y, -e.x);
    const phase = now * 0.011 + (e.x + e.y) * 0.05;
    const pulse = 0.5 + 0.5 * Math.sin(phase);
    const marchStep = Math.sin(phase);
    const bobY = Math.abs(marchStep) * (e.isBoss ? 2.4 : 1.9);
    const extrudeH = e.isBoss ? 8.0 : (sh === 'hex' ? 6.0 : (sh === 'diamond' ? 5.0 : 4.2));

    const stagger = (e.hitFlash || 0) > 0 ? Math.min(3.5, (e.hitFlash || 0) * 18) : 0;
    const stX = -Math.cos(angle) * stagger;
    const stY = -Math.sin(angle) * stagger;

    ctx.save();
    ctx.translate(e.x + stX, e.y + stY);

    // 1. Ombra morbida ellittica a terra (si adatta al passo di marcia)
    const shScale = Math.max(0.84, 1 - bobY * 0.045);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.56)';
    ctx.beginPath();
    ctx.ellipse(2, extrudeH + 3.2, r * 1.12 * shScale, r * 0.72 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Estrusione 2.5D inferiore (spessore solido scuro sotto il guerriero)
    ctx.save();
    ctx.translate(0, extrudeH - bobY * 0.45);
    ctx.rotate(angle);
    ctx.fillStyle = '#070c18';
    ctx.strokeStyle = '#04070f';
    ctx.lineWidth = 1.5;
    if (e.isBoss || sh === 'oct') {
        poly(ctx, 8, r * 0.98, Math.PI / 8);
    } else if (sh === 'hex') {
        ctx.beginPath(); ctx.roundRect(-r * 0.82, -r * 0.92, r * 1.64, r * 1.84, r * 0.35);
    } else if (sh === 'tri') {
        ctx.beginPath();
        ctx.moveTo(r * 1.05, 0); ctx.lineTo(-r * 0.95, -r * 0.85);
        ctx.lineTo(-r * 0.55, 0); ctx.lineTo(-r * 0.95, r * 0.85);
        ctx.closePath();
    } else {
        ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 3. Corpo 2.5D Medievale orientato verso la Fortezza
    ctx.save();
    ctx.translate(0, -bobY);
    ctx.rotate(angle);

    if (e.isBoss || sh === 'oct') {
        // BOSS MEDIEVALE: Signore della Guerra con mantello reale, spallacci cornuti, scudo torre, ascia e corona d'oro
        // Mantello reale sventolante dietro
        ctx.fillStyle = baseCol;
        ctx.strokeStyle = '#0b0f1a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.35, -r * 0.76);
        ctx.lineTo(-r * (1.28 + pulse * 0.14), -r * (0.52 + marchStep * 0.08));
        ctx.lineTo(-r * (1.28 + pulse * 0.14), r * (0.52 - marchStep * 0.08));
        ctx.lineTo(-r * 0.35, r * 0.76);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Grande Ascia / Spadone da guerra sul fianco destro
        ctx.fillStyle = '#78350F';
        ctx.fillRect(-r * 0.2, r * 0.62, r * 1.38, r * 0.16);
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#0b0f1a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(r * 0.72, r * 0.56);
        ctx.quadraticCurveTo(r * 1.28, r * 0.88, r * 0.78, r * 1.18);
        ctx.lineTo(r * 0.68, r * 0.82);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Spallacci corazzati massicci
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-r * 0.62, -r * 0.94, r * 1.18, r * 1.88, r * 0.42); ctx.fill(); ctx.stroke();

        // Scudo Torre frontale (fianco sinistro/anteriore)
        ctx.fillStyle = baseCol;
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(r * 0.25, -r * 0.88, r * 0.56, r * 1.15, r * 0.22); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#0b0f1a'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(r * 0.53, -r * 0.76); ctx.lineTo(r * 0.53, r * 0.14); ctx.stroke();

        // Elmo Cornuto + Corona Dorata al centro
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#0b0f1a';
        ctx.lineWidth = 1.6;
        // Corna laterali
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.48); ctx.quadraticCurveTo(r * 0.15, -r * 1.05, r * 0.52, -r * 0.86); ctx.lineTo(r * 0.22, -r * 0.42); ctx.closePath();
        ctx.moveTo(0, r * 0.48); ctx.quadraticCurveTo(r * 0.15, r * 1.05, r * 0.52, r * 0.86); ctx.lineTo(r * 0.22, r * 0.42); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Calotta elmo
        ctx.beginPath(); ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2);
        ctx.fillStyle = '#64748b'; ctx.fill();
        ctx.strokeStyle = strokeCol; ctx.lineWidth = 2; ctx.stroke();
        // Visiera scura + occhi ardenti
        ctx.fillStyle = '#0b0f1a';
        ctx.fillRect(r * 0.22, -r * 0.28, r * 0.24, r * 0.56);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(r * 0.34, -r * 0.13, r * 0.08, 0, Math.PI * 2);
        ctx.arc(r * 0.34, r * 0.13, r * 0.08, 0, Math.PI * 2);
        ctx.fill();
        // Corona d'oro
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#0b0f1a';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-r * 0.22, -r * 0.28); ctx.lineTo(r * 0.08, -r * 0.14);
        ctx.lineTo(-r * 0.12, 0); ctx.lineTo(r * 0.08, r * 0.14);
        ctx.lineTo(-r * 0.22, r * 0.28); ctx.lineTo(-r * 0.34, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
    } else if (sh === 'hex') {
        // CAVALIERE PESANTE: Spallacci d'acciaio, Scudo Araldico frontale, Elmo Crociato con pennacchio e Martello
        // Martello / Spada sul fianco destro
        ctx.fillStyle = '#92400E';
        ctx.fillRect(0, r * 0.62, r * 0.92, r * 0.2);
        ctx.fillStyle = '#cbd5e1';
        ctx.strokeStyle = '#0b0f1a';
        ctx.lineWidth = 1.4;
        ctx.fillRect(r * 0.72, r * 0.44, r * 0.34, r * 0.56);
        ctx.strokeRect(r * 0.72, r * 0.44, r * 0.34, r * 0.56);

        // Spalle corazzate
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = strokeW;
        ctx.beginPath(); ctx.roundRect(-r * 0.75, -r * 0.88, r * 1.4, r * 1.76, r * 0.4); ctx.fill(); ctx.stroke();

        // Scudo araldico curvo davanti
        ctx.fillStyle = baseCol;
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(r * 0.95, 0);
        ctx.quadraticCurveTo(r * 0.82, -r * 0.82, r * 0.32, -r * 0.86);
        ctx.lineTo(r * 0.32, r * 0.86);
        ctx.quadraticCurveTo(r * 0.82, r * 0.82, r * 0.95, 0);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Elmo da crociato centrato
        ctx.fillStyle = '#94a3b8';
        ctx.strokeStyle = '#0b0f1a';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(-r * 0.08, 0, r * 0.52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Pennacchio colorato
        ctx.fillStyle = baseCol;
        ctx.beginPath(); ctx.ellipse(-r * 0.42, 0, r * 0.36, r * 0.18, 0, 0, Math.PI * 2); ctx.fill();
        // Visiera croce
        ctx.fillStyle = '#0b0f1a';
        ctx.fillRect(r * 0.14, -r * 0.24, r * 0.18, r * 0.48);
    } else if (sh === 'tri') {
        // PREDONE / ASSASSINO MEDIEVALE: Mantello a doppia coda, cappuccio a punta e doppie daghe
        // Scia veloce
        ctx.strokeStyle = baseCol;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-r * 0.95, -r * 0.35); ctx.lineTo(-r * (1.65 + pulse * 0.3), -r * 0.35);
        ctx.moveTo(-r * 0.95, r * 0.35);  ctx.lineTo(-r * (1.65 + pulse * 0.3), r * 0.35);
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Doppie daghe d'acciaio in avanti
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#0b0f1a';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(r * 1.28, -r * 0.38); ctx.lineTo(r * 0.32, -r * 0.66); ctx.lineTo(r * 0.45, -r * 0.22); ctx.closePath();
        ctx.moveTo(r * 1.28, r * 0.38); ctx.lineTo(r * 0.32, r * 0.66); ctx.lineTo(r * 0.45, r * 0.22); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Mantello + cappuccio a punta
        ctx.beginPath();
        ctx.moveTo(r * 0.85, 0);
        ctx.lineTo(-r * 0.88, -r * 0.85);
        ctx.lineTo(-r * (0.45 + marchStep * 0.1), 0);
        ctx.lineTo(-r * 0.88, r * 0.85);
        ctx.closePath();
        ctx.fillStyle = baseCol; ctx.fill();
        ctx.lineWidth = strokeW; ctx.strokeStyle = strokeCol; ctx.stroke();

        // Viso in ombra + occhi luminosi
        ctx.fillStyle = '#0b0f1a';
        ctx.beginPath(); ctx.arc(r * 0.18, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(r * 0.32, -r * 0.12, r * 0.1, 0, Math.PI * 2);
        ctx.arc(r * 0.32, r * 0.12, r * 0.1, 0, Math.PI * 2);
        ctx.fill();
    } else if (sh === 'diamond') {
        // MAGO / ALCHIMISTA / GENIERE D'ASSEDIO: Tunica, cappello a punta, bastone runico o barile esplosivo
        if (e.def?.explodeOnDeath) {
            // Barile di polvere nera + scintilla sul fianco destro
            ctx.fillStyle = '#92400E';
            ctx.strokeStyle = '#0b0f1a';
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.roundRect(r * 0.1, r * 0.42, r * 0.72, r * 0.54, 3); ctx.fill(); ctx.stroke();
            ctx.fillStyle = pulse > 0.5 ? '#fde047' : '#fb923c';
            ctx.beginPath(); ctx.arc(r * 0.86, r * 0.68, 2.8, 0, Math.PI * 2); ctx.fill();
        } else {
            // Bastone arcano con sfera luminosa
            ctx.strokeStyle = '#92400E'; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.65); ctx.lineTo(r * 0.95, r * 0.65); ctx.stroke();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(r * 0.98, r * 0.65, r * 0.24, 0, Math.PI * 2); ctx.fill();
        }

        // Tunica romboidale / mantello
        ctx.beginPath();
        ctx.moveTo(r * 0.92, 0); ctx.lineTo(0, -r * 0.88);
        ctx.lineTo(-r * 0.95, 0); ctx.lineTo(0, r * 0.88);
        ctx.closePath();
        ctx.fillStyle = baseCol; ctx.fill();
        ctx.lineWidth = strokeW; ctx.strokeStyle = strokeCol; ctx.stroke();

        // Tesa + punta del cappello da mago 2.5D
        ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
        ctx.fillStyle = '#1e293b'; ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-r * 0.55, 0); ctx.lineTo(r * 0.18, -r * 0.36); ctx.lineTo(r * 0.18, r * 0.36); ctx.closePath();
        ctx.fillStyle = baseCol; ctx.fill(); ctx.strokeStyle = '#0b0f1a'; ctx.lineWidth = 1.2; ctx.stroke();
    } else {
        // FANTE MEDIEVALE / CHIERICO MEDICO: Mantello, elmo spangenhelm (o cappuccio sacro), scudo rotondo e spada/bastone
        // Mantello posteriore
        ctx.fillStyle = baseCol;
        ctx.strokeStyle = '#0b0f1a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-r * 0.25, -r * 0.68);
        ctx.lineTo(-r * (1.12 + marchStep * 0.1), -r * 0.44);
        ctx.lineTo(-r * (1.12 - marchStep * 0.1), r * 0.44);
        ctx.lineTo(-r * 0.25, r * 0.68);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        if (e.def?.healAura) {
            // Bastone sacro del Chierico
            ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(-r * 0.2, r * 0.68); ctx.lineTo(r * 0.96, r * 0.68); ctx.stroke();
            ctx.fillStyle = '#ecfdf5';
            ctx.beginPath(); ctx.arc(r * 0.98, r * 0.68, r * 0.22, 0, Math.PI * 2); ctx.fill();
        } else {
            // Scudo rotondo in legno/ferro (sinistra) + Spada d'acciaio (destra)
            ctx.fillStyle = '#92400E';
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.ellipse(r * 0.35, -r * 0.72, r * 0.46, r * 0.28, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            ctx.fillStyle = '#e2e8f0';
            ctx.strokeStyle = '#0b0f1a';
            ctx.lineWidth = 1.2;
            ctx.fillRect(r * 0.15, r * 0.56, r * 0.95, r * 0.22);
            ctx.strokeRect(r * 0.15, r * 0.56, r * 0.95, r * 0.22);
        }

        // Busto + Elmo Spangenhelm 2.5D
        ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
        ctx.fillStyle = baseCol; ctx.fill();
        ctx.lineWidth = strokeW; ctx.strokeStyle = strokeCol; ctx.stroke();

        ctx.beginPath(); ctx.arc(r * 0.08, 0, r * 0.54, 0, Math.PI * 2);
        ctx.fillStyle = e.def?.healAura ? '#ecfdf5' : '#94a3b8'; ctx.fill();
        ctx.strokeStyle = '#0b0f1a'; ctx.lineWidth = 1.4; ctx.stroke();
        if (!e.def?.healAura) {
            ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(-r * 0.4, 0); ctx.lineTo(r * 0.58, 0); ctx.stroke();
        }
    }

    drawFamilyAccents(ctx, getEnemyFamily(e.type), r, e.color, Boolean(e.isBoss), Boolean(e.isBoss && e.hp <= e.maxHp * 0.5));
    // Riflesso speculare 2.5D (luce dall'alto)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.16, -r * 0.22, r * 0.42, r * 0.24, -0.4, 0, Math.PI * 2);
    ctx.fill();
    if (e.hitFlash > 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore(); // fine rotazione

    // Croce verde per nemici Medici
    if (e.def?.healAura) {
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(-4, -bobY); ctx.lineTo(4, -bobY);
        ctx.moveTo(0, -4 - bobY); ctx.lineTo(0, 4 - bobY);
        ctx.stroke();
        ctx.strokeStyle = '#ecfdf5';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-4, -bobY); ctx.lineTo(4, -bobY);
        ctx.moveTo(0, -4 - bobY); ctx.lineTo(0, 4 - bobY);
        ctx.stroke();
    }

    // Effetto visivo Gelo (cristallini attorno)
    if (e.slowTimer > 0) {
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.8)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, r + 2.5, 0, Math.PI * 2);
        ctx.stroke();
    }

    // Scudo energetico traslucido se presente
    if (e.shield > 0) {
        ctx.beginPath();
        ctx.arc(0, 0, r + 4.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(103, 232, 249, 0.12)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(103, 232, 249, 0.88)';
        ctx.lineWidth = 1.8;
        ctx.stroke();
    }

    // Barra HP + barra Scudo (mostrata solo se danneggiato, boss o con scudo)
    if (e.hp < e.maxHp || e.isBoss || (e.maxShield > 0 && e.shield > 0)) {
    const bw = Math.max(22, r * 2.25);
    const bh = e.isBoss ? 5 : 4;
    const by = -r - 11;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.fillRect(-bw / 2 - 1, by - 1, bw + 2, bh + 2);
    const hpRatio = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = e.isBoss ? '#e879f9' : (hpRatio > 0.5 ? '#22c55e' : (hpRatio > 0.25 ? '#fbbf24' : '#ef4444'));
    ctx.fillRect(-bw / 2, by, bw * hpRatio, bh);
    if (e.maxShield > 0 && e.shield > 0) {
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(-bw / 2, by - 3.5, bw * Math.max(0, e.shield / e.maxShield), 2.5);
    }
    }

    ctx.restore();
}
