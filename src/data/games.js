const categoryData = [
  ["Colors", "🎨", "color", ["Color Match","Color Sorting","Rainbow Builder","Color Finder","Paint the Object","Color Balloon Pop","Color Memory","Color Hunt","Color Puzzle","Shade Matcher"]],
  ["Shapes", "🔷", "shape", ["Shape Match","Shape Puzzle","Shape Builder","Missing Shape","Shape Sorting","Shape Hunter","Shape Train","Geometry Play","Rotate Shape","Pattern Shape"]],
  ["Numbers", "🔢", "number", ["Count the Animals","Number Match","Number Train","Missing Number","Number Puzzle","Number Hunt","Balloon Counting","Number Builder","Number Memory","Number Adventure"]],
  ["Alphabet", "🔤", "alphabet", ["Letter Match","Alphabet Train","Missing Letter","Letter Puzzle","Alphabet Memory","Letter Tracing","Letter Builder","Letter Adventure","Letter Hunt","Alphabet Bridge"]],
  ["Animals", "🦁", "animal", ["Animal Match","Animal Sounds","Animal Memory","Baby Animal Match","Jungle Adventure","Farm Animals","Ocean Animals","Bird Finder","Animal Puzzle","Animal Sorting"]],
  ["Fruits & Vegetables", "🍎", "food", ["Fruit Match","Fruit Basket","Vegetable Garden","Fruit Puzzle","Healthy Food Sort","Fruit Hunt","Market Game","Fruit Memory","Vegetable Builder","Fruit Colors"]],
  ["Transportation", "🚗", "vehicle", ["Vehicle Match","Car Puzzle","Train Builder","Vehicle Sounds","Airport Adventure","Road Sort","Transportation Memory","Ship Puzzle","Wheel Match","Vehicle Hunt"]],
  ["Memory", "🧠", "memory", ["Card Match","Picture Memory","Object Recall","Sequence Memory","Memory Challenge","Animal Memory Pro","Shape Memory","Color Memory Pro","Neighborhood Memory","Memory Adventure"]],
  ["Puzzles", "🧩", "puzzle", ["Jigsaw Easy","Jigsaw Animals","Jigsaw Numbers","Jigsaw Alphabet","Picture Builder","Puzzle Adventure","Puzzle Farm","Puzzle Jungle","Puzzle Ocean","Puzzle Town"]],
  ["Logic", "💡", "logic", ["Find the Difference","Object Sorting","Complete the Pattern","Spot the Object","Match the Pair","Simple Maze","Path Finder","Picture Sequence","Easy Logic Puzzle","Pattern Builder","Smart Kid Challenge"]],
];

export const categories = categoryData.map(([name, icon, id]) => ({ name, icon, id }));
export const games = categoryData.flatMap(([category, icon, categoryId, names]) =>
  names.map((name, index) => ({
    id: `${categoryId}-${index + 1}`,
    slug: `${categoryId}-${index + 1}`,
    name,
    category,
    categoryId,
    icon,
    difficulty: index < 3 ? "Easy" : index < 7 ? "Growing" : "Explorer",
  })),
);

export const classicGames = [
  ["memory-match", "Memory Match", "🧠", "memory-match/index.html"],
  ["math-challenge", "Math Challenge", "🔢", "math-challenge/index.html"],
  ["word-builder", "Word Builder", "🔤", "word-builder/index.html"],
  ["color-catch", "Color Catch", "🎨", "color-catch/index.html"],
  ["number-puzzle", "Number Puzzle", "🧩", "number-puzzle/index.html"],
  ["animal-quiz", "Animal Quiz", "🦁", "animal-quiz/index.html"],
  ["tic-tac-toe", "Tic Tac Toe", "⭕", "tic-tac-toe/index.html"],
].map(([id, name, icon, path]) => ({ id, name, icon, path }));
