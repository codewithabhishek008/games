const boardElement = document.querySelector("#board");
const cells = [...document.querySelectorAll(".cell")];
const turnBanner = document.querySelector("#turn-banner");
const roundStatus = document.querySelector("#round-status");
const modeButtons = [...document.querySelectorAll(".mode-button")];
const difficultySelect = document.querySelector("#difficulty");
const difficultyWrap = document.querySelector("#difficulty-wrap");
const resetButton = document.querySelector("#reset-game");
const soundButton = document.querySelector("#sound-button");
const moveCountElement = document.querySelector("#move-count");
const roundTimerElement = document.querySelector("#round-timer");
const STORAGE_KEY = "playpatch.tictactoe.v1";
const PORTAL_STORAGE_KEY = "playpatch.save.v1";

const winningLines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

let board = Array(9).fill("");
let currentPlayer = "X";
let mode = "computer";
let gameOver = false;
let computerThinking = false;
let audioContext = null;
let scores = loadState();
let moveCount = 0;
let roundStartedAt = null;
let timerInterval = null;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      x: Number(saved?.x) || 0,
      o: Number(saved?.o) || 0,
      draw: Number(saved?.draw) || 0,
      sound: saved?.sound !== false,
    };
  } catch (error) {
    console.error("Could not read Tic Tac Toe progress.", error);
    return { x: 0, o: 0, draw: 0, sound: true };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch (error) {
    console.error("Could not save Tic Tac Toe progress.", error);
  }
}

function syncPortalProgress(result) {
  try {
    const raw = localStorage.getItem(PORTAL_STORAGE_KEY);
    const base = {
      nickname: "Sunny", xp: 0, stars: 0, completed: 0, gamesPlayed: [],
      history: [], badges: [], streak: 0, lastPlayed: "", dailyClaim: "",
      sound: true, scores: {},
    };
    const profile = raw ? { ...base, ...JSON.parse(raw) } : base;
    const date = new Date().toISOString().slice(0, 10);
    const stars = result.winner === "draw" ? 1 : 3;
    const score = result.winner === "draw" ? 30 : 60;
    profile.completed = (Number(profile.completed) || 0) + 1;
    profile.xp = (Number(profile.xp) || 0) + score;
    profile.stars = (Number(profile.stars) || 0) + stars;
    profile.gamesPlayed = Array.isArray(profile.gamesPlayed) ? profile.gamesPlayed : [];
    if (!profile.gamesPlayed.includes("tictactoe")) profile.gamesPlayed.push("tictactoe");
    profile.history = Array.isArray(profile.history) ? profile.history : [];
    profile.history.unshift({
      gameId: "tictactoe", title: "Tic Tac Toe", icon: "⭕", score, stars, date,
    });
    profile.history = profile.history.slice(0, 30);
    profile.scores = profile.scores && typeof profile.scores === "object" ? profile.scores : {};
    profile.scores.tictactoe = Math.max(Number(profile.scores.tictactoe) || 0, score);
    profile.lastPlayed = date;
    localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(profile));
    window.dispatchEvent(new Event("playpatch-profile-update"));
  } catch (error) {
    console.error("Could not sync Tic Tac Toe progress with PlayPatch.", error);
  }
}

function playTone(frequency, duration = 0.09) {
  if (!scores.sound) return;
  try {
    audioContext ||= new AudioContext();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.07, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    console.warn("Sound effects are unavailable.", error);
  }
}

function updateScoreboard() {
  document.querySelector("#score-x").textContent = scores.x;
  document.querySelector("#score-o").textContent = scores.o;
  document.querySelector("#score-draw").textContent = scores.draw;
  soundButton.textContent = scores.sound ? "🔊" : "🔇";
  soundButton.setAttribute("aria-label", scores.sound ? "Mute sounds" : "Turn on sounds");
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

function updateRoundStats() {
  moveCountElement.textContent = moveCount;
  const elapsedSeconds = roundStartedAt === null
    ? 0
    : Math.floor((Date.now() - roundStartedAt) / 1000);
  roundTimerElement.textContent = formatTime(elapsedSeconds);
}

function recordMove() {
  if (roundStartedAt === null) {
    roundStartedAt = Date.now();
    timerInterval = window.setInterval(updateRoundStats, 1000);
  }
  moveCount += 1;
  updateRoundStats();
}

function stopRoundTimer() {
  if (timerInterval !== null) {
    window.clearInterval(timerInterval);
    timerInterval = null;
  }
  if (roundStartedAt !== null) {
    const elapsedSeconds = Math.floor((Date.now() - roundStartedAt) / 1000);
    roundTimerElement.textContent = formatTime(elapsedSeconds);
  }
  roundStartedAt = null;
}

function setTurnBanner() {
  const symbol = turnBanner.querySelector(".turn-symbol");
  const label = turnBanner.querySelector("strong");
  if (gameOver) return;
  symbol.textContent = currentPlayer;
  symbol.className = `turn-symbol ${currentPlayer === "O" ? "o" : ""}`;
  if (mode === "friend") {
    label.textContent = `${currentPlayer === "X" ? "Player 1" : "Player 2"}'s turn`;
  } else {
    label.textContent = currentPlayer === "X" ? "Your turn" : "Computer's turn";
  }
}

function getResult(position) {
  for (const line of winningLines) {
    const [a, b, c] = line;
    if (position[a] && position[a] === position[b] && position[a] === position[c]) {
      return { winner: position[a], line };
    }
  }
  if (position.every(Boolean)) return { winner: "draw", line: [] };
  return null;
}

function makeMove(index, player) {
  if (gameOver || board[index]) return false;
  board[index] = player;
  const cell = cells[index];
  cell.textContent = player === "X" ? "×" : "○";
  cell.className = `cell ${player.toLowerCase()}`;
  cell.setAttribute("aria-label", `${cell.getAttribute("aria-label")}, ${player === "X" ? "X" : "O"}`);
  cell.disabled = true;
  recordMove();
  playTone(player === "X" ? 560 : 440);
  return true;
}

function finishResult(result) {
  gameOver = true;
  stopRoundTimer();
  cells.forEach(cell => { cell.disabled = true; });
  if (result.winner === "draw") {
    scores.draw += 1;
    roundStatus.textContent = "It’s a draw! That was close.";
    turnBanner.querySelector(".turn-symbol").textContent = "🤝";
    turnBanner.querySelector("strong").textContent = "A great match";
  } else {
    result.line.forEach(index => cells[index].classList.add("winner"));
    if (result.winner === "X") {
      scores.x += 1;
      roundStatus.textContent = mode === "friend" ? "Player 1 makes three in a row!" : "You make three in a row!";
      turnBanner.querySelector("strong").textContent = "You win!";
    } else {
      scores.o += 1;
      roundStatus.textContent = mode === "friend" ? "Player 2 makes three in a row!" : "The computer gets this one!";
      turnBanner.querySelector("strong").textContent = mode === "friend" ? "Player 2 wins!" : "Computer wins";
    }
    turnBanner.querySelector(".turn-symbol").textContent = result.winner === "X" ? "×" : "○";
  }
  saveState();
  syncPortalProgress(result);
  updateScoreboard();
  playTone(result.winner === "draw" ? 520 : 760, 0.16);
  if (result.winner !== "draw") window.setTimeout(() => playTone(980, 0.16), 130);
}

function emptyIndexes(position) {
  return position.map((value, index) => value ? null : index).filter(value => value !== null);
}

function findTacticalMove(player) {
  for (const index of emptyIndexes(board)) {
    const copy = [...board];
    copy[index] = player;
    const result = getResult(copy);
    if (result?.winner === player) return index;
  }
  return null;
}

function minimax(position, isMaximizing, depth) {
  const result = getResult(position);
  if (result) {
    if (result.winner === "O") return 10 - depth;
    if (result.winner === "X") return depth - 10;
    return 0;
  }
  if (isMaximizing) {
    let best = -Infinity;
    for (const index of emptyIndexes(position)) {
      position[index] = "O";
      best = Math.max(best, minimax(position, false, depth + 1));
      position[index] = "";
    }
    return best;
  }
  let best = Infinity;
  for (const index of emptyIndexes(position)) {
    position[index] = "X";
    best = Math.min(best, minimax(position, true, depth + 1));
    position[index] = "";
  }
  return best;
}

function getComputerMove() {
  const difficulty = difficultySelect.value;
  if (difficulty === "easy") return randomMove();
  if (difficulty === "medium") {
    const winningMove = findTacticalMove("O");
    if (winningMove !== null) return winningMove;
    const blockingMove = findTacticalMove("X");
    if (blockingMove !== null) return blockingMove;
    return randomMove();
  }

  let bestScore = -Infinity;
  let bestMove = null;
  for (const index of emptyIndexes(board)) {
    board[index] = "O";
    const score = minimax(board, false, 0);
    board[index] = "";
    if (score > bestScore) {
      bestScore = score;
      bestMove = index;
    }
  }
  return bestMove;
}

function randomMove() {
  const available = emptyIndexes(board);
  if (available.length === 0) return null;
  return available[Math.floor(Math.random() * available.length)];
}

function computerTurn() {
  if (gameOver || mode !== "computer") return;
  computerThinking = true;
  setTurnBanner();
  roundStatus.textContent = "The computer is thinking...";
  window.setTimeout(() => {
    if (gameOver) return;
    const move = getComputerMove();
    if (move !== null) makeMove(move, "O");
    computerThinking = false;
    const result = getResult(board);
    if (result) finishResult(result);
    else {
      currentPlayer = "X";
      setTurnBanner();
      roundStatus.textContent = "Your turn—choose a square!";
    }
  }, 430);
}

function resetRound() {
  stopRoundTimer();
  moveCount = 0;
  updateRoundStats();
  board = Array(9).fill("");
  currentPlayer = "X";
  gameOver = false;
  computerThinking = false;
  cells.forEach((cell, index) => {
    cell.textContent = "";
    cell.className = "cell";
    cell.disabled = false;
    const labels = ["Top left", "Top center", "Top right", "Middle left", "Middle center", "Middle right", "Bottom left", "Bottom center", "Bottom right"];
    cell.setAttribute("aria-label", labels[index]);
  });
  roundStatus.textContent = mode === "computer" ? "You play ×. Choose a square!" : "Player 1 plays ×. Choose a square!";
  setTurnBanner();
  playTone(480, 0.05);
}

cells.forEach(cell => {
  cell.addEventListener("click", () => {
    if (gameOver || computerThinking || board[Number(cell.dataset.index)]) return;
    if (mode === "computer" && currentPlayer !== "X") return;
    const index = Number(cell.dataset.index);
    if (!makeMove(index, currentPlayer)) return;
    const result = getResult(board);
    if (result) {
      finishResult(result);
      return;
    }
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    setTurnBanner();
    if (mode === "computer") computerTurn();
    else roundStatus.textContent = `${currentPlayer === "X" ? "Player 1" : "Player 2"}'s turn—choose a square!`;
  });
});

modeButtons.forEach(button => {
  button.addEventListener("click", () => {
    mode = button.dataset.mode;
    modeButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    document.querySelector("#first-label").textContent = mode === "computer" ? "You" : "Player 1";
    document.querySelector("#second-label").textContent = mode === "computer" ? "Computer" : "Player 2";
    difficultyWrap.classList.toggle("hidden", mode === "friend");
    resetRound();
  });
});

difficultySelect.addEventListener("change", resetRound);
resetButton.addEventListener("click", resetRound);
soundButton.addEventListener("click", () => {
  scores.sound = !scores.sound;
  saveState();
  updateScoreboard();
  if (scores.sound) playTone(620);
});

updateScoreboard();
resetRound();
