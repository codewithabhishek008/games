import { animals, mathPrompts, words } from "./data.js";

const $ = (selector, root = document) => root.querySelector(selector);
const randomItem = items => items[Math.floor(Math.random() * items.length)];
const shuffle = list => [...list].sort(() => Math.random() - 0.5);
const sleep = ms => new Promise(resolve => window.setTimeout(resolve, ms));

function stat(label, value, id = "") {
  return `<span class="game-stat">${label}<strong ${id ? `id="${id}"` : ""}>${value}</strong></span>`;
}

function startButton() {
  return `<div class="game-start"><button class="button button-primary" data-start>Start playing <span>→</span></button></div>`;
}

function finishMarkup(score, stars, copy, replay = true) {
  return `<div class="result-panel"><div class="result-emoji">${stars >= 3 ? "🏆" : stars ? "🌟" : "🌱"}</div><h3>Lovely work!</h3><p>${copy}</p>
    <div class="result-rewards"><span class="reward-chip">⚡ ${score} XP</span><span class="reward-chip">${"⭐".repeat(stars) || "☆"} ${stars} ${stars === 1 ? "star" : "stars"}</span></div>
    ${replay ? `<button class="button button-primary" data-restart>Play again <span>↻</span></button>` : ""}</div>`;
}

function memoryGame({ root, finish, sound }) {
  const emojis = ["🦋", "🍓", "🐸", "🌈", "🚀", "🍄"];
  root.innerHTML = `<p class="game-intro">Flip two cards at a time. Can you find all the matching pairs?</p>${startButton()}`;
  let interval = 0;
  let timer = 0;
  let active = false;
  let first = null;
  let locked = false;
  let moves = 0;
  let matches = 0;
  let seconds = 0;
  function begin() {
    clearInterval(interval);
    moves = 0; matches = 0; seconds = 0; first = null; locked = false; active = true;
    const cards = shuffle([...emojis, ...emojis]).map((emoji, index) => ({ emoji, key: `${emoji}-${index}` }));
    root.innerHTML = `<div class="game-toolbar">${stat("MOVES", moves, "moves")}${stat("PAIRS", `0 / ${emojis.length}`, "pairs")}${stat("TIME", "0:00", "timer")}</div>
      <div class="memory-grid">${cards.map(card => `<button class="memory-card" data-card="${card.key}" aria-label="Hidden card"><span class="memory-face memory-front">?</span><span class="memory-face memory-back">${card.emoji}</span></button>`).join("")}</div><p class="game-status" id="game-status">Find a matching pair!</p>`;
    interval = window.setInterval(() => { seconds += 1; const el = $("#timer", root); if (el) el.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`; }, 1000);
    root.querySelector(".memory-grid").addEventListener("click", async event => {
      const button = event.target.closest("[data-card]");
      if (!button || locked || !active || button.classList.contains("matched") || button === first) return;
      const card = cards.find(item => item.key === button.dataset.card);
      button.classList.add("flipped");
      button.setAttribute("aria-label", card.emoji);
      if (!first) { first = button; return; }
      moves += 1;
      $("#moves", root).textContent = moves;
      const firstCard = cards.find(item => item.key === first.dataset.card);
      if (card.emoji === firstCard.emoji) {
        first.classList.add("matched");
        button.classList.add("matched");
        first = null;
        matches += 1;
        $("#pairs", root).textContent = `${matches} / ${emojis.length}`;
        if (sound()) playTone(680, .09);
        if (matches === emojis.length) {
          active = false; clearInterval(interval);
          const stars = moves <= 8 ? 3 : moves <= 12 ? 2 : 1;
          const score = Math.max(20, 100 - moves * 4 - Math.floor(seconds / 3));
          await sleep(350);
          finish({ score, stars });
          root.innerHTML = finishMarkup(score, stars, `You found every pair in ${moves} moves and ${seconds} seconds!`);
        }
      } else {
        locked = true;
        await sleep(650);
        first.classList.remove("flipped"); button.classList.remove("flipped");
        first.setAttribute("aria-label", "Hidden card"); button.setAttribute("aria-label", "Hidden card");
        first = null; locked = false;
      }
    });
  }
  root.addEventListener("click", event => {
    if (event.target.closest("[data-start]") || event.target.closest("[data-restart]")) begin();
  });
  return () => { clearInterval(interval); active = false; };
}

function mathGame({ root, finish, sound }) {
  let round = 0, score = 0, right = 0, time = 0, interval = 0, active = false, difficulty = "Easy";
  root.innerHTML = `<p class="game-intro">Pick a level and solve 8 number puzzles. You’ve got this!</p>
    <div class="game-start"><label class="difficulty-select">Choose a level <select id="math-level"><option>Easy</option><option>Medium</option><option>Hard</option></select></label></div>
    <div class="game-start"><button class="button button-primary" data-start>Start challenge <span>→</span></button></div>`;
  function makeQuestion() {
    const options = mathPrompts[difficulty];
    const op = randomItem(options);
    let a, b, answer;
    if (op === "÷") { b = Math.floor(Math.random() * 9) + 2; answer = Math.floor(Math.random() * 10) + 1; a = b * answer; }
    else {
      const max = difficulty === "Easy" ? 20 : difficulty === "Medium" ? 50 : 100;
      a = Math.floor(Math.random() * max) + 1;
      b = Math.floor(Math.random() * (difficulty === "Easy" ? 12 : 25)) + 1;
      if (op === "-" && b > a) [a, b] = [b, a];
      answer = op === "+" ? a + b : op === "-" ? a - b : a * b;
    }
    return { a, b, op, answer };
  }
  function next() {
    const q = makeQuestion();
    const choices = shuffle([...new Set([q.answer, q.answer + 1, Math.max(0, q.answer - 1), q.answer + (Math.random() > .5 ? 2 : -2)])]).slice(0, 4);
    root.innerHTML = `<div class="game-toolbar">${stat("ROUND", `${round + 1} / 8`)}${stat("SCORE", score, "math-score")}${stat("TIME", `${time}s`, "math-timer")}</div>
      <div class="question-box"><p class="question-prompt">${q.a} ${q.op} ${q.b} = ?</p><p class="question-sub">Choose the right answer!</p></div>
      <div class="choice-grid">${choices.map(value => `<button class="choice-button" data-answer="${value}">${value}</button>`).join("")}</div><p class="game-status" id="math-status">You can do it!</p>`;
    root.querySelector(".choice-grid").addEventListener("click", async event => {
      const button = event.target.closest("[data-answer]");
      if (!button || !active) return;
      active = false;
      if (Number(button.dataset.answer) === q.answer) {
        button.classList.add("correct"); score += 12; right += 1; if (sound()) playTone(740, .1);
        $("#math-status", root).textContent = "That’s right! Nice thinking!";
      } else {
        button.classList.add("wrong");
        root.querySelector(`[data-answer="${q.answer}"]`)?.classList.add("correct");
        $("#math-status", root).textContent = `Good try! The answer was ${q.answer}.`;
      }
      round += 1;
      await sleep(650);
      if (round === 8) {
        clearInterval(interval);
        const stars = right >= 7 ? 3 : right >= 4 ? 2 : 1;
        finish({ score, stars });
        root.innerHTML = finishMarkup(score, stars, `You got ${right} out of 8. Every puzzle made your brain stronger!`);
      } else { active = true; next(); }
    });
  }
  function begin() {
    difficulty = $("#math-level", root)?.value || "Easy";
    round = 0; score = 0; right = 0; time = 0; active = true;
    clearInterval(interval);
    interval = window.setInterval(() => { time += 1; const el = $("#math-timer", root); if (el) el.textContent = `${time}s`; }, 1000);
    next();
  }
  root.addEventListener("click", event => { if (event.target.closest("[data-start]") || event.target.closest("[data-restart]")) begin(); });
  return () => { active = false; clearInterval(interval); };
}

function wordGame({ root, finish, sound }) {
  let rounds = 0, score = 0, seconds = 0, interval = 0, active = false, current = null, hintUsed = false;
  root.innerHTML = `<p class="game-intro">Unscramble 5 words before the timer runs out. Need help? Ask for a hint!</p>${startButton()}`;
  function next() {
    current = randomItem(words);
    hintUsed = false;
    const scrambled = shuffle(current.word.split("")).join("");
    root.innerHTML = `<div class="game-toolbar">${stat("WORD", `${rounds + 1} / 5`)}${stat("SCORE", score, "word-score")}${stat("TIME", `${seconds}s`, "word-timer")}</div>
      <div class="word-display" aria-label="Mixed up letters">${scrambled}</div><div class="hint-box" id="word-hint">Unscramble these letters!</div>
      <form class="answer-form"><input class="game-input" name="answer" autocomplete="off" autocapitalize="characters" maxlength="10" aria-label="Your word" placeholder="Type your answer" required><button class="button button-primary">Check</button></form>
      <div class="word-actions"><button class="button button-light" data-hint>💡 Give me a hint</button></div><p class="game-status" id="word-status"></p>`;
    const input = root.querySelector("input");
    input.focus();
    root.querySelector("form").addEventListener("submit", async event => {
      event.preventDefault();
      if (!active) return;
      const answer = new FormData(event.currentTarget).get("answer").trim().toUpperCase();
      if (answer !== current.word) { $("#word-status", root).textContent = "Not quite—try another arrangement!"; input.select(); return; }
      active = false; rounds += 1; score += hintUsed ? 12 : 20; if (sound()) playTone(700, .1);
      $("#word-status", root).textContent = `Yes! ${current.word} is right!`;
      await sleep(550);
      if (rounds === 5) {
        clearInterval(interval);
        const stars = seconds < 75 ? 3 : seconds < 120 ? 2 : 1;
        finish({ score, stars });
        root.innerHTML = finishMarkup(score, stars, `You built all 5 words in ${seconds} seconds. Word wizard!`);
      } else { active = true; next(); }
    });
    root.querySelector("[data-hint]").addEventListener("click", () => {
      hintUsed = true;
      $("#word-hint", root).textContent = `💡 ${current.hint}`;
    });
  }
  function begin() {
    rounds = 0; score = 0; seconds = 0; active = true;
    clearInterval(interval);
    interval = window.setInterval(() => { seconds += 1; const el = $("#word-timer", root); if (el) el.textContent = `${seconds}s`; }, 1000);
    next();
  }
  root.addEventListener("click", event => { if (event.target.closest("[data-start]") || event.target.closest("[data-restart]")) begin(); });
  return () => { active = false; clearInterval(interval); };
}

function colorGame({ root, finish, sound }) {
  let score = 0, hits = 0, combo = 0, seconds = 30, interval = 0, mover = 0, active = false;
  root.innerHTML = `<p class="game-intro">Tap the color bubbles as they hop around. Build a combo to boost your score!</p>${startButton()}`;
  function moveTarget() {
    const target = $(".catch-target", root);
    const arena = $(".catch-arena", root);
    if (!target || !arena) return;
    target.style.left = `${Math.random() * Math.max(0, arena.clientWidth - 54)}px`;
    target.style.top = `${Math.random() * Math.max(0, arena.clientHeight - 54)}px`;
  }
  function begin() {
    score = 0; hits = 0; combo = 0; seconds = 30; active = true;
    root.innerHTML = `<div class="game-toolbar">${stat("SCORE", score, "catch-score")}${stat("COMBO", "x0", "catch-combo")}${stat("TIME", `${seconds}s`, "catch-timer")}</div>
      <div class="catch-arena"><button class="catch-target" aria-label="Catch the color target">🎯</button></div><p class="game-status">Ready, set, catch!</p>`;
    $(".catch-target", root).addEventListener("click", () => {
      if (!active) return;
      combo += 1; hits += 1; score += 5 + Math.min(combo, 5) * 2;
      $("#catch-score", root).textContent = score;
      $("#catch-combo", root).textContent = `x${combo}`;
      if (sound()) playTone(480 + combo * 40, .045);
      moveTarget();
      window.clearInterval(mover);
      mover = window.setInterval(moveTarget, Math.max(350, 1150 - hits * 55));
    });
    interval = window.setInterval(() => {
      seconds -= 1;
      const timer = $("#catch-timer", root);
      if (timer) timer.textContent = `${seconds}s`;
      if (seconds <= 0) {
        clearInterval(interval); clearInterval(mover); active = false;
        const stars = hits >= 20 ? 3 : hits >= 10 ? 2 : 1;
        finish({ score, stars });
        root.innerHTML = finishMarkup(score, stars, `You caught ${hits} targets and scored ${score} points!`);
      }
    }, 1000);
    mover = window.setInterval(moveTarget, 1000);
  }
  root.addEventListener("click", event => { if (event.target.closest("[data-start]") || event.target.closest("[data-restart]")) begin(); });
  return () => { active = false; clearInterval(interval); clearInterval(mover); };
}

function puzzleGame({ root, finish, sound }) {
  let level = 1, moves = 0, totalMoves = 0, totalScore = 0, tiles = [], active = false;
  root.innerHTML = `<p class="game-intro">Put the tiles in number order. Drag a tile onto another—or tap two tiles to swap!</p>${startButton()}`;
  function makeTiles() {
    const total = 8 + (level - 1) * 4;
    tiles = Array.from({ length: total }, (_, index) => index + 1);
    do { tiles = shuffle(tiles); } while (tiles.every((value, index) => value === index + 1));
  }
  function render() {
    root.innerHTML = `<div class="game-toolbar">${stat("LEVEL", `${level} / 3`)}${stat("MOVES", moves, "puzzle-moves")}${stat("ORDERED", `${tiles.filter((value, index) => value === index + 1).length} / ${tiles.length}`, "puzzle-progress")}</div>
      <p class="game-status">Drag or tap tiles to put them in order!</p><div class="puzzle-board" aria-label="Number puzzle board">${tiles.map((value, index) => `<button class="puzzle-tile ${value === index + 1 ? "correct-position" : ""}" draggable="true" data-tile="${index}" aria-label="Tile ${value}">${value}</button>`).join("")}</div>`;
    let selected = null;
    const board = $(".puzzle-board", root);
    board.addEventListener("click", event => {
      const tile = event.target.closest("[data-tile]");
      if (!tile || !active) return;
      const index = Number(tile.dataset.tile);
      if (selected === null) { selected = index; tile.style.outline = "3px solid #ffb05e"; }
      else if (selected === index) { tile.style.outline = ""; selected = null; }
      else { swap(selected, index); selected = null; }
    });
    board.addEventListener("dragstart", event => {
      const tile = event.target.closest("[data-tile]");
      if (!tile || !active) return;
      event.dataTransfer.setData("text/plain", tile.dataset.tile);
      tile.classList.add("dragging");
    });
    board.addEventListener("dragend", event => event.target.closest("[data-tile]")?.classList.remove("dragging"));
    board.addEventListener("dragover", event => { if (event.target.closest("[data-tile]")) event.preventDefault(); });
    board.addEventListener("drop", event => {
      const target = event.target.closest("[data-tile]");
      if (!target || !active) return;
      event.preventDefault();
      swap(Number(event.dataTransfer.getData("text/plain")), Number(target.dataset.tile));
    });
  }
  function swap(a, b) {
    [tiles[a], tiles[b]] = [tiles[b], tiles[a]];
    moves += 1;
    if (sound()) playTone(520, .05);
    if (tiles.every((value, index) => value === index + 1)) {
      if (level < 3) {
        active = false;
        totalScore += Math.max(20, 100 - moves * 2);
        totalMoves += moves;
        root.innerHTML = `<div class="result-panel"><div class="result-emoji">🎉</div><h3>Level ${level} complete!</h3><p>You put every number in order in ${moves} moves. Ready for the next one?</p><button class="button button-primary" data-next>Next level →</button></div>`;
        root.querySelector("[data-next]").addEventListener("click", () => { level += 1; moves = 0; active = true; makeTiles(); render(); });
      } else {
        active = false;
        const score = totalScore + Math.max(20, 100 - moves * 2);
        const allMoves = totalMoves + moves;
        const stars = allMoves < 25 ? 3 : allMoves < 40 ? 2 : 1;
        finish({ score, stars });
        root.innerHTML = finishMarkup(score, stars, `Three puzzle levels solved in ${allMoves} moves! You're a number puzzle pro!`);
      }
    } else render();
  }
  function begin() { level = 1; moves = 0; totalMoves = 0; totalScore = 0; active = true; makeTiles(); render(); }
  root.addEventListener("click", event => { if (event.target.closest("[data-start]") || event.target.closest("[data-restart]")) begin(); });
  return () => { active = false; };
}

function animalGame({ root, finish, sound }) {
  let round = 0, score = 0, correct = 0, active = false, current = null;
  root.innerHTML = `<p class="game-intro">Meet 5 amazing animals. Choose the right name and discover a fun fact!</p>${startButton()}`;
  function next() {
    current = randomItem(animals);
    const choices = shuffle([current, ...shuffle(animals.filter(animal => animal !== current)).slice(0, 3)]);
    root.innerHTML = `<div class="game-toolbar">${stat("ANIMAL", `${round + 1} / 5`)}${stat("SCORE", score, "animal-score")}</div>
      <div class="question-box"><p class="question-prompt" style="font-size:82px">${current.emoji}</p><p class="question-sub">Which animal is this?</p></div>
      <div class="choice-grid">${choices.map(animal => `<button class="choice-button" data-animal="${animal.name}">${animal.name[0].toUpperCase() + animal.name.slice(1)}</button>`).join("")}</div><div class="fact-box hidden" id="animal-fact"></div><p class="game-status" id="animal-status">Choose your answer!</p>`;
    root.querySelector(".choice-grid").addEventListener("click", async event => {
      const button = event.target.closest("[data-animal]");
      if (!button || !active) return;
      active = false;
      const isCorrect = button.dataset.animal === current.name;
      if (isCorrect) {
        score += 20; correct += 1; button.classList.add("correct");
        $("#animal-status", root).textContent = "You got it! Here’s a cool fact:";
        const fact = $("#animal-fact", root);
        fact.textContent = `🌿 ${current.fact}`; fact.classList.remove("hidden");
        if (sound()) playTone(690, .1);
      } else {
        button.classList.add("wrong");
        root.querySelector(`[data-animal="${current.name}"]`).classList.add("correct");
        $("#animal-status", root).textContent = `Good try! This one is a ${current.name}.`;
        const fact = $("#animal-fact", root);
        fact.textContent = `🌿 ${current.fact}`; fact.classList.remove("hidden");
      }
      round += 1;
      await sleep(1400);
      if (round === 5) {
        const stars = correct >= 5 ? 3 : correct >= 3 ? 2 : 1;
        finish({ score, stars });
        root.innerHTML = finishMarkup(score, stars, `You identified ${correct} out of 5 animals. What a nature expert!`);
      } else { active = true; next(); }
    });
  }
  root.addEventListener("click", event => { if (event.target.closest("[data-start]") || event.target.closest("[data-restart]")) { round = 0; score = 0; correct = 0; active = true; next(); } });
  return () => { active = false; };
}

let audioContext;
function playTone(frequency, duration) {
  try {
    audioContext ||= new AudioContext();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.08, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);
    oscillator.connect(gain); gain.connect(audioContext.destination);
    oscillator.start(); oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    console.warn("Sound effects are unavailable in this browser.", error);
  }
}

export function playAchievementSound() {
  playTone(780, .11);
  window.setTimeout(() => playTone(1040, .14), 110);
}

export function startGame(game, context) {
  const implementations = {
    memory: memoryGame, math: mathGame, words: wordGame,
    color: colorGame, puzzle: puzzleGame, animals: animalGame,
  };
  const implementation = implementations[game.id];
  if (!implementation) throw new Error(`Unknown game: ${game.id}`);
  return implementation(context);
}
