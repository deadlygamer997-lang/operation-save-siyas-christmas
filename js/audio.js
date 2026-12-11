/**
 * Cozy Christmas Audio Engine
 * - Plays custom assets/audio/christmas-theme.mp3 when USE_CUSTOM_MP3 is true.
 * - Otherwise synthesizes a warm, polyphonic celesta / music-box Christmas arrangement
 *   with zero external dependencies and crisp interactive sound effects.
 */

export function createAudioEngine({ useCustomMp3 = false } = {}) {
  let soundOn = false;
  let audioCtx = null;
  let melodyTimer = null;
  let step = 0;

  const bgAudio = useCustomMp3 ? new Audio('assets/audio/christmas-theme.mp3') : null;
  if (bgAudio) {
    bgAudio.loop = true;
    bgAudio.volume = 0.42;
  }
  let usingMp3 = false;

  // Warm 3-voice celesta arrangement ("We Wish You a Merry Christmas" + gentle holiday cadence)
  const melody = [
    [392.0, 196.0, 293.66], [523.25, 261.63, 329.63], [523.25, null, null], [587.33, null, null],
    [523.25, null, null], [493.88, null, null], [440.0, 220.0, 329.63], [440.0, null, null],
    [440.0, null, null], [587.33, 293.66, 349.23], [587.33, null, null], [659.25, null, null],
    [587.33, null, null], [523.25, null, null], [493.88, 246.94, 293.66], [392.0, null, null],
    [392.0, null, null], [659.25, 261.63, 392.0], [659.25, null, null], [698.46, null, null],
    [659.25, null, null], [587.33, null, null], [523.25, 220.0, 329.63], [440.0, null, null],
    [392.0, 196.0, 293.66], [392.0, null, null], [440.0, 261.63, null], [587.33, 293.66, null],
    [493.88, 246.94, 392.0], [523.25, 261.63, 329.63], [null, null, null], [null, null, null]
  ];

  function ensureCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }

  function playCelestaNote(freq, gainPeak = 0.036, duration = 1.15) {
    if (!audioCtx || !freq) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const overtone = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const overGain = audioCtx.createGain();

    osc.type = 'sine';
    overtone.type = 'triangle';
    osc.frequency.value = freq;
    overtone.frequency.value = freq * 2;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.exponentialRampToValueAtTime(gainPeak * 0.35, now + 0.015);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.06);
    overtone.stop(now + duration + 0.06);
  }

  function playSleighBellShimmer() {
    if (!audioCtx) return;
    const notes = [2093, 2637, 3136, 3520];
    notes.forEach((f, idx) => {
      setTimeout(() => playCelestaNote(f, 0.014, 0.28), idx * 35);
    });
  }

  function playSfx(type) {
    if (!soundOn) return;
    ensureCtx();
    const now = audioCtx.currentTime;

    if (type === 'doorOpen') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.55);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.018, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.68);
    } else if (type === 'pack') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(610, now + 0.18);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.052, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === 'gloat') {
      [330, 392, 311, 370].forEach((f, idx) => {
        setTimeout(() => playCelestaNote(f, 0.042, 0.26), idx * 145);
      });
    } else if (type === 'bounce1') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(215, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.16);
      gain.gain.setValueAtTime(0.068, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'doorSlam') {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.26);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    } else if (type === 'sparklePickup' || type === 'win') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => playCelestaNote(f, 0.052, 0.78), idx * 85);
      });
      playSleighBellShimmer();
    } else if (type === 'cheerCast') {
      [587.33, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
        setTimeout(() => playCelestaNote(f, 0.048, 0.45), idx * 55);
      });
    } else if (type === 'shieldBreak') {
      [783.99, 987.77, 1174.66, 1567.98].forEach((f, idx) => {
        setTimeout(() => playCelestaNote(f, 0.05, 0.55), idx * 45);
      });
      playSleighBellShimmer();
    } else if (type === 'finaleFanfare') {
      const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5, 1567.98];
      fanfare.forEach((f, idx) => {
        setTimeout(() => playCelestaNote(f, 0.058, 1.25), idx * 115);
      });
      setTimeout(playSleighBellShimmer, 350);
    } else if (type === 'footprints' || type === 'hint') {
      [392, 440, 493.88].forEach((f, idx) => {
        setTimeout(() => playCelestaNote(f, 0.032, 0.48), idx * 120);
      });
    } else if (type === 'tap') {
      playCelestaNote(640, 0.018, 0.12);
    } else if (type === 'wrong' || type === 'softBump') {
      playCelestaNote(246.94, 0.034, 0.22);
      setTimeout(() => playCelestaNote(207.65, 0.034, 0.28), 110);
    }
  }

  function startSynthMelody() {
    ensureCtx();
    const tickNote = () => {
      if (!soundOn || document.hidden) return;
      const [lead, bass, harmony] = melody[step++ % melody.length];
      if (lead) playCelestaNote(lead, 0.03, 1.05);
      if (bass) playCelestaNote(bass, 0.016, 1.45);
      if (harmony) playCelestaNote(harmony, 0.014, 1.25);
    };
    tickNote();
    melodyTimer = setInterval(tickNote, 470);
  }

  function stop() {
    if (melodyTimer) clearInterval(melodyTimer);
    melodyTimer = null;
    if (usingMp3 && bgAudio) bgAudio.pause();
  }

  async function toggle() {
    soundOn = !soundOn;
    if (!soundOn) {
      stop();
      return false;
    }

    if (bgAudio) {
      try {
        await bgAudio.play();
        usingMp3 = true;
        return true;
      } catch {
        usingMp3 = false;
      }
    }
    startSynthMelody();
    return true;
  }

  return { toggle, playSfx, stop, isOn: () => soundOn };
}
