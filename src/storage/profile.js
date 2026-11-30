const PROFILE_KEY = "playpatch.save.v1";
const emptyProfile = () => ({
  nickname: "Sunny", xp: 0, stars: 0, coins: 0, completed: 0,
  gamesPlayed: [], history: [], badges: [], streak: 0, lastPlayed: "",
  dailyClaim: "", sound: true, timePlayedMinutes: 0, scores: {},
});

export function getProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY)) || {};
    const profile = { ...emptyProfile(), ...saved };
    profile.gamesPlayed = Array.isArray(profile.gamesPlayed) ? profile.gamesPlayed : [];
    profile.history = Array.isArray(profile.history) ? profile.history : [];
    profile.badges = Array.isArray(profile.badges) ? profile.badges : [];
    profile.scores = profile.scores && typeof profile.scores === "object" ? profile.scores : {};
    return profile;
  }
  catch (error) { console.error("Could not read PlayPatch profile.", error); return emptyProfile(); }
}

export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event("playpatch-profile-update"));
  return profile;
}

export function setNickname(nickname) {
  const profile = getProfile();
  profile.nickname = nickname.trim().slice(0, 16) || "Sunny";
  saveProfile(profile);
  return profile;
}

export function completeGame(game, result) {
  const profile = getProfile();
  const date = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  profile.streak = profile.lastPlayed === date ? profile.streak :
    profile.lastPlayed === yesterday ? profile.streak + 1 : 1;
  profile.lastPlayed = date;
  profile.completed += 1;
  profile.xp += result.score;
  profile.stars += result.stars;
  profile.coins += result.coins || result.stars * 2;
  profile.timePlayedMinutes += 1;
  profile.gamesPlayed = Array.isArray(profile.gamesPlayed) ? profile.gamesPlayed : [];
  if (!profile.gamesPlayed.includes(game.id)) profile.gamesPlayed.push(game.id);
  profile.history = Array.isArray(profile.history) ? profile.history : [];
  profile.history.unshift({
    gameId: game.id, title: game.name, category: game.category,
    icon: game.icon, score: result.score, stars: result.stars, date,
  });
  profile.history = profile.history.slice(0, 100);
  profile.scores = profile.scores || {};
  profile.scores[game.id] = Math.max(profile.scores[game.id] || 0, result.score);
  saveProfile(profile);
  return profile;
}
