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

/**
 * Restituisce un canvas offscreen (1080x1080 centrato) con il bioma Semi-2.5D della Zona.
 * Cache per levelId: disegnato una sola volta.
 */
export function getBiomeCanvas(levelId) {
    if (biomeCache.has(levelId)) return biomeCache.get(levelId);
    const size = 1080;
    const half = size / 2;
    const R = 485;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const c = off.getContext('2d');
    c.translate(half, half);

    // --- PIATTAFORMA ARENA SEMI-2.5D (OMBRA SOTTO + BORDO ESTRUSO) ---
    c.save();
    c.fillStyle = 'rgba(2, 6, 23, 0.72)';
    c.beginPath(); c.arc(0, 26, R + 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#070b16';
    c.beginPath(); c.arc(0, 15, R + 2, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    c.lineWidth = 2.5;
    c.stroke();
    c.restore();

    // Clip circolare morbido all'arena superiore
    c.save();
    c.beginPath();
    c.arc(0, 0, R, 0, Math.PI * 2);
    c.clip();

    // Illuminazione direzionale 2.5D (luce morbida top-left → profondità bottom-right)
    const dirLight = c.createLinearGradient(-R, -R, R, R);
    dirLight.addColorStop(0, 'rgba(255, 255, 255, 0.055)');
    dirLight.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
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

    // Landmark 2.5D estrusi con ombre proiettate sul perimetro scenico
    drawBiomeLandmarks25D(c, levelId, R, rand);

    // Bordo superiore rialzato con bevel luminoso
    c.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    c.lineWidth = 3;
    c.beginPath(); c.arc(0, 0, R - 1.5, Math.PI * 0.9, Math.PI * 1.85); c.stroke();

    c.restore();
    biomeCache.set(levelId, off);
    return off;
}
