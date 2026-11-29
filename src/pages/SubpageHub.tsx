import { Navigate, useParams } from "react-router-dom";
import { GrammarWorkspace } from "../components/GrammarWorkspace";
import { LearningLayout } from "../components/LearningLayout";
import { SkillsWorkspace } from "../components/SkillsWorkspace";
import { VocabularyWorkspace } from "../components/VocabularyWorkspace";
import { useLevel } from "../contexts/LevelContext";
import { NAV_PILLARS, PillarId } from "../data/navigation";

export function SubpageHub({ pillarId }: { pillarId: PillarId }) {
  const { subSlug } = useParams<{ subSlug: string }>();
  const { levelMeta } = useLevel();

  const pillar = NAV_PILLARS.find((p) => p.id === pillarId);
  if (!pillar) return <Navigate to="/" replace />;

  const subpage =
    pillar.subpages.find((s) => s.slug === subSlug) || pillar.subpages[0];

  return (
    <LearningLayout pillar={pillar} subpage={subpage}>
      <div className="ks-stage-header">
        <div>
          <div className="ks-stage-badges">
            <span className={`ks-level-pill ${levelMeta.colorClass}`}>
              {levelMeta.emoji} {levelMeta.fullLabel}
            </span>
            <span className="ks-tech-pill">{subpage.techBadge}</span>
          </div>
          <h1>
            {subpage.icon} {subpage.numberLabel} {subpage.title}
          </h1>
          <p>{subpage.shortDesc}</p>
        </div>
      </div>

      {/* PILLAR 1: FULL INTERACTIVE VOCABULARY HUB (#V1 -> #V4) */}
      {pillar.id === "vocabulary" && (
        <VocabularyWorkspace subSlug={subpage.slug} />
      )}

      {/* PILLAR 2: FULL INTERACTIVE GRAMMAR HUB (#G1 -> #G4) */}
      {pillar.id === "grammar" && (
        <GrammarWorkspace subSlug={subpage.slug} />
      )}

      {/* PILLAR 3: FULL INTERACTIVE 4-SKILLS HUB (#S1 -> #S4) */}
      {pillar.id === "skills" && (
        <SkillsWorkspace subSlug={subpage.slug} />
      )}
    </LearningLayout>
  );
}