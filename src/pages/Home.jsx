import { Link } from "react-router-dom";
import { categories, games } from "../data/games";
import { getProfile } from "../storage/profile";

export default function Home() {
  const profile = getProfile();
  return (
    <div className="home">
      <section className="hero-card">
        <div>
          <span className="eyebrow">A HAPPY PLACE TO LEARN</span>
          <h1>Learn, laugh<br />and <em>grow!</em></h1>
          <p>Little games for big growing minds.</p>
          <div className="hero-actions">
            <Link className="primary-button" to="/games">Let’s play <span>→</span></Link>
            <Link className="soft-button" to="/daily">Today’s star ✨</Link>
          </div>
        </div>
        <div className="hero-mascot" aria-label="Happy animal friends">
          <span className="sun">☀️</span><span className="fox">🦊</span>
          <span className="bear">🐻</span><span className="bunny">🐰</span>
        </div>
      </section>
      <section className="welcome-strip">
        <span>👋</span><div><strong>Hi, {profile.nickname}!</strong><small>What will you discover today?</small></div>
        <div className="streak">🔥 <strong>{profile.streak || 0}</strong> day streak</div>
      </section>
      <section>
        <div className="section-title"><div><span className="eyebrow">PICK A WORLD</span><h2>Learning gardens</h2></div><Link to="/games">All games →</Link></div>
        <div className="category-grid">
          {categories.map(category => (
            <Link className={`category-card category-${category.id}`} key={category.id} to={`/games?category=${encodeURIComponent(category.id)}`}>
              <span className="category-icon">{category.icon}</span>
              <strong>{category.name}</strong>
              <small>10 little games</small>
            </Link>
          ))}
        </div>
      </section>
      <section className="home-bottom">
        <article className="daily-card"><span className="eyebrow">DAILY MAGIC</span><h2>Today’s activity</h2><p>Play one game and collect a happy star.</p><Link className="dark-button" to="/daily">Start activity →</Link></article>
        <article className="little-wins"><span className="eyebrow">MY LITTLE WINS</span><h2>Growing well!</h2><div><span>⚡</span><strong>{profile.xp}</strong><small>XP</small></div><div><span>⭐</span><strong>{profile.stars}</strong><small>Stars</small></div><div><span>🪙</span><strong>{profile.coins}</strong><small>Coins</small></div></article>
      </section>
    </div>
  );
}
