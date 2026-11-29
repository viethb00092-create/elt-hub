import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { useLevel } from "../contexts/LevelContext";
import {
  findSubpageByQuickCode,
  NAV_PILLARS,
  PillarId,
} from "../data/navigation";
import { Icon } from "./Icon";

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang, toggleLang } = useLanguage();
  const { level, levelMeta, stars, buildLeveledLink } = useLevel();

  const [openDropdown, setOpenDropdown] = useState<PillarId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickCode, setQuickCode] = useState("");
  const [codeError, setCodeError] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setOpenDropdown(null);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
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

  const handleQuickCodeSubmit = (e: FormEvent) => {
    e.preventDefault();
    const matched = findSubpageByQuickCode(quickCode);
    if (!matched) {
      setCodeError(true);
      window.setTimeout(() => setCodeError(false), 1800);
      return;
    }
    setQuickCode("");
    setCodeError(false);
    navigate(buildLeveledLink(matched.path));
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
                  <span className={`ks-chevron ${isOpen ? "rotated" : ""}`}>▾</span>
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
                                <span className="ks-code-tag">#{sub.code}</span>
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

        {/* Right Classroom Actions */}
        <div className="ks-header-actions">
          <form
            onSubmit={handleQuickCodeSubmit}
            className={`ks-quickcode-form ${codeError ? "error" : ""}`}
            title="Enter Classroom Quick Code (e.g., V1, G2, S2)"
          >
            <input
              type="text"
              value={quickCode}
              onChange={(e) => setQuickCode(e.target.value)}
              placeholder={codeError ? "Try V1..S4" : "Code #V1"}
              aria-label="Classroom Quick Code"
              maxLength={4}
            />
            <button type="submit" aria-label="Go to lesson code">
              Go
            </button>
          </form>

          <button
            type="button"
            className="ks-lang-toggle"
            onClick={toggleLang}
            title="Toggle Bilingual Hint Support (EN / VI)"
          >
            {lang === "en" ? "🇬🇧 EN" : "🇻🇳 EN+VI"}
          </button>

          <div
            className="ks-star-counter"
            title={`Active Level: ${level.toUpperCase()} · Stars earned in class`}
          >
            <span>⭐</span>
            <strong>{stars}</strong>
          </div>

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
                      <small>#{sub.code}</small>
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