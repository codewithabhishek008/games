import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { getProfile } from "../storage/profile";

export default function Layout({ children }) {
  const { theme, toggleTheme } = useTheme();
  const [profile, setProfile] = useState(getProfile);
  useEffect(() => {
    const updateProfile = () => setProfile(getProfile());
    window.addEventListener("playpatch-profile-update", updateProfile);
    return () => window.removeEventListener("playpatch-profile-update", updateProfile);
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
          <span className="mini-profile">🦊 <strong>{profile.nickname}</strong></span>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer><strong>playpatch.</strong><span>Little steps. Big discoveries.</span></footer>
    </div>
  );
}
