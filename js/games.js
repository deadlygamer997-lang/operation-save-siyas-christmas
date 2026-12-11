/**
 * Mini-Games Controller for Operation: Save Siya's Christmas
 * - Scene 4: Christmas Wordle (5-letter festive words, 6 attempts, hints, no timer)
 * - Scene 5: Christmas Crossword (5 interconnected festive entries, clear clues, hints, no timer)
 * - Scene 6: Mystery Challenge (Christmas symbol cipher & word-completion lock, clear clue, hints, no timer)
 */

/* ==========================================================================
   SCENE 4 · MINI-GAME 1: CHRISTMAS WORDLE
   ========================================================================== */

const WORDLE_WORDS = [
  { word: 'SANTA', clue: 'He wears a red suit, rides a sleigh, and brings gifts on Christmas Eve.' },
  { word: 'BELLS', clue: 'They jingle all the way through the winter snow!' },
  { word: 'SNOWY', clue: 'Chilly, white, and falling gently all around this forest.' },
  { word: 'GIFTS', clue: 'Wrapped with ribbons and bows under the Christmas tree.' },
  { word: 'HOLLY', clue: 'A festive green winter plant with bright red berries.' },
  { word: 'ELVES', clue: "Santa's cheerful little workshop helpers at the North Pole." },
  { word: 'ANGEL', clue: 'A glowing winged figure often placed at the top of a Christmas tree.' },
  { word: 'CAROL', clue: 'A joyful Christmas song sung together in winter.' },
  { word: 'MERRY', clue: 'The very first word of our favorite Christmas greeting!' },
  { word: 'STARS', clue: 'They twinkle brightly in the winter night sky—and atop the tree.' },
  { word: 'FROST', clue: 'Sparkling ice crystals that paint chilly winter windows.' },
  { word: 'CANDY', clue: 'Sweet red-and-white striped canes hung on the Christmas tree.' }
];

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
];

const KEY_PRIORITY = { absent: 1, present: 2, correct: 3 };

let lastWordIndex = -1;

function pickWordEntry() {
  let idx = Math.floor(Math.random() * WORDLE_WORDS.length);
  if (idx === lastWordIndex) idx = (idx + 1) % WORDLE_WORDS.length;
  lastWordIndex = idx;
  return WORDLE_WORDS[idx];
}

function evaluateGuess(guess, target) {
  const result = Array(5).fill('absent');
  const counts = {};

  for (let i = 0; i < 5; i++) {
    if (guess[i] === target[i]) {
      result[i] = 'correct';
    } else {
      counts[target[i]] = (counts[target[i]] || 0) + 1;
    }
  }

  for (let i = 0; i < 5; i++) {
    if (result[i] !== 'correct' && counts[guess[i]] > 0) {
      result[i] = 'present';
      counts[guess[i]]--;
    }
  }

  return result;
}

export function launchWordleGame(container, callbacks = {}) {
  let entry = pickWordEntry();
  let row = 0;
  let currentGuess = '';
  let locked = false;
  let hintStage = 0;
  const knownCorrectIndices = new Set();
  const keyStates = {};

  document.body.classList.add('game-active');
  container.hidden = false;

  container.innerHTML = `
    <div class="game-panel" role="dialog" aria-label="Mini-Game 1: Christmas Wordle">
      <div class="game-header">
        <div>
          <div class="game-kicker">CHALLENGE 1 OF 3 · MINI-GAME</div>
          <h2 class="game-title">Christmas Wordle</h2>
          <p class="game-subtitle">Guess the 5-letter festive word in 6 tries. Take your time—no timer!</p>
        </div>
        <button class="hint-btn" id="wordleHintBtn" type="button">✦ Hint</button>
      </div>

      <div class="game-hint-box" id="wordleHintBox" hidden></div>
      <div class="game-status" id="wordleStatus">Type or tap letters below to make your first guess.</div>

      <div class="wordle-board" id="wordleBoard" aria-label="Wordle grid"></div>
      <div class="wordle-keyboard" id="wordleKeyboard" aria-label="On-screen keyboard"></div>

      <div class="wordle-retry-bar" id="wordleRetryBar" hidden>
        <button class="story-button" id="wordleRetryBtn" type="button">Try a Fresh Christmas Word</button>
      </div>
    </div>
  `;

  const boardEl = container.querySelector('#wordleBoard');
  const kbEl = container.querySelector('#wordleKeyboard');
  const statusEl = container.querySelector('#wordleStatus');
  const hintBtn = container.querySelector('#wordleHintBtn');
  const hintBox = container.querySelector('#wordleHintBox');
  const retryBar = container.querySelector('#wordleRetryBar');
  const retryBtn = container.querySelector('#wordleRetryBtn');

  const rowEls = [];
  const tiles = [];
  const keyButtons = {};

  function buildBoardAndKeyboard() {
    boardEl.innerHTML = '';
    kbEl.innerHTML = '';
    rowEls.length = 0;
    tiles.length = 0;

    for (let r = 0; r < 6; r++) {
      const rEl = document.createElement('div');
      rEl.className = 'wordle-row';
      const rowTiles = [];
      for (let c = 0; c < 5; c++) {
        const tile = document.createElement('div');
        tile.className = 'wordle-tile';
        rEl.appendChild(tile);
        rowTiles.push(tile);
      }
      boardEl.appendChild(rEl);
      rowEls.push(rEl);
      tiles.push(rowTiles);
    }

    KEYBOARD_ROWS.forEach((keys) => {
      const kRow = document.createElement('div');
      kRow.className = 'kb-row';
      keys.forEach((label) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'kb-key' + (label.length > 1 ? ' is-wide' : '');
        btn.textContent = label;
        btn.addEventListener('click', () => handleInput(label));
        kRow.appendChild(btn);
        keyButtons[label] = btn;
      });
      kbEl.appendChild(kRow);
    });
  }

  function renderCurrentRow() {
    for (let c = 0; c < 5; c++) {
      const ch = currentGuess[c] || '';
      const tile = tiles[row][c];
      tile.textContent = ch;
      tile.classList.toggle('is-filled', Boolean(ch));
    }
  }

  function shakeCurrentRow(msg) {
    statusEl.textContent = msg;
    const rEl = rowEls[row];
    rEl.classList.remove('is-shake');
    void rEl.offsetWidth;
    rEl.classList.add('is-shake');
  }

  function applyKeyState(letter, state) {
    const prev = keyStates[letter];
    if (prev && KEY_PRIORITY[prev] >= KEY_PRIORITY[state]) return;
    keyStates[letter] = state;
    const btn = keyButtons[letter];
    if (btn) {
      btn.classList.remove('state-absent', 'state-present', 'state-correct');
      btn.classList.add(`state-${state}`);
    }
  }

  function submitGuess() {
    if (currentGuess.length < 5) {
      shakeCurrentRow('Enter all 5 letters first, Siya!');
      if (callbacks.onSfx) callbacks.onSfx('softBump');
      return;
    }

    locked = true;
    const guess = currentGuess;
    const activeRow = row;
    const results = evaluateGuess(guess, entry.word);

    results.forEach((state, idx) => {
      const tile = tiles[activeRow][idx];
      if (state === 'correct') knownCorrectIndices.add(idx);

      setTimeout(() => {
        tile.classList.add('is-flip');
        setTimeout(() => {
          tile.classList.add(`state-${state}`);
          applyKeyState(guess[idx], state);
        }, 210);
      }, idx * 125);
    });

    const revealDoneMs = 5 * 125 + 320;

    setTimeout(() => {
      if (guess === entry.word) {
        statusEl.textContent = `Brilliant! You guessed "${entry.word}"!`;
        tiles[activeRow].forEach((tile, idx) => {
          setTimeout(() => tile.classList.add('is-win'), idx * 75);
        });
        if (callbacks.onSfx) callbacks.onSfx('win');
        if (callbacks.onReaction) callbacks.onReaction('shock');
        if (callbacks.onSpeech) {
          callbacks.onSpeech('WHAT?! How did you figure that out?!');
        }
        setTimeout(() => {
          cleanup();
          if (callbacks.onWin) callbacks.onWin(entry.word);
        }, 1650);
        return;
      }

      row++;
      currentGuess = '';

      if (row >= 6) {
        statusEl.textContent = `That word was "${entry.word}"—no worries, let's try a fresh one!`;
        retryBar.hidden = false;
        if (callbacks.onSfx) callbacks.onSfx('wrong');
        if (callbacks.onReaction) callbacks.onReaction('taunt');
        if (callbacks.onSpeech) {
          callbacks.onSpeech('Hehehe! Not quite, Siya!');
        }
        return;
      }

      locked = false;
      const left = 6 - row;
      statusEl.textContent = `Keep going! ${left} ${left === 1 ? 'try' : 'tries'} left — green = right spot, gold = wrong spot.`;
      if (callbacks.onSfx) callbacks.onSfx('wrong');
      if (callbacks.onReaction) callbacks.onReaction('taunt');
      if (callbacks.onSpeech) {
        callbacks.onSpeech('Hehehe! Not quite, Siya!');
      }
    }, revealDoneMs);
  }

  function handleInput(key) {
    if (locked) return;
    if (key === 'ENTER') {
      submitGuess();
    } else if (key === '⌫' || key === 'BACKSPACE') {
      if (currentGuess.length > 0) {
        currentGuess = currentGuess.slice(0, -1);
        renderCurrentRow();
      }
    } else if (/^[A-Z]$/.test(key) && currentGuess.length < 5) {
      currentGuess += key;
      renderCurrentRow();
      if (callbacks.onSfx) callbacks.onSfx('tap');
    }
  }

  function handleKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toUpperCase();
    if (k === 'ENTER' || k === 'BACKSPACE' || /^[A-Z]$/.test(k)) {
      e.preventDefault();
      handleInput(k);
    }
  }

  hintBtn.addEventListener('click', () => {
    if (locked) return;
    hintStage++;
    if (callbacks.onSfx) callbacks.onSfx('hint');
    if (callbacks.onReaction) callbacks.onReaction('hint');
    if (callbacks.onSpeech) {
      callbacks.onSpeech("Okay, I'll give you a tiny clue...");
    }

    if (hintStage === 1) {
      hintBox.innerHTML = `<strong>Clue:</strong> ${entry.clue}`;
      hintBox.hidden = false;
      hintBtn.textContent = '✦ Letter Hint';
    } else {
      const remaining = [0, 1, 2, 3, 4].filter((i) => !knownCorrectIndices.has(i));
      if (remaining.length > 0) {
        const revealIdx = remaining[0];
        knownCorrectIndices.add(revealIdx);
        hintBox.innerHTML = `<strong>Clue:</strong> ${entry.clue}<br><strong>Tiny Letter Clue:</strong> Letter #${revealIdx + 1} is <strong>${entry.word[revealIdx]}</strong>.`;
      } else {
        hintBox.innerHTML = `<strong>Clue:</strong> ${entry.clue}<br>You already know every letter—put them together!`;
      }
      hintBox.hidden = false;
    }
  });

  retryBtn.addEventListener('click', () => {
    entry = pickWordEntry();
    row = 0;
    currentGuess = '';
    locked = false;
    hintStage = 0;
    knownCorrectIndices.clear();
    Object.keys(keyStates).forEach((k) => delete keyStates[k]);
    hintBox.hidden = true;
    hintBtn.textContent = '✦ Hint';
    retryBar.hidden = true;
    statusEl.textContent = 'Fresh Christmas word ready! Give it a guess.';
    if (callbacks.onSpeech) callbacks.onSpeech(null);
    buildBoardAndKeyboard();
  });

  function cleanup() {
    window.removeEventListener('keydown', handleKeyDown);
    document.body.classList.remove('game-active');
    container.hidden = true;
    container.innerHTML = '';
  }

  buildBoardAndKeyboard();
  window.addEventListener('keydown', handleKeyDown);

  return { destroy: cleanup };
}

/* ==========================================================================
   SCENE 5 · MINI-GAME 2: CHRISTMAS CROSSWORD
   Interconnected 5-row x 6-column festive grid:
     1 Across: SANTA (row 0, col 0..4)
     1 Down:   SNOW  (row 0..3, col 0)
     2 Down:   TREE  (row 0..3, col 3)
     3 Down:   GIFT  (row 1..4, col 5)
     4 Across: ELF   (row 3, col 3..5)
   ========================================================================== */

const CW_ROWS = 5;
const CW_COLS = 6;

const CROSSWORD_ENTRIES = [
  {
    id: '1A',
    number: 1,
    dir: 'across',
    answer: 'SANTA',
    row: 0,
    col: 0,
    clue: 'Jolly man in a red suit who brings presents on Christmas Eve.'
  },
  {
    id: '4A',
    number: 4,
    dir: 'across',
    answer: 'ELF',
    row: 3,
    col: 3,
    clue: 'A cheerful little workshop helper at the North Pole.'
  },
  {
    id: '1D',
    number: 1,
    dir: 'down',
    answer: 'SNOW',
    row: 0,
    col: 0,
    clue: 'Soft white flakes falling gently outside the window.'
  },
  {
    id: '2D',
    number: 2,
    dir: 'down',
    answer: 'TREE',
    row: 0,
    col: 3,
    clue: 'Evergreen decorated with ornaments, lights, and a glowing star.'
  },
  {
    id: '3D',
    number: 3,
    dir: 'down',
    answer: 'GIFT',
    row: 1,
    col: 5,
    clue: 'A wrapped surprise topped with a ribbon and bow.'
  }
];

export function launchCrosswordGame(container, callbacks = {}) {
  let won = false;
  let activeEntry = CROSSWORD_ENTRIES[0];
  let activeCell = null;

  document.body.classList.add('game-active');
  container.hidden = false;

  const grid = Array.from({ length: CW_ROWS }, () => Array(CW_COLS).fill(null));
  const allCells = [];

  CROSSWORD_ENTRIES.forEach((entry) => {
    entry.cells = [];
    for (let i = 0; i < entry.answer.length; i++) {
      const r = entry.row + (entry.dir === 'down' ? i : 0);
      const c = entry.col + (entry.dir === 'across' ? i : 0);
      if (!grid[r][c]) {
        grid[r][c] = {
          row: r,
          col: c,
          letter: entry.answer[i],
          number: null,
          entries: [],
          value: '',
          locked: false,
          cellEl: null,
          inputEl: null
        };
        allCells.push(grid[r][c]);
      }
      if (i === 0) grid[r][c].number = entry.number;
      grid[r][c].entries.push(entry);
      entry.cells.push(grid[r][c]);
    }
  });

  container.innerHTML = `
    <div class="game-panel" role="dialog" aria-label="Mini-Game 2: Christmas Crossword">
      <div class="game-header">
        <div>
          <div class="game-kicker">CHALLENGE 2 OF 3 · MINI-GAME</div>
          <h2 class="game-title">Christmas Crossword</h2>
          <p class="game-subtitle">Fill in all 5 festive words. Click any square or clue to type—no timer!</p>
        </div>
        <button class="hint-btn" id="cwHintBtn" type="button">✦ Hint</button>
      </div>

      <div class="cw-active-clue" id="cwActiveClue"></div>
      <div class="game-status" id="cwStatus">Tap a box or clue to begin solving.</div>

      <div class="cw-grid" id="cwGrid" aria-label="Christmas crossword grid"></div>

      <div class="cw-clues">
        <div class="cw-clue-group">
          <h3>ACROSS</h3>
          <ul class="cw-clue-list" id="cwAcrossList"></ul>
        </div>
        <div class="cw-clue-group">
          <h3>DOWN</h3>
          <ul class="cw-clue-list" id="cwDownList"></ul>
        </div>
      </div>

      <div class="cw-actions">
        <button class="story-button" id="cwCheckBtn" type="button">Check Answers</button>
      </div>
    </div>
  `;

  const gridEl = container.querySelector('#cwGrid');
  const activeClueEl = container.querySelector('#cwActiveClue');
  const statusEl = container.querySelector('#cwStatus');
  const acrossList = container.querySelector('#cwAcrossList');
  const downList = container.querySelector('#cwDownList');
  const hintBtn = container.querySelector('#cwHintBtn');
  const checkBtn = container.querySelector('#cwCheckBtn');

  const clueButtons = {};

  function updateHighlights() {
    allCells.forEach((cell) => {
      const inActiveWord = activeEntry.cells.includes(cell);
      cell.cellEl.classList.toggle('is-word-active', inActiveWord);
      cell.cellEl.classList.toggle('is-cell-active', cell === activeCell);
    });

    CROSSWORD_ENTRIES.forEach((entry) => {
      const solved = entry.cells.every((c) => c.value === c.letter);
      const btn = clueButtons[entry.id];
      if (btn) {
        btn.classList.toggle('is-active', entry === activeEntry);
        btn.classList.toggle('is-solved', solved);
      }
    });

    const dirLabel = activeEntry.dir === 'across' ? 'Across' : 'Down';
    activeClueEl.innerHTML = `<strong>${activeEntry.number} ${dirLabel}:</strong> ${activeEntry.clue}`;
  }

  function focusCell(cell, preferredEntry = null) {
    if (!cell || won) return;
    if (preferredEntry && cell.entries.includes(preferredEntry)) {
      activeEntry = preferredEntry;
    } else if (!cell.entries.includes(activeEntry)) {
      activeEntry = cell.entries[0];
    }
    activeCell = cell;
    updateHighlights();
    cell.inputEl.focus({ preventScroll: true });
  }

  function moveInActiveEntry(cell, delta) {
    const idx = activeEntry.cells.indexOf(cell);
    if (idx === -1) return;
    let next = idx + delta;
    while (next >= 0 && next < activeEntry.cells.length) {
      if (!activeEntry.cells[next].locked || delta < 0) {
        focusCell(activeEntry.cells[next], activeEntry);
        return;
      }
      next += delta;
    }
  }

  function checkVictory() {
    if (won) return false;
    const allCorrect = allCells.every((c) => c.value === c.letter);
    if (!allCorrect) return false;

    won = true;
    statusEl.textContent = 'Every single Christmas word solved!';
    allCells.forEach((cell, idx) => {
      cell.locked = true;
      cell.inputEl.readOnly = true;
      cell.cellEl.classList.remove('is-wrong');
      cell.cellEl.classList.add('is-correct');
      setTimeout(() => cell.cellEl.classList.add('is-win'), idx * 42);
    });
    updateHighlights();

    if (callbacks.onSfx) callbacks.onSfx('win');
    if (callbacks.onReaction) callbacks.onReaction('shock');
    if (callbacks.onSpeech) {
      callbacks.onSpeech('WHAT?! How did you figure that out?!');
    }

    setTimeout(() => {
      cleanup();
      if (callbacks.onWin) callbacks.onWin();
    }, 1700);

    return true;
  }

  for (let r = 0; r < CW_ROWS; r++) {
    for (let c = 0; c < CW_COLS; c++) {
      const cell = grid[r][c];
      if (!cell) {
        const blank = document.createElement('div');
        blank.className = 'cw-blank';
        blank.setAttribute('aria-hidden', 'true');
        gridEl.appendChild(blank);
        continue;
      }

      const cellEl = document.createElement('div');
      cellEl.className = 'cw-cell';

      if (cell.number !== null) {
        const num = document.createElement('span');
        num.className = 'cw-num';
        num.textContent = String(cell.number);
        cellEl.appendChild(num);
      }

      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 2;
      input.autocomplete = 'off';
      input.autocorrect = 'off';
      input.autocapitalize = 'characters';
      input.spellcheck = false;
      input.className = 'cw-input';
      input.setAttribute('aria-label', `Row ${r + 1} Column ${c + 1}`);

      cell.cellEl = cellEl;
      cell.inputEl = input;

      cellEl.addEventListener('pointerdown', (e) => {
        if (won) return;
        e.preventDefault();
        if (activeCell === cell && cell.entries.length > 1) {
          const other = cell.entries.find((en) => en !== activeEntry);
          focusCell(cell, other);
        } else {
          focusCell(cell);
        }
      });

      input.addEventListener('focus', () => {
        if (activeCell !== cell) {
          if (!cell.entries.includes(activeEntry)) activeEntry = cell.entries[0];
          activeCell = cell;
          updateHighlights();
        }
      });

      input.addEventListener('input', () => {
        if (won || cell.locked) {
          input.value = cell.value;
          return;
        }
        const cleaned = input.value.toUpperCase().replace(/[^A-Z]/g, '');
        const ch = cleaned.slice(-1);
        cell.value = ch;
        input.value = ch;
        cellEl.classList.remove('is-wrong');

        if (ch) {
          if (callbacks.onSfx) callbacks.onSfx('tap');
          updateHighlights();
          if (!checkVictory()) {
            moveInActiveEntry(cell, 1);
          }
        } else {
          updateHighlights();
        }
      });

      input.addEventListener('keydown', (e) => {
        if (won) return;
        if (e.key === 'Backspace') {
          e.preventDefault();
          if (cell.value && !cell.locked) {
            cell.value = '';
            input.value = '';
            cellEl.classList.remove('is-wrong');
            updateHighlights();
          } else {
            const idx = activeEntry.cells.indexOf(cell);
            if (idx > 0) {
              const prev = activeEntry.cells[idx - 1];
              focusCell(prev, activeEntry);
              if (!prev.locked) {
                prev.value = '';
                prev.inputEl.value = '';
                prev.cellEl.classList.remove('is-wrong');
                updateHighlights();
              }
            }
          }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          runCheckAnswers();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          for (let nc = c + 1; nc < CW_COLS; nc++) {
            if (grid[r][nc]) {
              const across = grid[r][nc].entries.find((en) => en.dir === 'across');
              focusCell(grid[r][nc], across || null);
              break;
            }
          }
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          for (let nc = c - 1; nc >= 0; nc--) {
            if (grid[r][nc]) {
              const across = grid[r][nc].entries.find((en) => en.dir === 'across');
              focusCell(grid[r][nc], across || null);
              break;
            }
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          for (let nr = r + 1; nr < CW_ROWS; nr++) {
            if (grid[nr][c]) {
              const down = grid[nr][c].entries.find((en) => en.dir === 'down');
              focusCell(grid[nr][c], down || null);
              break;
            }
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          for (let nr = r - 1; nr >= 0; nr--) {
            if (grid[nr][c]) {
              const down = grid[nr][c].entries.find((en) => en.dir === 'down');
              focusCell(grid[nr][c], down || null);
              break;
            }
          }
        }
      });

      cellEl.appendChild(input);
      gridEl.appendChild(cellEl);
    }
  }

  CROSSWORD_ENTRIES.forEach((entry) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cw-clue-item';
    btn.innerHTML = `<strong>${entry.number}.</strong> ${entry.clue}`;
    btn.addEventListener('click', () => {
      const firstOpen = entry.cells.find((c) => !c.locked && !c.value) || entry.cells[0];
      focusCell(firstOpen, entry);
    });
    li.appendChild(btn);
    clueButtons[entry.id] = btn;
    if (entry.dir === 'across') acrossList.appendChild(li);
    else downList.appendChild(li);
  });

  function runCheckAnswers() {
    if (won) return;
    if (checkVictory()) return;

    let wrongCount = 0;
    let emptyCount = 0;

    allCells.forEach((cell) => {
      if (!cell.value) {
        emptyCount++;
        return;
      }
      if (cell.value === cell.letter) {
        cell.locked = true;
        cell.inputEl.readOnly = true;
        cell.cellEl.classList.remove('is-wrong');
        cell.cellEl.classList.add('is-correct');
      } else {
        wrongCount++;
        cell.cellEl.classList.remove('is-wrong');
        void cell.cellEl.offsetWidth;
        cell.cellEl.classList.add('is-wrong');
      }
    });

    updateHighlights();

    if (wrongCount > 0) {
      statusEl.textContent = `${wrongCount} ${wrongCount === 1 ? 'letter needs' : 'letters need'} a fix (marked in red). Correct ones are locked in green!`;
    } else if (emptyCount > 0) {
      statusEl.textContent = `Looking great! ${emptyCount} empty ${emptyCount === 1 ? 'box' : 'boxes'} left to fill.`;
    }

    if (callbacks.onSfx) callbacks.onSfx('wrong');
    if (callbacks.onReaction) callbacks.onReaction('taunt');
    if (callbacks.onSpeech) {
      callbacks.onSpeech('Hehehe! Not quite, Siya!');
    }
  }

  checkBtn.addEventListener('click', runCheckAnswers);

  hintBtn.addEventListener('click', () => {
    if (won) return;
    const target =
      activeEntry.cells.find((c) => c.value !== c.letter) ||
      allCells.find((c) => c.value !== c.letter);

    if (!target) return;

    target.value = target.letter;
    target.inputEl.value = target.letter;
    target.locked = true;
    target.inputEl.readOnly = true;
    target.cellEl.classList.remove('is-wrong');
    target.cellEl.classList.add('is-correct', 'is-hint');

    if (callbacks.onSfx) callbacks.onSfx('hint');
    if (callbacks.onReaction) callbacks.onReaction('hint');
    if (callbacks.onSpeech) {
      callbacks.onSpeech("Okay, I'll give you a tiny clue...");
    }

    statusEl.textContent = `Revealed the letter "${target.letter}" for you!`;
    updateHighlights();

    if (!checkVictory()) {
      const nextInWord = activeEntry.cells.find((c) => !c.locked && !c.value);
      if (nextInWord) focusCell(nextInWord, activeEntry);
    }
  });

  function cleanup() {
    document.body.classList.remove('game-active');
    container.hidden = true;
    container.innerHTML = '';
  }

  focusCell(CROSSWORD_ENTRIES[0].cells[0], CROSSWORD_ENTRIES[0]);

  return { destroy: cleanup };
}

/* ==========================================================================
   SCENE 6 · MINI-GAME 3: MYSTERY CHALLENGE (CHRISTMAS SYMBOL CIPHER LOCK)
   ========================================================================== */

const MYSTERY_PUZZLES = [
  {
    word: 'SNOWMAN',
    riddle: 'I wear a cozy scarf, have a carrot for a nose, and stand proudly in the winter snow. Who am I?',
    symbolMap: { S: '❄️', N: '🔔', O: '⭐', W: '🕯️', M: '🎄', A: '🎀' },
    knownLetters: ['S', 'N', 'W', 'M'],
    bank: ['A', 'E', 'M', 'N', 'O', 'R', 'S', 'T', 'W']
  },
  {
    word: 'PRESENT',
    riddle: 'Wrapped in bright festive paper and topped with a bow, waiting patiently under the tree.',
    symbolMap: { P: '🎁', R: '⭐', E: '❄️', S: '🔔', N: '🎄', T: '🎀' },
    knownLetters: ['P', 'R', 'S', 'T'],
    bank: ['A', 'E', 'G', 'N', 'O', 'P', 'R', 'S', 'T']
  },
  {
    word: 'CHIMNEY',
    riddle: 'Santa slides right down this cozy brick path on Christmas Eve to reach the fireplace!',
    symbolMap: { C: '🕯️', H: '❄️', I: '⭐', M: '🎄', N: '🔔', E: '🎁', Y: '🎀' },
    knownLetters: ['C', 'H', 'M', 'E', 'Y'],
    bank: ['A', 'C', 'E', 'H', 'I', 'M', 'N', 'S', 'Y']
  }
];

let mysteryIndex = 0;

export function launchMysteryGame(container, callbacks = {}) {
  const puzzle = MYSTERY_PUZZLES[mysteryIndex % MYSTERY_PUZZLES.length];
  mysteryIndex++;

  const letters = puzzle.word.split('');
  const revealedKeys = new Set(puzzle.knownLetters);
  const slots = letters.map((target, idx) => ({
    idx,
    target,
    symbol: puzzle.symbolMap[target],
    value: '',
    locked: false,
    el: null,
    letterEl: null
  }));

  let activeIdx = 0;
  let won = false;

  document.body.classList.add('game-active');
  container.hidden = false;

  container.innerHTML = `
    <div class="game-panel" role="dialog" aria-label="Mini-Game 3: Christmas Mystery Challenge">
      <div class="game-header">
        <div>
          <div class="game-kicker">CHALLENGE 3 OF 3 · MYSTERY LOCK</div>
          <h2 class="game-title">The Grinch's Secret Code</h2>
          <p class="game-subtitle">Decode the Christmas symbols & solve the riddle to unlock his gift sack!</p>
        </div>
        <button class="hint-btn" id="mysteryHintBtn" type="button">✦ Hint</button>
      </div>

      <div class="mystery-riddle">
        <span class="mystery-riddle-label">✦ MYSTERY CLUE</span>
        ${puzzle.riddle}
      </div>

      <div class="mystery-key-wrap">
        <div class="mystery-section-label">ELF DECODER KEY</div>
        <div class="mystery-key" id="mysteryKey"></div>
      </div>

      <div class="game-status" id="mysteryStatus">Type or tap letters below to decode the 7-letter password.</div>

      <div class="mystery-slots" id="mysterySlots" aria-label="Secret code slots"></div>
      <div class="mystery-bank" id="mysteryBank" aria-label="Letter choices"></div>

      <div class="cw-actions">
        <button class="story-button" id="mysteryCheckBtn" type="button">Unlock Sack</button>
      </div>
    </div>
  `;

  const keyEl = container.querySelector('#mysteryKey');
  const slotsEl = container.querySelector('#mysterySlots');
  const bankEl = container.querySelector('#mysteryBank');
  const statusEl = container.querySelector('#mysteryStatus');
  const hintBtn = container.querySelector('#mysteryHintBtn');
  const checkBtn = container.querySelector('#mysteryCheckBtn');

  const uniqueEntries = Object.entries(puzzle.symbolMap);
  const keyPills = {};

  function renderDecoderKey() {
    keyEl.innerHTML = '';
    uniqueEntries.forEach(([letter, sym]) => {
      const pill = document.createElement('span');
      const isKnown = revealedKeys.has(letter);
      pill.className = 'mystery-key-pill' + (isKnown ? '' : ' is-secret');
      pill.textContent = `${sym} = ${isKnown ? letter : '?'}`;
      keyEl.appendChild(pill);
      keyPills[letter] = pill;
    });
  }

  function updateSlotStyles() {
    slots.forEach((slot) => {
      slot.letterEl.textContent = slot.value || '·';
      slot.el.classList.toggle('is-filled', Boolean(slot.value));
      slot.el.classList.toggle('is-active', !won && slot.idx === activeIdx);
      slot.el.classList.toggle('is-correct', slot.locked);
    });
  }

  function findNextOpenSlot(fromIdx) {
    for (let i = fromIdx; i < slots.length; i++) {
      if (!slots[i].locked && !slots[i].value) return i;
    }
    for (let i = 0; i < fromIdx; i++) {
      if (!slots[i].locked && !slots[i].value) return i;
    }
    for (let i = fromIdx; i < slots.length; i++) {
      if (!slots[i].locked) return i;
    }
    return activeIdx;
  }

  function checkVictory() {
    if (won) return false;
    const solved = slots.every((s) => s.value === s.target);
    if (!solved) return false;

    won = true;
    statusEl.textContent = `CLICK! You cracked "${puzzle.word}" and unlocked the Grinch's code!`;
    slots.forEach((slot, idx) => {
      slot.locked = true;
      slot.el.classList.remove('is-wrong', 'is-active');
      slot.el.classList.add('is-correct');
      setTimeout(() => slot.el.classList.add('is-win'), idx * 65);
    });

    uniqueEntries.forEach(([letter, sym]) => {
      revealedKeys.add(letter);
      if (keyPills[letter]) {
        keyPills[letter].classList.remove('is-secret');
        keyPills[letter].classList.add('is-decoded');
        keyPills[letter].textContent = `${sym} = ${letter}`;
      }
    });

    if (callbacks.onSfx) callbacks.onSfx('win');
    if (callbacks.onReaction) callbacks.onReaction('shock');
    if (callbacks.onSpeech) {
      callbacks.onSpeech('WHAT?! How did you figure that out?!');
    }

    setTimeout(() => {
      cleanup();
      if (callbacks.onWin) callbacks.onWin(puzzle.word);
    }, 1700);

    return true;
  }

  function runCheckCode() {
    if (won) return;
    if (checkVictory()) return;

    let wrongCount = 0;
    let emptyCount = 0;

    slots.forEach((slot) => {
      if (!slot.value) {
        emptyCount++;
        return;
      }
      if (slot.value === slot.target) {
        slot.locked = true;
        slot.el.classList.remove('is-wrong');
        slot.el.classList.add('is-correct');
      } else {
        wrongCount++;
        slot.el.classList.remove('is-wrong');
        void slot.el.offsetWidth;
        slot.el.classList.add('is-wrong');
      }
    });

    if (slots[activeIdx]?.locked) {
      activeIdx = findNextOpenSlot(0);
    }
    updateSlotStyles();

    if (wrongCount > 0) {
      statusEl.textContent = `${wrongCount} ${wrongCount === 1 ? 'letter is' : 'letters are'} off (marked in red). Matching ones are locked in green!`;
    } else if (emptyCount > 0) {
      statusEl.textContent = `So close! Fill the remaining ${emptyCount} ${emptyCount === 1 ? 'slot' : 'slots'} to crack the lock.`;
    }

    if (callbacks.onSfx) callbacks.onSfx('wrong');
    if (callbacks.onReaction) callbacks.onReaction('taunt');
    if (callbacks.onSpeech) {
      callbacks.onSpeech('Hehehe! Not quite, Siya!');
    }
  }

  function enterLetter(ch) {
    if (won) return;
    if (slots[activeIdx].locked) {
      activeIdx = findNextOpenSlot(activeIdx);
    }
    const slot = slots[activeIdx];
    if (!slot || slot.locked) return;

    slot.value = ch;
    slot.el.classList.remove('is-wrong');
    if (callbacks.onSfx) callbacks.onSfx('tap');

    if (!checkVictory()) {
      activeIdx = findNextOpenSlot(activeIdx + 1);
      updateSlotStyles();
    }
  }

  function handleBackspace() {
    if (won) return;
    const current = slots[activeIdx];
    if (current && !current.locked && current.value) {
      current.value = '';
      current.el.classList.remove('is-wrong');
      updateSlotStyles();
      return;
    }
    for (let i = activeIdx - 1; i >= 0; i--) {
      if (!slots[i].locked) {
        activeIdx = i;
        slots[i].value = '';
        slots[i].el.classList.remove('is-wrong');
        updateSlotStyles();
        return;
      }
    }
  }

  function handleKeyDown(e) {
    if (won || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toUpperCase();
    if (k === 'BACKSPACE') {
      e.preventDefault();
      handleBackspace();
    } else if (k === 'ENTER') {
      e.preventDefault();
      runCheckCode();
    } else if (k === 'ARROWLEFT') {
      e.preventDefault();
      for (let i = activeIdx - 1; i >= 0; i--) {
        if (!slots[i].locked) { activeIdx = i; updateSlotStyles(); break; }
      }
    } else if (k === 'ARROWRIGHT') {
      e.preventDefault();
      for (let i = activeIdx + 1; i < slots.length; i++) {
        if (!slots[i].locked) { activeIdx = i; updateSlotStyles(); break; }
      }
    } else if (/^[A-Z]$/.test(k)) {
      e.preventDefault();
      enterLetter(k);
    }
  }

  // Render 7 lock slots
  slots.forEach((slot) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'mystery-slot';
    el.setAttribute('aria-label', `Code letter ${slot.idx + 1}`);

    const symEl = document.createElement('span');
    symEl.className = 'mystery-symbol';
    symEl.textContent = slot.symbol;

    const letEl = document.createElement('span');
    letEl.className = 'mystery-letter';
    letEl.textContent = '·';

    el.append(symEl, letEl);
    el.addEventListener('click', () => {
      if (won || slot.locked) return;
      activeIdx = slot.idx;
      updateSlotStyles();
    });

    slot.el = el;
    slot.letterEl = letEl;
    slotsEl.appendChild(el);
  });

  // Render clickable letter chips + Backspace
  puzzle.bank.forEach((ch) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mystery-chip';
    btn.textContent = ch;
    btn.addEventListener('click', () => enterLetter(ch));
    bankEl.appendChild(btn);
  });

  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'mystery-chip is-action';
  backBtn.textContent = '⌫';
  backBtn.setAttribute('aria-label', 'Delete letter');
  backBtn.addEventListener('click', handleBackspace);
  bankEl.appendChild(backBtn);

  checkBtn.addEventListener('click', runCheckCode);

  hintBtn.addEventListener('click', () => {
    if (won) return;

    if (callbacks.onSfx) callbacks.onSfx('hint');
    if (callbacks.onReaction) callbacks.onReaction('hint');
    if (callbacks.onSpeech) {
      callbacks.onSpeech("Okay, I'll give you a tiny clue...");
    }

    // 1) First reveal any hidden '?' mystery symbol in the Decoder Key and lock its slot(s)
    const secretEntry = uniqueEntries.find(([letter]) => !revealedKeys.has(letter));
    if (secretEntry) {
      const [letter, sym] = secretEntry;
      revealedKeys.add(letter);
      if (keyPills[letter]) {
        keyPills[letter].classList.remove('is-secret');
        keyPills[letter].classList.add('is-decoded');
        keyPills[letter].textContent = `${sym} = ${letter}`;
      }
      slots.forEach((slot) => {
        if (slot.target === letter) {
          slot.value = letter;
          slot.locked = true;
          slot.el.classList.remove('is-wrong');
        }
      });
      statusEl.textContent = `Secret symbol decoded: ${sym} = "${letter}"!`;
    } else {
      // 2) Otherwise reveal the next unsolved slot
      const targetSlot = slots.find((s) => s.value !== s.target);
      if (targetSlot) {
        targetSlot.value = targetSlot.target;
        targetSlot.locked = true;
        targetSlot.el.classList.remove('is-wrong');
        statusEl.textContent = `Unlocked slot #${targetSlot.idx + 1}: ${targetSlot.symbol} = "${targetSlot.target}"!`;
      }
    }

    if (!checkVictory()) {
      activeIdx = findNextOpenSlot(0);
      updateSlotStyles();
    }
  });

  function cleanup() {
    window.removeEventListener('keydown', handleKeyDown);
    document.body.classList.remove('game-active');
    container.hidden = true;
    container.innerHTML = '';
  }

  renderDecoderKey();
  updateSlotStyles();
  window.addEventListener('keydown', handleKeyDown);

  return { destroy: cleanup };
}