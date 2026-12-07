import { profile } from './state.js';

/* --- AUDIO PROCEDURALE WEB AUDIO API --- */
let audioCtx = null;
const sfxLastPlayed = {};

export function playTone(type, freqStart, freqEnd, duration, volume, delay = 0) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
}

export function playSfx(type) {
    if (!profile.settings.sfx) return;
    const nowMs = performance.now();
    const minGap = (type === 'shoot' || type === 'gatling' || type === 'tesla' || type === 'laser') ? 45 : 25;
    if (sfxLastPlayed[type] && nowMs - sfxLastPlayed[type] < minGap) return;
    sfxLastPlayed[type] = nowMs;

    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        if (type === 'shoot') playTone('triangle', 420, 140, 0.06, 0.04);
        else if (type === 'gatling') playTone('square', 620, 260, 0.035, 0.022);
        else if (type === 'frost') playTone('sine', 960, 1320, 0.08, 0.032);
        else if (type === 'toxic') playTone('triangle', 310, 520, 0.09, 0.032);
        else if (type === 'tesla') playTone('sawtooth', 880, 240, 0.09, 0.03);
        else if (type === 'laser') playTone('sine', 740, 480, 0.12, 0.04);
        else if (type === 'orbital') {
            playTone('sawtooth', 260, 80, 0.22, 0.065, 0);
            playTone('sine', 980, 320, 0.18, 0.04, 0.03);
        } else if (type === 'build') {
            playTone('sine', 330, 520, 0.09, 0.06, 0);
            playTone('sine', 520, 740, 0.11, 0.05, 0.05);
        } else if (type === 'upgrade') {
            playTone('triangle', 440, 440, 0.08, 0.055, 0);
            playTone('triangle', 554, 554, 0.08, 0.055, 0.06);
            playTone('triangle', 659, 880, 0.14, 0.06, 0.12);
        } else if (type === 'chest') {
            playTone('triangle', 392, 440, 0.10, 0.055, 0);
            playTone('triangle', 523, 587, 0.10, 0.06, 0.10);
            playTone('triangle', 659, 784, 0.12, 0.065, 0.20);
            playTone('sine', 1046, 1318, 0.24, 0.07, 0.30);
        } else if (type === 'coin') {
            playTone('sine', 880, 1180, 0.07, 0.045, 0);
            playTone('sine', 1180, 1420, 0.08, 0.035, 0.05);
        } else if (type === 'pop') {
            playTone('sine', 420, 760, 0.055, 0.045, 0);
        } else if (type === 'click') {
            playTone('triangle', 680, 320, 0.04, 0.038, 0);
        } else if (type === 'error') {
            playTone('sawtooth', 220, 140, 0.11, 0.045, 0);
        } else if (type === 'boom') playTone('sawtooth', 140, 38, 0.18, 0.065);
        else if (type === 'hitBase') playTone('sawtooth', 110, 45, 0.22, 0.08);
        else if (type === 'victory') {
            playTone('triangle', 523, 523, 0.12, 0.06, 0);
            playTone('triangle', 659, 659, 0.12, 0.06, 0.1);
            playTone('triangle', 784, 784, 0.14, 0.06, 0.2);
            playTone('triangle', 1046, 1046, 0.26, 0.07, 0.32);
        } else if (type === 'defeat') {
            playTone('sawtooth', 320, 240, 0.16, 0.055, 0);
            playTone('sawtooth', 240, 170, 0.18, 0.055, 0.16);
            playTone('sawtooth', 170, 95, 0.28, 0.06, 0.34);
        }
    } catch (_) {}
}

/* --- MUSICA PROCEDURALE LEGGERA PER BIOMA (2 INTENSITÀ: CALMA / BOSS) --- */
const BIOME_SCALES = [
    [220, 261.6, 329.6, 392, 440],     // Z1 Orbitale (La minore)
    [233.1, 277.2, 311.1, 370, 466.2], // Z2 Dune (Sib minore)
    [261.6, 311.1, 392, 466.2, 523.3], // Z3 Crio (Do minore)
    [196, 233.1, 293.7, 349.2, 392],   // Z4 Magma (Sol minore)
    [246.9, 293.7, 370, 440, 493.9],   // Z5 Arcano (Si minore)
    [185, 220, 277.2, 329.6, 370],     // Z6 Vuoto (Fa# minore)
    [261.6, 293.7, 392, 440, 523.3],   // Z7 Cyber (Pentatonica)
    [293.7, 349.2, 440, 523.3, 587.3]  // Z8 Solare (Re minore)
];

let musicTimer = null;
let musicStep = 0;
let musicZone = 1;
let musicBoss = false;

export function unlockAudio() {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (_) {}
}

function tickMusic() {
    const volPct = Number(profile?.settings?.music ?? 40);
    if (!audioCtx || audioCtx.state !== 'running' || volPct <= 0) return;
    const scale = BIOME_SCALES[(Math.max(1, musicZone) - 1) % BIOME_SCALES.length];
    const baseVol = (volPct / 100) * (musicBoss ? 0.032 : 0.022);
    const note = scale[musicStep % scale.length] * (musicBoss && musicStep % 4 === 0 ? 0.5 : 1);
    playTone(musicBoss ? 'sawtooth' : 'triangle', note, note, musicBoss ? 0.16 : 0.24, baseVol);
    if (musicBoss && musicStep % 2 === 0) {
        playTone('sine', scale[0] * 0.5, scale[0] * 0.45, 0.18, baseVol * 1.15);
    }
    musicStep++;
}

export function startBiomeMusic(zoneId = 1, bossMode = false) {
    musicZone = zoneId || 1;
    musicBoss = Boolean(bossMode);
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = setInterval(tickMusic, musicBoss ? 240 : 420);
}

export function setMusicBossMode(bossMode) {
    const next = Boolean(bossMode);
    if (next === musicBoss || !musicTimer) return;
    startBiomeMusic(musicZone, next);
}

export function stopBiomeMusic() {
    if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
    }
    musicBoss = false;
}
