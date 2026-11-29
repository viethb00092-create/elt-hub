import { useLanguage } from "../contexts/LanguageContext";
import { useLevel } from "../contexts/LevelContext";
import { CAMBRIDGE_LEVELS } from "../data/navigation";

export function LevelSidebar() {
  const { level, levelMeta, setLevel, sidebarCollapsed, toggleSidebar } =
    useLevel();
  const { lang } = useLanguage();
  const isVi = lang === "vi";

  return (
    <>
      {/* Desktop Sticky Left Sidebar (Axis Y) */}
      <aside
        className={`ks-level-sidebar ${sidebarCollapsed ? "collapsed" : ""}`}
        aria-label="Cambridge Level Selector"
      >
        <div className="ks-sidebar-top">
          {!sidebarCollapsed && (
            <span className="ks-sidebar-kicker">
              {isVi ? "CẤP ĐỘ CAMBRIDGE" : "CAMBRIDGE LEVEL"}
            </span>
          )}
          <button
            type="button"
            className="ks-collapse-btn"
            onClick={toggleSidebar}
            title={sidebarCollapsed ? "Expand level sidebar" : "Collapse sidebar"}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? "»" : "«"}
          </button>
        </div>

        <div className="ks-level-list" role="radiogroup" aria-label="Select Level">
          {CAMBRIDGE_LEVELS.map((item) => {
            const active = item.id === level;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setLevel(item.id)}
                className={`ks-level-btn ${item.colorClass} ${active ? "active" : ""}`}
                title={`${item.fullLabel} (${item.gradeHint})`}
              >
                <span className="ks-lv-emoji">{item.emoji}</span>
                {!sidebarCollapsed && (
                  <span className="ks-lv-info">
                    <strong>{item.shortLabel}</strong>
                    <small>
                      {item.cefrBadge} · {item.gradeHint}
                    </small>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!sidebarCollapsed && (
          <div className={`ks-level-focus-box ${levelMeta.colorClass}`}>
            <strong>{levelMeta.fullLabel}</strong>
            <p>{levelMeta.summary}</p>
          </div>
        )}
      </aside>

      {/* Mobile / Tablet Sticky Level Strip */}
      <div className="ks-mobile-level-bar" role="radiogroup" aria-label="Level">
        {CAMBRIDGE_LEVELS.map((item) => {
          const active = item.id === level;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setLevel(item.id)}
              className={`ks-mobile-lv-chip ${item.colorClass} ${active ? "active" : ""}`}
            >
              <span>{item.emoji}</span>
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}