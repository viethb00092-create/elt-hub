import { Link } from "react-router-dom";
import { Icon } from "../components/Icon";
import { useLevel } from "../contexts/LevelContext";
import { GROUP_MEMBERS, NAV_PILLARS } from "../data/navigation";

export function AboutUsPage() {
  const { buildLeveledLink } = useLevel();

  return (
    <main className="ks-about-page">
      <div className="ks-container">
        {/* Header */}
        <section className="ks-about-hero">
          <span className="section-kicker">
            Hoa Sen University · Teaching English with Technology
          </span>
          <h1>About KidSpark English & Our Team</h1>
          <p>
            KidSpark English is an interactive classroom learning platform
            designed for primary learners from{" "}
            <strong>Pre-A1 Starters to A2 Key for Schools (KET)</strong>. Using
            our 2-axis navigation, teachers and students can switch seamlessly
            between language skills and proficiency levels during live lessons.
          </p>
        </section>

        {/* How to Use in Class (Pedagogical Alignment) */}
        <section className="ks-pedagogy-grid">
          <div className="ks-pedagogy-card">
            <span>1️⃣ Pre-Task (Warm-up & Input)</span>
            <h3>Activate Vocabulary & Rules</h3>
            <p>
              Project <strong>Topic Word Bank (#V1)</strong> or{" "}
              <strong>Visual Grammar Guides (#G1)</strong> with audio modeling
              so learners grasp pronunciation and form before practice.
            </p>
          </div>
          <div className="ks-pedagogy-card">
            <span>2️⃣ While-Task (Guided Practice)</span>
            <h3>Interactive Skill Scaffolding</h3>
            <p>
              Students use digital highlighters in{" "}
              <strong>Smart Reading (#S2)</strong>, arrange blocks in{" "}
              <strong>Sentence Builder (#G2)</strong>, or test pronunciation in{" "}
              <strong>Speaking Lab (#S4)</strong>.
            </p>
          </div>
          <div className="ks-pedagogy-card">
            <span>3️⃣ Post-Task (Production & Check)</span>
            <h3>Games & Real Communication</h3>
            <p>
              Wrap up lessons with whole-class{" "}
              <strong>Vocab Arcade (#V4)</strong>,{" "}
              <strong>Grammar Quiz Show (#G4)</strong>, or guided{" "}
              <strong>Story Writing (#S3)</strong> to earn classroom stars.
            </p>
          </div>
        </section>

        {/* Group Members & Page Responsibilities (Rubric 2 Requirement) */}
        <section className="ks-team-section">
          <div className="ks-section-head">
            <span className="section-kicker">
              Group Members & Responsibilities
            </span>
            <h2>Meet Our Project Team</h2>
            <p>
              Each team member is responsible for one main curriculum hub
              complete with 4 interactive subpages across all four Cambridge
              levels.
            </p>
          </div>

          <div className="ks-team-grid">
            {GROUP_MEMBERS.map((member) => {
              const pillar = NAV_PILLARS.find(
                (p) => p.id === member.assignedPillar,
              )!;

              return (
                <article key={member.id} className="ks-member-card">
                  <div className="ks-member-head">
                    <span
                      className="ks-member-avatar"
                      style={{ background: member.avatarBg }}
                    >
                      {member.avatarInitials}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <h3 style={{ fontSize: "19px", lineHeight: 1.25 }}>
                        {member.name}
                      </h3>
                      <a
                        href={`mailto:${member.email}`}
                        className="ks-member-id"
                        style={{
                          marginTop: "4px",
                          wordBreak: "break-all",
                          display: "inline-block",
                        }}
                      >
                        ✉️ {member.email}
                      </a>
                      <small>{member.roleTitle}</small>
                    </div>
                  </div>

                  <p className="ks-member-bio">{member.bio}</p>

                  <div className="ks-member-subpages">
                    <strong>
                      Assigned Page: {pillar.title} Hub (4 Subpages)
                    </strong>
                    <ul>
                      {pillar.subpages.map((sub) => (
                        <li key={sub.slug}>
                          <Link
                            to={buildLeveledLink(
                              `${pillar.basePath}/${sub.slug}`,
                            )}
                          >
                            <span>
                              {sub.icon} {sub.numberLabel} {sub.title}
                            </span>
                            <Icon name="arrow" size={14} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}