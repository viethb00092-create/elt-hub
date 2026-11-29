import { getApps } from "firebase/app";
import {
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  setDoc,
} from "firebase/firestore";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  ERROR_DETECTIVE_BANK,
  ErrorDetectiveItem,
  getBaseGrammarQuizzesForLevel,
  GRAMMAR_GUIDES_BANK,
  GrammarGuideItem,
  GrammarQuizItem,
  SENTENCE_BUILDER_BANK,
  SentenceBuilderItem,
} from "../data/grammarCurriculum";
import { CefrLevelId } from "../data/navigation";
import {
  LISTENING_LESSONS_BANK,
  ListeningLesson,
  READING_PASSAGES_BANK,
  ReadingPassage,
  SPEAKING_TASKS_BANK,
  SpeakingTask,
  WRITING_PROMPTS_BANK,
  WritingPrompt,
} from "../data/skillsCurriculum";
import {
  getVocabTopicsForLevel,
  PHONICS_PACKS,
  PhonicsRulePack,
  VocabTopicPack,
  WORD_CHUNKS_BANK,
  WordChunkItem,
} from "../data/vocabCurriculum";
import { isFirebaseConfigured } from "../lib/firebase";

export type StoredPackKind =
  | "vocabTopic"
  | "phonicsPack"
  | "wordChunk"
  | "grammarGuide"
  | "sentenceBuilder"
  | "errorDetective"
  | "grammarQuiz"
  | "listeningLesson"
  | "readingPassage"
  | "writingPrompt"
  | "speakingTask";

export type AnyCurriculumPayload =
  | VocabTopicPack
  | PhonicsRulePack
  | WordChunkItem
  | GrammarGuideItem
  | SentenceBuilderItem
  | ErrorDetectiveItem
  | GrammarQuizItem
  | ListeningLesson
  | ReadingPassage
  | WritingPrompt
  | SpeakingTask;

export interface StoredCurriculumDoc {
  docId: string;
  kind: StoredPackKind;
  level: CefrLevelId;
  title: string;
  updatedAt: number;
  payload: AnyCurriculumPayload;
}

export interface ImportReport {
  addedTopics: number;
  addedWords: number;
  addedPhonics: number;
  addedChunks: number;
  addedGrammarItems: number;
  addedSkillsItems: number;
  syncedToCloud: boolean;
}

interface CurriculumContextValue {
  customDocs: StoredCurriculumDoc[];
  cloudConnected: boolean;
  importJsonText: (rawText: string) => Promise<ImportReport>;
  deleteCustomDoc: (docId: string) => Promise<void>;
  exportAllCustomJson: () => string;
  getMergedVocabTopics: (level: CefrLevelId) => VocabTopicPack[];
  getMergedPhonicsPack: (level: CefrLevelId) => PhonicsRulePack[];
  getMergedWordChunks: (level: CefrLevelId) => WordChunkItem[];
  getMergedGrammarGuides: (level: CefrLevelId) => GrammarGuideItem[];
  getMergedSentenceBuilders: (level: CefrLevelId) => SentenceBuilderItem[];
  getMergedErrorDetectives: (level: CefrLevelId) => ErrorDetectiveItem[];
  getMergedGrammarQuizzes: (level: CefrLevelId) => GrammarQuizItem[];
  getMergedListeningLessons: (level: CefrLevelId) => ListeningLesson[];
  getMergedReadingPassages: (level: CefrLevelId) => ReadingPassage[];
  getMergedWritingPrompts: (level: CefrLevelId) => WritingPrompt[];
  getMergedSpeakingTasks: (level: CefrLevelId) => SpeakingTask[];
}

const LOCAL_CACHE_KEY = "kidspark_custom_curriculum_v1";
const COLLECTION_NAME = "kidspark_curriculum";
const VALID_LEVELS: CefrLevelId[] = ["starters", "movers", "flyers", "ket"];

function normalizeLevel(raw: unknown): CefrLevelId {
  const val = String(raw || "starters").trim().toLowerCase();
  if (val.includes("ket") || val.includes("a2 key")) return "ket";
  if (val.includes("flyer")) return "flyers";
  if (val.includes("mover")) return "movers";
  return VALID_LEVELS.includes(val as CefrLevelId)
    ? (val as CefrLevelId)
    : "starters";
}

function stripMarkdownFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json|javascript|ts)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

const CurriculumContext = createContext<CurriculumContextValue | undefined>(
  undefined,
);

export function CurriculumProvider({ children }: { children: ReactNode }) {
  const [customDocs, setCustomDocs] = useState<StoredCurriculumDoc[]>(() => {
    try {
      const cached = window.localStorage.getItem(LOCAL_CACHE_KEY);
      return cached ? (JSON.parse(cached) as StoredCurriculumDoc[]) : [];
    } catch {
      return [];
    }
  });

  const [cloudConnected, setCloudConnected] = useState(false);

  const db =
    isFirebaseConfigured && getApps().length > 0
      ? getFirestore(getApps()[0])
      : null;

  useEffect(() => {
    if (!db) return;

    const unsub = onSnapshot(
      collection(db, COLLECTION_NAME),
      (snapshot) => {
        setCloudConnected(true);
        const docs: StoredCurriculumDoc[] = [];
        snapshot.forEach((snap) => {
          const data = snap.data() as StoredCurriculumDoc;
          if (data && data.kind && data.payload) {
            docs.push(data);
          }
        });
        docs.sort((a, b) => b.updatedAt - a.updatedAt);
        if (docs.length > 0) {
          setCustomDocs(docs);
          window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(docs));
        }
      },
      () => {
        setCloudConnected(false);
      },
    );

    return () => unsub();
  }, [db]);

  const saveDocsList = useCallback(
    async (incoming: StoredCurriculumDoc[]): Promise<boolean> => {
      setCustomDocs((prev) => {
        const map = new Map<string, StoredCurriculumDoc>();
        prev.forEach((d) => map.set(d.docId, d));
        incoming.forEach((d) => map.set(d.docId, d));
        const merged = Array.from(map.values()).sort(
          (a, b) => b.updatedAt - a.updatedAt,
        );
        window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(merged));
        return merged;
      });

      if (!db) return false;

      try {
        await Promise.all(
          incoming.map((item) =>
            setDoc(doc(db, COLLECTION_NAME, item.docId), item),
          ),
        );
        setCloudConnected(true);
        return true;
      } catch {
        return false;
      }
    },
    [db],
  );

  const importJsonText = useCallback(
    async (rawText: string): Promise<ImportReport> => {
      const cleaned = stripMarkdownFences(rawText);
      const parsed = JSON.parse(cleaned);

      const rawItems: Array<Record<string, unknown>> = [];

      if (Array.isArray(parsed)) {
        parsed.forEach((el) => {
          if (el && typeof el === "object") rawItems.push(el);
        });
      } else if (parsed && typeof parsed === "object") {
        const bundleKeys = [
          "vocabTopics",
          "topics",
          "phonicsPacks",
          "phonics",
          "wordChunks",
          "chunks",
          "grammarGuides",
          "sentenceBuilders",
          "errorDetectives",
          "grammarQuizzes",
          "listeningLessons",
          "readingPassages",
          "writingPrompts",
          "speakingTasks",
          "items",
        ];
        let foundBundle = false;
        for (const key of bundleKeys) {
          const arr = (parsed as Record<string, unknown>)[key];
          if (Array.isArray(arr)) {
            foundBundle = true;
            arr.forEach((el) => {
              if (el && typeof el === "object") rawItems.push(el);
            });
          }
        }
        if (!foundBundle) {
          rawItems.push(parsed as Record<string, unknown>);
        }
      }

      const toSave: StoredCurriculumDoc[] = [];
      let addedTopics = 0;
      let addedWords = 0;
      let addedPhonics = 0;
      let addedChunks = 0;
      let addedGrammarItems = 0;
      let addedSkillsItems = 0;
      const now = Date.now();

      rawItems.forEach((item, idx) => {
        const level = normalizeLevel(item.level);

        // 1. Vocab Topic
        if (Array.isArray(item.words) && item.words.length > 0) {
          const id = String(item.id || `${level}-topic-${now}-${idx}`).trim();
          const titleEn = String(
            item.titleEn || item.title || "Custom Topic",
          ).trim();
          const pack: VocabTopicPack = {
            id,
            level,
            titleEn,
            titleVi: String(item.titleVi || titleEn).trim(),
            icon: String(item.icon || "📘").trim(),
            words: (item.words as Array<Record<string, unknown>>)
              .filter((w) => w && w.word)
              .map((w) => ({
                word: String(w.word).trim(),
                pos: String(w.pos || "vocab").trim(),
                ipa: String(
                  w.ipa || `/${String(w.word).toLowerCase()}/`,
                ).trim(),
                emoji: String(w.emoji || "✨").trim(),
                clue: String(w.clue || w.meaningEn || "").trim(),
                viHint: String(w.viHint || w.meaningVi || "").trim(),
                sentence: String(w.sentence || `[${w.word}]`).trim(),
                collocation: w.collocation
                  ? String(w.collocation).trim()
                  : undefined,
              })),
          };
          if (pack.words.length > 0) {
            addedTopics++;
            addedWords += pack.words.length;
            toSave.push({
              docId: `vocab_${id}`,
              kind: "vocabTopic",
              level,
              title: `${pack.icon} ${pack.titleEn} (${pack.words.length} words)`,
              updatedAt: now - idx,
              payload: pack,
            });
          }
          return;
        }

        // 2. Phonics Pack
        if (Array.isArray(item.pairs) && item.pairs.length > 0) {
          const id = String(item.id || `${level}-phonics-${now}-${idx}`).trim();
          const title = String(item.title || "Phonics Practice").trim();
          const pack: PhonicsRulePack = {
            id,
            level,
            title,
            focusBadge: String(item.focusBadge || "Sound Contrast").trim(),
            tipEn: String(item.tipEn || "").trim(),
            tipVi: String(item.tipVi || "").trim(),
            pairs: (item.pairs as Array<Record<string, unknown>>).map((p) => ({
              soundA: String(p.soundA || "Sound A"),
              wordA: String(p.wordA || ""),
              ipaA: String(p.ipaA || ""),
              soundB: String(p.soundB || "Sound B"),
              wordB: String(p.wordB || ""),
              ipaB: String(p.ipaB || ""),
              quizSentence: String(p.quizSentence || ""),
              correctWord: String(p.correctWord || p.wordA || ""),
            })),
          };
          addedPhonics++;
          toSave.push({
            docId: `phonics_${id}`,
            kind: "phonicsPack",
            level,
            title: `🔤 ${pack.title} (${pack.pairs.length} pairs)`,
            updatedAt: now - idx,
            payload: pack,
          });
          return;
        }

        // 3. Word Chunk
        if (typeof item.chunk === "string" && Array.isArray(item.options)) {
          const id = String(item.id || `${level}-chunk-${now}-${idx}`).trim();
          const opts = item.options.map((o) => String(o));
          const chunkItem: WordChunkItem = {
            id,
            level,
            chunk: item.chunk.trim(),
            category:
              item.category === "Phrasal Verb" ||
              item.category === "Preposition Phrase"
                ? item.category
                : "Collocation",
            meaningEn: String(item.meaningEn || "").trim(),
            meaningVi: String(item.meaningVi || "").trim(),
            watchOut: String(item.watchOut || "").trim(),
            question: String(item.question || "").trim(),
            options: [opts[0] || "A", opts[1] || "B", opts[2] || "C"],
            answer: String(item.answer || opts[0] || ""),
          };
          addedChunks++;
          toSave.push({
            docId: `chunk_${id}`,
            kind: "wordChunk",
            level,
            title: `🧩 ${chunkItem.chunk}`,
            updatedAt: now - idx,
            payload: chunkItem,
          });
          return;
        }

        // 4. Listening Lesson (#S1)
        if (Array.isArray(item.transcript) && Array.isArray(item.questions)) {
          const id = String(item.id || `${level}-lis-${now}-${idx}`).trim();
          const lesson: ListeningLesson = {
            id,
            level,
            title: String(item.title || "Listening Task").trim(),
            examPartBadge: String(
              item.examPartBadge || "Listening Practice",
            ).trim(),
            situation: String(item.situation || "").trim(),
            videoUrl:
              typeof item.videoUrl === "string" && item.videoUrl.trim()
                ? item.videoUrl.trim()
                : undefined,
            transcript: (item.transcript as Array<Record<string, unknown>>).map(
              (line) => ({
                speaker: String(line.speaker || "Speaker"),
                voiceGender: line.voiceGender === "male" ? "male" : "female",
                text: String(line.text || ""),
              }),
            ),
            questions: (item.questions as Array<Record<string, unknown>>).map(
              (q) => {
                const opts = Array.isArray(q.options)
                  ? q.options.map((o) => String(o))
                  : ["A", "B", "C"];
                const corr = String(q.correct || "A").toUpperCase();
                return {
                  question: String(q.question || ""),
                  options: [opts[0] || "A", opts[1] || "B", opts[2] || "C"],
                  correct: corr === "B" || corr === "C" ? corr : "A",
                  explanation: String(q.explanation || ""),
                };
              },
            ),
          };
          addedSkillsItems++;
          toSave.push({
            docId: `lis_${id}`,
            kind: "listeningLesson",
            level,
            title: `🎧 ${lesson.title}`,
            updatedAt: now - idx,
            payload: lesson,
          });
          return;
        }

        // 5. Smart Reading Passage (#S2)
        if (Array.isArray(item.sentences) && Array.isArray(item.questions)) {
          const id = String(item.id || `${level}-read-${now}-${idx}`).trim();
          const passage: ReadingPassage = {
            id,
            level,
            title: String(item.title || "Reading Passage").trim(),
            genreBadge: String(item.genreBadge || "Reading Story").trim(),
            sentences: item.sentences.map((s) => String(s)),
            glossary: Array.isArray(item.glossary)
              ? (item.glossary as Array<Record<string, unknown>>).map((g) => ({
                  word: String(g.word || ""),
                  ipa: String(g.ipa || ""),
                  meaningEn: String(g.meaningEn || ""),
                  meaningVi: String(g.meaningVi || ""),
                }))
              : [],
            questions: (item.questions as Array<Record<string, unknown>>).map(
              (q) => {
                const opts = Array.isArray(q.options)
                  ? q.options.map((o) => String(o))
                  : ["A", "B", "C"];
                const corr = String(q.correct || "A").toUpperCase();
                return {
                  question: String(q.question || ""),
                  options: [opts[0] || "A", opts[1] || "B", opts[2] || "C"],
                  correct: corr === "B" || corr === "C" ? corr : "A",
                  evidenceSentenceIndex:
                    typeof q.evidenceSentenceIndex === "number"
                      ? q.evidenceSentenceIndex
                      : 0,
                  explanation: String(q.explanation || ""),
                };
              },
            ),
          };
          addedSkillsItems++;
          toSave.push({
            docId: `read_${id}`,
            kind: "readingPassage",
            level,
            title: `📖 ${passage.title}`,
            updatedAt: now - idx,
            payload: passage,
          });
          return;
        }

        // 6. Guided Writing Prompt (#S3)
        if (
          typeof item.instructions === "string" &&
          Array.isArray(item.wordBank)
        ) {
          const id = String(item.id || `${level}-wr-${now}-${idx}`).trim();
          const wp: WritingPrompt = {
            id,
            level,
            title: String(item.title || "Writing Task").trim(),
            taskBadge: String(item.taskBadge || "Guided Writing").trim(),
            instructions: item.instructions.trim(),
            scenarioOrPictures: Array.isArray(item.scenarioOrPictures)
              ? item.scenarioOrPictures.map((s) => String(s))
              : [],
            minWords: typeof item.minWords === "number" ? item.minWords : 25,
            wordBank: item.wordBank.map((w) => String(w)),
            connectors: Array.isArray(item.connectors)
              ? item.connectors.map((c) => String(c))
              : ["First,", "Then,", "Finally,"],
            sampleAnswer: String(item.sampleAnswer || "").trim(),
          };
          addedSkillsItems++;
          toSave.push({
            docId: `wr_${id}`,
            kind: "writingPrompt",
            level,
            title: `✍️ ${wp.title}`,
            updatedAt: now - idx,
            payload: wp,
          });
          return;
        }

        // 7. Speaking Lab Task (#S4)
        if (
          Array.isArray(item.pronunciationSentences) &&
          item.promptCard &&
          typeof item.promptCard === "object"
        ) {
          const id = String(item.id || `${level}-spk-${now}-${idx}`).trim();
          const pc = item.promptCard as Record<string, unknown>;
          const spk: SpeakingTask = {
            id,
            level,
            title: String(item.title || "Speaking Practice").trim(),
            partBadge: String(item.partBadge || "Speaking Lab").trim(),
            pronunciationSentences: (
              item.pronunciationSentences as Array<Record<string, unknown>>
            ).map((ps) => ({
              text: String(ps.text || ""),
              ipaHint: String(ps.ipaHint || ""),
              focusNote: String(ps.focusNote || ""),
            })),
            promptCard: {
              VisualSceneEmoji: String(pc.VisualSceneEmoji || "🗣️"),
              topicQuestion: String(pc.topicQuestion || ""),
              followUpQuestions: Array.isArray(pc.followUpQuestions)
                ? pc.followUpQuestions.map((f) => String(f))
                : [],
              sentenceFrames: Array.isArray(pc.sentenceFrames)
                ? pc.sentenceFrames.map((f) => String(f))
                : [],
              timerSeconds:
                typeof pc.timerSeconds === "number" ? pc.timerSeconds : 50,
            },
          };
          addedSkillsItems++;
          toSave.push({
            docId: `spk_${id}`,
            kind: "speakingTask",
            level,
            title: `🎙️ ${spk.title}`,
            updatedAt: now - idx,
            payload: spk,
          });
          return;
        }

        // 8. Grammar Guide (#G1)
        if (item.formulas && typeof item.formulas === "object") {
          const id = String(item.id || `${level}-gg-${now}-${idx}`).trim();
          const fObj = item.formulas as Record<string, unknown>;
          const mcObj = (item.miniCheck || {}) as Record<string, unknown>;
          const mcOpts = Array.isArray(mcObj.options)
            ? mcObj.options.map((o) => String(o))
            : ["A", "B", "C"];

          const guide: GrammarGuideItem = {
            id,
            level,
            title: String(item.title || "Grammar Rule").trim(),
            badge: String(item.badge || "Grammar Focus").trim(),
            summaryVi: String(item.summaryVi || "").trim(),
            formulas: {
              positive: String(fObj.positive || ""),
              negative: String(fObj.negative || ""),
              question: String(fObj.question || ""),
            },
            signalWords: Array.isArray(item.signalWords)
              ? item.signalWords.map((s) => String(s))
              : [],
            examples: Array.isArray(item.examples)
              ? item.examples.map((s) => String(s))
              : [],
            watchOut: String(item.watchOut || "").trim(),
            miniCheck: {
              question: String(mcObj.question || ""),
              options: [mcOpts[0] || "A", mcOpts[1] || "B", mcOpts[2] || "C"],
              answer: String(mcObj.answer || mcOpts[0] || ""),
            },
          };
          addedGrammarItems++;
          toSave.push({
            docId: `gg_${id}`,
            kind: "grammarGuide",
            level,
            title: `📘 ${guide.title}`,
            updatedAt: now - idx,
            payload: guide,
          });
          return;
        }

        // 9. Sentence Builder (#G2)
        if (typeof item.targetSentence === "string") {
          const id = String(item.id || `${level}-sb-${now}-${idx}`).trim();
          const sb: SentenceBuilderItem = {
            id,
            level,
            grammarPoint: String(item.grammarPoint || "Sentence Order").trim(),
            viPrompt: String(item.viPrompt || "").trim(),
            targetSentence: item.targetSentence.trim(),
            hint: String(item.hint || "").trim(),
          };
          addedGrammarItems++;
          toSave.push({
            docId: `sb_${id}`,
            kind: "sentenceBuilder",
            level,
            title: `🧱 ${sb.targetSentence.slice(0, 42)}...`,
            updatedAt: now - idx,
            payload: sb,
          });
          return;
        }

        // 10. Error Detective (#G3)
        if (
          Array.isArray(item.tokens) &&
          typeof item.wrongIndex === "number"
        ) {
          const id = String(item.id || `${level}-ed-${now}-${idx}`).trim();
          const opts = Array.isArray(item.options)
            ? item.options.map((o) => String(o))
            : ["A", "B", "C"];
          const ed: ErrorDetectiveItem = {
            id,
            level,
            grammarPoint: String(item.grammarPoint || "Error Check").trim(),
            tokens: item.tokens.map((t) => String(t)),
            wrongIndex: item.wrongIndex,
            options: [opts[0] || "A", opts[1] || "B", opts[2] || "C"],
            correctFix: String(item.correctFix || opts[0] || ""),
            explanation: String(item.explanation || "").trim(),
          };
          addedGrammarItems++;
          toSave.push({
            docId: `ed_${id}`,
            kind: "errorDetective",
            level,
            title: `🔍 ${ed.grammarPoint}: "${ed.tokens.join(" ").slice(0, 36)}..."`,
            updatedAt: now - idx,
            payload: ed,
          });
          return;
        }

        // 11. Grammar Quiz (#G4)
        if (
          typeof item.question === "string" &&
          Array.isArray(item.options) &&
          typeof item.correct === "string"
        ) {
          const id = String(item.id || `${level}-gq-${now}-${idx}`).trim();
          const opts = item.options.map((o) => String(o));
          const corr = item.correct.trim().toUpperCase();
          const gq: GrammarQuizItem = {
            id,
            level,
            topic: String(item.topic || "Grammar Check").trim(),
            question: item.question.trim(),
            options: [opts[0] || "A", opts[1] || "B", opts[2] || "C"],
            correct: corr === "B" || corr === "C" ? corr : "A",
            explanation: String(item.explanation || "").trim(),
          };
          addedGrammarItems++;
          toSave.push({
            docId: `gq_${id}`,
            kind: "grammarQuiz",
            level,
            title: `🏆 Quiz: ${gq.question.slice(0, 42)}...`,
            updatedAt: now - idx,
            payload: gq,
          });
        }
      });

      if (toSave.length === 0) {
        throw new Error(
          "Không nhận diện được dữ liệu. Hãy kiểm tra file JSON theo mẫu Master Prompt.",
        );
      }

      const syncedToCloud = await saveDocsList(toSave);
      return {
        addedTopics,
        addedWords,
        addedPhonics,
        addedChunks,
        addedGrammarItems,
        addedSkillsItems,
        syncedToCloud,
      };
    },
    [saveDocsList],
  );

  const deleteCustomDoc = useCallback(
    async (docId: string) => {
      setCustomDocs((prev) => {
        const next = prev.filter((d) => d.docId !== docId);
        window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(next));
        return next;
      });
      if (db) {
        try {
          await deleteDoc(doc(db, COLLECTION_NAME, docId));
        } catch {
          // Ignore cloud delete error when local
        }
      }
    },
    [db],
  );

  const exportAllCustomJson = useCallback(() => {
    const bundle = {
      vocabTopics: customDocs
        .filter((d) => d.kind === "vocabTopic")
        .map((d) => d.payload),
      phonicsPacks: customDocs
        .filter((d) => d.kind === "phonicsPack")
        .map((d) => d.payload),
      wordChunks: customDocs
        .filter((d) => d.kind === "wordChunk")
        .map((d) => d.payload),
      grammarGuides: customDocs
        .filter((d) => d.kind === "grammarGuide")
        .map((d) => d.payload),
      sentenceBuilders: customDocs
        .filter((d) => d.kind === "sentenceBuilder")
        .map((d) => d.payload),
      errorDetectives: customDocs
        .filter((d) => d.kind === "errorDetective")
        .map((d) => d.payload),
      grammarQuizzes: customDocs
        .filter((d) => d.kind === "grammarQuiz")
        .map((d) => d.payload),
      listeningLessons: customDocs
        .filter((d) => d.kind === "listeningLesson")
        .map((d) => d.payload),
      readingPassages: customDocs
        .filter((d) => d.kind === "readingPassage")
        .map((d) => d.payload),
      writingPrompts: customDocs
        .filter((d) => d.kind === "writingPrompt")
        .map((d) => d.payload),
      speakingTasks: customDocs
        .filter((d) => d.kind === "speakingTask")
        .map((d) => d.payload),
    };
    return JSON.stringify(bundle, null, 2);
  }, [customDocs]);

  const getMergedVocabTopics = useCallback(
    (level: CefrLevelId): VocabTopicPack[] => {
      const base = getVocabTopicsForLevel(level);
      const uploaded = customDocs
        .filter((d) => d.kind === "vocabTopic" && d.level === level)
        .map((d) => d.payload as VocabTopicPack);

      const map = new Map<string, VocabTopicPack>();
      uploaded.forEach((p) => map.set(p.id, p));
      base.forEach((p) => {
        if (!map.has(p.id)) map.set(p.id, p);
      });
      return Array.from(map.values());
    },
    [customDocs],
  );

  const getMergedPhonicsPack = useCallback(
    (level: CefrLevelId): PhonicsRulePack[] => {
      const base = PHONICS_PACKS.filter((p) => p.level === level);
      const uploaded = customDocs
        .filter((d) => d.kind === "phonicsPack" && d.level === level)
        .map((d) => d.payload as PhonicsRulePack);
      return [...uploaded, ...base];
    },
    [customDocs],
  );

  const getMergedWordChunks = useCallback(
    (level: CefrLevelId): WordChunkItem[] => {
      const base = WORD_CHUNKS_BANK.filter((c) => c.level === level);
      const uploaded = customDocs
        .filter((d) => d.kind === "wordChunk" && d.level === level)
        .map((d) => d.payload as WordChunkItem);
      return [...uploaded, ...base];
    },
    [customDocs],
  );

  const getMergedGrammarGuides = useCallback(
    (level: CefrLevelId): GrammarGuideItem[] => {
      const base = GRAMMAR_GUIDES_BANK.filter((g) => g.level === level);
      const uploaded = customDocs
        .filter((d) => d.kind === "grammarGuide" && d.level === level)
        .map((d) => d.payload as GrammarGuideItem);
      return [...uploaded, ...base];
    },
    [customDocs],
  );

  const getMergedSentenceBuilders = useCallback(
    (level: CefrLevelId): SentenceBuilderItem[] => {
      const base = SENTENCE_BUILDER_BANK.filter((s) => s.level === level);
      const uploaded = customDocs
        .filter((d) => d.kind === "sentenceBuilder" && d.level === level)
        .map((d) => d.payload as SentenceBuilderItem);
      return [...uploaded, ...base];
    },
    [customDocs],
  );

  const getMergedErrorDetectives = useCallback(
    (level: CefrLevelId): ErrorDetectiveItem[] => {
      const base = ERROR_DETECTIVE_BANK.filter((e) => e.level === level);
      const uploaded = customDocs
        .filter((d) => d.kind === "errorDetective" && d.level === level)
        .map((d) => d.payload as ErrorDetectiveItem);
      return [...uploaded, ...base];
    },
    [customDocs],
  );

  const getMergedGrammarQuizzes = useCallback(
    (level: CefrLevelId): GrammarQuizItem[] => {
      const base = getBaseGrammarQuizzesForLevel(level);
      const uploaded = customDocs
        .filter((d) => d.kind === "grammarQuiz" && d.level === level)
        .map((d) => d.payload as GrammarQuizItem);
      return [...uploaded, ...base];
    },
    [customDocs],
  );

  const getMergedListeningLessons = useCallback(
    (level: CefrLevelId): ListeningLesson[] => {
      const base = LISTENING_LESSONS_BANK.filter((l) => l.level === level);
      const uploaded = customDocs
        .filter((d) => d.kind === "listeningLesson" && d.level === level)
        .map((d) => d.payload as ListeningLesson);
      return [...uploaded, ...base];
    },
    [customDocs],
  );

  const getMergedReadingPassages = useCallback(
    (level: CefrLevelId): ReadingPassage[] => {
      const base = READING_PASSAGES_BANK.filter((r) => r.level === level);
      const uploaded = customDocs
        .filter((d) => d.kind === "readingPassage" && d.level === level)
        .map((d) => d.payload as ReadingPassage);
      return [...uploaded, ...base];
    },
    [customDocs],
  );

  const getMergedWritingPrompts = useCallback(
    (level: CefrLevelId): WritingPrompt[] => {
      const base = WRITING_PROMPTS_BANK.filter((w) => w.level === level);
      const uploaded = customDocs
        .filter((d) => d.kind === "writingPrompt" && d.level === level)
        .map((d) => d.payload as WritingPrompt);
      return [...uploaded, ...base];
    },
    [customDocs],
  );

  const getMergedSpeakingTasks = useCallback(
    (level: CefrLevelId): SpeakingTask[] => {
      const base = SPEAKING_TASKS_BANK.filter((s) => s.level === level);
      const uploaded = customDocs
        .filter((d) => d.kind === "speakingTask" && d.level === level)
        .map((d) => d.payload as SpeakingTask);
      return [...uploaded, ...base];
    },
    [customDocs],
  );

  return (
    <CurriculumContext.Provider
      value={{
        customDocs,
        cloudConnected,
        importJsonText,
        deleteCustomDoc,
        exportAllCustomJson,
        getMergedVocabTopics,
        getMergedPhonicsPack,
        getMergedWordChunks,
        getMergedGrammarGuides,
        getMergedSentenceBuilders,
        getMergedErrorDetectives,
        getMergedGrammarQuizzes,
        getMergedListeningLessons,
        getMergedReadingPassages,
        getMergedWritingPrompts,
        getMergedSpeakingTasks,
      }}
    >
      {children}
    </CurriculumContext.Provider>
  );
}

export function useCurriculum() {
  const ctx = useContext(CurriculumContext);
  if (!ctx) {
    throw new Error("useCurriculum must be used inside <CurriculumProvider>");
  }
  return ctx;
}