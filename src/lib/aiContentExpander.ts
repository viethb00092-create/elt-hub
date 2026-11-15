import { ArticleSection } from "../types";

export async function expandArticleContentWithGemini(
  title: string,
  level: string,
  sections: ArticleSection[],
): Promise<ArticleSection[] | null> {
  const geminiKey = (import.meta.env.VITE_GEMINI_API_KEY || "").trim();
  if (!geminiKey) {
    alert("Chưa có VITE_GEMINI_API_KEY trong file .env");
    return null;
  }

  const sectionsToExpand = sections.map((s, index) => ({
    index: index + 1,
    heading: s.heading,
    draftBody: s.body,
  }));

  const systemInstruction = `Bạn là một Chuyên gia Đào tạo Giáo viên Tiếng Anh (ELT Master Trainer) và Nhà nghiên cứu Ngôn ngữ học Ứng dụng (Applied Linguistics) với 15 năm kinh nghiệm giảng dạy và đào tạo giáo viên tại Việt Nam.
Văn phong của bạn: Học thuật nhưng dễ tiếp cận, sắc sảo, thực tế, không sáo rỗng. Bạn viết cho một chuyên trang ELT uy tín dành cho giáo viên tiếng Anh đọc để nghiên cứu và áp dụng ngay vào giáo án.`;

  const prompt = `Nhiệm vụ của bạn là biên tập và mở rộng phần nội dung (body) cho các mục dưới đây để biến bản nháp thành một bài viết chuyên sâu, giàu giá trị học thuật lẫn thực tiễn giảng dạy.

TIÊU CHUẨN CHẤT LƯỢNG CHO MỖI MỤC (BODY):
1. Chiều sâu lý thuyết (Theoretical Grounding): Giải thích rõ bản chất sư phạm ("Tại sao phương pháp/nguyên lý này hiệu quả?"). Khi phù hợp với ngữ cảnh của mục, hãy liên hệ tự nhiên với các khung lý thuyết hoặc học giả ELT uy tín (ví dụ: Krashen's Input Hypothesis, Vygotsky's ZPD, Nation's Four Strands, Thornbury, Harmer, Swain's Output Hypothesis, TBLT, Lexical Approach...). Không nhồi nhét gượng ép.
2. Ví dụ lớp học thực chiến (Classroom Application): Bắt buộc có ít nhất 1 minh họa cụ thể phù hợp với trình độ "${level}" (ví dụ: đoạn hội thoại mẫu Teacher - Student bằng tiếng Anh, cách đặt câu hỏi CCQs/ICQs, hoặc cách xử lý lỗi sai điển hình do ảnh hưởng tiếng Việt - L1 interference).
3. Tính mạch lạc toàn bài: Đọc tổng thể tất cả các mục trước khi viết để đảm bảo mạch triển khai logic, KHÔNG lặp lại cùng một ví dụ hoặc cùng một kiểu mở đầu giữa các mục.
4. Độ dài & Trình bày:
   - Khoảng 180 - 280 chữ cho mỗi mục. Đi thẳng vào nội dung chuyên môn, không viết câu chào hỏi hay kết luận thừa.
   - Viết bằng tiếng Việt chuẩn xác, giữ nguyên các thuật ngữ chuyên ngành ELT bằng tiếng Anh.
   - Dùng cú pháp Markdown (**in đậm** thuật ngữ/luận điểm cốt lõi, dùng gạch đầu dòng - cho các bước thực hiện hoặc lưu ý).
   - Bên trong nội dung văn bản, chỉ dùng dấu ngoặc đơn ('...') cho lời thoại hoặc trích dẫn tiếng Anh.

THÔNG TIN BÀI VIẾT:
- Tiêu đề: ${title}
- Đối tượng người học mục tiêu: ${level}

DỮ LIỆU CẦN MỞ RỘNG (${sections.length} mục):
${JSON.stringify(sectionsToExpand, null, 2)}

YÊU CẦU ĐẦU RA:
Trả về mảng JSON gồm đúng ${sections.length} phần tử theo đúng thứ tự mục đầu vào.`;

  const models = [
    "gemini-4-argon",
    "gemini-3.8-flash",
    "gemini-3.6-flash",
    "gemini-3.5-flash-lite",
  ];

  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemInstruction }],
            },
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              maxOutputTokens: 8192,
              responseMimeType: "application/json",
              responseSchema: {
                type: "ARRAY",
                description:
                  "Danh sách nội dung body đã được mở rộng theo đúng thứ tự các mục",
                items: {
                  type: "OBJECT",
                  properties: {
                    body: {
                      type: "STRING",
                      description: "Nội dung chi tiết định dạng Markdown của mục",
                    },
                  },
                  required: ["body"],
                },
              },
            },
          }),
        },
      );

      if (!res.ok) {
        console.warn(`[ELT Expander] Model ${model} trả về HTTP ${res.status}`);
        continue;
      }

      const data = await res.json();
      const rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawJson) continue;

      const cleanedJson = rawJson
        .replace(/```[a-z]*\n?/gi, "")
        .replace(/```/g, "")
        .trim();
      const parsed = JSON.parse(cleanedJson);

      if (Array.isArray(parsed) && parsed.length === sections.length) {
        return sections.map((sec, idx) => ({
          ...sec,
          body: parsed[idx]?.body ? String(parsed[idx].body).trim() : sec.body,
        }));
      }
    } catch (err) {
      console.warn(`[ELT Expander] Lỗi khi gọi model ${model}:`, err);
    }
  }

  return null;
}