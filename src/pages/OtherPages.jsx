import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { categories, games } from "../data/games";
import { getProfile, saveProfile, setNickname } from "../storage/profile";
import { useTheme } from "../context/ThemeContext";

export function Achievements() {
  const profile = getProfile();
  const categoriesPlayed = categories.filter(category =>
    profile.gamesPlayed.some(id => id.startsWith(category.id)),
  ).length;
  const badges = [
    ["First Steps","👟","Finish your first game","Bronze",profile.completed >= 1],
    ["Curious Mind","🧠","Try three different games","Bronze",profile.gamesPlayed.length >= 3],
    ["Star Collector","⭐","Collect 10 stars","Silver",profile.stars >= 10],
    ["Garden Explorer","🌷","Try six games or explore every category","Silver",profile.gamesPlayed.length >= 6 || categoriesPlayed >= categories.length],
    ["High Five","🙌","Finish five games","Gold",profile.completed >= 5],
    ["Bright Spark","💡","Earn 500 XP","Gold",profile.xp >= 500],
    ["Streak Star","🔥","Play three days in a row","Platinum",profile.streak >= 3],
    ["Super Learner","🏆","Finish 20 games","Platinum",profile.completed >= 20],
  ];
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">CELEBRATE EVERY STEP</span><h1>Badge garden <span>🏆</span></h1></div><strong>{badges.filter(([, , , , unlocked])=>unlocked).length} / {badges.length} unlocked</strong></div><div className="badge-grid">{badges.map(([name,icon,description,tier,unlocked])=><article className={`badge-card ${unlocked?"unlocked":""}`} key={name}><span>{icon}</span><strong>{name}</strong><p>{description}</p><small>{tier}{unlocked?" · Unlocked":""}</small></article>)}</div></div>;
}

export function Daily() {
  const date = new Date().toISOString().slice(0,10);
  const [claimed, setClaimed] = useState(getProfile().dailyClaim === date);
  const completeDaily = () => {
    if (claimed) return;
    const profile = getProfile();
    profile.dailyClaim = new Date().toISOString().slice(0,10);
    profile.coins += 10;
    profile.xp += 25;
    saveProfile(profile);
    setClaimed(true);
  };
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">A LITTLE DAILY MAGIC</span><h1>Today’s challenge <span>☀️</span></h1></div></div><section className="daily-feature"><span>🧩</span><div><h2>Find one happy match</h2><p>Choose any game and collect a little reward.</p></div><button className="primary-button" onClick={completeDaily}>{claimed?"Reward claimed":"Collect 25 XP"}</button></section></div>;
}

export function ParentDashboard() {
  const profile = getProfile();
  const [nickname,setName] = useState(profile.nickname);
  const categoriesDone = categories.filter(category =>
    profile.gamesPlayed?.some(id => id.startsWith(category.id)),
  ).length;
  const week = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - index));
    const key = day.toISOString().slice(0, 10);
    const count = (profile.history || []).filter(entry => entry.date === key).length;
    return { label: day.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 1), count };
  }), [profile.history]);
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">GROWN-UP VIEW</span><h1>Parent dashboard <span>🌱</span></h1></div></div>
    <div className="parent-stats"><article><strong>{profile.completed}</strong><span>Games played</span></article><article><strong>{categoriesDone}</strong><span>Categories tried</span></article><article><strong>{profile.timePlayedMinutes || 0} min</strong><span>Total play time</span></article><article><strong>{profile.streak || 0}</strong><span>Day streak</span></article></div>
    <div className="parent-columns"><section className="panel"><h2>Weekly progress</h2><p>{week.reduce((sum,day)=>sum+day.count,0)} games completed in the last seven days.</p><div className="week-bars">{week.map((day,index)=><span key={`${day.label}-${index}`}><i style={{height:`${Math.max(4,day.count*18)}px`}} /><small>{day.label}</small></span>)}</div></section><section className="panel"><h2>Learning recommendation</h2><p>{profile.gamesPlayed?.length ? "Keep mixing activities across colors, shapes and numbers." : "Start with Colors or Shapes for short, confidence-building sessions."}</p><label>Child name<input value={nickname} maxLength="16" onChange={event=>setName(event.target.value)} /></label><button className="primary-button" onClick={()=>setNickname(nickname)}>Save name</button></section></div>
    <section className="panel recent-panel"><h2>Recent learning activity</h2>{profile.history.length ? profile.history.slice(0,5).map((entry,index)=><div className="leader-row" key={`${entry.gameId}-${entry.date}-${index}`}><strong>{entry.icon} {entry.title}</strong><span>{entry.category || "Classic"}</span><b>{entry.stars} ⭐</b></div>) : <p>Recent games will appear here after the first activity.</p>}</section></div>;
}

export function Progress() {
  const profile = getProfile();
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">GROWTH JOURNEY</span><h1>Progress tracker <span>🌈</span></h1></div></div><div className="progress-grid">{categories.map(category=>{const count=(profile.gamesPlayed||[]).filter(id=>id.startsWith(category.id)).length;return <article key={category.id}><span>{category.icon}</span><div><strong>{category.name}</strong><div className="progress-track"><i style={{width:`${Math.min(100,count*10)}%`}} /></div><small>{count} / 10 explored</small></div></article>})}</div></div>;
}

export function Rewards() {
  const profile=getProfile();
  const level = Math.floor(profile.xp / 100) + 1;
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">TROPHY CABINET</span><h1>Rewards <span>🪙</span></h1></div></div><div className="reward-summary"><article><span>⭐</span><strong>{profile.stars}</strong><small>Stars</small></article><article><span>🪙</span><strong>{profile.coins}</strong><small>Coins</small></article><article><span>⚡</span><strong>{profile.xp}</strong><small>XP · Level {level}</small></article></div></div>;
}

export function LearningPath() {
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">ONE HAPPY STEP AT A TIME</span><h1>Learning path <span>🌳</span></h1></div></div><div className="learning-path">{categories.map((category,index)=><article key={category.id}><span>{index+1}</span><b>{category.icon}</b><div><strong>{category.name}</strong><p>{category.name==="Colors"?"Start noticing and naming colors.":"Practice and grow your confidence."}</p></div><Link to={`/games?category=${category.id}`}>Explore →</Link></article>)}</div></div>;
}

export function Settings() {
  const { theme,setTheme,highContrast,toggleHighContrast }=useTheme();
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">COMFORTABLE FOR EVERY CHILD</span><h1>Theme settings <span>🎨</span></h1></div></div><div className="settings-panel"><button className={theme==="light"?"active":""} onClick={()=>setTheme("light")}>☀️ <strong>Light</strong><small>Bright and pastel</small></button><button className={theme==="dark"?"active":""} onClick={()=>setTheme("dark")}>🌙 <strong>Dark</strong><small>Soft and eye-friendly</small></button><label className="contrast-toggle"><span><strong>High contrast</strong><small>Stronger text and borders</small></span><input type="checkbox" checked={highContrast} onChange={toggleHighContrast} /></label></div></div>;
}

export function Offline() {
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">PLAY ANYWHERE</span><h1>Offline play <span>☁️</span></h1></div></div><div className="offline-card"><span>📶</span><h2>Ready when you are</h2><p>Once this page has loaded, learning progress remains saved on this device with Local Storage. For GitHub Pages, use the browser while the site is available, or install it through the browser menu.</p><Link className="primary-button" to="/games">Choose a game →</Link></div></div>;
}

export function Leaderboard() {
  const profile=getProfile();
  const [sort,setSort]=useState("score");
  const rows=Object.entries(profile.scores||{}).map(([id,score])=>{
    const history=(profile.history||[]).filter(entry=>entry.gameId===id);
    const classicNames={memory:"Memory Match",math:"Math Challenge",words:"Word Builder",color:"Color Catch",puzzle:"Number Puzzle",animals:"Animal Quiz",tictactoe:"Tic Tac Toe"};
    return {name:games.find(game=>game.id===id)?.name||classicNames[id]||id,score,stars:history.reduce((sum,entry)=>sum+entry.stars,0),levels:history.length};
  }).sort((a,b)=>b[sort]-a[sort]).slice(0,10);
  return <div className="page"><div className="page-heading"><div><span className="eyebrow">YOUR BEST MOMENTS</span><h1>My leaderboard <span>🏁</span></h1></div><label className="sort-label">Sort by <select value={sort} onChange={event=>setSort(event.target.value)}><option value="score">Score</option><option value="stars">Stars</option><option value="levels">Levels</option></select></label></div><div className="leaderboard"><div className="leader-head"><span>Game</span><span>Rounds</span><span>Stars</span><span>Best score</span></div>{rows.length?rows.map((row,index)=><div className="leader-row" key={row.name}><strong>{index+1}. {row.name}</strong><span>{row.levels}</span><span>{row.stars} ⭐</span><b>{row.score}</b></div>):<p>Finish a game to add your first score.</p>}</div></div>;
}
