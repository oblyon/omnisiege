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
    const type = e.type || '';
    const sh = e.def?.shape || 'circle';
    const baseCol = e.slowTimer > 0 ? '#38bdf8' : e.color;
    const strokeCol = e.stunTimer > 0 ? '#fde047' : (e.acidTimer > 0 ? '#a3e635' : (e.burnTimer > 0 ? '#fb923c' : '#0b1120'));
    const strokeW = (e.burnTimer > 0 || e.acidTimer > 0 || e.stunTimer > 0) ? 2.4 : 1.5;
    const angle = Math.atan2(-e.y, -e.x);
    const pulse = 0.5 + 0.5 * Math.sin(now * 0.012 + (e.x + e.y) * 0.05);

    const isHover = (sh === 'tri' || sh === 'circle' || sh === 'diamond' || e.isBoss);
    const extrudeH = e.isBoss ? 8.5 : (sh === 'hex' ? 5.8 : (sh === 'diamond' ? 4.8 : 4.0));
    const bobY = isHover ? (Math.sin(now * 0.008 + (e.x + e.y) * 0.04) * (e.isBoss ? 2.2 : 1.5)) : 0;

    ctx.save();
    ctx.translate(e.x, e.y);

    // 1. Ombra morbida ellittica proiettata a terra (si restringe leggermente col fluttuare)
    const shScale = Math.max(0.82, 1 - bobY * 0.04);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.52)';
    ctx.beginPath();
    ctx.ellipse(2.5, extrudeH + 3.5, r * 1.12 * shScale, r * 0.72 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Estrusione 2.5D inferiore (spessore solido scuro sotto lo scafo)
    ctx.save();
    ctx.translate(0, extrudeH - bobY * 0.45);
    ctx.rotate(angle);
    ctx.fillStyle = '#070c18';
    ctx.strokeStyle = '#04070f';
    ctx.lineWidth = 1.4;
    if (e.isBoss || sh === 'oct') {
        poly(ctx, 8, r, Math.PI / 8);
    } else if (sh === 'tri') {
        ctx.beginPath();
        ctx.moveTo(r + 3, 0); ctx.lineTo(-r * 0.85, -r * 0.88);
        ctx.lineTo(-r * 0.42, 0); ctx.lineTo(-r * 0.85, r * 0.88);
        ctx.closePath();
    } else if (sh === 'hex') {
        poly(ctx, 6, r, 0);
    } else if (sh === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(r + 2, 0); ctx.lineTo(0, -r * 0.86);
        ctx.lineTo(-r, 0); ctx.lineTo(0, r * 0.86);
        ctx.closePath();
    } else {
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 3. Corpo superiore elevato in Semi-2.5D orientato verso la base centrale
    ctx.save();
    ctx.translate(0, -bobY);
    ctx.rotate(angle);

    if (e.isBoss || sh === 'oct') {
        // BOSS / INCROCIATORE: scafo ottagonale corazzato multi-livello + propulsori + nucleo
        // Fiamme propulsori posteriori
        ctx.fillStyle = e.type === 'boss_void' ? '#f472b6' : '#fb923c';
        ctx.beginPath();
        ctx.moveTo(-r * 0.85, -r * 0.42);
        ctx.lineTo(-r * (1.28 + pulse * 0.22), -r * 0.28);
        ctx.lineTo(-r * 0.85, -r * 0.14);
        ctx.moveTo(-r * 0.85, r * 0.14);
        ctx.lineTo(-r * (1.28 + pulse * 0.22), r * 0.28);
        ctx.lineTo(-r * 0.85, r * 0.42);
        ctx.fill();

        // Scafo esterno
        poly(ctx, 8, r, Math.PI / 8);
        ctx.fillStyle = baseCol;
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = e.acidTimer > 0 ? '#a3e635' : (e.burnTimer > 0 ? '#fb923c' : '#fef08a');
        ctx.stroke();

        // Piastre corazzate laterali
        ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
        ctx.fillRect(-r * 0.55, -r * 0.72, r * 0.9, r * 0.28);
        ctx.fillRect(-r * 0.55, r * 0.44, r * 0.9, r * 0.28);

        // Ponte interno + nucleo pulsante
        poly(ctx, 6, r * 0.52, 0);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(r * 0.12, 0, r * (0.24 + pulse * 0.06), 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
    } else if (sh === 'tri') {
        // VELOCI (Scout, Predone, Spettro Crio, Imp, Tessitore, Assassino): freccia aerodinamica + scia
        ctx.strokeStyle = baseCol;
        ctx.globalAlpha = 0.38;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.9, -r * 0.3); ctx.lineTo(-r * (1.7 + pulse * 0.4), -r * 0.3);
        ctx.moveTo(-r * 0.9, r * 0.3);  ctx.lineTo(-r * (1.7 + pulse * 0.4), r * 0.3);
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.beginPath();
        ctx.moveTo(r + 3, 0);
        ctx.lineTo(-r * 0.85, -r * 0.88);
        ctx.lineTo(-r * 0.42, 0);
        ctx.lineTo(-r * 0.85, r * 0.88);
        ctx.closePath();
        ctx.fillStyle = baseCol;
        ctx.fill();
        ctx.lineWidth = strokeW;
        ctx.strokeStyle = strokeCol;
        ctx.stroke();

        // Abitacolo/occhio luminoso
        ctx.beginPath();
        ctx.moveTo(r * 0.5, 0);
        ctx.lineTo(-r * 0.1, -r * 0.28);
        ctx.lineTo(-r * 0.1, r * 0.28);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.fill();
    } else if (sh === 'hex') {
        // CORAZZATI (Corazzato, Scarabeo, Golem Brina, Ossidiana, Costrutto Runico, Juggernaut)
        // Cingoli/spalle laterali
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-r * 0.72, -r * 0.98, r * 1.35, r * 0.32);
        ctx.fillRect(-r * 0.72, r * 0.66, r * 1.35, r * 0.32);

        // Scafo esagonale
        poly(ctx, 6, r, 0);
        ctx.fillStyle = baseCol;
        ctx.fill();
        ctx.lineWidth = strokeW;
        ctx.strokeStyle = strokeCol;
        ctx.stroke();

        // Piastra superiore con riflesso
        poly(ctx, 6, r * 0.56, 0);
        ctx.fillStyle = type === 'obsidian' ? '#ea580c' : 'rgba(15, 23, 42, 0.45)';
        ctx.fill();
        ctx.strokeStyle = type === 'runic' ? '#f0abfc' : 'rgba(255,255,255,0.32)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Muso / canna frontale
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fillRect(r * 0.2, -2.2, r * 0.62, 4.4);
    } else if (sh === 'diamond') {
        // SPECIALI (Scorpione, Scheggia, Piromante, Acolito, Divoratore)
        ctx.beginPath();
        ctx.moveTo(r + 2, 0);
        ctx.lineTo(0, -r * 0.86);
        ctx.lineTo(-r, 0);
        ctx.lineTo(0, r * 0.86);
        ctx.closePath();
        ctx.fillStyle = baseCol;
        ctx.fill();
        ctx.lineWidth = strokeW;
        ctx.strokeStyle = strokeCol;
        ctx.stroke();

        // Sfaccettatura interna
        ctx.beginPath();
        ctx.moveTo(r * 0.48, 0);
        ctx.lineTo(0, -r * 0.42);
        ctx.lineTo(-r * 0.48, 0);
        ctx.lineTo(0, r * 0.42);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255,255,255,0.36)';
        ctx.fill();

        // Piccolo nucleo
        ctx.beginPath();
        ctx.arc(r * 0.15, 0, r * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
    } else {
        // DRONE BASE & FRAMMENTO VUOTO: corpo circolare con alette e propulsore posteriore
        // Propulsore
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(-r * 0.8, -r * 0.28);
        ctx.lineTo(-r * (1.28 + pulse * 0.25), 0);
        ctx.lineTo(-r * 0.8, r * 0.28);
        ctx.closePath();
        ctx.fill();

        // Alette laterali
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.fillRect(-r * 0.35, -r * 1.05, r * 0.55, r * 0.3);
        ctx.fillRect(-r * 0.35, r * 0.75, r * 0.55, r * 0.3);

        // Corpo
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = baseCol;
        ctx.fill();
        ctx.lineWidth = strokeW;
        ctx.strokeStyle = strokeCol;
        ctx.stroke();

        // Visore frontale
        ctx.beginPath();
        ctx.arc(r * 0.32, 0, r * 0.34, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(r * 0.4, 0, r * 0.15, 0, Math.PI * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
    }

    drawFamilyAccents(ctx, getEnemyFamily(e.type), r, e.color, Boolean(e.isBoss), Boolean(e.isBoss && e.hp <= e.maxHp * 0.5));
    // Riflesso speculare 2.5D (luce dall'alto)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.18, -r * 0.22, r * 0.46, r * 0.26, -0.4, 0, Math.PI * 2);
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
        ctx.strokeStyle = '#ecfdf5';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, 0); ctx.lineTo(4, 0);
        ctx.moveTo(0, -4); ctx.lineTo(0, 4);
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
