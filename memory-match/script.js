"use strict";

const STORAGE_KEY = "playpatch.memory-match.v2";
const PORTAL_STORAGE_KEY = "playpatch.save.v1";
const FLIP_BACK_DELAY = 750;
const HINT_DURATION = 3000;

const DIFFICULTIES = {
  easy: { label: "Easy", columns: 4, pairs: 8 },
  medium: { label: "Medium", columns: 6, pairs: 12 },
  hard: { label: "Hard", columns: 6, pairs: 18 },
};

const THEMES = {
  mixed: [
    "🐶", "🐱", "🦁", "🐵", "🐸", "🐼", "🐰", "🦊", "🐻", "🐯",
    "🐮", "🐷", "🐔", "🦄", "🐙", "🐢", "🐬", "🦋", "🐘", "🦒",
    "🍎", "🍌", "🍇", "🍓", "🍊", "🍉", "🍍", "🥝", "🍒", "🍑",
    "🍐", "🥭", "🍋", "🫐", "🍈", "🥥", "🚗", "🚕", "🚙", "🚓",
    "🚌", "🚑", "🚒", "🚜", "🚲", "🛵", "🏍️", "🚂", "✈️", "🚀",
    "🚁", "🚢", "⛵", "🛻", "🚚", "🌳", "🌻", "🌈", "🌙", "☀️",
    "🌸", "🌼", "🌷", "🌵", "🍀", "🍁", "🍂", "🌲", "🌴", "⛰️",
    "🌊", "⭐", "🌍", "🌤️", "🌾",
  ],
  animals: [
    "🐶", "🐱", "🦁", "🐵", "🐸", "🐼", "🐰", "🦊", "🐻", "🐯",
    "🐮", "🐷", "🐔", "🦄", "🐙", "🐢", "🐬", "🦋", "🐘", "🦒",
  ],
  fruits: [
    "🍎", "🍌", "🍇", "🍓", "🍊", "🍉", "🍍", "🥝", "🍒", "🍑",
    "🍐", "🥭", "🍋", "🫐", "🍈", "🥥", "🍅", "🥑", "🥕", "🌽",
  ],
  vehicles: [
    "🚗", "🚕", "🚙", "🚓", "🚌", "🚎", "🚑", "🚒", "🚜", "🚲",
    "🛵", "🏍️", "🚂", "✈️", "🚀", "🚁", "🚢", "⛵", "🛻", "🚚",
  ],
  nature: [
    "🌳", "🌻", "🌈", "🌙", "☀️", "🌸", "🌼", "🌷", "🌵", "🍀",
    "🍁", "🍂", "🌲", "🌴", "⛰️", "🌊", "⭐", "🌍", "🌤️", "🌾",
  ],
};

const elements = {
  root: document.documentElement,
  startScreen: document.querySelector("#start-screen"),
  gameScreen: document.querySelector("#game-screen"),
  difficultyOptions: document.querySelector("#difficulty-options"),
  themeOptions: document.querySelector("#theme-options"),
  modeOptions: document.querySelector("#mode-options"),
  startButton: document.querySelector("#start-button"),
  dailyButton: document.querySelector("#daily-button"),
  dailyNote: document.querySelector("#daily-note"),
  themeToggle: document.querySelector("#theme-toggle"),
  soundToggle: document.querySelector("#sound-toggle"),
  newGameButton: document.querySelector("#new-game-button"),
  restartButton: document.querySelector("#restart-button"),
  hintButton: document.querySelector("#hint-button"),
  hintCount: document.querySelector("#hint-count"),
  board: document.querySelector("#memory-grid"),
  gameTitle: document.querySelector("#game-title"),
  gameModeLabel: document.querySelector("#game-mode-label"),
  movesValue: document.querySelector("#moves-value"),
  matchesValue: document.querySelector("#matches-value"),
  timerValue: document.querySelector("#timer-value"),
  accuracyValue: document.querySelector("#accuracy-value"),
  gameMessage: document.querySelector("#game-message"),
  playerScorebar: document.querySelector("#player-scorebar"),
  playerOne: document.querySelector("#player-one"),
  playerTwo: document.querySelector("#player-two"),
  playerOneScore: document.querySelector("#player-one-score"),
  playerTwoScore: document.querySelector("#player-two-score"),
  turnMessage: document.querySelector("#turn-message"),
  bestScores: document.querySelector("#best-scores"),
  leaderboard: document.querySelector("#leaderboard-list"),
  emptyLeaderboard: document.querySelector("#empty-leaderboard"),
  winOverlay: document.querySelector("#win-overlay"),
  winTitle: document.querySelector("#win-title"),
  winSummary: document.querySelector("#win-summary"),
  winStats: document.querySelector("#win-stats"),
  playAgainButton: document.querySelector("#play-again-button"),
  chooseGameButton: document.querySelector("#choose-game-button"),
  confettiLayer: document.querySelector("#confetti-layer"),
};

const game = {
  // openCards holds card indexes; matchedPairs stores the pair IDs already found.
  // locked prevents extra input while a miss or the hint preview is resolving.
  difficulty: "easy",
  theme: "mixed",
  mode: "solo",
  daily: false,
  cards: [],
  openCards: [],
  matchedPairs: new Set(),
  moves: 0,
  matches: 0,
  seconds: 0,
  timerId: null,
  mismatchId: null,
  hintId: null,
  locked: false,
  hintUsed: false,
  currentPlayer: 0,
  playerMatches: [0, 0],
  startedAt: null,
};

let audioContext = null;
let progress = loadProgress();
let confettiTimeout = null;

// Keep local game preferences and scores separate from the optional PlayPatch profile sync.
function loadProgress() {
  const defaults = {
    theme: "light",
    sound: true,
    bestScores: { easy: 0, medium: 0, hard: 0 },
    leaderboard: [],
    dailyCompletions: {},
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || typeof saved !== "object") return defaults;
    return {
      theme: saved.theme === "dark" ? "dark" : "light",
      sound: saved.sound !== false,
      bestScores: {
        easy: Number(saved.bestScores?.easy) || 0,
        medium: Number(saved.bestScores?.medium) || 0,
        hard: Number(saved.bestScores?.hard) || 0,
      },
      leaderboard: Array.isArray(saved.leaderboard)
        ? saved.leaderboard.filter(entry => entry && typeof entry === "object").slice(0, 10)
        : [],
      dailyCompletions: saved.dailyCompletions && typeof saved.dailyCompletions === "object"
        ? saved.dailyCompletions : {},
    };
  } catch (error) {
    console.error("Could not read Memory Match progress.", error);
    return defaults;
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch (error) {
    console.error("Could not save Memory Match progress.", error);
    elements.gameMessage.textContent = "Your browser could not save this score.";
    return false;
  }
}

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

function setPressedChoice(container, attribute, value) {
  container.querySelectorAll(`[data-${attribute}]`).forEach(button => {
    const selected = button.dataset[attribute] === value;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function applyTheme() {
  elements.root.dataset.theme = progress.theme;
  elements.themeToggle.textContent = progress.theme === "dark" ? "☀️" : "🌙";
  elements.themeToggle.setAttribute(
    "aria-label",
    `Switch to ${progress.theme === "dark" ? "light" : "dark"} theme`,
  );
}

function applySound() {
  elements.soundToggle.textContent = progress.sound ? "🔊" : "🔇";
  elements.soundToggle.setAttribute("aria-label", progress.sound ? "Mute sounds" : "Turn on sounds");
}

function renderLeaderboard() {
  elements.bestScores.replaceChildren();
  Object.entries(DIFFICULTIES).forEach(([key, config]) => {
    const item = document.createElement("div");
    item.className = "best-score";
    const name = document.createElement("span");
    name.textContent = config.label;
    const score = document.createElement("strong");
    score.textContent = progress.bestScores[key] || "—";
    item.append(name, score);
    elements.bestScores.append(item);
  });

  elements.leaderboard.replaceChildren();
  elements.emptyLeaderboard.classList.toggle("hidden", progress.leaderboard.length > 0);
  progress.leaderboard.forEach(entry => {
    const item = document.createElement("li");
    const player = document.createElement("span");
    player.className = "leader-player";
    player.textContent = entry.player;
    const details = document.createElement("small");
    details.textContent = `${entry.difficulty} · ${entry.moves} moves · ${formatTime(entry.seconds)}`;
    const score = document.createElement("strong");
    score.textContent = `${entry.score} pts`;
    item.append(player, details, score);
    elements.leaderboard.append(item);
  });

  const today = localDateKey();
  const dailyResult = progress.dailyCompletions[today];
  elements.dailyNote.textContent = dailyResult
    ? `Today's challenge complete! Your score: ${dailyResult.score} points.`
    : "A fresh, identical shuffle for today.";
}

function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function seededRandom(seedText) {
  let seed = 2166136261;
  for (const character of seedText) {
    seed ^= character.charCodeAt(0);
    seed = Math.imul(seed, 16777619);
  }

  return () => {
    seed += 0x6D2B79F5;
    let value = seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function createDeck(daily) {
  const config = DIFFICULTIES[game.difficulty];
  const symbolPool = THEMES[game.theme];
  // A seeded random source makes today's board repeatable for daily challenges.
  const random = daily
    ? seededRandom(`${localDateKey()}-${game.difficulty}-${game.theme}`)
    : Math.random;
  const chosenSymbols = shuffle(symbolPool, random).slice(0, config.pairs);
  const pairs = chosenSymbols.flatMap((symbol, pairId) => [
    { id: `${pairId}-a`, pairId, symbol },
    { id: `${pairId}-b`, pairId, symbol },
  ]);
  return shuffle(pairs, random);
}

function announce(message) {
  elements.gameMessage.textContent = message;
}

function updateStats() {
  const pairCount = DIFFICULTIES[game.difficulty].pairs;
  const accuracy = game.moves ? Math.round((game.matches / game.moves) * 100) : null;
  elements.movesValue.textContent = game.moves;
  elements.matchesValue.textContent = `${game.matches} / ${pairCount}`;
  elements.timerValue.textContent = formatTime(game.seconds);
  elements.accuracyValue.textContent = accuracy === null ? "—" : `${accuracy}%`;
}

function updatePlayerScores() {
  elements.playerOneScore.textContent = `${game.playerMatches[0]} ${game.playerMatches[0] === 1 ? "pair" : "pairs"}`;
  elements.playerTwoScore.textContent = `${game.playerMatches[1]} ${game.playerMatches[1] === 1 ? "pair" : "pairs"}`;
  elements.playerOne.classList.toggle("active", game.currentPlayer === 0);
  elements.playerTwo.classList.toggle("active", game.currentPlayer === 1);
  elements.turnMessage.textContent = `Player ${game.currentPlayer + 1}, find a pair!`;
}

function updateTimer() {
  if (game.startedAt === null) return;
  game.seconds = Math.floor((Date.now() - game.startedAt) / 1000);
  updateStats();
}

function startTimer() {
  if (game.startedAt !== null) return;
  // Start on the first flip so setup and hint previews do not count as play time.
  game.startedAt = Date.now() - game.seconds * 1000;
  game.timerId = window.setInterval(updateTimer, 1000);
}

function stopTimers() {
  window.clearInterval(game.timerId);
  window.clearTimeout(game.mismatchId);
  window.clearTimeout(game.hintId);
  game.timerId = null;
  game.mismatchId = null;
  game.hintId = null;
}

// Reuse a single audio context instead of creating one for every tile tap.
function playTone(kind = "flip") {
  if (!progress.sound) return;
  const frequencies = { flip: 520, match: 760, miss: 270, win: 920 };
  try {
    audioContext ||= new AudioContext();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequencies[kind], now);
    if (kind === "win") oscillator.frequency.exponentialRampToValueAtTime(1240, now + 0.2);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (kind === "win" ? 0.24 : 0.12));
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + (kind === "win" ? 0.24 : 0.12));
  } catch (error) {
    console.warn("Sound effects are unavailable.", error);
  }
}

function setCardFace(card, faceUp) {
  const item = game.cards[Number(card.dataset.index)];
  const matched = game.matchedPairs.has(item.pairId);
  card.classList.toggle("is-flipped", faceUp || matched);
  card.classList.toggle("is-matched", matched);
  card.setAttribute("aria-pressed", String(faceUp || matched));
  card.setAttribute("aria-label", matched || faceUp
    ? `Card ${Number(card.dataset.index) + 1}, ${item.symbol}${matched ? ", matched" : ""}`
    : `Face-down card ${Number(card.dataset.index) + 1}`);
}

function renderBoard() {
  const columns = DIFFICULTIES[game.difficulty].columns;
  elements.board.className = `memory-grid grid-${columns}`;
  elements.board.replaceChildren();

  game.cards.forEach((item, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "memory-card";
    card.dataset.index = String(index);
    card.setAttribute("role", "gridcell");
    card.setAttribute("aria-pressed", "false");
    card.setAttribute("aria-label", `Face-down card ${index + 1}`);
    card.innerHTML = `
      <span class="card-inner">
        <span class="card-face card-front" aria-hidden="true"><span>✦</span></span>
        <span class="card-face card-back" aria-hidden="true">${item.symbol}</span>
      </span>`;
    elements.board.append(card);
  });
}

function setScreen(showGame) {
  elements.startScreen.classList.toggle("hidden", showGame);
  elements.gameScreen.classList.toggle("hidden", !showGame);
}

function startGame({ daily = false } = {}) {
  stopTimers();
  game.daily = daily;
  game.cards = createDeck(daily);
  game.openCards = [];
  game.matchedPairs = new Set();
  game.moves = 0;
  game.matches = 0;
  game.seconds = 0;
  game.locked = false;
  game.hintUsed = false;
  game.currentPlayer = 0;
  game.playerMatches = [0, 0];
  game.startedAt = null;

  const config = DIFFICULTIES[game.difficulty];
  elements.gameTitle.textContent = daily ? "Today's daily challenge" : "Find the pairs!";
  elements.gameModeLabel.textContent = game.mode === "pass-play" ? "PASS & PLAY" : "SOLO GAME";
  elements.playerScorebar.classList.toggle("hidden", game.mode !== "pass-play");
  elements.turnMessage.classList.toggle("hidden", game.mode !== "pass-play");
  elements.hintButton.disabled = false;
  elements.hintCount.textContent = "1 left";
  elements.restartButton.textContent = "↻ Restart game";
  elements.winOverlay.classList.add("hidden");
  announce(`Find all ${config.pairs} pairs!`);
  updateStats();
  updatePlayerScores();
  renderBoard();
  setScreen(true);
  elements.board.querySelector(".memory-card")?.focus();
}

function clearConfetti() {
  window.clearTimeout(confettiTimeout);
  confettiTimeout = null;
  elements.confettiLayer.replaceChildren();
  elements.confettiLayer.classList.remove("celebrating");
}

function celebrate() {
  clearConfetti();
  for (let index = 0; index < 48; index += 1) {
    const piece = document.createElement("i");
    piece.className = `confetti-bit color-${index % 6}`;
    elements.confettiLayer.append(piece);
  }
  elements.confettiLayer.classList.add("celebrating");
  confettiTimeout = window.setTimeout(clearConfetti, 3200);
}

function syncPortalProgress(score, stars) {
  try {
    const key = PORTAL_STORAGE_KEY;
    const raw = localStorage.getItem(key);
    const profile = raw ? JSON.parse(raw) : {};
    const date = localDateKey();
    profile.xp = (Number(profile.xp) || 0) + score;
    profile.stars = (Number(profile.stars) || 0) + stars;
    profile.completed = (Number(profile.completed) || 0) + 1;
    profile.gamesPlayed = Array.isArray(profile.gamesPlayed) ? profile.gamesPlayed : [];
    if (!profile.gamesPlayed.includes("memory")) profile.gamesPlayed.push("memory");
    profile.history = Array.isArray(profile.history) ? profile.history : [];
    profile.history.unshift({ gameId: "memory", title: "Memory Match", icon: "🧠", score, stars, date });
    profile.history = profile.history.slice(0, 100);
    profile.scores = profile.scores && typeof profile.scores === "object" ? profile.scores : {};
    profile.scores.memory = Math.max(Number(profile.scores.memory) || 0, score);
    profile.lastPlayed = date;
    localStorage.setItem(key, JSON.stringify(profile));
    window.dispatchEvent(new Event("playpatch-profile-update"));
  } catch (error) {
    console.error("Could not sync Memory Match progress with PlayPatch.", error);
  }
}

function finishGame() {
  stopTimers();
  updateTimer();

  const pairCount = DIFFICULTIES[game.difficulty].pairs;
  const accuracy = Math.round((game.matches / game.moves) * 100);
  // Award points for pairs, then subtract for extra attempts and elapsed seconds.
  const score = Math.max(0, pairCount * 100 - Math.max(0, game.moves - pairCount) * 15 - game.seconds);
  const stars = game.moves <= pairCount + 2 ? 3 : game.moves <= pairCount * 1.5 ? 2 : 1;
  const winner = game.playerMatches[0] === game.playerMatches[1]
    ? "It's a tie!"
    : `Player ${game.playerMatches[0] > game.playerMatches[1] ? 1 : 2} wins!`;

  // Keep the leaderboard device-local and retain only the ten highest scores.
  const entry = {
    player: game.mode === "pass-play"
      ? game.playerMatches[0] === game.playerMatches[1] ? "Pass & play · Tie" : `Pass & play · Player ${game.playerMatches[0] > game.playerMatches[1] ? 1 : 2}`
      : "Solo",
    score,
    moves: game.moves,
    seconds: game.seconds,
    accuracy,
    difficulty: DIFFICULTIES[game.difficulty].label,
    date: localDateKey(),
  };

  progress.bestScores[game.difficulty] = Math.max(progress.bestScores[game.difficulty], score);
  progress.leaderboard = [...progress.leaderboard, entry]
    .sort((a, b) => b.score - a.score || a.seconds - b.seconds)
    .slice(0, 10);
  if (game.daily) progress.dailyCompletions[localDateKey()] = { score, moves: game.moves };
  const scoreSaved = saveProgress();
  renderLeaderboard();
  syncPortalProgress(Math.max(20, Math.round(score / pairCount)), stars);

  if (game.mode === "pass-play") {
    elements.winTitle.textContent = winner;
  } else {
    elements.winTitle.textContent = "Lovely matching!";
  }
  elements.winSummary.textContent = game.daily
    ? "You completed today's daily challenge!"
    : `You found all ${pairCount} pairs!`;
  elements.winStats.replaceChildren();
  [
    ["Moves", game.moves],
    ["Time", formatTime(game.seconds)],
    ["Accuracy", `${accuracy}%`],
    ["Score", `${score} pts`],
  ].forEach(([label, value]) => {
    const stat = document.createElement("div");
    stat.className = "win-stat";
    const statLabel = document.createElement("span");
    statLabel.textContent = label;
    const statValue = document.createElement("strong");
    statValue.textContent = value;
    stat.append(statLabel, statValue);
    elements.winStats.append(stat);
  });

  announce(scoreSaved
    ? `You finished in ${game.moves} moves with ${accuracy}% accuracy.`
    : `You finished in ${game.moves} moves with ${accuracy}% accuracy, but your score could not be saved.`);
  playTone("win");
  celebrate();
  elements.winOverlay.classList.remove("hidden");
  elements.playAgainButton.focus();
}

function flipBack(firstIndex, secondIndex) {
  [firstIndex, secondIndex].forEach(index => {
    const card = elements.board.querySelector(`[data-index="${index}"]`);
    if (card && !game.matchedPairs.has(game.cards[index].pairId)) setCardFace(card, false);
  });
  game.openCards = [];
  game.locked = false;

  if (game.mode === "pass-play") {
    // A missed pair passes control; a successful pair leaves the same player up.
    game.currentPlayer = 1 - game.currentPlayer;
    updatePlayerScores();
  }
  announce(game.mode === "pass-play"
    ? `No match. Player ${game.currentPlayer + 1}, your turn.`
    : "No match this time. Try again!");
}

function revealHint() {
  if (game.hintUsed || game.locked || game.openCards.length || game.matches === game.cards.length / 2) return;
  game.hintUsed = true;
  // Lock input while unmatched tiles are temporarily shown.
  game.locked = true;
  elements.hintButton.disabled = true;
  elements.hintCount.textContent = "Used";
  elements.board.querySelectorAll(".memory-card").forEach(card => {
    if (!game.matchedPairs.has(game.cards[Number(card.dataset.index)].pairId)) setCardFace(card, true);
  });
  announce("Here's a quick peek! The cards will hide in 3 seconds.");
  game.hintId = window.setTimeout(() => {
    elements.board.querySelectorAll(".memory-card").forEach(card => {
      if (!game.matchedPairs.has(game.cards[Number(card.dataset.index)].pairId)) setCardFace(card, false);
    });
    game.locked = false;
    game.hintId = null;
    announce("Hint finished. Find a matching pair!");
  }, HINT_DURATION);
}

function chooseCard(card) {
  if (!card || game.locked || card.disabled) return;
  const index = Number(card.dataset.index);
  const item = game.cards[index];
  if (!item || game.matchedPairs.has(item.pairId) || game.openCards.includes(index)) return;

  startTimer();
  setCardFace(card, true);
  game.openCards.push(index);
  playTone("flip");

  if (game.openCards.length === 1) {
    announce("Choose one more card.");
    return;
  }

  game.moves += 1;
  updateStats();
  const [firstIndex, secondIndex] = game.openCards;
  const firstItem = game.cards[firstIndex];
  const secondItem = game.cards[secondIndex];

  if (firstItem.pairId === secondItem.pairId) {
    game.matchedPairs.add(firstItem.pairId);
    game.matches += 1;
    if (game.mode === "pass-play") game.playerMatches[game.currentPlayer] += 1;
    game.openCards = [];
    setCardFace(elements.board.querySelector(`[data-index="${firstIndex}"]`), true);
    setCardFace(elements.board.querySelector(`[data-index="${secondIndex}"]`), true);
    playTone("match");
    updateStats();
    if (game.mode === "pass-play") updatePlayerScores();

    if (game.matches === DIFFICULTIES[game.difficulty].pairs) {
      finishGame();
    } else {
      announce(game.mode === "pass-play"
        ? `A pair! Player ${game.currentPlayer + 1} goes again.`
        : "A match! Find another pair.");
    }
    return;
  }

  game.locked = true;
  playTone("miss");
  announce("Not a match. Watch them closely!");
  game.mismatchId = window.setTimeout(() => {
    flipBack(firstIndex, secondIndex);
    game.mismatchId = null;
  }, FLIP_BACK_DELAY);
}

function moveFocus(card, key) {
  if (!card) return;
  const columns = DIFFICULTIES[game.difficulty].columns;
  const index = Number(card.dataset.index);
  const row = Math.floor(index / columns);
  const column = index % columns;
  let nextIndex = index;
  if (key === "ArrowLeft" && column > 0) nextIndex -= 1;
  if (key === "ArrowRight" && column < columns - 1) nextIndex += 1;
  if (key === "ArrowUp" && row > 0) nextIndex -= columns;
  if (key === "ArrowDown" && index + columns < game.cards.length) nextIndex += columns;
  if (nextIndex !== index) {
    elements.board.querySelector(`[data-index="${nextIndex}"]`)?.focus();
  }
}

function newGameScreen() {
  stopTimers();
  clearConfetti();
  elements.winOverlay.classList.add("hidden");
  setScreen(false);
  elements.startButton.focus();
}

function handleModalKeys(event) {
  if (elements.winOverlay.classList.contains("hidden")) return;
  if (event.key === "Escape") {
    elements.winOverlay.classList.add("hidden");
    elements.newGameButton.focus();
    return;
  }
  if (event.key !== "Tab") return;
  const buttons = [...elements.winOverlay.querySelectorAll("button")];
  const first = buttons[0];
  const last = buttons[buttons.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

elements.difficultyOptions.addEventListener("click", event => {
  const button = event.target.closest("[data-difficulty]");
  if (!button) return;
  game.difficulty = button.dataset.difficulty;
  setPressedChoice(elements.difficultyOptions, "difficulty", game.difficulty);
});

elements.themeOptions.addEventListener("click", event => {
  const button = event.target.closest("[data-theme]");
  if (!button) return;
  game.theme = button.dataset.theme;
  setPressedChoice(elements.themeOptions, "theme", game.theme);
});

elements.modeOptions.addEventListener("click", event => {
  const button = event.target.closest("[data-mode]");
  if (!button) return;
  game.mode = button.dataset.mode;
  setPressedChoice(elements.modeOptions, "mode", game.mode);
});

elements.startButton.addEventListener("click", () => startGame());
elements.dailyButton.addEventListener("click", () => startGame({ daily: true }));
elements.restartButton.addEventListener("click", () => startGame({ daily: game.daily }));
elements.newGameButton.addEventListener("click", newGameScreen);
elements.hintButton.addEventListener("click", revealHint);
elements.playAgainButton.addEventListener("click", () => startGame({ daily: game.daily }));
elements.chooseGameButton.addEventListener("click", newGameScreen);
elements.board.addEventListener("click", event => chooseCard(event.target.closest(".memory-card")));
elements.board.addEventListener("keydown", event => {
  if (event.key.startsWith("Arrow")) {
    event.preventDefault();
    moveFocus(event.target.closest(".memory-card"), event.key);
  }
});
elements.winOverlay.addEventListener("keydown", handleModalKeys);

elements.themeToggle.addEventListener("click", () => {
  progress.theme = progress.theme === "dark" ? "light" : "dark";
  applyTheme();
  saveProgress();
});

elements.soundToggle.addEventListener("click", () => {
  progress.sound = !progress.sound;
  applySound();
  saveProgress();
  if (progress.sound) playTone("match");
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !elements.winOverlay.classList.contains("hidden")) {
    elements.winOverlay.classList.add("hidden");
    elements.newGameButton.focus();
  }
});

applyTheme();
applySound();
renderLeaderboard();
