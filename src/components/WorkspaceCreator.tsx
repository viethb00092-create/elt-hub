import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { YLE_VOCAB_THEMES } from "../data/yleBank.ts";
import { generateToolContent } from "../lib/aiToolGenerator";
import { isFirebaseConfigured } from "../lib/firebase";
import {
  deleteToolDeckFromDb,
  getToolDeckById,
  saveToolDeckToDb,
  subscribeUserToolDecks,
} from "../lib/firestoreService";
import { Lang, ToolDeck, ToolId, ToolItem, User } from "../types";
import { AppButton } from "./AppButton";
import { Icon } from "./Icon";

type PresetCopy = {
  defaultTitle: string;
  inputLabel: string;
  helperText: string;
  sampleInput: string;
};

const toolPresets: Record<ToolId, Record<Lang, PresetCopy>> = {
  gameshow: {
    en: {
      defaultTitle: "English Grammar Showdown — Unit 4",
      inputLabel: "Question List (Question | Option A | Option B | Option C | Correct Answer)",
      helperText:
        "One question per line separated by vertical bars (|). Use A, B, or C for the correct answer.",
      sampleInput:
        'What is the past simple form of "go"? | went | goed | gone | A\n' +
        "Which word is an adjective? | quickly | beautiful | happiness | B\n" +
        "Choose the correct sentence: | She don't like milk. | She doesn't likes milk. | She doesn't like milk. | C\n" +
        '"Apple, Banana, Mango" belong to which group? | Fruits | Vegetables | Drinks | A',
    },
    vi: {
      defaultTitle: "English Grammar Showdown — Unit 4",
      inputLabel: "Danh sách câu hỏi (Câu hỏi | Đáp án A | B | C | Đáp án đúng)",
      helperText:
        "Mỗi dòng 1 câu hỏi, ngăn cách bằng dấu gạch đứng (|). Đáp án đúng ghi A, B hoặc C.",
      sampleInput:
        'What is the past simple form of "go"? | went | goed | gone | A\n' +
        "Which word is an adjective? | quickly | beautiful | happiness | B\n" +
        "Choose the correct sentence: | She don't like milk. | She doesn't likes milk. | She doesn't like milk. | C\n" +
        '"Apple, Banana, Mango" belong to which group? | Fruits | Vegetables | Drinks | A',
    },
  },
  wheel: {
    en: {
      defaultTitle: "Vocabulary Wheel — Fruits & Food",
      inputLabel: "Vocabulary words or student names (one item per line)",
      helperText: "The spinner wheel automatically divides slices based on the number of entries below.",
      sampleInput: "Apple\nWatermelon\nStrawberry\nPineapple\nAvocado\nMango\nSandwich\nLemonade",
    },
    vi: {
      defaultTitle: "Vocabulary Wheel — Fruits & Food",
      inputLabel: "Danh sách từ vựng hoặc tên học sinh (mỗi dòng 1 mục)",
      helperText: "Vòng quay sẽ tự động chia ô theo số lượng từ bạn nhập bên dưới.",
      sampleInput: "Apple\nWatermelon\nStrawberry\nPineapple\nAvocado\nMango\nSandwich\nLemonade",
    },
  },
  bingo: {
    en: {
      defaultTitle: "Classroom Vocabulary Bingo",
      inputLabel: "Bingo vocabulary list (one word per line or comma-separated)",
      helperText:
        "Enter at least 9 words (3×3 grid) or 16 words (4×4 grid) to generate randomized cards.",
      sampleInput:
        "Teacher, Student, Whiteboard, Notebook, Pencil, Backpack, Library, Homework, Classroom, Dictionary, Eraser, Ruler, Scissors, Marker, Globe, Calendar",
    },
    vi: {
      defaultTitle: "Classroom Vocabulary Bingo",
      inputLabel: "Danh sách từ vựng Bingo (mỗi dòng 1 từ hoặc cách nhau bởi dấu phẩy)",
      helperText: "Nhập tối thiểu 9 từ (lưới 3×3) hoặc 16 từ (lưới 4×4) để tạo thẻ ngẫu nhiên.",
      sampleInput:
        "Teacher, Student, Whiteboard, Notebook, Pencil, Backpack, Library, Homework, Classroom, Dictionary, Eraser, Ruler, Scissors, Marker, Globe, Calendar",
    },
  },
  quiz: {
    en: {
      defaultTitle: "Quick Check Quiz — Present Simple",
      inputLabel: "Multiple-choice questions (Question | A | B | C | Correct Answer)",
      helperText: "Project directly onto the classroom screen for instant whole-class checks.",
      sampleInput:
        "My brother _____ to school by bike every day. | go | goes | going | B\n" +
        "_____ they play football on Sundays? | Do | Does | Are | A\n" +
        "Water _____ at 100 degrees Celsius. | boil | boiling | boils | C",
    },
    vi: {
      defaultTitle: "Quick Check Quiz — Present Simple",
      inputLabel: "Bộ câu hỏi trắc nghiệm nhanh (Câu hỏi | A | B | C | Đáp án đúng)",
      helperText: "Trình chiếu trực tiếp lên bảng để cả lớp chọn nhanh đáp án.",
      sampleInput:
        "My brother _____ to school by bike every day. | go | goes | going | B\n" +
        "_____ they play football on Sundays? | Do | Does | Are | A\n" +
        "Water _____ at 100 degrees Celsius. | boil | boiling | boils | C",
    },
  },
  scramble: {
    en: {
      defaultTitle: "Word Scramble Warm-up",
      inputLabel: "Scrambled word list (TARGET WORD | English clue)",
      helperText: "Letters are automatically shuffled for students to unscramble the target word.",
      sampleInput:
        "ELEPHANT | A very large gray animal with a long trunk\n" +
        "BUTTERFLY | A colorful insect with big wings\n" +
        "ASTRONAUT | A person who travels into space\n" +
        "LIBRARY | A quiet place where you borrow books\n" +
        "BREAKFAST | The first meal of the day",
    },
    vi: {
      defaultTitle: "Word Scramble Warm-up",
      inputLabel: "Danh sách từ xáo trộn (TỪ KHÓA | Gợi ý tiếng Anh)",
      helperText: "Hệ thống tự động đảo lộn chữ cái để học sinh đoán từ gốc.",
      sampleInput:
        "ELEPHANT | A very large gray animal with a long trunk\n" +
        "BUTTERFLY | A colorful insect with big wings\n" +
        "ASTRONAUT | A person who travels into space\n" +
        "LIBRARY | A quiet place where you borrow books\n" +
        "BREAKFAST | The first meal of the day",
    },
  },
  "exit-ticket": {
    en: {
      defaultTitle: "Exit Ticket — End-of-Lesson Reflection",
      inputLabel: "End-of-lesson reflection prompts (one question per line)",
      helperText: "Hand out or project during the final 2 minutes to check student understanding.",
      sampleInput:
        "1. Three new English vocabulary words I remember best from today's lesson:\n" +
        "2. One complete sentence I can write using today's target language:\n" +
        "3. One thing I am still unsure about or would like the teacher to review:",
    },
    vi: {
      defaultTitle: "Exit Ticket — Tổng kết cuối tiết học",
      inputLabel: "Các câu hỏi phản hồi cuối giờ (mỗi dòng 1 câu hỏi)",
      helperText: "Phát nhanh 2 phút cuối giờ để kiểm tra mức độ hiểu bài của học sinh.",
      sampleInput:
        "1. Ba từ vựng tiếng Anh mới em nhớ nhất trong tiết học hôm nay:\n" +
        "2. Một mẫu câu hoàn chỉnh em có thể tự đặt với từ vừa học:\n" +
        "3. Một điều em còn băn khoăn hoặc muốn thầy/cô giải thích thêm:",
    },
  },
  worksheet: {
    en: {
      defaultTitle: "Practice Worksheet: Fill in the Blanks",
      inputLabel: "Fill-in-the-blank sentences (wrap target words in [square brackets])",
      helperText:
        "Words inside [square brackets] are automatically extracted into the Word Bank and turned into blanks.",
      sampleInput:
        "She [goes] to school by bicycle every morning.\n" +
        "They are [playing] football in the schoolyard right now.\n" +
        "Yesterday, my family [visited] the history museum.\n" +
        "We should [protect] the environment by planting more trees.\n" +
        "What [time] do you usually have breakfast?",
    },
    vi: {
      defaultTitle: "Practice Worksheet: Fill in the Blanks",
      inputLabel: "Nội dung bài tập điền từ (đặt từ cần đục lỗ trong dấu ngoặc vuông [ ])",
      helperText:
        "Các từ nằm trong [ngoặc vuông] sẽ tự động trích xuất lên khung Word Bank và biến thành chỗ trống.",
      sampleInput:
        "She [goes] to school by bicycle every morning.\n" +
        "They are [playing] football in the schoolyard right now.\n" +
        "Yesterday, my family [visited] the history museum.\n" +
        "We should [protect] the environment by planting more trees.\n" +
        "What [time] do you usually have breakfast?",
    },
  },
};

const wheelColors = [
  "#174d43",
  "#e86f3b",
  "#0284c7",
  "#d97706",
  "#2f6f5e",
  "#c2410c",
  "#0369a1",
  "#b45309",
];

function scrambleWord(word: string, seed: number): string {
  const letters = word.trim().toUpperCase().split("");
  if (letters.length <= 1) return letters.join("");
  for (let i = letters.length - 1; i > 0; i--) {
    const j = (i * 7 + seed * 13 + letters.length) % (i + 1);
    const temp = letters[i];
    letters[i] = letters[j];
    letters[j] = temp;
  }
  const result = letters.join("");
  return result === word.trim().toUpperCase() ? letters.reverse().join("") : result;
}

function formatToday(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function WorkspaceCreator({
  tool,
  user,
  onOpenAuth,
  onBack,
}: {
  tool: ToolItem;
  user: User | null;
  onOpenAuth: () => void;
  onBack: () => void;
}) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const deckIdParam = searchParams.get("deck");

  const preset = toolPresets[tool.id][lang];
  const [lessonTitle, setLessonTitle] = useState(preset.defaultTitle);
  const [rawInput, setRawInput] = useState(preset.sampleInput);

  // State lưu trữ Cloud & Chia sẻ link
  const [currentDeckId, setCurrentDeckId] = useState<string | null>(deckIdParam);
  const [myDecks, setMyDecks] = useState<ToolDeck[]>([]);
  const [savingDeck, setSavingDeck] = useState(false);
  const [statusNotice, setStatusNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const [copiedLink, setCopiedLink] = useState(false);

  // State Kho Cambridge YLE (Starters / Movers / Flyers + Grammar Bank)
  const [selectedYlePack, setSelectedYlePack] = useState("animals");
  const [aiLevel, setAiLevel] = useState("Pre A1 Starters");
  const [generatingAi, setGeneratingAi] = useState(false);

  // State Chế độ trình chiếu toàn màn hình trên lớp
  const [isPresentationMode, setIsPresentationMode] = useState(false);

  // State cho Game Show & Quiz
  const [qIndex, setQIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // State cho Vòng quay từ vựng
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [pickedWord, setPickedWord] = useState<string | null>(null);
  const [hiddenWords, setHiddenWords] = useState<string[]>([]);

  // State cho Bingo Creator
  const [bingoSize, setBingoSize] = useState<3 | 4>(4);
  const [bingoSeed, setBingoSeed] = useState(1);
  const [markedCells, setMarkedCells] = useState<number[]>([]);

  // State cho Word Scramble
  const [scrambleSeed, setScrambleSeed] = useState(1);
  const [revealedWords, setRevealedWords] = useState<number[]>([]);

  // State cho Worksheet Maker
  const [showAnswerKey, setShowAnswerKey] = useState(false);

  useEffect(() => {
    const otherLang: Lang = lang === "en" ? "vi" : "en";
    const otherPreset = toolPresets[tool.id][otherLang];
    const currentPreset = toolPresets[tool.id][lang];
    if (!currentDeckId && lessonTitle === otherPreset.defaultTitle) {
      setLessonTitle(currentPreset.defaultTitle);
    }
    if (!currentDeckId && rawInput === otherPreset.sampleInput) {
      setRawInput(currentPreset.sampleInput);
    }
  }, [lang, tool.id, currentDeckId, lessonTitle, rawInput]);

  const resetPlayStates = () => {
    setQIndex(0);
    setSelectedChoice(null);
    setScore(0);
    setQuizFinished(false);
    setPickedWord(null);
    setHiddenWords([]);
    setMarkedCells([]);
    setRevealedWords([]);
    setShowAnswerKey(false);
  };

  useEffect(() => {
    if (!isPresentationMode) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsPresentationMode(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPresentationMode]);

  useEffect(() => {
    if (!user || !isFirebaseConfigured) {
      setMyDecks([]);
      return;
    }
    const unsub = subscribeUserToolDecks(user.uid, tool.id, (decks) => {
      setMyDecks(decks);
    });
    return () => unsub();
  }, [user, tool.id]);

  useEffect(() => {
    if (!deckIdParam || !isFirebaseConfigured) return;

    let cancelled = false;
    getToolDeckById(deckIdParam)
      .then((deck) => {
        if (cancelled || !deck) return;
        if (deck.toolId !== tool.id) {
          navigate(`/cong-cu/${deck.toolId}?deck=${deck.id}`, { replace: true });
          return;
        }
        setCurrentDeckId(deck.id);
        setLessonTitle(deck.title);
        setRawInput(deck.rawInput);
        if (deck.bingoSize === 3 || deck.bingoSize === 4) {
          setBingoSize(deck.bingoSize);
        }
        resetPlayStates();
        setNoticeType("success");
        setStatusNotice(
          isEn
            ? `Opened deck: "${deck.title}" (author: ${deck.ownerName})`
            : `Đang mở bộ nội dung: "${deck.title}" (tác giả: ${deck.ownerName})`,
        );
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [deckIdParam, tool.id, navigate, isEn]);

  const handleResetSample = () => {
    setCurrentDeckId(null);
    setLessonTitle(preset.defaultTitle);
    setRawInput(preset.sampleInput);
    resetPlayStates();
    setStatusNotice("");
    if (deckIdParam) {
      searchParams.delete("deck");
      setSearchParams(searchParams, { replace: true });
    }
  };

  const handleLoadYlePack = async (packId = selectedYlePack, targetLevel = aiLevel) => {
    setGeneratingAi(true);
    try {
      const result = await generateToolContent(tool.id, packId, targetLevel, lang);
      setCurrentDeckId(null);
      setLessonTitle(result.title);
      setRawInput(result.rawInput);
      resetPlayStates();

      const itemCount = result.rawInput
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean).length;

      setNoticeType("success");
      setStatusNotice(
        isEn
          ? `✓ Loaded Cambridge YLE pack "${result.title}" (${itemCount} items ready)!`
          : `✓ Đã nạp bộ dữ liệu Cambridge YLE "${result.title}" (${itemCount} mục sẵn sàng)!`,
      );
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSaveDeck = async (): Promise<string | null> => {
    if (!user) {
      onOpenAuth();
      return null;
    }
    if (!isFirebaseConfigured) {
      alert(
        isEn
          ? "Please configure Firebase in your .env file to save decks."
          : "Vui lòng cấu hình Firebase trong file .env để lưu bộ nội dung.",
      );
      return null;
    }

    setSavingDeck(true);
    try {
      const deckId = currentDeckId || `${tool.id}_${Date.now()}`;
      const payload: ToolDeck = {
        id: deckId,
        ownerUid: user.uid,
        ownerName: user.name,
        toolId: tool.id,
        title: lessonTitle.trim() || preset.defaultTitle,
        rawInput,
        bingoSize: tool.id === "bingo" ? bingoSize : undefined,
        updatedAt: formatToday(),
        updatedAtMs: Date.now(),
      };
      await saveToolDeckToDb(payload);
      setCurrentDeckId(deckId);
      setSearchParams({ deck: deckId }, { replace: true });
      setNoticeType("success");
      setStatusNotice(
        isEn
          ? `✓ Saved "${payload.title}" to your account!`
          : `✓ Đã lưu "${payload.title}" vào tài khoản của thầy cô!`,
      );
      return deckId;
    } catch {
      alert(
        isEn
          ? "Unable to save deck. Please check Firestore Rules for toolDecks."
          : "Không thể lưu bộ nội dung. Vui lòng kiểm tra Firestore Rules cho collection toolDecks.",
      );
      return null;
    } finally {
      setSavingDeck(false);
    }
  };

  const handleCopyClassroomLink = async () => {
    let targetDeckId = currentDeckId;
    if (!targetDeckId) {
      if (!user) {
        onOpenAuth();
        return;
      }
      targetDeckId = await handleSaveDeck();
    }
    if (!targetDeckId) return;

    const shareUrl = `${window.location.origin}/cong-cu/${tool.id}?deck=${targetDeckId}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      alert(
        isEn
          ? `Your classroom presentation link: ${shareUrl}`
          : `Link trình chiếu của thầy cô: ${shareUrl}`,
      );
    }
  };

  const handleLoadDeck = (deck: ToolDeck) => {
    setCurrentDeckId(deck.id);
    setLessonTitle(deck.title);
    setRawInput(deck.rawInput);
    if (deck.bingoSize === 3 || deck.bingoSize === 4) {
      setBingoSize(deck.bingoSize);
    }
    resetPlayStates();
    setSearchParams({ deck: deck.id }, { replace: true });
    setNoticeType("success");
    setStatusNotice(
      isEn ? `Loaded deck "${deck.title}".` : `Đã nạp bộ nội dung "${deck.title}".`,
    );
  };

  const parsedQuestions = useMemo(() => {
    return rawInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const parts = line.split("|").map((p) => p.trim());
        const answerLetter = (parts[4] || "A").toUpperCase();
        return {
          question: parts[0] || (isEn ? "Sample question?" : "Câu hỏi mẫu?"),
          options: [
            { key: "A", text: parts[1] || (isEn ? "Option A" : "Đáp án A") },
            { key: "B", text: parts[2] || (isEn ? "Option B" : "Đáp án B") },
            { key: "C", text: parts[3] || (isEn ? "Option C" : "Đáp án C") },
          ],
          correct: ["A", "B", "C"].includes(answerLetter) ? answerLetter : "A",
        };
      });
  }, [rawInput, isEn]);

  const wheelItems = useMemo(() => {
    const items = rawInput
      .split("\n")
      .map((line) => line.trim())
      .filter((item) => item.length > 0 && !hiddenWords.includes(item));
    return items.length > 0
      ? items
      : [isEn ? "Enter vocabulary on the left" : "Nhập từ vựng bên trái"];
  }, [rawInput, hiddenWords, isEn]);

  const bingoCells = useMemo(() => {
    const words = rawInput
      .split(/[\n,]+/)
      .map((w) => w.trim())
      .filter(Boolean);
    const total = bingoSize * bingoSize;
    const pool = words.length > 0 ? [...words] : ["ELT Hub"];
    while (pool.length < total) {
      pool.push(words[pool.length % Math.max(1, words.length)] || `Word ${pool.length + 1}`);
    }
    const sliced = pool.slice(0, total);
    for (let i = sliced.length - 1; i > 0; i--) {
      const j = (i * 11 + bingoSeed * 17) % (i + 1);
      const temp = sliced[i];
      sliced[i] = sliced[j];
      sliced[j] = temp;
    }
    return sliced;
  }, [rawInput, bingoSize, bingoSeed]);

  const scrambleItems = useMemo(() => {
    return rawInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [wordPart, hintPart] = line.split("|").map((p) => p.trim());
        const cleanWord = (wordPart || "ENGLISH").toUpperCase();
        return {
          original: cleanWord,
          scrambled: scrambleWord(cleanWord, scrambleSeed),
          hint:
            hintPart ||
            (isEn
              ? "Unscramble the letters to form the correct word"
              : "Sắp xếp lại các chữ cái thành từ đúng"),
        };
      });
  }, [rawInput, scrambleSeed, isEn]);

  const exitPrompts = useMemo(() => {
    const lines = rawInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    return lines.length > 0
      ? lines
      : [
          isEn
            ? "1. Your key takeaway from today's lesson:"
            : "1. Điều em tâm đắc nhất trong bài học hôm nay:",
        ];
  }, [rawInput, isEn]);

  const worksheetData = useMemo(() => {
    const lines = rawInput
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    const extractedAnswers: string[] = [];

    const sentences = lines.map((line) => {
      const match = line.match(/\[([^\]]+)\]/);
      const answer = match ? match[1].trim() : "";
      if (answer) extractedAnswers.push(answer);
      const blanked = match ? line.replace(/\[([^\]]+)\]/, "______________") : line;
      return { blanked, answer, original: line.replace(/\[|\]/g, "") };
    });

    const wordBank = [...extractedAnswers].sort((a, b) => a.localeCompare(b));
    return { sentences, wordBank };
  }, [rawInput]);

  const handleSpinWheel = () => {
    if (spinning || wheelItems.length === 0) return;
    setSpinning(true);
    setPickedWord(null);

    const sliceAngle = 360 / wheelItems.length;
    const randomExtra = Math.floor(Math.random() * 360);
    const nextRotation = rotation + 1440 + randomExtra;
    setRotation(nextRotation);

    window.setTimeout(() => {
      const normalized = ((nextRotation % 360) + 360) % 360;
      const pointerAngle = (360 - normalized) % 360;
      const chosenIndex = Math.floor(pointerAngle / sliceAngle) % wheelItems.length;
      setPickedWord(wheelItems[chosenIndex]);
      setSpinning(false);
    }, 3100);
  };

  const supportsGrammarBank =
    tool.id === "gameshow" ||
    tool.id === "quiz" ||
    tool.id === "worksheet" ||
    tool.id === "exit-ticket";

  return (
    <main className="workspace-page">
      <div className="workspace-container">
        <div className="workspace-topbar">
          <button type="button" className="article-back-btn" onClick={onBack}>
            ← {isEn ? "Back to Tools" : "Quay lại kho công cụ"}
          </button>
          <div className="workspace-topbar-actions">
            <button type="button" className="workspace-ghost-btn" onClick={handleResetSample}>
              {isEn ? "Reset Sample" : "Nạp mẫu gốc"}
            </button>
            <button
              type="button"
              className="workspace-ghost-btn"
              disabled={savingDeck}
              onClick={handleSaveDeck}
            >
              {savingDeck
                ? isEn
                  ? "Saving..."
                  : "Đang lưu..."
                : currentDeckId
                  ? isEn
                    ? "💾 Update Saved Deck"
                    : "💾 Cập nhật bộ đã lưu"
                  : isEn
                    ? "💾 Save Deck"
                    : "💾 Lưu bộ câu hỏi"}
            </button>
            <button
              type="button"
              className="workspace-ghost-btn"
              onClick={handleCopyClassroomLink}
            >
              {copiedLink
                ? isEn
                  ? "✓ Link Copied!"
                  : "✓ Đã sao chép link!"
                : isEn
                  ? "🔗 Classroom Share Link"
                  : "🔗 Link trình chiếu lớp"}
            </button>
            <AppButton className="join-button" onClick={() => window.print()}>
              {isEn ? "Print / Export PDF" : "In / Xuất PDF"} <Icon name="download" size={16} />
            </AppButton>
          </div>
        </div>

        {statusNotice && (
          <div
            className={
              noticeType === "warning" ? "admin-warning-banner" : "admin-success-banner"
            }
            style={{ marginBottom: "18px" }}
          >
            <span>{statusNotice}</span>
            <button type="button" onClick={() => setStatusNotice("")}>
              {isEn ? "Close" : "Đóng"}
            </button>
          </div>
        )}

        <div className="workspace-split">
          <div className="workspace-left">
            <div className="workspace-info-card">
              <div className="workspace-info-head">
                <span className={`workspace-badge ${tool.themeClass}`}>{tool.badge}</span>
                <div>
                  <span className="section-kicker" style={{ marginBottom: "2px" }}>
                    {tool.title}
                  </span>
                  <input
                    type="text"
                    value={lessonTitle}
                    onChange={(event) => setLessonTitle(event.target.value)}
                    className="workspace-title-input"
                    aria-label={isEn ? "Activity or game title" : "Tên bài tập hoặc trò chơi"}
                    placeholder={
                      isEn ? "Enter lesson or activity title..." : "Nhập tiêu đề bài giảng..."
                    }
                  />
                </div>
              </div>
              <p className="workspace-info-desc">{tool.description}</p>
            </div>

            {/* Kho Dữ Liệu Chuẩn Cambridge YLE (Starters / Movers / Flyers — 14-16 mục/bộ, 0 API) */}
            <div className="workspace-ai-card">
              <div className="workspace-ai-head">
                <Icon name="sparkle" size={16} />
                <strong>
                  {isEn
                    ? "Cambridge YLE Vocabulary & Grammar Bank (14–16 items/pack)"
                    : "Kho Từ vựng & Ngữ pháp Cambridge YLE (14–16 câu/bộ)"}
                </strong>
              </div>
              <div className="workspace-ai-row">
                <select
                  value={selectedYlePack}
                  onChange={(event) => {
                    const nextPack = event.target.value;
                    setSelectedYlePack(nextPack);
                    handleLoadYlePack(nextPack, aiLevel);
                  }}
                  className="admin-input"
                  aria-label={isEn ? "Choose Cambridge YLE topic" : "Chọn chủ đề Cambridge YLE"}
                >
                  {supportsGrammarBank && (
                    <option value="grammar">
                      {isEn
                        ? "📘 Grammar & Structures (15 Questions)"
                        : "📘 Kho Ngữ pháp & Cấu trúc (15 câu)"}
                    </option>
                  )}
                  <optgroup
                    label={
                      isEn ? "Thematic Vocabulary (14–16 words)" : "Từ vựng theo chủ đề (14–16 từ)"
                    }
                  >
                    {YLE_VOCAB_THEMES.map((theme) => (
                      <option key={theme.id} value={theme.id}>
                        {isEn ? theme.labelEn : theme.labelVi}
                      </option>
                    ))}
                  </optgroup>
                </select>

                <select
                  value={aiLevel}
                  onChange={(event) => {
                    const nextLv = event.target.value;
                    setAiLevel(nextLv);
                    handleLoadYlePack(selectedYlePack, nextLv);
                  }}
                  className="admin-input workspace-ai-select"
                  aria-label={isEn ? "Select Cambridge YLE level" : "Chọn cấp độ Cambridge YLE"}
                >
                  <option value="Pre A1 Starters">Pre A1 Starters</option>
                  <option value="A1 Movers">A1 Movers</option>
                  <option value="A2 Flyers">A2 Flyers</option>
                  <option value="All YLE Levels">
                    {isEn ? "All YLE Levels" : "Tổng hợp YLE"}
                  </option>
                </select>

                <button
                  type="button"
                  className="workspace-ai-btn"
                  disabled={generatingAi}
                  onClick={() => handleLoadYlePack(selectedYlePack, aiLevel)}
                >
                  {generatingAi
                    ? isEn
                      ? "Loading..."
                      : "Đang nạp..."
                    : isEn
                      ? "🎲 Shuffle New Set"
                      : "🎲 Trộn bộ mới"}
                </button>
              </div>
            </div>

            <div className="workspace-input-card">
              <div className="workspace-input-header">
                <label htmlFor="workspace-data-input">{preset.inputLabel}</label>
              </div>
              <p className="workspace-helper">{preset.helperText}</p>

              {tool.id === "bingo" && (
                <div className="workspace-subcontrols">
                  <span>{isEn ? "Card size:" : "Kích thước thẻ:"}</span>
                  <button
                    type="button"
                    className={`filter-chip ${bingoSize === 3 ? "active" : ""}`}
                    onClick={() => {
                      setBingoSize(3);
                      setMarkedCells([]);
                    }}
                  >
                    {isEn ? "3 × 3 (9 cells)" : "3 × 3 (9 ô)"}
                  </button>
                  <button
                    type="button"
                    className={`filter-chip ${bingoSize === 4 ? "active" : ""}`}
                    onClick={() => {
                      setBingoSize(4);
                      setMarkedCells([]);
                    }}
                  >
                    {isEn ? "4 × 4 (16 cells)" : "4 × 4 (16 ô)"}
                  </button>
                </div>
              )}

              <textarea
                id="workspace-data-input"
                className="workspace-textarea"
                value={rawInput}
                onChange={(event) => {
                  setRawInput(event.target.value);
                  setQIndex(0);
                  setSelectedChoice(null);
                  setQuizFinished(false);
                }}
                rows={9}
              />
            </div>

            <div className="workspace-saved-card">
              <div className="workspace-saved-head">
                <strong>
                  {isEn
                    ? `My Saved Decks (${myDecks.length})`
                    : `Bộ nội dung đã lưu của tôi (${myDecks.length})`}
                </strong>
                {!user && (
                  <button type="button" onClick={onOpenAuth}>
                    {isEn ? "Sign in to save →" : "Đăng nhập để lưu →"}
                  </button>
                )}
              </div>

              {user ? (
                myDecks.length > 0 ? (
                  <div className="workspace-saved-list">
                    {myDecks.map((deck) => (
                      <div
                        key={deck.id}
                        className={`workspace-saved-item ${currentDeckId === deck.id ? "active" : ""}`}
                      >
                        <button
                          type="button"
                          className="saved-deck-title"
                          onClick={() => handleLoadDeck(deck)}
                        >
                          <strong>{deck.title}</strong>
                          <small>
                            {isEn ? `Updated: ${deck.updatedAt}` : `Cập nhật: ${deck.updatedAt}`}
                          </small>
                        </button>
                        <button
                          type="button"
                          className="saved-deck-del"
                          title={isEn ? "Delete this deck" : "Xóa bộ này"}
                          onClick={async () => {
                            if (
                              window.confirm(
                                isEn
                                  ? `Delete saved deck "${deck.title}"?`
                                  : `Xóa bộ nội dung "${deck.title}"?`,
                              )
                            ) {
                              await deleteToolDeckFromDb(deck.id);
                              if (currentDeckId === deck.id) setCurrentDeckId(null);
                            }
                          }}
                        >
                          {isEn ? "Delete" : "Xóa"}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="workspace-saved-empty">
                    {isEn ? (
                      <>
                        You haven't saved any decks for this tool yet. Prepare your content and
                        click <strong>“💾 Save Deck”</strong> above.
                      </>
                    ) : (
                      <>
                        Thầy cô chưa lưu bộ nào cho công cụ này. Hãy soạn nội dung rồi bấm{" "}
                        <strong>“💾 Lưu bộ câu hỏi”</strong> phía trên.
                      </>
                    )}
                  </p>
                )
              ) : (
                <p className="workspace-saved-empty">
                  {isEn
                    ? "Sign in with a teacher account to save decks to the cloud and generate instant classroom presentation links."
                    : "Đăng nhập tài khoản giáo viên để lưu trữ bộ đề trên đám mây và tạo link trình chiếu nhanh cho lớp học."}
                </p>
              )}
            </div>
          </div>

          <div className="workspace-right">
            <div className={`preview-canvas ${isPresentationMode ? "is-fullscreen-stage" : ""}`}>
              <div className="preview-bar">
                <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
                  <span className="preview-live-dot">
                    <i />{" "}
                    {isPresentationMode
                      ? isEn
                        ? "CLASSROOM PRESENTATION"
                        : "TRÌNH CHIẾU LỚP HỌC"
                      : "LIVE PREVIEW"}
                  </span>
                  <strong>{lessonTitle || tool.title}</strong>
                </div>
                <button
                  type="button"
                  className="workspace-ghost-btn"
                  onClick={() => setIsPresentationMode((v) => !v)}
                >
                  {isPresentationMode
                    ? isEn
                      ? "✕ Exit Fullscreen (Esc)"
                      : "✕ Thoát toàn màn hình (Esc)"
                    : isEn
                      ? "⛶ Classroom Mode"
                      : "⛶ Trình chiếu lớp học"}
                </button>
              </div>

              {(tool.id === "gameshow" || tool.id === "quiz") && (
                <div className={`preview-quiz-stage ${tool.id === "gameshow" ? "is-gameshow" : ""}`}>
                  {parsedQuestions.length === 0 ? (
                    <p className="preview-empty">
                      {isEn
                        ? "Please enter at least 1 question in the editor on the left."
                        : "Hãy nhập ít nhất 1 câu hỏi ở khung bên trái."}
                    </p>
                  ) : quizFinished ? (
                    <div className="quiz-result-box">
                      <span className="quiz-trophy">★</span>
                      <h3>{isEn ? "Quiz Complete!" : "Hoàn thành phần thi!"}</h3>
                      <p>
                        {isEn ? "Total Score: " : "Tổng điểm đạt được: "}
                        <strong>
                          {score} / {parsedQuestions.length * 10} {isEn ? "pts" : "điểm"}
                        </strong>
                      </p>
                      <AppButton
                        className="join-button"
                        onClick={() => {
                          setQIndex(0);
                          setScore(0);
                          setSelectedChoice(null);
                          setQuizFinished(false);
                        }}
                      >
                        {isEn ? "Play Again" : "Chơi lại từ đầu"}
                      </AppButton>
                    </div>
                  ) : (
                    (() => {
                      const safeIndex = Math.min(qIndex, parsedQuestions.length - 1);
                      const currentQ = parsedQuestions[safeIndex];
                      return (
                        <div className="quiz-live-card">
                          <div className="quiz-status-row">
                            <span>
                              {isEn ? "Question" : "Câu hỏi"} {safeIndex + 1} /{" "}
                              {parsedQuestions.length}
                            </span>
                            <span className="quiz-score-pill">
                              {isEn ? `Class Score: ${score}` : `Điểm lớp: ${score}`}
                            </span>
                          </div>

                          <h3 className="quiz-question-text">{currentQ.question}</h3>

                          <div className="quiz-options-grid">
                            {currentQ.options.map((opt) => {
                              const isPicked = selectedChoice === opt.key;
                              const isCorrect = currentQ.correct === opt.key;
                              let stateClass = "";
                              if (selectedChoice) {
                                if (isCorrect) stateClass = "correct";
                                else if (isPicked) stateClass = "wrong";
                              }

                              return (
                                <button
                                  key={opt.key}
                                  type="button"
                                  className={`quiz-option-btn ${stateClass}`}
                                  disabled={selectedChoice !== null}
                                  onClick={() => {
                                    setSelectedChoice(opt.key);
                                    if (opt.key === currentQ.correct) {
                                      setScore((s) => s + 10);
                                    }
                                  }}
                                >
                                  <span className="opt-letter">{opt.key}</span>
                                  <span>{opt.text}</span>
                                </button>
                              );
                            })}
                          </div>

                          {selectedChoice && (
                            <div className="quiz-feedback-footer">
                              <span>
                                {selectedChoice === currentQ.correct
                                  ? isEn
                                    ? "Correct! +10 points for the class."
                                    : "Chính xác! +10 điểm cho cả lớp."
                                  : isEn
                                    ? `Not quite! The correct answer is ${currentQ.correct}.`
                                    : `Chưa đúng rồi! Đáp án đúng là ${currentQ.correct}.`}
                              </span>
                              <AppButton
                                className="join-button"
                                onClick={() => {
                                  if (safeIndex + 1 < parsedQuestions.length) {
                                    setQIndex(safeIndex + 1);
                                    setSelectedChoice(null);
                                  } else {
                                    setQuizFinished(true);
                                  }
                                }}
                              >
                                {safeIndex + 1 < parsedQuestions.length
                                  ? isEn
                                    ? "Next Question →"
                                    : "Câu tiếp theo →"
                                  : isEn
                                    ? "View Summary"
                                    : "Xem tổng kết"}
                              </AppButton>
                            </div>
                          )}
                        </div>
                      );
                    })()
                  )}
                </div>
              )}

              {tool.id === "wheel" && (
                <div className="preview-wheel-stage">
                  <div className="wheel-wrapper">
                    <div className="wheel-pointer">▼</div>
                    <svg
                      viewBox="0 0 320 320"
                      className="wheel-svg"
                      style={{
                        transform: `rotate(${rotation}deg)`,
                        transition: spinning
                          ? "transform 3.1s cubic-bezier(0.15, 0.85, 0.2, 1)"
                          : "none",
                      }}
                    >
                      {wheelItems.map((label, idx) => {
                        const count = wheelItems.length;
                        const angle = 360 / count;
                        const startAngle = idx * angle - 90;
                        const endAngle = startAngle + angle;
                        const startRad = (startAngle * Math.PI) / 180;
                        const endRad = (endAngle * Math.PI) / 180;
                        const x1 = 160 + 150 * Math.cos(startRad);
                        const y1 = 160 + 150 * Math.sin(startRad);
                        const x2 = 160 + 150 * Math.cos(endRad);
                        const y2 = 160 + 150 * Math.sin(endRad);
                        const largeArc = angle > 180 ? 1 : 0;
                        const midAngle = startAngle + angle / 2;

                        return (
                          <g key={`${label}-${idx}`}>
                            <path
                              d={`M160,160 L${x1},${y1} A150,150 0 ${largeArc},1 ${x2},${y2} Z`}
                              fill={wheelColors[idx % wheelColors.length]}
                              stroke="#fffdf8"
                              strokeWidth="2"
                            />
                            <text
                              x="160"
                              y="160"
                              fill="#ffffff"
                              fontSize={count > 12 ? "10" : count > 10 ? "11" : "13"}
                              fontWeight="700"
                              textAnchor="end"
                              dominantBaseline="middle"
                              transform={`rotate(${midAngle}, 160, 160) translate(136, 0)`}
                            >
                              {label.length > 14 ? `${label.slice(0, 13)}…` : label}
                            </text>
                          </g>
                        );
                      })}
                      <circle cx="160" cy="160" r="22" fill="#fffdf8" stroke="#15332e" strokeWidth="3" />
                    </svg>
                  </div>

                  <div className="wheel-controls">
                    <AppButton className="join-button" onClick={handleSpinWheel}>
                      {spinning
                        ? isEn
                          ? "Spinning..."
                          : "Đang quay..."
                        : isEn
                          ? "SPIN NOW!"
                          : "QUAY NGAY!"}
                    </AppButton>
                    {hiddenWords.length > 0 && (
                      <button
                        type="button"
                        className="workspace-ghost-btn"
                        onClick={() => setHiddenWords([])}
                      >
                        {isEn
                          ? `Restore ${hiddenWords.length} hidden items`
                          : `Khôi phục ${hiddenWords.length} từ đã ẩn`}
                      </button>
                    )}
                  </div>

                  {pickedWord && (
                    <div className="wheel-winner-banner">
                      <span>{isEn ? "Selected item:" : "Từ được chọn:"}</span>
                      <strong>{pickedWord}</strong>
                      {wheelItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setHiddenWords((prev) => [...prev, pickedWord]);
                            setPickedWord(null);
                          }}
                        >
                          {isEn ? "Hide from wheel" : "Ẩn từ này khỏi vòng quay"}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {tool.id === "bingo" && (
                <div className="preview-sheet-stage">
                  <div className="bingo-sheet">
                    <div className="bingo-sheet-header">
                      <h3>BINGO: {lessonTitle}</h3>
                      <button
                        type="button"
                        className="workspace-ghost-btn"
                        onClick={() => {
                          setBingoSeed((s) => s + 1);
                          setMarkedCells([]);
                        }}
                      >
                        {isEn ? "Shuffle Card" : "Trộn thẻ ngẫu nhiên"}
                      </button>
                    </div>

                    <div
                      className="bingo-grid"
                      style={{ gridTemplateColumns: `repeat(${bingoSize}, 1fr)` }}
                    >
                      {bingoCells.map((word, idx) => {
                        const isMarked = markedCells.includes(idx);
                        return (
                          <button
                            key={`${word}-${idx}`}
                            type="button"
                            className={`bingo-cell ${isMarked ? "marked" : ""}`}
                            onClick={() =>
                              setMarkedCells((prev) =>
                                prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
                              )
                            }
                          >
                            <span>{word}</span>
                            {isMarked && <small>{isEn ? "✓ Called" : "✓ Đã gọi"}</small>}
                          </button>
                        );
                      })}
                    </div>
                    <p className="sheet-footnote">
                      {isEn
                        ? "Classroom tip: Click each cell to mark words called out by the teacher."
                        : "Mẹo trên lớp: Bấm vào từng ô để đánh dấu từ vựng giáo viên vừa đọc to."}
                    </p>
                  </div>
                </div>
              )}

              {tool.id === "scramble" && (
                <div className="preview-sheet-stage">
                  <div className="scramble-toolbar">
                    <span>
                      {isEn
                        ? "Click each card to reveal the answer"
                        : "Click vào từng từ để kiểm tra đáp án"}
                    </span>
                    <button
                      type="button"
                      className="workspace-ghost-btn"
                      onClick={() => {
                        setScrambleSeed((s) => s + 1);
                        setRevealedWords([]);
                      }}
                    >
                      {isEn ? "Reshuffle Letters" : "Xáo trộn lại chữ cái"}
                    </button>
                  </div>

                  <div className="scramble-list">
                    {scrambleItems.map((item, idx) => {
                      const isRevealed = revealedWords.includes(idx);
                      return (
                        <div key={`${item.original}-${idx}`} className="scramble-card">
                          <div className="scramble-tiles">
                            {(isRevealed ? item.original : item.scrambled)
                              .split("")
                              .map((char, cIdx) => (
                                <span
                                  key={cIdx}
                                  className={`letter-tile ${isRevealed ? "revealed" : ""}`}
                                >
                                  {char}
                                </span>
                              ))}
                          </div>
                          <p className="scramble-hint">
                            {isEn ? `Hint: ${item.hint}` : `Gợi ý: ${item.hint}`}
                          </p>
                          <button
                            type="button"
                            className="text-action"
                            onClick={() =>
                              setRevealedWords((prev) =>
                                prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
                              )
                            }
                          >
                            {isRevealed
                              ? isEn
                                ? "Hide Answer"
                                : "Ẩn đáp án"
                              : isEn
                                ? "Reveal Answer"
                                : "Hiện đáp án"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {tool.id === "exit-ticket" && (
                <div className="preview-sheet-stage">
                  <div className="a4-sheet exit-ticket-sheet">
                    <div className="sheet-top-meta">
                      <span>ELT HUB · EXIT TICKET</span>
                      <span>{isEn ? "Time: Last 2 minutes" : "Thời gian: 2 phút cuối giờ"}</span>
                    </div>
                    <h3>{lessonTitle}</h3>
                    <div className="student-info-line">
                      <span>
                        {isEn
                          ? "Student Name: ........................................"
                          : "Họ và tên: ........................................"}
                      </span>
                      <span>{isEn ? "Class: ................" : "Lớp: ................"}</span>
                    </div>

                    <div className="exit-prompts-list">
                      {exitPrompts.map((prompt, idx) => (
                        <div key={idx} className="exit-prompt-item">
                          <label>{prompt}</label>
                          <input
                            type="text"
                            placeholder={
                              isEn
                                ? "Students write their quick response here..."
                                : "Học sinh điền nhanh câu trả lời tại đây..."
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tool.id === "worksheet" && (
                <div className="preview-sheet-stage">
                  <div className="a4-sheet">
                    <div className="sheet-top-meta">
                      <span>ELT HUB · PRINTABLE WORKSHEET</span>
                      <button
                        type="button"
                        className="workspace-ghost-btn"
                        onClick={() => setShowAnswerKey((v) => !v)}
                      >
                        {showAnswerKey
                          ? isEn
                            ? "Hide Answer Key"
                            : "Ẩn đáp án (Answer Key)"
                          : isEn
                            ? "Show Answer Key"
                            : "Hiện đáp án (Answer Key)"}
                      </button>
                    </div>
                    <h3>{lessonTitle}</h3>
                    <div className="student-info-line">
                      <span>Name: ..............................................</span>
                      <span>Class: ................</span>
                    </div>

                    {worksheetData.wordBank.length > 0 && (
                      <div className="word-bank-box">
                        <strong>WORD BANK:</strong>
                        <div className="word-bank-pills">
                          {worksheetData.wordBank.map((word, idx) => (
                            <span key={`${word}-${idx}`}>{word}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    <ol className="worksheet-questions">
                      {worksheetData.sentences.map((item, idx) => (
                        <li key={idx}>
                          {showAnswerKey ? (
                            <span>
                              {item.original}{" "}
                              {item.answer && (
                                <strong className="answer-highlight">[{item.answer}]</strong>
                              )}
                            </span>
                          ) : (
                            item.blanked
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}