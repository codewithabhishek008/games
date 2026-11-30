import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { completeGame, getProfile, saveProfile } from "../storage/profile";
import "./ClassicTicTacToe.css";

const STORAGE_KEY = "playpatch.tictactoe.v1";
const GAME = { id: "tictactoe", name: "Tic Tac Toe", category: "Classic games", icon: "⭕" };
const CELL_LABELS = [
  "Top left", "Top center", "Top right",
  "Middle left", "Middle center", "Middle right",
  "Bottom left", "Bottom center", "Bottom right",
];
const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function getResult(board) {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return board.every(Boolean) ? { winner: "draw", line: [] } : null;
}

function emptyIndexes(board) {
  return board.flatMap((cell, index) => cell ? [] : [index]);
}

function findTacticalMove(board, player) {
  for (const index of emptyIndexes(board)) {
    const nextBoard = [...board];
    nextBoard[index] = player;
    if (getResult(nextBoard)?.winner === player) return index;
  }
  return null;
}

function minimax(board, maximizing, depth) {
  const result = getResult(board);
  if (result) {
    if (result.winner === "O") return 10 - depth;
    if (result.winner === "X") return depth - 10;
    return 0;
  }

  let best = maximizing ? -Infinity : Infinity;
  for (const index of emptyIndexes(board)) {
    board[index] = maximizing ? "O" : "X";
    const score = minimax(board, !maximizing, depth + 1);
    board[index] = "";
    best = maximizing ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

function chooseComputerMove(board, difficulty) {
  const available = emptyIndexes(board);
  if (difficulty === "easy") return available[Math.floor(Math.random() * available.length)];
  if (difficulty === "medium") {
    return findTacticalMove(board, "O")
      ?? findTacticalMove(board, "X")
      ?? available[Math.floor(Math.random() * available.length)];
  }

  let bestScore = -Infinity;
  let bestMove = available[0];
  for (const index of available) {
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

function loadScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      x: Number(saved?.x) || 0,
      o: Number(saved?.o) || 0,
      draw: Number(saved?.draw) || 0,
    };
  } catch (error) {
    console.error("Could not read Tic Tac Toe scores.", error);
    return { x: 0, o: 0, draw: 0 };
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function ClassicTicTacToe() {
  const [board, setBoard] = useState(() => Array(9).fill(""));
  const [currentPlayer, setCurrentPlayer] = useState("X");
  const [mode, setMode] = useState("computer");
  const [difficulty, setDifficulty] = useState("medium");
  const [scores, setScores] = useState(loadScores);
  const [sound, setSound] = useState(() => getProfile().sound);
  const [roundResult, setRoundResult] = useState(null);
  const [status, setStatus] = useState("You play ×. Choose a square!");
  const [moveCount, setMoveCount] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const audioContext = useRef(null);
  const startedAt = useRef(null);

  const gameOver = Boolean(roundResult);

  useEffect(() => {
    const updateSound = () => setSound(getProfile().sound);
    window.addEventListener("playpatch-profile-update", updateSound);
    return () => window.removeEventListener("playpatch-profile-update", updateSound);
  }, []);

  useEffect(() => {
    if (gameOver || moveCount === 0 || startedAt.current === null) return undefined;
    const interval = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAt.current) / 1000));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [gameOver, moveCount]);

  useEffect(() => {
    if (mode !== "computer" || currentPlayer !== "O" || gameOver) return undefined;
    setStatus("The computer is thinking...");
    const timeout = window.setTimeout(() => {
      const nextBoard = [...board];
      const move = chooseComputerMove(nextBoard, difficulty);
      if (move === undefined) return;
      nextBoard[move] = "O";
      setBoard(nextBoard);
      recordMove();
      const result = getResult(nextBoard);
      if (result) finishRound(result);
      else {
        setCurrentPlayer("X");
        setStatus("Your turn—choose a square!");
      }
    }, 430);
    return () => window.clearTimeout(timeout);
  }, [board, currentPlayer, difficulty, gameOver, mode]);

  function playTone(frequency, duration = 0.09) {
    if (!sound) return;
    try {
      audioContext.current ||= new AudioContext();
      if (audioContext.current.state === "suspended") audioContext.current.resume();
      const oscillator = audioContext.current.createOscillator();
      const gain = audioContext.current.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.07, audioContext.current.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioContext.current.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.current.destination);
      oscillator.start();
      oscillator.stop(audioContext.current.currentTime + duration);
    } catch (error) {
      console.warn("Sound effects are unavailable.", error);
    }
  }

  function finishRound(result) {
    setRoundResult(result);
    if (startedAt.current !== null) {
      setElapsedSeconds(Math.floor((Date.now() - startedAt.current) / 1000));
    }
    const scoreKey = result.winner === "draw" ? "draw" : result.winner.toLowerCase();
    const nextScores = { ...scores, [scoreKey]: scores[scoreKey] + 1 };
    setScores(nextScores);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextScores));
    } catch (error) {
      console.error("Could not save Tic Tac Toe scores.", error);
    }

    const won = result.winner === "X";
    const stars = result.winner === "draw" ? 1 : 3;
    const score = result.winner === "draw" ? 30 : 60;
    completeGame(GAME, {
      score,
      stars,
      minutesPlayed: startedAt.current ? Math.ceil((Date.now() - startedAt.current) / 60000) : 1,
    });
    setStatus(result.winner === "draw"
      ? "It’s a draw! That was close."
      : mode === "friend"
        ? `Player ${result.winner === "X" ? "1" : "2"} makes three in a row!`
        : won ? "You make three in a row!" : "The computer gets this one!");
    playTone(result.winner === "draw" ? 520 : 760, 0.16);
    if (result.winner !== "draw") window.setTimeout(() => playTone(980, 0.16), 130);
  }

  function recordMove() {
    if (startedAt.current === null) startedAt.current = Date.now();
    setMoveCount(count => count + 1);
    setElapsedSeconds(Math.floor((Date.now() - startedAt.current) / 1000));
  }

  function chooseCell(index) {
    if (gameOver || board[index] || (mode === "computer" && currentPlayer !== "X")) return;
    const nextBoard = [...board];
    nextBoard[index] = currentPlayer;
    setBoard(nextBoard);
    recordMove();
    playTone(currentPlayer === "X" ? 560 : 440);
    const result = getResult(nextBoard);
    if (result) {
      finishRound(result);
      return;
    }
    const nextPlayer = currentPlayer === "X" ? "O" : "X";
    setCurrentPlayer(nextPlayer);
    if (mode === "friend") setStatus(`Player ${nextPlayer === "X" ? "1" : "2"}'s turn—choose a square!`);
  }

  function resetRound(nextMode = mode) {
    setBoard(Array(9).fill(""));
    setCurrentPlayer("X");
    setRoundResult(null);
    setMoveCount(0);
    setElapsedSeconds(0);
    setStatus(nextMode === "computer" ? "You play ×. Choose a square!" : "Player 1 plays ×. Choose a square!");
    startedAt.current = null;
    playTone(480, 0.05);
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    resetRound(nextMode);
  }

  function toggleSound() {
    const profile = getProfile();
    saveProfile({ ...profile, sound: !profile.sound });
  }

  const turnText = gameOver
    ? roundResult.winner === "draw" ? "A great match" : mode === "friend"
      ? `Player ${roundResult.winner === "X" ? "1" : "2"} wins!`
      : roundResult.winner === "X" ? "You win!" : "Computer wins"
    : mode === "friend"
      ? `Player ${currentPlayer === "X" ? "1" : "2"}'s turn`
      : currentPlayer === "X" ? "Your turn" : "Computer's turn";

  return (
    <section className="classic-tictactoe" aria-labelledby="tictactoe-title">
      <Link className="back-link" to="/games">← Games</Link>
      <div className="ttt-heading">
        <div><span className="eyebrow">A CLASSIC LITTLE DUEL</span><h1 id="tictactoe-title">Tic Tac Toe</h1>
          <p>Three in a row wins! Play against the computer or share the board with a friend.</p></div>
        <button className="ttt-sound" type="button" onClick={toggleSound} aria-label={sound ? "Mute sounds" : "Turn on sounds"}>{sound ? "🔊" : "🔇"}</button>
      </div>

      <div className="ttt-layout">
        <aside className="ttt-controls">
          <div className="ttt-mode-picker" aria-label="Game mode">
            <button type="button" className={mode === "computer" ? "active" : ""} aria-pressed={mode === "computer"} onClick={() => changeMode("computer")}>🤖 <span>vs Computer</span></button>
            <button type="button" className={mode === "friend" ? "active" : ""} aria-pressed={mode === "friend"} onClick={() => changeMode("friend")}>👫 <span>2 Players</span></button>
          </div>
          {mode === "computer" && <label className="ttt-difficulty">Difficulty
            <select value={difficulty} onChange={event => { setDifficulty(event.target.value); resetRound(); }}>
              <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
            </select>
          </label>}
          <div className="ttt-scoreboard" aria-label="Scoreboard">
            <div><span>{mode === "computer" ? "You" : "Player 1"}</span><strong>{scores.x}</strong></div>
            <div><span>Draw</span><strong>{scores.draw}</strong></div>
            <div><span>{mode === "computer" ? "Computer" : "Player 2"}</span><strong>{scores.o}</strong></div>
          </div>
          <div className="ttt-round-stats" aria-label="Round stats">
            <div><span>Moves</span><strong>{moveCount}</strong></div>
            <div><span>Time</span><strong>{formatTime(elapsedSeconds)}</strong></div>
          </div>
          <button className="dark-button ttt-reset" type="button" onClick={() => resetRound()}>↻ Start a new round</button>
        </aside>

        <div className="ttt-board-section">
          <div className="ttt-turn" aria-live="polite"><span className={currentPlayer === "O" && !gameOver ? "o" : ""}>
            {gameOver ? roundResult.winner === "draw" ? "🤝" : roundResult.winner === "X" ? "×" : "○" : currentPlayer === "X" ? "×" : "○"}
          </span><strong>{turnText}</strong></div>
          <div className="ttt-board" role="grid" aria-label="Tic Tac Toe board">
            {board.map((player, index) => {
              const isWinningCell = roundResult?.line.includes(index);
              return <button
                key={index}
                className={`ttt-cell ${player ? player.toLowerCase() : ""} ${isWinningCell ? "winner" : ""}`}
                type="button"
                role="gridcell"
                aria-label={`${CELL_LABELS[index]}${player ? `, ${player}` : ""}`}
                disabled={Boolean(player) || gameOver || (mode === "computer" && currentPlayer !== "X")}
                onClick={() => chooseCell(index)}
              >{player === "X" ? "×" : player === "O" ? "○" : ""}</button>;
            })}
          </div>
          <p className="ttt-status" aria-live="polite">{status}</p>
        </div>
      </div>
    </section>
  );
}
