import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Games from "./pages/Games";
import { Achievements, Daily, ParentDashboard, Progress, Rewards, LearningPath, Settings, Offline, Leaderboard } from "./pages/OtherPages";

const GamePlay = lazy(() => import("./pages/GamePlay"));
const ClassicTicTacToe = lazy(() => import("./pages/ClassicTicTacToe"));

export default function App() {
  return (
    <Layout>
      <Suspense fallback={<div className="loading">Waking up the game garden… 🌼</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/games" element={<Games />} />
          <Route path="/play/:slug" element={<GamePlay />} />
          <Route path="/classic/tic-tac-toe" element={<ClassicTicTacToe />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/daily" element={<Daily />} />
          <Route path="/parent" element={<ParentDashboard />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/rewards" element={<Rewards />} />
          <Route path="/learning-path" element={<LearningPath />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/offline" element={<Offline />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
