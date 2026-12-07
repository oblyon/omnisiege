/* Tab Albero Ricerca: 13 Nodi, 4 Tier, Connessioni Bezier SVG e Reset 100% Tech */
import { SKILL_NODES, BRANCH_COLORS } from '../config/progression.js';
import { getSkillSvg, inlineCurrSvg, uiIcon } from '../assets/svg-icons.js';
import { profile, callbacks } from '../core/state.js';
import { playSfx } from '../core/audio.js';
import { showToast, bumpElement } from '../core/ui-utils.js';
import { saveProfile } from '../core/storage.js';

let selectedSkillId = 'baseHp';
let activeBranchFilter = 'all';

function getSkillCost(node, lv) {
    return node.baseCost + lv * node.stepCost;
}

function computeMaxAffordableUpgrades(node, curLv, tech) {
    let levels = 0;
    let totalCost = 0;
    let lv = curLv;
    while (lv < node.maxLv) {
        const c = getSkillCost(node, lv);
        if (totalCost + c > tech) break;
        totalCost += c;
        lv++;
        levels++;
    }
    return { levels, totalCost };
}

export function isSkillUnlocked(node) {
    if (Array.isArray(node.reqAny) && node.reqAny.length > 0) {
        return node.reqAny.some(id => (profile.skills[id] || 0) > 0);
    }
    if (Array.isArray(node.req) && node.req.length > 0) {
        return node.req.every(id => (profile.skills[id] || 0) > 0);
    }
    return true;
}

export function getSkillParents(node) {
    if (Array.isArray(node.reqAny) && node.reqAny.length > 0) return node.reqAny;
    if (Array.isArray(node.req) && node.req.length > 0) return node.req;
    return [];
}

let resetConfirmArmed = false;
let resetConfirmTimer = null;

export function computeSpentSkillTech() {
    let total = 0;
    for (const node of SKILL_NODES) {
        const lv = profile.skills[node.id] || 0;
        for (let i = 0; i < lv; i++) total += node.baseCost + i * node.stepCost;
    }
    return total;
}

export function resetSkillTree() {
    const spent = computeSpentSkillTech();
    if (spent <= 0) return showToast('Nessun Ingranaggio investito nell\'albero.');
    if (!resetConfirmArmed) {
        resetConfirmArmed = true;
        const btn = document.getElementById('btn-reset-skills');
        if (btn) {
            btn.innerHTML = `Conferma (+${spent} ${inlineCurrSvg('gear')})`;
            btn.style.borderColor = '#fbbf24';
            btn.style.color = '#fbbf24';
        }
        clearTimeout(resetConfirmTimer);
        resetConfirmTimer = setTimeout(() => {
            resetConfirmArmed = false;
            renderSkillTreeTab();
        }, 3500);
        return;
    }
    resetConfirmArmed = false;
    clearTimeout(resetConfirmTimer);
    for (const node of SKILL_NODES) profile.skills[node.id] = 0;
    profile.tech += spent;
    playSfx('coin');
    saveProfile();
    callbacks.renderHub();
    bumpElement('curr-tech');
    showToast(`Albero resettato! Rimborsati +${spent} ⚙️ Ingranaggi.`);
}

export function renderSkillTreeTab() {
    const wrap = document.getElementById('skill-tree-container');
    const svg = document.getElementById('skill-svg');
    wrap.querySelectorAll('.skill-node-btn').forEach(b => b.remove());
    svg.innerHTML = '';

    // Aggiorna contatore totale, barra filtri per ramo e pulsante Reset
    const totalLv = SKILL_NODES.reduce((acc, n) => acc + (profile.skills[n.id] || 0), 0);
    const maxTotalLv = SKILL_NODES.reduce((acc, n) => acc + n.maxLv, 0);
    const progEl = document.getElementById('skill-total-progress');
    if (progEl) progEl.textContent = `${totalLv}/${maxTotalLv}`;

    const legendEl = document.querySelector('#tab-skills .skill-legend');
    if (legendEl) {
        const branches = ['all', 'Offesa', 'Difesa', 'Economia', 'Elementi', 'Apex'];
        legendEl.innerHTML = branches.map((br) => {
            const isAll = br === 'all';
            const nodesInBr = isAll ? SKILL_NODES : SKILL_NODES.filter(n => n.branch === br);
            const curBr = nodesInBr.reduce((s, n) => s + (profile.skills[n.id] || 0), 0);
            const maxBr = nodesInBr.reduce((s, n) => s + n.maxLv, 0);
            const col = isAll ? '#e2e8f0' : (BRANCH_COLORS[br] || '#38bdf8');
            const active = activeBranchFilter === br;
            return `<button type="button" class="skill-branch-chip ${active ? 'active' : ''}" data-branch="${br}" style="--br-col:${col};">
                <span class="sbr-dot" style="background:${col};"></span>
                <span>${isAll ? 'Tutti' : br}</span>
                <span class="sbr-cnt">${curBr}/${maxBr}</span>
            </button>`;
        }).join('');
        legendEl.querySelectorAll('.skill-branch-chip').forEach((b) => {
            b.addEventListener('click', () => {
                activeBranchFilter = b.dataset.branch || 'all';
                renderSkillTreeTab();
            });
        });
    }

    const resetBtn = document.getElementById('btn-reset-skills');
    if (resetBtn && !resetConfirmArmed) {
        const spent = computeSpentSkillTech();
        resetBtn.disabled = spent <= 0;
        resetBtn.innerHTML = spent > 0 ? `${uiIcon('retry')} Reset (+${spent} ${inlineCurrSvg('gear')})` : `${uiIcon('retry')} Reset (0 ${inlineCurrSvg('gear')})`;
        resetBtn.style.borderColor = '';
        resetBtn.style.color = '';
    }

    // Disegna curve di Bézier SVG colorate per ramo
    SKILL_NODES.forEach((node) => {
        const parents = getSkillParents(node);
        const branchColor = BRANCH_COLORS[node.branch] || '#38bdf8';
        const dimBranch = activeBranchFilter !== 'all' && node.branch !== activeBranchFilter;
        parents.forEach((pid) => {
            const parent = SKILL_NODES.find(n => n.id === pid);
            if (!parent) return;
            const parentLv = profile.skills[parent.id] || 0;
            const myLv = profile.skills[node.id] || 0;
            const midY = (parent.y + node.y) / 2;
            const d = `M ${parent.x} ${parent.y} C ${parent.x} ${midY}, ${node.x} ${midY}, ${node.x} ${node.y}`;
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', d);
            path.setAttribute('fill', 'none');
            path.setAttribute('stroke-linecap', 'round');
            if (myLv > 0 && parentLv > 0) {
                path.setAttribute('stroke', branchColor);
                path.setAttribute('stroke-width', '2.2');
                path.style.filter = `drop-shadow(0 0 3.5px ${branchColor})`;
                path.setAttribute('stroke-opacity', dimBranch ? '0.2' : '0.96');
            } else if (parentLv > 0) {
                path.setAttribute('stroke', branchColor);
                path.setAttribute('stroke-width', '1.4');
                path.setAttribute('stroke-opacity', dimBranch ? '0.12' : '0.52');
            } else {
                path.setAttribute('stroke', '#334155');
                path.setAttribute('stroke-width', '0.8');
                path.setAttribute('stroke-dasharray', '1.8 1.8');
                path.setAttribute('stroke-opacity', dimBranch ? '0.15' : '0.62');
            }
            svg.appendChild(path);
        });
    });

    // Disegna nodi con icona SVG custom, indicatore potenziabile e colore del ramo
    SKILL_NODES.forEach((node) => {
        const lv = profile.skills[node.id] || 0;
        const reqOk = isSkillUnlocked(node);
        const nextCost = getSkillCost(node, lv);
        const canAfford = reqOk && lv < node.maxLv && profile.tech >= nextCost;
        const dimBranch = activeBranchFilter !== 'all' && node.branch !== activeBranchFilter;
        const bColor = BRANCH_COLORS[node.branch] || '#38bdf8';
        const btn = document.createElement('button');
        btn.className = 'skill-node-btn'
            + (node.kind ? ' ' + node.kind : '')
            + (lv >= node.maxLv ? ' maxed' : (lv > 0 ? ' unlocked' : ''))
            + (canAfford ? ' can-buy' : '')
            + (selectedSkillId === node.id ? ' selected' : '')
            + (dimBranch ? ' dimmed' : '');
        btn.style.left = node.x + '%';
        btn.style.top = node.y + '%';
        btn.style.setProperty('--node-color', bColor);
        if (!reqOk && lv === 0 && !dimBranch) btn.style.opacity = '0.42';
        btn.innerHTML = `
            ${canAfford ? '<span class="skill-can-buy-dot">+</span>' : ''}
            <span class="skill-node-icon">${getSkillSvg(node.id)}</span>
            <span class="skill-node-lv" style="color:${lv >= node.maxLv ? '#fbbf24' : (lv > 0 ? bColor : '#94a3b8')};">${lv}/${node.maxLv}</span>
            <span class="skill-node-label">${node.name}</span>
        `;
        btn.addEventListener('click', () => {
            selectedSkillId = node.id;
            renderSkillTreeTab();
        });
        wrap.appendChild(btn);
    });

    // Pannello dettaglio abilità potenziato (pip livelli + Potenzia +1 e Potenzia MAX)
    const node = SKILL_NODES.find(n => n.id === selectedSkillId) || SKILL_NODES[0];
    const lv = profile.skills[node.id] || 0;
    const reqOk = isSkillUnlocked(node);
    const parents = getSkillParents(node).map(id => SKILL_NODES.find(n => n.id === id)).filter(Boolean);
    const cost = getSkillCost(node, lv);
    const canBuy = reqOk && lv < node.maxLv && profile.tech >= cost;
    const maxAff = reqOk ? computeMaxAffordableUpgrades(node, lv, profile.tech) : { levels: 0, totalCost: 0 };
    const bColor = BRANCH_COLORS[node.branch] || '#38bdf8';

    const reqHtml = (!reqOk && parents.length > 0)
        ? `<div style="margin-top:6px; font-size:12px; color:#f87171;">
            🔒 Richiede ${node.reqAny ? 'almeno uno tra' : ''}:
            <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:5px;">
                ${parents.map(p => `<button type="button" class="btn-secondary btn-jump-req" data-req="${p.id}" style="min-height:30px; padding:4px 10px; font-size:11.5px;">→ ${p.name}</button>`).join('')}
            </div>
           </div>`
        : '';

    const pipsHtml = `<div class="skill-pips-row">${Array.from({ length: node.maxLv }, (_, idx) => `<span class="skill-pip ${idx < lv ? 'filled' : ''}" style="--pip-col:${lv >= node.maxLv ? '#fbbf24' : bColor};"></span>`).join('')}</div>`;

    const activeBonuses = SKILL_NODES
        .filter(n => (profile.skills[n.id] || 0) > 0)
        .map(n => `<span class="lab-bonus-pill" style="border-color:${BRANCH_COLORS[n.branch] || '#38bdf8'};"><strong style="color:${BRANCH_COLORS[n.branch] || '#38bdf8'};">${n.name}:</strong> ${n.bonusText(profile.skills[n.id])}</span>`)
        .join('');

    const det = document.getElementById('skill-detail-card');
    det.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px;">
            <div style="width:52px; height:52px; border-radius:15px; background:#0b1120; border:2.5px solid ${bColor}; display:flex; align-items:center; justify-content:center; padding:8px; flex-shrink:0; box-shadow:0 0 16px color-mix(in srgb, ${bColor} 35%, transparent);">
                ${getSkillSvg(node.id)}
            </div>
            <div style="min-width:0;">
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                    <span class="badge" style="background:rgba(15,23,42,0.9); color:${bColor}; border:1px solid ${bColor};">${node.branch}</span>
                    <span class="badge" style="background:#0f172a; color:#94a3b8;">${node.tier}</span>
                </div>
                <div style="font-size:18px; font-weight:900; margin-top:3px;">${node.name}</div>
            </div>
        </div>
        <div style="font-size:13.5px; color:#cbd5e1; line-height:1.45;">${node.desc}</div>
        ${pipsHtml}
        <div style="background:#0b1120; border:1px solid var(--border); padding:12px 13px; border-radius:14px; font-size:13.5px; display:flex; flex-direction:column; gap:6px;">
            <div style="display:flex; justify-content:space-between;">
                <span style="color:#94a3b8;">Livello attuale</span>
                <strong style="color:#fbbf24;">${lv} / ${node.maxLv}</strong>
            </div>
            <div style="display:flex; justify-content:space-between;">
                <span style="color:#94a3b8;">Bonus attivo</span>
                <strong style="color:#34d399;">${node.bonusText(lv)}</strong>
            </div>
            ${lv < node.maxLv ? `<div style="display:flex; justify-content:space-between; font-size:12.5px;"><span style="color:#64748b;">Prossimo livello</span><span style="color:#38bdf8; font-weight:800;">${node.bonusText(lv + 1)}</span></div>` : ''}
            ${reqHtml}
        </div>
        <div style="display:flex; gap:8px;">
            <button class="btn-primary" id="btn-buy-skill" style="flex:1.4;" ${canBuy ? '' : 'disabled'}>
                ${lv >= node.maxLv ? '★ LIVELLO MAX' : `Potenzia • ${cost} ${inlineCurrSvg('gear')}`}
            </button>
            ${maxAff.levels >= 2 ? `<button class="btn-gold" id="btn-buy-skill-max" style="flex:1; white-space:nowrap;">+${maxAff.levels} MAX • ${maxAff.totalCost} ${inlineCurrSvg('gear')}</button>` : ''}
        </div>
        <div class="lab-summary-box">
            <div class="lab-summary-title">Bonus Totali Attivi del Lab (${totalLv}/${maxTotalLv})</div>
            <div class="lab-bonus-list">${activeBonuses || '<span style="font-size:11.5px;color:#64748b;">Nessun bonus attivo — investi Ingranaggi per potenziare il Lab!</span>'}</div>
        </div>
    `;
    det.querySelectorAll('.btn-jump-req').forEach(b => {
        b.addEventListener('click', () => {
            selectedSkillId = b.dataset.req;
            renderSkillTreeTab();
        });
    });
    det.querySelector('#btn-buy-skill').addEventListener('click', () => {
        if (!canBuy) return;
        profile.tech -= cost;
        profile.skills[node.id] = lv + 1;
        playSfx('upgrade');
        saveProfile();
        callbacks.renderHub();
        bumpElement('curr-tech');
        showToast(`${node.name} → Lv.${lv + 1}!`);
    });
    const maxBtn = det.querySelector('#btn-buy-skill-max');
    if (maxBtn) {
        maxBtn.addEventListener('click', () => {
            if (maxAff.levels < 2 || profile.tech < maxAff.totalCost) return;
            profile.tech -= maxAff.totalCost;
            profile.skills[node.id] = lv + maxAff.levels;
            playSfx('upgrade');
            saveProfile();
            callbacks.renderHub();
            bumpElement('curr-tech');
            showToast(`${node.name} → Lv.${lv + maxAff.levels} (+${maxAff.levels})!`);
        });
    }
}
