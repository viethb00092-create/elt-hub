import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useCurriculum } from "../contexts/CurriculumContext";
import { useLanguage } from "../contexts/LanguageContext";
import { useLevel } from "../contexts/LevelContext";
import {
  ListeningLesson,
  ReadingGlossaryItem,
  ReadingPassage,
  SpeakingTask,
  WritingPrompt,
} from "../data/skillsCurriculum";
import {
  isSpeechRecognitionSupported,
  speakText,
} from "../lib/speechHelper";
import "../styles/skills.css";
import { VideoEmbed } from "./RichContent";

export function SkillsWorkspace({ subSlug }: { subSlug: string }) {
  const { level, addStars } = useLevel();
  const { lang } = useLanguage();
  const isVi = lang === "vi";

  const {
    getMergedListeningLessons,
    getMergedReadingPassages,
    getMergedWritingPrompts,
    getMergedSpeakingTasks,
  } = useCurriculum();

  const listeningList = useMemo(
    () => getMergedListeningLessons(level),
    [getMergedListeningLessons, level],
  );
  const readingList = useMemo(
    () => getMergedReadingPassages(level),
    [getMergedReadingPassages, level],
  );
  const writingList = useMemo(
    () => getMergedWritingPrompts(level),
    [getMergedWritingPrompts, level],
  );
  const speakingList = useMemo(
    () => getMergedSpeakingTasks(level),
    [getMergedSpeakingTasks, level],
  );

  if (subSlug === "reading") {
    return (
      <SmartReadingZone
        level={level}
        passages={readingList}
        isVi={isVi}
        onEarnStars={addStars}
      />
    );
  }

  if (subSlug === "writing") {
    return (
      <WritingStudioZone
        level={level}
        prompts={writingList}
        onEarnStars={addStars}
      />
    );
  }

  if (subSlug === "speaking") {
    return (
      <SpeakingLabZone
        level={level}
        tasks={speakingList}
        onEarnStars={addStars}
      />
    );
  }

  return (
    <ListeningLabZone
      level={level}
      lessons={listeningList}
      onEarnStars={addStars}
    />
  );
}

/* ==========================================================================
   3.1 LISTENING LAB (#S1): Multi-Voice Dialogue + Synced Script + Quiz
   ========================================================================== */
function ListeningLabZone({
  level,
  lessons,
  onEarnStars,
}: {
  level: string;
  lessons: ListeningLesson[];
  onEarnStars: (n: number) => void;
}) {
  const [lessonIdx, setLessonIdx] = useState(0);
  const [speed, setSpeed] = useState<0.78 | 0.96>(0.96);
  const [showScript, setShowScript] = useState(true);
  const [activeLineIdx, setActiveLineIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const playTimersRef = useRef<number[]>([]);

  const stopAllAudio = () => {
    playTimersRef.current.forEach((id) => window.clearTimeout(id));
    playTimersRef.current = [];
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setActiveLineIdx(null);
  };

  useEffect(() => {
    stopAllAudio();
    setLessonIdx(0);
    setAnswers({});
    return () => stopAllAudio();
  }, [level]);

  const lesson = lessons[lessonIdx % Math.max(1, lessons.length)];
  if (!lesson) return null;

  const playSingleLine = (idx: number) => {
    stopAllAudio();
    const line = lesson.transcript[idx];
    if (!line) return;
    setActiveLineIdx(idx);
    speakText(line.text, {
      accent: line.voiceGender === "male" ? "en-GB" : "en-US",
      rate: speed,
    });
  };

  const playFullDialogue = () => {
    stopAllAudio();
    let cumulativeMs = 0;

    lesson.transcript.forEach((line, idx) => {
      const wordCount = line.text.split(/\s+/).length;
      const estimatedDurationMs = Math.max(
        2400,
        Math.round((wordCount / (speed * 2.3)) * 1000) + 650,
      );

      const timerId = window.setTimeout(() => {
        setActiveLineIdx(idx);
        speakText(line.text, {
          accent: line.voiceGender === "male" ? "en-GB" : "en-US",
          rate: speed,
        });
      }, cumulativeMs);

      playTimersRef.current.push(timerId);
      cumulativeMs += estimatedDurationMs;
    });

    const endTimer = window.setTimeout(() => {
      setActiveLineIdx(null);
    }, cumulativeMs + 500);
    playTimersRef.current.push(endTimer);
  };

  return (
    <div className="sk-zone">
      {lessons.length > 1 && (
        <div className="vc-topic-pills">
          {lessons.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`vc-topic-btn ${lessonIdx === i ? "active" : ""}`}
              onClick={() => {
                stopAllAudio();
                setLessonIdx(i);
                setAnswers({});
              }}
            >
              🎧 {item.title}
            </button>
          ))}
        </div>
      )}

      {/* Top Audio Control Deck */}
      <div className="sk-audio-bar">
        <div>
          <span className="ks-tech-pill">{lesson.examPartBadge}</span>
          <h3 style={{ fontSize: "21px", marginTop: "6px", color: "white" }}>
            {lesson.title}
          </h3>
          <p style={{ fontSize: "13.5px", color: "#cde7dc" }}>
            {lesson.situation}
          </p>
        </div>

        <div className="sk-audio-controls">
          <button
            type="button"
            className="sk-audio-btn active"
            onClick={playFullDialogue}
          >
            ▶️ Play Full Audio
          </button>
          <button type="button" className="sk-audio-btn" onClick={stopAllAudio}>
            ⏹ Stop
          </button>
          <button
            type="button"
            className={`sk-audio-btn ${speed === 0.78 ? "active" : ""}`}
            onClick={() => setSpeed((s) => (s === 0.96 ? 0.78 : 0.96))}
          >
            {speed === 0.78 ? "🐢 Slow 0.78x" : "🐇 Normal 1.0x"}
          </button>
          <button
            type="button"
            className="sk-audio-btn"
            onClick={() => setShowScript((s) => !s)}
          >
            {showScript ? "🙈 Exam Mode (Hide Script)" : "📖 Show Transcript"}
          </button>
        </div>
      </div>

      {lesson.videoUrl && (
        <VideoEmbed url={lesson.videoUrl} title={lesson.title} />
      )}

      <div className="sk-listen-split">
        {/* Left: Synced Interactive Transcript */}
        <div className="sk-transcript-card">
          <strong>📜 Interactive Audio Transcript</strong>
          {showScript ? (
            <div className="sk-dialogue-list">
              {lesson.transcript.map((line, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => playSingleLine(idx)}
                  className={`sk-dialogue-line ${activeLineIdx === idx ? "speaking-now" : ""}`}
                >
                  <span className="sk-speaker-tag">{line.speaker}</span>
                  <span style={{ fontSize: "14.5px", lineHeight: 1.5 }}>
                    {line.text}
                  </span>
                  <span>🔊</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="sk-hidden-script-box">
              <div style={{ fontSize: "34px", marginBottom: "8px" }}>🎧</div>
              <strong>Exam Mode Active — Transcript Hidden!</strong>
              <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "4px" }}>
                Listen carefully to the audio above and answer the comprehension
                questions on the right. Click "Show Transcript" afterwards to
                check your keywords!
              </p>
            </div>
          )}
        </div>

        {/* Right: Comprehension Check */}
        <div className="sk-questions-card">
          <strong>✅ Listening Comprehension Check</strong>
          <div className="ks-quiz-stack" style={{ marginTop: "12px" }}>
            {lesson.questions.map((q, qIdx) => {
              const picked = answers[qIdx];
              return (
                <div key={qIdx} className="ks-grammar-qcard">
                  <strong>
                    {qIdx + 1}. {q.question}
                  </strong>
                  <div className="ks-grammar-opts">
                    {q.options.map((opt, optIdx) => {
                      const letter = ["A", "B", "C"][optIdx];
                      let cls = "";
                      if (picked) {
                        if (letter === q.correct) cls = "correct";
                        else if (picked === letter) cls = "wrong";
                      }
                      return (
                        <button
                          key={letter}
                          type="button"
                          className={`ks-opt-pill ${cls}`}
                          onClick={() => {
                            if (!picked && letter === q.correct) onEarnStars(2);
                            setAnswers((prev) => ({
                              ...prev,
                              [qIdx]: letter,
                            }));
                          }}
                        >
                          {letter}. {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked && (
                    <p
                      style={{
                        marginTop: "8px",
                        fontSize: "12.5px",
                        color: "#15803d",
                        fontWeight: 700,
                      }}
                    >
                      💡 {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   3.2 SMART READING (#S2): Digital Highlighter + Tap Glossary + Evidence Check
   ========================================================================== */
function SmartReadingZone({
  level,
  passages,
  isVi,
  onEarnStars,
}: {
  level: string;
  passages: ReadingPassage[];
  isVi: boolean;
  onEarnStars: (n: number) => void;
}) {
  const [pIdx, setPIdx] = useState(0);
  const [penColor, setPenColor] = useState<"none" | "yellow" | "mint">(
    "yellow",
  );
  const [highlights, setHighlights] = useState<
    Record<number, "yellow" | "mint">
  >({});
  const [activeGlossary, setActiveGlossary] =
    useState<ReadingGlossaryItem | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showEvidenceIdx, setShowEvidenceIdx] = useState<number | null>(null);

  useEffect(() => {
    setPIdx(0);
    setHighlights({});
    setActiveGlossary(null);
    setAnswers({});
    setShowEvidenceIdx(null);
  }, [level]);

  const passage = passages[pIdx % Math.max(1, passages.length)];
  if (!passage) return null;

  const renderSentenceWithGlossary = (sentence: string) => {
    if (passage.glossary.length === 0) return sentence;
    const escapedWords = passage.glossary.map((g) =>
      g.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    );
    const regex = new RegExp(`\\b(${escapedWords.join("|")})\\b`, "gi");
    const tokens = sentence.split(regex);

    return tokens.map((tok, i) => {
      const matched = passage.glossary.find(
        (g) => g.word.toLowerCase() === tok.toLowerCase(),
      );
      if (matched) {
        return (
          <span
            key={i}
            className="sk-glossary-word"
            onClick={(e) => {
              e.stopPropagation();
              setActiveGlossary(matched);
              speakText(matched.word);
            }}
            title="Tap to see dictionary & audio"
          >
            {tok}
          </span>
        );
      }
      return <Fragment key={i}>{tok}</Fragment>;
    });
  };

  return (
    <div className="sk-zone">
      {passages.length > 1 && (
        <div className="vc-topic-pills">
          {passages.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              className={`vc-topic-btn ${pIdx === idx ? "active" : ""}`}
              onClick={() => {
                setPIdx(idx);
                setHighlights({});
                setAnswers({});
                setActiveGlossary(null);
                setShowEvidenceIdx(null);
              }}
            >
              📖 {p.title}
            </button>
          ))}
        </div>
      )}

      {/* Digital Highlighter & Read-Aloud Toolbar */}
      <div className="sk-highlighter-bar">
        <div className="sk-pen-group">
          <span>🖍️ Evidence Highlighter:</span>
          <button
            type="button"
            className={`sk-pen-btn ${penColor === "yellow" ? "active-yellow" : ""}`}
            onClick={() => setPenColor("yellow")}
          >
            💛 Yellow Pen
          </button>
          <button
            type="button"
            className={`sk-pen-btn ${penColor === "mint" ? "active-mint" : ""}`}
            onClick={() => setPenColor("mint")}
          >
            💚 Mint Pen
          </button>
          <button
            type="button"
            className="sk-pen-btn"
            onClick={() => setHighlights({})}
          >
            🧹 Clear Marks
          </button>
        </div>

        <button
          type="button"
          className="ks-secondary-btn"
          onClick={() =>
            speakText(passage.sentences.join(" "), { rate: 0.92 })
          }
        >
          🔊 Read Aloud Passage
        </button>
      </div>

      <div className="sk-listen-split">
        {/* Left: Highlightable Story + Tap Dictionary */}
        <div>
          <article className="sk-reading-passage">
            <span className="ks-tech-pill">{passage.genreBadge}</span>
            <h2 style={{ fontSize: "24px", margin: "6px 0 12px" }}>
              {passage.title}
            </h2>
            <p style={{ fontSize: "12px", color: "var(--muted)", marginBottom: "12px" }}>
              💡 <strong>Tip:</strong> Click any sentence to highlight exam
              evidence, or tap{" "}
              <span className="sk-glossary-word">dotted words</span> for instant
              audio definitions!
            </p>

            <div>
              {passage.sentences.map((sent, sIdx) => {
                const hl = highlights[sIdx];
                const isEv = showEvidenceIdx === sIdx;
                return (
                  <span
                    key={sIdx}
                    onClick={() => {
                      if (penColor === "none") return;
                      setHighlights((prev) => {
                        const next = { ...prev };
                        if (next[sIdx] === penColor) delete next[sIdx];
                        else next[sIdx] = penColor;
                        return next;
                      });
                    }}
                    className={`sk-sentence-span ${hl ? `hl-${hl}` : ""} ${isEv ? "evidence-reveal" : ""}`}
                  >
                    {renderSentenceWithGlossary(sent)}{" "}
                  </span>
                );
              })}
            </div>
          </article>

          {activeGlossary && (
            <div className="sk-glossary-popover">
              <div>
                <strong style={{ fontSize: "18px", color: "var(--green)" }}>
                  📖 {activeGlossary.word}
                </strong>{" "}
                <span className="vc-ipa">{activeGlossary.ipa}</span>
                <p style={{ fontSize: "13.5px", marginTop: "3px" }}>
                  {activeGlossary.meaningEn}
                </p>
                <p className="vc-vi-hint">
                  🇻🇳 {activeGlossary.meaningVi}{" "}
                  {!isVi && "(Toggle EN+VI in header for more hints)"}
                </p>
              </div>
              <button
                type="button"
                className="join-button"
                onClick={() => speakText(activeGlossary.word)}
              >
                🔊 Pronounce
              </button>
            </div>
          )}
        </div>

        {/* Right: Reading Comprehension + Show Evidence Button */}
        <div className="sk-questions-card">
          <strong>🎯 Reading Comprehension & Evidence Finder</strong>
          <div className="ks-quiz-stack" style={{ marginTop: "12px" }}>
            {passage.questions.map((q, qIdx) => {
              const picked = answers[qIdx];
              return (
                <div key={qIdx} className="ks-grammar-qcard">
                  <strong>
                    Q{qIdx + 1}. {q.question}
                  </strong>
                  <div className="ks-grammar-opts">
                    {q.options.map((opt, oIdx) => {
                      const letter = ["A", "B", "C"][oIdx];
                      let cls = "";
                      if (picked) {
                        if (letter === q.correct) cls = "correct";
                        else if (picked === letter) cls = "wrong";
                      }
                      return (
                        <button
                          key={letter}
                          type="button"
                          className={`ks-opt-pill ${cls}`}
                          onClick={() => {
                            if (!picked && letter === q.correct) onEarnStars(2);
                            setAnswers((prev) => ({
                              ...prev,
                              [qIdx]: letter,
                            }));
                            setShowEvidenceIdx(q.evidenceSentenceIndex);
                          }}
                        >
                          {letter}. {opt}
                        </button>
                      );
                    })}
                  </div>

                  {picked && (
                    <div style={{ marginTop: "10px", fontSize: "12.5px" }}>
                      <p style={{ color: "#15803d", fontWeight: 700 }}>
                        ✓ {q.explanation}
                      </p>
                      <button
                        type="button"
                        className="vc-inline-next"
                        style={{ marginLeft: 0, marginTop: "4px" }}
                        onClick={() =>
                          setShowEvidenceIdx(q.evidenceSentenceIndex)
                        }
                      >
                        🔍 Spotlight Evidence Sentence #{q.evidenceSentenceIndex + 1} in Text
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   3.3 WRITING STUDIO (#S3): Word Bank + Live Rubric Checklist + AI Coach
   ========================================================================== */
function WritingStudioZone({
  level,
  prompts,
  onEarnStars,
}: {
  level: string;
  prompts: WritingPrompt[];
  onEarnStars: (n: number) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [draft, setDraft] = useState("");
  const [showSample, setShowSample] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [checkingAi, setCheckingAi] = useState(false);

  useEffect(() => {
    setIdx(0);
    setDraft("");
    setShowSample(false);
    setAiFeedback(null);
  }, [level]);

  const promptItem = prompts[idx % Math.max(1, prompts.length)];
  if (!promptItem) return null;

  const wordsTyped = draft
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = wordsTyped.length;

  const usedBankWords = promptItem.wordBank.filter((w) =>
    draft.toLowerCase().includes(w.toLowerCase()),
  );
  const usedConnector = promptItem.connectors.some((c) =>
    draft.toLowerCase().includes(c.replace(/[,!]/g, "").toLowerCase()),
  );
  const hasProperPunctuation =
    /^[A-Z]/.test(draft.trim()) && /[.!?]$/.test(draft.trim());

  const insertSnippet = (snippet: string) => {
    setDraft((prev) => {
      const sep = prev && !prev.endsWith(" ") && !prev.endsWith("\n") ? " " : "";
      return `${prev}${sep}${snippet} `;
    });
  };

  const handleRunWritingCoach = async () => {
    if (wordCount < 5) return;
    setCheckingAi(true);
    setAiFeedback(null);

    const geminiKey = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();
    if (geminiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text:
                        `You are a warm, encouraging Cambridge Primary & KET English teacher.\n` +
                        `Task (${promptItem.taskBadge}): ${promptItem.instructions}\n` +
                        `Student's writing (${wordCount} words): "${draft}"\n` +
                        `Give short, kid-friendly feedback in 4 bullet points:\n` +
                        `🌟 Star 1 (Content): ...\n🌟 Star 2 (Vocabulary/Linking): ...\n💡 One Wish (1 gentle grammar/spelling fix): ...\n✨ Upgraded Sentence Example: ...`,
                    },
                  ],
                },
              ],
            }),
          },
        );
        if (res.ok) {
          const data = await res.json();
          const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) {
            setAiFeedback(reply);
            onEarnStars(3);
            setCheckingAi(false);
            return;
          }
        }
      } catch {
        // Fallback to instant local rubric coach below
      }
    }

    // Instant Offline Rubric Coach (Always works 100% in class even without API key)
    const starsEarned =
      (wordCount >= promptItem.minWords ? 1 : 0) +
      (usedBankWords.length >= 2 ? 1 : 0) +
      (usedConnector ? 1 : 0) +
      (hasProperPunctuation ? 1 : 0);

    onEarnStars(Math.max(1, starsEarned));
    setAiFeedback(
      `🌟 Content & Length: You wrote ${wordCount} words (Target: ${promptItem.minWords}+ words) — ${wordCount >= promptItem.minWords ? "Fantastic length!" : "Add 1 more detail sentence to hit the target!"}\n` +
        `🌟 Vocabulary Power: You used ${usedBankWords.length} target word(s) (${usedBankWords.join(", ") || "try clicking words from the Word Bank!"}).\n` +
        `💡 Linking & Mechanics: ${usedConnector ? "Great use of linking phrases!" : "Try adding a time connector like '" + promptItem.connectors[0] + "'."} ${hasProperPunctuation ? "Capital letters and ending punctuation look clean!" : "Remember to start with a CAPITAL letter and end with a full stop (.) or (!)."}\n` +
        `✨ Tip: Compare your draft with the Model Answer to see how ideas connect! (+${Math.max(1, starsEarned)}⭐)`,
    );
    setCheckingAi(false);
  };

  return (
    <div className="sk-zone">
      {prompts.length > 1 && (
        <div className="vc-topic-pills">
          {prompts.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className={`vc-topic-btn ${idx === i ? "active" : ""}`}
              onClick={() => {
                setIdx(i);
                setDraft("");
                setShowSample(false);
                setAiFeedback(null);
              }}
            >
              ✍️ {p.title}
            </button>
          ))}
        </div>
      )}

      <div className="sk-writing-grid">
        {/* Left: Prompt Clues & Click-to-Insert Scaffolding */}
        <div className="sk-transcript-card">
          <span className="ks-tech-pill">{promptItem.taskBadge}</span>
          <h3 style={{ fontSize: "21px", margin: "8px 0" }}>
            {promptItem.title}
          </h3>
          <p style={{ fontSize: "14px", color: "var(--ink)", marginBottom: "12px" }}>
            {promptItem.instructions}
          </p>

          <div style={{ display: "grid", gap: "8px", marginBottom: "16px" }}>
            {promptItem.scenarioOrPictures.map((clue, cIdx) => (
              <div
                key={cIdx}
                style={{
                  padding: "10px 12px",
                  borderRadius: "11px",
                  background: "white",
                  border: "1px solid var(--line)",
                  fontSize: "13.5px",
                  fontWeight: 700,
                }}
              >
                {clue}
              </div>
            ))}
          </div>

          <div style={{ marginBottom: "12px" }}>
            <strong style={{ fontSize: "12.5px", display: "block", marginBottom: "6px" }}>
              🧩 Tap to Insert Useful Connectors:
            </strong>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {promptItem.connectors.map((conn) => (
                <button
                  key={conn}
                  type="button"
                  className="sk-chip-insert"
                  onClick={() => insertSnippet(conn)}
                >
                  + {conn}
                </button>
              ))}
            </div>
          </div>

          <div>
            <strong style={{ fontSize: "12.5px", display: "block", marginBottom: "6px" }}>
              🎒 Tap to Insert Target Word Bank:
            </strong>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {promptItem.wordBank.map((w) => (
                <button
                  key={w}
                  type="button"
                  className="sk-chip-insert"
                  onClick={() => insertSnippet(w)}
                >
                  + {w}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Editor, Live Rubric Tracker & AI Writing Coach */}
        <div className="sk-questions-card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "8px",
            }}
          >
            <strong>📝 Your Writing Pad</strong>
            <span
              className="ks-code-tag"
              style={{
                background:
                  wordCount >= promptItem.minWords ? "#dcfce7" : "#fef3c7",
                color:
                  wordCount >= promptItem.minWords ? "#15803d" : "#92400e",
              }}
            >
              {wordCount} / {promptItem.minWords}+ words
            </span>
          </div>

          <textarea
            className="sk-writing-textarea"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Start typing here, or click connectors & words on the left..."
          />

          {/* Live Cambridge Self-Check */}
          <div className="sk-checklist-grid">
            <div
              className={`sk-check-item ${wordCount >= promptItem.minWords ? "passed" : ""}`}
            >
              {wordCount >= promptItem.minWords ? "✓" : "○"} Word Target (
              {promptItem.minWords}+ words)
            </div>
            <div
              className={`sk-check-item ${usedBankWords.length >= 2 ? "passed" : ""}`}
            >
              {usedBankWords.length >= 2 ? "✓" : "○"} 2+ Topic Keywords (
              {usedBankWords.length})
            </div>
            <div className={`sk-check-item ${usedConnector ? "passed" : ""}`}>
              {usedConnector ? "✓" : "○"} Time / Linking Phrase
            </div>
            <div
              className={`sk-check-item ${hasProperPunctuation ? "passed" : ""}`}
            >
              {hasProperPunctuation ? "✓" : "○"} Capital & Ending (. ! ?)
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
              marginTop: "16px",
            }}
          >
            <button
              type="button"
              className="join-button"
              disabled={checkingAi || wordCount < 5}
              onClick={handleRunWritingCoach}
            >
              {checkingAi
                ? "✨ Checking Writing..."
                : "✨ Check My Writing (+Stars)"}
            </button>
            <button
              type="button"
              className="ks-secondary-btn"
              onClick={() => setShowSample((s) => !s)}
            >
              {showSample ? "Hide Model Answer" : "👀 View Model Answer"}
            </button>
          </div>

          {aiFeedback && (
            <div
              className="vc-mic-feedback ok"
              style={{ marginTop: "14px", whiteSpace: "pre-line", lineHeight: 1.6 }}
            >
              {aiFeedback}
            </div>
          )}

          {showSample && (
            <div
              className="vc-watchout-box"
              style={{ marginTop: "14px", whiteSpace: "pre-line" }}
            >
              <strong>🌟 Band-5 Model Answer:</strong>
              <p style={{ marginTop: "6px" }}>{promptItem.sampleAnswer}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   3.4 SPEAKING LAB (#S4): Word-by-Word AI Pronunciation + Voice Recorder
   ========================================================================== */
function SpeakingLabZone({
  level,
  tasks,
  onEarnStars,
}: {
  level: string;
  tasks: SpeakingTask[];
  onEarnStars: (n: number) => void;
}) {
  const [taskIdx, setTaskIdx] = useState(0);
  const [sentIdx, setSentIdx] = useState(0);
  const [listeningMic, setListeningMic] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  // Voice Recorder for Exam Speaking Card
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerIntervalRef = useRef<number | null>(null);

  const task = tasks[taskIdx % Math.max(1, tasks.length)];

  useEffect(() => {
    setTaskIdx(0);
    setSentIdx(0);
    setSpokenTranscript(null);
    setMicError(null);
    setAudioUrl(null);
    setRecording(false);
  }, [level]);

  useEffect(() => {
    if (task) setSecondsLeft(task.promptCard.timerSeconds);
  }, [task]);

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) window.clearInterval(timerIntervalRef.current);
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  if (!task) return null;

  const currentSentence =
    task.pronunciationSentences[
      sentIdx % Math.max(1, task.pronunciationSentences.length)
    ];

  const handleSentenceMicCheck = () => {
    if (!isSpeechRecognitionSupported()) {
      setMicError("Please open in Google Chrome or Microsoft Edge for AI microphone scoring.");
      return;
    }

    const win = window as unknown as Record<string, any>;
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;

    setListeningMic(true);
    setMicError(null);

    rec.onresult = (event: any) => {
      const raw = event.results?.[0]?.[0]?.transcript || "";
      setSpokenTranscript(raw);
      setListeningMic(false);
      onEarnStars(2);
    };

    rec.onerror = () => {
      setListeningMic(false);
      setMicError("Could not hear clearly. Check microphone permission and try again!");
    };

    rec.start();
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        onEarnStars(3);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setSecondsLeft(task.promptCard.timerSeconds);

      if (timerIntervalRef.current) window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = window.setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            stopVoiceRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch {
      setMicError("Microphone access was blocked. Please allow microphone access in your browser bar.");
    }
  };

  const stopVoiceRecording = () => {
    if (timerIntervalRef.current) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const spokenWordsSet = new Set(
    (spokenTranscript || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter(Boolean),
  );

  return (
    <div className="sk-zone">
      {/* Part A: AI Sentence Pronunciation Scorer */}
      {currentSentence && (
        <div className="sk-pronun-card">
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
            <div>
              <span className="ks-tech-pill">
                🎙️ Part A: AI Sentence Pronunciation Check
              </span>
              <h3 style={{ fontSize: "20px", marginTop: "6px" }}>
                Sentence {sentIdx + 1} of {task.pronunciationSentences.length}
              </h3>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                className="ks-secondary-btn"
                onClick={() =>
                  speakText(currentSentence.text, {
                    accent: "en-GB",
                    rate: 0.96,
                  })
                }
              >
                🇬🇧 Normal
              </button>
              <button
                type="button"
                className="ks-secondary-btn"
                onClick={() =>
                  speakText(currentSentence.text, {
                    accent: "en-GB",
                    rate: 0.68,
                  })
                }
              >
                🐢 Slow
              </button>
              <button
                type="button"
                className="join-button"
                onClick={handleSentenceMicCheck}
              >
                {listeningMic ? "🎙️ Speak Now..." : "🎤 Read Aloud"}
              </button>
            </div>
          </div>

          {/* Clickable Word-by-Word Pronunciation Display */}
          <div className="sk-word-diff-row">
            {currentSentence.text.split(/\s+/).map((w, i) => {
              const cleanW = w.toLowerCase().replace(/[^a-z0-9]/g, "");
              let diffCls = "";
              if (spokenTranscript !== null) {
                diffCls = spokenWordsSet.has(cleanW) ? "word-good" : "word-miss";
              }
              return (
                <button
                  key={`${w}-${i}`}
                  type="button"
                  className={`sk-diff-word ${diffCls}`}
                  onClick={() => speakText(w.replace(/[^a-zA-Z']/g, ""))}
                  title="Tap any word to hear its pronunciation"
                >
                  {w}
                </button>
              );
            })}
          </div>

          <p className="vc-ipa">
            IPA: {currentSentence.ipaHint} · 💡 {currentSentence.focusNote}
          </p>

          {spokenTranscript !== null && (
            <div className="vc-mic-feedback ok">
              🎙️ AI Heard: <strong>“{spokenTranscript}”</strong> — Green words
              were clear! Tap any orange word above to practice it again.
              <button
                type="button"
                className="vc-inline-next"
                onClick={() => {
                  setSentIdx(
                    (i) => (i + 1) % task.pronunciationSentences.length,
                  );
                  setSpokenTranscript(null);
                }}
              >
                Next Sentence →
              </button>
            </div>
          )}

          {micError && <div className="vc-mic-feedback retry">{micError}</div>}
        </div>
      )}

      {/* Part B: Cambridge Speaking Prompt Card + Classroom Voice Recorder */}
      <div className="sk-recorder-stage">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <span className="ks-tech-pill">{task.partBadge}</span>
            <h2 style={{ fontSize: "23px", marginTop: "6px" }}>
              {task.promptCard.VisualSceneEmoji} Part B: {task.title}
            </h2>
          </div>
          <span className="sk-timer-pill">⏱️ {secondsLeft}s Speaking Timer</span>
        </div>

        <p style={{ fontSize: "16.5px", fontWeight: 800, color: "var(--green)" }}>
          🗣️ {task.promptCard.topicQuestion}
        </p>

        <div className="sk-listen-split">
          <div className="sk-transcript-card">
            <strong>❓ Ideas & Follow-up Prompts:</strong>
            <ul style={{ marginTop: "8px", display: "grid", gap: "6px", fontSize: "14px" }}>
              {task.promptCard.followUpQuestions.map((fq, i) => (
                <li key={i}>{fq}</li>
              ))}
            </ul>
          </div>

          <div className="sk-transcript-card">
            <strong>🧱 Useful Sentence Starters (Scaffolding):</strong>
            <div style={{ marginTop: "8px", display: "grid", gap: "6px" }}>
              {task.promptCard.sentenceFrames.map((frame, i) => (
                <button
                  key={i}
                  type="button"
                  className="gr-example-btn"
                  onClick={() => speakText(frame.replace(/\.\.\./g, ""))}
                >
                  <span>{frame}</span>
                  <span>🔊</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "14px" }}>
          {!recording ? (
            <button
              type="button"
              className="join-button"
              onClick={startVoiceRecording}
            >
              🔴 Record My Answer ({task.promptCard.timerSeconds}s)
            </button>
          ) : (
            <button
              type="button"
              className="join-button"
              style={{ background: "#dc2626" }}
              onClick={stopVoiceRecording}
            >
              ⏹ Stop Recording & Save (+3⭐)
            </button>
          )}

          {audioUrl && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <strong style={{ fontSize: "13.5px", color: "#15803d" }}>
                ▶️ Listen to Your Recording:
              </strong>
              <audio controls src={audioUrl} style={{ height: "38px" }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}