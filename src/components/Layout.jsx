import { useEffect, useRef, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { getProfile } from "../storage/profile";

const HIT_COUNT_KEY = "playpatch.local-hit-count.v1";

function getHitCount() {
  try {
    const savedCount = Number(localStorage.getItem(HIT_COUNT_KEY));
    return Number.isSafeInteger(savedCount) && savedCount >= 0 ? savedCount : 0;
  } catch (error) {
    console.error("Could not read the local hit counter.", error);
    return 0;
  }
}

export default function Layout({ children }) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [profile, setProfile] = useState(getProfile);
  const [hitCount, setHitCount] = useState(getHitCount);
  const lastCountedPage = useRef("");

  useEffect(() => {
    const updateProfile = () => setProfile(getProfile());
    window.addEventListener("playpatch-profile-update", updateProfile);
    return () => window.removeEventListener("playpatch-profile-update", updateProfile);
  }, []);

  useEffect(() => {
    const page = `${location.pathname}${location.search}${location.hash}`;
    if (lastCountedPage.current === page) return;
    lastCountedPage.current = page;

    try {
      const savedCount = Number(localStorage.getItem(HIT_COUNT_KEY));
      const nextCount = (Number.isSafeInteger(savedCount) && savedCount >= 0 ? savedCount : 0) + 1;
      localStorage.setItem(HIT_COUNT_KEY, String(nextCount));
      setHitCount(nextCount);
    } catch (error) {
      console.error("Could not update the local hit counter.", error);
      setHitCount(count => count + 1);
    }
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    const syncHitCount = event => {
      if (event.key !== HIT_COUNT_KEY) return;
      const nextCount = Number(event.newValue);
      setHitCount(Number.isSafeInteger(nextCount) && nextCount >= 0 ? nextCount : 0);
    };
    window.addEventListener("storage", syncHitCount);
    return () => window.removeEventListener("storage", syncHitCount);
  }, []);

  const nav = [
    ["/", "Home"],
    ["/games", "Games"],
    ["/achievements", "Badges"],
    ["/daily", "Daily"],
    ["/parent", "Grown-ups"],
    ["/progress", "Progress"],
    ["/rewards", "Rewards"],
    ["/learning-path", "Learning Path"],
    ["/settings", "Theme"],
    ["/offline", "Offline"],
    ["/leaderboard", "Leaderboard"],
  ];
  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to learning</a>
      <header className="navbar">
        <Link className="brand" to="/" aria-label="PlayPatch home">
          <span className="brand-flower">✿</span><strong>playpatch<span>.</span></strong>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          {nav.map(([path, label]) => <NavLink key={path} to={path} end={path === "/"}>{label}</NavLink>)}
        </nav>
        <div className="nav-actions">
          <button className="round-button" onClick={toggleTheme} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}>
            {theme === "light" ? "🌙" : "☀️"}
          </button>
          <span className="hit-counter" title="Visits counted on this browser" aria-label={`${hitCount} visits counted on this browser`}>
            <span aria-hidden="true">👣</span><strong>{hitCount.toLocaleString()}</strong><small>hits</small>
          </span>
          <span className="mini-profile">🦊 <strong>{profile.nickname}</strong></span>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer><strong>playpatch.</strong><span>Little steps. Big discoveries.</span></footer>
    </div>
  );
}
