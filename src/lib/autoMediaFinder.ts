import { ArticleSection, Resource, TheoryModule } from "../types";

const PIXABAY_CLEAN_QUERIES = [
  "teacher classroom students",
  "children learning school",
  "students studying library",
  "writing notebook study",
  "laptop student online learning",
  "books desk education",
  "kids classroom happy",
  "group discussion students",
  "business meeting teamwork",
  "school blackboard teacher",
  "university students studying",
  "travel map globe",
  "nature green environment",
  "reading book coffee",
  "creative workshop team",
];

const CLEAN_UNSPLASH_COVERS = [
  "https://images.unsplash.com/photo-1577896851231-70ef18881754?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=900&h=620",
  "https://images.unsplash.com/photo-1527822618093-743f3e57977c?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=900&h=620",
  "https://images.unsplash.com/photo-1758270704262-ecc82b23dc37?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=900&h=620",
  "https://images.unsplash.com/photo-1758270703928-6a8597669abc?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=900&h=620",
  "https://images.unsplash.com/photo-1574130303188-31a915382726?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=900&h=620",
  "https://images.unsplash.com/photo-1758270704226-db897b180243?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=900&h=620",
  "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&h=620&q=85",
  "https://images.unsplash.com/photo-1512223886638-d2914abf5df3?auto=format&fit=crop&w=900&h=620&q=85",
  "https://images.unsplash.com/photo-1596496638503-0980ae36f17a?auto=format&fit=crop&w=900&h=620&q=85",
  "https://images.unsplash.com/photo-1541178735493-479c1a27ed24?auto=format&fit=crop&w=900&h=620&q=85",
  "https://images.unsplash.com/photo-1517760444937-f6397edcbbcd?auto=format&fit=crop&w=900&h=620&q=85",
  "https://images.unsplash.com/photo-1589156191108-c762ff4b96ab?auto=format&fit=crop&w=900&h=620&q=85",
];

async function searchPixabayPhotos(
  pixabayKey: string,
  query: string,
  usedUrls: Set<string>,
  needed: number,
  page = 1,
): Promise<string[]> {
  const endpoint =
    `https://pixabay.com/api/?key=${encodeURIComponent(pixabayKey)}` +
    `&q=${encodeURIComponent(query)}` +
    `&image_type=photo&orientation=horizontal&safesearch=true&min_width=800&per_page=30&page=${page}`;

  try {
    const res = await fetch(endpoint);
    if (!res.ok) {
      if (res.status === 400 || res.status === 401 || res.status === 403) {
        throw new Error("INVALID_PIXABAY_KEY");
      }
      return [];
    }
    const data = await res.json();
    const hits = Array.isArray(data?.hits)
      ? (data.hits as Array<{ largeImageURL?: string; webformatURL?: string }>)
      : [];

    const results: string[] = [];
    for (const hit of hits) {
      if (results.length >= needed) break;
      const imgUrl = (hit.largeImageURL || hit.webformatURL || "").trim();
      if (!imgUrl || usedUrls.has(imgUrl)) continue;
      usedUrls.add(imgUrl);
      results.push(imgUrl);
    }
    return results;
  } catch (err) {
    if (err instanceof Error && err.message === "INVALID_PIXABAY_KEY") {
      throw err;
    }
    return [];
  }
}

async function generateCleanEnglishQueries(title: string, summary: string): Promise<string[]> {
  const geminiKey = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();
  if (!geminiKey) {
    return buildFallbackQueries(title, summary);
  }

  const prompt =
    `Suggest 2 simple English stock-photo search terms (2 words each) for bright, clean, modern education photos on Pixabay.\n` +
    `Use ONLY concrete visual words like: teacher classroom, children school, students library, writing notebook, laptop study, books desk, teamwork meeting.\n` +
    `Title: "${title}"\nSummary: "${summary.slice(0, 160)}"\n` +
    `Return ONLY 2 lines, no numbering, no quotes.`;

  const models = ["gemini-3.8-flash-lite", "gemini-2.5-flash"];

  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.4, maxOutputTokens: 40 },
          }),
        },
      );

      if (!res.ok) continue;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const lines = text
        .split("\n")
        .map((l: string) => l.replace(/^[-*\d.)\s"]+|["]+$/g, "").trim())
        .filter((l: string) => l.length >= 4);

      if (lines.length >= 2) return lines.slice(0, 2);
    } catch {
      // Thử model tiếp theo
    }
  }

  return buildFallbackQueries(title, summary);
}

function buildFallbackQueries(title: string, summary: string): string[] {
  const lower = `${title} ${summary}`.toLowerCase();
  if (/trẻ em|kids|4–11|thiếu nhi|animals/.test(lower)) {
    return ["children classroom", "elementary school kids"];
  }
  if (/thpt|teens|thiếu niên|12–17|13–18/.test(lower)) {
    return ["high school students", "teenagers studying"];
  }
  if (/người lớn|adult|công sở|esp|thương mại/.test(lower)) {
    return ["adult education workshop", "business meeting laptop"];
  }
  if (/travel|du lịch/.test(lower)) {
    return ["travel map", "students geography"];
  }
  if (/môi trường|environment/.test(lower)) {
    return ["planting trees", "green nature school"];
  }
  if (/đọc|reading|ngữ pháp|grammar|viết|writing|đánh giá/.test(lower)) {
    return ["writing notebook", "library books"];
  }
  return ["teacher classroom", "students studying"];
}

/**
 * Tìm 3 ảnh stock đẹp từ Pixabay (không trùng lặp) cho 1 bài viết — giữ nguyên video hiện có
 */
export async function findPixabayImagesOnly(
  pixabayKey: string,
  title: string,
  summary: string,
  sections: ArticleSection[],
  usedImageUrls: Set<string>,
  articleIndex = 0,
): Promise<{ coverImage: string; sections: ArticleSection[] }> {
  const queries = await generateCleanEnglishQueries(title, summary);

  const photos1 = await searchPixabayPhotos(pixabayKey, queries[0], usedImageUrls, 2, 1);
  const photos2 = await searchPixabayPhotos(pixabayKey, queries[1], usedImageUrls, 2, 1);
  let pool = [...photos1, ...photos2];

  let backupTry = 0;
  while (pool.length < 3 && backupTry < 25) {
    const queryIdx = (articleIndex + backupTry) % PIXABAY_CLEAN_QUERIES.length;
    const pageNum = Math.floor((articleIndex + backupTry) / PIXABAY_CLEAN_QUERIES.length) + 1;
    const extra = await searchPixabayPhotos(
      pixabayKey,
      PIXABAY_CLEAN_QUERIES[queryIdx],
      usedImageUrls,
      3 - pool.length,
      pageNum,
    );
    pool = [...pool, ...extra];
    backupTry++;
  }

  const coverImage = pool[0] || "";
  const inlineImg1 = pool[1] || "";
  const inlineImg2 = pool[2] || "";

  const updatedSections = sections.map((sec) => ({ ...sec }));
  const cleanShortTitle = title.split(":")[0].trim();

  if (updatedSections.length >= 1 && inlineImg1) {
    updatedSections[0].image = inlineImg1;
    updatedSections[0].caption = `Minh họa: ${updatedSections[0].heading.replace(/^\d+\.\s*/, "")} — ${cleanShortTitle}`;
  }
  if (updatedSections.length >= 3 && inlineImg2) {
    updatedSections[2].image = inlineImg2;
    updatedSections[2].caption = `Thực hành trên lớp: ${updatedSections[2].heading.replace(/^\d+\.\s*/, "")}`;
  }

  return { coverImage, sections: updatedSections };
}

/**
 * Chỉ cập nhật 135 ảnh đẹp từ Pixabay cho toàn bộ bài viết (tách biệt hoàn toàn với Video)
 */
export async function autoPopulateAllArticlesMedia(
  pixabayKey: string,
  resources: Resource[],
  theoryModules: TheoryModule[],
  onSaveResource: (item: Resource) => Promise<void>,
  onSaveTheory: (item: TheoryModule) => Promise<void>,
  onProgress: (msg: string) => void,
): Promise<{ articlesUpdated: number; uniqueImagesAttached: number }> {
  const usedImageUrls = new Set<string>();
  const total = resources.length + theoryModules.length;
  let done = 0;

  for (const item of resources) {
    const idx = done;
    done++;
    onProgress(`Đang lấy 3 ảnh stock đẹp từ Pixabay (${done}/${total}): ${item.title}...`);

    const enriched = await findPixabayImagesOnly(
      pixabayKey,
      item.title,
      item.description,
      item.sections,
      usedImageUrls,
      idx,
    );

    await onSaveResource({
      ...item,
      image: enriched.coverImage || item.image,
      sections: enriched.sections,
    });
  }

  for (const mod of theoryModules) {
    const idx = done;
    done++;
    onProgress(`Đang lấy 3 ảnh stock đẹp từ Pixabay (${done}/${total}): ${mod.title}...`);

    const enriched = await findPixabayImagesOnly(
      pixabayKey,
      mod.title,
      mod.text,
      mod.sections,
      usedImageUrls,
      idx,
    );

    await onSaveTheory({
      ...mod,
      image: enriched.coverImage || mod.image,
      sections: enriched.sections,
    });
  }

  return {
    articlesUpdated: done,
    uniqueImagesAttached: usedImageUrls.size,
  };
}

export async function cleanUpWeirdImagesAcrossArticles(
  resources: Resource[],
  theoryModules: TheoryModule[],
  onSaveResource: (item: Resource) => Promise<void>,
  onSaveTheory: (item: TheoryModule) => Promise<void>,
  onProgress: (msg: string) => void,
): Promise<number> {
  const total = resources.length + theoryModules.length;
  let done = 0;

  for (const item of resources) {
    const idx = done;
    done++;
    onProgress(`Đang dọn ảnh cũ (${done}/${total}): ${item.title}...`);
    const cleanCover = item.image.includes("images.unsplash.com")
      ? item.image
      : CLEAN_UNSPLASH_COVERS[idx % CLEAN_UNSPLASH_COVERS.length];

    const cleanedSections = item.sections.map((sec) => ({
      ...sec,
      image: sec.image && sec.image.includes("images.unsplash.com") ? sec.image : undefined,
      caption: sec.image && sec.image.includes("images.unsplash.com") ? sec.caption : undefined,
    }));

    await onSaveResource({
      ...item,
      image: cleanCover,
      sections: cleanedSections,
    });
  }

  for (const mod of theoryModules) {
    const idx = done;
    done++;
    onProgress(`Đang dọn ảnh cũ (${done}/${total}): ${mod.title}...`);
    const cleanCover = mod.image.includes("images.unsplash.com")
      ? mod.image
      : CLEAN_UNSPLASH_COVERS[idx % CLEAN_UNSPLASH_COVERS.length];

    const cleanedSections = mod.sections.map((sec) => ({
      ...sec,
      image: sec.image && sec.image.includes("images.unsplash.com") ? sec.image : undefined,
      caption: sec.image && sec.image.includes("images.unsplash.com") ? sec.caption : undefined,
    }));

    await onSaveTheory({
      ...mod,
      image: cleanCover,
      sections: cleanedSections,
    });
  }

  return done;
}