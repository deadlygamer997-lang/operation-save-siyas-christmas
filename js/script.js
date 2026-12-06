import { createLivingRoomScene } from './scenes.js';
import { createRoomAnimator } from './animations.js';
import { createGrinchCharacter } from './grinch.js';
import { createSnowyForest } from './forest.js';
import { launchWordleGame, launchCrosswordGame, launchMysteryGame } from './games.js';

/* ---------- Customize Siya's Personalized Christmas Message Here ---------- */
const FINALE_MESSAGE = {
  body: 'You outsmarted the Grinch, rescued every single present, and brought all the Christmas magic home! Your three real Secret Santa surprises are waiting for you in person—may your holiday be filled with warmth, laughter, and wonder.',
  signature: 'With lots of festive cheer, your Secret Santa 🎄✨'
};

const $ = (id) => document.getElementById(id);

const sceneContainer = $('scene');
const loadingVeil = $('loadingVeil');
const transitionVeil = $('sceneTransition');
const overlay = $('storyOverlay');
const gameOverlay = $('gameOverlay');
const finaleOverlay = $('finaleOverlay');
const finaleMessageEl = $('finaleMessage');
const finaleSignatureEl = $('finaleSignature');
const reopenCardBtn = $('reopenCardBtn');
const kicker = $('storyKicker');
const title = $('storyTitle');
const copy = $('storyText');
const action = $('storyButton');
const secondaryAction = $('storySecondaryButton');
const captionText = $('sceneCaptionText');
const grinchSpeech = $('grinchSpeech');
const grinchSpeechText = $('grinchSpeechText');
const pickupPrompt = $('pickupPrompt');
const pickupButton = $('pickupButton');
const showdownBar = $('showdownBar');
const showdownHint = $('showdownHint');
const showdownBtn = $('showdownBtn');
const showdownBtnLabel = $('showdownBtnLabel');
const cheerStars = [...document.querySelectorAll('#showdownStars .cheer-star')];
const unwrapPrompt = $('unwrapPrompt');
const unwrapButton = $('unwrapButton');
const giftHud = $('giftHud');
const giftCountEl = $('giftCount');
const giftSlots = [...document.querySelectorAll('.gift-slot')];

if (finaleMessageEl) finaleMessageEl.textContent = FINALE_MESSAGE.body;
if (finaleSignatureEl) finaleSignatureEl.textContent = FINALE_MESSAGE.signature;

// Build Living Room, Snowy Forest, and Grinch rig
const room = createLivingRoomScene(sceneContainer);
const forest = createSnowyForest(room.scene);
const animator = createRoomAnimator(room);
animator.attachForest(forest);

let activeGame = null;
let speechTimer = null;
let showdownHits = 0;
let showdownBusy = false;

function hideLoadingVeil() {
  loadingVeil.classList.add('is-hidden');
  loadingVeil.setAttribute('aria-hidden', 'true');
}

createGrinchCharacter(room.scene)
  .then((grinch) => {
    animator.attachGrinch(grinch);
    requestAnimationFrame(hideLoadingVeil);
  })
  .catch((err) => {
    console.error('Grinch initialization failed:', err);
    hideLoadingVeil();
  });

/* ---------- Festive Confetti & Sparkle Engine (Scene 8) ---------- */
const confettiCanvas = $('confettiCanvas');
const confettiCtx = confettiCanvas.getContext('2d');
let confettiParticles = [];
let confettiRunning = false;

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeConfetti();
window.addEventListener('resize', resizeConfetti);

const CONFETTI_COLORS = ['#f4d180', '#e85a50', '#58c97b', '#f2b5c4', '#fff5de', '#78c2f0'];

function launchConfettiBurst(count = 135) {
  const w = confettiCanvas.width;
  const h = confettiCanvas.height;
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
    const speed = 6 + Math.random() * 11;
    confettiParticles.push({
      x: w * (0.25 + Math.random() * 0.5),
      y: h * (0.58 + Math.random() * 0.14),
      vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 4,
      vy: Math.sin(angle) * speed - Math.random() * 3,
      size: 5 + Math.random() * 7,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.24,
      isStar: i % 5 === 0,
      life: 1.0,
      decay: 0.0045 + Math.random() * 0.0045
    });
  }
  if (!confettiRunning) {
    confettiRunning = true;
    requestAnimationFrame(tickConfetti);
  }
}

function tickConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  confettiParticles = confettiParticles.filter((p) => p.life > 0 && p.y < confettiCanvas.height + 40);
  confettiParticles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.2;
    p.vx *= 0.992;
    p.rot += p.vRot;
    p.life -= p.decay;

    confettiCtx.save();
    confettiCtx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate(p.rot);
    confettiCtx.fillStyle = p.color;

    if (p.isStar) {
      confettiCtx.beginPath();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        confettiCtx.lineTo(Math.cos(a) * p.size, Math.sin(a) * p.size);
        confettiCtx.lineTo(Math.cos(a + Math.PI / 4) * (p.size * 0.35), Math.sin(a + Math.PI / 4) * (p.size * 0.35));
      }
      confettiCtx.closePath();
      confettiCtx.fill();
    } else {
      confettiCtx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
    }
    confettiCtx.restore();
  });

  if (confettiParticles.length > 0) {
    requestAnimationFrame(tickConfetti);
  } else {
    confettiRunning = false;
  }
}

/* ---------- Inventory HUD ---------- */
function updateGiftHud(count) {
  giftHud.hidden = count === 0;
  giftCountEl.textContent = String(count);
  giftSlots.forEach((slot, idx) => {
    slot.classList.toggle('is-collected', idx < count);
  });
}

/* ---------- Story Card & Grinch Dialogue Helpers ---------- */
function showStory(k, h, p, primaryLabel, primaryFn, secondaryLabel = null, secondaryFn = null) {
  kicker.textContent = k;
  title.textContent = h;
  copy.textContent = p;

  action.textContent = primaryLabel || '';
  action.hidden = !primaryLabel;
  action.onclick = primaryFn || null;

  secondaryAction.textContent = secondaryLabel || '';
  secondaryAction.hidden = !secondaryLabel;
  secondaryAction.onclick = secondaryFn || null;

  overlay.hidden = false;
}

function showGrinchSpeech(text, autoHideMs = 0) {
  if (speechTimer) {
    clearTimeout(speechTimer);
    speechTimer = null;
  }
  if (!text) {
    grinchSpeech.hidden = true;
    return;
  }
  grinchSpeechText.textContent = text;
  grinchSpeech.hidden = false;

  if (autoHideMs > 0) {
    speechTimer = setTimeout(() => {
      grinchSpeech.hidden = true;
    }, autoHideMs);
  }
}

/* ---------- Christmas Music Box & Sound Effects ---------- */
let soundOn = false;
let audioCtx = null;
let melodyTimer = null;
let step = 0;

const bgAudio = new Audio('assets/audio/christmas-theme.mp3');
bgAudio.loop = true;
bgAudio.volume = 0.42;
let usingMp3 = false;

const melody = [
  [392.0, 196.0], [523.25, 261.63], [523.25, null], [587.33, null], [523.25, null], [493.88, null],
  [440.0, 220.0], [440.0, null], [440.0, null], [587.33, 293.66], [587.33, null], [659.25, null],
  [587.33, null], [523.25, null], [493.88, 246.94], [392.0, null], [392.0, null], [659.25, 261.63],
  [659.25, null], [698.46, null], [659.25, null], [587.33, null], [523.25, 220.0], [440.0, null]
];

function ensureAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playMusicBoxNote(freq, gainPeak = 0.04, duration = 1.05) {
  if (!audioCtx || !freq) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const overtone = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'sine';
  overtone.type = 'triangle';
  osc.frequency.value = freq;
  overtone.frequency.value = freq * 2;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  overtone.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  overtone.start(now);
  osc.stop(now + duration + 0.05);
  overtone.stop(now + duration + 0.05);
}

function playSfx(type) {
  if (!soundOn) return;
  ensureAudioCtx();
  const now = audioCtx.currentTime;

  if (type === 'doorOpen') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(215, now + 0.55);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.02, now + 0.12);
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
    osc.frequency.exponentialRampToValueAtTime(590, now + 0.18);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  } else if (type === 'gloat') {
    [330, 392, 311, 370].forEach((f, idx) => {
      setTimeout(() => playMusicBoxNote(f, 0.045, 0.24), idx * 145);
    });
  } else if (type === 'bounce1') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.16);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  } else if (type === 'doorSlam') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.26);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  } else if (type === 'sparklePickup' || type === 'win') {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => playMusicBoxNote(f, 0.055, 0.72), idx * 90);
    });
  } else if (type === 'cheerCast') {
    [587.33, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => playMusicBoxNote(f, 0.05, 0.45), idx * 65);
    });
  } else if (type === 'finaleFanfare') {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5];
    fanfare.forEach((f, idx) => {
      setTimeout(() => playMusicBoxNote(f, 0.06, 1.1), idx * 120);
    });
  } else if (type === 'footprints' || type === 'hint') {
    [392, 440, 493.88].forEach((f, idx) => {
      setTimeout(() => playMusicBoxNote(f, 0.032, 0.45), idx * 120);
    });
  } else if (type === 'tap') {
    playMusicBoxNote(620, 0.018, 0.12);
  } else if (type === 'wrong' || type === 'softBump') {
    playMusicBoxNote(246.94, 0.035, 0.22);
    setTimeout(() => playMusicBoxNote(207.65, 0.035, 0.28), 110);
  }
}

function startSynthMelody() {
  ensureAudioCtx();
  const tickNote = () => {
    if (!soundOn) return;
    const [lead, bass] = melody[step++ % melody.length];
    playMusicBoxNote(lead, 0.032, 0.95);
    if (bass) playMusicBoxNote(bass, 0.018, 1.35);
  };
  tickNote();
  melodyTimer = setInterval(tickNote, 480);
}

function stopAudio() {
  if (melodyTimer) clearInterval(melodyTimer);
  melodyTimer = null;
  if (usingMp3) bgAudio.pause();
}

$('soundToggle').addEventListener('click', async () => {
  soundOn = !soundOn;
  $('soundLabel').textContent = soundOn ? 'Sound on' : 'Sound off';
  $('soundIcon').textContent = soundOn ? '♫' : '♪';
  $('soundToggle').setAttribute('aria-pressed', String(soundOn));

  if (!soundOn) {
    stopAudio();
    return;
  }

  try {
    await bgAudio.play();
    usingMp3 = true;
  } catch {
    usingMp3 = false;
    startSynthMelody();
  }
});

/* ---------- Full Adventure Reset Helper ---------- */
function resetToWelcome() {
  if (activeGame) {
    activeGame.destroy();
    activeGame = null;
  }
  overlay.hidden = true;
  pickupPrompt.hidden = true;
  showdownBar.hidden = true;
  unwrapPrompt.hidden = true;
  finaleOverlay.hidden = true;
  reopenCardBtn.hidden = true;
  document.body.classList.remove('showdown-active', 'scene-revealed');
  showGrinchSpeech(null);
  updateGiftHud(0);
  animator.resetScene();
  captionText.textContent = 'SCENE 1 · THE CHRISTMAS LIVING ROOM';
}

/* ---------- Scene 2: The Grinch's Surprise Attack ---------- */
function startScene2Heist() {
  if (activeGame) {
    activeGame.destroy();
    activeGame = null;
  }
  overlay.hidden = true;
  pickupPrompt.hidden = true;
  showdownBar.hidden = true;
  unwrapPrompt.hidden = true;
  finaleOverlay.hidden = true;
  reopenCardBtn.hidden = true;
  document.body.classList.remove('showdown-active');
  showGrinchSpeech(null);
  updateGiftHud(0);
  document.body.classList.add('scene-revealed');
  captionText.textContent = "SCENE 2 · THE GRINCH'S SURPRISE ATTACK";

  animator.playHeistSequence({
    onCue(cue) {
      if (cue === 'doorOpen') playSfx('doorOpen');
      else if (cue.startsWith('pack_')) playSfx('pack');
      else if (cue === 'gloat') playSfx('gloat');
      else if (cue === 'bounce1') playSfx('bounce1');
      else if (cue === 'doorSlam') playSfx('doorSlam');
    },
    onSpeech(line) {
      showGrinchSpeech(line);
    },
    onComplete() {
      startScene3Pickup();
    }
  });
}

/* ---------- Scene 3: Siya Finds the First Present & Follows Green Footprints ---------- */
function startScene3Pickup() {
  captionText.textContent = 'SCENE 3 · ONE PRESENT FELL OUT!';
  showStory(
    'A CHRISTMAS INTRUDER',
    'OH NO… THE GRINCH!',
    'He sneaked in and stuffed all three presents into his sack! Wait—look on the crimson rug… in his hurry to escape, one orange present tumbled out and landed safely behind him.',
    'Go Pick Up the Present',
    () => {
      overlay.hidden = true;
      pickupPrompt.hidden = false;
      animator.enableGiftPickup(() => {
        pickupPrompt.hidden = true;
        playSfx('sparklePickup');
        updateGiftHud(1);

        setTimeout(() => {
          playSfx('footprints');
          animator.revealIndoorFootprints();
          captionText.textContent = 'SCENE 3 · GREEN FOOTPRINTS IN THE SNOW';
        }, 250);

        setTimeout(() => {
          showStory(
            'FIRST PRESENT SAFE (1 / 3)',
            'Got it! Keep it wrapped for now.',
            'You will unwrap all three presents together once Christmas is saved! Look across the floor—the Grinch left a glowing trail of green footprints heading straight out into the snowy forest.',
            'Follow the Footprints',
            () => startForestJourney()
          );
        }, 1750);
      });
    },
    'Replay Heist',
    () => startScene2Heist()
  );
}

pickupButton.addEventListener('click', () => {
  animator.triggerGiftPickup();
});

function startForestJourney() {
  overlay.hidden = true;
  showGrinchSpeech(null);
  playSfx('doorOpen');
  animator.beginDoorwayGlide();

  setTimeout(() => {
    transitionVeil.classList.add('is-active');
  }, 650);

  setTimeout(() => {
    captionText.textContent = 'SCENE 3 · FOLLOWING THE SNOWY TRAIL';
    animator.enterSnowyForest({
      onSpotted() {
        playSfx('gloat');
        showGrinchSpeech('Hehehe! You followed my footprints all the way out here, Siya? Good luck winning the other two back!');
      },
      onArrived() {
        captionText.textContent = 'THE SNOWY FOREST · THE GRINCH AWAITS';
        setTimeout(() => {
          showGrinchSpeech(null);
          showStory(
            'THE GRINCH IS FOUND',
            'Beat his three Christmas challenges!',
            'Your first present is safe with you, Siya, and you have cornered the Grinch in the snowy forest. Outsmart him in his first puzzle—Christmas Wordle—to rattle his mischievous plan!',
            'Start Challenge 1: Christmas Wordle',
            () => startScene4Wordle()
          );
        }, 1350);
      }
    });

    setTimeout(() => {
      transitionVeil.classList.remove('is-active');
    }, 250);
  }, 1550);
}

/* ---------- Scene 4: Mini-Game 1 — Christmas Wordle ---------- */
function startScene4Wordle() {
  overlay.hidden = true;
  captionText.textContent = 'SCENE 4 · MINI-GAME 1: CHRISTMAS WORDLE';
  animator.setForestView('challenge');
  showGrinchSpeech('Think you know Christmas words, Siya? Let’s see you guess mine!', 3400);

  activeGame = launchWordleGame(gameOverlay, {
    onSfx(name) { playSfx(name); },
    onReaction(type) { animator.triggerGrinchReaction(type); },
    onSpeech(line) { showGrinchSpeech(line, line ? 3000 : 0); },
    onWin(solvedWord) {
      activeGame = null;
      animator.setForestView('clearing');
      captionText.textContent = 'SCENE 4 COMPLETE · 1 OF 3 CHALLENGES CLEARED';
      showGrinchSpeech(null);

      showStory(
        'CHALLENGE 1 CLEARED!',
        `You cracked "${solvedWord}"!`,
        'The Grinch is already sweating in his Santa suit! Next up is his Christmas Crossword—solve all five connected clues to push him closer to defeat.',
        'Start Challenge 2: Christmas Crossword',
        () => startScene5Crossword(),
        'Replay Wordle',
        () => startScene4Wordle()
      );
    }
  });
}

/* ---------- Scene 5: Mini-Game 2 — Christmas Crossword ---------- */
function startScene5Crossword() {
  overlay.hidden = true;
  captionText.textContent = 'SCENE 5 · MINI-GAME 2: CHRISTMAS CROSSWORD';
  animator.setForestView('challenge');
  showGrinchSpeech('Lucky guess, Siya! Let’s see how you handle my Christmas Crossword!', 3500);

  activeGame = launchCrosswordGame(gameOverlay, {
    onSfx(name) { playSfx(name); },
    onReaction(type) { animator.triggerGrinchReaction(type); },
    onSpeech(line) { showGrinchSpeech(line, line ? 3000 : 0); },
    onWin() {
      activeGame = null;
      animator.setForestView('clearing');
      captionText.textContent = 'SCENE 5 COMPLETE · 2 OF 3 CHALLENGES CLEARED';
      showGrinchSpeech(null);

      showStory(
        'CHALLENGE 2 CLEARED!',
        'Crossword conquered, Siya!',
        'Two challenges down and the Grinch is out of tricks! Only his final Mystery Lock stands between you and the Final Showdown.',
        'Start Challenge 3: Mystery Challenge',
        () => startScene6Mystery(),
        'Replay Crossword',
        () => startScene5Crossword()
      );
    }
  });
}

/* ---------- Scene 6: Mini-Game 3 — Mystery Challenge ---------- */
function startScene6Mystery() {
  overlay.hidden = true;
  captionText.textContent = 'SCENE 6 · MINI-GAME 3: MYSTERY CHALLENGE';
  animator.setForestView('challenge');
  showGrinchSpeech('No way you crack my secret sack code, Siya! Hehehe!', 3600);

  activeGame = launchMysteryGame(gameOverlay, {
    onSfx(name) { playSfx(name); },
    onReaction(type) { animator.triggerGrinchReaction(type); },
    onSpeech(line) { showGrinchSpeech(line, line ? 3000 : 0); },
    onWin(decodedWord) {
      activeGame = null;
      animator.setForestView('clearing');
      captionText.textContent = 'ALL 3 CHALLENGES CLEARED · FINAL SHOWDOWN AWAITS';
      showGrinchSpeech(null);

      showStory(
        'ALL 3 CHALLENGES CLEARED!',
        `Secret code "${decodedWord}" unlocked!`,
        'You solved every single puzzle, Siya! The Grinch is cornered in the snowy clearing—step forward for the Final Showdown and win back your remaining two presents!',
        'Face the Grinch!',
        () => startScene7Showdown()
      );
    }
  });
}

/* ---------- Scene 7: Final Showdown ---------- */
function startScene7Showdown() {
  overlay.hidden = true;
  showdownHits = 0;
  showdownBusy = false;

  document.body.classList.add('showdown-active');
  captionText.textContent = 'SCENE 7 · THE FINAL SHOWDOWN';
  animator.startFinalShowdown();

  cheerStars.forEach((s) => s.classList.remove('is-lit'));
  showdownHint.textContent = 'Unleash 3 bursts of Christmas cheer to defeat the Grinch and rescue your presents!';
  showdownBtnLabel.textContent = 'Send Christmas Cheer! (1 / 3)';
  showdownBtn.disabled = false;
  showdownBar.hidden = false;

  showGrinchSpeech('WHAT?! You solved all three puzzles?! Fine—you still won’t get these presents from me, Siya!');
}

showdownBtn.addEventListener('click', () => {
  if (showdownBusy || showdownHits >= 3) return;
  showdownBusy = true;
  showdownBtn.disabled = true;
  showdownHits++;

  playSfx('cheerCast');
  if (cheerStars[showdownHits - 1]) {
    cheerStars[showdownHits - 1].classList.add('is-lit');
  }

  animator.triggerShowdownStrike(showdownHits, {
    onHit(stepNum) {
      if (stepNum === 1) {
        playSfx('bounce1');
        showGrinchSpeech('Whoa!! Hey—watch it with all that Christmas cheer, Siya!');
        showdownHint.textContent = 'He is losing his balance! Send another burst of holiday magic!';
        showdownBtnLabel.textContent = 'Send Christmas Cheer! (2 / 3)';
        setTimeout(() => {
          showdownBusy = false;
          showdownBtn.disabled = false;
        }, 650);
      } else if (stepNum === 2) {
        playSfx('bounce1');
        showGrinchSpeech('Stop that! My sack is shaking—these presents are slipping!');
        showdownHint.textContent = 'One last burst will defeat him for good!';
        showdownBtnLabel.textContent = 'Final Christmas Burst! (3 / 3)';
        setTimeout(() => {
          showdownBusy = false;
          showdownBtn.disabled = false;
        }, 650);
      } else if (stepNum === 3) {
        showdownBar.hidden = true;
        playSfx('finaleFanfare');
        showGrinchSpeech('NOOOOO! Christmas is saved!');
      }
    },
    onGiftsReturned() {
      playSfx('sparklePickup');
      updateGiftHud(3);
      captionText.textContent = 'ALL 3 PRESENTS RECOVERED!';
    },
    onDefeatComplete() {
      document.body.classList.remove('showdown-active');
      showGrinchSpeech(null);
      showStory(
        'VICTORY · ALL 3 PRESENTS SAFE (3 / 3)',
        'The Grinch is defeated!',
        'He dropped the remaining two presents and ran straight back into the pine trees! All three gifts are finally back together—let’s head home to the living room and unwrap them all at once!',
        'Return Home & Celebrate! 🎄',
        () => startScene8Finale()
      );
    }
  });
});

/* ---------- Scene 8: Christmas Finale ---------- */
function startScene8Finale() {
  overlay.hidden = true;
  showGrinchSpeech(null);
  transitionVeil.classList.add('is-active');

  setTimeout(() => {
    captionText.textContent = 'SCENE 8 · ALL THREE PRESENTS ARE HOME';
    animator.enterChristmasFinale(() => {
      launchConfettiBurst(150);
      finaleOverlay.hidden = false;
      captionText.textContent = 'MERRY CHRISTMAS, SIYA! 🎄✨';
    });

    setTimeout(() => {
      transitionVeil.classList.remove('is-active');
      unwrapPrompt.hidden = false;
    }, 300);
  }, 900);
}

unwrapButton.addEventListener('click', () => {
  unwrapPrompt.hidden = true;
  playSfx('finaleFanfare');
  launchConfettiBurst(110);
  animator.triggerUnwrapAll();
});

room.renderer.domElement.addEventListener('pointerdown', () => {
  if (!unwrapPrompt.hidden) {
    requestAnimationFrame(() => {
      if (room.finaleSparkles.points.visible) {
        unwrapPrompt.hidden = true;
        playSfx('finaleFanfare');
        launchConfettiBurst(110);
      }
    });
  }
});

$('moreConfettiBtn').addEventListener('click', () => {
  playSfx('sparklePickup');
  launchConfettiBurst(140);
});

$('admireRoomBtn').addEventListener('click', () => {
  finaleOverlay.hidden = true;
  reopenCardBtn.hidden = false;
});

reopenCardBtn.addEventListener('click', () => {
  reopenCardBtn.hidden = true;
  finaleOverlay.hidden = false;
});

$('replayAdventureBtn').addEventListener('click', resetToWelcome);
$('celebrateButton').addEventListener('click', startScene2Heist);
window.addEventListener('beforeunload', stopAudio);