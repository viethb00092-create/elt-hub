import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLevel } from "../contexts/LevelContext";
import { NAV_PILLARS, PillarId } from "../data/navigation";
import { Icon } from "./Icon";

export function Header() {
  const location = useLocation();
  const { levelMeta, stars, addStars, buildLeveledLink } = useLevel();

  const [openDropdown, setOpenDropdown] = useState<PillarId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [starInfoOpen, setStarInfoOpen] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
    setStarInfoOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
        setStarInfoOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setStarInfoOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleMouseEnter = (pillarId: PillarId) => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setOpenDropdown(pillarId);
  };

  const handleMouseLeave = () => {
    closeTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 150);
  };

  return (
    <header className="ks-header" ref={navRef}>
      <div className="ks-header-inner">
        {/* Brand Logo */}
        <Link to="/" className="ks-brand" aria-label="KidSpark English Home">
          <span className="ks-brand-badge">✨</span>
          <span className="ks-brand-text">
            <strong>KidSpark</strong>
            <small>YLE & KET HUB</small>
          </span>
        </Link>

        {/* Desktop Top Navigation (Axis X) */}
        <nav className="ks-desktop-nav" aria-label="Main Navigation">
          <Link
            to="/"
            className={`ks-nav-link ${location.pathname === "/" ? "active" : ""}`}
          >
            Home
          </Link>

          <Link
            to="/about-us"
            className={`ks-nav-link ${location.pathname === "/about-us" ? "active" : ""}`}
          >
            About Us
          </Link>

          {NAV_PILLARS.map((pillar) => {
            const isPillarActive = location.pathname.startsWith(pillar.basePath);
            const isOpen = openDropdown === pillar.id;

            return (
              <div
                key={pillar.id}
                className="ks-dropdown-wrap"
                onMouseEnter={() => handleMouseEnter(pillar.id)}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  type="button"
                  className={`ks-nav-link ks-dropdown-trigger ${isPillarActive ? "active" : ""}`}
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpenDropdown((prev) =>
                      prev === pillar.id ? null : pillar.id,
                    )
                  }
                >
                  <span>{pillar.title}</span>
                  <span className={`ks-chevron ${isOpen ? "rotated" : ""}`}>
                    ▾
                  </span>
                </button>

                {isOpen && (
                  <div className="ks-dropdown-menu" role="menu">
                    <div className="ks-dropdown-header">
                      <div>
                        <strong>{pillar.title} Hub</strong>
                        <p>{pillar.description}</p>
                      </div>
                      <span className={`ks-level-pill ${levelMeta.colorClass}`}>
                        {levelMeta.emoji} {levelMeta.shortLabel}
                      </span>
                    </div>

                    <div className="ks-dropdown-grid">
                      {pillar.subpages.map((sub) => {
                        const subUrl = buildLeveledLink(
                          `${pillar.basePath}/${sub.slug}`,
                        );
                        const isSubActive =
                          location.pathname === `${pillar.basePath}/${sub.slug}`;

                        return (
                          <Link
                            key={sub.slug}
                            to={subUrl}
                            role="menuitem"
                            className={`ks-dropdown-item ${isSubActive ? "active" : ""}`}
                          >
                            <span className="ks-sub-icon">{sub.icon}</span>
                            <div className="ks-sub-copy">
                              <div className="ks-sub-title-row">
                                <strong>
                                  {sub.numberLabel} {sub.title}
                                </strong>
                              </div>
                              <small>{sub.shortDesc}</small>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Classroom Star Counter */}
        <div className="ks-header-actions" style={{ position: "relative" }}>
          <button
            type="button"
            className="ks-star-counter"
            onClick={() => setStarInfoOpen((prev) => !prev)}
            title="Click to view your classroom Star Rewards"
          >
            <span>⭐</span>
            <strong>{stars} Stars</strong>
          </button>

          {starInfoOpen && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 10px)",
                right: 0,
                width: "270px",
                padding: "16px",
                borderRadius: "16px",
                background: "white",
                border: "1.5px solid var(--line)",
                boxShadow: "0 18px 40px rgba(21, 51, 46, 0.16)",
                zIndex: 80,
                textAlign: "left",
              }}
            >
              <strong style={{ fontSize: "14.5px", color: "var(--green)" }}>
                🌟 Student Star Rewards
              </strong>
              <p
                style={{
                  fontSize: "12.5px",
                  color: "var(--muted)",
                  lineHeight: 1.5,
                  margin: "6px 0 12px",
                }}
              >
                Earn stars automatically as you master words, solve grammar
                challenges, read stories, and practice speaking!
              </p>
              {stars > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    addStars(-stars);
                    setStarInfoOpen(false);
                  }}
                  style={{
                    width: "100%",
                    padding: "7px 10px",
                    borderRadius: "9px",
                    border: "1px solid var(--line)",
                    background: "#fbfcfa",
                    fontSize: "12px",
                    fontWeight: 800,
                    color: "var(--ink)",
                  }}
                >
                  ↺ Reset Stars to 0
                </button>
              )}
            </div>
          )}

          <button
            type="button"
            className="ks-mobile-btn"
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            <Icon name={mobileOpen ? "close" : "menu"} size={22} />
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="ks-mobile-drawer">
          <div className="ks-mobile-links">
            <Link to="/" className="ks-mobile-top-link">
              🏠 Home
            </Link>
            <Link to="/about-us" className="ks-mobile-top-link">
              👥 About Us (Group Members)
            </Link>

            {NAV_PILLARS.map((pillar) => (
              <div key={pillar.id} className="ks-mobile-group">
                <div className="ks-mobile-group-title">{pillar.title}</div>
                <div className="ks-mobile-sublist">
                  {pillar.subpages.map((sub) => (
                    <Link
                      key={sub.slug}
                      to={buildLeveledLink(`${pillar.basePath}/${sub.slug}`)}
                      className="ks-mobile-sublink"
                    >
                      <span>{sub.icon}</span>
                      <span>
                        {sub.numberLabel} {sub.title}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}