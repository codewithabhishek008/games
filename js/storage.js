const STORAGE_KEY = "playpatch.save.v1";
const today = () => new Date().toISOString().slice(0, 10);
const emptyProfile = () => ({
  nickname: "Sunny", xp: 0, stars: 0, completed: 0, gamesPlayed: [], history: [],
  badges: [], streak: 0, lastPlayed: "", dailyClaim: "", sound: true,
  scores: { memory: 0, math: 0, words: 0, color: 0, puzzle: 0, animals: 0 },
});

function readProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProfile();
    const saved = JSON.parse(raw);
    const base = emptyProfile();
    return {
      ...base, ...saved,
      gamesPlayed: Array.isArray(saved.gamesPlayed) ? saved.gamesPlayed : [],
      history: Array.isArray(saved.history) ? saved.history : [],
      badges: Array.isArray(saved.badges) ? saved.badges : [],
      scores: { ...base.scores, ...(saved.scores || {}) },
    };
  } catch (error) {
    console.error("Could not read PlayPatch progress from local storage.", error);
    return emptyProfile();
  }
}

let profile = readProfile();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.error("Could not save PlayPatch progress to local storage.", error);
  }
}

export function getProfile() { return profile; }
export function setNickname(name) {
  const cleaned = name.trim().replace(/\s+/g, " ").slice(0, 16);
  if (!cleaned) return false;
  profile.nickname = cleaned;
  save();
  return true;
}
export function setSound(enabled) { profile.sound = enabled; save(); }
export function updateBestScore(gameId, score) {
  profile.scores[gameId] = Math.max(profile.scores[gameId] || 0, Math.round(score));
  save();
}

export function recordGame(game, score, stars, extraXp = 0) {
  const now = new Date();
  const date = today();
  const yesterday = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);
  const dailyBonus = profile.dailyClaim === date ? 0 : 25;
  profile.streak = profile.lastPlayed === date ? profile.streak : profile.lastPlayed === yesterday ? profile.streak + 1 : 1;
  profile.lastPlayed = date;
  profile.dailyClaim = date;
  profile.completed += 1;
  profile.xp += Math.max(0, Math.round(score)) + extraXp + dailyBonus;
  profile.stars += stars;
  if (!profile.gamesPlayed.includes(game.id)) profile.gamesPlayed.push(game.id);
  profile.history.unshift({ gameId: game.id, title: game.title, icon: game.icon, score: Math.round(score), stars, date });
  profile.history = profile.history.slice(0, 30);
  profile.scores[game.id] = Math.max(profile.scores[game.id] || 0, Math.round(score));
  save();
  return { ...profile, dailyBonus };
}

