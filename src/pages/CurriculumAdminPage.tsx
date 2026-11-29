import { onAuthStateChanged } from "firebase/auth";
import {
  ChangeEvent,
  DragEvent,
  FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import { AuthModal } from "../components/AuthModal";
import { StoredPackKind, useCurriculum } from "../contexts/CurriculumContext";
import { CAMBRIDGE_LEVELS, CefrLevelId, getLevelMeta } from "../data/navigation";
import { auth, isFirebaseConfigured } from "../lib/firebase";

const VOCAB_AI_PROMPT = `Bạn là Chuyên gia Khảo thí Cambridge English (Pre-A1 Starters, A1 Movers, A2 Flyers, A2 Key for Schools - KET).
Hãy đọc tài liệu giáo trình đính kèm, lọc sạch ký tự rác/số trang và chuyển hóa thành 1 file JSON Từ vựng tổng hợp (gồm Word Bank, Phonics và Word Chunks).

QUY TẮC BẮT BUỘC:
1. Trường "level" chỉ nhận đúng 1 trong 4 giá trị: "starters", "movers", "flyers", "ket".
2. Không lấy các câu hỏi bắt buộc phải nhìn tranh đánh số trong sách gốc.
3. Trong mảng "words", câu "sentence" BẮT BUỘC bọc từ khóa trong ngoặc vuông [như thế này].
4. CHỈ TRẢ VỀ JSON HỢP LỆ (không kèm lời giải thích), đúng cấu trúc sau:

{
  "vocabTopics": [
    {
      "id": "starters-unit1-school",
      "level": "starters",
      "titleEn": "School & Classroom",
      "titleVi": "Trường học & Lớp học",
      "icon": "🎒",
      "words": [
        {
          "word": "crayon",
          "pos": "n.",
          "ipa": "/ˈkreɪ.ɒn/",
          "emoji": "🖍️",
          "clue": "A colored wax stick used by children for drawing",
          "viHint": "bút sáp màu",
          "sentence": "Lucy drew a bright red sun with her new [crayon].",
          "collocation": "draw with a crayon"
        }
      ]
    }
  ],
  "phonicsPacks": [
    {
      "id": "starters-phonics-u1",
      "level": "starters",
      "title": "Final /s/ vs /z/ Sounds",
      "focusBadge": "Plural Endings",
      "tipEn": "Listen carefully to whether the ending buzzes /z/ or hisses /s/!",
      "tipVi": "Phân biệt âm cuối /s/ và /z/.",
      "pairs": [
        {
          "soundA": "/s/ snake",
          "wordA": "books",
          "ipaA": "/bʊks/",
          "soundB": "/z/ bee",
          "wordB": "pens",
          "ipaB": "/penz/",
          "quizSentence": "Put all your reading _____ back on the shelf.",
          "correctWord": "books"
        }
      ]
    }
  ],
  "wordChunks": [
    {
      "id": "starters-chunk-u1",
      "level": "starters",
      "chunk": "on the wall",
      "category": "Preposition Phrase",
      "meaningEn": "Hanging on a vertical room surface",
      "meaningVi": "ở trên tường",
      "watchOut": "Use 'ON the wall' for clocks and pictures.",
      "question": "There is a colorful world map _____ the classroom wall.",
      "options": ["in", "on", "at"],
      "answer": "on"
    }
  ]
}`;

const GRAMMAR_AI_PROMPT = `Bạn là Chuyên gia Ngữ pháp Cambridge English (New Round-Up, Fun for Starters/Movers/Flyers, KET A2).
Hãy đọc tài liệu ngữ pháp đính kèm và chuyển hóa thành 1 file JSON Ngữ pháp tổng hợp (4-trong-1) phục vụ 4 trò chơi/hoạt động tương tác trên lớp.

QUY TẮC BẮT BUỘC:
1. Trường "level" chỉ nhận đúng 1 trong 4 giá trị: "starters", "movers", "flyers", "ket".
2. Ở mục "errorDetectives", mảng "tokens" là câu bị lỗi tách theo khoảng trắng, và "wrongIndex" là số thứ tự (tính từ 0) của từ bị sai trong mảng "tokens" đó.
3. Ở mục "grammarQuizzes", trường "correct" chỉ nhận "A", "B" hoặc "C".
4. CHỈ TRẢ VỀ JSON HỢP LỆ (không kèm lời dẫn), đúng cấu trúc sau:

{
  "grammarGuides": [
    {
      "id": "movers-guide-past",
      "level": "movers",
      "title": "Past Simple with Regular Verbs",
      "badge": "Movers Unit 4",
      "summaryVi": "Diễn tả hành động đã kết thúc trong quá khứ.",
      "formulas": {
        "positive": "S + V-ed (walked, played, cried)",
        "negative": "S + didn't + V (base form)",
        "question": "Did + S + V (base form)?"
      },
      "signalWords": ["yesterday", "last night", "last weekend"],
      "examples": [
        "We watched a funny cartoon yesterday afternoon.",
        "Did you walk to school this morning?"
      ],
      "watchOut": "Verbs ending in consonant + y change to -ied: carry → carried!",
      "miniCheck": {
        "question": "Fred _____ his dad wash the car yesterday.",
        "options": ["help", "helped", "helping"],
        "answer": "helped"
      }
    }
  ],
  "sentenceBuilders": [
    {
      "id": "movers-sb-1",
      "level": "movers",
      "grammarPoint": "Past Simple Questions",
      "viPrompt": "Hôm qua bạn đã đi đâu sau giờ học?",
      "targetSentence": "Where did you go after school yesterday?",
      "hint": "Wh-word + did + subject + base verb + time?"
    }
  ],
  "errorDetectives": [
    {
      "id": "movers-ed-1",
      "level": "movers",
      "grammarPoint": "Did + Base Verb",
      "tokens": ["Did", "Clare", "played", "badminton", "in", "the", "park", "yesterday?"],
      "wrongIndex": 2,
      "options": ["play", "playing", "plays"],
      "correctFix": "play",
      "explanation": "After 'Did', always use the base verb 'play' without -ed!"
    }
  ],
  "grammarQuizzes": [
    {
      "id": "movers-gq-1",
      "level": "movers",
      "topic": "Past Simple",
      "question": "My cousin _____ a chocolate milkshake at the café.",
      "options": ["drink", "drank", "drinking"],
      "correct": "B",
      "explanation": "The past simple of irregular verb 'drink' is 'drank'."
    }
  ]
}`;

const SKILLS_AI_PROMPT = `Bạn là Chuyên gia Khảo thí 4 Kỹ năng Cambridge English (Cambridge Authentic Tests, Fun for Starters/Movers/Flyers, A2 Key for Schools - KET).
Hãy đọc tài liệu đính kèm và chuyển hóa thành 1 file JSON 4 Kỹ năng (Listening, Smart Reading, Guided Writing, Speaking Lab) để chạy công nghệ tương tác trên lớp.

QUY TẮC BẮT BUỘC:
1. Trường "level" chỉ nhận đúng 1 trong 4 giá trị chữ thường: "starters", "movers", "flyers", "ket".
2. Ở "readingPassages", tách bài đọc thành mảng từng câu riêng biệt trong "sentences", và chỉ định chính xác "evidenceSentenceIndex" (tính từ số 0) cho từng câu hỏi đọc hiểu để bút Highlight tự động đối chiếu dẫn chứng!
3. Các từ trong "glossary" phải xuất hiện nguyên văn trong bài đọc để học sinh bấm tra từ điển chạm.
4. CHỈ TRẢ VỀ JSON HỢP LỆ (không viết lời dẫn), khớp 100% cấu trúc sau:

{
  "listeningLessons": [
    {
      "id": "flyers-lis-camp",
      "level": "flyers",
      "title": "Summer Forest Camp",
      "examPartBadge": "Flyers Listening Part 4",
      "situation": "Listen to Katy telling her dad about her school camping trip.",
      "transcript": [
        { "speaker": "Dad", "voiceGender": "male", "text": "Where is your school camping trip this June, Katy?" },
        { "speaker": "Katy", "voiceGender": "female", "text": "We're going to camp near Silver Waterfall in Green Forest!" }
      ],
      "questions": [
        {
          "question": "Where will Katy's class camp in June?",
          "options": ["On the beach", "Near Silver Waterfall", "Beside the castle"],
          "correct": "B",
          "explanation": "Katy says they are going to camp near Silver Waterfall."
        }
      ]
    }
  ],
  "readingPassages": [
    {
      "id": "flyers-read-bridge",
      "level": "flyers",
      "title": "The Old Stone Bridge",
      "genreBadge": "Flyers Story",
      "sentences": [
        "Last Saturday, Robert cycled across an ancient stone bridge in the countryside.",
        "Underneath the bridge, he spotted a wooden box floating near the river bank.",
        "Inside the box was an old brass compass that belonged to a local explorer!"
      ],
      "glossary": [
        { "word": "ancient", "ipa": "/ˈeɪn.ʃənt/", "meaningEn": "Very old, from a long time ago", "meaningVi": "cổ xưa" },
        { "word": "compass", "ipa": "/ˈkʌm.pəs/", "meaningEn": "A tool that shows North, South, East, and West", "meaningVi": "la bàn" }
      ],
      "questions": [
        {
          "question": "What did Robert find inside the wooden box?",
          "options": ["Gold coins", "An old brass compass", "A silver key"],
          "correct": "B",
          "evidenceSentenceIndex": 2,
          "explanation": "Sentence 3 states: 'Inside the box was an old brass compass...'"
        }
      ]
    }
  ],
  "writingPrompts": [
    {
      "id": "ket-wr-note",
      "level": "ket",
      "title": "Email About a School Concert",
      "taskBadge": "KET Writing Part 6 (25+ Words)",
      "instructions": "Write an email to your friend Sam about your school concert tonight.",
      "scenarioOrPictures": [
        "1. Say what time the concert starts.",
        "2. Tell Sam what instrument you will play.",
        "3. Explain how Sam can get to the school hall."
      ],
      "minWords": 30,
      "wordBank": ["concert", "guitar", "nervous", "entrance", "tonight"],
      "connectors": ["Hi Sam,", "Tonight,", "because", "See you there!"],
      "sampleAnswer": "Hi Sam,\nAre you coming to our school concert tonight? It starts at 7 p.m., and I am going to play the electric guitar! Walk through the main school gate and the hall is opposite the library.\nSee you there!"
    }
  ],
  "speakingTasks": [
    {
      "id": "ket-spk-travel",
      "level": "ket",
      "title": "Holidays & Transport Speaking",
      "partBadge": "KET Speaking Parts 1 & 2",
      "pronunciationSentences": [
        {
          "text": "Travelling by train is more comfortable than taking a coach.",
          "ipaHint": "/ˈtræv.əl.ɪŋ baɪ treɪn ɪz mɔːr ˈkʌmf.tə.bəl/",
          "focusNote": "Pronounce 'comfortable' in 3 syllables: COMF-ter-bel!"
        }
      ],
      "promptCard": {
        "VisualSceneEmoji": "🚆✈️🏖️",
        "topicQuestion": "Tell your partner about the best holiday trip you have ever had!",
        "followUpQuestions": [
          "1. Where did you go and how did you travel there?",
          "2. What activities did you do during the day?",
          "3. Why would you recommend this place to a friend?"
        ],
        "sentenceFrames": [
          "The best trip I have ever had was to ...",
          "We traveled there by ... and stayed ...",
          "I loved it because ..."
        ],
        "timerSeconds": 60
      }
    }
  ]
}`;

function resolveTargetUrl(kind: StoredPackKind, level: CefrLevelId): string {
  switch (kind) {
    case "vocabTopic":
      return `/vocabulary/word-bank?level=${level}`;
    case "phonicsPack":
      return `/vocabulary/phonics-spelling?level=${level}`;
    case "wordChunk":
      return `/vocabulary/word-chunks?level=${level}`;
    case "grammarGuide":
      return `/grammar/grammar-guides?level=${level}`;
    case "sentenceBuilder":
      return `/grammar/sentence-builder?level=${level}`;
    case "errorDetective":
      return `/grammar/error-detective?level=${level}`;
    case "grammarQuiz":
      return `/grammar/grammar-quiz?level=${level}`;
    case "listeningLesson":
      return `/skills/listening?level=${level}`;
    case "readingPassage":
      return `/skills/reading?level=${level}`;
    case "writingPrompt":
      return `/skills/writing?level=${level}`;
    case "speakingTask":
      return `/skills/speaking?level=${level}`;
  }
}

export function CurriculumAdminPage() {
  const {
    customDocs,
    cloudConnected,
    importJsonText,
    deleteCustomDoc,
    exportAllCustomJson,
  } = useCurriculum();

  const [jsonInput, setJsonInput] = useState("");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [filterLv, setFilterLv] = useState<"all" | CefrLevelId>("all");
  const [promptTab, setPromptTab] = useState<"vocab" | "grammar" | "skills">(
    "skills",
  );
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsub = onAuthStateChanged(auth, (u) => {
      setAdminEmail(u?.email || null);
    });
    return () => unsub();
  }, []);

  const activePromptText =
    promptTab === "vocab"
      ? VOCAB_AI_PROMPT
      : promptTab === "grammar"
        ? GRAMMAR_AI_PROMPT
        : SKILLS_AI_PROMPT;

  const handleFilesUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    setStatusMsg(null);

    let totalTopics = 0;
    let totalWords = 0;
    let totalPhonics = 0;
    let totalChunks = 0;
    let totalGrammar = 0;
    let totalSkills = 0;
    let cloudOk = false;

    try {
      for (const file of Array.from(files)) {
        const text = await file.text();
        const res = await importJsonText(text);
        totalTopics += res.addedTopics;
        totalWords += res.addedWords;
        totalPhonics += res.addedPhonics;
        totalChunks += res.addedChunks;
        totalGrammar += res.addedGrammarItems;
        totalSkills += res.addedSkillsItems;
        cloudOk = res.syncedToCloud;
      }

      setStatusMsg({
        ok: true,
        text: `🎉 Đã nạp ${files.length} file JSON: +${totalTopics} Chủ đề (${totalWords} từ), +${totalPhonics} Phonics, +${totalChunks} Chunks, +${totalGrammar} Ngữ pháp, +${totalSkills} bài Kỹ năng (Skills)! (${cloudOk ? "Đã đồng bộ Firebase Cloud" : "Đã lưu tức thì trên trình duyệt"})`,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "File JSON sai cú pháp.";
      setStatusMsg({ ok: false, text: `❌ Lỗi đọc file JSON: ${msg}` });
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handlePasteSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!jsonInput.trim()) return;
    setBusy(true);
    setStatusMsg(null);

    try {
      const res = await importJsonText(jsonInput);
      setJsonInput("");
      setStatusMsg({
        ok: true,
        text: `🎉 Xuất bản thành công: +${res.addedTopics} Chủ đề (${res.addedWords} từ), +${res.addedPhonics} Phonics, +${res.addedChunks} Chunks, +${res.addedGrammarItems} Ngữ pháp, +${res.addedSkillsItems} bài Kỹ năng!`,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Chuỗi JSON bị thiếu dấu ngoặc hoặc sai định dạng.";
      setStatusMsg({ ok: false, text: `❌ Lỗi cú pháp JSON: ${msg}` });
    } finally {
      setBusy(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFilesUpload(e.dataTransfer.files);
  };

  const handleDownloadBackup = () => {
    const jsonStr = exportAllCustomJson();
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kidspark-curriculum-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const visibleDocs =
    filterLv === "all"
      ? customDocs
      : customDocs.filter((d) => d.level === filterLv);

  return (
    <main className="ks-about-page">
      <div className="ks-container">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "14px",
            marginBottom: "26px",
          }}
        >
          <div>
            <span className="section-kicker">
              KidSpark Live Content Importer
            </span>
            <h1 style={{ fontSize: "clamp(28px, 3.5vw, 38px)" }}>
              ⚙️ JSON Curriculum Admin Studio
            </h1>
            <p style={{ color: "var(--muted)", fontSize: "14.5px" }}>
              Kéo-thả file <code>.json</code> hoặc dán JSON từ AI để cập nhật{" "}
              <strong>Vocabulary, Grammar & 4 Skills</strong> trực tiếp lên web.
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <span
              className="ks-level-pill"
              style={{
                background: cloudConnected ? "#dcfce7" : "#fef3c7",
                borderColor: cloudConnected ? "#86efac" : "#fcd34d",
                color: cloudConnected ? "#15803d" : "#92400e",
              }}
            >
              {cloudConnected
                ? "☁️ Firebase Cloud Connected"
                : "💾 Local Instant Sync"}
            </span>

            {isFirebaseConfigured && !adminEmail && (
              <button
                type="button"
                className="ks-secondary-btn"
                onClick={() => setShowAuth(true)}
              >
                🔑 Đăng nhập Firebase Admin
              </button>
            )}

            {customDocs.length > 0 && (
              <button
                type="button"
                className="ks-secondary-btn"
                onClick={handleDownloadBackup}
              >
                📥 Xuất Backup (.json)
              </button>
            )}

            <Link className="join-button" to="/skills/reading">
              Xem Skills Hub →
            </Link>
          </div>
        </div>

        {statusMsg && (
          <div
            className={`vc-mic-feedback ${statusMsg.ok ? "ok" : "retry"}`}
            style={{
              marginBottom: "22px",
              padding: "14px 18px",
              fontSize: "14px",
            }}
          >
            {statusMsg.text}
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: "22px",
            marginBottom: "36px",
          }}
        >
          <section className="ks-stage-card">
            <h2 style={{ fontSize: "21px", marginBottom: "12px" }}>
              1️⃣ Tải lên File <code>.json</code> hoặc Dán trực tiếp
            </h2>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                padding: "28px 20px",
                borderRadius: "16px",
                border: `2px dashed ${dragging ? "var(--orange)" : "#b8c9c1"}`,
                background: dragging ? "#fff6f0" : "#f8fbf9",
                textAlign: "center",
                cursor: "pointer",
                marginBottom: "18px",
                transition: "0.18s ease",
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                multiple
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  handleFilesUpload(e.target.files)
                }
                style={{ display: "none" }}
              />
              <div style={{ fontSize: "34px", marginBottom: "6px" }}>📂</div>
              <strong style={{ fontSize: "15.5px", color: "var(--green)" }}>
                {busy
                  ? "Đang xử lý và nạp lên Web..."
                  : "Bấm chọn file .json hoặc Kéo-thả nhiều file vào đây"}
              </strong>
              <p
                style={{
                  fontSize: "12.5px",
                  color: "var(--muted)",
                  marginTop: "4px",
                }}
              >
                Tự động phân loại Vocabulary, Grammar & 4 Skills vào đúng cấp độ
                Starters / Movers / Flyers / KET
              </p>
            </div>

            <form onSubmit={handlePasteSubmit}>
              <label
                htmlFor="raw-json-paste"
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 800,
                  marginBottom: "6px",
                }}
              >
                Hoặc dán nhanh kết quả JSON vừa copy từ Gemini:
              </label>
              <textarea
                id="raw-json-paste"
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                rows={7}
                placeholder='Dán JSON Vocabulary, Grammar hoặc Skills vào đây...'
                className="admin-textarea"
                style={{ fontFamily: "monospace", fontSize: "12.5px" }}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  marginTop: "12px",
                }}
              >
                {jsonInput && (
                  <button
                    type="button"
                    className="ks-secondary-btn"
                    onClick={() => setJsonInput("")}
                  >
                    Xóa ô nhập
                  </button>
                )}
                <button
                  type="submit"
                  className="join-button"
                  disabled={busy || !jsonInput.trim()}
                >
                  🚀 Nạp & Xuất bản lên Web
                </button>
              </div>
            </form>
          </section>

          <section className="ks-stage-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
                marginBottom: "12px",
              }}
            >
              <div className="vc-mode-switch">
                <button
                  type="button"
                  className={promptTab === "vocab" ? "active" : ""}
                  onClick={() => setPromptTab("vocab")}
                >
                  🗂️ Vocab
                </button>
                <button
                  type="button"
                  className={promptTab === "grammar" ? "active" : ""}
                  onClick={() => setPromptTab("grammar")}
                >
                  📘 Grammar
                </button>
                <button
                  type="button"
                  className={promptTab === "skills" ? "active" : ""}
                  onClick={() => setPromptTab("skills")}
                >
                  🎧 4 Skills
                </button>
              </div>

              <button
                type="button"
                className="join-button"
                onClick={async () => {
                  await navigator.clipboard.writeText(activePromptText);
                  setCopiedPrompt(true);
                  window.setTimeout(() => setCopiedPrompt(false), 2200);
                }}
              >
                {copiedPrompt ? "✓ Đã Copy!" : "📋 Copy Prompt"}
              </button>
            </div>

            <p
              style={{
                fontSize: "13px",
                color: "var(--muted)",
                marginBottom: "12px",
                lineHeight: 1.5,
              }}
            >
              {promptTab === "vocab"
                ? "Dùng cho sách Fun for..., Get Ready for..., Wordlist KET để xuất đủ Word Bank + Phonics + Chunks."
                : promptTab === "grammar"
                  ? "Dùng cho sách New Round-Up, ngữ pháp YLE & KET để xuất đủ 4 mục: Guides + Sentence Builder + Error Detective + Quiz!"
                  : "Dùng cho bộ Cambridge Authentic Tests, Fun for... & KET để xuất đủ Listening + Smart Reading + Writing + Speaking!"}
            </p>

            <pre
              style={{
                padding: "14px",
                borderRadius: "14px",
                background: "#132a25",
                color: "#dcefe6",
                fontSize: "11.5px",
                lineHeight: 1.5,
                maxHeight: "330px",
                overflowY: "auto",
                whiteSpace: "pre-wrap",
              }}
            >
              {activePromptText}
            </pre>
          </section>
        </div>

        <section className="ks-stage-card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
              marginBottom: "18px",
            }}
          >
            <h2 style={{ fontSize: "22px" }}>
              📦 Các Gói JSON Đã Nạp Lên Web ({visibleDocs.length})
            </h2>

            <div className="vc-topic-pills">
              <button
                type="button"
                className={`vc-topic-btn ${filterLv === "all" ? "active" : ""}`}
                onClick={() => setFilterLv("all")}
              >
                Tất cả ({customDocs.length})
              </button>
              {CAMBRIDGE_LEVELS.map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  className={`vc-topic-btn ${filterLv === lv.id ? "active" : ""}`}
                  onClick={() => setFilterLv(lv.id)}
                >
                  {lv.emoji} {lv.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {visibleDocs.length === 0 ? (
            <div className="ks-skills-placeholder">
              <p style={{ margin: 0 }}>
                Chưa có gói JSON bổ sung nào ở bộ lọc này. Hãy kéo-thả file{" "}
                <code>.json</code> ở khung trên để thêm nội dung mới!
              </p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "10px" }}>
              {visibleDocs.map((docItem) => {
                const lvMeta = getLevelMeta(docItem.level);
                const targetUrl = resolveTargetUrl(docItem.kind, docItem.level);

                return (
                  <div
                    key={docItem.docId}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "12px",
                      padding: "13px 16px",
                      borderRadius: "14px",
                      border: "1px solid var(--line)",
                      background: "#fbfcfa",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        flexWrap: "wrap",
                      }}
                    >
                      <span className={`ks-level-pill ${lvMeta.colorClass}`}>
                        {lvMeta.emoji} {lvMeta.shortLabel}
                      </span>
                      <strong>{docItem.title}</strong>
                      <span className="ks-code-tag">{docItem.kind}</span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: "12px",
                        alignItems: "center",
                      }}
                    >
                      <Link className="text-action" to={targetUrl}>
                        Mở trên Web →
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteCustomDoc(docItem.docId)}
                        style={{
                          fontSize: "12.5px",
                          fontWeight: 800,
                          color: "#dc2626",
                        }}
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </main>
  );
}