import { ArticleSection, Resource, TheoryModule } from "../types";

// Danh sách video YouTube giảng dạy ELT đã kiểm chứng nội dung
const VERIFIED_ELT_VIDEOS: Array<{
  url: string;
  label: string;
  titleKeywords: string[];
  exactPhrases: string[];
}> = [
  {
    url: "https://youtu.be/bkMQXFOqyQA",
    label: "Total Physical Response (TPR)",
    titleKeywords: ["tpr", "total physical response", "phản hồi toàn thân"],
    exactPhrases: ["total physical response", "phản hồi toàn thân"],
  },
  {
    url: "https://youtu.be/G7b4VyhCexI",
    label: "Role-play trong lớp học giao tiếp",
    titleKeywords: ["role-play", "role play", "đóng vai"],
    exactPhrases: ["hoạt động đóng vai", "kỹ thuật đóng vai"],
  },
  {
    url: "https://youtu.be/xlOjvHWKun8",
    label: "Communicative Language Teaching (CLT)",
    titleKeywords: [
      "clt",
      "communicative language teaching",
      "communicative approach",
      "đường hướng giao tiếp",
      "phương pháp giao tiếp",
      "information gap",
    ],
    exactPhrases: ["communicative language teaching", "đường hướng giao tiếp"],
  },
  {
    url: "https://www.youtube.com/watch?v=tbKR2SMCMSk",
    label: "Cooperative Learning (Học tập Hợp tác)",
    titleKeywords: ["cooperative learning", "học tập hợp tác", "jigsaw reading"],
    exactPhrases: ["cooperative learning", "học tập hợp tác"],
  },
  {
    url: "https://www.youtube.com/watch?v=N2yrhgCZa3I",
    label: "Task-Based Language Teaching (TBLT)",
    titleKeywords: ["tblt", "task-based", "dựa trên nhiệm vụ"],
    exactPhrases: ["task-based language teaching", "dạy học dựa trên nhiệm vụ"],
  },
  {
    url: "https://www.youtube.com/watch?v=ukekLOoCE2E",
    label: "Direct Method (Phương pháp Trực tiếp)",
    titleKeywords: ["direct method", "phương pháp trực tiếp"],
    exactPhrases: ["direct method", "phương pháp trực tiếp"],
  },
  {
    url: "https://youtu.be/Vhojdp0OlFU",
    label: "Krashen's Input Hypothesis & Natural Approach",
    titleKeywords: [
      "krashen",
      "comprehensible input",
      "natural approach",
      "tiếp cận tự nhiên",
      "đầu vào dễ hiểu",
    ],
    exactPhrases: ["comprehensible input", "natural approach", "cách tiếp cận tự nhiên"],
  },
  {
    url: "https://youtu.be/sYCBYuF5LUA",
    label: "Grammar-Translation Method (GTM)",
    titleKeywords: ["gtm", "grammar-translation", "grammar translation", "ngữ pháp – dịch", "ngữ pháp - dịch"],
    exactPhrases: ["grammar-translation method", "phương pháp ngữ pháp – dịch"],
  },
  {
    url: "https://www.youtube.com/watch?v=xJ7EVS70b-U",
    label: "Audio-Lingual Method (ALM) & Drilling",
    titleKeywords: [
      "alm",
      "audio-lingual",
      "audiolingual",
      "nghe – nói",
      "nghe - nói",
      "drilling",
      "luyện tập lặp lại",
    ],
    exactPhrases: ["audio-lingual method", "phương pháp nghe – nói"],
  },
  {
    url: "https://youtu.be/Mqd7OdJoLn0",
    label: "Lexical Approach & Collocations",
    titleKeywords: ["lexical approach", "tiếp cận từ vựng", "collocations", "cụm từ cố định"],
    exactPhrases: ["lexical approach", "cách tiếp cận từ vựng"],
  },
  {
    url: "https://youtu.be/mnXZpsmrq2o",
    label: "Phân biệt Approach – Method – Technique",
    titleKeywords: ["approach – method – technique", "approach - method - technique"],
    exactPhrases: ["approach – method – technique", "approach - method - technique"],
  },
];

/**
 * Tìm video YouTube thực sự khớp chủ đề bài viết.
 * Trả về null nếu không có video nào thực sự phù hợp (tuyệt đối không gắn đại).
 */
export function findStrictYoutubeMatch(title: string, summary: string): string | null {
  const lowerTitle = title.toLowerCase();
  const lowerSummary = summary.toLowerCase();

  let bestUrl: string | null = null;
  let bestScore = 0;

  for (const item of VERIFIED_ELT_VIDEOS) {
    let score = 0;

    for (const kw of item.titleKeywords) {
      if (lowerTitle.includes(kw)) {
        score += 10;
      }
    }

    for (const phrase of item.exactPhrases) {
      if (lowerSummary.includes(phrase)) {
        score += 5;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestUrl = item.url;
    }
  }

  return bestScore >= 5 ? bestUrl : null;
}

/**
 * Rà soát toàn bộ bài viết:
 * - Gắn video YouTube chuẩn cho các bài có video khớp chủ đề.
 * - Gỡ bỏ toàn bộ video lạc đề ở các bài không có video phù hợp.
 */
export async function syncYoutubeVideosForAllArticles(
  resources: Resource[],
  theoryModules: TheoryModule[],
  onSaveResource: (item: Resource) => Promise<void>,
  onSaveTheory: (item: TheoryModule) => Promise<void>,
  onProgress: (msg: string) => void,
): Promise<{ totalChecked: number; matchedCount: number; cleanedCount: number }> {
  const total = resources.length + theoryModules.length;
  let done = 0;
  let matchedCount = 0;
  let cleanedCount = 0;

  const applyVideoToSections = (
    sections: ArticleSection[],
    matchedUrl: string | null,
  ): ArticleSection[] => {
    // Xóa sạch video cũ gắn nhầm ở mọi mục trước
    const cleared = sections.map((sec) => {
      const next = { ...sec };
      delete next.videoUrl;
      return next;
    });

    // Chỉ chèn video vào mục 2 (hoặc mục 1) nếu thực sự có video khớp chủ đề
    if (matchedUrl && cleared.length > 0) {
      const targetIdx = cleared.length >= 2 ? 1 : 0;
      cleared[targetIdx].videoUrl = matchedUrl;
    }

    return cleared;
  };

  for (const item of resources) {
    done++;
    onProgress(`Đang kiểm tra độ khớp Video (${done}/${total}): ${item.title}...`);

    const matchedUrl = findStrictYoutubeMatch(item.title, item.description);
    if (matchedUrl) matchedCount++;
    else cleanedCount++;

    const updatedSections = applyVideoToSections(item.sections, matchedUrl);
    await onSaveResource({
      ...item,
      videoUrl: undefined,
      sections: updatedSections,
    });
  }

  for (const mod of theoryModules) {
    done++;
    onProgress(`Đang kiểm tra độ khớp Video (${done}/${total}): ${mod.title}...`);

    const matchedUrl = findStrictYoutubeMatch(mod.title, mod.text);
    if (matchedUrl) matchedCount++;
    else cleanedCount++;

    const updatedSections = applyVideoToSections(mod.sections, matchedUrl);
    await onSaveTheory({
      ...mod,
      videoUrl: undefined,
      sections: updatedSections,
    });
  }

  return {
    totalChecked: done,
    matchedCount,
    cleanedCount,
  };
}