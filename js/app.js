import { games, badges } from "./data.js";
import { getProfile, setNickname, setSound, updateBestScore, recordGame } from "./storage.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
let activeCategory = "All";
let currentGameCleanup = null;
let lastFocused = null;
const categories = ["All", "Brain", "Math", "Words", "Arcade", "Nature"];

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function cardTemplate(game) {
  return `<article class="game-card">
    <div class="game-card-art art-${game.color}" aria-hidden="true"><span>${game.icon}</span><b class="card-decoration">${game.decoration}</b></div>
    <div class="game-card-info"><div class="game-card-title-row"><h3>${game.title}</h3><span class="tag ${game.difficulty.toLowerCase()}">${game.difficulty}</span></div>
    <p>${game.description}</p><div class="game-card-meta"><span class="tag">${game.category} · ${game.duration}</span>${game.link
      ? `<a class="play-card" href="${game.link}" aria-label="Play ${game.title}">Play <span aria-hidden="true">→</span></a>`
      : `<button class="play-card" data-play="${game.id}" aria-label="Play ${game.title}">Play <span aria-hidden="true">→</span></button>`}</div></div>
  </article>`;
}

function renderFeatured() {
  $("#featured-games").innerHTML = games.slice(0, 3).map(cardTemplate).join("");
}

function renderLibrary() {
  const query = $("#game-search").value.trim().toLowerCase();
  const difficulty = $("#difficulty-filter").value;
  const filtered = games.filter(game =>
    (activeCategory === "All" || game.category === activeCategory) &&
    (difficulty === "all" || game.difficulty === difficulty) &&
    `${game.title} ${game.description} ${game.category}`.toLowerCase().includes(query)
  );
  $("#library-games").innerHTML = filtered.map(cardTemplate).join("");
  $("#results-count").textContent = `${filtered.length} ${filtered.length === 1 ? "game" : "games"} to explore`;
  $("#empty-games").classList.toggle("hidden", filtered.length > 0);
}

function renderCategoryFilters() {
  $("#category-filters").innerHTML = categories.map(category =>
    `<button class="filter-chip ${activeCategory === category ? "active" : ""}" data-category="${category}" aria-pressed="${activeCategory === category}">${category}</button>`
  ).join("");
}

function renderBadgeCards() {
  const unlocked = new Set(getProfile().badges);
  $("#badge-grid").innerHTML = badges.map(badge => `
    <article class="badge-card ${unlocked.has(badge.id) ? "unlocked" : ""}">
      <span class="badge-art" aria-hidden="true">${badge.icon}</span><strong>${badge.name}</strong>
      <p>${badge.description}</p><span class="badge-tier">${badge.tier}${unlocked.has(badge.id) ? " · Unlocked" : ""}</span>
    </article>`).join("");
  $("#achievement-count").textContent = unlocked.size;
}

function renderDashboard() {
  const p = getProfile();
  const level = Math.floor(p.xp / 100) + 1;
  const levelXp = p.xp % 100;
  const played = new Set(p.gamesPlayed);
  $("#level-number").textContent = level;
  $("#xp-progress-label").textContent = `${levelXp} / 100 XP`;
  $("#xp-progress").style.width = `${levelXp}%`;
  $("#level-next").textContent = `${100 - levelXp} XP to your next level`;
  $("#dash-xp").textContent = p.xp;
  $("#dash-games").textContent = p.completed;
  $("#dash-stars").textContent = p.stars;
  $("#dash-badges").textContent = p.badges.length;
  $("#dash-streak").textContent = p.streak;
  $("#progress-list").innerHTML = games.map(game => {
    const best = p.scores[game.id] || 0;
    return `<div class="progress-item"><span class="progress-game-icon">${game.icon}</span><div><strong>${game.title}</strong><small>${played.has(game.id) ? "You’ve tried this game" : "Ready for your first try"}</small></div><span>${best ? `${best} pts` : "NEW"}</span></div>`;
  }).join("");
  $("#recent-history").innerHTML = p.history.length ? p.history.slice(0, 5).map(entry => `
    <div class="recent-item"><span class="recent-icon">${entry.icon}</span><div><strong>${escapeHTML(entry.title)}</strong><small>${entry.date === new Date().toISOString().slice(0, 10) ? "Today" : entry.date} · ${entry.score} points</small></div><span>${"⭐".repeat(Math.min(entry.stars, 3)) || "—"}</span></div>`).join("") :
    `<div class="empty-state"><span>🪴</span><h2>Your story starts here</h2><p>Finish a game and your recent wins will show up here.</p></div>`;
  $("#streak-count").textContent = p.streak;
  $("#home-xp").textContent = p.xp;
  $("#home-stars").textContent = p.stars;
  $("#home-badges").textContent = p.badges.length;
  $("#daily-copy").textContent = p.dailyClaim === new Date().toISOString().slice(0, 10)
    ? "You’ve claimed today’s bonus. Come back tomorrow for another!"
    : "Play any game today and claim 25 bonus XP!";
  $$("[data-player-name]").forEach(node => node.textContent = p.nickname);
  $("#player-name").textContent = p.nickname;
  $("#sound-toggle").textContent = p.sound ? "🔊" : "🔇";
  $("#sound-toggle").setAttribute("aria-label", p.sound ? "Turn sound off" : "Turn sound on");
  $("#modal-sound").textContent = p.sound ? "🔊" : "🔇";
  renderBadgeCards();
  renderLeaderboard();
}

function renderLeaderboard() {
  const p = getProfile();
  const sortBy = $("#leaderboard-sort").value;
  const rows = games.map(game => {
    const results = p.history.filter(entry => entry.gameId === game.id);
    return {
      game, levels: results.length,
      stars: results.reduce((sum, entry) => sum + entry.stars, 0),
      score: Math.max(0, ...results.map(entry => entry.score)),
    };
  }).filter(row => row.levels > 0).sort((a, b) => b[sortBy] - a[sortBy]);
  $("#leaderboard-list").innerHTML = rows.length ? rows.map((row, index) => `
    <div class="leaderboard-row">
      <span class="leader-player"><span class="leader-rank">${index + 1}</span><span class="leader-avatar">${row.game.icon}</span>${row.game.title}</span>
      <span>${row.levels}</span><span>⭐ ${row.stars}</span><span class="leader-score">${row.score}</span>
    </div>`).join("") : `<div class="empty-state"><span>🏁</span><h2>Your scores will show up here</h2><p>Finish a game to add your first local high score.</p></div>`;
}

function navigate(view) {
  const target = $(`#view-${view}`);
  if (!target) return;
  $$(".view").forEach(section => section.classList.toggle("active", section === target));
  $$(".nav-link").forEach(button => button.classList.toggle("active", button.dataset.view === view));
  if (view === "library") renderLibrary();
  if (view === "dashboard" || view === "achievements" || view === "leaderboard") renderDashboard();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showToast(message, type = "") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  $("#toast-region").append(toast);
  window.setTimeout(() => toast.remove(), 3400);
}

let achievementAudio;
function playAchievementSound() {
  try {
    achievementAudio ||= new AudioContext();
    [780, 1040].forEach((frequency, index) => {
      window.setTimeout(() => {
        const oscillator = achievementAudio.createOscillator();
        const gain = achievementAudio.createGain();
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(.07, achievementAudio.currentTime);
        gain.gain.exponentialRampToValueAtTime(.001, achievementAudio.currentTime + .14);
        oscillator.connect(gain);
        gain.connect(achievementAudio.destination);
        oscillator.start();
        oscillator.stop(achievementAudio.currentTime + .14);
      }, index * 110);
    });
  } catch (error) {
    console.warn("Achievement sound is unavailable.", error);
  }
}

function celebrate() {
  const colors = ["#ff7468", "#ffd35d", "#8bd5b5", "#b9a7f3", "#f4a7b6", "#78b7e5"];
  const layer = $("#confetti-layer");
  for (let i = 0; i < 55; i += 1) {
    const bit = document.createElement("i");
    bit.className = "confetti-bit";
    bit.style.left = `${Math.random() * 100}%`;
    bit.style.backgroundColor = colors[i % colors.length];
    bit.style.setProperty("--drift", `${Math.round(Math.random() * 170 - 85)}px`);
    bit.style.animationDelay = `${Math.random() * .7}s`;
    layer.append(bit);
    window.setTimeout(() => bit.remove(), 3300);
  }
}

function refreshAfterGame(game, result) {
  const before = new Set(getProfile().badges);
  const p = recordGame(game, result.score, result.stars, result.extraXp || 0);
  badges.forEach(badge => {
    if (!p.badges.includes(badge.id) && badge.test(p)) {
      p.badges.push(badge.id);
      showToast(`🏅 Badge unlocked: ${badge.name}!`, "badge-toast");
      if (p.sound) playAchievementSound();
    }
  });
  if (p.badges.length !== before.size) {
    try { localStorage.setItem("playpatch.save.v1", JSON.stringify(p)); }
    catch (error) { console.error("Could not save unlocked badges.", error); }
  }
  updateBestScore(game.id, result.score);
  renderDashboard();
  if (p.dailyBonus) showToast("☀️ Daily challenge complete: +25 bonus XP!", "badge-toast");
}

function openGame(gameId) {
  const game = games.find(item => item.id === gameId);
  if (!game) return;
  lastFocused = document.activeElement;
  $("#game-icon").textContent = game.icon;
  $("#game-title").textContent = game.title;
  $("#game-subtitle").textContent = `${game.category} · ${game.difficulty}`;
  $("#game-content").innerHTML = "";
  $("#game-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
  if (game.link) {
    window.location.href = game.link;
    return;
  }
}

function closeGame() {
  if ($("#game-modal").classList.contains("hidden")) return;
  if (currentGameCleanup) currentGameCleanup();
  currentGameCleanup = null;
  $("#game-modal").classList.add("hidden");
  document.body.style.overflow = "";
  if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
}

function askNickname() {
  const answer = window.prompt("What should we call you? (Up to 16 characters)", getProfile().nickname);
  if (answer === null) return;
  if (!setNickname(answer)) {
    showToast("Your name needs at least one letter.");
    return;
  }
  renderDashboard();
}

function toggleSound() {
  setSound(!getProfile().sound);
  renderDashboard();
}

document.addEventListener("click", event => {
  const viewButton = event.target.closest("[data-view]");
  const playButton = event.target.closest("[data-play]");
  const actionButton = event.target.closest("[data-action]");
  const categoryButton = event.target.closest("[data-category]");
  if (viewButton) navigate(viewButton.dataset.view);
  if (playButton) openGame(playButton.dataset.play);
  if (categoryButton) {
    activeCategory = categoryButton.dataset.category;
    renderCategoryFilters();
    renderLibrary();
  }
  if (actionButton) {
    const action = actionButton.dataset.action;
    if (action === "browse-games") navigate("library");
    if (action === "edit-name") askNickname();
    if (action === "daily-challenge") {
      if (getProfile().dailyClaim === new Date().toISOString().slice(0, 10)) {
        showToast("☀️ You’ve already finished today’s challenge. See you tomorrow!");
      } else {
        window.location.href = "./memory-match/index.html";
      }
    }
  }
});

$("#game-search").addEventListener("input", renderLibrary);
$("#difficulty-filter").addEventListener("change", renderLibrary);
$("#leaderboard-sort").addEventListener("change", renderLeaderboard);
$("#profile-button").addEventListener("click", askNickname);
$("#sound-toggle").addEventListener("click", toggleSound);
$("#modal-sound").addEventListener("click", toggleSound);
$("#close-game").addEventListener("click", closeGame);
$("#game-modal").addEventListener("click", event => { if (event.target === $("#game-modal")) closeGame(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeGame(); });

renderFeatured();
renderCategoryFilters();
renderLibrary();
renderDashboard();
