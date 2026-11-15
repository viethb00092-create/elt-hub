import { createContext, ReactNode, useContext, useState } from "react";
import { ArticleSection, Lang } from "../types";

const TAG_TO_EN: Record<string, string> = {
  // Resource & Home filters
  "Tất cả": "All",
  "Đã lưu": "Saved",
  "Tài liệu": "Lesson Plans",
  "Kinh nghiệm": "Teaching Tips",
  "Công cụ": "Classroom Tools",
  "Lý thuyết": "ELT Theory",
  "Mọi cấp độ": "All Levels",
  Kids: "Kids",
  Teens: "Teens",

  // Theory filters
  "Khung giáo án": "Lesson Frameworks",
  "Quản lý lớp học": "Classroom Management",
  "Lý thuyết giảng dạy": "Teaching Theories",
  "Phương pháp": "Methodologies",
  "Đánh giá": "Assessment",

  // Forum categories
  "Tất cả thảo luận": "All Discussions",
  "Hoạt động lớp": "Classroom Activities",
  "Hỏi đáp": "Q&A",
};

export function translateTag(rawTag: string, lang: Lang): string {
  if (lang === "vi") return rawTag;
  return TAG_TO_EN[rawTag] || rawTag;
}

export function pickLocalizedText(
  lang: Lang,
  enText?: string,
  viText: string = "",
): string {
  if (lang === "en" && enText && enText.trim()) {
    return enText.trim();
  }
  return viText;
}

export function pickLocalizedSections(
  lang: Lang,
  enSections?: ArticleSection[],
  viSections: ArticleSection[] = [],
): ArticleSection[] {
  if (lang === "en" && Array.isArray(enSections) && enSections.length > 0) {
    return enSections;
  }
  return viSections;
}

type LanguageContextValue = {
  lang: Lang;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Luôn mặc định mở trang bằng Tiếng Anh ("en") để đáp ứng chuẩn Rubric quốc tế
  const [lang, setLangState] = useState<Lang>("en");

  const setLang = (next: Lang) => {
    setLangState(next);
    document.documentElement.lang = next;
  };

  const toggleLang = () => {
    setLang(lang === "en" ? "vi" : "en");
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}