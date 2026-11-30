import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { categories, classicGames, games } from "../data/games";

export default function Games() {
  const [params] = useSearchParams();
  const initial = params.get("category") || "all";
  const [category, setCategory] = useState(initial);
  const [query, setQuery] = useState("");
  useEffect(() => setCategory(initial), [initial]);
  const filtered = useMemo(() => games.filter(game =>
    (category === "all" || game.categoryId === category) &&
    game.name.toLowerCase().includes(query.toLowerCase()),
  ), [category, query]);

  return (
    <div className="page">
      <div className="page-heading"><div><span className="eyebrow">YOUR NEXT ADVENTURE</span><h1>The game garden <span>🌼</span></h1></div><span className="heading-mascot">🐰</span></div>
      <section className="classic-shelf">
        <div className="section-title"><div><span className="eyebrow">ALSO IN THE GARDEN</span><h2>Classic games</h2></div></div>
        <div className="classic-grid">{classicGames.map(game => game.id === "tic-tac-toe"
          ? <Link key={game.id} to="/classic/tic-tac-toe"><span>{game.icon}</span><strong>{game.name}</strong><b>Play →</b></Link>
          : <a key={game.id} href={`./${game.path}`}><span>{game.icon}</span><strong>{game.name}</strong><b>Play →</b></a>)}</div>
      </section>
      <div className="library-tools">
        <label className="search"><span>⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a little game..." aria-label="Search games" /></label>
        <div className="category-pills" aria-label="Filter games">
          <button className={category === "all" ? "active" : ""} onClick={() => setCategory("all")}>All</button>
          {categories.map(item => <button key={item.id} className={category === item.id ? "active" : ""} onClick={() => setCategory(item.id)}>{item.icon} {item.name}</button>)}
        </div>
      </div>
      <p className="result-count">{filtered.length} games ready to play</p>
      <div className="game-grid">
        {filtered.map(game => <article className={`game-card category-${game.categoryId}`} key={game.id}>
          <div className="game-art"><span>{game.icon}</span><b>{game.categoryId === "number" ? "123" : "✦"}</b></div>
          <div className="game-card-copy"><div><h3>{game.name}</h3><span className="difficulty">{game.difficulty}</span></div><p>{game.category}</p><Link to={`/play/${game.slug}`} aria-label={`Play ${game.name}`}>Play <span>→</span></Link></div>
        </article>)}
      </div>
    </div>
  );
}
