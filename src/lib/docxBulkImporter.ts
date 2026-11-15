import mammoth from "mammoth/mammoth.browser";
import { getVideoEmbedInfo } from "../components/RichContent";
import { ArticleLayout, ArticleSection, Resource, TheoryModule, User } from "../types";
import { processAndUploadImage } from "./firestoreService";

export type ParsedDocDraft = {
  sourceFile: string;
  target: "theory" | "resource";
  title: string;
  summary: string;
  categoryOrLabel: string;
  level: string;
  author?: string;
  coverImage: string;
  videoUrl?: string;
  attachmentName?: string;
  attachmentUrl?: string;
  layout?: ArticleLayout;
  sections: ArticleSection[];
  imageCount: number;
};

const DEFAULT_COVER =
  "https://images.unsplash.com/photo-1577896851231-70ef18881754?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=900&h=620";

const VALID_THEORY_LABELS = [
  "Khung giáo án",
  "Quản lý lớp học",
  "Lý thuyết giảng dạy",
  "Phương pháp",
  "Đánh giá",
];

const VALID_RESOURCE_CATEGORIES = ["Tài liệu", "Kinh nghiệm", "Công cụ", "Lý thuyết"];
const VALID_LEVELS = ["Mọi cấp độ", "Kids", "Teens"];

const AVATAR_COLORS = [
  "avatar-mint",
  "avatar-gold",
  "avatar-blue",
  "avatar-coral",
  "avatar-purple",
  "avatar-green",
];

function formatToday(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.length === 0
    ? "AD"
    : parts
        .map((p) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
}

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function base64ToFile(base64: string, contentType: string, index: number): File {
  const byteChars = atob(base64);
  const byteNumbers = new Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const ext = contentType.split("/")[1] || "png";
  return new File([byteArray], `docx_img_${Date.now()}_${index}.${ext}`, {
    type: contentType,
  });
}

function normalizeCategoryOrLabel(target: "theory" | "resource", raw?: string): string {
  const cleaned = (raw || "").trim();
  if (target === "theory") {
    const matched = VALID_THEORY_LABELS.find(
      (item) => item.toLowerCase() === cleaned.toLowerCase(),
    );
    return matched || "Lý thuyết giảng dạy";
  }
  const matched = VALID_RESOURCE_CATEGORIES.find(
    (item) => item.toLowerCase() === cleaned.toLowerCase(),
  );
  return matched || "Kinh nghiệm";
}

function normalizeLevel(raw?: string): string {
  const cleaned = (raw || "").trim();
  const matched = VALID_LEVELS.find((lv) => lv.toLowerCase() === cleaned.toLowerCase());
  return matched || "Mọi cấp độ";
}

/**
 * Đọc mảng JSON (hoặc object { articles: [...] }) thành danh sách bài viết nháp
 */
export function parseJsonToArticles(
  rawJson: string,
  sourceFile = "Dán JSON trực tiếp",
): ParsedDocDraft[] {
  const trimmed = rawJson.trim();
  if (!trimmed) return [];

  const parsed = JSON.parse(trimmed);
  const list: Array<Record<string, unknown>> = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.articles)
      ? parsed.articles
      : parsed && typeof parsed === "object" && parsed.title
        ? [parsed]
        : [];

  return list
    .filter((item) => item && typeof item.title === "string" && item.title.trim())
    .map((item) => {
      const rawTarget = String(item.target || "").toLowerCase().trim();
      const rawCat = String(item.categoryOrLabel || item.category || item.label || "").trim();

      const target: "theory" | "resource" =
        rawTarget === "theory" || rawTarget === "resource"
          ? rawTarget
          : VALID_THEORY_LABELS.some((l) => l.toLowerCase() === rawCat.toLowerCase())
            ? "theory"
            : "resource";

      const rawSections = Array.isArray(item.sections)
        ? (item.sections as Array<Record<string, unknown>>)
        : [];

      const sections: ArticleSection[] = rawSections
        .map((sec) => ({
          heading: String(sec.heading || "").trim(),
          body: String(sec.body || "").trim(),
          image:
            typeof sec.image === "string" && sec.image.trim() ? sec.image.trim() : undefined,
          caption:
            typeof sec.caption === "string" && sec.caption.trim()
              ? sec.caption.trim()
              : undefined,
          videoUrl:
            typeof sec.videoUrl === "string" && sec.videoUrl.trim()
              ? sec.videoUrl.trim()
              : undefined,
        }))
        .filter((s) => s.heading || s.body || s.image || s.videoUrl);

      const title = String(item.title).trim();
      const summary = String(item.summary || item.description || item.text || title).trim();
      const coverCandidate =
        typeof item.coverImage === "string" && item.coverImage.trim()
          ? item.coverImage.trim()
          : typeof item.image === "string" && item.image.trim()
            ? item.image.trim()
            : sections.find((s) => s.image)?.image || DEFAULT_COVER;

      const sectionImagesCount = sections.filter((s) => Boolean(s.image)).length;

      return {
        sourceFile,
        target,
        title,
        summary,
        categoryOrLabel: normalizeCategoryOrLabel(target, rawCat),
        level: normalizeLevel(item.level ? String(item.level) : undefined),
        author:
          typeof item.author === "string" && item.author.trim()
            ? item.author.trim()
            : undefined,
        coverImage: coverCandidate,
        videoUrl:
          typeof item.videoUrl === "string" && item.videoUrl.trim()
            ? item.videoUrl.trim()
            : undefined,
        attachmentName:
          typeof item.attachmentName === "string" && item.attachmentName.trim()
            ? item.attachmentName.trim()
            : undefined,
        attachmentUrl:
          typeof item.attachmentUrl === "string" && item.attachmentUrl.trim()
            ? item.attachmentUrl.trim()
            : undefined,
        layout: item.layout === "zigzag" ? "zigzag" : "standard",
        sections:
          sections.length > 0
            ? sections
            : [{ heading: "Nội dung chi tiết", body: summary }],
        imageCount: sectionImagesCount + (coverCandidate !== DEFAULT_COVER ? 1 : 0),
      };
    });
}

async function extractStructuredTextAndImages(file: File): Promise<{
  rawTitle: string;
  annotatedText: string;
  uploadedImages: string[];
  allVideos: string[];
}> {
  const arrayBuffer = await file.arrayBuffer();
  const uploadedImages: string[] = [];
  const allVideos: string[] = [];

  const result = await mammoth.convertToHtml(
    { arrayBuffer },
    {
      convertImage: mammoth.images.imgElement(
        async (image): Promise<Record<string, string>> => {
          const idx = uploadedImages.length;
          try {
            const base64 = await image.read("base64");
            const imgFile = base64ToFile(base64, image.contentType || "image/png", idx);
            const finalUrl = await processAndUploadImage(imgFile);
            uploadedImages.push(finalUrl);
            return { src: finalUrl, "data-img-idx": String(idx) };
          } catch {
            uploadedImages.push("");
            return { src: "" };
          }
        },
      ),
    },
  );

  const doc = new DOMParser().parseFromString(result.value, "text/html");
  const blocks = Array.from(doc.body.children);
  const lines: string[] = [];
  let rawTitle = file.name.replace(/\.docx$/i, "").replace(/[_-]+/g, " ").trim();

  blocks.forEach((el, idx) => {
    const tag = el.tagName.toLowerCase();
    const rawText = (el.textContent || "").replace(/\s+/g, " ").trim();

    if (idx === 0 && rawText && rawText.length <= 130 && !el.querySelector("img")) {
      rawTitle = rawText;
    }

    const imgEl = el.querySelector("img");
    if (imgEl) {
      const imgIdx = imgEl.getAttribute("data-img-idx");
      if (imgIdx !== null) {
        lines.push(`[[IMG_${imgIdx}]]`);
      }
    }

    const anchorLinks = Array.from(el.querySelectorAll("a")).map((a) => a.href);
    const textLinks = rawText.match(/https?:\/\/\S+/g) || [];
    const uniqueUrls = Array.from(new Set([...anchorLinks, ...textLinks]));

    uniqueUrls.forEach((url) => {
      if (getVideoEmbedInfo(url).type !== "invalid") {
        if (!allVideos.includes(url)) allVideos.push(url);
        lines.push(`[[VIDEO: ${url}]]`);
      }
    });

    if (tag === "table") {
      const rows = Array.from(el.querySelectorAll("tr"));
      rows.forEach((tr, rIdx) => {
        if (rIdx === 0) return;
        const cells = Array.from(tr.querySelectorAll("td, th"))
          .map((c) => (c.textContent || "").trim())
          .filter(Boolean);
        if (cells.length >= 2) {
          lines.push(`- **${cells[0]}**: ${cells.slice(1).join(" — ")}`);
        } else if (cells[0]) {
          lines.push(`- ${cells[0]}`);
        }
      });
      return;
    }

    if (tag === "ul" || tag === "ol") {
      Array.from(el.querySelectorAll("li")).forEach((li) => {
        const liText = (li.textContent || "").trim();
        if (liText) lines.push(`- ${liText}`);
      });
      return;
    }

    if (rawText) {
      lines.push(rawText);
    }
  });

  return {
    rawTitle,
    annotatedText: lines.join("\n"),
    uploadedImages,
    allVideos,
  };
}

async function splitAndCleanWithGemini(
  fileName: string,
  rawTitle: string,
  annotatedText: string,
  uploadedImages: string[],
  apiKey: string,
): Promise<ParsedDocDraft[]> {
  const prompt =
    `Bạn là Trưởng ban Biên tập của nền tảng học liệu tiếng Anh ELT Hub.\n` +
    `Nhiệm vụ: Đọc kỹ văn bản thô trích xuất từ file Word dưới đây. Lưu ý rằng người nhập liệu có thể đã:\n` +
    `1) Dồn NHIỀU chủ đề/bài viết hoàn toàn khác nhau vào chung một file.\n` +
    `2) Copy lặp lại một số bảng biểu hoặc đoạn văn nhiều lần.\n` +
    `3) Dán lẫn lộn link video [[VIDEO: ...]] và mã hình ảnh [[IMG_0]], [[IMG_1]]...\n\n` +
    `Hãy xử lý theo các quy tắc sau:\n` +
    `- Nếu file chỉ nói về 1 chủ đề xuyên suốt, trả về mảng có đúng 1 bài viết.\n` +
    `- Nếu file chứa nhiều chủ đề khác nhau, hãy TÁCH THÀNH TỪNG BÀI VIẾT RIÊNG BIỆT (tối đa 8 bài/file), mỗi bài đầy đủ, sâu sắc và khử sạch nội dung bị lặp.\n` +
    `- Phân bổ đúng mã ảnh [[IMG_x]] (qua trường imageIndex) và link [[VIDEO: ...]] (qua trường videoUrl) vào đúng bài viết và đúng mục tương ứng.\n\n` +
    `Trả về JSON thuần túy theo đúng schema sau (không bọc markdown):\n` +
    `{\n` +
    `  "articles": [\n` +
    `    {\n` +
    `      "target": "theory" hoặc "resource",\n` +
    `      "categoryOrLabel": nếu target="theory" chọn 1 trong ["Khung giáo án","Quản lý lớp học","Lý thuyết giảng dạy","Phương pháp","Đánh giá"]; nếu target="resource" chọn 1 trong ["Tài liệu","Kinh nghiệm","Công cụ","Lý thuyết"],\n` +
    `      "level": 1 trong ["Mọi cấp độ","Kids","Teens"],\n` +
    `      "title": "Tiêu đề bài viết rõ ràng, chuẩn sư phạm",\n` +
    `      "summary": "Tóm tắt giá trị cốt lõi của bài viết trong 1-2 câu",\n` +
    `      "coverImageIndex": số thứ tự ảnh bìa phù hợp nhất (0, 1, 2...) hoặc -1 nếu không có,\n` +
    `      "sections": [\n` +
    `        {\n` +
    `          "heading": "1. Tiêu đề mục",\n` +
    `          "body": "Nội dung chi tiết, dùng **in đậm** từ khóa và gạch đầu dòng - ",\n` +
    `          "imageIndex": số thứ tự ảnh [[IMG_x]] minh họa cho mục này hoặc -1,\n` +
    `          "caption": "Chú thích ngắn cho ảnh (nếu có)",\n` +
    `          "videoUrl": "Link YouTube phù hợp với mục này (nếu có)"\n` +
    `        }\n` +
    `      ]\n` +
    `    }\n` +
    `  ]\n` +
    `}\n\n` +
    `Tên file gốc: ${fileName}\nTiêu đề đầu file: ${rawTitle}\n\nNỘI DUNG TÀI LIỆU:\n${annotatedText.slice(0, 26000)}`;

  const models = ["gemini-3.8-flash-lite", "gemini-3.8-flash"];

  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.25,
              responseMimeType: "application/json",
            },
          }),
        },
      );

      if (!res.ok) continue;
      const data = await res.json();
      const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawJson) continue;

      const parsed = JSON.parse(rawJson) as { articles?: Array<Record<string, unknown>> };
      if (!Array.isArray(parsed.articles) || parsed.articles.length === 0) continue;

      return parsed.articles.map((art) => {
        const rawSections = Array.isArray(art.sections)
          ? (art.sections as Array<Record<string, unknown>>)
          : [];

        const sections: ArticleSection[] = rawSections
          .map((sec) => {
            const imgIdx = typeof sec.imageIndex === "number" ? sec.imageIndex : -1;
            const imgUrl =
              imgIdx >= 0 && uploadedImages[imgIdx] ? uploadedImages[imgIdx] : undefined;
            const vid =
              typeof sec.videoUrl === "string" && sec.videoUrl.trim()
                ? sec.videoUrl.trim()
                : undefined;

            return {
              heading: String(sec.heading || "").trim(),
              body: String(sec.body || "").trim(),
              image: imgUrl,
              caption: sec.caption ? String(sec.caption).trim() : undefined,
              videoUrl: vid,
            };
          })
          .filter((s) => s.heading || s.body || s.image || s.videoUrl);

        const coverIdx = typeof art.coverImageIndex === "number" ? art.coverImageIndex : -1;
        const firstSectionImg = sections.find((s) => s.image)?.image;
        const coverImage =
          (coverIdx >= 0 && uploadedImages[coverIdx]) || firstSectionImg || DEFAULT_COVER;

        const firstVideo = sections.find((s) => s.videoUrl)?.videoUrl;
        const imgCount = sections.filter((s) => Boolean(s.image)).length;
        const target: "theory" | "resource" = art.target === "resource" ? "resource" : "theory";

        return {
          sourceFile: fileName,
          target,
          title: String(art.title || rawTitle).trim(),
          summary: String(art.summary || "").trim(),
          categoryOrLabel: normalizeCategoryOrLabel(
            target,
            art.categoryOrLabel ? String(art.categoryOrLabel) : undefined,
          ),
          level: normalizeLevel(art.level ? String(art.level) : undefined),
          coverImage,
          videoUrl: firstVideo,
          layout: "standard",
          sections:
            sections.length > 0
              ? sections
              : [{ heading: "Nội dung chi tiết", body: String(art.summary || rawTitle) }],
          imageCount: imgCount,
        };
      });
    } catch {
      // Thử model dự phòng tiếp theo
    }
  }

  return [];
}

export async function parseDocxToArticles(
  file: File,
  useAiSplitter = true,
): Promise<ParsedDocDraft[]> {
  const { rawTitle, annotatedText, uploadedImages, allVideos } =
    await extractStructuredTextAndImages(file);

  const validImages = uploadedImages.filter(Boolean);
  const geminiKey = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();

  if (useAiSplitter && geminiKey) {
    const aiArticles = await splitAndCleanWithGemini(
      file.name,
      rawTitle,
      annotatedText,
      uploadedImages,
      geminiKey,
    );
    if (aiArticles.length > 0) {
      return aiArticles;
    }
  }

  const cleanedLines = annotatedText
    .split("\n")
    .filter((l) => !l.startsWith("[[IMG_") && !l.startsWith("[[VIDEO:"))
    .join("\n");

  const fallbackSections: ArticleSection[] = [
    {
      heading: "Nội dung chi tiết",
      body: cleanedLines,
      image: validImages[0],
      videoUrl: allVideos[0],
    },
    ...validImages.slice(1).map((imgUrl, idx) => ({
      heading: `Hình minh họa ${idx + 2}`,
      body: "",
      image: imgUrl,
    })),
  ];

  return [
    {
      sourceFile: file.name,
      target: "theory",
      title: rawTitle,
      summary: cleanedLines.slice(0, 180).trim() + "...",
      categoryOrLabel: "Lý thuyết giảng dạy",
      level: "Mọi cấp độ",
      coverImage: validImages[0] || DEFAULT_COVER,
      videoUrl: allVideos[0],
      layout: "standard",
      sections: fallbackSections,
      imageCount: validImages.length,
    },
  ];
}

export function buildFirestorePayload(
  draft: ParsedDocDraft,
  user: User,
  orderOffset = 0,
): { target: "theory"; data: TheoryModule } | { target: "resource"; data: Resource } {
  const now = Date.now() - orderOffset * 1000;
  const baseId = `${now}_${Math.random().toString(36).slice(2, 6)}`;
  const authorName = draft.author || user.name;

  if (draft.target === "theory") {
    return {
      target: "theory",
      data: {
        id: baseId,
        title: draft.title,
        label: draft.categoryOrLabel,
        text: draft.summary,
        author: authorName,
        initials: getInitials(authorName),
        color: getAvatarColor(authorName),
        publishedAt: formatToday(),
        createdAtMs: now,
        image: draft.coverImage,
        layout: draft.layout || "standard",
        videoUrl: draft.videoUrl,
        sections: draft.sections,
      },
    };
  }

  return {
    target: "resource",
    data: {
      id: baseId,
      title: draft.title,
      description: draft.summary,
      category: draft.categoryOrLabel,
      level: draft.level,
      author: authorName,
      initials: getInitials(authorName),
      color: getAvatarColor(authorName),
      image: draft.coverImage,
      downloads: "0",
      downloadCount: 0,
      attachmentName: draft.attachmentName,
      attachmentUrl: draft.attachmentUrl,
      status: "approved",
      publishedAt: formatToday(),
      createdAtMs: now,
      layout: draft.layout || "standard",
      videoUrl: draft.videoUrl,
      sections: draft.sections,
    },
  };
}