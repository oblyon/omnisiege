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
