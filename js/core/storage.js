/* Gestione Utenti, Autenticazione, Admin e DB Dual-Mode (Firebase + Locale SHA-256) */
import { appId, LOCAL_USERS_KEY, LOCAL_SESSION_KEY, CUSTOM_FB_CONFIG_KEY, FIREBASE_CONFIG, SKILL_NODES, BATTLE_PASS_TIERS, PROFILE_FRAMES } from '../config/progression.js';
import { LEVELS } from '../config/levels.js';
import { TOWER_DEFS } from '../config/towers.js';
import {
    profile, setProfile, accountState, defaultProfile, mergeProfile, loadGuestProfile,
    saveGuestProfile, computeCommanderPower, computeCommanderRank, isAdmin, getPassTier, addPassXp, callbacks
} from './state.js';
import { playSfx } from './audio.js';
import { SVG_POWER, uiIcon, getTowerSvg, inlineCurrSvg, getHexEmblemFrameSvg, ICON_PROPOSALS } from '../assets/svg-icons.js';
import { showToast, escapeHtml } from './ui-utils.js';

let firebaseApp = null;
let db = null;
let auth = null;
let authMod = null;
let fsMod = null;
let currentUser = null;
let unsubscribeProfileSnap = null;
let isSyncingFromCloud = false;
let pendingRegisterSeedProfile = null;
let activeAuthTab = 'login';

export function setCloudStatus(text, color = '#34d399') {
    accountState.statusText = text;
    accountState.dotColor = color;
    const dot = document.getElementById('topbar-sync-dot');
    if (dot) dot.style.background = color;
    const sub = document.getElementById('topbar-sub');
    if (sub) {
        const pwr = computeCommanderPower(profile);
        const localSuffix = accountState.mode === 'local' ? ' • Locale' : '';
        const tag = isAdmin() ? '👑 Admin' : (accountState.loggedIn ? `${text}${localSuffix}` : `Accedi${localSuffix}`);
        sub.innerHTML = `<span class="inline-curr-ico pwr-ico">${SVG_POWER}</span>${pwr} • ${escapeHtml(tag)}`;
    }
}

export function getActiveFirebaseConfig() {
    if (typeof __firebase_config !== 'undefined' && __firebase_config) {
        try {
            const parsed = typeof __firebase_config === 'string'
                ? JSON.parse(__firebase_config)
                : __firebase_config;
            if (parsed && parsed.apiKey && parsed.projectId) return { source: 'runtime', config: parsed };
        } catch (_) {}
    }
    if (FIREBASE_CONFIG && FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId) {
        return { source: 'inline', config: FIREBASE_CONFIG };
    }
    try {
        const raw = localStorage.getItem(CUSTOM_FB_CONFIG_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.apiKey && parsed.projectId) return { source: 'custom', config: parsed };
        }
    } catch (_) {}
    return null;
}

function loadLocalUsers() {
    try {
        const raw = localStorage.getItem(LOCAL_USERS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
        return {};
    }
}

function saveLocalUsers(usersMap) {
    try { localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(usersMap)); } catch (_) {}
}

function generateSalt() {
    const arr = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
        window.crypto.getRandomValues(arr);
    } else {
        for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(arr, b => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password, salt) {
    const input = `${salt}:${password}`;
    if (window.crypto && window.crypto.subtle) {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
        return Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
        h ^= input.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return 'fnv_' + (h >>> 0).toString(16);
}

function normalizeEmail(email) { return String(email || '').trim().toLowerCase(); }

function formatAuthError(err) {
    const code = err?.code || '';
    const map = {
        'auth/email-already-in-use': 'Questa email è già registrata. Prova ad accedere.',
        'auth/invalid-email': 'Indirizzo email non valido.',
        'auth/weak-password': 'La password deve contenere almeno 6 caratteri.',
        'auth/user-not-found': 'Nessun account trovato con questa email.',
        'auth/wrong-password': 'Password errata. Riprova.',
        'auth/invalid-credential': 'Email o password non corretti.',
        'auth/too-many-requests': 'Troppi tentativi ravvicinati. Attendi qualche minuto.',
        'auth/network-request-failed': 'Errore di rete. Controlla la connessione.',
        'auth/operation-not-allowed': 'Abilita Email/Password in Firebase Console → Authentication.'
    };
    return map[code] || err?.message || 'Errore imprevisto durante l\'autenticazione.';
}

export function setAuthFeedback(msg = '', kind = '') {
    const el = document.getElementById('auth-feedback');
    if (!el) return;
    el.className = 'auth-feedback' + (kind ? ' ' + kind : '');
    el.textContent = msg;
}

function formatTimeAgo(ts) {
    if (!ts) return 'Mai sincronizzato';
    try {
        return new Date(ts).toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    } catch (_) {
        return 'Sincronizzato';
    }
}

export function isProfileFrameUnlocked(frameDef) {
    if (!frameDef) return false;
    if (frameDef.unlockType === 'default') return true;
    if (isAdmin()) return true;
    const owned = Array.isArray(profile.accountMeta?.ownedFrames) ? profile.accountMeta.ownedFrames : [];
    if (owned.includes(frameDef.id)) return true;
    if (frameDef.unlockType === 'zone') return (profile.unlockedLevel || 1) >= (frameDef.reqVal || 3);
    if (frameDef.unlockType === 'skills') {
        const tot = Object.values(profile.skills || {}).reduce((a, b) => a + (b || 0), 0);
        return tot >= (frameDef.reqVal || 15);
    }
    if (frameDef.unlockType === 'premium') return Boolean(profile.battlePass?.premium);
    if (frameDef.unlockType === 'plus') return Boolean(profile.battlePass?.premiumPlus);
    if (frameDef.unlockType === 'gems') return computeCommanderRank(profile) >= (frameDef.reqRank || 20);
    return false;
}

function applyAvatarToElement(el, towerId, frameId, fallbackLetter) {
    if (!el) return;
    for (const f of PROFILE_FRAMES) el.classList.remove(`frame-${f.id}`);
    const validFrame = PROFILE_FRAMES.find(f => f.id === frameId) ? frameId : 'steel';
    el.classList.add(`frame-${validFrame}`, 'hex-emblem-host');
    const hasTower = Boolean(towerId && TOWER_DEFS[towerId] && profile.cards?.[towerId]?.owned);
    el.classList.toggle('has-tower-avatar', hasTower);
    const inner = hasTower
        ? getTowerSvg(towerId)
        : `<span class="hex-emblem-letter">${escapeHtml(fallbackLetter || 'C')}</span>`;
    el.innerHTML = `
        <div class="hex-emblem-shell frame-${validFrame}">
            ${getHexEmblemFrameSvg(validFrame)}
            <div class="hex-emblem-avatar">${inner}</div>
            <div class="hex-emblem-glass" aria-hidden="true"></div>
        </div>
    `;
}

let draftAvatarTower = null;
let draftAvatarFrame = null;
let customizerActiveTab = 'avatars';

export function openAvatarCustomizerModal(tab = 'avatars') {
    draftAvatarTower = profile.accountMeta?.avatarTowerId || 'cannon';
    draftAvatarFrame = profile.accountMeta?.avatarFrameId || 'steel';
    customizerActiveTab = tab === 'frames' ? 'frames' : 'avatars';
    renderAvatarCustomizerModal();
    document.getElementById('avatar-customizer-modal')?.classList.add('open');
}

export function closeAvatarCustomizerModal() {
    document.getElementById('avatar-customizer-modal')?.classList.remove('open');
}

export function switchAvatarCustomizerTab(tab) {
    customizerActiveTab = tab === 'frames' ? 'frames' : 'avatars';
    playSfx('pop');
    renderAvatarCustomizerModal();
}

export function selectProfileAvatar(towerId) {
    if (!TOWER_DEFS[towerId] || !profile.cards?.[towerId]?.owned) {
        return showToast(`🔒 Sblocca ${TOWER_DEFS[towerId]?.name || 'questa torre'} per usare questo avatar!`);
    }
    draftAvatarTower = towerId;
    playSfx('pop');
    renderAvatarCustomizerModal();
}

export function selectProfileFrame(frameId) {
    const f = PROFILE_FRAMES.find(x => x.id === frameId);
    if (!f) return;
    if (!isProfileFrameUnlocked(f)) {
        if (f.unlockType === 'gems' && f.costGems) {
            if (profile.gems < f.costGems) return showToast(`Servono ${f.costGems} 💎 Diamanti (o Rango Lv.${f.reqRank})!`);
            profile.gems -= f.costGems;
            if (!profile.accountMeta) profile.accountMeta = {};
            if (!Array.isArray(profile.accountMeta.ownedFrames)) profile.accountMeta.ownedFrames = ['steel'];
            profile.accountMeta.ownedFrames.push(f.id);
            draftAvatarFrame = f.id;
            playSfx('upgrade');
            saveProfile();
            callbacks.renderHub();
            renderAvatarCustomizerModal();
            return showToast(`✨ Cornice "${f.name}" sbloccata!`);
        }
        return showToast(`🔒 ${f.desc}`);
    }
    draftAvatarFrame = f.id;
    playSfx('pop');
    renderAvatarCustomizerModal();
}

export function confirmAvatarCustomization() {
    if (!profile.accountMeta) profile.accountMeta = {};
    if (draftAvatarTower && TOWER_DEFS[draftAvatarTower] && profile.cards?.[draftAvatarTower]?.owned) {
        profile.accountMeta.avatarTowerId = draftAvatarTower;
    }
    if (draftAvatarFrame && PROFILE_FRAMES.some(f => f.id === draftAvatarFrame)) {
        profile.accountMeta.avatarFrameId = draftAvatarFrame;
    }
    playSfx('upgrade');
    saveProfile();
    updateAccountHeaderUI();
    renderAuthModal();
    closeAvatarCustomizerModal();
    const tName = TOWER_DEFS[profile.accountMeta.avatarTowerId]?.name || 'Avatar';
    const fName = PROFILE_FRAMES.find(f => f.id === profile.accountMeta.avatarFrameId)?.name || 'Cornice';
    showToast(`✨ Stile applicato: ${tName} • ${fName}!`);
}

function renderAvatarCustomizerModal() {
    const box = document.getElementById('avatar-customizer-box');
    if (!box) return;
    const towersArr = Object.values(TOWER_DEFS);
    const ownedCount = towersArr.filter(t => profile.cards?.[t.id]?.owned).length;
    const selTowerDef = TOWER_DEFS[draftAvatarTower] || TOWER_DEFS.cannon;
    const selFrameDef = PROFILE_FRAMES.find(f => f.id === draftAvatarFrame) || PROFILE_FRAMES[0];

    const avatarsHtml = towersArr.map(t => {
        const owned = Boolean(profile.cards?.[t.id]?.owned);
        const selected = draftAvatarTower === t.id;
        return `
            <button type="button" class="prof-av-btn ${selected ? 'selected' : ''} ${owned ? '' : 'locked'}" onclick="selectProfileAvatar('${t.id}')" title="${owned ? t.name : `${t.name} — Sblocca la torre per usare questo avatar`}">
                <span class="prof-av-svg">${getTowerSvg(t.id)}</span>
                <span class="prof-av-lbl">${t.name}</span>
                ${owned ? '' : `<span class="prof-av-lock">${uiIcon('lock')}</span>`}
            </button>
        `;
    }).join('');

    const framesHtml = PROFILE_FRAMES.map(f => {
        const unlocked = isProfileFrameUnlocked(f);
        const selected = draftAvatarFrame === f.id;
        const priceTag = (!unlocked && f.unlockType === 'gems') ? `${f.costGems} ${inlineCurrSvg('gem')}` : (unlocked ? (selected ? `${uiIcon('check')} Selezionata` : 'Disponibile') : `${uiIcon('lock')} Bloccata`);
        return `
            <button type="button" class="prof-frame-btn ${selected ? 'selected' : ''} ${unlocked ? '' : 'locked'}" style="--fr-col:${f.color};" onclick="selectProfileFrame('${f.id}')" title="${f.desc}">
                <span class="prof-frame-hex-swatch">${getHexEmblemFrameSvg(f.id)}</span>
                <div style="min-width:0; flex:1;">
                    <div class="prof-frame-name">${f.name}</div>
                    <div class="prof-frame-desc">${f.desc}</div>
                </div>
                <span class="prof-frame-state">${priceTag}</span>
            </button>
        `;
    }).join('');

    box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-shrink:0;">
            <h2 style="font-size:19px; margin:0; display:flex; align-items:center; gap:6px;">${uiIcon('sparkles')} Personalizza Profilo</h2>
            <button type="button" class="icon-btn" onclick="closeAvatarCustomizerModal()" title="Chiudi">${uiIcon('close')}</button>
        </div>

        <div class="av-cust-preview" style="flex-shrink:0;">
            <div class="av-cust-big-avatar hex-emblem-host">
                <div class="hex-emblem-shell frame-${selFrameDef.id}">
                    ${getHexEmblemFrameSvg(selFrameDef.id)}
                    <div class="hex-emblem-avatar">${getTowerSvg(selTowerDef.id)}</div>
                    <div class="hex-emblem-glass" aria-hidden="true"></div>
                </div>
            </div>
            <div>
                <div style="font-size:15.5px; font-weight:900; color:#f8fafc;">${selTowerDef.name}</div>
                <div style="font-size:12px; font-weight:800; color:${selFrameDef.color}; margin-top:2px;">Cornice: ${selFrameDef.name}</div>
                <div style="font-size:11px; color:#94a3b8; margin-top:2px;">Emblema Esagonale Corazzato 2.5D</div>
            </div>
        </div>

        <div class="av-cust-tabs" style="flex-shrink:0;">
            <button type="button" class="av-cust-tab btn-sm ${customizerActiveTab === 'avatars' ? 'active' : ''}" onclick="switchAvatarCustomizerTab('avatars')">${uiIcon('shield')} Avatar Torrette (${ownedCount}/${towersArr.length})</button>
            <button type="button" class="av-cust-tab btn-sm ${customizerActiveTab === 'frames' ? 'active' : ''}" onclick="switchAvatarCustomizerTab('frames')">${uiIcon('sparkles')} Cornici Profilo (${PROFILE_FRAMES.length})</button>
        </div>

        ${customizerActiveTab === 'avatars'
            ? `<div class="prof-av-grid-modal">${avatarsHtml}</div>`
            : `<div class="prof-frame-list-modal">${framesHtml}</div>`
        }

        <div style="display:flex; gap:8px; margin-top:4px; flex-shrink:0;">
            <button type="button" class="btn-secondary btn-md" style="flex:0.7;" onclick="closeAvatarCustomizerModal()">Annulla</button>
            <button type="button" class="btn-primary btn-md" style="flex:1.4;" onclick="confirmAvatarCustomization()">${uiIcon('check')} Conferma & Applica</button>
        </div>
    `;
}

export function openIconProposalsModal() {
    const modal = document.getElementById('icon-proposals-modal');
    const box = document.getElementById('icon-proposals-box');
    if (!modal || !box) return;
    const resOrder = [
        { key: 'gem',    label: 'Diamanti',   sample: '7.495' },
        { key: 'key',    label: 'Chiavi',     sample: '24' },
        { key: 'gear',   label: 'Ingranaggi', sample: '1.250' },
        { key: 'energy', label: 'Energia',    sample: '5/5' },
        { key: 'coin',   label: 'Monete',     sample: '340' }
    ];
    box.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-shrink:0;">
            <div>
                <h2 style="font-size:19px; margin:0; display:flex; align-items:center; gap:7px;">${uiIcon('sparkles')} Confronto 3 Proposte Icone Risorse</h2>
                <div style="font-size:11.5px; color:#94a3b8; margin-top:2px;">Anteprima reale a <strong>22×22px (Top Bar)</strong> e <strong>48×48px (Shop)</strong> — Scegli 1, 2 o 3!</div>
            </div>
            <button type="button" class="icon-btn btn-sm" style="width:36px;min-width:36px;padding:0!important;" onclick="closeIconProposalsModal()" title="Chiudi">${uiIcon('close')}</button>
        </div>
        <div class="ip-grid">
            ${ICON_PROPOSALS.map(prop => `
                <div class="ip-card">
                    <div class="ip-card-head">
                        <span class="ip-num-badge">#${prop.id}</span>
                        <div>
                            <div class="ip-title">${prop.name}</div>
                            <div class="ip-sub">${prop.tagline}</div>
                        </div>
                    </div>
                    <div class="ip-section-lbl">Vista Top Bar (22×22px)</div>
                    <div class="ip-topbar-demo">
                        ${resOrder.map(r => `
                            <div class="ip-mini-pill" title="${r.label}">
                                <span class="ip-ico-22">${prop.icons[r.key]}</span>
                                <span class="ip-mini-val">${r.sample}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="ip-section-lbl">Vista Shop / Dettaglio (48×48px)</div>
                    <div class="ip-shop-grid">
                        ${resOrder.map(r => `
                            <div class="ip-shop-tile">
                                <span class="ip-ico-48">${prop.icons[r.key]}</span>
                                <span class="ip-shop-lbl">${r.label}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    modal.classList.add('open');
}

export function closeIconProposalsModal() {
    document.getElementById('icon-proposals-modal')?.classList.remove('open');
}

export function updateAccountHeaderUI() {
    const btn = document.getElementById('btn-account');
    const avatar = document.getElementById('topbar-avatar');
    const rankEl = document.getElementById('topbar-rank');
    const nameEl = document.getElementById('topbar-name');
    const subEl = document.getElementById('topbar-sub');
    if (!btn) return;
    const admin = isAdmin();
    const label = accountState.loggedIn ? (accountState.displayName || 'Comandante') : 'Ospite';
    const pwr = computeCommanderPower(profile);
    const rank = computeCommanderRank(profile);
    nameEl.innerHTML = admin ? `${uiIcon('crown')} ${escapeHtml(label)}` : escapeHtml(label);
    subEl.innerHTML = `<span class="inline-curr-ico pwr-ico">${SVG_POWER}</span>${pwr} • ${escapeHtml(admin ? 'Admin' : ((accountState.loggedIn ? accountState.statusText : 'Accedi') + (accountState.mode === 'local' ? ' • Locale' : '')))}`;
    const avTower = profile.accountMeta?.avatarTowerId || 'cannon';
    const avFrame = profile.accountMeta?.avatarFrameId || 'steel';
    applyAvatarToElement(avatar, avTower, avFrame, label.charAt(0).toUpperCase());
    if (rankEl) rankEl.textContent = `Lv.${rank}`;
    btn.classList.toggle('logged-in', accountState.loggedIn);
    btn.classList.toggle('is-admin', admin);
    const dot = document.getElementById('topbar-sync-dot');
    if (dot) dot.style.background = admin ? '#fbbf24' : accountState.dotColor;
}

function attachFirestoreProfileListener(user) {
    if (unsubscribeProfileSnap) {
        unsubscribeProfileSnap();
        unsubscribeProfileSnap = null;
    }
    if (!db || !fsMod || !user) return;
    const profileRef = fsMod.doc(db, 'artifacts', appId, 'users', user.uid, 'saveData', 'profile');
    setCloudStatus('Sincronizzazione...', '#38bdf8');

    unsubscribeProfileSnap = fsMod.onSnapshot(profileRef, async (snap) => {
        if (snap.exists()) {
            const data = snap.data();
            isSyncingFromCloud = true;
            setProfile(mergeProfile(data));
            if (!profile.accountMeta.displayName && user.displayName) {
                profile.accountMeta.displayName = user.displayName;
            }
            accountState.displayName = profile.accountMeta.displayName || user.displayName || (user.email ? user.email.split('@')[0] : 'Comandante');
            accountState.lastSyncedAt = Number(data.updatedAt) || Date.now();
            try { localStorage.setItem(`omnisiege_user_cache_${user.uid}`, JSON.stringify(profile)); } catch (_) {}
            isSyncingFromCloud = false;
            setCloudStatus('Cloud Sync', '#34d399');
            callbacks.renderHub();
            if (document.getElementById('auth-modal').classList.contains('open')) renderAuthModal();
        } else {
            if (pendingRegisterSeedProfile) {
                setProfile(mergeProfile(pendingRegisterSeedProfile));
                pendingRegisterSeedProfile = null;
            } else {
                setProfile(defaultProfile());
            }
            profile.accountMeta.displayName = accountState.displayName || user.displayName || 'Comandante';
            profile.accountMeta.updatedAt = Date.now();
            await saveProfile();
            callbacks.renderHub();
            if (document.getElementById('auth-modal').classList.contains('open')) renderAuthModal();
        }
    }, (err) => {
        console.error('Errore sincronizzazione database:', err);
        setCloudStatus('Errore Sync', '#fbbf24');
    });
}

function restoreLocalSession() {
    accountState.mode = 'local';
    try {
        const activeUid = localStorage.getItem(LOCAL_SESSION_KEY);
        const users = loadLocalUsers();
        if (activeUid && users[activeUid]) {
            const u = users[activeUid];
            accountState.loggedIn = true;
            accountState.uid = u.uid;
            accountState.email = u.email;
            accountState.emailVerified = false;
            accountState.displayName = u.username;
            accountState.lastSyncedAt = u.updatedAt || Date.now();
            setProfile(mergeProfile(u.profile));
            setCloudStatus('DB Utente', '#34d399');
            updateAccountHeaderUI();
            callbacks.renderHub();
            return;
        }
    } catch (_) {}

    accountState.loggedIn = false;
    accountState.uid = null;
    accountState.email = '';
    accountState.emailVerified = false;
    accountState.displayName = 'Ospite';
    accountState.lastSyncedAt = 0;
    setProfile(loadGuestProfile());
    setCloudStatus('Salvato Locale', '#34d399');
    updateAccountHeaderUI();
    callbacks.renderHub();
}

export async function initCloudStorage() {
    const fbCfg = getActiveFirebaseConfig();
    if (!fbCfg) {
        restoreLocalSession();
        return;
    }
    try {
        setCloudStatus('Connessione...', '#38bdf8');
        const [appMod, aMod, firestoreMod] = await Promise.all([
            import('https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js'),
            import('https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js'),
            import('https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js')
        ]);
        authMod = aMod;
        fsMod = firestoreMod;

        const existingApps = appMod.getApps ? appMod.getApps() : [];
        firebaseApp = existingApps.length > 0 ? existingApps[0] : appMod.initializeApp(fbCfg.config);
        db = firestoreMod.getFirestore(firebaseApp);
        auth = authMod.getAuth(firebaseApp);
        accountState.mode = 'firebase';

        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token && !auth.currentUser) {
            await authMod.signInWithCustomToken(auth, __initial_auth_token);
        }

        authMod.onAuthStateChanged(auth, (user) => {
            currentUser = user || null;
            if (user && !user.isAnonymous) {
                accountState.loggedIn = true;
                accountState.uid = user.uid;
                accountState.email = user.email || '';
                accountState.emailVerified = Boolean(user.emailVerified);
                accountState.displayName = user.displayName || (user.email ? user.email.split('@')[0] : 'Comandante');
                updateAccountHeaderUI();
                attachFirestoreProfileListener(user);
            } else if (user && user.isAnonymous) {
                accountState.loggedIn = false;
                accountState.uid = user.uid;
                accountState.email = '';
    accountState.emailVerified = false;
                accountState.displayName = 'Ospite';
                updateAccountHeaderUI();
                attachFirestoreProfileListener(user);
            } else {
                if (unsubscribeProfileSnap) {
                    unsubscribeProfileSnap();
                    unsubscribeProfileSnap = null;
                }
                accountState.loggedIn = false;
                accountState.uid = null;
                accountState.email = '';
    accountState.emailVerified = false;
                accountState.displayName = 'Ospite';
                accountState.lastSyncedAt = 0;
                setProfile(loadGuestProfile());
                setCloudStatus('Ospite Cloud', '#38bdf8');
                updateAccountHeaderUI();
                callbacks.renderHub();
                if (document.getElementById('auth-modal').classList.contains('open')) renderAuthModal();
            }
        });
    } catch (err) {
        console.error('Errore connessione Firebase:', err);
        restoreLocalSession();
        setCloudStatus('Salvato Locale', '#fbbf24');
    }
}

export async function saveProfile() {
    const now = Date.now();
    profile.accountMeta = {
        ...(profile.accountMeta || {}),
        displayName: accountState.loggedIn ? accountState.displayName : (profile.accountMeta?.displayName || ''),
        updatedAt: now
    };

    if (!accountState.loggedIn && accountState.mode !== 'firebase') {
        saveGuestProfile(profile);
        return;
    }

    if (accountState.mode === 'local' && accountState.loggedIn && accountState.uid) {
        const users = loadLocalUsers();
        if (users[accountState.uid]) {
            users[accountState.uid].profile = mergeProfile(profile);
            users[accountState.uid].username = accountState.displayName;
            users[accountState.uid].updatedAt = now;
            saveLocalUsers(users);
            accountState.lastSyncedAt = now;
            setCloudStatus('DB Utente', '#34d399');
        }
        return;
    }

    if (!currentUser) {
        saveGuestProfile(profile);
        return;
    }

    try { localStorage.setItem(`omnisiege_user_cache_${currentUser.uid}`, JSON.stringify(profile)); } catch (_) {}

    if (isSyncingFromCloud || !db || !fsMod) return;
    try {
        setCloudStatus('Salvataggio...', '#fbbf24');
        const profileRef = fsMod.doc(db, 'artifacts', appId, 'users', currentUser.uid, 'saveData', 'profile');
        await fsMod.setDoc(profileRef, {
            ...profile,
            userEmail: currentUser.email || '',
            displayName: accountState.displayName || currentUser.displayName || 'Comandante',
            updatedAt: now
        }, { merge: true });
        accountState.lastSyncedAt = now;
        setCloudStatus('Cloud Sync', '#34d399');
    } catch (err) {
        console.error('Errore salvataggio database:', err);
        setCloudStatus('Errore Sync', '#fbbf24');
    }
}

function clearAuthPasswordFields() {
    ['auth-login-pass', 'auth-reg-pass', 'auth-reg-pass2'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
}

export async function registerAccount(username, email, password, importGuest = true) {
    const cleanName = String(username || '').trim();
    const cleanEmail = normalizeEmail(email);

    if (cleanName.length < 2 || cleanName.length > 24) return setAuthFeedback('Il Nome Comandante deve avere tra 2 e 24 caratteri.', 'error');
    if (!cleanEmail || !cleanEmail.includes('@')) return setAuthFeedback('Inserisci un indirizzo email valido.', 'error');
    if (!password || password.length < 6) return setAuthFeedback('La password deve contenere almeno 6 caratteri.', 'error');

    const seedProfile = importGuest ? mergeProfile(loadGuestProfile()) : defaultProfile();
    seedProfile.accountMeta.displayName = cleanName;

    if (accountState.mode === 'firebase' && auth && authMod && db && fsMod) {
        setAuthFeedback('Creazione account su Firebase...', 'info');
        try {
            pendingRegisterSeedProfile = seedProfile;
            const cred = await authMod.createUserWithEmailAndPassword(auth, cleanEmail, password);
            await authMod.updateProfile(cred.user, { displayName: cleanName });
            const now = Date.now();
            const profileRef = fsMod.doc(db, 'artifacts', appId, 'users', cred.user.uid, 'saveData', 'profile');
            await fsMod.setDoc(profileRef, { ...seedProfile, userEmail: cleanEmail, displayName: cleanName, createdAt: now, updatedAt: now }, { merge: true });
            pendingRegisterSeedProfile = null;
            accountState.displayName = cleanName;
            clearAuthPasswordFields();
            playSfx('upgrade');
            renderAuthModal();
            setAuthFeedback(`Benvenuto, ${cleanName}! Account salvato su Cloud Firestore.`, 'success');
            showToast(`Account ${cleanName} creato!`);
        } catch (err) {
            pendingRegisterSeedProfile = null;
            setAuthFeedback(formatAuthError(err), 'error');
        }
        return;
    }

    const users = loadLocalUsers();
    if (Object.values(users).some(u => normalizeEmail(u.email) === cleanEmail)) {
        return setAuthFeedback('Questa email è già registrata. Passa a Accedi.', 'error');
    }

    const uid = 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
    const salt = generateSalt();
    const passwordHash = await hashPassword(password, salt);
    const now = Date.now();

    users[uid] = { uid, username: cleanName, email: cleanEmail, salt, passwordHash, createdAt: now, updatedAt: now, profile: seedProfile };
    saveLocalUsers(users);
    try { localStorage.setItem(LOCAL_SESSION_KEY, uid); } catch (_) {}

    accountState.loggedIn = true;
    accountState.uid = uid;
    accountState.email = cleanEmail;
    accountState.emailVerified = false;
    accountState.displayName = cleanName;
    accountState.lastSyncedAt = now;
    setProfile(mergeProfile(seedProfile));

    clearAuthPasswordFields();
    playSfx('upgrade');
    setCloudStatus('DB Utente', '#34d399');
    updateAccountHeaderUI();
    callbacks.renderHub();
    renderAuthModal();
    setAuthFeedback(`Account "${cleanName}" creato! I tuoi dati sono ora collegati al profilo.`, 'success');
    showToast(`Benvenuto, ${cleanName}!`);
}

export async function loginAccount(email, password) {
    const cleanEmail = normalizeEmail(email);
    if (!cleanEmail || !password) return setAuthFeedback('Inserisci email e password.', 'error');

    if (accountState.mode === 'firebase' && auth && authMod) {
        setAuthFeedback('Accesso in corso...', 'info');
        try {
            await authMod.signInWithEmailAndPassword(auth, cleanEmail, password);
            clearAuthPasswordFields();
            playSfx('build');
            renderAuthModal();
            setAuthFeedback('Accesso effettuato! Dati caricati dal Cloud.', 'success');
            showToast('Accesso effettuato!');
        } catch (err) {
            setAuthFeedback(formatAuthError(err), 'error');
        }
        return;
    }

    const users = loadLocalUsers();
    const found = Object.values(users).find(u => normalizeEmail(u.email) === cleanEmail);
    if (!found) return setAuthFeedback('Nessun account trovato con questa email.', 'error');
    const checkHash = await hashPassword(password, found.salt);
    if (checkHash !== found.passwordHash) return setAuthFeedback('Password errata. Riprova.', 'error');

    try { localStorage.setItem(LOCAL_SESSION_KEY, found.uid); } catch (_) {}
    accountState.loggedIn = true;
    accountState.uid = found.uid;
    accountState.email = found.email;
    accountState.emailVerified = false;
    accountState.displayName = found.username;
    accountState.lastSyncedAt = found.updatedAt || Date.now();
    setProfile(mergeProfile(found.profile));

    clearAuthPasswordFields();
    playSfx('build');
    setCloudStatus('DB Utente', '#34d399');
    updateAccountHeaderUI();
    callbacks.renderHub();
    renderAuthModal();
    setAuthFeedback(`Bentornato, ${found.username}! Profilo caricato.`, 'success');
    showToast(`Bentornato, ${found.username}!`);
}

export async function logoutAccount() {
    activeAuthTab = 'login';
    clearAuthPasswordFields();
    if (accountState.mode === 'firebase' && auth && authMod) {
        try {
            await authMod.signOut(auth);
            renderAuthModal();
            setAuthFeedback('Disconnesso. Sei tornato in modalità Ospite.', 'info');
            showToast('Disconnesso');
        } catch (err) {
            setAuthFeedback(formatAuthError(err), 'error');
        }
        return;
    }

    try { localStorage.removeItem(LOCAL_SESSION_KEY); } catch (_) {}
    restoreLocalSession();
    renderAuthModal();
    setAuthFeedback('Disconnesso. I dati del tuo account restano salvati nel DB.', 'info');
    showToast('Disconnesso');
}

export async function resetAccountPassword(email) {
    const cleanEmail = normalizeEmail(email);
    if (!cleanEmail || !cleanEmail.includes('@')) return setAuthFeedback('Inserisci la tua email prima di richiedere il reset.', 'error');
    if (accountState.mode === 'firebase' && auth && authMod) {
        try {
            await authMod.sendPasswordResetEmail(auth, cleanEmail);
            setAuthFeedback(`Email di ripristino inviata a ${cleanEmail}.`, 'success');
        } catch (err) {
            setAuthFeedback(formatAuthError(err), 'error');
        }
    } else {
        setAuthFeedback('Il reset password via email richiede Firebase Cloud attivo.', 'info');
    }
}

export async function updateCommanderName(newName) {
    const clean = String(newName || '').trim();
    if (clean.length < 2 || clean.length > 24) return setAuthFeedback('Il nome deve avere tra 2 e 24 caratteri.', 'error');
    accountState.displayName = clean;
    profile.accountMeta.displayName = clean;
    if (accountState.mode === 'firebase' && currentUser && authMod) {
        try { await authMod.updateProfile(currentUser, { displayName: clean }); } catch (err) { return setAuthFeedback(formatAuthError(err), 'error'); }
    }
    await saveProfile();
    updateAccountHeaderUI();
    renderAuthModal();
    setAuthFeedback(`Nome aggiornato in "${clean}".`, 'success');
    showToast(`Nome aggiornato: ${clean}`);
}

export async function syncProfileNow() {
    await saveProfile();
    renderAuthModal();
    setAuthFeedback('Salvataggio sincronizzato sul database!', 'success');
    showToast('Profilo sincronizzato!');
}

export function applyFirebaseConfigJson(rawText) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) return setAuthFeedback('Incolla il JSON firebaseConfig prima di salvare.', 'error');
    try {
        const parsed = JSON.parse(trimmed);
        if (!parsed.apiKey || !parsed.projectId) return setAuthFeedback('Servono almeno "apiKey" e "projectId".', 'error');
        localStorage.setItem(CUSTOM_FB_CONFIG_KEY, JSON.stringify(parsed));
        showToast('Firebase configurato! Ricarico...');
        window.location.reload();
    } catch (_) {
        setAuthFeedback('JSON non valido. Usa virgolette doppie per le chiavi.', 'error');
    }
}

export function clearCustomFirebaseConfig() {
    try { localStorage.removeItem(CUSTOM_FB_CONFIG_KEY); } catch (_) {}
    showToast('Configurazione Firebase rimossa. Ricarico...');
    window.location.reload();
}

let lastAuthStatsSig = '';
let adminResetArmed = false;
let adminResetTimer = null;

export async function resetOwnAccount() {
    if (!isAdmin()) return setAuthFeedback('Funzione riservata agli account Amministratore.', 'error');
    const btn = document.getElementById('btn-admin-reset-account');
    if (!adminResetArmed) {
        adminResetArmed = true;
        if (btn) btn.innerHTML = `${uiIcon('trash')} Conferma Reset Totale Account`;
        clearTimeout(adminResetTimer);
        adminResetTimer = setTimeout(() => {
            adminResetArmed = false;
            if (btn) btn.innerHTML = `${uiIcon('trash')} Reset Account`;
        }, 4000);
        return;
    }
    adminResetArmed = false;
    clearTimeout(adminResetTimer);
    if (btn) btn.innerHTML = `${uiIcon('trash')} Reset Account`;

    const fresh = defaultProfile();
    fresh.accountMeta.displayName = accountState.displayName || 'Admin';
    fresh.accountMeta.updatedAt = Date.now();
    setProfile(fresh);
    lastAuthStatsSig = '';
    await saveProfile();
    playSfx('defeat');
    callbacks.renderHub();
    renderAuthModal();
    setAuthFeedback('Account resettato ai valori iniziali (login mantenuto).', 'info');
    showToast('🔄 Account Admin resettato!');
}

export async function adminQuickGrant(kind) {
    if (!isAdmin()) return;
    if (kind === 'gears') {
        profile.tech += 500;
        showToast('👑 +500 ⚙️ Ingranaggi Admin!');
    } else if (kind === 'keys') {
        profile.keys += 10;
        showToast('👑 +10 🗝️ Chiavi Admin!');
    } else if (kind === 'pass') {
        const gained = addPassXp(300);
        showToast(`👑 +${gained} XP Pass Battaglia!`);
    } else if (kind === 'zones') {
        profile.unlockedLevel = LEVELS.length;
        showToast(`👑 Tutte le ${LEVELS.length} Zone sbloccate!`);
    }
    playSfx('coin');
    await saveProfile();
    callbacks.renderHub();
    renderAuthModal();
}

export function switchAuthTab(tab) {
    activeAuthTab = tab === 'register' ? 'register' : 'login';
    const tabsEl = document.getElementById('auth-tabs');
    if (tabsEl) tabsEl.dataset.active = activeAuthTab;
    document.querySelectorAll('.auth-tab').forEach(b => b.classList.toggle('active', b.dataset.authTab === activeAuthTab));
    document.getElementById('auth-login-form').style.display = activeAuthTab === 'login' ? 'flex' : 'none';
    document.getElementById('auth-register-form').style.display = activeAuthTab === 'register' ? 'flex' : 'none';
    setAuthFeedback('', '');
}

export function renderAuthModal() {
    const loggedOutView = document.getElementById('auth-logged-out-view');
    const loggedInView = document.getElementById('auth-logged-in-view');
    const titleEl = document.getElementById('auth-modal-title');
    const dbBanner = document.getElementById('auth-db-banner');

    const isCloud = accountState.mode === 'firebase';
    dbBanner.innerHTML = isCloud ? `${uiIcon('cloud')} Firebase Auth & Cloud Firestore attivi` : `${uiIcon('save')} Salvataggio: DB Locale Multi-Utente`;

    if (accountState.loggedIn) {
        const admin = isAdmin();
        titleEl.textContent = admin ? 'Scheda Comandante • Admin' : 'Scheda Comandante';
        loggedOutView.style.display = 'none';
        loggedInView.style.display = 'flex';

        const name = accountState.displayName || 'Comandante';
        const rank = computeCommanderRank(profile);
        const pwr = computeCommanderPower(profile);
        const avatarEl = document.getElementById('auth-profile-avatar');
        const curAvTower = profile.accountMeta?.avatarTowerId || 'cannon';
        const curAvFrame = profile.accountMeta?.avatarFrameId || 'steel';
        applyAvatarToElement(avatarEl, curAvTower, curAvFrame, name.charAt(0).toUpperCase());
        avatarEl.classList.toggle('admin-crest', admin);

        const rankBadge = document.getElementById('auth-profile-rank');
        if (rankBadge) rankBadge.textContent = `Rango Lv.${rank}`;
        document.getElementById('auth-profile-name').textContent = name;
        document.getElementById('auth-profile-email').textContent = accountState.email || 'Account attivo';
        document.getElementById('auth-profile-sync').textContent = `Ultimo sync: ${formatTimeAgo(accountState.lastSyncedAt)}`;

        const adminBadge = document.getElementById('auth-admin-badge');
        if (adminBadge) adminBadge.style.display = admin ? 'inline-flex' : 'none';

        const modeBadge = document.getElementById('auth-mode-badge');
        modeBadge.innerHTML = isCloud ? `${uiIcon('cloud')} Cloud` : `${uiIcon('save')} Locale`;
        modeBadge.style.color = isCloud ? '#38bdf8' : '#34d399';

        const ownedCount = Object.values(profile.cards).filter(c => c.owned).length;
        const totalTowers = Object.keys(TOWER_DEFS).length;
        const maxCardCount = Object.values(profile.cards).filter(c => c.owned && c.level >= 25).length;
        const skillLv = Object.values(profile.skills || {}).reduce((a, b) => a + (b || 0), 0);
        const maxSkillLv = SKILL_NODES.reduce((a, n) => a + n.maxLv, 0);
        const games = profile.stats.gamesPlayed || 0;
        const wins = profile.stats.victories || 0;
        const wr = games > 0 ? Math.round((wins / games) * 100) : 0;
        const passLv = getPassTier(profile);

        const statsSig = `${pwr}|${profile.unlockedLevel}|${ownedCount}|${maxCardCount}|${skillLv}|${games}|${wins}|${profile.stats.totalKills || 0}|${passLv}|${profile.battlePass?.premium}`;
        if (lastAuthStatsSig !== statsSig) {
            lastAuthStatsSig = statsSig;
            document.getElementById('auth-profile-stats').innerHTML = `
                <div class="profile-stat-card">
                    <span class="profile-stat-lbl">Potenza Comando</span>
                    <strong class="profile-stat-val" style="color:#38bdf8;"><span class="inline-curr-ico pwr-ico">${SVG_POWER}</span> ${pwr}</strong>
                </div>
                <div class="profile-stat-card">
                    <span class="profile-stat-lbl">Zone Sbloccate</span>
                    <strong class="profile-stat-val">${profile.unlockedLevel} / ${LEVELS.length}</strong>
                </div>
                <div class="profile-stat-card">
                    <span class="profile-stat-lbl">Arsenale Torri</span>
                    <strong class="profile-stat-val">${ownedCount}/${totalTowers}${maxCardCount > 0 ? ` <span style="color:#fbbf24;font-size:10px;">(${maxCardCount} MAX)</span>` : ''}</strong>
                </div>
                <div class="profile-stat-card">
                    <span class="profile-stat-lbl">Albero Ricerca</span>
                    <strong class="profile-stat-val">${skillLv} / ${maxSkillLv}</strong>
                </div>
                <div class="profile-stat-card">
                    <span class="profile-stat-lbl">Vittorie / Partite</span>
                    <strong class="profile-stat-val" style="color:#34d399;">${wins}/${games} (${wr}%)</strong>
                </div>
                <div class="profile-stat-card">
                    <span class="profile-stat-lbl">Pass & Kill Totali</span>
                    <strong class="profile-stat-val">Lv.${passLv}/${BATTLE_PASS_TIERS.length} • ${profile.stats.totalKills || 0}</strong>
                </div>
            `;
        }

        // Riquadro Profilo compatto con pulsante dedicato "Cambia Avatar & Cornice" (niente griglie sempre aperte!)
        const custBox = document.getElementById('auth-customizer-box');
        if (custBox) {
            const curFrameObj = PROFILE_FRAMES.find(f => f.id === curAvFrame) || PROFILE_FRAMES[0];
            const curTowerObj = TOWER_DEFS[curAvTower] || TOWER_DEFS.cannon;
            custBox.innerHTML = `
                <div class="prof-compact-trigger">
                    <div style="min-width:0;">
                        <div style="font-size:12.5px; font-weight:900; color:#f8fafc;">Stile Profilo: ${curTowerObj.name}</div>
                        <div style="font-size:11px; color:${curFrameObj.color}; font-weight:700;">Cornice: ${curFrameObj.name}</div>
                    </div>
                    <button type="button" class="btn-secondary btn-sm" onclick="openAvatarCustomizerModal('avatars')">${uiIcon('sparkles')} Cambia Avatar</button>
                </div>
            `;
        }
        avatarEl.style.cursor = 'pointer';
        avatarEl.title = 'Clicca per cambiare Avatar e Cornice';
        avatarEl.onclick = () => openAvatarCustomizerModal('avatars');

        const adminPanel = document.getElementById('auth-admin-panel');
        if (adminPanel) adminPanel.style.display = admin ? 'flex' : 'none';

        const editEl = document.getElementById('auth-edit-name');
        if (editEl.value !== name) editEl.value = name;
    } else {
        titleEl.textContent = 'Account Comandante';
        loggedInView.style.display = 'none';
        loggedOutView.style.display = 'flex';
        const adminPanel = document.getElementById('auth-admin-panel');
        if (adminPanel) adminPanel.style.display = 'none';
        switchAuthTab(activeAuthTab);
    }
}

export function openAuthModal(tab = 'login') {
    activeAuthTab = tab;
    adminResetArmed = false;
    setAuthFeedback('', '');
    renderAuthModal();
    document.getElementById('auth-modal').classList.add('open');
}

export function closeAuthModal() {
    adminResetArmed = false;
    document.getElementById('auth-modal').classList.remove('open');
}
