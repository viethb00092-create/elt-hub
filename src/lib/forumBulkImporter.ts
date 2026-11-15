import { Comment, Discussion } from "../types";

const AVATAR_COLORS = [
  "avatar-mint",
  "avatar-gold",
  "avatar-blue",
  "avatar-coral",
  "avatar-purple",
  "avatar-green",
];

const VALID_CATEGORIES = ["Phương pháp", "Tài liệu", "Hoạt động lớp", "Hỏi đáp"];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GV";
  return parts
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getConsistentAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function detectForumCategory(text: string): string {
  const lower = text.toLowerCase();
  if (/tài liệu|giáo án|worksheet|đề cương|sách|global success|file/.test(lower)) {
    return "Tài liệu";
  }
  if (/trò chơi|warm-up|hoạt động|game|khởi động|quản lý lớp|mất điện/.test(lower)) {
    return "Hoạt động lớp";
  }
  if (/nên |hay là|có nên|bao lâu|làm sao để|xin kinh nghiệm|hỏi/.test(lower)) {
    return "Hỏi đáp";
  }
  return "Phương pháp";
}

function normalizeCategory(raw?: string, fallbackText = ""): string {
  if (raw) {
    const cleaned = raw.replace(/^#/, "").trim();
    const matched = VALID_CATEGORIES.find(
      (c) => c.toLowerCase() === cleaned.toLowerCase(),
    );
    if (matched) return matched;
  }
  return detectForumCategory(fallbackText);
}

export function parseForumBulkInput(rawInput: string): Discussion[] {
  const trimmed = rawInput.trim();
  if (!trimmed) return [];

  // 1. Hỗ trợ định dạng JSON
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.threads)
          ? parsed.threads
          : [];

      const baseTime = Date.now();
      return list
        .filter((item: Record<string, unknown>) => item && item.title && item.content)
        .map((item: Record<string, unknown>, idx: number) => {
          const author = String(item.author || "Giáo viên ELT").trim();
          const rawComments = Array.isArray(item.comments)
            ? (item.comments as Array<Record<string, unknown>>)
            : [];

          const comments: Comment[] = rawComments
            .filter((c) => c && c.content)
            .map((c, cIdx) => {
              const cAuthor = String(c.author || "Đồng nghiệp").trim();
              return {
                id: `${baseTime}_${idx}_c_${cIdx}`,
                author: cAuthor,
                initials: getInitials(cAuthor),
                color: getConsistentAvatarColor(cAuthor),
                content: String(c.content).trim(),
                createdAt: String(c.createdAt || "1 giờ trước").trim(),
                upvotes: Number(c.upvotes) || 1,
                upvotedBy: [],
              };
            });

          const title = String(item.title).trim();
          const content = String(item.content).trim();
          const topCommentUp = comments.reduce((max, c) => Math.max(max, c.upvotes), 0);

          return {
            id: `${baseTime}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
            title,
            content,
            author,
            initials: getInitials(author),
            color: getConsistentAvatarColor(author),
            category: normalizeCategory(
              item.category ? String(item.category) : undefined,
              `${title} ${content}`,
            ),
            createdAt: String(item.createdAt || "2 giờ trước").trim(),
            createdAtMs: baseTime - idx * 120000,
            upvotes: Number(item.upvotes) || Math.max(5, Math.round(topCommentUp * 0.85)),
            upvotedBy: [],
            comments,
          };
        });
    } catch {
      // Chuyển sang bộ đọc văn bản bên dưới nếu không phải JSON
    }
  }

  // 2. Hỗ trợ văn bản thô clone từ AI (👤 Tên - Đăng X giờ trước / ▲ 23 | 👤 Tên - X giờ trước)
  const lines = trimmed
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !/^[-=]{3,}$/.test(l));

  type RawThreadDraft = {
    title: string;
    author: string;
    createdAt: string;
    categoryHint?: string;
    bodyLines: string[];
    comments: Array<{
      author: string;
      createdAt: string;
      upvotes: number;
      bodyLines: string[];
    }>;
  };

  const drafts: RawThreadDraft[] = [];
  let current: RawThreadDraft | null = null;
  let inComments = false;

  const threadAuthorRegex =
    /^(?!▲)(?:👤\s*)?([^|\n]{2,45}?)\s*[-–—]\s*(?:Đăng\s+)?((?:\d+\s*(?:phút|giờ|ngày|tuần)\s*trước)|Hôm qua|Vừa xong)$/i;
  const commentHeaderRegex =
    /^▲\s*(\d+)\s*\|\s*(?:👤\s*)?([^|\n]{2,45}?)\s*[-–—]\s*(?:Đăng\s+)?(.+)$/i;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    const commentMatch = line.match(commentHeaderRegex);
    if (commentMatch && current) {
      inComments = true;
      current.comments.push({
        upvotes: parseInt(commentMatch[1], 10) || 1,
        author: commentMatch[2].trim(),
        createdAt: commentMatch[3].trim(),
        bodyLines: [],
      });
      continue;
    }

    if (/^(?:💬\s*)?Bình luận\s*:?$/i.test(line) && current) {
      inComments = true;
      continue;
    }

    const threadAuthorMatch = line.match(threadAuthorRegex);
    if (threadAuthorMatch) {
      let extractedTitle = "Thảo luận giảng dạy ELT";
      let categoryHint: string | undefined;

      if (current) {
        if (inComments && current.comments.length > 0) {
          const lastComment = current.comments[current.comments.length - 1];
          if (lastComment.bodyLines.length > 0) {
            extractedTitle = lastComment.bodyLines.pop()!;
          }
        } else if (!inComments && current.bodyLines.length > 0) {
          extractedTitle = current.bodyLines.pop()!;
        }
      } else if (i > 0) {
        extractedTitle = lines[i - 1];
      }

      const tagMatch = extractedTitle.match(/^\[([^\]]+)\]\s*(.+)$/);
      if (tagMatch) {
        categoryHint = tagMatch[1];
        extractedTitle = tagMatch[2];
      }
      extractedTitle = extractedTitle.replace(/^#+\s*/, "").trim();

      current = {
        title: extractedTitle,
        author: threadAuthorMatch[1].trim(),
        createdAt: threadAuthorMatch[2].trim(),
        categoryHint,
        bodyLines: [],
        comments: [],
      };
      drafts.push(current);
      inComments = false;
      continue;
    }

    if (!current) continue;

    if (inComments && current.comments.length > 0) {
      current.comments[current.comments.length - 1].bodyLines.push(line);
    } else {
      current.bodyLines.push(line);
    }
  }

  const baseTime = Date.now();
  return drafts
    .filter((d) => d.title && d.bodyLines.length > 0)
    .map((d, idx) => {
      const comments: Comment[] = d.comments
        .filter((c) => c.bodyLines.length > 0)
        .map((c, cIdx) => ({
          id: `${baseTime}_${idx}_c_${cIdx}`,
          author: c.author,
          initials: getInitials(c.author),
          color: getConsistentAvatarColor(c.author),
          content: c.bodyLines.join("\n"),
          createdAt: c.createdAt,
          upvotes: c.upvotes,
          upvotedBy: [],
        }));

      const content = d.bodyLines.join("\n");
      const maxCommentUp = comments.reduce((max, c) => Math.max(max, c.upvotes), 0);

      return {
        id: `${baseTime}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        title: d.title,
        content,
        author: d.author,
        initials: getInitials(d.author),
        color: getConsistentAvatarColor(d.author),
        category: normalizeCategory(d.categoryHint, `${d.title} ${content}`),
        createdAt: d.createdAt,
        createdAtMs: baseTime - idx * 120000,
        upvotes: Math.max(5, Math.round(maxCommentUp * 0.85)),
        upvotedBy: [],
        comments,
      };
    });
}