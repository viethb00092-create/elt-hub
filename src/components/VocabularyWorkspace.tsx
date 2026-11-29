import { FormEvent, useEffect, useMemo, useState } from "react";
import { useCurriculum } from "../contexts/CurriculumContext";
import { useLanguage } from "../contexts/LanguageContext";
import { useLevel } from "../contexts/LevelContext";
import {
  PhonicsRulePack,
  VocabTopicPack,
  VocabWordItem,
  WordChunkItem,
} from "../data/vocabCurriculum";
import {
  isSpeechRecognitionSupported,
  listenAndCheckWord,
  speakText,
} from "../lib/speechHelper";

const MASTERED_STORAGE_KEY = "kidspark_mastered_words";

function renderHighlightedSentence(sentence: string) {
  const parts = sentence.split(/(\[[^\]]+\])/g);
  return parts.map((part, idx) => {
    if (part.startsWith("[") && part.endsWith("]")) {
      return (
        <strong key={idx} className="vc-sentence-highlight">
          {part.slice(1, -1)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function shuffleLetters(word: string, seed: number): string[] {
  const chars = word.toUpperCase().split("");
  for (let i = chars.length - 1; i > 0; i--) {
    const j = (i * 7 + seed * 13 + 3) % (i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }
  if (chars.join("") === word.toUpperCase() && chars.length > 1) {
    chars.reverse();
  }
  return chars;
}

export function VocabularyWorkspace({ subSlug }: { subSlug: string }) {
  const { level, levelMeta, addStars } = useLevel();
  const { lang } = useLanguage();
  const isVi = lang === "vi";

  const {
    getMergedVocabTopics,
    getMergedPhonicsPack,
    getMergedWordChunks,
  } = useCurriculum();

  const topics = useMemo(
    () => getMergedVocabTopics(level),
    [getMergedVocabTopics, level],
  );
  const phonicsPacks = useMemo(
    () => getMergedPhonicsPack(level),
    [getMergedPhonicsPack, level],
  );
  const chunks = useMemo(
    () => getMergedWordChunks(level),
    [getMergedWordChunks, level],
  );

  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    topics[0]?.id || "",
  );

  useEffect(() => {
    if (topics.length > 0 && !topics.some((t) => t.id === selectedTopicId)) {
      setSelectedTopicId(topics[0].id);
    }
  }, [topics, selectedTopicId]);

  const activeTopic =
    topics.find((t) => t.id === selectedTopicId) || topics[0];

  if (subSlug === "phonics-spelling") {
    return (
      <PhonicsSpellingZone
        level={level}
        phonicsPacks={phonicsPacks}
        words={activeTopic?.words || []}
        topics={topics}
        selectedTopicId={selectedTopicId}
        onSelectTopic={setSelectedTopicId}
        onEarnStars={addStars}
      />
    );
  }

  if (subSlug === "word-chunks") {
    return (
      <WordChunksZone
        level={level}
        chunks={chunks}
        onEarnStars={addStars}
      />
    );
  }

  if (subSlug === "vocab-arcade") {
    return (
      <VocabArcadeZone
        words={activeTopic?.words || []}
        topics={topics}
        selectedTopicId={selectedTopicId}
        onSelectTopic={setSelectedTopicId}
        onEarnStars={addStars}
      />
    );
  }

  return (
    <TopicWordBankZone
      topics={topics}
      activeTopic={activeTopic}
      selectedTopicId={selectedTopicId}
      onSelectTopic={setSelectedTopicId}
      isVi={isVi}
      levelLabel={levelMeta.shortLabel}
      onEarnStars={addStars}
    />
  );
}

function TopicWordBankZone({
  topics,
  activeTopic,
  selectedTopicId,
  onSelectTopic,
  isVi,
  levelLabel,
  onEarnStars,
}: {
  topics: VocabTopicPack[];
  activeTopic: VocabTopicPack | undefined;
  selectedTopicId: string;
  onSelectTopic: (id: string) => void;
  isVi: boolean;
  levelLabel: string;
  onEarnStars: (n: number) => void;
}) {
  const [viewMode, setViewMode] = useState<"grid" | "flashcard">("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [listeningWord, setListeningWord] = useState<string | null>(null);
  const [speechFeedback, setSpeechFeedback] = useState<
    Record<string, { ok: boolean; msg: string }>
  >({});

  const [mastered, setMastered] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(MASTERED_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setCardIndex(0);
    setIsFlipped(false);
  }, [selectedTopicId, viewMode]);

  const filteredWords = useMemo(() => {
    const list = activeTopic?.words || [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return list;
    return list.filter((w) =>
      `${w.word} ${w.clue} ${w.viHint}`.toLowerCase().includes(q),
    );
  }, [activeTopic, searchTerm]);

  const toggleMastered = (word: string) => {
    setMastered((prev) => {
      const exists = prev.includes(word);
      const next = exists ? prev.filter((w) => w !== word) : [...prev, word];
      if (!exists) onEarnStars(1);
      window.localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleMicPractice = (word: string) => {
    if (!isSpeechRecognitionSupported()) {
      setSpeechFeedback((prev) => ({
        ...prev,
        [word]: {
          ok: false,
          msg: "Open in Chrome or Edge to use microphone check.",
        },
      }));
      return;
    }

    setListeningWord(word);
    listenAndCheckWord(
      word,
      (res) => {
        setListeningWord(null);
        if (res.isMatch) {
          onEarnStars(1);
          setSpeechFeedback((prev) => ({
            ...prev,
            [word]: {
              ok: true,
              msg: `🌟 Great pronunciation! ("${res.transcript}") +1⭐`,
            },
          }));
        } else {
          setSpeechFeedback((prev) => ({
            ...prev,
            [word]: {
              ok: false,
              msg: `Heard "${res.transcript || "..."}" — listen 🐢 and try again!`,
            },
          }));
        }
      },
      (errMsg) => {
        setListeningWord(null);
        setSpeechFeedback((prev) => ({
          ...prev,
          [word]: { ok: false, msg: errMsg },
        }));
      },
    );
  };

  const currentCard = filteredWords[cardIndex];

  return (
    <div className="vc-zone">
      <div className="vc-toolbar">
        <div className="vc-topic-pills">
          {topics.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTopic(t.id)}
              className={`vc-topic-btn ${selectedTopicId === t.id ? "active" : ""}`}
            >
              <span>{t.icon}</span>
              <span>{isVi ? t.titleVi : t.titleEn}</span>
              <small>{t.words.length}</small>
            </button>
          ))}
        </div>

        <div className="vc-view-controls">
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Search ${levelLabel} words...`}
            className="vc-search-input"
          />
          <div className="vc-mode-switch">
            <button
              type="button"
              className={viewMode === "grid" ? "active" : ""}
              onClick={() => setViewMode("grid")}
            >
              🗂️ Cards ({filteredWords.length})
            </button>
            <button
              type="button"
              className={viewMode === "flashcard" ? "active" : ""}
              onClick={() => setViewMode("flashcard")}
            >
              🔄 3D Flip Deck
            </button>
          </div>
        </div>
      </div>

      {viewMode === "grid" && (
        <div className="vc-cards-grid">
          {filteredWords.map((item) => {
            const isKnown = mastered.includes(item.word);
            const fb = speechFeedback[item.word];
            const isRec = listeningWord === item.word;

            return (
              <article
                key={item.word}
                className={`vc-rich-card ${isKnown ? "is-mastered" : ""}`}
              >
                <div className="vc-card-head">
                  <span className="vc-emoji-box">{item.emoji}</span>
                  <div className="vc-head-titles">
                    <div className="vc-word-line">
                      <h3>{item.word}</h3>
                      <span className="vc-pos-tag">{item.pos}</span>
                    </div>
                    <span className="vc-ipa">{item.ipa}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleMastered(item.word)}
                    className={`vc-master-btn ${isKnown ? "done" : ""}`}
                    title="Mark word as mastered (+1 Star)"
                  >
                    {isKnown ? "✓ Mastered" : "☆ Learn"}
                  </button>
                </div>

                <div className="vc-audio-row">
                  <button
                    type="button"
                    onClick={() =>
                      speakText(item.word, { accent: "en-GB", rate: 0.98 })
                    }
                  >
                    🇬🇧 UK
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(item.word, { accent: "en-US", rate: 0.98 })
                    }
                  >
                    🇺🇸 US
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(item.word, { accent: "en-GB", rate: 0.68 })
                    }
                  >
                    🐢 Slow
                  </button>
                  <button
                    type="button"
                    className={`vc-mic-btn ${isRec ? "recording" : ""}`}
                    onClick={() => handleMicPractice(item.word)}
                  >
                    {isRec ? "🎙️ Listening..." : "🎤 Say It"}
                  </button>
                </div>

                {fb && (
                  <div className={`vc-mic-feedback ${fb.ok ? "ok" : "retry"}`}>
                    {fb.msg}
                  </div>
                )}

                <p className="vc-definition">{item.clue}</p>

                {isVi && (
                  <p className="vc-vi-hint">🇻🇳 Nghĩa: {item.viHint}</p>
                )}

                {item.collocation && (
                  <div className="vc-chunk-badge">
                    🧩 Chunk: <strong>{item.collocation}</strong>
                  </div>
                )}

                <button
                  type="button"
                  className="vc-example-box"
                  onClick={() =>
                    speakText(item.sentence, { accent: "en-GB", rate: 0.92 })
                  }
                >
                  <span>💬 {renderHighlightedSentence(item.sentence)}</span>
                  <span className="vc-play-mini">🔊</span>
                </button>
              </article>
            );
          })}
        </div>
      )}

      {viewMode === "flashcard" && currentCard && (
        <div className="vc-flashcard-stage">
          <div className="vc-deck-progress">
            Card <strong>{cardIndex + 1}</strong> of{" "}
            <strong>{filteredWords.length}</strong> · Click card to flip!
          </div>

          <div
            className={`vc-flip-card ${isFlipped ? "flipped" : ""}`}
            onClick={() => setIsFlipped((f) => !f)}
          >
            {!isFlipped ? (
              <div className="vc-flip-face vc-front">
                <span className="vc-big-emoji">{currentCard.emoji}</span>
                <h2>{currentCard.word}</h2>
                <p className="vc-ipa">{currentCard.ipa}</p>
                <div
                  className="vc-audio-row"
                  style={{ justifyContent: "center", marginTop: "12px" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() =>
                      speakText(currentCard.word, { accent: "en-GB" })
                    }
                  >
                    🇬🇧 Hear UK
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(currentCard.word, {
                        accent: "en-GB",
                        rate: 0.68,
                      })
                    }
                  >
                    🐢 Slow
                  </button>
                </div>
                <small className="vc-tap-hint">
                  👆 Tap card to see meaning & example
                </small>
              </div>
            ) : (
              <div className="vc-flip-face vc-back">
                <span className="vc-pos-tag">{currentCard.pos}</span>
                <h3>{currentCard.clue}</h3>
                <p className="vc-vi-hint">🇻🇳 {currentCard.viHint}</p>
                <div
                  className="vc-example-box"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakText(currentCard.sentence, { accent: "en-GB" });
                  }}
                >
                  💬 {renderHighlightedSentence(currentCard.sentence)} 🔊
                </div>
                <small className="vc-tap-hint">👆 Tap to flip back</small>
              </div>
            )}
          </div>

          <div className="vc-deck-nav">
            <button
              type="button"
              className="ks-secondary-btn"
              disabled={cardIndex === 0}
              onClick={() => {
                setCardIndex((i) => Math.max(0, i - 1));
                setIsFlipped(false);
              }}
            >
              ← Previous Word
            </button>
            <button
              type="button"
              className="join-button"
              onClick={() => {
                setCardIndex((i) => (i + 1) % filteredWords.length);
                setIsFlipped(false);
              }}
            >
              Next Word →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PhonicsSpellingZone({
  level,
  phonicsPacks,
  words,
  topics,
  selectedTopicId,
  onSelectTopic,
  onEarnStars,
}: {
  level: string;
  phonicsPacks: PhonicsRulePack[];
  words: VocabWordItem[];
  topics: VocabTopicPack[];
  selectedTopicId: string;
  onSelectTopic: (id: string) => void;
  onEarnStars: (n: number) => void;
}) {
  const [packIdx, setPackIdx] = useState(0);
  const phonicsPack = phonicsPacks[packIdx] || phonicsPacks[0];

  const [earAnswers, setEarAnswers] = useState<Record<number, string>>({});
  const [dictIndex, setDictIndex] = useState(0);
  const [typedWord, setTypedWord] = useState("");
  const [dictStatus, setDictStatus] = useState<"idle" | "correct" | "wrong">(
    "idle",
  );

  useEffect(() => {
    setPackIdx(0);
    setEarAnswers({});
    setDictIndex(0);
    setTypedWord("");
    setDictStatus("idle");
  }, [level, selectedTopicId]);

  const targetDictWord = words[dictIndex % Math.max(1, words.length)];
  const letterPool = useMemo(() => {
    if (!targetDictWord) return [];
    return shuffleLetters(targetDictWord.word, dictIndex + 1);
  }, [targetDictWord, dictIndex]);

  const handleCheckSpelling = (e: FormEvent) => {
    e.preventDefault();
    if (!targetDictWord) return;
    if (
      typedWord.trim().toLowerCase() === targetDictWord.word.trim().toLowerCase()
    ) {
      setDictStatus("correct");
      onEarnStars(2);
      speakText(`Correct! ${targetDictWord.word}`);
    } else {
      setDictStatus("wrong");
    }
  };

  return (
    <div className="vc-zone">
      {phonicsPack && (
        <div className="vc-panel">
          {phonicsPacks.length > 1 && (
            <div className="vc-topic-pills" style={{ marginBottom: "12px" }}>
              {phonicsPacks.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPackIdx(idx);
                    setEarAnswers({});
                  }}
                  className={`vc-topic-btn ${packIdx === idx ? "active" : ""}`}
                >
                  🔤 {p.title}
                </button>
              ))}
            </div>
          )}

          <div className="vc-panel-head">
            <span className="ks-tech-pill">{phonicsPack.focusBadge}</span>
            <h2>🔊 Part A: {phonicsPack.title}</h2>
            <p>{phonicsPack.tipEn}</p>
          </div>

          <div className="vc-phonics-grid">
            {phonicsPack.pairs.map((pair, idx) => {
              const chosen = earAnswers[idx];
              return (
                <div key={idx} className="vc-phonics-card">
                  <div className="vc-pair-compare">
                    <button
                      type="button"
                      className="vc-sound-box"
                      onClick={() => speakText(pair.wordA, { rate: 0.85 })}
                    >
                      <small>{pair.soundA}</small>
                      <strong>{pair.wordA}</strong>
                      <span>{pair.ipaA} 🔊</span>
                    </button>
                    <span className="vc-vs-circle">VS</span>
                    <button
                      type="button"
                      className="vc-sound-box"
                      onClick={() => speakText(pair.wordB, { rate: 0.85 })}
                    >
                      <small>{pair.soundB}</small>
                      <strong>{pair.wordB}</strong>
                      <span>{pair.ipaB} 🔊</span>
                    </button>
                  </div>

                  <div className="vc-ear-quiz">
                    <p>
                      🎯 <strong>Complete the sentence:</strong>{" "}
                      {pair.quizSentence}
                    </p>
                    <div className="vc-ear-btns">
                      {[pair.wordA, pair.wordB].map((option) => {
                        const isRight = option === pair.correctWord;
                        let cls = "";
                        if (chosen) {
                          if (isRight) cls = "correct";
                          else if (chosen === option) cls = "wrong";
                        }
                        return (
                          <button
                            key={option}
                            type="button"
                            className={`ks-opt-pill ${cls}`}
                            onClick={() => {
                              if (!chosen && isRight) onEarnStars(1);
                              setEarAnswers((prev) => ({
                                ...prev,
                                [idx]: option,
                              }));
                              speakText(option);
                            }}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {targetDictWord && (
        <div className="vc-panel" style={{ marginTop: "24px" }}>
          <div className="vc-panel-head">
            <div className="vc-topic-pills" style={{ marginBottom: "10px" }}>
              {topics.slice(0, 8).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTopic(t.id)}
                  className={`vc-topic-btn ${selectedTopicId === t.id ? "active" : ""}`}
                >
                  {t.icon} {t.titleEn}
                </button>
              ))}
            </div>
            <h2>✍️ Part B: Listen & Spell Dictation (+2⭐)</h2>
            <p>
              Listen to the word, tap the scrambled letters (or type on your
              keyboard), and check your spelling!
            </p>
          </div>

          <div className="vc-dictation-box">
            <div className="vc-dict-clue">
              <span className="vc-big-emoji">{targetDictWord.emoji}</span>
              <div>
                <strong>Clue: {targetDictWord.clue}</strong>
                <div className="vc-audio-row" style={{ marginTop: "10px" }}>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(targetDictWord.word, { accent: "en-GB" })
                    }
                  >
                    🔊 Hear Word
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(targetDictWord.word, {
                        accent: "en-GB",
                        rate: 0.65,
                      })
                    }
                  >
                    🐢 Hear Slowly
                  </button>
                </div>
              </div>
            </div>

            <div className="vc-letter-tiles">
              {letterPool.map((char, i) => (
                <button
                  key={`${char}-${i}`}
                  type="button"
                  className="vc-tile-btn"
                  onClick={() => {
                    setTypedWord((prev) => prev + char.toLowerCase());
                    setDictStatus("idle");
                  }}
                >
                  {char === " " ? "␣" : char}
                </button>
              ))}
            </div>

            <form onSubmit={handleCheckSpelling} className="vc-dict-form">
              <input
                type="text"
                value={typedWord}
                onChange={(e) => {
                  setTypedWord(e.target.value);
                  setDictStatus("idle");
                }}
                placeholder="Type or tap letters above..."
                className="vc-dict-input"
              />
              <button
                type="button"
                className="ks-secondary-btn"
                onClick={() => {
                  setTypedWord("");
                  setDictStatus("idle");
                }}
              >
                Clear
              </button>
              <button type="submit" className="join-button">
                Check Spelling ✓
              </button>
            </form>

            {dictStatus === "correct" && (
              <div className="vc-mic-feedback ok">
                🎉 Spot on! <strong>{targetDictWord.word}</strong> is spelled
                correctly! (+2⭐)
                <button
                  type="button"
                  className="vc-inline-next"
                  onClick={() => {
                    setDictIndex((i) => i + 1);
                    setTypedWord("");
                    setDictStatus("idle");
                  }}
                >
                  Next Word →
                </button>
              </div>
            )}

            {dictStatus === "wrong" && (
              <div className="vc-mic-feedback retry">
                Almost! Hint: Starts with{" "}
                <strong>"{targetDictWord.word.slice(0, 2)}"</strong> (
                {targetDictWord.word.length} characters). Try again or{" "}
                <button
                  type="button"
                  className="vc-inline-next"
                  onClick={() => setTypedWord(targetDictWord.word)}
                >
                  Show Answer
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function WordChunksZone({
  level,
  chunks,
  onEarnStars,
}: {
  level: string;
  chunks: WordChunkItem[];
  onEarnStars: (n: number) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    setAnswers({});
  }, [level]);

  return (
    <div className="vc-zone">
      <div className="vc-chunks-grid">
        {chunks.map((item) => {
          const picked = answers[item.id];
          return (
            <article key={item.id} className="vc-chunk-card">
              <div className="vc-chunk-top">
                <span className="ks-tech-pill">{item.category}</span>
                <button
                  type="button"
                  className="vc-mini-audio"
                  onClick={() => speakText(item.chunk)}
                >
                  🔊 Hear Phrase
                </button>
              </div>

              <h3>{item.chunk}</h3>
              <p className="vc-definition">{item.meaningEn}</p>
              <p className="vc-vi-hint">🇻🇳 {item.meaningVi}</p>

              <div className="vc-watchout-box">
                ⚠️ <strong>Watch Out:</strong> {item.watchOut}
              </div>

              <div className="vc-chunk-practice">
                <p>
                  <strong>Practice:</strong> {item.question}
                </p>
                <div className="ks-grammar-opts">
                  {item.options.map((opt) => {
                    const isRight = opt === item.answer;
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
                          setAnswers((prev) => ({ ...prev, [item.id]: opt }));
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

function VocabArcadeZone({
  words,
  topics,
  selectedTopicId,
  onSelectTopic,
  onEarnStars,
}: {
  words: VocabWordItem[];
  topics: VocabTopicPack[];
  selectedTopicId: string;
  onSelectTopic: (id: string) => void;
  onEarnStars: (n: number) => void;
}) {
  const [gameTab, setGameTab] = useState<"bingo" | "wheel">("bingo");
  const [markedIndices, setMarkedIndices] = useState<number[]>([]);
  const [targetIdx, setTargetIdx] = useState<number>(0);
  const [bingoWon, setBingoWon] = useState(false);
  const [wheelWinner, setWheelWinner] = useState<VocabWordItem | null>(null);
  const [spinning, setSpinning] = useState(false);

  const boardWords = useMemo(() => {
    if (words.length === 0) return [];
    const pool = [...words];
    while (pool.length < 9) {
      pool.push(words[pool.length % words.length]);
    }
    return pool.slice(0, 9);
  }, [words]);

  useEffect(() => {
    setMarkedIndices([]);
    setBingoWon(false);
    setTargetIdx(0);
    setWheelWinner(null);
  }, [selectedTopicId, words]);

  const currentClueItem = boardWords[targetIdx % Math.max(1, boardWords.length)];

  const handleCellClick = (idx: number) => {
    if (!currentClueItem || bingoWon) return;
    const clicked = boardWords[idx];
    if (clicked.word === currentClueItem.word && !markedIndices.includes(idx)) {
      const nextMarked = [...markedIndices, idx];
      setMarkedIndices(nextMarked);
      speakText(clicked.word);
      onEarnStars(1);

      const winLines = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6],
      ];
      const hasBingo = winLines.some((line) =>
        line.every((cell) => nextMarked.includes(cell)),
      );
      if (hasBingo) {
        setBingoWon(true);
        onEarnStars(5);
        speakText("Bingo! Fantastic job!");
      } else {
        const remaining = boardWords
          .map((_, i) => i)
          .filter((i) => !nextMarked.includes(i));
        if (remaining.length > 0) {
          setTargetIdx(remaining[Math.floor(Math.random() * remaining.length)]);
        }
      }
    }
  };

  const handleSpin = () => {
    if (spinning || words.length === 0) return;
    setSpinning(true);
    setWheelWinner(null);
    window.setTimeout(() => {
      const pick = words[Math.floor(Math.random() * words.length)];
      setWheelWinner(pick);
      setSpinning(false);
      speakText(pick.word);
    }, 900);
  };

  return (
    <div className="vc-zone">
      <div className="vc-toolbar">
        <div className="vc-topic-pills">
          {topics.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTopic(t.id)}
              className={`vc-topic-btn ${selectedTopicId === t.id ? "active" : ""}`}
            >
              {t.icon} {t.titleEn}
            </button>
          ))}
        </div>

        <div className="vc-mode-switch">
          <button
            type="button"
            className={gameTab === "bingo" ? "active" : ""}
            onClick={() => setGameTab("bingo")}
          >
            🎯 Clue Bingo (3×3)
          </button>
          <button
            type="button"
            className={gameTab === "wheel" ? "active" : ""}
            onClick={() => setGameTab("wheel")}
          >
            🎡 Spin & Speak
          </button>
        </div>
      </div>

      {gameTab === "bingo" && currentClueItem && (
        <div className="vc-arcade-box">
          <div className="vc-bingo-caller">
            <div>
              <span className="ks-tech-pill">Find the Matching Word!</span>
              <h3>Clue: “{currentClueItem.clue}”</h3>
            </div>
            <button
              type="button"
              className="join-button"
              onClick={() => speakText(currentClueItem.clue, { rate: 0.92 })}
            >
              🔊 Hear Clue Aloud
            </button>
          </div>

          {bingoWon && (
            <div className="vc-mic-feedback ok" style={{ marginBottom: "16px" }}>
              🏆 <strong>BINGO!</strong> You completed a full line and earned +5
              Bonus Stars!{" "}
              <button
                type="button"
                className="vc-inline-next"
                onClick={() => {
                  setMarkedIndices([]);
                  setBingoWon(false);
                }}
              >
                Play Again ↻
              </button>
            </div>
          )}

          <div className="vc-bingo-board">
            {boardWords.map((item, idx) => {
              const isMarked = markedIndices.includes(idx);
              return (
                <button
                  key={`${item.word}-${idx}`}
                  type="button"
                  onClick={() => handleCellClick(idx)}
                  className={`vc-bingo-tile ${isMarked ? "marked" : ""}`}
                >
                  <span>{item.emoji}</span>
                  <strong>{item.word}</strong>
                  {isMarked && <small>⭐ Matched!</small>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {gameTab === "wheel" && (
        <div className="vc-arcade-box" style={{ textAlign: "center" }}>
          <h3>🎡 Classroom Spin & Speak Challenge</h3>
          <p style={{ color: "var(--muted)", marginBottom: "18px" }}>
            Spin a random word for a student or team to spell aloud and use in a
            full sentence!
          </p>

          <button
            type="button"
            className="join-button"
            onClick={handleSpin}
            disabled={spinning}
          >
            {spinning ? "🎲 Spinning..." : "🎲 Spin Random Word"}
          </button>

          {wheelWinner && (
            <div className="vc-wheel-result">
              <span className="vc-big-emoji">{wheelWinner.emoji}</span>
              <h2>{wheelWinner.word}</h2>
              <p className="vc-ipa">{wheelWinner.ipa}</p>
              <p>{wheelWinner.clue}</p>
              <div
                className="vc-audio-row"
                style={{ justifyContent: "center", marginTop: "12px" }}
              >
                <button
                  type="button"
                  onClick={() => speakText(wheelWinner.word)}
                >
                  🔊 Hear Word
                </button>
                <button
                  type="button"
                  onClick={() => onEarnStars(2)}
                  className="vc-mic-btn"
                >
                  ⭐ Award Team +2 Stars!
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}