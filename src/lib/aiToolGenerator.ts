import { generateFromYleBank, YLE_VOCAB_THEMES, YleLevel } from "../data/yleBank.ts";
import { Lang, ToolId } from "../types";

export type GeneratedToolResult = {
  title: string;
  rawInput: string;
  source: "yle-bank" | "gemini" | "template";
  warning?: string;
};

export function parseYleLevel(rawLevel: string): YleLevel {
  const lower = rawLevel.toLowerCase();
  if (lower.includes("starter")) return "starters";
  if (lower.includes("mover")) return "movers";
  if (lower.includes("flyer")) return "flyers";
  return "all";
}

function matchesBuiltinYleTopic(topic: string): boolean {
  const lower = topic.trim().toLowerCase();
  if (!lower) return true;
  if (lower === "grammar" || lower.includes("grammar") || lower.includes("ngữ pháp")) {
    return true;
  }
  return YLE_VOCAB_THEMES.some(
    (t) =>
      t.id === lower ||
      t.labelEn.toLowerCase().includes(lower) ||
      t.labelVi.toLowerCase().includes(lower) ||
      t.keywords.some((kw) => lower.includes(kw)),
  );
}

export async function generateToolContent(
  toolId: ToolId,
  topic: string,
  level: string,
  lang: Lang = "en",
): Promise<GeneratedToolResult> {
  const cleanTopic = topic.trim() || "animals";
  const yleLevel = parseYleLevel(level);

  // 1. Nếu khớp bất kỳ chủ đề Từ vựng hoặc Ngữ pháp Cambridge YLE nào -> lấy ngay 12–15 câu/từ từ kho chuẩn (không tốn API)
  if (matchesBuiltinYleTopic(cleanTopic)) {
    const built = generateFromYleBank(toolId, cleanTopic, yleLevel, lang);
    return {
      title: built.title,
      rawInput: built.rawInput,
      source: "yle-bank",
    };
  }

  // 2. Nếu giáo viên gõ một chủ đề hoàn toàn nằm ngoài danh mục -> thử Gemini AI, nếu hết API tự động tạo mẫu YLE tương ứng
  const geminiKey = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();
  if (geminiKey && !geminiKey.includes("dan_ma_api_key")) {
    const formatGuide =
      toolId === "gameshow" || toolId === "quiz"
        ? "Create 12 English multiple-choice questions. Format each line strictly as: Question | Option A | Option B | Option C | Correct letter (A, B, or C)"
        : toolId === "wheel"
          ? "List 14 English vocabulary words or short phrases, one per line."
          : toolId === "bingo"
            ? "List 16 single English vocabulary words, one per line."
            : toolId === "scramble"
              ? "Create 12 lines strictly as: UPPERCASE_WORD | Simple English clue"
              : toolId === "worksheet"
                ? "Create 12 English fill-in-the-blank sentences with target word in [brackets]."
                : "Create 4 concise end-of-lesson reflection questions in English, numbered 1-4.";

    const prompt = `Role: Cambridge YLE ELT Designer. Topic: "${cleanTopic}". Level: "${level}".\n${formatGuide}\nNo markdown, no extra text.`;

    for (const model of ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"]) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.6, maxOutputTokens: 1200 },
            }),
          },
        );
        if (!res.ok) continue;
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof text === "string" && text.trim()) {
          return {
            title: `${cleanTopic} (${level})`,
            rawInput: text
              .replace(/```[a-z]*\n?/gi, "")
              .replace(/```/g, "")
              .trim(),
            source: "gemini",
          };
        }
      } catch {
        // Thử model tiếp theo
      }
    }
  }

  // Fallback mượt mà về kho YLE khi API hết lượt
  const fallback = generateFromYleBank(toolId, "animals", yleLevel, lang);
  return {
    title: `${cleanTopic} — ${level}`,
    rawInput: fallback.rawInput,
    source: "yle-bank",
  };
}