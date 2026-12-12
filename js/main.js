/* Entrypoint OmniSiege v0.9: Event Listeners Globali, Pinch-to-Zoom, Conferme Energia, Auto-Pausa & Main Loop */
import { TOWER_DEFS } from './config/towers.js';
import { getTowerSvg, SVG_GEAR, SVG_KEY, KEY_SVGS, SVG_GEM, SVG_ENERGY, UI_ICONS, NAV_ICONS } from './assets/svg-icons.js';
import { profile, uiState, deckDrag, game, canvas, isAdmin, syncEnergy, formatEnergyTimer, ENERGY_COST } from './core/state.js';
import { unlockAudio, playSfx } from './core/audio.js';
import { showToast, confirmDialog, isConfirmOpen, cancelConfirm, spawnUiBurst } from './core/ui-utils.js';
import {
    initCloudStorage, saveProfile, getActiveFirebaseConfig, setAuthFeedback,
    openAuthModal, closeAuthModal, switchAuthTab,
    loginAccount, registerAccount, logoutAccount,
    resetAccountPassword, updateCommanderName, syncProfileNow,
    applyFirebaseConfigJson, clearCustomFirebaseConfig,
    resetOwnAccount, adminQuickGrant, selectProfileAvatar, selectProfileFrame,
    openAvatarCustomizerModal, closeAvatarCustomizerModal, switchAvatarCustomizerTab, confirmAvatarCustomization,
    openIconProposalsModal, closeIconProposalsModal
} from './core/storage.js';
import { switchHubTab, renderHub, updateNavIndicator, initHubSwipe, jumpToShopSection } from './hub/hub.js';
import { drawHubAmbient } from './hub/ambient.js';
import { renderHomeTab, claimMilestoneReward, claimOrbitalSupply, updateSupplyUI, updateEnergyUI, drawHomePreview, openEnemyInfoModal, closeEnemyInfoModal } from './hub/home.js';
import { claimPassReward, claimAllPassRewards, activatePremiumPass, activatePremiumPlusPass, openPassInfoModal, closePassInfoModal } from './hub/pass.js';
import {
    clearDeckSwapMode, equipTowerAtSlot, removeTowerFromDeckById,
    cleanupDeckDragUI, findDeckSlotAtPoint, isPointInRemoveArea,
    openCardDetailModal, closeCardDetailModal, renderDeckTab, setDeckFilter, setDeckSort
} from './hub/deck.js';
import {
    showCrateInfo, openCrate, closeCrateModal, closeCrateInfoModal,
    claimFreeGems, purchaseGemPack, buyShopItem, setShopQty, skipCrateAnim,
    buyEnergyCharge, useEnergyCharge, advanceCrateUnpack, revealAllCrateCards, forgeKeyTier
} from './hub/shop.js';
import { resetSkillTree } from './hub/skills.js';
import { resizeCanvas, screenToWorld, findClosestPad, drawGame } from './game/renderer.js';
import { renderGameDeck, closeInspector, handleArenaClick, upgradeSelectedTower, setPauseButtonState, setSpeedButtonState, inspectAtPoint } from './game/hud.js';
import {
    startGame, callNextWaveEarly, updateGame, clampCamera,
    openPauseMenu, closePauseMenu, exitToHub, finishGame
} from './game/simulation.js';
import { startTutorialIfNeeded, stopTutorial } from './game/tutorial.js';

/* Idrata icone SVG valute unificate nei nodi statici */
const CURR_SVGS = { gear: SVG_GEAR, key: SVG_KEY, gem: SVG_GEM, ...KEY_SVGS };
document.querySelectorAll('[data-curr-ico]').forEach(el => {
    const svg = CURR_SVGS[el.dataset.currIco];
    if (svg) el.innerHTML = svg;
});
document.querySelectorAll('[data-ui-ico]').forEach(el => {
    const svg = UI_ICONS[el.dataset.uiIco];
    if (svg) el.innerHTML = svg;
});

/* Icone Bottom Nav ridisegnate (gradienti globali, riflessi, contorno scuro) */
document.querySelectorAll('.nav-btn').forEach(btn => {
    const svg = NAV_ICONS[btn.dataset.tab];
    const old = btn.querySelector('svg');
    if (svg && old) old.outerHTML = svg;
});

/* Navigazione Bottom Dock & Home Controls */
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => { playSfx('pop'); switchHubTab(btn.dataset.tab); });
});
document.getElementById('pill-tech-shop').onclick = () => { playSfx('pop'); jumpToShopSection('shop-sec-gears'); };
document.getElementById('pill-keys-shop').onclick = () => { playSfx('pop'); jumpToShopSection('shop-sec-crates'); };
document.getElementById('pill-gems-shop').onclick = () => { playSfx('pop'); jumpToShopSection('shop-sec-gems-keys'); };
document.getElementById('home-deck-strip').onclick = () => switchHubTab('deck');
document.getElementById('home-pass-strip').onclick = () => switchHubTab('pass');
document.getElementById('btn-home-play').onclick = () => startGame(profile.currentZone || 1);
document.getElementById('btn-orbital-supply').onclick = claimOrbitalSupply;
document.getElementById('btn-pass-claim-all').onclick = claimAllPassRewards;
document.getElementById('btn-pass-premium').onclick = activatePremiumPass;

setInterval(() => {
    if (!game.active && uiState.activeHubTab === 'home') {
        updateSupplyUI();
        updateEnergyUI();
    }
}, 1000);

document.getElementById('btn-zone-prev').onclick = () => {
    if (profile.currentZone > 1) {
        profile.currentZone--;
        saveProfile(); renderHomeTab();
    }
};
document.getElementById('btn-zone-next').onclick = () => {
    if (profile.currentZone < profile.unlockedLevel) {
        profile.currentZone++;
        saveProfile(); renderHomeTab();
    }
};

document.getElementById('btn-hub-sfx').onclick = () => {
    profile.settings.sfx = !profile.settings.sfx;
    saveProfile(); renderHub();
    showToast(profile.settings.sfx ? '🔊 Audio attivato' : '🔇 Audio disattivato');
};
document.getElementById('btn-reset-skills').onclick = resetSkillTree;

/* Pulsanti Topbar & Modali Partita */
document.getElementById('btn-menu').onclick = openPauseMenu;
document.getElementById('btn-next-wave').onclick = callNextWaveEarly;
document.getElementById('btn-resume-game').onclick = () => closePauseMenu(true);
async function confirmStartWithEnergy(zoneId, actionTitle) {
    const st = syncEnergy(profile);
    const hasEnergy = st.infinite || st.cur >= ENERGY_COST;
    const statusText = st.infinite
        ? 'Energia: ∞ (Admin)'
        : `Energia attuale: <strong>${st.cur}/${st.max}</strong>${st.cur < st.max ? ` (+1 tra ${formatEnergyTimer(st.nextSec)})` : ''}`;
    const ok = await confirmDialog({
        title: actionTitle,
        html: `<p>Avviare la Zona ${zoneId} consuma <strong>−${ENERGY_COST} <span class="inline-curr-ico">${SVG_ENERGY}</span> Energia</strong>.</p><p class="confirm-sub">${statusText}</p>`,
        okLabel: hasEnergy
            ? `Avvia (−${ENERGY_COST} <span class="inline-curr-ico">${SVG_ENERGY}</span>)`
            : `Energia tra ${formatEnergyTimer(st.nextSec)}`,
        okDisabled: !hasEnergy
    });
    if (ok) startGame(zoneId);
}

document.getElementById('btn-restart-game').onclick = () => {
    const zid = game.level?.id ?? (profile.currentZone || 1);
    confirmStartWithEnergy(zid, 'Ricominciare la Zona?');
};
document.getElementById('btn-exit-hub').onclick = async () => {
    if (!game.active) { exitToHub(); return; }
    const completed = Math.max(game.highestCompletedRound || 0, Math.max(0, (game.wave || 1) - 1));
    const msg = completed > 0
        ? `Hai completato <strong>${completed} round</strong>. Abbandonando riceverai il <strong>50% del bottino</strong> in Ingranaggi e XP Pass (nessuna Chiave).`
        : 'Non hai ancora completato alcun round: abbandonando tornerai all\'Hub senza bottino.';
    const ok = await confirmDialog({
        title: 'Abbandonare la partita?',
        html: `<p>${msg}</p>`,
        okLabel: 'Abbandona',
        cancelLabel: 'Resta',
        danger: true
    });
    if (ok) finishGame(false, { abandoned: true });
};
document.getElementById('btn-open-settings').onclick = () => {
    document.getElementById('pause-main-view').style.display = 'none';
    document.getElementById('pause-settings-view').style.display = 'flex';
};
document.getElementById('btn-tut-skip')?.addEventListener('click', () => stopTutorial(true));
document.getElementById('btn-replay-tutorial')?.addEventListener('click', () => {
    closePauseMenu(true);
    startTutorialIfNeeded(true);
});
document.getElementById('btn-back-pause').onclick = () => {
    document.getElementById('pause-settings-view').style.display = 'none';
    document.getElementById('pause-main-view').style.display = 'flex';
};
document.getElementById('btn-end-hub').onclick = exitToHub;
document.getElementById('btn-end-retry').onclick = () => {
    const zid = game.level?.id ?? (profile.currentZone || 1);
    confirmStartWithEnergy(zid, 'Rigiocare la Zona?');
};

document.getElementById('btn-pause').onclick = () => {
    if (!game.active) return;
    game.paused = !game.paused;
    setPauseButtonState(game.paused);
};
document.getElementById('arena-paused-overlay')?.addEventListener('click', () => {
    if (!game.active || !game.paused) return;
    game.paused = false;
    setPauseButtonState(false);
});

/* Velocità partita: 1x / 2x standard • 1x / 2x / 3x / 5x per account Admin! */
document.getElementById('btn-speed').onclick = () => {
    const speeds = isAdmin() ? [1, 2, 3, 5] : [1, 2];
    const idx = speeds.indexOf(game.speed);
    game.speed = speeds[(idx + 1) % speeds.length];
    setSpeedButtonState(game.speed);
};

document.getElementById('crate-modal').addEventListener('click', (e) => { if (e.target.id === 'crate-modal') closeCrateModal(); });
document.getElementById('crate-info-modal').addEventListener('click', (e) => { if (e.target.id === 'crate-info-modal') closeCrateInfoModal(); });
document.getElementById('card-detail-modal').addEventListener('click', (e) => { if (e.target.id === 'card-detail-modal') closeCardDetailModal(); });
document.getElementById('enemy-info-modal')?.addEventListener('click', (e) => { if (e.target.id === 'enemy-info-modal') closeEnemyInfoModal(); });
document.getElementById('pass-info-modal')?.addEventListener('click', (e) => { if (e.target.id === 'pass-info-modal') closePassInfoModal(); });
document.getElementById('avatar-customizer-modal')?.addEventListener('click', (e) => { if (e.target.id === 'avatar-customizer-modal') closeAvatarCustomizerModal(); });
document.getElementById('btn-cancel-swap').onclick = () => {
    clearDeckSwapMode();
    renderDeckTab();
};

document.getElementById('set-vibrate')?.addEventListener('change', (e) => {
    profile.settings.vibrate = e.target.checked;
    saveProfile();
});
document.getElementById('set-quality')?.addEventListener('change', (e) => {
    profile.settings.quality = e.target.value;
    saveProfile();
});
document.getElementById('set-music')?.addEventListener('input', (e) => {
    profile.settings.music = Number(e.target.value) || 0;
    saveProfile();
});
window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
document.addEventListener('click', (e) => {
    const btn = e.target?.closest?.(
        'button, .btn-primary, .btn-gold, .btn-accent, .btn-secondary, .btn-danger, .play-cta-hero, .zone-nav-btn, .hud-btn, .nav-btn, .star-evo-btn, .cd-nav-btn, .skill-sector-chip'
    );
    if (!btn || btn.disabled) return;

    // 1. Onda d'urto radiale interna abbinata al colore del bottone
    const rect = btn.getBoundingClientRect();
    const btnTint = btn.classList.contains('btn-gold')
        ? 'rgba(253, 224, 71, 0.34)'
        : (btn.classList.contains('btn-primary') || btn.classList.contains('play-cta-hero'))
            ? 'rgba(74, 222, 128, 0.34)'
            : btn.classList.contains('btn-danger')
                ? 'rgba(244, 63, 94, 0.32)'
                : btn.classList.contains('btn-accent')
                    ? 'rgba(56, 189, 248, 0.34)'
                    : 'rgba(148, 163, 184, 0.24)';

    if (rect.width > 18 && rect.height > 18) {
        const size = Math.max(rect.width, rect.height) * 0.45;
        const rip = document.createElement('span');
        rip.className = 'ui-btn-ripple';
        rip.style.setProperty('--rip-col', btnTint);
        rip.style.width = `${size}px`;
        rip.style.height = `${size}px`;
        const rx = (e.clientX || (rect.left + rect.width / 2)) - rect.left - size / 2;
        const ry = (e.clientY || (rect.top + rect.height / 2)) - rect.top - size / 2;
        rip.style.left = `${rx}px`;
        rip.style.top = `${ry}px`;
        btn.appendChild(rip);
        setTimeout(() => rip.remove(), 460);
    }

    // 2. Anello d'impatto discreto abbinato al colore sui CTA principali
    if (btn.matches('.btn-primary, .btn-gold, .btn-accent, .play-cta-hero')) {
        const col = btn.classList.contains('btn-gold')
            ? 'rgba(253, 224, 71, 0.58)'
            : (btn.classList.contains('btn-accent') ? 'rgba(56, 189, 248, 0.56)' : 'rgba(74, 222, 128, 0.56)');
        const ring = document.createElement('div');
        ring.className = 'ui-impact-ring';
        ring.style.left = `${rect.left}px`;
        ring.style.top = `${rect.top}px`;
        ring.style.width = `${rect.width}px`;
        ring.style.height = `${rect.height}px`;
        ring.style.borderColor = col;
        document.body.appendChild(ring);
        setTimeout(() => ring.remove(), 380);
    }
});

['sfx', 'floating', 'particles', 'grid'].forEach((k) => {
    const mapKey = k === 'floating' ? 'floatingText' : k;
    document.getElementById('set-' + k).addEventListener('change', (e) => {
        profile.settings[mapKey] = e.target.checked;
        saveProfile();
    });
});

/* Controlli Camera + Reset Animato */
function getDefaultArenaZoom() {
    const minDim = Math.min(window.innerWidth || 800, window.innerHeight || 600);
    return minDim < 500 ? Math.max(0.66, Math.min(0.88, minDim / 520)) : 1;
}
function resetCameraAnimated() {
    game.cam.anim = {
        sx: game.cam.x, sy: game.cam.y, sz: game.cam.zoom,
        tx: 0, ty: 0, tz: getDefaultArenaZoom(),
        t: 0, dur: 0.25
    };
}
document.getElementById('cam-zoom-in').onclick = () => { game.cam.anim = null; game.cam.zoom = Math.min(1.85, game.cam.zoom + 0.15); clampCamera(); };
document.getElementById('cam-zoom-out').onclick = () => { game.cam.anim = null; game.cam.zoom = Math.max(0.6, game.cam.zoom - 0.15); clampCamera(); };
document.getElementById('cam-reset').onclick = resetCameraAnimated;

/* Eventi Mouse & Multi-Touch (Pinch-to-Zoom, Pan, Double-Tap, Long-Press) sul Canvas e Drag & Drop Mazzo */
const activePointers = new Map();
let pinchState = null;
let longPressTimer = null;
let longPressPreviewPad = null;
let longPressHandled = false;
let pointerDownPos = { x: 0, y: 0, type: 'mouse' };
let lastEmptyTap = { ts: 0, x: 0, y: 0 };

function clearLongPress() {
    if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
}

function getPinchMetrics() {
    const pts = Array.from(activePointers.values());
    const dx = pts[1].x - pts[0].x;
    const dy = pts[1].y - pts[0].y;
    return {
        dist: Math.max(10, Math.hypot(dx, dy)),
        midX: (pts[0].x + pts[1].x) * 0.5,
        midY: (pts[0].y + pts[1].y) * 0.5
    };
}

canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (!game.active) return;
    if (game.selectedCard) { game.selectedCard = null; renderGameDeck(false); }
    else if (game.inspected) closeInspector();
});

canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (!game.active) return;
    game.cam.anim = null;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
    clearLongPress();
    longPressPreviewPad = null;
    longPressHandled = false;

    if (activePointers.size === 2) {
        pinchState = getPinchMetrics();
        game.cam.dragging = false;
        game.cam.dragMoved = true;
        return;
    }
    if (activePointers.size === 1) {
        game.cam.dragging = true;
        game.cam.dragMoved = false;
        game.cam.lastX = e.clientX;
        game.cam.lastY = e.clientY;
        pointerDownPos = { x: e.clientX, y: e.clientY, type: e.pointerType };

        if (e.pointerType !== 'mouse') {
            const cx = e.clientX, cy = e.clientY;
            longPressTimer = setTimeout(() => {
                longPressTimer = null;
                if (!game.active || game.cam.dragMoved || activePointers.size !== 1) return;
                const w = screenToWorld(cx, cy);
                const hitPad = findClosestPad(w.x, w.y, 38);
                if (game.selectedCard && hitPad && hitPad.unlocked && !hitPad.tower) {
                    longPressPreviewPad = hitPad;
                    game.hoverPad = hitPad;
                } else if (inspectAtPoint(cx, cy)) {
                    longPressHandled = true;
                }
            }, 450);
        }
    }
});

window.addEventListener('pointermove', (e) => {
    if (deckDrag.active) {
        const dist = Math.hypot(e.clientX - deckDrag.startX, e.clientY - deckDrag.startY);
        if (!deckDrag.moved && dist >= 8) {
            deckDrag.moved = true;
            if (deckDrag.srcEl) deckDrag.srcEl.classList.add('dragging-src');
            const ghost = document.getElementById('deck-drag-ghost');
            const def = TOWER_DEFS[deckDrag.towerId];
            if (ghost && def) {
                ghost.innerHTML = `
                    <div class="tower-svg-box">${getTowerSvg(def.id)}</div>
                    <div style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; width:100%;">${def.name}</div>
                `;
                ghost.style.display = 'flex';
            }
            if (deckDrag.source === 'deck') {
                const remZone = document.getElementById('deck-remove-zone');
                if (remZone) remZone.classList.add('show');
            }
        }
        if (deckDrag.moved) {
            const ghost = document.getElementById('deck-drag-ghost');
            if (ghost) {
                ghost.style.left = e.clientX + 'px';
                ghost.style.top = e.clientY + 'px';
            }
            document.querySelectorAll('#deck-preview-slots .deck-mini-slot.drop-target').forEach(el => el.classList.remove('drop-target'));
            const hitSlot = findDeckSlotAtPoint(e.clientX, e.clientY);
            if (hitSlot) hitSlot.el.classList.add('drop-target');
            const remZone = document.getElementById('deck-remove-zone');
            if (remZone && deckDrag.source === 'deck') {
                remZone.classList.toggle('hover', !hitSlot && isPointInRemoveArea(e.clientX, e.clientY));
            }
        }
        return;
    }
    if (!game.active) return;

    if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
    }

    if (activePointers.size >= 2 && pinchState) {
        const next = getPinchMetrics();
        const rect = canvas.getBoundingClientRect();
        const oldZoom = game.cam.zoom;
        const scale = next.dist / pinchState.dist;
        const newZoom = Math.max(0.6, Math.min(1.85, oldZoom * scale));
        const mx = next.midX - rect.left - rect.width / 2;
        const my = next.midY - rect.top - rect.height / 2;
        const ratio = newZoom / oldZoom;
        game.cam.x = mx - (mx - game.cam.x) * ratio + (next.midX - pinchState.midX);
        game.cam.y = my - (my - game.cam.y) * ratio + (next.midY - pinchState.midY);
        game.cam.zoom = newZoom;
        clampCamera();
        pinchState = next;
        return;
    }

    if (game.cam.dragging) {
        const dx = e.clientX - game.cam.lastX;
        const dy = e.clientY - game.cam.lastY;
        const moveThreshold = pointerDownPos.type === 'mouse' ? 4 : 8;
        if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > moveThreshold) {
            game.cam.dragMoved = true;
            clearLongPress();
            if (longPressPreviewPad) { longPressPreviewPad = null; game.hoverPad = null; }
        }
        if (game.cam.dragMoved) {
            game.cam.x += dx;
            game.cam.y += dy;
            clampCamera();
        }
        game.cam.lastX = e.clientX;
        game.cam.lastY = e.clientY;
    } else if (e.pointerType === 'mouse') {
        const w = screenToWorld(e.clientX, e.clientY);
        game.hoverPad = findClosestPad(w.x, w.y, 34);
    }
});

window.addEventListener('pointerup', (e) => {
    if (deckDrag.active) {
        const { moved, source, towerId, fromIndex } = deckDrag;
        const hitSlot = moved ? findDeckSlotAtPoint(e.clientX, e.clientY) : null;
        const wantsRemove = moved && source === 'deck' && !hitSlot && isPointInRemoveArea(e.clientX, e.clientY);
        cleanupDeckDragUI();
        if (!moved) {
            openCardDetailModal(towerId);
        } else if (hitSlot) {
            if (!(source === 'deck' && hitSlot.index === fromIndex)) {
                equipTowerAtSlot(towerId, hitSlot.index);
            }
        } else if (wantsRemove) {
            removeTowerFromDeckById(towerId);
        }
        return;
    }
    clearLongPress();
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) pinchState = null;
    if (!game.active) { game.cam.dragging = false; return; }

    if (longPressPreviewPad) {
        const pad = longPressPreviewPad;
        longPressPreviewPad = null;
        game.hoverPad = null;
        game.cam.dragging = false;
        if (game.selectedCard && !pad.tower) handleArenaClick(e.clientX, e.clientY);
        return;
    }
    if (longPressHandled) {
        longPressHandled = false;
        game.cam.dragging = false;
        return;
    }

    if (game.cam.dragging && !game.cam.dragMoved && e.target === canvas) {
        const w = screenToWorld(e.clientX, e.clientY);
        const onBase = Math.hypot(w.x, w.y) <= 38;
        const onPad = Boolean(findClosestPad(w.x, w.y, 34));
        const now = performance.now();
        if (!onBase && !onPad && !game.selectedCard) {
            if (now - lastEmptyTap.ts < 300 && Math.hypot(e.clientX - lastEmptyTap.x, e.clientY - lastEmptyTap.y) < 32) {
                resetCameraAnimated();
                lastEmptyTap.ts = 0;
            } else {
                lastEmptyTap = { ts: now, x: e.clientX, y: e.clientY };
                handleArenaClick(e.clientX, e.clientY);
            }
        } else {
            lastEmptyTap.ts = 0;
            handleArenaClick(e.clientX, e.clientY);
        }
    }
    game.cam.dragging = false;
});

window.addEventListener('pointercancel', (e) => {
    if (deckDrag.active) cleanupDeckDragUI();
    clearLongPress();
    longPressPreviewPad = null;
    longPressHandled = false;
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) pinchState = null;
    game.cam.dragging = false;
});

window.addEventListener('blur', () => {
    if (deckDrag.active) cleanupDeckDragUI();
    clearLongPress();
    activePointers.clear();
    pinchState = null;
    game.cam.dragging = false;
    game.keysDown = {};
    if (game.active && !game.paused) openPauseMenu();
});

document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.active && !game.paused) openPauseMenu();
});

canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    game.cam.anim = null;
    const oldZoom = game.cam.zoom;
    const newZoom = Math.max(0.6, Math.min(1.85, oldZoom + (e.deltaY < 0 ? 0.12 : -0.12)));
    if (newZoom !== oldZoom) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left - rect.width / 2;
        const my = e.clientY - rect.top - rect.height / 2;
        const ratio = newZoom / oldZoom;
        game.cam.x = mx - (mx - game.cam.x) * ratio;
        game.cam.y = my - (my - game.cam.y) * ratio;
        game.cam.zoom = newZoom;
        clampCamera();
    }
}, { passive: false });

/* Eventi Modale Account & Console Admin */
document.getElementById('btn-account').onclick = () => openAuthModal('login');
document.getElementById('auth-modal').addEventListener('click', (e) => { if (e.target.id === 'auth-modal') closeAuthModal(); });
document.querySelectorAll('.auth-tab').forEach(btn => btn.addEventListener('click', () => switchAuthTab(btn.dataset.authTab)));
document.getElementById('auth-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('btn-auth-login');
    btn.disabled = true;
    await loginAccount(document.getElementById('auth-login-email').value, document.getElementById('auth-login-pass').value);
    btn.disabled = false;
});
document.getElementById('auth-register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pass = document.getElementById('auth-reg-pass').value;
    const pass2 = document.getElementById('auth-reg-pass2').value;
    if (pass !== pass2) return setAuthFeedback('Le due password non coincidono.', 'error');
    const btn = document.getElementById('btn-auth-register');
    btn.disabled = true;
    await registerAccount(
        document.getElementById('auth-reg-name').value,
        document.getElementById('auth-reg-email').value,
        pass,
        document.getElementById('auth-reg-import').checked
    );
    btn.disabled = false;
});
document.getElementById('btn-auth-reset').onclick = () => resetAccountPassword(document.getElementById('auth-login-email').value);
document.querySelectorAll('.auth-pass-toggle[data-pass-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.passTarget);
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.classList.toggle('is-visible', show);
        btn.setAttribute('aria-pressed', show ? 'true' : 'false');
        btn.setAttribute('aria-label', show ? 'Nascondi password' : 'Mostra password');
    });
});
document.getElementById('btn-auth-save-name').onclick = () => updateCommanderName(document.getElementById('auth-edit-name').value);
document.getElementById('btn-auth-sync').onclick = syncProfileNow;
document.getElementById('btn-auth-logout').onclick = logoutAccount;
document.getElementById('btn-admin-reset-account').onclick = resetOwnAccount;
document.getElementById('btn-toggle-fb-config').onclick = () => {
    const panel = document.getElementById('auth-fb-panel');
    const isHidden = panel.style.display === 'none' || !panel.style.display;
    panel.style.display = isHidden ? 'flex' : 'none';
    if (isHidden) {
        const cur = getActiveFirebaseConfig();
        if (cur && cur.config) document.getElementById('auth-fb-json').value = JSON.stringify(cur.config, null, 2);
    }
};
document.getElementById('btn-save-fb-config').onclick = () => applyFirebaseConfigJson(document.getElementById('auth-fb-json').value);
document.getElementById('btn-clear-fb-config').onclick = clearCustomFirebaseConfig;

window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';

    if (e.code === 'Escape') {
        if (isConfirmOpen()) return cancelConfirm();
        if (document.getElementById('card-detail-modal').classList.contains('open')) return closeCardDetailModal();
        if (document.getElementById('enemy-info-modal')?.classList.contains('open')) return closeEnemyInfoModal();
        if (document.getElementById('auth-modal').classList.contains('open')) return closeAuthModal();
        if (document.getElementById('crate-modal').classList.contains('open')) return closeCrateModal();
        if (document.getElementById('crate-info-modal').classList.contains('open')) return closeCrateInfoModal();
        if (uiState.deckSwapPendingId) { clearDeckSwapMode(); renderDeckTab(); return; }
        if (game.active) {
            if (document.getElementById('pause-modal').classList.contains('open')) closePauseMenu(true);
            else openPauseMenu();
        }
        return;
    }

    if (isTyping) return;
    game.keysDown[e.code] = true;

    if (!game.active || document.getElementById('pause-modal').classList.contains('open')) return;
    if (e.code === 'Space') {
        e.preventDefault();
        game.paused = !game.paused;
        setPauseButtonState(game.paused);
    } else if (e.code === 'KeyF') {
        callNextWaveEarly();
    } else if (e.code === 'KeyU') {
        upgradeSelectedTower();
    } else if (e.code.startsWith('Digit')) {
        const idx = parseInt(e.code.slice(5), 10) - 1;
        if (idx >= 0 && idx < profile.deck.length) {
            const tid = profile.deck[idx];
            game.selectedCard = (game.selectedCard === tid) ? null : tid;
            if (game.selectedCard) closeInspector();
            renderGameDeck(false);
        }
    }
});
window.addEventListener('keyup', (e) => { game.keysDown[e.code] = false; });

window.addEventListener('resize', () => {
    if (game.active) resizeCanvas(true);
    else updateNavIndicator();
});
if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => { if (game.active) resizeCanvas(true); }).observe(canvas);
}

/* --- ESPOSIZIONE FUNZIONI PER EVENTI INLINE HTML --- */
window.showCrateInfo = showCrateInfo;
window.openCrate = openCrate;
window.closeCrateModal = closeCrateModal;
window.skipCrateAnim = skipCrateAnim;
window.setShopQty = setShopQty;
window.closeCrateInfoModal = closeCrateInfoModal;
window.closeCardDetailModal = closeCardDetailModal;
window.claimFreeGems = claimFreeGems;
window.purchaseGemPack = purchaseGemPack;
window.buyShopItem = buyShopItem;
window.buyEnergyCharge = buyEnergyCharge;
window.useEnergyCharge = useEnergyCharge;
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;
window.claimMilestoneReward = claimMilestoneReward;
window.claimPassReward = claimPassReward;
window.activatePremiumPass = activatePremiumPass;
window.activatePremiumPlusPass = activatePremiumPlusPass;
window.openPassInfoModal = openPassInfoModal;
window.closePassInfoModal = closePassInfoModal;
window.switchHubTab = switchHubTab;
window.selectProfileAvatar = selectProfileAvatar;
window.selectProfileFrame = selectProfileFrame;
window.openAvatarCustomizerModal = openAvatarCustomizerModal;
window.closeAvatarCustomizerModal = closeAvatarCustomizerModal;
window.switchAvatarCustomizerTab = switchAvatarCustomizerTab;
window.confirmAvatarCustomization = confirmAvatarCustomization;
window.openIconProposalsModal = openIconProposalsModal;
window.closeIconProposalsModal = closeIconProposalsModal;
window.advanceCrateUnpack = advanceCrateUnpack;
window.revealAllCrateCards = revealAllCrateCards;
window.forgeKeyTier = forgeKeyTier;
window.adminQuickGrant = adminQuickGrant;

/* --- MAIN LOOP & AVVIO --- */
let lastTs = 0;
let loopStarted = false;
let lowFpsAccum = 0;
function loop(ts) {
    const rawDt = (ts - lastTs) / 1000 || 0.016;
    const dt = Math.min(0.05, rawDt);
    lastTs = ts;
    if (game.active) {
        const qMode = profile.settings.quality || 'auto';
        if (qMode === 'low') {
            game.lowQuality = true;
        } else if (qMode === 'high') {
            game.lowQuality = false;
        } else if (!game.paused && rawDt > 0 && rawDt < 0.25) {
            const fps = 1 / rawDt;
            if (fps < 45) {
                lowFpsAccum += rawDt;
                if (lowFpsAccum >= 3) game.lowQuality = true;
            } else {
                lowFpsAccum = Math.max(0, lowFpsAccum - rawDt * 0.5);
            }
        }
        resizeCanvas();
        updateGame(dt);
        drawGame();
    } else {
        drawHubAmbient(ts);
        drawHomePreview(ts);
    }
    requestAnimationFrame(loop);
}

document.querySelectorAll('.deck-filter-chip').forEach((btn) => {
    btn.addEventListener('click', () => setDeckFilter(btn.dataset.rarity));
});
document.getElementById('deck-sort-select')?.addEventListener('change', (e) => setDeckSort(e.target.value));
{
    const dd = document.getElementById('deck-sort-dropdown');
    const trig = document.getElementById('deck-sort-trigger');
    if (dd && trig) {
        const closeDd = () => {
            dd.classList.remove('open');
            trig.setAttribute('aria-expanded', 'false');
        };
        trig.addEventListener('click', (e) => {
            e.stopPropagation();
            const open = !dd.classList.contains('open');
            dd.classList.toggle('open', open);
            trig.setAttribute('aria-expanded', open ? 'true' : 'false');
            playSfx('pop');
        });
        dd.querySelectorAll('.deck-sort-opt').forEach((opt) => {
            opt.addEventListener('click', (e) => {
                e.stopPropagation();
                playSfx('pop');
                setDeckSort(opt.dataset.sort);
                closeDd();
            });
        });
        document.addEventListener('click', (e) => {
            if (dd.classList.contains('open') && !dd.contains(e.target)) closeDd();
        });
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Escape' && dd.classList.contains('open')) closeDd();
        });
    }
}

function syncOfflineBanner() {
    const el = document.getElementById('offline-banner');
    if (el) el.classList.toggle('show', typeof navigator !== 'undefined' && navigator.onLine === false);
}
window.addEventListener('online', syncOfflineBanner);
window.addEventListener('offline', syncOfflineBanner);

function initApp() {
    syncOfflineBanner();
    initHubSwipe();
    renderHub();
    initCloudStorage();
    requestAnimationFrame(updateNavIndicator);
    if (!loopStarted) {
        loopStarted = true;
        requestAnimationFrame(loop);
    }
}

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController && !window.__swReloaded) {
            window.__swReloaded = true;
            location.reload();
        }
    });
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
        .then((reg) => reg.update().catch(() => {}))
        .catch(() => {});
}

initApp();
