import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { games } from "../data/games";
import { completeGame } from "../storage/profile";

const sets = {
  color: [["red","❤️","Crimson"],["blue","💧","Sky"],["yellow","⭐","Sun"],["green","🍀","Leaf"]],
  shape: [["circle","🔴","Circle"],["square","🟦","Square"],["triangle","🔺","Triangle"],["star","⭐","Star"]],
  number: [["1","🐝","One"],["2","🐟","Two"],["3","🐸","Three"],["4","🦋","Four"]],
  alphabet: [["A","🍎","Apple"],["B","🐻","Bear"],["C","🐱","Cat"],["D","🐶","Dog"]],
  animal: [["lion","🦁","Lion"],["fox","🦊","Fox"],["panda","🐼","Panda"],["frog","🐸","Frog"]],
  food: [["apple","🍎","Apple"],["banana","🍌","Banana"],["carrot","🥕","Carrot"],["grapes","🍇","Grapes"]],
  vehicle: [["car","🚗","Car"],["train","🚂","Train"],["boat","⛵","Boat"],["plane","✈️","Plane"]],
  memory: [["moon","🌙","Moon"],["heart","❤️","Heart"],["flower","🌸","Flower"],["ball","⚽","Ball"]],
  puzzle: [["sun","☀️","Sun"],["house","🏠","House"],["rainbow","🌈","Rainbow"],["boat","⛵","Boat"]],
  logic: [["big","🐘","Big"],["small","🐜","Small"],["first","1️⃣","First"],["last","🏁","Last"]],
};

export default function GamePlay() {
  const { slug } = useParams();
  const game = games.find(item => item.slug === slug) || games[0];
  const items = sets[game.categoryId] || sets.memory;
  const gameNumber = Number(game.id.split("-").at(-1)) || 1;
  const template = (gameNumber - 1) % 5;
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [finished, setFinished] = useState(false);
  const [memoryVisible, setMemoryVisible] = useState(template === 2);
  const [unlockedBadges, setUnlockedBadges] = useState([]);
  const [streakReward, setStreakReward] = useState(0);
  const startedAt = useRef(Date.now());
  const target = items[round % items.length];
  const distractors = useMemo(() => {
    const others = items.filter(item => item !== target);
    return others;
  }, [target, items]);
  const memorySequence = useMemo(
    () => Array.from({ length: 3 }, (_, index) => items[(round + index) % items.length]),
    [round, items],
  );
  const oddItem = ["odd-object", "🧸", "Teddy"];
  const choices = useMemo(() => {
    if (template === 1) {
      const count = (round % 4) + 1;
      return [1, 2, 3, 4]
        .map(value => ({ key: `count-${value}`, icon: "🔢", label: String(value), answer: value === count }));
    }
    if (template === 2) {
      const distractorItems = distractors.slice(0, 3);
      return [...distractorItems, target].map(item => ({ key: item[0], icon: item[1], label: item[2], answer: item[0] === target[0] }));
    }
    if (template === 3) {
      const nextItem = items[(round + 3) % items.length];
      return [...items.filter(item => item[0] !== nextItem[0]).slice(0, 3), nextItem]
        .map(item => ({ key: item[0], icon: item[1], label: item[2], answer: item[0] === nextItem[0] }));
    }
    if (template === 4) {
      return [...distractors.slice(0, 2), target, ["odd-object", "🧸", "Teddy"]]
        .map(item => ({ key: item[0], icon: item[1], label: item[2], answer: item[0] === "odd-object" }));
    }
    return [...distractors.slice(0, 3), target].map(item => ({ key: item[0], icon: item[1], label: item[2], answer: item[0] === target[0] }));
  }, [template, round, distractors, target, items, oddItem]);
  const correctCount = Math.floor(score / 20);
  const prompt = template === 1
    ? "Count the pictures"
    : template === 2 ? (memoryVisible ? "Remember these!" : "Which one did you see?")
      : template === 3 ? "What comes next?"
        : template === 4 ? "Find the different one" : "Find the match";

  useEffect(() => {
    setSelected(null);
    if (template === 2) {
      setMemoryVisible(true);
      const timeout = window.setTimeout(() => setMemoryVisible(false), 1200);
      return () => window.clearTimeout(timeout);
    }
    setMemoryVisible(true);
    return undefined;
  }, [round, template]);

  function choose(option) {
    if (selected) return;
    setSelected(option);
    if (option.answer) setScore(value => value + 20);
  }

  function nextRound() {
    if (round >= 4) {
      const finalScore = score + (selected?.answer ? 20 : 0);
      const correct = correctCount + (selected?.answer ? 1 : 0);
      const stars = correct >= 4 ? 3 : correct >= 2 ? 2 : 1;
      const progress = completeGame(game, {
        score: finalScore,
        stars,
        minutesPlayed: Math.ceil((Date.now() - startedAt.current) / 60000),
      });
      setUnlockedBadges(progress.newBadges);
      setStreakReward(progress.streakReward);
      setScore(finalScore);
      setFinished(true);
    } else {
      setRound(value => value + 1);
    }
  }

  function replay() {
    setRound(0);
    setScore(0);
    setSelected(null);
    setFinished(false);
    setUnlockedBadges([]);
    setStreakReward(0);
    startedAt.current = Date.now();
  }

  if (finished) {
    const stars = correctCount >= 4 ? 3 : correctCount >= 2 ? 2 : 1;
    return <div className="game-page"><Link className="back-link" to="/games">← Games</Link><section className="finish-card"><span className="finish-mascot">🏆</span><h1>Lovely work!</h1><p>You practiced {game.name}.</p><div className="finish-stars">{"⭐".repeat(stars)}</div><p>+{score} XP · +{stars * 2 + streakReward} coins</p>{unlockedBadges.length > 0 && <p className="badge-unlock">🏅 New badge unlocked!</p>}<button className="primary-button" onClick={replay}>Play again</button></section></div>;
  }

  return (
    <div className="game-page">
      <Link className="back-link" to="/games">← Games</Link>
      <div className="play-heading"><span className="game-symbol">{game.icon}</span><div><span className="eyebrow">{game.category}</span><h1>{game.name}</h1></div><span className="round-count">{round + 1} / 5</span></div>
      <section className="activity-card" aria-live="polite">
        <p className="voice-label">
          {prompt}
          <button className="speak-button" onClick={() => {
            if ("speechSynthesis" in window) {
              window.speechSynthesis.cancel();
              window.speechSynthesis.speak(new SpeechSynthesisUtterance(`${prompt}. ${game.name}`));
            }
          }} aria-label={`Hear ${game.name}`}>🔈</button>
        </p>
        <div className={`target-picture ${template === 2 && !memoryVisible ? "memory-hidden" : ""}`} aria-label={target[2]}>
          {template === 1
            ? Array.from({ length: (round % 4) + 1 }, () => target[1]).join(" ")
            : template === 2
              ? memoryVisible ? memorySequence.map(item => item[1]).join(" ") : "❔ ❔ ❔"
              : template === 3
                ? `${items[round % items.length][1]} ${items[(round + 1) % items.length][1]} ${items[(round + 2) % items.length][1]}`
                : template === 4 ? "🧐" : target[1]}
        </div>
        <div className="answer-options">
          {choices.map(option => <button
            key={option.key}
            className={`answer-button ${selected ? (option.answer ? "correct" : option === selected ? "wrong" : "") : ""}`}
            onClick={() => choose(option)}
            aria-label={option.label}
            disabled={template === 2 && memoryVisible}
          >{option.icon}<small>{option.label}</small></button>)}
        </div>
        {selected && <button className="primary-button next-button" onClick={nextRound}>{round === 4 ? "Finish" : "Next"} →</button>}
      </section>
    </div>
  );
}
