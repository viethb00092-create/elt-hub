import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLevel } from "../contexts/LevelContext";
import { NavPillar, SubpageItem } from "../data/navigation";
import { Icon } from "./Icon";
import { LevelSidebar } from "./LevelSidebar";

export function LearningLayout({
  pillar,
  subpage,
  children,
}: {
  pillar: NavPillar;
  subpage: SubpageItem;
  children: ReactNode;
}) {
  const { levelMeta, sidebarCollapsed, buildLeveledLink } = useLevel();

  const currentIdx = pillar.subpages.findIndex((s) => s.slug === subpage.slug);
  const prevSub = currentIdx > 0 ? pillar.subpages[currentIdx - 1] : null;
  const nextSub =
    currentIdx < pillar.subpages.length - 1
      ? pillar.subpages[currentIdx + 1]
      : null;

  return (
    <div
      className={`ks-2axis-shell ${sidebarCollapsed ? "sidebar-is-collapsed" : ""}`}
    >
      <LevelSidebar />

      <main className="ks-learning-main">
        {/* Top Breadcrumb & Active Level Indicator */}
        <nav className="ks-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>›</span>
          <Link to={buildLeveledLink(`${pillar.basePath}/${pillar.subpages[0].slug}`)}>
            {pillar.title}
          </Link>
          <span>›</span>
          <strong>
            {subpage.numberLabel} {subpage.title}
          </strong>
          <span className={`ks-level-pill ${levelMeta.colorClass}`}>
            {levelMeta.emoji} {levelMeta.fullLabel}
          </span>
          <span className="ks-code-badge">Code #{subpage.code}</span>
        </nav>

        {/* Sibling Subpages Quick-Switch Tabs */}
        <div className="ks-sibling-tabs" role="tablist">
          {pillar.subpages.map((item) => {
            const isActive = item.slug === subpage.slug;
            return (
              <Link
                key={item.slug}
                to={buildLeveledLink(`${pillar.basePath}/${item.slug}`)}
                role="tab"
                aria-selected={isActive}
                className={`ks-sibling-tab ${isActive ? "active" : ""}`}
              >
                <span>{item.icon}</span>
                <span>
                  {item.numberLabel} {item.title}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Main Lesson / Interactive Tool Content */}
        <div className="ks-stage-card">{children}</div>

        {/* Related Subpage Footer Navigation (Rubric 2 Navigation Criterion) */}
        <div className="ks-prev-next-bar">
          {prevSub ? (
            <Link
              to={buildLeveledLink(`${pillar.basePath}/${prevSub.slug}`)}
              className="ks-step-link"
            >
              <small>← Previous in {pillar.title}</small>
              <strong>
                {prevSub.icon} {prevSub.numberLabel} {prevSub.title}
              </strong>
            </Link>
          ) : (
            <Link to="/" className="ks-step-link">
              <small>← Back to Overview</small>
              <strong>🏠 Home Page</strong>
            </Link>
          )}

          {nextSub ? (
            <Link
              to={buildLeveledLink(`${pillar.basePath}/${nextSub.slug}`)}
              className="ks-step-link align-right"
            >
              <small>Next in {pillar.title} →</small>
              <strong>
                {nextSub.icon} {nextSub.numberLabel} {nextSub.title}{" "}
                <Icon name="arrow" size={15} />
              </strong>
            </Link>
          ) : (
            <Link to="/about-us" className="ks-step-link align-right">
              <small>Explore Project Info →</small>
              <strong>👥 About Us & Team</strong>
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}