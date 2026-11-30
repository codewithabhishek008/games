"use strict";

(() => {
  const STORAGE_KEY = "playpatch.math-challenge.v2";
  const THEME_KEY = "playpatch.math-challenge.theme.v1";
  const OPERATIONS = ["addition", "subtraction", "multiplication", "division"];
  const DIFFICULTIES = {
    beginner: { label: "Beginner", max: 10 },
    easy: { label: "Easy", max: 20 },
    medium: { label: "Medium", max: 50 },
    hard: { label: "Hard", max: 100 },
    expert: { label: "Expert", max: 1000 },
  };
  const MODES = {
    addition: "Addition",
    subtraction: "Subtraction",
    multiplication: "Multiplication",
    division: "Division",
    mixed: "Mixed Operations",
    quickfire: "Quick Fire",
    endless: "Endless Practice",
    tournament: "Tournament",
  };
  const OPERATION_LABELS = {
    addition: "ADDITION",
    subtraction: "SUBTRACTION",
    multiplication: "MULTIPLICATION",
    division: "DIVISION",
  };
  const AVATARS = [
    { id: "fox", icon: "🦊", name: "Fox" },
    { id: "panda", icon: "🐼", name: "Panda" },
    { id: "bunny", icon: "🐰", name: "Bunny" },
    { id: "lion", icon: "🦁", name: "Lion" },
  ];
  const SHOP_AVATARS = [
    { id: "cat", icon: "🐱", name: "Cat", cost: 30 },
    { id: "dino", icon: "🦖", name: "Dino", cost: 50 },
    { id: "unicorn", icon: "🦄", name: "Unicorn", cost: 75 },
    { id: "rocket", icon: "🚀", name: "Rocket", cost: 100 },
  ];
  const BADGES = [
    { id: "first-win", icon: "🌱", title: "First Win", description: "Finish your first challenge.", unlocked: (p) => p.sessionsPlayed > 0 },
    { id: "ten-correct", icon: "🔟", title: "Ten Correct", description: "Answer 10 questions correctly.", unlocked: (p) => p.totalCorrect >= 10 },
    { id: "fifty-correct", icon: "💯", title: "Fifty Correct", description: "Answer 50 questions correctly.", unlocked: (p) => p.totalCorrect >= 50 },
    { id: "perfect-score", icon: "🎯", title: "Perfect Score", description: "Complete every question in a challenge without a wrong answer.", unlocked: (_p, g) => g && g.attempted > 0 && g.wrong === 0 && g.completed && (g.mode === "quickfire" ? g.attempted >= 10 : g.mode !== "endless" && g.attempted === g.questionLimit) },
    { id: "math-master", icon: "🧠", title: "Math Master", description: "Earn 1,000 experience points.", unlocked: (p) => p.totalXP >= 1000 },
    { id: "speed-champion", icon: "⚡", title: "Speed Champion", description: "Get 20 right in Quick Fire.", unlocked: (_p, g) => g && g.mode === "quickfire" && g.correct >= 20 },
    { id: "streak-legend", icon: "🔥", title: "Streak Legend", description: "Build a streak of 10 correct answers.", unlocked: (p) => p.bestStreak >= 10 },
  ];

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const elements = {
    setupScreen: $("#setup-screen"),
    gameScreen: $("#game-screen"),
    resultScreen: $("#result-screen"),
    playerName: $("#player-name"),
    avatarPicker: $("#avatar-picker"),
    modeOptions: $("#mode-options"),
    difficultyOptions: $("#difficulty-options"),
    startButton: $("#start-button"),
    dailyButton: $("#daily-button"),
    dailyCopy: $("#daily-copy"),
    themeToggle: $("#theme-toggle"),
    contrastToggle: $("#contrast-toggle"),
    soundToggle: $("#sound-toggle"),
    homeLevel: $("#home-level"),
    xpLabel: $("#xp-label"),
    xpProgress: $("#xp-progress"),
    xpTotal: $("#xp-total"),
    dailyGoalLabel: $("#daily-goal-label"),
    dailyProgress: $("#daily-progress"),
    badgeCount: $("#badge-count"),
    badgeList: $("#badge-list"),
    leaderboardList: $("#leaderboard-list"),
    emptyLeaderboard: $("#empty-leaderboard"),
    parentSummary: $("#parent-summary"),
    topicReport: $("#topic-report"),
    weakArea: $("#weak-area"),
    coinBalance: $("#coin-balance"),
    shopItems: $("#shop-items"),
    sessionLabel: $("#session-label"),
    gameTitle: $("#game-title"),
    endGameButton: $("#end-game-button"),
    questionPosition: $("#question-position"),
    timerLabel: $("#timer-label"),
    roundProgress: $("#round-progress"),
    scoreValue: $("#score-value"),
    highScoreValue: $("#high-score-value"),
    correctValue: $("#correct-value"),
    accuracyValue: $("#accuracy-value"),
    streakValue: $("#streak-value"),
    bestStreakValue: $("#best-streak-value"),
    wrongValue: $("#wrong-value"),
    attemptedValue: $("#attempted-value"),
    levelValue: $("#level-value"),
    levelXPLabel: $("#level-xp-label"),
    levelProgress: $("#level-progress"),
    sessionXP: $("#session-xp"),
    gameAvatar: $("#game-avatar"),
    questionCard: $(".question-card"),
    operationLabel: $("#operation-label"),
    questionText: $("#question-text"),
    answerGrid: $("#answer-grid"),
    feedbackPanel: $("#feedback-panel"),
    feedbackTitle: $("#feedback-title"),
    feedbackMessage: $("#feedback-message"),
    solutionSteps: $("#solution-steps"),
    continueButton: $("#continue-button"),
    hintButton: $("#hint-button"),
    timeButton: $("#time-button"),
    doubleButton: $("#double-button"),
    skipButton: $("#skip-button"),
    resultTitle: $("#result-title"),
    resultMessage: $("#result-message"),
    resultMascot: $("#result-mascot"),
    resultStats: $("#result-stats"),
    playAgainButton: $("#play-again-button"),
    homeButton: $("#home-button"),
    certificateButton: $("#certificate-button"),
    certificatePrint: $("#certificate-print"),
    celebrationLayer: $("#celebration-layer"),
    toast: $("#toast"),
  };

  function localDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function defaultProgress() {
    return {
      playerName: "Math Star",
      selectedAvatar: "fox",
      unlockedAvatars: AVATARS.map((avatar) => avatar.id),
      selectedMode: "addition",
      selectedDifficulty: "beginner",
      totalXP: 0,
      totalCorrect: 0,
      totalWrong: 0,
      totalQuestions: 0,
      totalScore: 0,
      highScore: 0,
      bestStreak: 0,
      sessionsPlayed: 0,
      coins: 0,
      badges: [],
      leaderboard: [],
      dailyGoal: { date: localDateKey(), correct: 0 },
      lastDailyChallenge: "",
      topics: Object.fromEntries(OPERATIONS.map((operation) => [operation, { correct: 0, wrong: 0 }])),
    };
  }

  function loadProgress() {
    const fallback = defaultProgress();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved || typeof saved !== "object") return fallback;
      const topics = Object.fromEntries(OPERATIONS.map((operation) => {
        const topic = saved.topics?.[operation] || {};
        return [operation, {
          correct: Math.max(0, Number(topic.correct) || 0),
          wrong: Math.max(0, Number(topic.wrong) || 0),
        }];
      }));
      const unlocked = Array.isArray(saved.unlockedAvatars) ? saved.unlockedAvatars : fallback.unlockedAvatars;
      const dailyGoal = saved.dailyGoal && typeof saved.dailyGoal === "object" ? saved.dailyGoal : fallback.dailyGoal;
      return {
        ...fallback,
        ...saved,
        playerName: typeof saved.playerName === "string" ? saved.playerName.slice(0, 16) : fallback.playerName,
        selectedAvatar: typeof saved.selectedAvatar === "string" ? saved.selectedAvatar : fallback.selectedAvatar,
        unlockedAvatars: Array.from(new Set([...AVATARS.map((avatar) => avatar.id), ...unlocked.filter((id) => SHOP_AVATARS.some((avatar) => avatar.id === id))])),
        selectedMode: MODES[saved.selectedMode] ? saved.selectedMode : fallback.selectedMode,
        selectedDifficulty: DIFFICULTIES[saved.selectedDifficulty] ? saved.selectedDifficulty : fallback.selectedDifficulty,
        totalXP: Math.max(0, Number(saved.totalXP) || 0),
        totalCorrect: Math.max(0, Number(saved.totalCorrect) || 0),
        totalWrong: Math.max(0, Number(saved.totalWrong) || 0),
        totalQuestions: Math.max(0, Number(saved.totalQuestions) || 0),
        totalScore: Math.max(0, Number(saved.totalScore) || 0),
        highScore: Math.max(0, Number(saved.highScore) || 0),
        bestStreak: Math.max(0, Number(saved.bestStreak) || 0),
        sessionsPlayed: Math.max(0, Number(saved.sessionsPlayed) || 0),
        coins: Math.max(0, Number(saved.coins) || 0),
        badges: Array.isArray(saved.badges) ? saved.badges.filter((id) => BADGES.some((badge) => badge.id === id)) : [],
        leaderboard: Array.isArray(saved.leaderboard) ? saved.leaderboard.slice(0, 10) : [],
        dailyGoal: {
          date: typeof dailyGoal.date === "string" ? dailyGoal.date : localDateKey(),
          correct: Math.max(0, Number(dailyGoal.correct) || 0),
        },
        lastDailyChallenge: typeof saved.lastDailyChallenge === "string" ? saved.lastDailyChallenge : "",
        topics,
      };
    } catch (error) {
      console.error("Could not read Math Challenge progress.", error);
      return fallback;
    }
  }

  let progress = loadProgress();
  const game = {
    active: false,
    mode: progress.selectedMode,
    sessionMode: progress.selectedMode,
    difficulty: progress.selectedDifficulty,
    daily: false,
    questionIndex: 0,
    questionLimit: 10,
    question: null,
    score: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    bestStreak: 0,
    sessionXP: 0,
    startedAt: 0,
    elapsedSeconds: 0,
    timeLimit: 60,
    timeLeft: 60,
    doubleActive: false,
    hintUsed: false,
    timeUsed: false,
    doubleUsed: false,
    skipUsed: false,
    random: Math.random,
    timerId: null,
    lastResult: null,
  };
  let toastTimeout = 0;
  let audioContext = null;
  let soundOn = true;

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.error("Could not save Math Challenge progress.", error);
      showToast("Progress could not be saved in this browser.");
    }
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.remove("hidden");
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => elements.toast.classList.add("hidden"), 2600);
  }

  function currentAvatar() {
    return [...AVATARS, ...SHOP_AVATARS].find((avatar) => avatar.id === progress.selectedAvatar) || AVATARS[0];
  }

  function levelInfo() {
    const level = Math.floor(progress.totalXP / 100) + 1;
    return { level, current: progress.totalXP % 100, next: 100 };
  }

  function modeLabel(mode) {
    return MODES[mode] || "Math Challenge";
  }

  function playerName() {
    return progress.playerName.trim() || "Math Star";
  }

  function updateSelections() {
    $$(".mode-card").forEach((button) => {
      const selected = button.dataset.mode === game.mode;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    $$(".difficulty-button").forEach((button) => {
      const selected = button.dataset.difficulty === game.difficulty;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function renderAvatars() {
    elements.avatarPicker.replaceChildren();
    [...AVATARS, ...SHOP_AVATARS].filter((avatar) => progress.unlockedAvatars.includes(avatar.id)).forEach((avatar) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "avatar-choice";
      button.textContent = avatar.icon;
      button.title = avatar.name;
      button.setAttribute("aria-label", `${avatar.name} avatar`);
      button.setAttribute("aria-pressed", String(progress.selectedAvatar === avatar.id));
      button.classList.toggle("selected", progress.selectedAvatar === avatar.id);
      button.addEventListener("click", () => {
        progress.selectedAvatar = avatar.id;
        saveProgress();
        renderAvatars();
        updateHome();
      });
      elements.avatarPicker.append(button);
    });
  }

  function renderBadges() {
    const earned = new Set(progress.badges);
    elements.badgeCount.textContent = `${earned.size} earned`;
    elements.badgeList.replaceChildren();
    BADGES.forEach((badge) => {
      const item = document.createElement("div");
      item.className = `badge-tile${earned.has(badge.id) ? " earned" : ""}`;
      item.title = `${badge.title}: ${badge.description}`;
      item.setAttribute("aria-label", `${badge.title}${earned.has(badge.id) ? ", earned" : ", locked"}`);
      const icon = document.createElement("span");
      icon.textContent = earned.has(badge.id) ? badge.icon : "🔒";
      const title = document.createElement("strong");
      title.textContent = badge.title;
      item.append(icon, title);
      elements.badgeList.append(item);
    });
  }

  function renderLeaderboard() {
    const entries = progress.leaderboard.slice().sort((a, b) => b.score - a.score).slice(0, 10);
    elements.leaderboardList.replaceChildren();
    elements.emptyLeaderboard.classList.toggle("hidden", entries.length > 0);
    entries.forEach((entry, index) => {
      const row = document.createElement("li");
      row.className = "leaderboard-entry";
      const rank = document.createElement("span");
      rank.className = "leaderboard-rank";
      rank.textContent = String(index + 1);
      const avatar = document.createElement("span");
      avatar.className = "leaderboard-avatar";
      avatar.textContent = entry.avatar || "⭐";
      const details = document.createElement("span");
      details.className = "leaderboard-details";
      const name = document.createElement("strong");
      name.textContent = entry.name || "Math Star";
      const meta = document.createElement("small");
      meta.textContent = `${entry.mode || "Challenge"} · ${entry.date || ""}`;
      const score = document.createElement("strong");
      score.className = "leaderboard-score";
      score.textContent = `${Number(entry.score) || 0} pts`;
      details.append(name, meta);
      row.append(rank, avatar, details, score);
      elements.leaderboardList.append(row);
    });
  }

  function renderTopics() {
    elements.topicReport.replaceChildren();
    let weakest = null;
    OPERATIONS.forEach((operation) => {
      const topic = progress.topics[operation];
      const attempted = topic.correct + topic.wrong;
      const accuracy = attempted ? Math.round((topic.correct / attempted) * 100) : 0;
      const row = document.createElement("div");
      row.className = "topic-row";
      const label = document.createElement("span");
      label.textContent = modeLabel(operation);
      const score = document.createElement("span");
      score.textContent = attempted ? `${accuracy}% · ${topic.correct}/${attempted}` : "Not practiced yet";
      row.append(label, score);
      elements.topicReport.append(row);
      if (attempted && (!weakest || accuracy < weakest.accuracy)) weakest = { operation, accuracy };
    });
    elements.weakArea.textContent = weakest
      ? `A little extra ${modeLabel(weakest.operation).toLowerCase()} practice could help (currently ${weakest.accuracy}% accuracy).`
      : "Complete a few questions to discover practice suggestions.";
  }

  function renderShop() {
    elements.coinBalance.textContent = String(progress.coins);
    elements.shopItems.replaceChildren();
    SHOP_AVATARS.forEach((avatar) => {
      const card = document.createElement("div");
      card.className = "shop-item";
      const icon = document.createElement("span");
      icon.className = "shop-avatar";
      icon.textContent = avatar.icon;
      const name = document.createElement("strong");
      name.textContent = avatar.name;
      const button = document.createElement("button");
      button.type = "button";
      const owned = progress.unlockedAvatars.includes(avatar.id);
      button.disabled = owned || progress.coins < avatar.cost;
      button.textContent = owned ? "Owned" : `🪙 ${avatar.cost}`;
      button.setAttribute("aria-label", owned ? `${avatar.name} already owned` : `Unlock ${avatar.name} for ${avatar.cost} coins`);
      button.addEventListener("click", () => {
        if (progress.coins < avatar.cost || progress.unlockedAvatars.includes(avatar.id)) return;
        progress.coins -= avatar.cost;
        progress.unlockedAvatars.push(avatar.id);
        saveProgress();
        renderAvatars();
        renderShop();
        showToast(`${avatar.name} avatar unlocked!`);
      });
      card.append(icon, name, button);
      elements.shopItems.append(card);
    });
  }

  function updateHome() {
    const level = levelInfo();
    elements.playerName.value = progress.playerName;
    elements.homeLevel.textContent = `Level ${level.level}`;
    elements.xpLabel.textContent = `${level.current} / ${level.next} XP`;
    elements.xpProgress.value = level.current;
    elements.xpTotal.textContent = `${progress.totalXP} total XP`;
    if (progress.dailyGoal.date !== localDateKey()) {
      progress.dailyGoal = { date: localDateKey(), correct: 0 };
      saveProgress();
    }
    const goalCount = Math.min(progress.dailyGoal.correct, 5);
    elements.dailyGoalLabel.textContent = `${goalCount} / 5 correct today`;
    elements.dailyProgress.value = goalCount;
    elements.dailyCopy.textContent = progress.lastDailyChallenge === localDateKey()
      ? "Daily challenge complete — come back tomorrow for a fresh one!"
      : "A new daily puzzle is ready!";
    elements.parentSummary.replaceChildren();
    const accuracy = progress.totalQuestions
      ? Math.round((progress.totalCorrect / progress.totalQuestions) * 100)
      : 0;
    [
      ["Sessions", progress.sessionsPlayed],
      ["Questions", progress.totalQuestions],
      ["Accuracy", `${accuracy}%`],
      ["Experience", progress.totalXP],
    ].forEach(([label, value]) => {
      const item = document.createElement("div");
      item.className = "parent-stat";
      const strong = document.createElement("strong");
      strong.textContent = String(value);
      const caption = document.createElement("span");
      caption.textContent = label;
      item.append(strong, caption);
      elements.parentSummary.append(item);
    });
    renderBadges();
    renderLeaderboard();
    renderTopics();
    renderShop();
    renderAvatars();
    updateSelections();
    elements.gameAvatar.textContent = currentAvatar().icon;
  }

  function showScreen(screen) {
    [elements.setupScreen, elements.gameScreen, elements.resultScreen].forEach((item) => item.classList.add("hidden"));
    screen.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function seededRandom(seedText) {
    let seed = 0;
    for (let index = 0; index < seedText.length; index += 1) {
      seed = (seed * 31 + seedText.charCodeAt(index)) >>> 0;
    }
    return () => {
      seed = (seed + 0x6d2b79f5) >>> 0;
      let value = seed;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function randomInt(min, max) {
    return Math.floor(game.random() * (max - min + 1)) + min;
  }

  function chooseOperation() {
    if (game.sessionMode === "tournament") return OPERATIONS[Math.floor(game.questionIndex / 5) % OPERATIONS.length];
    if (game.sessionMode === "mixed" || game.sessionMode === "quickfire" || game.sessionMode === "endless") {
      return OPERATIONS[randomInt(0, OPERATIONS.length - 1)];
    }
    return game.sessionMode;
  }

  function makeQuestion() {
    const operation = chooseOperation();
    const max = DIFFICULTIES[game.difficulty].max;
    let a;
    let b;
    let answer;
    if (operation === "addition") {
      a = randomInt(1, max);
      b = randomInt(1, max);
      answer = a + b;
    } else if (operation === "subtraction") {
      a = randomInt(1, max);
      b = randomInt(1, max);
      if (b > a) [a, b] = [b, a];
      answer = a - b;
    } else if (operation === "multiplication") {
      a = randomInt(1, max);
      b = randomInt(1, max);
      answer = a * b;
    } else {
      answer = randomInt(1, max);
      b = randomInt(1, Math.max(1, Math.floor(max / answer)));
      a = answer * b;
    }
    const symbols = { addition: "+", subtraction: "−", multiplication: "×", division: "÷" };
    const options = new Set([answer]);
    let attempts = 0;
    const spread = Math.max(4, Math.min(20, Math.ceil(Math.abs(answer) * 0.12)));
    while (options.size < 4 && attempts < 50) {
      const offset = randomInt(1, spread);
      const candidate = answer + (game.random() < 0.5 ? -offset : offset);
      if (candidate >= 0 && candidate !== answer) options.add(candidate);
      attempts += 1;
    }
    let fallback = 1;
    while (options.size < 4) {
      const candidate = answer + fallback;
      if (!options.has(candidate)) options.add(candidate);
      fallback += 1;
    }
    const answers = Array.from(options);
    for (let index = answers.length - 1; index > 0; index -= 1) {
      const swapIndex = randomInt(0, index);
      [answers[index], answers[swapIndex]] = [answers[swapIndex], answers[index]];
    }
    return { operation, a, b, answer, symbol: symbols[operation], options: answers };
  }

  function sessionTitle() {
    if (game.daily) return "Daily Challenge";
    return modeLabel(game.sessionMode);
  }

  function questionCountLabel() {
    if (game.sessionMode === "endless") return `Question ${game.questionIndex + 1} · Keep going`;
    if (game.sessionMode === "quickfire") return `Question ${game.questionIndex + 1} · Quick Fire`;
    if (game.sessionMode === "tournament") {
      const round = Math.floor(game.questionIndex / 5) + 1;
      return `Round ${round} of 3 · Question ${(game.questionIndex % 5) + 1} of 5`;
    }
    const suffix = game.daily ? " · Daily" : "";
    return `Question ${game.questionIndex + 1} / ${game.questionLimit}${suffix}`;
  }

  function formatTime(seconds) {
    const safeSeconds = Math.max(0, Math.floor(seconds));
    return `${Math.floor(safeSeconds / 60)}:${String(safeSeconds % 60).padStart(2, "0")}`;
  }

  function updateClock() {
    if (!game.active) return;
    game.elapsedSeconds = Math.floor((Date.now() - game.startedAt) / 1000);
    if (game.sessionMode === "quickfire") {
      game.timeLeft = Math.max(0, game.timeLimit - game.elapsedSeconds);
      elements.timerLabel.textContent = `Time left: ${game.timeLeft}s`;
      elements.roundProgress.max = game.timeLimit;
      elements.roundProgress.value = game.elapsedSeconds;
      if (game.timeLeft <= 0) {
        finishSession();
        return;
      }
    } else {
      elements.timerLabel.textContent = `Time: ${formatTime(game.elapsedSeconds)}`;
    }
  }

  function updateGameStats() {
    const attempted = game.correct + game.wrong;
    const accuracy = attempted ? Math.round((game.correct / attempted) * 100) : 0;
    const level = levelInfo();
    elements.scoreValue.textContent = String(game.score);
    elements.highScoreValue.textContent = String(progress.highScore);
    elements.correctValue.textContent = String(game.correct);
    elements.accuracyValue.textContent = `${accuracy}%`;
    elements.streakValue.textContent = String(game.streak);
    elements.bestStreakValue.textContent = String(game.bestStreak);
    elements.wrongValue.textContent = String(game.wrong);
    elements.attemptedValue.textContent = String(attempted);
    elements.levelValue.textContent = `Level ${level.level}`;
    elements.levelXPLabel.textContent = `${level.current} / ${level.next} XP to next level`;
    elements.levelProgress.value = level.current;
    elements.sessionXP.textContent = String(game.sessionXP);
    elements.gameAvatar.textContent = currentAvatar().icon;
    elements.questionPosition.textContent = questionCountLabel();
    if (game.sessionMode !== "quickfire") {
      elements.roundProgress.max = game.sessionMode === "endless" ? Math.max(10, game.questionIndex + 1) : game.questionLimit;
      elements.roundProgress.value = game.questionIndex;
    }
  }

  function setPowerupState() {
    const canUse = game.active && game.question && !game.question.answered;
    elements.hintButton.disabled = !canUse || game.hintUsed;
    elements.timeButton.disabled = !canUse || game.sessionMode !== "quickfire" || game.timeUsed;
    elements.doubleButton.disabled = !canUse || game.doubleUsed;
    elements.skipButton.disabled = !canUse || game.skipUsed;
    elements.doubleButton.classList.toggle("powerup-active", game.doubleActive);
  }

  function displayQuestion() {
    game.question = makeQuestion();
    game.question.answered = false;
    elements.questionCard.dataset.operation = game.question.operation;
    elements.operationLabel.textContent = game.daily ? "DAILY CHALLENGE" : OPERATION_LABELS[game.question.operation];
    elements.questionText.textContent = `${game.question.a} ${game.question.symbol} ${game.question.b} = ?`;
    elements.answerGrid.replaceChildren();
    game.question.options.forEach((answer, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer-button";
      button.dataset.answer = String(answer);
      button.setAttribute("aria-label", `Answer ${index + 1}: ${answer}`);
      const number = document.createElement("span");
      number.className = "answer-number";
      number.textContent = String(index + 1);
      const value = document.createElement("strong");
      value.textContent = String(answer);
      button.append(number, value);
      button.addEventListener("click", () => answerQuestion(answer));
      elements.answerGrid.append(button);
    });
    elements.feedbackPanel.classList.add("hidden");
    elements.solutionSteps.classList.add("hidden");
    elements.questionCard.classList.remove("question-correct", "question-wrong");
    updateGameStats();
    setPowerupState();
  }

  function startSession({ daily = false } = {}) {
    if (game.timerId) window.clearInterval(game.timerId);
    game.active = true;
    game.daily = daily;
    game.sessionMode = daily ? "mixed" : game.mode;
    game.questionIndex = 0;
    game.questionLimit = game.sessionMode === "tournament" ? 15 : 10;
    game.score = 0;
    game.correct = 0;
    game.wrong = 0;
    game.streak = 0;
    game.bestStreak = 0;
    game.sessionXP = 0;
    game.startedAt = Date.now();
    game.elapsedSeconds = 0;
    game.timeLimit = 60;
    game.timeLeft = 60;
    game.doubleActive = false;
    game.hintUsed = false;
    game.timeUsed = false;
    game.doubleUsed = false;
    game.skipUsed = false;
    game.lastResult = null;
    game.random = daily ? seededRandom(`${localDateKey()}:${game.difficulty}`) : Math.random;
    if (daily) progress.lastDailyChallenge = localDateKey();
    elements.sessionLabel.textContent = `${daily ? "DAILY CHALLENGE" : modeLabel(game.sessionMode).toUpperCase()} · ${DIFFICULTIES[game.difficulty].label.toUpperCase()}`;
    elements.gameTitle.textContent = daily ? "Your daily brain boost!" : `${modeLabel(game.sessionMode)} time!`;
    elements.endGameButton.textContent = game.sessionMode === "endless" ? "End practice" : "Finish game";
    elements.timerLabel.textContent = game.sessionMode === "quickfire" ? "Time left: 60s" : "Time: 0:00";
    elements.roundProgress.max = game.sessionMode === "quickfire" ? 60 : game.questionLimit;
    elements.roundProgress.value = 0;
    showScreen(elements.gameScreen);
    displayQuestion();
    game.timerId = window.setInterval(updateClock, 1000);
  }

  function answerQuestion(answer) {
    if (!game.active || !game.question || game.question.answered) return;
    game.question.answered = true;
    const correct = answer === game.question.answer;
    const answerButtons = $$(".answer-button");
    answerButtons.forEach((button) => {
      button.disabled = true;
      const value = Number(button.dataset.answer);
      if (value === game.question.answer) button.classList.add("answer-correct");
      if (value === answer && !correct) button.classList.add("answer-wrong");
    });
    const topic = progress.topics[game.question.operation];
    progress.totalQuestions += 1;
    if (correct) {
      const comboBonus = Math.max(0, game.streak) * 2;
      const basePoints = 10 + Math.min(comboBonus, 30);
      const gained = game.doubleActive ? basePoints * 2 : basePoints;
      const earnedXP = game.doubleActive ? 20 : 10;
      game.score += gained;
      game.correct += 1;
      game.streak += 1;
      game.bestStreak = Math.max(game.bestStreak, game.streak);
      game.sessionXP += earnedXP;
      progress.totalXP += earnedXP;
      progress.totalCorrect += 1;
      progress.totalScore += gained;
      progress.dailyGoal.correct += 1;
      topic.correct += 1;
      game.doubleActive = false;
      progress.bestStreak = Math.max(progress.bestStreak, game.bestStreak);
      progress.highScore = Math.max(progress.highScore, game.score);
      elements.feedbackTitle.textContent = game.streak > 1 ? `Amazing! ${game.streak} in a row!` : "That's right!";
      elements.feedbackMessage.textContent = `${encouragement()} +${gained} points and +${earnedXP} XP.`;
      elements.questionCard.classList.add("question-correct");
      playTone("correct");
      if (game.correct % 5 === 0) celebrate(16);
    } else {
      game.wrong += 1;
      progress.totalWrong += 1;
      topic.wrong += 1;
      if (game.sessionMode !== "endless") game.streak = 0;
      elements.feedbackTitle.textContent = "Nice try — learning is a win!";
      elements.feedbackMessage.textContent = `The answer is ${game.question.answer}. Here's how to work it out:`;
      elements.questionCard.classList.add("question-wrong");
      renderSolution(game.question);
      playTone("wrong");
    }
    progress.highScore = Math.max(progress.highScore, game.score);
    game.lastResult = { correct, answer };
    elements.feedbackPanel.classList.remove("hidden");
    updateGameStats();
    setPowerupState();
    saveProgress();
    updateHome();
    setTimeout(() => elements.continueButton.focus(), 0);
  }

  function encouragement() {
    const messages = ["Brilliant thinking!", "You’re on a roll!", "Super work!", "Brain power!", "Keep shining!"];
    return messages[Math.floor(Math.random() * messages.length)];
  }

  function renderSolution(question) {
    const { operation, a, b, answer } = question;
    let steps;
    if (operation === "addition") {
      const tens = Math.floor(b / 10) * 10;
      const ones = b - tens;
      steps = tens && ones
        ? [`Break ${b} into ${tens} + ${ones}.`, `${a} + ${tens} = ${a + tens}.`, `${a + tens} + ${ones} = ${answer}.`]
        : [`Add the two numbers: ${a} + ${b}.`, `The total is ${answer}.`];
    } else if (operation === "subtraction") {
      const tens = Math.floor(b / 10) * 10;
      const ones = b - tens;
      steps = tens && ones
        ? [`Break ${b} into ${tens} + ${ones}.`, `${a} − ${tens} = ${a - tens}.`, `${a - tens} − ${ones} = ${answer}.`]
        : [`Take ${b} away from ${a}.`, `${a} − ${b} = ${answer}.`];
    } else if (operation === "multiplication") {
      const tens = Math.floor(b / 10) * 10;
      const ones = b - tens;
      steps = tens && ones
        ? [`Break ${b} into ${tens} + ${ones}.`, `${a} × ${tens} = ${a * tens}.`, `${a} × ${ones} = ${a * ones}.`, `${a * tens} + ${a * ones} = ${answer}.`]
        : [`Count ${a} in ${b} equal groups.`, `${a} × ${b} = ${answer}.`];
    } else {
      steps = [`Think: divisor × quotient = dividend.`, `${b} × ${answer} = ${a}.`, `So ${a} ÷ ${b} = ${answer}.`];
    }
    elements.solutionSteps.replaceChildren();
    const list = document.createElement("ol");
    steps.forEach((step) => {
      const item = document.createElement("li");
      item.textContent = step;
      list.append(item);
    });
    elements.solutionSteps.append(list);
    elements.solutionSteps.classList.remove("hidden");
  }

  function nextQuestion() {
    if (!game.active) return;
    if (!["endless", "quickfire"].includes(game.sessionMode) && game.questionIndex + 1 >= game.questionLimit) {
      finishSession();
      return;
    }
    game.questionIndex += 1;
    displayQuestion();
  }

  function useHint() {
    if (!game.active || game.hintUsed || !game.question || game.question.answered) return;
    game.hintUsed = true;
    const wrongAnswers = $$(".answer-button").filter((button) => Number(button.dataset.answer) !== game.question.answer);
    for (let index = wrongAnswers.length - 1; index > 0; index -= 1) {
      const swap = randomInt(0, index);
      [wrongAnswers[index], wrongAnswers[swap]] = [wrongAnswers[swap], wrongAnswers[index]];
    }
    wrongAnswers.slice(0, 2).forEach((button) => {
      button.disabled = true;
      button.classList.add("answer-eliminated");
    });
    setPowerupState();
  }

  function useExtraTime() {
    if (!game.active || game.sessionMode !== "quickfire" || game.timeUsed) return;
    game.timeUsed = true;
    game.timeLimit += 15;
    game.timeLeft += 15;
    showToast("15 bonus seconds added!");
    updateClock();
    setPowerupState();
  }

  function useDoubleScore() {
    if (!game.active || game.doubleUsed || game.question?.answered) return;
    game.doubleUsed = true;
    game.doubleActive = true;
    showToast("Double score is ready for your next correct answer!");
    setPowerupState();
  }

  function useSkip() {
    if (!game.active || game.skipUsed || game.question?.answered) return;
    game.skipUsed = true;
    showToast("Skipped — no penalty. Keep going!");
    nextQuestion();
  }

  function evaluateBadges(session) {
    const newlyEarned = [];
    BADGES.forEach((badge) => {
      if (!progress.badges.includes(badge.id) && badge.unlocked(progress, session)) {
        progress.badges.push(badge.id);
        newlyEarned.push(badge);
      }
    });
    return newlyEarned;
  }

  function finishSession() {
    if (!game.active) return;
    game.active = false;
    window.clearInterval(game.timerId);
    game.timerId = null;
    game.elapsedSeconds = Math.floor((Date.now() - game.startedAt) / 1000);
    const attempted = game.correct + game.wrong;
    const accuracy = attempted ? Math.round((game.correct / attempted) * 100) : 0;
    const stars = attempted === 0 ? 0 : accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : 1;
    const coins = stars * 2 + Math.floor(game.correct / 3);
    const session = {
      mode: game.sessionMode,
      correct: game.correct,
      wrong: game.wrong,
      attempted,
      accuracy,
      score: game.score,
      elapsedSeconds: game.elapsedSeconds,
      stars,
      completed: true,
      questionLimit: game.questionLimit,
    };
    game.lastResult = session;
    if (attempted > 0) {
      progress.sessionsPlayed += 1;
      progress.coins += coins;
      if (game.daily) progress.lastDailyChallenge = localDateKey();
      progress.leaderboard.push({
        name: playerName(),
        avatar: currentAvatar().icon,
        score: game.score,
        mode: game.daily ? "Daily Challenge" : modeLabel(game.sessionMode),
        date: localDateKey(),
      });
      progress.leaderboard = progress.leaderboard
        .sort((a, b) => Number(b.score) - Number(a.score))
        .slice(0, 10);
    }
    const newBadges = evaluateBadges(session);
    saveProgress();
    updateHome();
    updatePortalProfile(session);
    showResult(session, coins, newBadges);
    if (stars >= 2) {
      playTone("victory");
      celebrate(stars === 3 ? 36 : 22);
    }
  }

  function updatePortalProfile(session) {
    try {
      const rawProfile = localStorage.getItem("playpatch.profile.v1");
      if (!rawProfile) return;
      const profile = JSON.parse(rawProfile);
      if (!profile || typeof profile !== "object") return;
      profile.games = profile.games && typeof profile.games === "object" ? profile.games : {};
      const previous = profile.games.mathChallenge || {};
      profile.games.mathChallenge = {
        ...previous,
        score: Math.max(Number(previous.score) || 0, session.score),
        xp: (Number(previous.xp) || 0) + session.score,
        stars: (Number(previous.stars) || 0) + session.stars,
        bestAccuracy: Math.max(Number(previous.bestAccuracy) || 0, session.accuracy),
        plays: (Number(previous.plays) || 0) + (session.attempted > 0 ? 1 : 0),
      };
      localStorage.setItem("playpatch.profile.v1", JSON.stringify(profile));
    } catch (error) {
      console.warn("Could not sync Math Challenge results with the PlayPatch profile.", error);
    }
  }

  function showResult(session, coins, newBadges) {
    const firstLine = session.attempted === 0
      ? "You made a start. Try a few questions next time to earn stars and coins!"
      : session.accuracy >= 90
        ? "Incredible work! Your brain is shining bright."
        : session.accuracy >= 70
          ? "Great effort! You're getting stronger with every question."
          : "Every question is practice. You're already making progress!";
    elements.resultTitle.textContent = session.accuracy === 100 && session.attempted ? "Perfect math magic!" : "Fantastic work!";
    elements.resultMessage.textContent = `${firstLine}${newBadges.length ? ` New badge${newBadges.length > 1 ? "s" : ""} unlocked: ${newBadges.map((badge) => badge.title).join(", ")}!` : ""}`;
    elements.resultMascot.textContent = session.stars === 3 ? "🏆" : session.stars >= 1 ? "🎉" : "🌟";
    elements.resultStats.replaceChildren();
    [
      ["Score", `${session.score} ⭐`],
      ["Correct", `${session.correct} / ${session.attempted}`],
      ["Accuracy", `${session.accuracy}%`],
      ["Time taken", formatTime(session.elapsedSeconds)],
      ["Stars", `${"⭐".repeat(session.stars) || "—"}`],
      ["Coins earned", `🪙 ${coins}`],
    ].forEach(([label, value]) => {
      const item = document.createElement("div");
      item.className = "result-stat";
      const strong = document.createElement("strong");
      strong.textContent = value;
      const caption = document.createElement("span");
      caption.textContent = label;
      item.append(strong, caption);
      elements.resultStats.append(item);
    });
    elements.certificatePrint.innerHTML = "";
    showScreen(elements.resultScreen);
  }

  function celebrate(count) {
    elements.celebrationLayer.replaceChildren();
    const colors = ["#ff7995", "#ffcb5c", "#7ed9ad", "#85b8ff", "#b799ff", "#ff9f68"];
    for (let index = 0; index < count; index += 1) {
      const piece = document.createElement("i");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = colors[index % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.65}s`;
      piece.style.setProperty("--confetti-rotation", `${Math.random() * 360}deg`);
      elements.celebrationLayer.append(piece);
    }
    window.setTimeout(() => elements.celebrationLayer.replaceChildren(), 2400);
  }

  function playTone(type) {
    if (!soundOn) return;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return;
    try {
      audioContext ||= new AudioContextConstructor();
      if (audioContext.state === "suspended") audioContext.resume();
      const notes = type === "correct" ? [660, 880] : type === "wrong" ? [260, 190] : [523, 659, 784];
      notes.forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const start = audioContext.currentTime + index * 0.12;
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.18);
      });
    } catch (error) {
      console.warn("Math Challenge sound could not be played.", error);
    }
  }

  function createCertificate() {
    const session = game.lastResult;
    if (!session) return;
    const date = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
    elements.certificatePrint.innerHTML = `
      <article class="certificate">
        <p class="certificate-brand">PLAYPATCH MATH CLUB</p>
        <h1>Certificate of Math Achievement</h1>
        <p>This certificate is proudly awarded to</p>
        <h2>${escapeHTML(playerName())}</h2>
        <p>for completing a ${escapeHTML(game.daily ? "Daily Challenge" : modeLabel(session.mode))} with ${session.correct} correct answers and ${session.accuracy}% accuracy.</p>
        <p class="certificate-stars">${"⭐".repeat(session.stars) || "Keep practicing!"}</p>
        <p>${date}</p>
      </article>`;
    window.print();
  }

  function escapeHTML(value) {
    return value.replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[character]);
  }

  function applyTheme() {
    let theme = "light";
    try {
      theme = localStorage.getItem(THEME_KEY) || "light";
    } catch (error) {
      console.warn("Could not read the theme preference.", error);
    }
    document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
    elements.themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
    elements.themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    let contrast = false;
    try {
      contrast = localStorage.getItem(`${THEME_KEY}.contrast`) === "true";
    } catch (error) {
      console.warn("Could not read the contrast preference.", error);
    }
    document.documentElement.classList.toggle("high-contrast", contrast);
    elements.contrastToggle.setAttribute("aria-pressed", String(contrast));
    elements.contrastToggle.setAttribute("aria-label", contrast ? "Turn off high contrast" : "Turn on high contrast");
    elements.contrastToggle.textContent = contrast ? "◑" : "◐";
  }

  function bindEvents() {
    elements.modeOptions.addEventListener("click", (event) => {
      const button = event.target.closest("[data-mode]");
      if (!button) return;
      game.mode = button.dataset.mode;
      progress.selectedMode = game.mode;
      saveProgress();
      updateSelections();
    });
    elements.difficultyOptions.addEventListener("click", (event) => {
      const button = event.target.closest("[data-difficulty]");
      if (!button) return;
      game.difficulty = button.dataset.difficulty;
      progress.selectedDifficulty = game.difficulty;
      saveProgress();
      updateSelections();
    });
    elements.playerName.addEventListener("change", () => {
      progress.playerName = elements.playerName.value.trim().slice(0, 16) || "Math Star";
      elements.playerName.value = progress.playerName;
      saveProgress();
    });
    elements.startButton.addEventListener("click", () => startSession());
    elements.dailyButton.addEventListener("click", () => startSession({ daily: true }));
    elements.endGameButton.addEventListener("click", finishSession);
    elements.continueButton.addEventListener("click", nextQuestion);
    elements.hintButton.addEventListener("click", useHint);
    elements.timeButton.addEventListener("click", useExtraTime);
    elements.doubleButton.addEventListener("click", useDoubleScore);
    elements.skipButton.addEventListener("click", useSkip);
    elements.playAgainButton.addEventListener("click", () => startSession({ daily: game.daily }));
    elements.homeButton.addEventListener("click", () => {
      updateHome();
      showScreen(elements.setupScreen);
      $("#page-title").focus?.();
    });
    elements.certificateButton.addEventListener("click", createCertificate);
    elements.themeToggle.addEventListener("click", () => {
      const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = theme;
      elements.themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
      elements.themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (error) {
        console.warn("Could not save the theme preference.", error);
      }
    });
    elements.contrastToggle.addEventListener("click", () => {
      const enabled = !document.documentElement.classList.contains("high-contrast");
      document.documentElement.classList.toggle("high-contrast", enabled);
      elements.contrastToggle.setAttribute("aria-pressed", String(enabled));
      elements.contrastToggle.setAttribute("aria-label", enabled ? "Turn off high contrast" : "Turn on high contrast");
      elements.contrastToggle.textContent = enabled ? "◑" : "◐";
      try {
        localStorage.setItem(`${THEME_KEY}.contrast`, String(enabled));
      } catch (error) {
        console.warn("Could not save the contrast preference.", error);
      }
    });
    elements.soundToggle.addEventListener("click", () => {
      soundOn = !soundOn;
      elements.soundToggle.textContent = soundOn ? "🔊" : "🔇";
      elements.soundToggle.setAttribute("aria-label", soundOn ? "Mute sounds" : "Turn on sounds");
      elements.soundToggle.setAttribute("aria-pressed", String(soundOn));
    });
    document.addEventListener("keydown", (event) => {
      if (!game.active) return;
      const tagName = document.activeElement?.tagName;
      if (tagName === "INPUT" || tagName === "TEXTAREA") return;
      if (game.question?.answered) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          nextQuestion();
        }
        return;
      }
      const answerIndex = Number(event.key) - 1;
      if (answerIndex >= 0 && answerIndex < 4) {
        const button = elements.answerGrid.querySelectorAll(".answer-button")[answerIndex];
        if (button && !button.disabled) button.click();
      } else if (event.key.toLowerCase() === "h" && !elements.hintButton.disabled) {
        useHint();
      } else if (event.key.toLowerCase() === "s" && !elements.skipButton.disabled) {
        useSkip();
      }
    });
  }

  progress.playerName = progress.playerName || "Math Star";
  game.mode = progress.selectedMode;
  game.difficulty = progress.selectedDifficulty;
  elements.playerName.value = progress.playerName;
  elements.soundToggle.setAttribute("aria-pressed", "false");
  applyTheme();
  bindEvents();
  updateHome();
})();
