import { useNavigate } from "react-router-dom";
import { useLevel } from "../contexts/LevelContext";
import {
  CAMBRIDGE_LEVELS,
  CefrLevelId,
  NAV_PILLARS,
} from "../data/navigation";
import { Icon } from "../components/Icon";

export function HomePage() {
  const navigate = useNavigate();
  const { level, setLevel, stars, buildLeveledLink } = useLevel();

  const handleSelectLevelAndStart = (lv: CefrLevelId) => {
    setLevel(lv);
    navigate(`/vocabulary/word-bank?level=${lv}`);
  };

  return (
    <main className="ks-home-page">
      {/* Hero Section */}
      <section className="ks-hero">
        <div className="ks-hero-inner">
          <div className="ks-hero-copy">
            <span className="ks-eyebrow">
              ✨ Interactive Cambridge Primary Hub · Pre-A1 to A2 KET
            </span>
            <h1>
              Learn, Play & Master English{" "}
              <em>Step by Step!</em>
            </h1>
            <p>
              Choose your Cambridge level on the left, explore Vocabulary,
              Grammar, or Skills at the top, and practice right in class with
              audio pronunciation, smart reading highlighters, and live games.
            </p>

            <div className="ks-hero-cta-row">
              <button
                type="button"
                className="join-button"
                onClick={() =>
                  navigate(buildLeveledLink("/vocabulary/word-bank"))
                }
              >
                Start Learning ({level.toUpperCase()}) <Icon name="arrow" size={18} />
              </button>
              <button
                type="button"
                className="ks-secondary-btn"
                onClick={() => navigate("/about-us")}
              >
                👥 Meet Our Project Team
              </button>
            </div>
          </div>

          {/* Interactive Star Passport Card */}
          <div className="ks-passport-card">
            <div className="ks-passport-top">
              <span>🌟 MY LEARNER PASSPORT</span>
              <strong>⭐ {stars} Stars</strong>
            </div>
            <h3>Pick Your Level to Begin:</h3>
            <div className="ks-hero-level-grid">
              {CAMBRIDGE_LEVELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectLevelAndStart(item.id)}
                  className={`ks-hero-lv-card ${item.colorClass} ${level === item.id ? "selected" : ""}`}
                >
                  <span className="ks-hero-lv-emoji">{item.emoji}</span>
                  <div>
                    <strong>{item.fullLabel}</strong>
                    <small>{item.gradeHint}</small>
                  </div>
                </button>
              ))}
            </div>
            <p className="ks-passport-tip">
              💡 <strong>Classroom Tip:</strong> Type your teacher’s code (like{" "}
              <code>V1</code>, <code>G2</code>, or <code>S2</code>) in the top bar
              to jump straight to today’s activity!
            </p>
          </div>
        </div>
      </section>

      {/* 3 Pillars × 4 Subpages Directory */}
      <section className="ks-directory-section">
        <div className="ks-container">
          <div className="ks-section-head">
            <span className="section-kicker">12 Interactive Learning Zones</span>
            <h2>Explore All Learning Hubs</h2>
            <p>
              Every hub adapts automatically to your chosen Cambridge level:{" "}
              <strong>Starters, Movers, Flyers, or KET (A2)</strong>.
            </p>
          </div>

          <div className="ks-pillars-stack">
            {NAV_PILLARS.map((pillar) => (
              <div key={pillar.id} className="ks-pillar-showcase">
                <div className="ks-pillar-head">
                  <div>
                    <h2>{pillar.title} Hub</h2>
                    <p>{pillar.description}</p>
                  </div>
                  <button
                    type="button"
                    className="text-action"
                    onClick={() =>
                      navigate(
                        buildLeveledLink(
                          `${pillar.basePath}/${pillar.subpages[0].slug}`,
                        ),
                      )
                    }
                  >
                    Open {pillar.title} <Icon name="arrow" size={16} />
                  </button>
                </div>

                <div className="ks-subpage-cards">
                  {pillar.subpages.map((sub) => (
                    <button
                      key={sub.slug}
                      type="button"
                      className="ks-sub-card"
                      onClick={() =>
                        navigate(
                          buildLeveledLink(`${pillar.basePath}/${sub.slug}`),
                        )
                      }
                    >
                      <div className="ks-sub-card-top">
                        <span className="ks-sub-card-icon">{sub.icon}</span>
                        <span className="ks-code-tag">#{sub.code}</span>
                      </div>
                      <h3>
                        {sub.numberLabel} {sub.title}
                      </h3>
                      <p>{sub.shortDesc}</p>
                      <span className="ks-tech-pill">{sub.techBadge}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}