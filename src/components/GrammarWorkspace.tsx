import { useEffect, useMemo, useState } from "react";
import { useCurriculum } from "../contexts/CurriculumContext";
import { useLanguage } from "../contexts/LanguageContext";
import { useLevel } from "../contexts/LevelContext";
import {
  ErrorDetectiveItem,
  GrammarGuideItem,
  GrammarQuizItem,
  SentenceBuilderItem,
} from "../data/grammarCurriculum";
import { speakText } from "../lib/speechHelper";
import "../styles/grammar.css";

function shuffleTokens(sentence: string, seed: number): string[] {
  const words = sentence.trim().split(/\s+/);
  const copy = [...words];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (i * 11 + seed * 7 + 5) % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  if (copy.join(" ") === sentence.trim() && copy.length > 1) {
    copy.reverse();
  }
  return copy;
}

export function GrammarWorkspace({ subSlug }: { subSlug: string }) {
  const { level, addStars } = useLevel();
  const { lang } = useLanguage();
  const isVi = lang === "vi";

  const {
    getMergedGrammarGuides,
    getMergedSentenceBuilders,
    getMergedErrorDetectives,
    getMergedGrammarQuizzes,
  } = useCurriculum();

  const guides = useMemo(
    () => getMergedGrammarGuides(level),
    [getMergedGrammarGuides, level],
  );
  const builders = useMemo(
    () => getMergedSentenceBuilders(level),
    [getMergedSentenceBuilders, level],
  );
  const detectives = useMemo(
    () => getMergedErrorDetectives(level),
    [getMergedErrorDetectives, level],
  );
  const quizzes = useMemo(
    () => getMergedGrammarQuizzes(level),
    [getMergedGrammarQuizzes, level],
  );

  if (subSlug === "sentence-builder") {
    return (
      <SentenceBuilderZone
        level={level}
        items={builders}
        onEarnStars={addStars}
      />
    );
  }

  if (subSlug === "error-detective") {
    return (
      <ErrorDetectiveZone
        level={level}
        items={detectives}
        onEarnStars={addStars}
      />
    );
  }

  if (subSlug === "grammar-quiz") {
    return (
      <GrammarQuizShowZone
        level={level}
        items={quizzes}
        onEarnStars={addStars}
      />
    );
  }

  return (
    <VisualGrammarGuidesZone
      level={level}
      guides={guides}
      isVi={isVi}
      onEarnStars={addStars}
    />
  );
}

/* ==========================================================================
   2.1 VISUAL GRAMMAR GUIDES (#G1)
   ========================================================================== */
function VisualGrammarGuidesZone({
  level,
  guides,
  isVi,
  onEarnStars,
}: {
  level: string;
  guides: GrammarGuideItem[];
  isVi: boolean;
  onEarnStars: (n: number) => void;
}) {
  const [miniAnswers, setMiniAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    setMiniAnswers({});
  }, [level]);

  return (
    <div className="gr-zone">
      <div className="gr-guides-grid">
        {guides.map((guide) => {
          const picked = miniAnswers[guide.id];
          return (
            <article key={guide.id} className="gr-guide-card">
              <div>
                <span className="ks-tech-pill">{guide.badge}</span>
                <h3 style={{ marginTop: "6px" }}>{guide.title}</h3>
                {isVi && (
                  <p className="vc-vi-hint" style={{ marginTop: "4px" }}>
                    🇻🇳 {guide.summaryVi}
                  </p>
                )}
              </div>

              <div className="gr-formula-table">
                <div className="gr-formula-row">
                  <span className="gr-sign pos">+</span>
                  <span>{guide.formulas.positive}</span>
                </div>
                <div className="gr-formula-row">
                  <span className="gr-sign neg">–</span>
                  <span>{guide.formulas.negative}</span>
                </div>
                <div className="gr-formula-row">
                  <span className="gr-sign que">?</span>
                  <span>{guide.formulas.question}</span>
                </div>
              </div>

              <div className="gr-signals-wrap">
                <strong>🔑 Signal words:</strong>
                {guide.signalWords.map((sw) => (
                  <span key={sw} className="gr-signal-pill">
                    {sw}
                  </span>
                ))}
              </div>

              <div className="gr-examples-list">
                {guide.examples.map((ex, i) => (
                  <button
                    key={i}
                    type="button"
                    className="gr-example-btn"
                    onClick={() => speakText(ex, { rate: 0.94 })}
                  >
                    <span>💬 {ex}</span>
                    <span>🔊</span>
                  </button>
                ))}
              </div>

              <div className="vc-watchout-box">
                ⚠️ <strong>Exam Watch Out:</strong> {guide.watchOut}
              </div>

              <div className="vc-chunk-practice">
                <p style={{ fontSize: "13.5px" }}>
                  <strong>⚡ Quick Check:</strong> {guide.miniCheck.question}
                </p>
                <div className="ks-grammar-opts">
                  {guide.miniCheck.options.map((opt) => {
                    const isRight = opt === guide.miniCheck.answer;
                    let cls = "";
                    if (picked) {
                      if (isRight) cls = "correct";
                      else if (picked === opt) cls = "wrong";
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={`ks-opt-pill ${cls}`}
                        onClick={() => {
                          if (!picked && isRight) onEarnStars(1);
                          setMiniAnswers((prev) => ({
                            ...prev,
                            [guide.id]: opt,
                          }));
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* ==========================================================================
   2.2 SENTENCE BUILDER (#G2)
   ========================================================================== */
function SentenceBuilderZone({
  level,
  items,
  onEarnStars,
}: {
  level: string;
  items: SentenceBuilderItem[];
  onEarnStars: (n: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");

  useEffect(() => {
    setIndex(0);
    setPickedIndices([]);
    setShowHint(false);
    setStatus("idle");
  }, [level]);

  const current = items[index % Math.max(1, items.length)];
  const pool = useMemo(() => {
    if (!current) return [];
    return shuffleTokens(current.targetSentence, index + 1);
  }, [current, index]);

  if (!current) return null;

  const builtSentence = pickedIndices.map((i) => pool[i]).join(" ");

  const handleCheck = () => {
    const cleanBuilt = builtSentence.replace(/\s+/g, " ").trim();
    const cleanTarget = current.targetSentence.replace(/\s+/g, " ").trim();
    if (cleanBuilt === cleanTarget) {
      setStatus("correct");
      onEarnStars(2);
      speakText(current.targetSentence, { rate: 0.94 });
    } else {
      setStatus("wrong");
    }
  };

  const goNext = () => {
    setIndex((i) => (i + 1) % items.length);
    setPickedIndices([]);
    setShowHint(false);
    setStatus("idle");
  };

  return (
    <div className="gr-zone">
      <div className="gr-builder-stage">
        <div className="gr-builder-top">
          <div>
            <span className="ks-tech-pill">{current.grammarPoint}</span>
            <h3 style={{ fontSize: "20px", marginTop: "6px" }}>
              Sentence {index + 1} of {items.length}
            </h3>
            <p className="vc-vi-hint" style={{ marginTop: "3px" }}>
              🎯 Meaning: {current.viPrompt}
            </p>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="ks-secondary-btn"
              onClick={() => setShowHint((h) => !h)}
            >
              💡 {showHint ? "Hide Hint" : "Grammar Hint"}
            </button>
            <button
              type="button"
              className="ks-secondary-btn"
              onClick={() =>
                speakText(current.targetSentence, { rate: 0.85 })
              }
            >
              🔊 Listen Model
            </button>
          </div>
        </div>

        {showHint && (
          <div className="vc-watchout-box">
            💡 <strong>Structure Tip:</strong> {current.hint}
          </div>
        )}

        {/* Built Sentence Tray */}
        <div
          className={`gr-answer-tray ${status === "correct" ? "is-correct" : ""}`}
        >
          {pickedIndices.length === 0 ? (
            <span style={{ color: "var(--muted)", fontSize: "14px" }}>
              👆 Tap the word blocks below in the right order to build the
              sentence...
            </span>
          ) : (
            pickedIndices.map((poolIdx, pos) => (
              <button
                key={`${poolIdx}-${pos}`}
                type="button"
                className="gr-word-block placed"
                onClick={() => {
                  setPickedIndices((prev) =>
                    prev.filter((_, idx) => idx !== pos),
                  );
                  setStatus("idle");
                }}
              >
                {pool[poolIdx]}
              </button>
            ))
          )}
        </div>

        {/* Scrambled Word Pool */}
        <div className="gr-word-pool">
          {pool.map((word, poolIdx) => {
            const isUsed = pickedIndices.includes(poolIdx);
            return (
              <button
                key={`${word}-${poolIdx}`}
                type="button"
                disabled={isUsed}
                className={`gr-word-block ${isUsed ? "used" : ""}`}
                onClick={() => {
                  setPickedIndices((prev) => [...prev, poolIdx]);
                  setStatus("idle");
                  speakText(word.replace(/[.,?!]/g, ""));
                }}
              >
                {word}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="ks-secondary-btn"
            onClick={() => {
              setPickedIndices([]);
              setStatus("idle");
            }}
          >
            ↺ Reset Blocks
          </button>
          <button
            type="button"
            className="join-button"
            disabled={pickedIndices.length < pool.length}
            onClick={handleCheck}
          >
            Check Sentence ✓
          </button>
          <button type="button" className="ks-secondary-btn" onClick={goNext}>
            Skip / Next →
          </button>
        </div>

        {status === "correct" && (
          <div className="vc-mic-feedback ok">
            🎉 Awesome syntax! <strong>“{current.targetSentence}”</strong> (+2⭐)
            <button
              type="button"
              className="vc-inline-next"
              onClick={goNext}
            >
              Next Sentence →
            </button>
          </div>
        )}

        {status === "wrong" && (
          <div className="vc-mic-feedback retry">
            Not quite right yet! Tap a placed word block to remove it, check
            capital letters and punctuation, or click{" "}
            <strong>🔊 Listen Model</strong>.
          </div>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   2.3 ERROR DETECTIVE (#G3)
   ========================================================================== */
function ErrorDetectiveZone({
  level,
  items,
  onEarnStars,
}: {
  level: string;
  items: ErrorDetectiveItem[];
  onEarnStars: (n: number) => void;
}) {
  const [clickedWord, setClickedWord] = useState<Record<string, number>>({});
  const [fixedChoice, setFixedChoice] = useState<Record<string, string>>({});

  useEffect(() => {
    setClickedWord({});
    setFixedChoice({});
  }, [level]);

  return (
    <div className="gr-zone">
      <p style={{ fontSize: "14.5px", color: "var(--muted)" }}>
        🔍 <strong>Step 1:</strong> Tap the ONE grammar mistake hiding in each
        sentence. <strong>Step 2:</strong> Choose the right correction!
      </p>

      {items.map((item, idx) => {
        const tappedIdx = clickedWord[item.id];
        const foundBug = tappedIdx === item.wrongIndex;
        const chosenFix = fixedChoice[item.id];
        const isSolved = chosenFix === item.correctFix;

        return (
          <article key={item.id} className="gr-detective-card">
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span className="ks-tech-pill">
                Case #{idx + 1} · {item.grammarPoint}
              </span>
              {isSolved && (
                <span style={{ color: "#15803d", fontWeight: 900 }}>
                  ✓ Case Solved (+2⭐)
                </span>
              )}
            </div>

            <div className="gr-sentence-tokens">
              {item.tokens.map((tok, tokIdx) => {
                let chipClass = "";
                let displayTok = tok;

                if (tokIdx === item.wrongIndex && isSolved) {
                  chipClass = "fixed-bug";
                  displayTok = item.correctFix;
                } else if (tokIdx === item.wrongIndex && foundBug) {
                  chipClass = "found-bug";
                } else if (tappedIdx === tokIdx && !foundBug) {
                  chipClass = "safe-word";
                }

                return (
                  <button
                    key={`${tok}-${tokIdx}`}
                    type="button"
                    className={`gr-token-chip ${chipClass}`}
                    onClick={() =>
                      setClickedWord((prev) => ({ ...prev, [item.id]: tokIdx }))
                    }
                  >
                    {displayTok}
                  </button>
                );
              })}
            </div>

            {tappedIdx !== undefined && !foundBug && (
              <div className="vc-mic-feedback retry">
                “{item.tokens[tappedIdx]}” is grammatically fine! Keep looking
                for the real mistake in the sentence.
              </div>
            )}

            {foundBug && (
              <div className="vc-chunk-practice">
                <p style={{ marginBottom: "8px" }}>
                  🎯 You spotted the error{" "}
                  <strong>“{item.tokens[item.wrongIndex]}”</strong>! Now choose
                  the right fix:
                </p>
                <div className="ks-grammar-opts">
                  {item.options.map((opt) => {
                    const isRight = opt === item.correctFix;
                    let cls = "";
                    if (chosenFix) {
                      if (isRight) cls = "correct";
                      else if (chosenFix === opt) cls = "wrong";
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={`ks-opt-pill ${cls}`}
                        onClick={() => {
                          if (!chosenFix && isRight) onEarnStars(2);
                          setFixedChoice((prev) => ({
                            ...prev,
                            [item.id]: opt,
                          }));
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {chosenFix && (
                  <div
                    className={`vc-mic-feedback ${isSolved ? "ok" : "retry"}`}
                    style={{ marginTop: "12px" }}
                  >
                    📘 <strong>Why?</strong> {item.explanation}
                  </div>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

/* ==========================================================================
   2.4 GRAMMAR QUIZ SHOW & TEAM BATTLE (#G4)
   ========================================================================== */
function GrammarQuizShowZone({
  level,
  items,
  onEarnStars,
}: {
  level: string;
  items: GrammarQuizItem[];
  onEarnStars: (n: number) => void;
}) {
  const [mode, setMode] = useState<"solo" | "teams">("teams");
  const [teamCount, setTeamCount] = useState<2 | 3 | 4>(2);
  const [scores, setScores] = useState<number[]>([0, 0, 0, 0]);
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<"A" | "B" | "C" | null>(null);

  useEffect(() => {
    setQIdx(0);
    setPicked(null);
    setScores([0, 0, 0, 0]);
  }, [level, mode, teamCount]);

  const currentQ = items[qIdx % Math.max(1, items.length)];
  const activeTeam = qIdx % teamCount;

  if (!currentQ) return null;

  const handleChoose = (letter: "A" | "B" | "C") => {
    if (picked) return;
    setPicked(letter);
    if (letter === currentQ.correct) {
      onEarnStars(1);
      if (mode === "teams") {
        setScores((prev) =>
          prev.map((sc, idx) => (idx === activeTeam ? sc + 10 : sc)),
        );
      } else {
        setScores((prev) => [prev[0] + 10, 0, 0, 0]);
      }
    }
  };

  return (
    <div className="gr-zone">
      <div className="vc-view-controls">
        <div className="vc-mode-switch">
          <button
            type="button"
            className={mode === "teams" ? "active" : ""}
            onClick={() => setMode("teams")}
          >
            🏆 Classroom Team Battle
          </button>
          <button
            type="button"
            className={mode === "solo" ? "active" : ""}
            onClick={() => setMode("solo")}
          >
            🧑‍🎓 Solo Self-Study
          </button>
        </div>

        {mode === "teams" && (
          <div className="vc-topic-pills">
            {([2, 3, 4] as const).map((n) => (
              <button
                key={n}
                type="button"
                className={`vc-topic-btn ${teamCount === n ? "active" : ""}`}
                onClick={() => setTeamCount(n)}
              >
                {n} Teams
              </button>
            ))}
          </div>
        )}
      </div>

      {mode === "teams" && (
        <div className="gr-team-bar">
          {Array.from({ length: teamCount }).map((_, tIdx) => (
            <div
              key={tIdx}
              className={`gr-team-box ${activeTeam === tIdx ? "active-turn" : ""}`}
            >
              <div>
                <small style={{ color: "var(--muted)", fontWeight: 800 }}>
                  {activeTeam === tIdx ? "👉 CURRENT TURN" : "WAITING"}
                </small>
                <strong style={{ display: "block" }}>
                  Team {["🦁 Lions", "🐬 Dolphins", "🦅 Eagles", "🐼 Pandas"][tIdx]}
                </strong>
              </div>
              <span className="gr-team-score">{scores[tIdx]} pts</span>
            </div>
          ))}
        </div>
      )}

      <div className="gr-quiz-stage">
        <div className="gr-quiz-meta">
          <span>
            Question <strong>{qIdx + 1}</strong> of{" "}
            <strong>{items.length}</strong> · {currentQ.topic}
          </span>
          {mode === "solo" && <span>⭐ Score: {scores[0]} pts</span>}
        </div>

        <h2 className="gr-quiz-question">{currentQ.question}</h2>

        <div className="gr-quiz-options">
          {currentQ.options.map((opt, i) => {
            const letter = (["A", "B", "C"] as const)[i];
            let cls = "";
            if (picked) {
              if (letter === currentQ.correct) cls = "correct";
              else if (picked === letter) cls = "wrong";
            }

            return (
              <button
                key={letter}
                type="button"
                disabled={Boolean(picked)}
                className={`gr-quiz-opt ${cls}`}
                onClick={() => handleChoose(letter)}
              >
                <span className="opt-letter">{letter}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {picked && (
          <div className="gr-explain-banner">
            <div>
              <strong>
                {picked === currentQ.correct
                  ? "🎉 +10 Points! Correct!"
                  : `💡 Nice try! Correct answer: ${currentQ.correct}`}
              </strong>
              <p style={{ marginTop: "4px", color: "#e5f5ee" }}>
                {currentQ.explanation}
              </p>
            </div>

            <button
              type="button"
              className="join-button"
              onClick={() => {
                setQIdx((i) => (i + 1) % items.length);
                setPicked(null);
              }}
            >
              Next Question →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}