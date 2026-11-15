import { ArticleSection, Comment, Discussion } from "../types";

const GEMINI_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
];

export async function translateArticleToEnglish(
  title: string,
  summary: string,
  sections: ArticleSection[],
): Promise<{
  titleEn: string;
  summaryEn: string;
  sectionsEn: ArticleSection[];
} | null> {
  const geminiKey = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();
  if (!geminiKey) {
    alert("Chưa có VITE_GEMINI_API_KEY trong file .env");
    return null;
  }

  const inputPayload = {
    title,
    summary,
    sections: sections.map((s) => ({
      heading: s.heading || "",
      body: s.body || "",
      caption: s.caption || "",
    })),
  };

  const prompt =
    `You are a native-level English Language Teaching (ELT) editor and applied linguist.\n` +
    `Translate the following Vietnamese ELT article into natural, idiomatic, grammatically error-free academic English suitable for an international ELT teacher resource portal.\n\n` +
    `STRICT RULES:\n` +
    `1. Preserve all Markdown formatting (**bold keywords**, bullet points starting with "- ").\n` +
    `2. Keep standard ELT terminology accurate (e.g., PPP, TBLT, CLT, TPR, CCQs, ICQs, Scaffolding, ZPD, Lexical Approach, Krashen's Input Hypothesis).\n` +
    `3. Translate "title", "summary", and every item in "sections" ("heading", "body", "caption") in the exact same order.\n` +
    `4. If a field like "heading" or "caption" is empty, return an empty string "".\n` +
    `5. Return ONLY valid JSON matching the schema.\n\n` +
    `INPUT JSON:\n${JSON.stringify(inputPayload)}`;

  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.25,
              maxOutputTokens: 8192,
              responseMimeType: "application/json",
              responseSchema: {
                type: "OBJECT",
                properties: {
                  titleEn: { type: "STRING" },
                  summaryEn: { type: "STRING" },
                  sectionsEn: {
                    type: "ARRAY",
                    items: {
                      type: "OBJECT",
                      properties: {
                        heading: { type: "STRING" },
                        body: { type: "STRING" },
                        caption: { type: "STRING" },
                      },
                      required: ["heading", "body", "caption"],
                    },
                  },
                },
                required: ["titleEn", "summaryEn", "sectionsEn"],
              },
            },
          }),
        },
      );

      if (!res.ok) continue;
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;

      const parsed = JSON.parse(rawText) as {
        titleEn?: string;
        summaryEn?: string;
        sectionsEn?: Array<{ heading?: string; body?: string; caption?: string }>;
      };

      if (
        parsed.titleEn &&
        parsed.summaryEn &&
        Array.isArray(parsed.sectionsEn) &&
        parsed.sectionsEn.length === sections.length
      ) {
        const mergedSections: ArticleSection[] = sections.map((orig, idx) => ({
          heading: (parsed.sectionsEn?.[idx]?.heading ?? orig.heading).trim(),
          body: (parsed.sectionsEn?.[idx]?.body ?? orig.body).trim(),
          image: orig.image,
          caption: parsed.sectionsEn?.[idx]?.caption?.trim() || orig.caption,
          videoUrl: orig.videoUrl,
        }));

        return {
          titleEn: parsed.titleEn.trim(),
          summaryEn: parsed.summaryEn.trim(),
          sectionsEn: mergedSections,
        };
      }
    } catch {
      // Thử model dự phòng tiếp theo
    }
  }

  return null;
}

export async function translateDiscussionToEnglish(
  thread: Discussion,
): Promise<{
  titleEn: string;
  contentEn: string;
  comments: Comment[];
} | null> {
  const geminiKey = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();
  if (!geminiKey) return null;

  const inputPayload = {
    title: thread.title,
    content: thread.content,
    comments: thread.comments.map((c) => c.content),
  };

  const prompt =
    `Translate this Vietnamese ELT teacher forum discussion and its replies into natural, authentic, error-free English used by English teachers.\n` +
    `Preserve exact array length and order for "comments". Return ONLY valid JSON.\n\n` +
    `INPUT:\n${JSON.stringify(inputPayload)}`;

  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.3,
              maxOutputTokens: 4096,
              responseMimeType: "application/json",
              responseSchema: {
                type: "OBJECT",
                properties: {
                  titleEn: { type: "STRING" },
                  contentEn: { type: "STRING" },
                  comments: {
                    type: "ARRAY",
                    items: { type: "STRING" },
                  },
                },
                required: ["titleEn", "contentEn", "comments"],
              },
            },
          }),
        },
      );

      if (!res.ok) continue;
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;

      const parsed = JSON.parse(rawText) as {
        titleEn?: string;
        contentEn?: string;
        comments?: string[];
      };

      if (parsed.titleEn && parsed.contentEn && Array.isArray(parsed.comments)) {
        const updatedComments: Comment[] = thread.comments.map((c, idx) => ({
          ...c,
          contentEn: parsed.comments?.[idx]?.trim() || c.contentEn || c.content,
        }));

        return {
          titleEn: parsed.titleEn.trim(),
          contentEn: parsed.contentEn.trim(),
          comments: updatedComments,
        };
      }
    } catch {
      // Thử model tiếp theo
    }
  }

  return null;
}