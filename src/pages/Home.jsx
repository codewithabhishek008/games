import { useState } from "react";
import { Link } from "react-router-dom";
import { categories } from "../data/games";
import { getProfile } from "../storage/profile";

const stories = [
  {
    id: "brave-bunny",
    titles: {
      en: "Benny’s Brave Little Hop",
      hi: "बेननी की बहादुर छोटी छलांग",
    },
    tag: "COURAGE",
    duration: "3 min",
    icon: "🐰",
    scene: "🌿",
    text: {
      en: [
      "Benny Bunny wanted to explore the path behind the meadow, but it looked long and a little scary.",
      "So Benny took one small hop, then another. With each hop, the path felt easier.",
      "At the end, Benny found a tiny rainbow and learned that brave hearts begin with small steps."
      ],
      hi: [
      "बेननी खरगोश मैदान के पीछे वाला रास्ता देखना चाहता था, लेकिन वह लंबा और थोड़ा डरावना लगता था।",
      "इसलिए बेननी ने एक छोटी छलांग लगाई, फिर दूसरी। हर छलांग के साथ रास्ता आसान लगता गया।",
      "आखिर में, बेननी को एक छोटी इंद्रधनुष मिली और उसने जाना कि साहसी दिल छोटी शुरुआत से बनते हैं।"
      ],
    },
  },
  {
    id: "rainbow-garden",
    titles: {
      en: "The Garden That Hummed",
      hi: "वह बगीचा जो गुनगुनाया",
    },
    tag: "COLORS",
    duration: "4 min",
    icon: "🐝",
    scene: "🌷",
    text: {
      en: [
      "Every morning, a little bee visited Mia’s garden and hummed a bright, busy song.",
      "Red roses, yellow sunflowers, purple lavenders, and green leaves all joined in.",
      "Mia named every color, and the garden hummed even louder. Together sounded beautiful."
      ],
      hi: [
      "हर सुबह एक छोटी मधुमक्खी मिया के बगीचे में आती और तेज़ गुनगुनाती हुई गीत गाती।",
      "लाल गुलाब, पीले सूरजमुखी, बैंगनी लैवेंडर और हरी पत्तियाँ सभी इस गीत में शामिल हो गए।",
      "मिया ने हर रंग का नाम बताया, और बगीचा और ज़ोर से गुनगुनाने लगा। साथ में सब बहुत सुंदर लगा।"
      ],
    },
  },
  {
    id: "star-counter",
    titles: {
      en: "Ollie Counts the Stars",
      hi: "ऑली ने तारों की गिनती की",
    },
    tag: "NUMBERS",
    duration: "3 min",
    icon: "🦉",
    scene: "🌙",
    text: {
      en: [
      "Ollie Owl could not sleep, so he began counting the stars above his tree.",
      "One bright star. Two twinkling stars. Three, four, five...",
      "Soon Ollie was dreaming, while the quiet night continued to count with him."
      ],
      hi: [
      "ऑली उल्लू को नींद नहीं आ रही थी, इसलिए उसने अपने पेड़ के ऊपर तारों की गिनती शुरू की।",
      "एक चमकता तारा। दो टिमटिमाते तारे। तीन, चार, पाँच...",
      "जल्द ही ऑली सपनों में खो गया, और शांत रात उसके साथ गिनती करती रही।"
      ],
    },
  },
];

export default function Home() {
  const profile = getProfile();
  const [activeStory, setActiveStory] = useState(null);
  const [storyLanguages, setStoryLanguages] = useState(
    Object.fromEntries(stories.map(story => [story.id, "en"]))
  );
  const openStory = story => setActiveStory({ ...story, language: storyLanguages[story.id] });
  const setStoryLanguage = (storyId, language) => {
    setStoryLanguages(current => ({ ...current, [storyId]: language }));
  };
  const setModalLanguage = language => {
    setActiveStory(current => ({ ...current, language }));
    setStoryLanguage(activeStory.id, language);
  };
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
      <section className="stories-section">
        <div className="section-title">
          <div><span className="eyebrow">READ · LISTEN · IMAGINE</span><h2>Storytime garden</h2></div>
          <span className="story-count">{stories.length} little stories</span>
        </div>
        <div className="story-grid">
          {stories.map(story => (
            <article className={`story-card story-${story.id}`} key={story.id}>
              <div className="story-art" aria-hidden="true">
                <span className="story-scenery">{story.scene}</span>
                <span className="story-character">{story.icon}</span>
              </div>
              <div className="story-copy">
                <div className="story-meta"><span>{story.tag}</span><small>{story.duration}</small></div>
                <h3>{story.titles[storyLanguages[story.id]]}</h3>
                <div className="story-actions">
                  <div className="story-language-switch" aria-label={`Language for ${story.titles.en}`}>
                    <button type="button" className={storyLanguages[story.id] === "en" ? "active" : ""} onClick={() => setStoryLanguage(story.id, "en")} aria-pressed={storyLanguages[story.id] === "en"}>EN</button>
                    <button type="button" className={storyLanguages[story.id] === "hi" ? "active" : ""} onClick={() => setStoryLanguage(story.id, "hi")} aria-pressed={storyLanguages[story.id] === "hi"}>हिं</button>
                  </div>
                  <button type="button" className="story-button" onClick={() => openStory(story)} aria-label={`Read ${story.titles[storyLanguages[story.id]]}`}>
                    Read <span>→</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="home-bottom">
        <article className="daily-card"><span className="eyebrow">DAILY MAGIC</span><h2>Today’s activity</h2><p>Play one game and collect a happy star.</p><Link className="dark-button" to="/daily">Start activity →</Link></article>
        <article className="little-wins"><span className="eyebrow">MY LITTLE WINS</span><h2>Growing well!</h2><div><span>⚡</span><strong>{profile.xp}</strong><small>XP</small></div><div><span>⭐</span><strong>{profile.stars}</strong><small>Stars</small></div><div><span>🪙</span><strong>{profile.coins}</strong><small>Coins</small></div></article>
      </section>
      {activeStory && (
        <div className="story-modal-backdrop" role="presentation" onMouseDown={event => {
          if (event.target === event.currentTarget) setActiveStory(null);
        }}>
          <article className="story-modal" role="dialog" aria-modal="true" aria-labelledby="story-title">
            <button type="button" className="story-close" onClick={() => setActiveStory(null)} aria-label="Close story">×</button>
            <div className="story-modal-art" aria-hidden="true">
              <span>{activeStory.scene}</span><strong>{activeStory.icon}</strong>
            </div>
            <div className="story-modal-copy">
              <div className="story-meta"><span>{activeStory.tag}</span><small>{activeStory.duration} read</small></div>
              <div className="story-modal-language" aria-label="Story language">
                <button type="button" className={activeStory.language === "en" ? "active" : ""} onClick={() => setModalLanguage("en")} aria-pressed={activeStory.language === "en"}>English</button>
                <button type="button" className={activeStory.language === "hi" ? "active" : ""} onClick={() => setModalLanguage("hi")} aria-pressed={activeStory.language === "hi"}>हिंदी</button>
              </div>
              <h2 id="story-title">{activeStory.titles[activeStory.language]}</h2>
              {activeStory.text[activeStory.language].map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              <button type="button" className="dark-button" onClick={() => setActiveStory(null)}>The end ✨</button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
