export const games = [
  { id: "memory", title: "Memory Match", icon: "🧠", description: "Find the matching pairs and give your memory a workout.", category: "Brain", difficulty: "Easy", color: "lavender", decoration: "✦", duration: "2–4 min", link: "./memory-match/index.html" },
  { id: "math", title: "Math Challenge", icon: "🔢", description: "Solve playful number puzzles and become a math whiz.", category: "Math", difficulty: "Medium", color: "yellow", decoration: "+", duration: "2–3 min", link: "./math-challenge/index.html" },
  { id: "words", title: "Word Builder", icon: "🔤", description: "Untangle mixed-up letters to discover a secret word.", category: "Words", difficulty: "Easy", color: "mint", decoration: "Aa", duration: "2–3 min", link: "./word-builder/index.html" },
  { id: "color", title: "Color Catch", icon: "🎨", description: "Catch the colorful targets before they zoom away.", category: "Arcade", difficulty: "Medium", color: "pink", decoration: "●", duration: "1 min", link: "./color-catch/index.html" },
  { id: "puzzle", title: "Number Puzzle", icon: "🧩", description: "Put the numbers in order to solve the sliding puzzle.", category: "Brain", difficulty: "Hard", color: "blue", decoration: "↗", duration: "2–5 min", link: "./number-puzzle/index.html" },
  { id: "animals", title: "Animal Quiz", icon: "🦁", description: "Meet amazing animals and learn something new.", category: "Nature", difficulty: "Easy", color: "orange", decoration: "♥", duration: "2 min", link: "./animal-quiz/index.html" },
  { id: "tictactoe", title: "Tic Tac Toe", icon: "⭕", description: "Challenge a friend or outsmart a clever computer.", category: "Arcade", difficulty: "Medium", color: "lavender", decoration: "×", duration: "1–3 min", link: "./tic-tac-toe/index.html" },
];

export const badges = [
  { id: "first-game", name: "First Steps", icon: "👟", tier: "Bronze", description: "Finish your very first game.", test: p => p.completed >= 1 },
  { id: "curious-mind", name: "Curious Mind", icon: "🧠", tier: "Bronze", description: "Try three different games.", test: p => p.gamesPlayed.length >= 3 },
  { id: "star-collector", name: "Star Collector", icon: "⭐", tier: "Silver", description: "Collect 10 stars from your games.", test: p => p.stars >= 10 },
  { id: "game-garden", name: "Garden Explorer", icon: "🌷", tier: "Silver", description: "Play every game in the garden.", test: p => p.gamesPlayed.length >= games.length },
  { id: "high-five", name: "High Five!", icon: "🙌", tier: "Gold", description: "Finish five games.", test: p => p.completed >= 5 },
  { id: "bright-spark", name: "Bright Spark", icon: "💡", tier: "Gold", description: "Earn 500 experience points.", test: p => p.xp >= 500 },
  { id: "streak-star", name: "Streak Star", icon: "🔥", tier: "Platinum", description: "Play on three different days in a row.", test: p => p.streak >= 3 },
  { id: "super-player", name: "Super Player", icon: "🏆", tier: "Platinum", description: "Finish 20 games. You're amazing!", test: p => p.completed >= 20 },
];

export const animals = [
  { emoji: "🦒", name: "giraffe", fact: "A giraffe's tongue can be around 45 cm long!" },
  { emoji: "🐙", name: "octopus", fact: "An octopus has three hearts and blue blood." },
  { emoji: "🐧", name: "penguin", fact: "Penguins use their wings like flippers to swim." },
  { emoji: "🐘", name: "elephant", fact: "An elephant can use its trunk to smell, breathe, and pick things up." },
  { emoji: "🦋", name: "butterfly", fact: "Butterflies taste with their feet!" },
  { emoji: "🦥", name: "sloth", fact: "Sloths can hold their breath underwater for a long time." },
  { emoji: "🐬", name: "dolphin", fact: "Dolphins use special clicks and whistles to communicate." },
  { emoji: "🦉", name: "owl", fact: "Owls can turn their heads up to about 270 degrees." },
];

export const words = [
  { word: "PLANET", hint: "A big round home for us in space." },
  { word: "GARDEN", hint: "A place where flowers and vegetables grow." },
  { word: "ROCKET", hint: "A speedy ride that can fly into space." },
  { word: "JUNGLE", hint: "A warm, leafy home for many wild animals." },
  { word: "PUZZLE", hint: "A fun brain teaser made of pieces or clues." },
  { word: "MONKEY", hint: "A clever animal that loves to climb." },
  { word: "RAINBOW", hint: "Colorful stripes that can appear after rain." },
  { word: "DOLPHIN", hint: "A friendly sea mammal that loves to leap." },
  { word: "FLOWER", hint: "A colorful part of a plant that can smell sweet." },
];

export const mathPrompts = {
  Easy: ["+", "-"],
  Medium: ["+", "-", "×"],
  Hard: ["+", "-", "×", "÷"],
};
