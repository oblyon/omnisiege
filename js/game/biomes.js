/* Biomi Procedurali Cached (Offscreen Canvas) per le 6 Zone di OmniSiege */
const biomeCache = new Map();

function seededRand(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}

function drawHexTile(c, cx, cy, r) {
    c.beginPath();
    for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath();
}

function drawOrbitalBiome(c, R, rand) {
    // Piattaforma stazione spaziale esagonale tenue
    const hexR = 38;
    const dx = hexR * 1.5;
    const dy = hexR * Math.sqrt(3);
    c.strokeStyle = 'rgba(56, 189, 248, 0.065)';
    c.lineWidth = 1;
    for (let col = -12; col <= 12; col++) {
        for (let row = -12; row <= 12; row++) {
            const x = col * dx;
            const y = row * dy + (col % 2 !== 0 ? dy / 2 : 0);
            const dist = Math.hypot(x, y);
            if (dist < R - 20 && dist > 48) {
                drawHexTile(c, x, y, hexR - 2);
                c.stroke();
            }
        }
    }
    // Piastre strutturali radiali
    c.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    c.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        c.beginPath();
        c.moveTo(Math.cos(a) * 65, Math.sin(a) * 65);
        c.lineTo(Math.cos(a) * (R - 15), Math.sin(a) * (R - 15));
        c.stroke();
    }
    // Detriti asteroidali ai bordi
    for (let i = 0; i < 24; i++) {
        const a = rand() * Math.PI * 2;
        const d = R * 0.72 + rand() * (R * 0.25);
        const rx = Math.cos(a) * d;
        const ry = Math.sin(a) * d;
        const rad = 6 + rand() * 14;
        c.save();
        c.translate(rx, ry);
        c.rotate(rand() * Math.PI);
        c.beginPath();
        for (let k = 0; k < 6; k++) {
            const ka = (k * Math.PI * 2) / 6;
            const kr = rad * (0.7 + rand() * 0.4);
            if (k === 0) c.moveTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
            else c.lineTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
        }
        c.closePath();
        c.fillStyle = 'rgba(30, 41, 59, 0.58)';
        c.fill();
        c.strokeStyle = 'rgba(100, 116, 139, 0.22)';
        c.lineWidth = 1.2;
        c.stroke();
        c.restore();
    }
}

function drawDuneBiome(c, R, rand) {
    // Onde di sabbia marziana morbide
    for (let i = -6; i <= 6; i++) {
        c.beginPath();
        const yBase = i * 74;
        c.moveTo(-R, yBase);
        c.bezierCurveTo(-R * 0.4, yBase - 36, R * 0.4, yBase + 36, R, yBase - 12);
        c.lineTo(R, yBase + 42);
        c.bezierCurveTo(R * 0.4, yBase + 72, -R * 0.4, yBase + 10, -R, yBase + 42);
        c.closePath();
        c.fillStyle = i % 2 === 0 ? 'rgba(234, 88, 12, 0.065)' : 'rgba(251, 146, 60, 0.045)';
        c.fill();
        c.strokeStyle = 'rgba(251, 146, 60, 0.08)';
        c.lineWidth = 1.2;
        c.stroke();
    }
    // Rocce desertiche lungo il perimetro
    for (let i = 0; i < 20; i++) {
        const a = rand() * Math.PI * 2;
        const d = R * 0.68 + rand() * (R * 0.28);
        const rx = Math.cos(a) * d;
        const ry = Math.sin(a) * d;
        const rad = 8 + rand() * 16;
        c.save();
        c.translate(rx, ry);
        c.rotate(rand() * Math.PI);
        c.beginPath();
        for (let k = 0; k < 5; k++) {
            const ka = (k * Math.PI * 2) / 5;
            const kr = rad * (0.72 + rand() * 0.35);
            if (k === 0) c.moveTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
            else c.lineTo(Math.cos(ka) * kr, Math.sin(ka) * kr);
        }
        c.closePath();
        c.fillStyle = 'rgba(124, 45, 18, 0.42)';
        c.fill();
        c.strokeStyle = 'rgba(251, 146, 60, 0.22)';
        c.lineWidth = 1.2;
        c.stroke();
        c.restore();
    }
}

function drawFrostBiome(c, R, rand) {
    // Riflessi lastra glaciale
    const iceGrad = c.createRadialGradient(-80, -80, 30, 0, 0, R);
    iceGrad.addColorStop(0, 'rgba(186, 230, 253, 0.09)');
    iceGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.05)');
    iceGrad.addColorStop(1, 'rgba(14, 165, 233, 0.02)');
    c.fillStyle = iceGrad;
    c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.fill();

    // Crepe nel ghiaccio ramificate
    for (let i = 0; i < 14; i++) {
        const a = (i * Math.PI * 2) / 14 + (rand() - 0.5) * 0.25;
        let x = Math.cos(a) * (70 + rand() * 80);
        let y = Math.sin(a) * (70 + rand() * 80);
        c.beginPath();
        c.moveTo(x, y);
        let curA = a;
        for (let step = 0; step < 5; step++) {
            curA += (rand() - 0.5) * 0.55;
            const len = 35 + rand() * 48;
            x += Math.cos(curA) * len;
            y += Math.sin(curA) * len;
            c.lineTo(x, y);
        }
        c.strokeStyle = 'rgba(186, 230, 253, 0.16)';
        c.lineWidth = 1.4;
        c.stroke();
    }
    // Frammenti di brina esagonali
    for (let i = 0; i < 16; i++) {
        const a = rand() * Math.PI * 2;
        const d = R * 0.65 + rand() * (R * 0.3);
        drawHexTile(c, Math.cos(a) * d, Math.sin(a) * d, 8 + rand() * 10);
        c.fillStyle = 'rgba(125, 211, 252, 0.07)';
        c.fill();
        c.strokeStyle = 'rgba(186, 230, 253, 0.14)';
        c.lineWidth = 1;
        c.stroke();
    }
}

function drawVolcanicBiome(c, R, rand) {
    // Fessure laviche che si irradiano dalla caldera
    for (let i = 0; i < 7; i++) {
        const baseA = (i * Math.PI * 2) / 7 + (rand() - 0.5) * 0.2;
        const pts = [];
        let x = Math.cos(baseA) * 58;
        let y = Math.sin(baseA) * 58;
        pts.push([x, y]);
        let a = baseA;
        for (let step = 0; step < 6; step++) {
            a += (rand() - 0.5) * 0.45;
            const len = 52 + rand() * 38;
            x += Math.cos(a) * len;
            y += Math.sin(a) * len;
            pts.push([x, y]);
        }
        // Bagliore esterno lava
        c.beginPath();
        pts.forEach(([px, py], idx) => idx === 0 ? c.moveTo(px, py) : c.lineTo(px, py));
        c.strokeStyle = 'rgba(239, 68, 68, 0.18)';
        c.lineWidth = 14;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.stroke();
        // Nucleo arancio/giallo lava
        c.strokeStyle = 'rgba(251, 146, 60, 0.32)';
        c.lineWidth = 5;
        c.stroke();
        c.strokeStyle = 'rgba(254, 240, 138, 0.25)';
        c.lineWidth = 1.6;
        c.stroke();
    }
    // Fratture basaltiche scure
    c.strokeStyle = 'rgba(120, 113, 108, 0.12)';
    c.lineWidth = 1.2;
    for (let i = 0; i < 18; i++) {
        const a = rand() * Math.PI * 2;
        const d = 140 + rand() * (R - 180);
        drawHexTile(c, Math.cos(a) * d, Math.sin(a) * d, 18 + rand() * 14);
        c.stroke();
    }
}

function drawArcaneBiome(c, R) {
    // Cerchi runici concentrici + geometria sacra
    c.strokeStyle = 'rgba(232, 121, 249, 0.14)';
    c.lineWidth = 1.5;
    for (const r of [100, 195, 290, 380]) {
        c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
    }
    // Stella a 6 punte inscritta
    c.strokeStyle = 'rgba(251, 191, 36, 0.11)';
    c.lineWidth = 1.4;
    for (const rot of [0, Math.PI / 3]) {
        c.beginPath();
        for (let i = 0; i < 3; i++) {
            const a = rot + (i * Math.PI * 2) / 3;
            const x = Math.cos(a) * 290;
            const y = Math.sin(a) * 290;
            if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.closePath();
        c.stroke();
    }
    // Glifi runici sui nodi
    c.strokeStyle = 'rgba(251, 191, 36, 0.18)';
    for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        const gx = Math.cos(a) * 335;
        const gy = Math.sin(a) * 335;
        c.beginPath(); c.arc(gx, gy, 14, 0, Math.PI * 2); c.stroke();
        c.beginPath();
        c.moveTo(gx - 5, gy - 5); c.lineTo(gx + 5, gy + 5);
        c.moveTo(gx + 5, gy - 5); c.lineTo(gx - 5, gy + 5);
        c.stroke();
    }
}

function drawVoidBiome(c, R, rand) {
    // Spirale di accrescimento cosmica
    for (let arm = 0; arm < 4; arm++) {
        const baseA = (arm * Math.PI) / 2;
        c.beginPath();
        for (let t = 0; t <= 48; t++) {
            const frac = t / 48;
            const rad = 52 + frac * (R - 60);
            const a = baseA + frac * 2.15;
            const x = Math.cos(a) * rad;
            const y = Math.sin(a) * rad;
            if (t === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.strokeStyle = arm % 2 === 0 ? 'rgba(244, 63, 94, 0.13)' : 'rgba(192, 132, 252, 0.11)';
        c.lineWidth = 18;
        c.lineCap = 'round';
        c.stroke();
        c.strokeStyle = 'rgba(244, 114, 182, 0.14)';
        c.lineWidth = 3;
        c.stroke();
    }
    // Schegge dimensionali fluttuanti
    for (let i = 0; i < 26; i++) {
        const a = rand() * Math.PI * 2;
        const d = 120 + rand() * (R - 140);
        const rx = Math.cos(a) * d;
        const ry = Math.sin(a) * d;
        const s = 4 + rand() * 8;
        c.save();
        c.translate(rx, ry);
        c.rotate(rand() * Math.PI);
        c.beginPath();
        c.moveTo(0, -s); c.lineTo(s * 0.65, 0); c.lineTo(0, s); c.lineTo(-s * 0.65, 0);
        c.closePath();
        c.fillStyle = 'rgba(244, 63, 94, 0.16)';
        c.fill();
        c.restore();
    }
}

function drawCyberBiome(c, R, rand) {
    // Piste circuito PCB smeraldo + nodi chip
    c.strokeStyle = 'rgba(16, 185, 129, 0.14)';
    c.lineWidth = 1.6;
    for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        const r1 = 78 + (i % 3) * 28;
        const r2 = r1 + 110 + rand() * 80;
        const x1 = Math.cos(a) * r1;
        const y1 = Math.sin(a) * r1;
        const x2 = Math.cos(a) * r2;
        const y2 = Math.sin(a) * r2;
        const a2 = a + (i % 2 === 0 ? 0.22 : -0.22);
        const x3 = Math.cos(a2) * (r2 + 80);
        const y3 = Math.sin(a2) * (r2 + 80);
        c.beginPath();
        c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3);
        c.stroke();
        c.fillStyle = 'rgba(52, 211, 153, 0.28)';
        c.beginPath(); c.arc(x2, y2, 3.2, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(x3, y3, 2.5, 0, Math.PI * 2); c.fill();
    }
    // Quadretti chip lungo l'anello medio
    c.strokeStyle = 'rgba(52, 211, 153, 0.16)';
    for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const cx = Math.cos(a) * 320;
        const cy = Math.sin(a) * 320;
        c.strokeRect(cx - 12, cy - 12, 24, 24);
    }
}

function drawSolarBiome(c, R, rand) {
    // Corona solare dorata + flare radiali
    const solGrad = c.createRadialGradient(0, 0, 40, 0, 0, R);
    solGrad.addColorStop(0, 'rgba(250, 204, 21, 0.14)');
    solGrad.addColorStop(0.45, 'rgba(245, 158, 11, 0.08)');
    solGrad.addColorStop(1, 'rgba(234, 88, 12, 0.02)');
    c.fillStyle = solGrad;
    c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.fill();

    for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12 + (rand() - 0.5) * 0.15;
        c.beginPath();
        c.moveTo(Math.cos(a - 0.06) * 70, Math.sin(a - 0.06) * 70);
        c.quadraticCurveTo(
            Math.cos(a + 0.12) * (R * 0.55), Math.sin(a + 0.12) * (R * 0.55),
            Math.cos(a) * (R * 0.92), Math.sin(a) * (R * 0.92)
        );
        c.strokeStyle = i % 2 === 0 ? 'rgba(250, 204, 21, 0.18)' : 'rgba(251, 146, 60, 0.15)';
        c.lineWidth = 4;
        c.lineCap = 'round';
        c.stroke();
    }
    // Anelli solari sottili
    c.strokeStyle = 'rgba(254, 240, 138, 0.14)';
    c.lineWidth = 1.4;
    for (const r of [165, 310, 430]) {
        c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
    }
}

function drawForestBiome(c, R, rand) {
    // Radici bioluminescenti radiali + radure muschio
    const fGrad = c.createRadialGradient(0, 0, 35, 0, 0, R);
    fGrad.addColorStop(0, 'rgba(34, 197, 94, 0.10)');
    fGrad.addColorStop(0.55, 'rgba(21, 128, 61, 0.06)');
    fGrad.addColorStop(1, 'rgba(6, 78, 59, 0.02)');
    c.fillStyle = fGrad;
    c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.fill();

    for (let i = 0; i < 10; i++) {
        const baseA = (i * Math.PI * 2) / 10 + (rand() - 0.5) * 0.2;
        c.beginPath();
        let x = Math.cos(baseA) * 62, y = Math.sin(baseA) * 62;
        c.moveTo(x, y);
        let a = baseA;
        for (let s = 0; s < 5; s++) {
            a += (rand() - 0.5) * 0.42;
            x += Math.cos(a) * (60 + rand() * 35);
            y += Math.sin(a) * (60 + rand() * 35);
            c.lineTo(x, y);
        }
        c.strokeStyle = 'rgba(74, 222, 128, 0.16)';
        c.lineWidth = 4;
        c.lineCap = 'round';
        c.stroke();
    }
    // Chiome & spore bioluminescenti ai margini
    for (let i = 0; i < 28; i++) {
        const a = rand() * Math.PI * 2;
        const d = R * 0.64 + rand() * (R * 0.32);
        const rx = Math.cos(a) * d, ry = Math.sin(a) * d;
        c.beginPath(); c.arc(rx, ry, 10 + rand() * 18, 0, Math.PI * 2);
        c.fillStyle = i % 3 === 0 ? 'rgba(132, 204, 22, 0.10)' : 'rgba(22, 163, 74, 0.14)';
        c.fill();
    }
}

function drawRuinsBiome(c, R, rand) {
    // Pavimentazione dorata a lastre radiali + glifi piramidali
    c.strokeStyle = 'rgba(245, 158, 11, 0.14)';
    c.lineWidth = 1.6;
    for (const r of [110, 210, 315, 420]) {
        c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
    }
    // Quadrati sacri ruotati (tempio solare)
    c.strokeStyle = 'rgba(251, 191, 36, 0.12)';
    for (const rot of [0, Math.PI / 4]) {
        c.save(); c.rotate(rot);
        c.strokeRect(-220, -220, 440, 440);
        c.restore();
    }
    for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        const rx = Math.cos(a) * (350 + (i % 2) * 38);
        const ry = Math.sin(a) * (350 + (i % 2) * 38);
        c.fillStyle = 'rgba(217, 119, 6, 0.18)';
        c.fillRect(rx - 10, ry - 10, 20, 20);
        c.strokeStyle = 'rgba(253, 224, 71, 0.22)';
        c.strokeRect(rx - 10, ry - 10, 20, 20);
    }
}

function drawAbyssBiome(c, R, rand) {
    // Fenditure cyber-arcane viola & ciano
    for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        c.beginPath();
        c.moveTo(Math.cos(a) * 65, Math.sin(a) * 65);
        c.lineTo(Math.cos(a + 0.14) * 240, Math.sin(a + 0.14) * 240);
        c.lineTo(Math.cos(a - 0.08) * (R - 20), Math.sin(a - 0.08) * (R - 20));
        c.strokeStyle = i % 2 === 0 ? 'rgba(168, 85, 247, 0.18)' : 'rgba(34, 211, 238, 0.16)';
        c.lineWidth = 2.4;
        c.stroke();
    }
    for (let i = 0; i < 22; i++) {
        const a = rand() * Math.PI * 2;
        const d = 130 + rand() * (R - 160);
        drawHexTile(c, Math.cos(a) * d, Math.sin(a) * d, 10 + rand() * 14);
        c.fillStyle = i % 2 === 0 ? 'rgba(139, 92, 246, 0.08)' : 'rgba(34, 211, 238, 0.07)';
        c.fill();
        c.strokeStyle = 'rgba(232, 121, 249, 0.16)';
        c.lineWidth = 1;
        c.stroke();
    }
}

function drawCelestialBiome(c, R, rand) {
    // Santuario Celeste: anelli astrali dorati/ciano + costellazioni
    const celGrad = c.createRadialGradient(0, 0, 30, 0, 0, R);
    celGrad.addColorStop(0, 'rgba(34, 211, 238, 0.16)');
    celGrad.addColorStop(0.5, 'rgba(167, 139, 250, 0.08)');
    celGrad.addColorStop(1, 'rgba(253, 224, 71, 0.03)');
    c.fillStyle = celGrad;
    c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.fill();

    for (const [r, col] of [[115, 'rgba(34,211,238,0.20)'], [225, 'rgba(253,224,71,0.16)'], [335, 'rgba(167,139,250,0.18)'], [435, 'rgba(34,211,238,0.14)']]) {
        c.strokeStyle = col;
        c.lineWidth = 1.6;
        c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
    }
    // Stella a 8 punte celeste
    c.strokeStyle = 'rgba(253, 224, 71, 0.15)';
    c.lineWidth = 1.3;
    for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        c.beginPath();
        c.moveTo(Math.cos(a) * 70, Math.sin(a) * 70);
        c.lineTo(Math.cos(a) * 430, Math.sin(a) * 430);
        c.stroke();
    }
    // Stelle luminose
    for (let i = 0; i < 36; i++) {
        const a = rand() * Math.PI * 2;
        const d = 80 + rand() * (R - 100);
        c.fillStyle = i % 3 === 0 ? 'rgba(254, 240, 138, 0.45)' : 'rgba(165, 243, 252, 0.42)';
        c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, 1.4 + rand() * 2.2, 0, Math.PI * 2); c.fill();
    }
}

function draw3DPillar(c, x, y, r, h, topCol, sideCol, edgeCol, glowCol = null) {
    // Ombra proiettata a terra (luce top-left → ombra bottom-right)
    c.save();
    c.fillStyle = 'rgba(2, 6, 23, 0.52)';
    c.beginPath();
    c.ellipse(x + h * 0.45, y + h * 0.35 + r * 0.3, r * 1.18, r * 0.65, 0.25, 0, Math.PI * 2);
    c.fill();
    // Parete laterale estrusa 2.5D
    c.fillStyle = sideCol;
    c.beginPath();
    c.rect(x - r, y - h, r * 2, h);
    c.fill();
    c.beginPath();
    c.ellipse(x, y, r, r * 0.68, 0, 0, Math.PI * 2);
    c.fill();
    // Riflesso bordo sinistro illuminato
    c.strokeStyle = edgeCol;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(x - r, y - h); c.lineTo(x - r, y);
    c.stroke();
    // Faccia superiore 2.5D
    c.fillStyle = topCol;
    c.beginPath();
    c.ellipse(x, y - h, r, r * 0.68, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = edgeCol;
    c.lineWidth = 1.4;
    c.stroke();
    if (glowCol) {
        c.fillStyle = glowCol;
        c.beginPath();
        c.ellipse(x, y - h, r * 0.45, r * 0.3, 0, 0, Math.PI * 2);
        c.fill();
    }
    c.restore();
}

function draw3DCrystal(c, x, y, r, h, shadeCol, litCol) {
    c.save();
    c.fillStyle = 'rgba(2, 6, 23, 0.48)';
    c.beginPath();
    c.ellipse(x + h * 0.35, y + 4, r * 1.2, r * 0.55, 0.2, 0, Math.PI * 2);
    c.fill();
    // Faccia destra in ombra
    c.fillStyle = shadeCol;
    c.beginPath();
    c.moveTo(x, y - h);
    c.lineTo(x + r, y - r * 0.3);
    c.lineTo(x, y + r * 0.55);
    c.closePath();
    c.fill();
    // Faccia sinistra illuminata
    c.fillStyle = litCol;
    c.beginPath();
    c.moveTo(x, y - h);
    c.lineTo(x - r, y - r * 0.3);
    c.lineTo(x, y + r * 0.55);
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y + r * 0.55); c.stroke();
    c.restore();
}

function draw3DTree(c, x, y, r, darkLeaf, litLeaf, trunkCol = '#4a2e1b') {
    c.save();
    c.fillStyle = 'rgba(2, 6, 23, 0.52)';
    c.beginPath(); c.ellipse(x + 8, y + 6, r * 1.15, r * 0.65, 0.15, 0, Math.PI * 2); c.fill();
    c.fillStyle = trunkCol;
    c.fillRect(x - 3.2, y - 9, 6.4, 13);
    c.fillStyle = darkLeaf;
    c.beginPath(); c.arc(x, y - 11, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = litLeaf;
    c.beginPath(); c.arc(x - r * 0.24, y - 14.5, r * 0.72, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.16)';
    c.beginPath(); c.arc(x - r * 0.36, y - 16.5, r * 0.34, 0, Math.PI * 2); c.fill();
    c.restore();
}

function draw3DPineTree(c, x, y, r, darkCol, midCol, snowCap = false) {
    c.save();
    c.fillStyle = 'rgba(2, 6, 23, 0.50)';
    c.beginPath(); c.ellipse(x + 7, y + 5, r * 1.05, r * 0.58, 0.15, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#3b2416';
    c.fillRect(x - 2.5, y - 6, 5, 10);
    // 3 strati conici 2.5D
    for (let k = 0; k < 3; k++) {
        const w = r * (1.05 - k * 0.24);
        const by = y - 5 - k * (r * 0.52);
        const ty = by - r * 0.85;
        c.fillStyle = k === 0 ? darkCol : midCol;
        c.beginPath(); c.moveTo(x, ty); c.lineTo(x + w, by); c.lineTo(x - w, by); c.closePath(); c.fill();
        if (snowCap && k >= 1) {
            c.fillStyle = 'rgba(224, 242, 254, 0.85)';
            c.beginPath(); c.moveTo(x, ty); c.lineTo(x + w * 0.52, ty + r * 0.36); c.lineTo(x - w * 0.52, ty + r * 0.36); c.closePath(); c.fill();
        }
    }
    c.restore();
}

function draw3DPalmTree(c, x, y, sc = 1) {
    c.save();
    c.fillStyle = 'rgba(2, 6, 23, 0.45)';
    c.beginPath(); c.ellipse(x + 11 * sc, y + 6 * sc, 15 * sc, 7 * sc, 0.2, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#92400e';
    c.lineWidth = 4.2 * sc;
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y + 3 * sc); c.quadraticCurveTo(x + 4 * sc, y - 10 * sc, x - 2 * sc, y - 22 * sc); c.stroke();
    const tx = x - 2 * sc, ty = y - 22 * sc;
    for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - 0.3;
        c.strokeStyle = i % 2 === 0 ? '#16a34a' : '#22c55e';
        c.lineWidth = 3.2 * sc;
        c.beginPath();
        c.moveTo(tx, ty);
        c.quadraticCurveTo(tx + Math.cos(a) * 11 * sc, ty + Math.sin(a) * 6 * sc - 4 * sc, tx + Math.cos(a) * 16 * sc, ty + Math.sin(a) * 10 * sc + 3 * sc);
        c.stroke();
    }
    c.restore();
}

function draw3DCactus(c, x, y, sc = 1) {
    c.save();
    c.fillStyle = 'rgba(2, 6, 23, 0.45)';
    c.beginPath(); c.ellipse(x + 6 * sc, y + 4 * sc, 9 * sc, 4.5 * sc, 0.2, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#15803d';
    c.lineWidth = 5 * sc;
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y + 2 * sc); c.lineTo(x, y - 18 * sc); c.stroke();
    c.lineWidth = 3.4 * sc;
    c.beginPath(); c.moveTo(x, y - 7 * sc); c.lineTo(x - 6 * sc, y - 7 * sc); c.lineTo(x - 6 * sc, y - 13 * sc); c.stroke();
    c.beginPath(); c.moveTo(x, y - 10 * sc); c.lineTo(x + 6 * sc, y - 10 * sc); c.lineTo(x + 6 * sc, y - 15 * sc); c.stroke();
    c.strokeStyle = '#4ade80';
    c.lineWidth = 1.4 * sc;
    c.beginPath(); c.moveTo(x - 1 * sc, y - 2 * sc); c.lineTo(x - 1 * sc, y - 16 * sc); c.stroke();
    c.restore();
}

function draw3DRock(c, x, y, r, shadeCol, litCol) {
    c.save();
    c.fillStyle = 'rgba(2, 6, 23, 0.48)';
    c.beginPath(); c.ellipse(x + 5, y + 5, r * 1.15, r * 0.62, 0.18, 0, Math.PI * 2); c.fill();
    c.fillStyle = shadeCol;
    c.beginPath();
    c.moveTo(x - r, y + r * 0.35);
    c.lineTo(x - r * 0.55, y - r * 0.72);
    c.lineTo(x + r * 0.45, y - r * 0.55);
    c.lineTo(x + r, y + r * 0.3);
    c.lineTo(x + r * 0.2, y + r * 0.65);
    c.closePath();
    c.fill();
    c.fillStyle = litCol;
    c.beginPath();
    c.moveTo(x - r, y + r * 0.35);
    c.lineTo(x - r * 0.55, y - r * 0.72);
    c.lineTo(x + r * 0.1, y - r * 0.1);
    c.lineTo(x - r * 0.2, y + r * 0.5);
    c.closePath();
    c.fill();
    c.restore();
}

function draw3DMushroom(c, x, y, r, capCol, glowCol) {
    c.save();
    c.fillStyle = 'rgba(2, 6, 23, 0.45)';
    c.beginPath(); c.ellipse(x + 5, y + 4, r * 1.0, r * 0.5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e2e8f0';
    c.fillRect(x - r * 0.26, y - r * 0.65, r * 0.52, r * 0.9);
    c.fillStyle = capCol;
    c.beginPath(); c.ellipse(x, y - r * 0.65, r, r * 0.58, 0, Math.PI, Math.PI * 2); c.closePath(); c.fill();
    c.fillStyle = glowCol;
    c.beginPath(); c.arc(x - r * 0.3, y - r * 0.92, r * 0.18, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + r * 0.25, y - r * 0.82, r * 0.14, 0, Math.PI * 2); c.fill();
    c.restore();
}

function draw3DPyramid(c, x, y, r, shadeCol, litCol) {
    c.save();
    c.fillStyle = 'rgba(2, 6, 23, 0.52)';
    c.beginPath(); c.moveTo(x - r, y + r * 0.3); c.lineTo(x + r * 1.45, y + r * 0.65); c.lineTo(x + r * 0.9, y - r * 0.15); c.closePath(); c.fill();
    // Faccia sinistra illuminata
    c.fillStyle = litCol;
    c.beginPath(); c.moveTo(x, y - r * 1.2); c.lineTo(x - r, y + r * 0.35); c.lineTo(x + r * 0.1, y + r * 0.65); c.closePath(); c.fill();
    // Faccia destra in ombra
    c.fillStyle = shadeCol;
    c.beginPath(); c.moveTo(x, y - r * 1.2); c.lineTo(x + r, y + r * 0.25); c.lineTo(x + r * 0.1, y + r * 0.65); c.closePath(); c.fill();
    c.restore();
}

function draw3DLavaPool(c, x, y, r) {
    c.save();
    c.fillStyle = '#1c1917';
    c.beginPath(); c.ellipse(x, y + 2, r * 1.22, r * 0.78, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#dc2626';
    c.beginPath(); c.ellipse(x, y, r * 0.96, r * 0.58, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fb923c';
    c.beginPath(); c.ellipse(x - 2, y - 1, r * 0.62, r * 0.35, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fef08a';
    c.beginPath(); c.ellipse(x - 3, y - 1.5, r * 0.28, r * 0.15, 0, 0, Math.PI * 2); c.fill();
    c.restore();
}

function draw3DSatellite(c, x, y, sc = 1) {
    c.save();
    c.fillStyle = 'rgba(2, 6, 23, 0.5)';
    c.beginPath(); c.ellipse(x + 7 * sc, y + 8 * sc, 16 * sc, 7 * sc, 0.2, 0, Math.PI * 2); c.fill();
    // Pannelli solari blu 2.5D
    c.fillStyle = '#0369a1';
    c.strokeStyle = '#7dd3fc';
    c.lineWidth = 1;
    c.fillRect(x - 18 * sc, y - 10 * sc, 12 * sc, 7 * sc); c.strokeRect(x - 18 * sc, y - 10 * sc, 12 * sc, 7 * sc);
    c.fillRect(x + 6 * sc, y - 10 * sc, 12 * sc, 7 * sc); c.strokeRect(x + 6 * sc, y - 10 * sc, 12 * sc, 7 * sc);
    // Corpo centrale + parabola
    c.fillStyle = '#334155';
    c.beginPath(); c.roundRect(x - 5 * sc, y - 12 * sc, 10 * sc, 11 * sc, 2); c.fill();
    c.fillStyle = '#38bdf8';
    c.beginPath(); c.arc(x, y - 7 * sc, 2.8 * sc, 0, Math.PI * 2); c.fill();
    c.restore();
}

function draw3DFloatingRock(c, x, y, r, topCol, glowCol) {
    c.save();
    // Ombra staccata sul terreno sotto la roccia fluttuante
    c.fillStyle = 'rgba(2, 6, 23, 0.45)';
    c.beginPath(); c.ellipse(x + 4, y + 12, r * 0.92, r * 0.45, 0, 0, Math.PI * 2); c.fill();
    // Corpo fluttuante
    c.fillStyle = '#0f172a';
    c.beginPath(); c.moveTo(x - r, y - 4); c.lineTo(x + r, y - 4); c.lineTo(x, y + r * 0.75); c.closePath(); c.fill();
    c.fillStyle = topCol;
    c.beginPath(); c.ellipse(x, y - 4, r, r * 0.52, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = glowCol;
    c.lineWidth = 1.3;
    c.stroke();
    c.restore();
}

function drawBiomeLandmarks25D(c, levelId, R, rand) {
    // Anello scenico ricco (24 elementi variati per ogni bioma, fuori dalle piazzole)
    const count = 24;
    for (let i = 0; i < count; i++) {
        const a = (i * Math.PI * 2) / count + (rand() - 0.5) * 0.18;
        const d = R * 0.67 + rand() * (R * 0.25);
        const x = Math.cos(a) * d;
        const y = Math.sin(a) * d;
        const sc = 0.78 + rand() * 0.48;
        const pick = i % 3;

        if (levelId === 1) {
            // Cintura Orbitale: satelliti solari, piloni orbitali e rocce asteroidali 3D
            if (pick === 0) draw3DSatellite(c, x, y, sc);
            else if (pick === 1) draw3DPillar(c, x, y, 11 * sc, 14 * sc, '#334155', '#1e293b', 'rgba(56,189,248,0.55)', 'rgba(56,189,248,0.5)');
            else draw3DRock(c, x, y, 12 * sc, '#1e293b', '#475569');
        } else if (levelId === 2) {
            // Dune Cremisi: cactus, mesas rocciose e rocce marziane 3D
            if (pick === 0) draw3DCactus(c, x, y, sc);
            else if (pick === 1) draw3DPillar(c, x, y, 13 * sc, 15 * sc, '#b45309', '#7c2d12', 'rgba(251,146,60,0.45)');
            else draw3DRock(c, x, y, 13 * sc, '#7c2d12', '#c2410c');
        } else if (levelId === 3) {
            // Ghiacciaio Criogenico: pini innevati, cristalli di ghiaccio e blocchi glaciali
            if (pick === 0) draw3DPineTree(c, x, y, 13 * sc, '#0f3d4c', '#155e75', true);
            else if (pick === 1) draw3DCrystal(c, x, y, 11 * sc, 26 * sc, '#0284c7', '#7dd3fc');
            else draw3DRock(c, x, y, 12 * sc, '#0369a1', '#bae6fd');
        } else if (levelId === 4) {
            // Forgia Vulcanica: pozze di lava, colonne basaltiche e rocce incandescenti
            if (pick === 0) draw3DLavaPool(c, x, y, 15 * sc);
            else if (pick === 1) draw3DPillar(c, x, y, 12 * sc, 19 * sc, '#44403c', '#1c1917', 'rgba(248,113,113,0.55)', 'rgba(251,146,60,0.7)');
            else draw3DRock(c, x, y, 13 * sc, '#292524', '#78716c');
        } else if (levelId === 5) {
            // Santuario Arcano: alberi spettrali viola, obelischi runici e cristalli ametista
            if (pick === 0) draw3DTree(c, x, y, 13 * sc, '#581c87', '#c084fc', '#3b0764');
            else if (pick === 1) draw3DPillar(c, x, y, 11 * sc, 22 * sc, '#581c87', '#2e1065', 'rgba(232,121,249,0.6)', 'rgba(250,204,21,0.6)');
            else draw3DCrystal(c, x, y, 10 * sc, 24 * sc, '#7e22ce', '#f0abfc');
        } else if (levelId === 6) {
            // Singolarità del Vuoto: rocce cosmiche fluttuanti e cristalli del vuoto
            if (pick === 0) draw3DFloatingRock(c, x, y, 13 * sc, '#3b0764', '#f43f5e');
            else if (pick === 1) draw3DCrystal(c, x, y, 10 * sc, 28 * sc, '#9f1239', '#fb7185');
            else draw3DRock(c, x, y, 11 * sc, '#1f102e', '#881337');
        } else if (levelId === 7) {
            // Cittadella Cybernetica: torri server LED, alberi olografici smeraldo e condensatori
            if (pick === 0) draw3DPineTree(c, x, y, 12 * sc, '#064e3b', '#10b981', false);
            else if (pick === 1) draw3DPillar(c, x, y, 12 * sc, 21 * sc, '#065f46', '#022c22', 'rgba(52,211,153,0.65)', 'rgba(110,231,183,0.75)');
            else draw3DSatellite(c, x, y, sc * 0.9);
        } else if (levelId === 8) {
            // Nucleo Solare: piloni solari dorati, pozze di plasma e cristalli d'ambra
            if (pick === 0) draw3DLavaPool(c, x, y, 14 * sc);
            else if (pick === 1) draw3DPillar(c, x, y, 12 * sc, 22 * sc, '#b45309', '#451a03', 'rgba(250,204,21,0.65)', 'rgba(254,240,138,0.8)');
            else draw3DCrystal(c, x, y, 10 * sc, 24 * sc, '#d97706', '#fef08a');
        } else if (levelId === 9) {
            // Foresta Antica: alberi rigogliosi 3D, pini, funghi bioluminescenti e rocce muschiose
            if (pick === 0) draw3DTree(c, x, y, 15 * sc, '#15803d', '#4ade80');
            else if (pick === 1) draw3DPineTree(c, x, y, 14 * sc, '#14532d', '#22c55e', false);
            else draw3DMushroom(c, x, y, 12 * sc, '#84cc16', '#ecfccb');
        } else if (levelId === 10) {
            // Rovine del Deserto d'Oro: palme da oasi, piramidi 3D e obelischi dorati
            if (pick === 0) draw3DPalmTree(c, x, y, sc);
            else if (pick === 1) draw3DPyramid(c, x, y, 16 * sc, '#92400e', '#f59e0b');
            else draw3DPillar(c, x, y, 11 * sc, 24 * sc, '#ca8a04', '#713f12', 'rgba(253,224,71,0.65)', 'rgba(254,240,138,0.6)');
        } else if (levelId === 11) {
            // Abisso Cyber-Arcano: rocce fluttuanti neon, alberi cristallini viola e schegge ciano
            if (pick === 0) draw3DFloatingRock(c, x, y, 13 * sc, '#1e1b4b', '#22d3ee');
            else if (pick === 1) draw3DCrystal(c, x, y, 11 * sc, 28 * sc, '#6d28d9', '#22d3ee');
            else draw3DTree(c, x, y, 13 * sc, '#4c1d95', '#a855f7', '#1e1b4b');
        } else {
            // Santuario Celeste: alberi dorati celesti, colonne di marmo & oro e cristalli iridescenti
            if (pick === 0) draw3DTree(c, x, y, 14 * sc, '#0284c7', '#fef08a', '#e2e8f0');
            else if (pick === 1) draw3DPillar(c, x, y, 12 * sc, 26 * sc, '#e0f2fe', '#0e7490', 'rgba(253,224,71,0.75)', 'rgba(34,211,238,0.8)');
            else draw3DCrystal(c, x, y, 10 * sc, 26 * sc, '#0891b2', '#a5f3fc');
        }
    }
}

/* Palette 2.5D/3D per TUTTI i 12 Mondi: Terreno Scolpito (Dossi & Fossati), Mare di Nuvole 3D & Abisso Parallasse */
const BIOME_DEPTH_PALETTES = {
    1:  { cliffTop: '#1e293b', cliffBot: '#090f1e', rib: '#38bdf8', terrace: '#152036', abyss1: '#040814', abyss2: '#0c1c38', accent: '#38bdf8', kind: 'orbital',   mtnLit: '#334155', mtnShade: '#0f172a', mtnCap: '#7dd3fc', hillRgb: [71, 95, 132],   trenchRgb: [6, 18, 38],   trenchGlow: [56, 189, 248],  cloudShadow: 'rgba(18, 36, 68, 0.56)',  cloudMid: 'rgba(148, 204, 248, 0.36)', cloudLit: 'rgba(232, 246, 255, 0.52)' },
    2:  { cliffTop: '#7c2d12', cliffBot: '#2e1005', rib: '#fb923c', terrace: '#3b180b', abyss1: '#140804', abyss2: '#381509', accent: '#fb923c', kind: 'canyon',    mtnLit: '#c2410c', mtnShade: '#431407', mtnCap: '#fdba74', hillRgb: [194, 88, 36],   trenchRgb: [32, 10, 4],   trenchGlow: [234, 88, 12],   cloudShadow: 'rgba(96, 36, 14, 0.56)',  cloudMid: 'rgba(245, 152, 74, 0.34)',  cloudLit: 'rgba(255, 224, 186, 0.46)' },
    3:  { cliffTop: '#0369a1', cliffBot: '#082032', rib: '#7dd3fc', terrace: '#0d2b42', abyss1: '#040e1a', abyss2: '#0b2c47', accent: '#67e8f9', kind: 'glacier',   mtnLit: '#0284c7', mtnShade: '#0c2d48', mtnCap: '#f0f9ff', hillRgb: [125, 211, 252], trenchRgb: [4, 24, 46],   trenchGlow: [34, 211, 238],  cloudShadow: 'rgba(14, 56, 92, 0.54)',  cloudMid: 'rgba(186, 230, 253, 0.40)', cloudLit: 'rgba(248, 252, 255, 0.58)' },
    4:  { cliffTop: '#44403c', cliffBot: '#1c1917', rib: '#f97316', terrace: '#291512', abyss1: '#1a0605', abyss2: '#450a0a', accent: '#f97316', kind: 'magma',     mtnLit: '#57534e', mtnShade: '#1c1917', mtnCap: '#fb923c', hillRgb: [108, 92, 82],   trenchRgb: [28, 7, 5],    trenchGlow: [249, 115, 22],  cloudShadow: 'rgba(24, 12, 10, 0.68)',  cloudMid: 'rgba(128, 56, 36, 0.42)',   cloudLit: 'rgba(251, 146, 60, 0.44)' },
    5:  { cliffTop: '#4c1d95', cliffBot: '#1e0b3a', rib: '#e879f9', terrace: '#221042', abyss1: '#0b0518', abyss2: '#240e47', accent: '#c084fc', kind: 'arcane',    mtnLit: '#6b21a8', mtnShade: '#2e1065', mtnCap: '#f5d0fe', hillRgb: [134, 62, 198],  trenchRgb: [18, 6, 38],   trenchGlow: [232, 121, 249], cloudShadow: 'rgba(46, 16, 101, 0.58)', cloudMid: 'rgba(192, 132, 252, 0.36)', cloudLit: 'rgba(248, 224, 255, 0.48)' },
    6:  { cliffTop: '#500724', cliffBot: '#190412', rib: '#f43f5e', terrace: '#240b20', abyss1: '#0d0311', abyss2: '#2b0924', accent: '#f43f5e', kind: 'void',      mtnLit: '#881337', mtnShade: '#270516', mtnCap: '#fda4af', hillRgb: [148, 36, 78],   trenchRgb: [16, 3, 18],   trenchGlow: [244, 63, 94],   cloudShadow: 'rgba(39, 6, 24, 0.62)',   cloudMid: 'rgba(225, 62, 104, 0.34)',  cloudLit: 'rgba(254, 192, 204, 0.42)' },
    7:  { cliffTop: '#065f46', cliffBot: '#02221b', rib: '#34d399', terrace: '#072a23', abyss1: '#020e0d', abyss2: '#052b25', accent: '#10b981', kind: 'cyber',     mtnLit: '#047857', mtnShade: '#022c22', mtnCap: '#6ee7b7', hillRgb: [22, 138, 102],  trenchRgb: [2, 20, 18],   trenchGlow: [52, 211, 153],  cloudShadow: 'rgba(4, 48, 38, 0.58)',   cloudMid: 'rgba(52, 211, 153, 0.34)',  cloudLit: 'rgba(196, 249, 226, 0.46)' },
    8:  { cliffTop: '#92400e', cliffBot: '#361604', rib: '#fde047', terrace: '#321e08', abyss1: '#160b02', abyss2: '#422006', accent: '#facc15', kind: 'solar',     mtnLit: '#b45309', mtnShade: '#451a03', mtnCap: '#fef08a', hillRgb: [202, 138, 28],  trenchRgb: [36, 16, 4],   trenchGlow: [250, 204, 21],  cloudShadow: 'rgba(72, 28, 4, 0.58)',   cloudMid: 'rgba(248, 196, 42, 0.36)',  cloudLit: 'rgba(255, 251, 214, 0.50)' },
    9:  { cliffTop: '#166534', cliffBot: '#072413', rib: '#4ade80', terrace: '#0d2b19', abyss1: '#040f09', abyss2: '#0a2917', accent: '#22c55e', kind: 'forest',    mtnLit: '#15803d', mtnShade: '#052e16', mtnCap: '#86efac', hillRgb: [42, 148, 76],   trenchRgb: [5, 22, 12],   trenchGlow: [74, 222, 128],  cloudShadow: 'rgba(8, 52, 26, 0.54)',   cloudMid: 'rgba(134, 239, 172, 0.34)', cloudLit: 'rgba(232, 253, 238, 0.48)' },
    10: { cliffTop: '#a16207', cliffBot: '#3d2405', rib: '#fde047', terrace: '#30200a', abyss1: '#140d04', abyss2: '#362107', accent: '#f59e0b', kind: 'ruins',     mtnLit: '#ca8a04', mtnShade: '#422006', mtnCap: '#fef08a', hillRgb: [208, 152, 46],  trenchRgb: [36, 20, 5],   trenchGlow: [251, 191, 36],  cloudShadow: 'rgba(68, 36, 8, 0.56)',   cloudMid: 'rgba(251, 196, 62, 0.35)',  cloudLit: 'rgba(255, 246, 212, 0.48)' },
    11: { cliffTop: '#3b0764', cliffBot: '#120526', rib: '#22d3ee', terrace: '#180e36', abyss1: '#070414', abyss2: '#1d0b3b', accent: '#a855f7', kind: 'abyss',     mtnLit: '#5b21b6', mtnShade: '#1e1b4b', mtnCap: '#67e8f9', hillRgb: [104, 58, 196],  trenchRgb: [10, 5, 28],   trenchGlow: [34, 211, 238],  cloudShadow: 'rgba(30, 27, 78, 0.60)',  cloudMid: 'rgba(156, 98, 248, 0.36)',  cloudLit: 'rgba(196, 246, 255, 0.48)' },
    12: { cliffTop: '#0e7490', cliffBot: '#082738', rib: '#fde047', terrace: '#0d2e45', abyss1: '#040f1c', abyss2: '#0b2f4a', accent: '#22d3ee', kind: 'celestial', mtnLit: '#0284c7', mtnShade: '#0c4a6e', mtnCap: '#fef9c3', hillRgb: [86, 178, 228],  trenchRgb: [5, 24, 44],   trenchGlow: [253, 224, 71],  cloudShadow: 'rgba(18, 72, 114, 0.48)', cloudMid: 'rgba(204, 238, 255, 0.44)', cloudLit: 'rgba(255, 253, 242, 0.62)' }
};

/* Heightmap procedurale deterministica del terreno (restituisce quota in [-1, +1]: + dossi/creste, - fossati/avvallamenti) */
function sampleTerrainHeight(x, y, levelId) {
    const r = Math.hypot(x, y);
    if (r < 76) return 0; // Centro base piatto e pulito

    const s = levelId * 1.6180339;
    const nx = x * 0.0085;
    const ny = y * 0.0085;

    // 3 ottave organiche di rilievi (colline, creste e valli integrate nel suolo)
    const w1 = Math.sin(nx * 1.45 + s) * Math.cos(ny * 1.35 - s * 0.7);
    const w2 = Math.sin((nx * 2.4 - ny * 1.9) + s * 2.1) * 0.52;
    const w3 = Math.cos((nx * 3.8 + ny * 3.2) - s * 1.3) * 0.28;
    let h = (w1 + w2 + w3) / 1.75;

    // Fossati / canali scavati radiali e concentrici che tagliano il terreno naturale
    const ang = Math.atan2(y, x);
    const moatBand = Math.exp(-Math.pow((r - 312) / 28, 2)) * (0.45 + 0.55 * Math.sin(ang * 3 + s * 2));
    const ridgeBand = Math.exp(-Math.pow((r - 408) / 42, 2)) * (0.55 + 0.45 * Math.cos(ang * 4 - s));
    h = h - moatBand * 0.72 + ridgeBand * 0.62;

    // Attenuazione morbida attorno alla Base (r 76..120) e attenuazione parziale sulla fascia piazzole (r 120..250)
    let mask = 1;
    if (r < 120) {
        mask = (r - 76) / 44;
    } else if (r < 252) {
        // Rilievo dolce e leggibile tra le piazzole senza disturbare il piazzamento
        mask = 0.42 + 0.58 * ((r - 120) / 132);
    }
    return Math.max(-1, Math.min(1, h * mask));
}

/* Scolpisce fisicamente il terreno 2.5D/3D con normal-mapping direzionale, versanti luce/ombra, fossati scavati e curve di livello */
function drawSculptedTerrainHeightmap(c, levelId, R, p) {
    const grid = 244;
    const step = (R * 2) / grid;
    const hmCanvas = document.createElement('canvas');
    hmCanvas.width = grid;
    hmCanvas.height = grid;
    const hc = hmCanvas.getContext('2d');
    const img = hc.createImageData(grid, grid);
    const data = img.data;

    // Precalcola la griglia altimetrica per derivate normali pulite
    const heights = new Float32Array(grid * grid);
    for (let gy = 0; gy < grid; gy++) {
        const wy = -R + (gy + 0.5) * step;
        for (let gx = 0; gx < grid; gx++) {
            const wx = -R + (gx + 0.5) * step;
            heights[gy * grid + gx] = sampleTerrainHeight(wx, wy, levelId);
        }
    }

    const [hr, hg, hb] = p.hillRgb;
    const [tr, tg, tb] = p.trenchRgb;
    const [gr, gg, gb] = p.trenchGlow;

    for (let gy = 1; gy < grid - 1; gy++) {
        const wy = -R + (gy + 0.5) * step;
        for (let gx = 1; gx < grid - 1; gx++) {
            const wx = -R + (gx + 0.5) * step;
            const r = Math.hypot(wx, wy);
            if (r > R) continue;

            const idx = gy * grid + gx;
            const h = heights[idx];
            const dx = (heights[idx + 1] - heights[idx - 1]) * 3.2;
            const dy = (heights[idx + grid] - heights[idx - grid]) * 3.2;

            // Luce direzionale 3D da top-left (-0.7, -0.7, 0.45)
            const slopeLight = (-dx * 0.72 - dy * 0.72);
            const pIdx = idx * 4;

            if (h >= 0) {
                // DOSSI / COLLINETTE / CRESTE INTEGRATE NEL TERRENO
                const elev = Math.min(1, h * 1.15);
                const lit = Math.max(-0.55, Math.min(0.85, slopeLight * 1.45));
                const cr = Math.max(0, Math.min(255, hr + lit * 95 + elev * 28));
                const cg = Math.max(0, Math.min(255, hg + lit * 90 + elev * 26));
                const cb = Math.max(0, Math.min(255, hb + lit * 88 + elev * 24));
                // Bordo curva di livello leggero sui gradoni dei dossi
                const contour = (Math.abs(h - 0.30) < 0.025 || Math.abs(h - 0.58) < 0.025) ? 28 : 0;
                data[pIdx] = Math.min(255, cr + contour);
                data[pIdx + 1] = Math.min(255, cg + contour);
                data[pIdx + 2] = Math.min(255, cb + contour);
                data[pIdx + 3] = Math.round(Math.min(215, (elev * 135 + Math.abs(lit) * 95)));
            } else {
                // FOSSATI / AVVALLAMENTI / CANALI SCAVATI NEL SUOLO
                const depth = Math.min(1, -h * 1.25);
                // Parete interna illuminata sul lato opposto alla luce (bottom-right rim) e scura sul lato top-left
                const rimShadow = Math.max(-0.6, Math.min(0.75, slopeLight * 1.55));
                const bottomGlow = depth > 0.48 ? (depth - 0.48) * 1.1 : 0;
                const cr = Math.max(0, Math.min(255, tr * (1 - bottomGlow) + gr * bottomGlow * 0.52 + rimShadow * 55));
                const cg = Math.max(0, Math.min(255, tg * (1 - bottomGlow) + gg * bottomGlow * 0.52 + rimShadow * 52));
                const cb = Math.max(0, Math.min(255, tb * (1 - bottomGlow) + gb * bottomGlow * 0.52 + rimShadow * 50));
                data[pIdx] = cr;
                data[pIdx + 1] = cg;
                data[pIdx + 2] = cb;
                data[pIdx + 3] = Math.round(Math.min(225, depth * 175 + Math.abs(rimShadow) * 70));
            }
        }
    }

    hc.putImageData(img, 0, 0);
    c.save();
    c.imageSmoothingEnabled = true;
    c.drawImage(hmCanvas, -R, -R, R * 2, R * 2);
    c.restore();
}

/* Disegna una formazione montuosa panoramica 3D per lo sfondo in parallasse (con strati geologici e cresta) */
function draw3DMountainPeak(c, x, y, w, h, p, isLava = false) {
    c.save();
    c.translate(x, y);
    // Versante sinistro illuminato (luce top-left)
    c.fillStyle = p.mtnLit;
    c.beginPath();
    c.moveTo(0, -h);
    c.lineTo(-w * 0.58, 4);
    c.lineTo(-w * 0.06, 8);
    c.lineTo(w * 0.05, -h * 0.30);
    c.closePath();
    c.fill();

    // Versante destro in ombra netta
    c.fillStyle = p.mtnShade;
    c.beginPath();
    c.moveTo(0, -h);
    c.lineTo(w * 0.05, -h * 0.30);
    c.lineTo(-w * 0.06, 8);
    c.lineTo(w * 0.58, 4);
    c.closePath();
    c.fill();

    // Strato geologico intermedio sul fianco
    c.strokeStyle = 'rgba(255, 255, 255, 0.10)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-w * 0.36, -h * 0.34);
    c.lineTo(w * 0.02, -h * 0.28);
    c.lineTo(w * 0.35, -h * 0.38);
    c.stroke();

    // Cima tematica (neve, lava, cristalli, vegetazione o oro)
    c.fillStyle = p.mtnCap;
    c.beginPath();
    c.moveTo(0, -h);
    c.lineTo(-w * 0.24, -h * 0.56);
    c.lineTo(-w * 0.04, -h * 0.66);
    c.lineTo(w * 0.07, -h * 0.55);
    c.lineTo(w * 0.22, -h * 0.62);
    c.closePath();
    c.fill();

    if (isLava) {
        c.strokeStyle = '#fde047';
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(0, -h * 0.92);
        c.lineTo(-w * 0.06, -h * 0.45);
        c.lineTo(w * 0.04, -h * 0.12);
        c.stroke();
    }

    c.strokeStyle = 'rgba(4, 7, 15, 0.78)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-w * 0.58, 4);
    c.lineTo(0, -h);
    c.lineTo(w * 0.58, 4);
    c.stroke();
    c.restore();
}

/* Generatore deterministico di formazioni nuvolose variegate (cumuli, banchi stratificati, sbuffi) su 3 livelli */
const cloudSeaCache = new Map();

function buildCloudFormation(rand, kind, baseW, baseH) {
    const lobes = [];
    const lobeCount = kind === 'cumulus' ? (5 + Math.floor(rand() * 3)) : (kind === 'stratus' ? (4 + Math.floor(rand() * 3)) : 3);
    for (let k = 0; k < lobeCount; k++) {
        const frac = lobeCount === 1 ? 0 : (k / (lobeCount - 1)) * 2 - 1; // -1 .. +1
        const arch = 1 - frac * frac * 0.55;
        const ox = frac * baseW * (kind === 'stratus' ? 0.68 : 0.48) + (rand() - 0.5) * baseW * 0.16;
        const oy = (kind === 'cumulus' ? -arch * baseH * 0.32 : (rand() - 0.5) * baseH * 0.22) + (rand() - 0.5) * baseH * 0.16;
        const rx = baseW * (kind === 'stratus' ? (0.36 + rand() * 0.26) : (0.28 + arch * 0.22 + rand() * 0.14));
        const ry = baseH * (kind === 'stratus' ? (0.34 + rand() * 0.18) : (0.42 + arch * 0.28 + rand() * 0.16));
        lobes.push({ ox, oy, rx, ry, top: oy < 0 || k === Math.floor(lobeCount / 2) });
    }
    return lobes;
}

function getCloudSeaData(levelId) {
    if (cloudSeaCache.has(levelId)) return cloudSeaCache.get(levelId);
    const rand = seededRand(levelId * 9137 + 17);
    const kinds = ['cumulus', 'stratus', 'cumulus', 'wisp'];

    // Strato 1 (Mare di Nuvole Profondo sopra le catene montuose e sotto l'isola)
    const deepBanks = [];
    for (let i = 0; i < 34; i++) {
        const a = (i / 34) * Math.PI * 2 + (rand() - 0.5) * 0.16;
        const dist = 505 + rand() * 310;
        const kind = kinds[i % kinds.length];
        const w = kind === 'stratus' ? (105 + rand() * 85) : (70 + rand() * 64);
        const h = kind === 'stratus' ? (34 + rand() * 22) : (42 + rand() * 34);
        deepBanks.push({
            a, dist, speed: (0.000055 + rand() * 0.000055) * (i % 3 === 0 ? -1 : 1),
            phase: rand() * Math.PI * 2, alpha: 0.62 + rand() * 0.28,
            lobes: buildCloudFormation(rand, kind, w, h)
        });
    }

    // Strato 2 (Corona densa di nuvole che avvolge tutto il perimetro dell'isola)
    const rimBanks = [];
    for (let i = 0; i < 30; i++) {
        const a = (i / 30) * Math.PI * 2 + (rand() - 0.5) * 0.14;
        const dist = 472 + rand() * 82;
        const kind = i % 3 === 0 ? 'stratus' : 'cumulus';
        const w = kind === 'stratus' ? (76 + rand() * 54) : (48 + rand() * 44);
        const h = kind === 'stratus' ? (24 + rand() * 14) : (28 + rand() * 22);
        rimBanks.push({
            a, dist, speed: (0.00008 + rand() * 0.00007) * (i % 2 === 0 ? 1 : -0.8),
            phase: rand() * Math.PI * 2, alpha: 0.58 + rand() * 0.28,
            lobes: buildCloudFormation(rand, kind, w, h)
        });
    }

    // Strato 3 (Sbuffi morbidi attorno alla Base Centrale + lingue di vapore in primo piano)
    const baseBanks = [];
    for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + (rand() - 0.5) * 0.18;
        const dist = 60 + rand() * 18;
        const kind = i % 2 === 0 ? 'cumulus' : 'wisp';
        baseBanks.push({
            a, dist, speed: (0.00016 + rand() * 0.00010) * (i % 2 === 0 ? 1 : -0.75),
            phase: rand() * Math.PI * 2, alpha: 0.62 + rand() * 0.24,
            lobes: buildCloudFormation(rand, kind, 18 + rand() * 12, 11 + rand() * 7)
        });
    }

    const fgWisps = [];
    for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + (rand() - 0.5) * 0.22;
        const dist = 518 + rand() * 110;
        fgWisps.push({
            a, dist, speed: (0.00013 + rand() * 0.00009) * (i % 2 === 0 ? -1 : 1),
            phase: rand() * Math.PI * 2, alpha: 0.34 + rand() * 0.20,
            lobes: buildCloudFormation(rand, 'stratus', 85 + rand() * 65, 24 + rand() * 16)
        });
    }

    const data = { deepBanks, rimBanks, baseBanks, fgWisps };
    cloudSeaCache.set(levelId, data);
    return data;
}

/* Disegna una formazione nuvolosa 3D volumetrica multi-lobo (base in ombra + corpo morbido + cresta illuminata top-left) */
function drawSculptedCloudFormation(ctx, lobes, x, y, scale, p, alpha = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Pass 1: Base inferiore in ombra stratificata (spessore 3D)
    ctx.fillStyle = p.cloudShadow;
    ctx.beginPath();
    for (let i = 0; i < lobes.length; i++) {
        const lb = lobes[i];
        ctx.moveTo(lb.ox + lb.rx * 1.15, lb.oy + lb.ry * 0.26);
        ctx.ellipse(lb.ox + lb.rx * 0.10, lb.oy + lb.ry * 0.26, lb.rx * 1.05, lb.ry * 0.82, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // Pass 2: Corpo centrale volumetrico morbido
    ctx.fillStyle = p.cloudMid;
    ctx.beginPath();
    for (let i = 0; i < lobes.length; i++) {
        const lb = lobes[i];
        ctx.moveTo(lb.ox + lb.rx, lb.oy);
        ctx.ellipse(lb.ox, lb.oy, lb.rx, lb.ry * 0.84, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // Pass 3: Cresta superiore illuminata da top-left (luce solare/atmosferica)
    ctx.fillStyle = p.cloudLit;
    ctx.beginPath();
    for (let i = 0; i < lobes.length; i++) {
        const lb = lobes[i];
        if (!lb.top) continue;
        const hx = lb.ox - lb.rx * 0.16;
        const hy = lb.oy - lb.ry * 0.22;
        ctx.moveTo(hx + lb.rx * 0.62, hy);
        ctx.ellipse(hx, hy, lb.rx * 0.62, lb.ry * 0.46, -0.12, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
}

/**
 * Strato 2 & 3 del Mare di Nuvole (corona densa attorno al perimetro dell'isola,
 * sbuffi morbidi attorno alla Base Centrale e lingue di vapore in primo piano).
 */
export function drawBaseCloudRing(ctx, levelId, now) {
    const p = BIOME_DEPTH_PALETTES[levelId] || BIOME_DEPTH_PALETTES[1];
    const sea = getCloudSeaData(levelId);
    ctx.save();

    // Strato 2: Corona densa e variegata di nuvole che avvolge tutto il perimetro esterno del terreno
    for (let i = 0; i < sea.rimBanks.length; i++) {
        const c = sea.rimBanks[i];
        const a = c.a + now * c.speed;
        const dist = c.dist + Math.sin(now * 0.0005 + c.phase) * 9;
        const sc = 0.92 + 0.12 * Math.sin(now * 0.0007 + c.phase);
        drawSculptedCloudFormation(ctx, c.lobes, Math.cos(a) * dist, Math.sin(a) * dist, sc, p, c.alpha);
    }

    // Strato 3A: Sbuffi di vapore / nuvole morbide attorno al cerchio della Base Centrale
    for (let i = 0; i < sea.baseBanks.length; i++) {
        const c = sea.baseBanks[i];
        const a = c.a + now * c.speed;
        const dist = c.dist + Math.sin(now * 0.0008 + c.phase) * 5;
        const sc = 0.90 + 0.14 * Math.sin(now * 0.0009 + c.phase);
        drawSculptedCloudFormation(ctx, c.lobes, Math.cos(a) * dist, Math.sin(a) * dist, sc, p, c.alpha);
    }

    // Strato 3B: Lingue di nuvole in primo piano che scorrono più velocemente lungo i bordi esterni
    for (let i = 0; i < sea.fgWisps.length; i++) {
        const c = sea.fgWisps[i];
        const a = c.a + now * c.speed;
        const dist = c.dist + Math.cos(now * 0.00045 + c.phase) * 14;
        drawSculptedCloudFormation(ctx, c.lobes, Math.cos(a) * dist, Math.sin(a) * dist, 1.05, p, c.alpha);
    }
    ctx.restore();
}

/**
 * Sfondo panoramico multi-livello in profondità (Parallasse 2.5D) dietro la piattaforma di combattimento.
 * Ricco di catene montuose stratificate, foschia atmosferica, architetture lontane, cascate di luce/lava e particelle animate.
 */
export function drawBiomeAbyssParallax(ctx, levelId, rect, cam, now) {
    const p = BIOME_DEPTH_PALETTES[levelId] || BIOME_DEPTH_PALETTES[1];
    const w = rect.width;
    const h = rect.height;
    const px = (cam.x || 0) * 0.42;
    const py = (cam.y || 0) * 0.42;
    const z = Math.max(0.65, (cam.zoom || 1) * 0.85);
    const pulse = 0.5 + 0.5 * Math.sin(now * 0.0018);

    ctx.save();
    // 1. Gradiente abissale profondo + bagliore atmosferico direzionale
    const bgG = ctx.createRadialGradient(w * 0.46 + px * 0.4, h * 0.44 + py * 0.4, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.82);
    bgG.addColorStop(0, p.abyss2);
    bgG.addColorStop(0.55, p.abyss1);
    bgG.addColorStop(1, '#02040a');
    ctx.fillStyle = bgG;
    ctx.fillRect(0, 0, w, h);

    // 2. PIANO LONTANO (Parallasse 0.24x): catene montuose lontane + foschia atmosferica
    ctx.save();
    ctx.translate(w * 0.5 + px * 0.55, h * 0.5 + py * 0.55);
    ctx.scale(z * 0.92, z * 0.92);
    const randFar = seededRand(levelId * 2713 + 3);
    const distantPeaks = [];
    for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2 + (randFar() - 0.5) * 0.16;
        const d = 660 + randFar() * 170;
        distantPeaks.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, w: 110 + randFar() * 75, h: 85 + randFar() * 70 });
    }
    distantPeaks.sort((a, b) => a.y - b.y);
    ctx.globalAlpha = 0.36;
    for (const dp of distantPeaks) {
        draw3DMountainPeak(ctx, dp.x, dp.y, dp.w, dp.h, p, false);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // 3. PIANO INTERMEDIO (Parallasse 0.42x): dettagli tematici del mondo, architetture, fiumi e cascate
    ctx.translate(w * 0.5 + px, h * 0.5 + py);
    ctx.scale(z, z);

    if (p.kind === 'magma' || p.kind === 'solar') {
        // Fiumi di lava / plasma ribollente e cascate incandescenti in profondità
        for (let i = -3; i <= 3; i++) {
            ctx.strokeStyle = p.kind === 'magma' ? `rgba(239, 68, 68, ${0.22 + pulse * 0.12})` : `rgba(250, 204, 21, ${0.22 + pulse * 0.14})`;
            ctx.lineWidth = 28;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(-880, i * 160);
            ctx.bezierCurveTo(-280, i * 160 - 75, 280, i * 160 + 75, 880, i * 160);
            ctx.stroke();
            ctx.strokeStyle = `rgba(254, 240, 138, ${0.18 + pulse * 0.14})`;
            ctx.lineWidth = 6;
            ctx.stroke();
        }
    } else if (p.kind === 'glacier' || p.kind === 'celestial') {
        // Cascate di luce celeste / crepacci glaciali luminosi + isole fluttuanti lontane
        for (let i = -4; i <= 4; i++) {
            const beamG = ctx.createLinearGradient(i * 185, -720, i * 185, 720);
            beamG.addColorStop(0, 'transparent');
            beamG.addColorStop(0.5, p.kind === 'glacier' ? `rgba(103, 232, 249, ${0.09 + pulse * 0.04})` : `rgba(254, 240, 138, ${0.08 + pulse * 0.05})`);
            beamG.addColorStop(1, 'transparent');
            ctx.fillStyle = beamG;
            ctx.fillRect(i * 185 - 26, -720, 52, 1440);
        }
    } else if (p.kind === 'canyon' || p.kind === 'ruins' || p.kind === 'forest') {
        // Terrazze geologiche a gradoni + archi/pilastri monumentali lontani
        for (let ring = 0; ring < 4; ring++) {
            const rad = 515 + ring * 115;
            ctx.strokeStyle = p.rib;
            ctx.globalAlpha = 0.14 - ring * 0.025;
            ctx.lineWidth = 20;
            ctx.beginPath();
            ctx.arc(0, 32 + ring * 22, rad, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    } else {
        // Anelli orbitali rotanti, strutture megascale e fasci energetici nell'abisso
        ctx.strokeStyle = p.accent;
        ctx.globalAlpha = 0.16 + pulse * 0.06;
        ctx.lineWidth = 2.4;
        for (const [r, dash] of [[535, [22, 18]], [645, [10, 26]], [765, [34, 22]]]) {
            ctx.beginPath();
            ctx.setLineDash(dash);
            ctx.arc(0, 18, r, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.setLineDash([]);
        for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI) / 6 + now * 0.000035;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * 450, Math.sin(a) * 450);
            ctx.lineTo(Math.cos(a) * 880, Math.sin(a) * 880);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }

    // Catena montuosa panoramica intermedia nell'abisso
    const randMtn = seededRand(levelId * 4219 + 7);
    const midPeaks = [];
    for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + (randMtn() - 0.5) * 0.18;
        const d = 530 + randMtn() * 145;
        midPeaks.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, w: 80 + randMtn() * 62, h: 64 + randMtn() * 58 });
    }
    midPeaks.sort((a, b) => a.y - b.y);
    ctx.globalAlpha = 0.72;
    for (const mp of midPeaks) {
        draw3DMountainPeak(ctx, mp.x, mp.y, mp.w, mp.h, p, p.kind === 'magma' || p.kind === 'solar');
    }
    ctx.globalAlpha = 1;

    // Foschia atmosferica morbida tra le vette e il mare di nuvole
    const hazeG = ctx.createRadialGradient(0, 0, 440, 0, 0, 820);
    hazeG.addColorStop(0, 'rgba(0, 0, 0, 0)');
    hazeG.addColorStop(0.52, p.cloudShadow);
    hazeG.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = hazeG;
    ctx.beginPath(); ctx.arc(0, 0, 820, 0, Math.PI * 2); ctx.fill();

    // STRATO 1 MARE DI NUVOLE VOLUMETRICHE (scorre lentamente sopra le vette montuose e sotto l'isola)
    const sea = getCloudSeaData(levelId);
    for (let i = 0; i < sea.deepBanks.length; i++) {
        const cb = sea.deepBanks[i];
        const a = cb.a + now * cb.speed;
        const dist = cb.dist + Math.sin(now * 0.00035 + cb.phase) * 14;
        const sc = 0.94 + 0.10 * Math.sin(now * 0.00055 + cb.phase);
        drawSculptedCloudFormation(ctx, cb.lobes, Math.cos(a) * dist, Math.sin(a) * dist, sc, p, cb.alpha);
    }

    // Particelle ambientali animate in movimento lento (braci, neve, stelle, spore, dati)
    const rand = seededRand(levelId * 3571 + 99);
    const drift = now * 0.015;
    for (let i = 0; i < 58; i++) {
        const baseX = (rand() - 0.5) * 1560;
        const baseY = (rand() - 0.5) * 1240;
        const speed = 0.4 + rand() * 1.1;
        const ax = ((baseX + drift * speed * (i % 2 === 0 ? 1 : -0.6) + 780) % 1560) - 780;
        const ay = ((baseY - drift * speed * 0.8 + 620) % 1240) - 620;
        const ar = 1.3 + rand() * 2.6;
        ctx.fillStyle = i % 3 === 0 ? p.mtnCap : p.accent;
        ctx.globalAlpha = 0.20 + 0.25 * Math.sin(now * 0.002 + i);
        ctx.beginPath(); ctx.arc(ax, ay, ar, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}

/**
 * Restituisce un canvas offscreen (1140x1140 centrato) con piattaforma 2.5D stratificata,
 * parete rocciosa/metallica estrusa (38px), terreno topografico scolpito (dossi e fossati integrati)
 * e landmark 2.5D per TUTTI i 12 Mondi.
 */
export function getBiomeCanvas(levelId) {
    if (biomeCache.has(levelId)) return biomeCache.get(levelId);
    const p = BIOME_DEPTH_PALETTES[levelId] || BIOME_DEPTH_PALETTES[1];
    const size = 1140;
    const half = size / 2;
    const R = 485;
    const cliffH = 38;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    c.translate(half, half);

    // 1. OMBRA PROFONDA PROIETTATA NELL'ABISSO SOTTOSTANTE
    c.save();
    c.fillStyle = 'rgba(2, 6, 23, 0.78)';
    c.beginPath(); c.ellipse(4, cliffH + 18, R + 16, R + 10, 0, 0, Math.PI * 2); c.fill();

    // 2. PARETE ESTRUSA 2.5D SPESSA (38px) CON GRADIENTE ROCCIOSO/METALLICO E COSTOLATURE VERTICALI
    const cliffGrad = c.createLinearGradient(0, 0, 0, R + cliffH);
    cliffGrad.addColorStop(0, p.cliffTop);
    cliffGrad.addColorStop(0.55, p.cliffBot);
    cliffGrad.addColorStop(1, '#04070f');
    c.fillStyle = cliffGrad;
    c.beginPath();
    c.arc(0, cliffH, R + 2, 0, Math.PI, false);
    c.lineTo(-R - 2, 0);
    c.arc(0, 0, R + 2, Math.PI, 0, true);
    c.closePath();
    c.fill();
    c.strokeStyle = '#04070f';
    c.lineWidth = 3;
    c.stroke();

    // Costolature / scanalature verticali 2.5D sulla parete inferiore
    c.strokeStyle = p.rib;
    c.globalAlpha = 0.24;
    c.lineWidth = 2;
    for (let i = 1; i < 18; i++) {
        const a = (i / 18) * Math.PI;
        const rx = Math.cos(a) * R;
        const ry = Math.sin(a) * R;
        c.beginPath();
        c.moveTo(rx, ry);
        c.lineTo(rx, ry + cliffH - 2);
        c.stroke();
    }
    // Fascia luminosa a mezza parete (strato geologico / circuito inferiore)
    c.globalAlpha = 0.34;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(0, cliffH * 0.52, R + 1, 0.08, Math.PI - 0.08);
    c.stroke();
    c.restore();

    // 3. SUPERFICIE SUPERIORE ARENA CON CLIP CIRCOLARE
    c.save();
    c.beginPath();
    c.arc(0, 0, R, 0, Math.PI * 2);
    c.clip();

    // Base cromatica della piattaforma (stacca chiaramente dall'abisso)
    const surfGrad = c.createRadialGradient(-120, -140, 40, 0, 0, R);
    surfGrad.addColorStop(0, p.terrace);
    surfGrad.addColorStop(0.7, p.cliffBot);
    surfGrad.addColorStop(1, '#070c18');
    c.fillStyle = surfGrad;
    c.fillRect(-R, -R, R * 2, R * 2);

    // 4. TERRENO SCOLPITO CON HEIGHTMAP 2.5D/3D (DOSSI, COLLINETTE E FOSSATI INTEGRATI NEL SUOLO)
    drawSculptedTerrainHeightmap(c, levelId, R, p);

    // Illuminazione direzionale 2.5D (luce top-left -> ombra bottom-right)
    const dirLight = c.createLinearGradient(-R, -R, R, R);
    dirLight.addColorStop(0, 'rgba(255, 255, 255, 0.065)');
    dirLight.addColorStop(0.48, 'rgba(255, 255, 255, 0)');
    dirLight.addColorStop(1, 'rgba(2, 6, 23, 0.34)');
    c.fillStyle = dirLight;
    c.fillRect(-R, -R, R * 2, R * 2);

    const rand = seededRand(levelId * 7919 + 42);
    if (levelId === 1) drawOrbitalBiome(c, R, rand);
    else if (levelId === 2) drawDuneBiome(c, R, rand);
    else if (levelId === 3) drawFrostBiome(c, R, rand);
    else if (levelId === 4) drawVolcanicBiome(c, R, rand);
    else if (levelId === 5) drawArcaneBiome(c, R);
    else if (levelId === 6) drawVoidBiome(c, R, rand);
    else if (levelId === 7) drawCyberBiome(c, R, rand);
    else if (levelId === 8) drawSolarBiome(c, R, rand);
    else if (levelId === 9) drawForestBiome(c, R, rand);
    else if (levelId === 10) drawRuinsBiome(c, R, rand);
    else if (levelId === 11) drawAbyssBiome(c, R, rand);
    else drawCelestialBiome(c, R, rand);

    // 5. ANELLO GUIDA TATTICO SOTTILE ATTORNO ALLA ZONA BASE
    c.save();
    c.strokeStyle = p.rib;
    c.globalAlpha = 0.16;
    c.lineWidth = 1.5;
    c.setLineDash([8, 8]);
    c.beginPath(); c.arc(0, 0, 168, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
    c.restore();

    // Landmark 2.5D estrusi con ombre proiettate sul perimetro scenico
    drawBiomeLandmarks25D(c, levelId, R, rand);

    // Bordo superiore rialzato con bevel luminoso top-left
    c.strokeStyle = p.rib;
    c.globalAlpha = 0.42;
    c.lineWidth = 3.2;
    c.beginPath(); c.arc(0, 0, R - 1.5, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    c.globalAlpha = 1;
    c.lineWidth = 2.6;
    c.beginPath(); c.arc(0, 0, R - 2.5, Math.PI * 0.95, Math.PI * 1.85); c.stroke();

    c.restore();
    biomeCache.set(levelId, off);
    return off;
}
