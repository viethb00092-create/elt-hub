import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppButton } from "../components/AppButton";
import { Icon } from "../components/Icon";
import { WorkspaceCreator } from "../components/WorkspaceCreator";
import { useLanguage } from "../contexts/LanguageContext";
import { featuredTool, tools } from "../data/mockData";
import { ToolId, ToolItem, User } from "../types";

const EN_TOOL_COPY: Record<ToolId, { title: string; description: string }> = {
  gameshow: {
    title: "Game Show Creator",
    description:
      "Enter your question set once and instantly launch an interactive classroom game show with live scoring.",
  },
  wheel: {
    title: "Vocabulary Wheel",
    description: "Turn any word list or student roster into an exciting random spinner game.",
  },
  bingo: {
    title: "Bingo Creator",
    description: "Generate randomized, printable classroom Bingo cards in seconds.",
  },
  quiz: {
    title: "Quick Quiz",
    description: "Build multiple-choice concept checks and project them live in class.",
  },
  scramble: {
    title: "Word Scramble",
    description: "Scramble letters with English clues for energetic vocabulary warm-ups.",
  },
  "exit-ticket": {
    title: "Exit Ticket",
    description: "Collect quick end-of-lesson reflections and comprehension checks from students.",
  },
  worksheet: {
    title: "Worksheet Maker",
    description: "Create clean, print-ready fill-in-the-blank worksheets with an automatic Word Bank.",
  },
};

export function ToolsPage({
  user,
  onOpenAuth,
}: {
  user: User | null;
  onOpenAuth: () => void;
}) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  const { toolId } = useParams<{ toolId?: string }>();
  const navigate = useNavigate();

  const localizeTool = (t: ToolItem): ToolItem => {
    if (!isEn) return t;
    const copy = EN_TOOL_COPY[t.id];
    return copy ? { ...t, title: copy.title, description: copy.description } : t;
  };

  const localizedFeatured = useMemo(() => localizeTool(featuredTool), [isEn]);
  const localizedTools = useMemo(() => tools.map(localizeTool), [isEn]);

  const allTools = [localizedFeatured, ...localizedTools];
  const activeTool = toolId ? allTools.find((t) => t.id === toolId) || null : null;

  if (activeTool) {
    return (
      <WorkspaceCreator
        tool={activeTool}
        user={user}
        onOpenAuth={onOpenAuth}
        onBack={() => {
          navigate("/cong-cu");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return (
    <main className="route-page tools-page">
      <section className="tools-heading">
        <span className="section-kicker">{isEn ? "Smart Classroom Suite" : "Bộ công cụ thông minh"}</span>
        <h1>
          {isEn ? (
            <>
              Less prep time.
              <br />
              <em>More memorable classroom moments.</em>
            </>
          ) : (
            <>
              Ít thời gian soạn bài.
              <br />
              <em>Nhiều khoảnh khắc đáng nhớ.</em>
            </>
          )}
        </h1>
        <p>
          {isEn
            ? "Transform your lesson content into interactive classroom games and printable worksheets in seconds."
            : "Biến nội dung của thầy cô thành trò chơi tương tác và phiếu bài tập chỉ trong vài giây."}
        </p>
      </section>
      <section className="tools-grid">
        <article className="featured-tool">
          <div>
            <span className="tool-badge">{isEn ? "Featured Tool" : "Công cụ nổi bật"}</span>
            <h2>{localizedFeatured.title}</h2>
            <p>{localizedFeatured.description}</p>
            <ul>
              <li>
                <Icon name="check" size={16} />{" "}
                {isEn ? "No installation required" : "Không cần cài đặt"}
              </li>
              <li>
                <Icon name="check" size={16} />{" "}
                {isEn ? "Play live in the classroom" : "Chơi trực tiếp trên lớp"}
              </li>
            </ul>
            <AppButton
              className="join-button"
              onClick={() => {
                navigate(`/cong-cu/${localizedFeatured.id}`);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              {isEn ? "Create Game Show" : "Bắt đầu tạo game"} <Icon name="arrow" size={17} />
            </AppButton>
          </div>
          <div className="game-preview">
            <span className="game-star">
              <Icon name="sparkle" size={30} />
            </span>
            <strong>READY?</strong>
            <div>
              <span>A</span>
              <span>B</span>
              <span>C</span>
            </div>
          </div>
        </article>
        {localizedTools.map((tool) => (
          <article className={`tool-card ${tool.themeClass}`} key={tool.id}>
            <span className="tool-icon">{tool.badge}</span>
            <div>
              <h2>{tool.title}</h2>
              <p>{tool.description}</p>
            </div>
            <AppButton
              className="text-action"
              onClick={() => {
                navigate(`/cong-cu/${tool.id}`);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              {isEn ? "Launch Tool" : "Bắt đầu"} <Icon name="arrow" size={16} />
            </AppButton>
          </article>
        ))}
      </section>
    </main>
  );
}