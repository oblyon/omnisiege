/* Entrypoint OmniSiege v0.7: Event Listeners Globali, Admin Speed (3x/5x), Pass, Esportazioni Inline & Main Loop */
import { TOWER_DEFS } from './config/towers.js';
import { getTowerSvg, SVG_GEAR, SVG_KEY, SVG_GEM } from './assets/svg-icons.js';
import { profile, uiState, deckDrag, game, canvas, isAdmin } from './core/state.js';
import { showToast } from './core/ui-utils.js';
import {
    initCloudStorage, saveProfile, getActiveFirebaseConfig, setAuthFeedback,
    openAuthModal, closeAuthModal, switchAuthTab,
    loginAccount, registerAccount, logoutAccount,
    resetAccountPassword, updateCommanderName, syncProfileNow,
    applyFirebaseConfigJson, clearCustomFirebaseConfig,
    resetOwnAccount, adminQuickGrant
} from './core/storage.js';
import { switchHubTab, renderHub, updateNavIndicator } from './hub/hub.js';
import { drawHubAmbient } from './hub/ambient.js';
import { renderHomeTab, claimMilestoneReward, claimOrbitalSupply, updateSupplyUI, updateEnergyUI, drawHomePreview } from './hub/home.js';
import { claimPassReward, claimAllPassRewards, activatePremiumPass } from './hub/pass.js';
import {
    clearDeckSwapMode, equipTowerAtSlot, removeTowerFromDeckById,
    cleanupDeckDragUI, findDeckSlotAtPoint, isPointInRemoveArea,
    openCardDetailModal, closeCardDetailModal, renderDeckTab
} from './hub/deck.js';
import {
    showCrateInfo, openCrate, closeCrateModal, closeCrateInfoModal,
    claimFreeGems, purchaseGemPack, buyShopItem
} from './hub/shop.js';
import { resetSkillTree } from './hub/skills.js';
import { resizeCanvas, screenToWorld, findClosestPad, drawGame } from './game/renderer.js';
import { renderGameDeck, closeInspector, handleArenaClick } from './game/hud.js';
import {
    startGame, callNextWaveEarly, updateGame,
    openPauseMenu, closePauseMenu, exitToHub
} from './game/simulation.js';

/* Idrata icone SVG valute unificate nei nodi statici */
const CURR_SVGS = { gear: SVG_GEAR, key: SVG_KEY, gem: SVG_GEM };
document.querySelectorAll('[data-curr-ico]').forEach(el => {
    const svg = CURR_SVGS[el.dataset.currIco];
    if (svg) el.innerHTML = svg;
});

/* Navigazione Bottom Dock & Home Controls */
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => switchHubTab(btn.dataset.tab));
});
document.getElementById('pill-gems-shop').onclick = () => switchHubTab('shop');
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
document.getElementById('btn-restart-game').onclick = () => startGame(game.level ? game.level.id : (profile.currentZone || 1));
document.getElementById('btn-exit-hub').onclick = exitToHub;
document.getElementById('btn-open-settings').onclick = () => {
    document.getElementById('pause-main-view').style.display = 'none';
    document.getElementById('pause-settings-view').style.display = 'flex';
};
document.getElementById('btn-back-pause').onclick = () => {
    document.getElementById('pause-settings-view').style.display = 'none';
    document.getElementById('pause-main-view').style.display = 'flex';
};
document.getElementById('btn-end-hub').onclick = exitToHub;
document.getElementById('btn-end-retry').onclick = () => startGame(game.level.id);

document.getElementById('btn-pause').onclick = () => {
    if (!game.active) return;
    game.paused = !game.paused;
    document.getElementById('btn-pause').textContent = game.paused ? '▶️' : '⏸️';
};

/* Velocità partita: 1x / 2x standard • 1x / 2x / 3x / 5x per account Admin! */
document.getElementById('btn-speed').onclick = () => {
    const speeds = isAdmin() ? [1, 2, 3, 5] : [1, 2];
    const idx = speeds.indexOf(game.speed);
    game.speed = speeds[(idx + 1) % speeds.length];
    const btn = document.getElementById('btn-speed');
    const isHighAdmin = game.speed >= 3;
    btn.textContent = isHighAdmin ? `👑 ${game.speed}x` : `⏩ ${game.speed}x`;
    btn.classList.toggle('admin-speed', isHighAdmin);
};

document.getElementById('crate-modal').addEventListener('click', (e) => { if (e.target.id === 'crate-modal') closeCrateModal(); });
document.getElementById('crate-info-modal').addEventListener('click', (e) => { if (e.target.id === 'crate-info-modal') closeCrateInfoModal(); });
document.getElementById('card-detail-modal').addEventListener('click', (e) => { if (e.target.id === 'card-detail-modal') closeCardDetailModal(); });
document.getElementById('btn-cancel-swap').onclick = () => {
    clearDeckSwapMode();
    renderDeckTab();
};

['sfx', 'floating', 'particles', 'grid'].forEach((k) => {
    const mapKey = k === 'floating' ? 'floatingText' : k;
    document.getElementById('set-' + k).addEventListener('change', (e) => {
        profile.settings[mapKey] = e.target.checked;
        saveProfile();
    });
});

/* Controlli Camera */
document.getElementById('cam-zoom-in').onclick = () => { game.cam.zoom = Math.min(1.85, game.cam.zoom + 0.15); };
document.getElementById('cam-zoom-out').onclick = () => { game.cam.zoom = Math.max(0.6, game.cam.zoom - 0.15); };
document.getElementById('cam-reset').onclick = () => { game.cam.x = 0; game.cam.y = 0; game.cam.zoom = 1; };

/* Eventi Mouse & Touch sul Canvas e Drag & Drop Mazzo */
canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (!game.active) return;
    if (game.selectedCard) { game.selectedCard = null; renderGameDeck(false); }
    else if (game.inspected) closeInspector();
});
canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    game.cam.dragging = true;
    game.cam.dragMoved = false;
    game.cam.lastX = e.clientX;
    game.cam.lastY = e.clientY;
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
    if (game.cam.dragging) {
        const dx = e.clientX - game.cam.lastX;
        const dy = e.clientY - game.cam.lastY;
        if (Math.hypot(dx, dy) > 4) game.cam.dragMoved = true;
        game.cam.x = Math.max(-380, Math.min(380, game.cam.x + dx));
        game.cam.y = Math.max(-380, Math.min(380, game.cam.y + dy));
        game.cam.lastX = e.clientX;
        game.cam.lastY = e.clientY;
    } else {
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
    if (!game.active) return;
    if (game.cam.dragging && !game.cam.dragMoved && e.target === canvas) handleArenaClick(e.clientX, e.clientY);
    game.cam.dragging = false;
});
window.addEventListener('pointercancel', () => {
    if (deckDrag.active) cleanupDeckDragUI();
    game.cam.dragging = false;
});
window.addEventListener('blur', () => {
    if (deckDrag.active) cleanupDeckDragUI();
    game.cam.dragging = false;
    game.keysDown = {};
});

canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const oldZoom = game.cam.zoom;
    const newZoom = Math.max(0.6, Math.min(1.85, oldZoom + (e.deltaY < 0 ? 0.12 : -0.12)));
    if (newZoom !== oldZoom) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left - rect.width / 2;
        const my = e.clientY - rect.top - rect.height / 2;
        const ratio = newZoom / oldZoom;
        game.cam.x = Math.max(-380, Math.min(380, mx - (mx - game.cam.x) * ratio));
        game.cam.y = Math.max(-380, Math.min(380, my - (my - game.cam.y) * ratio));
        game.cam.zoom = newZoom;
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
        if (document.getElementById('card-detail-modal').classList.contains('open')) return closeCardDetailModal();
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
        document.getElementById('btn-pause').textContent = game.paused ? '▶️' : '⏸️';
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
window.closeCrateInfoModal = closeCrateInfoModal;
window.closeCardDetailModal = closeCardDetailModal;
window.claimFreeGems = claimFreeGems;
window.purchaseGemPack = purchaseGemPack;
window.buyShopItem = buyShopItem;
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;
window.claimMilestoneReward = claimMilestoneReward;
window.claimPassReward = claimPassReward;
window.activatePremiumPass = activatePremiumPass;
window.adminQuickGrant = adminQuickGrant;

/* --- MAIN LOOP & AVVIO --- */
let lastTs = 0;
let loopStarted = false;
function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    if (game.active) {
        resizeCanvas();
        updateGame(dt);
        drawGame();
    } else {
        drawHubAmbient(ts);
        drawHomePreview(ts);
    }
    requestAnimationFrame(loop);
}

function initApp() {
    renderHub();
    initCloudStorage();
    requestAnimationFrame(updateNavIndicator);
    if (!loopStarted) {
        loopStarted = true;
        requestAnimationFrame(loop);
    }
}

initApp();
