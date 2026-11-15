import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { AppButton } from "../components/AppButton";
import { Icon } from "../components/Icon";
import { ImageUploader } from "../components/ImageUploader";
import { getVideoEmbedInfo, RichTextBody, VideoEmbed } from "../components/RichContent";
import { theoryFilters } from "../data/mockData";
import { expandArticleContentWithGemini } from "../lib/aiContentExpander";
import {
  translateArticleToEnglish,
  translateDiscussionToEnglish,
} from "../lib/aiTranslator";
import {
  autoPopulateAllArticlesMedia,
  cleanUpWeirdImagesAcrossArticles,
} from "../lib/autoMediaFinder";
import {
  buildFirestorePayload,
  ParsedDocDraft,
  parseDocxToArticles,
  parseJsonToArticles,
} from "../lib/docxBulkImporter";
import { isSuperAdminEmail } from "../lib/firebase";
import {
  createDiscussionInDb,
  DEFAULT_REGULAR_ADMIN_PERMISSIONS,
  SUPER_ADMIN_PERMISSIONS,
} from "../lib/firestoreService";
import { parseForumBulkInput } from "../lib/forumBulkImporter";
import { syncYoutubeVideosForAllArticles } from "../lib/youtubeMatcher";
import {
  AdminPermissions,
  ArticleLayout,
  ArticleSection,
  Discussion,
  ManagedAdmin,
  Resource,
  TheoryModule,
  User,
} from "../types";

const resourceCategories = ["Tài liệu", "Kinh nghiệm", "Công cụ", "Lý thuyết"];
const resourceLevels = ["Mọi cấp độ", "Kids", "Teens"];
const avatarColors = [
  "avatar-mint",
  "avatar-gold",
  "avatar-blue",
  "avatar-coral",
  "avatar-purple",
  "avatar-green",
];

const DEFAULT_PIXABAY_KEY = "58635343-6bd3c9a6dc22a9e977e26f0e2";

const defaultCover =
  "https://images.unsplash.com/photo-1577896851231-70ef18881754?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=85&w=900&h=620";

const PERMISSION_ITEMS: Array<{
  key: keyof AdminPermissions;
  label: string;
  desc: string;
  group: "basic" | "advanced";
}> = [
  {
    key: "canPublishResources",
    label: "Đăng & sửa Tài liệu / Giáo án",
    desc: "Soạn và chỉnh sửa bài viết trên Trang chủ",
    group: "basic",
  },
  {
    key: "canPublishTheory",
    label: "Đăng & sửa Module Lý thuyết",
    desc: "Soạn và chỉnh sửa bài trên Trang Lý thuyết",
    group: "basic",
  },
  {
    key: "canApprovePending",
    label: "Duyệt bài đóng góp của giáo viên",
    desc: "Kiểm duyệt và xuất bản học liệu do thành viên gửi",
    group: "basic",
  },
  {
    key: "canDeleteArticles",
    label: "Xóa bài viết đã xuất bản",
    desc: "Cho phép xóa vĩnh viễn bài viết khỏi Firestore",
    group: "basic",
  },
  {
    key: "canBulkImport",
    label: "Nhập hàng loạt (.docx / .json)",
    desc: "Bóc tách và xuất bản nhiều bài từ Word hoặc JSON",
    group: "advanced",
  },
  {
    key: "canBulkForum",
    label: "Nhập hàng loạt Diễn đàn",
    desc: "Đăng hàng loạt chủ đề thảo luận lên Diễn đàn",
    group: "advanced",
  },
  {
    key: "canAiExpand",
    label: "AI viết sâu & Dịch song ngữ",
    desc: "Mở rộng và dịch nội dung bằng Gemini AI",
    group: "advanced",
  },
  {
    key: "canManageMedia",
    label: "Tự động gắn ảnh Pixabay & YouTube",
    desc: "Chạy công cụ gắn ảnh hàng loạt & rà soát video",
    group: "advanced",
  },
  {
    key: "canSeedData",
    label: "Nạp dữ liệu mẫu lên Firebase",
    desc: "Khởi tạo lại bộ dữ liệu mẫu ban đầu",
    group: "advanced",
  },
];

const aiSampleTemplate =
  `## 1. Mục tiêu bài học & Từ vựng trọng tâm\n` +
  `- Học sinh ghi nhớ **12 từ vựng** chủ đề Du lịch (*itinerary, departure, boarding pass, luggage*).\n` +
  `- Vận dụng thành thạo mẫu câu hỏi đường và đặt phòng khách sạn trong giao tiếp thực tế.\n\n` +
  `## 2. Video khởi động & Tình huống mẫu\n` +
  `https://www.youtube.com/watch?v=dQw4w9WgXcQ\n` +
  `Giáo viên cho cả lớp xem đoạn hội thoại ngắn 2 phút, sau đó đặt câu hỏi **ICQs** để kiểm tra mức độ nắm bắt tình huống.\n\n` +
  `## 3. Hoạt động thực hành theo cặp (Role-play)\n` +
  `- Chia lớp thành các cặp đóng vai **Nhân viên lễ tân** và **Du khách**.\n` +
  `- Khuyến khích học sinh sử dụng ngữ điệu tự nhiên và ghi chú lại thông tin đặt phòng của bạn mình.`;

const forumSampleTemplate =
  `Học viên đọc hiểu rất tốt nhưng hễ đặt bút viết Essay/Email là sai từ vựng và cấu trúc tùm lum!\n` +
  `👤 Hoàng Quân - Đăng 9 giờ trước\n` +
  `Lớp B1-B2 của mình có nhiều bạn làm bài đọc hiểu nắm ý rất nhanh, nhưng đến tiết dạy Writing (viết email thương mại hoặc đoạn văn lập luận) thì lại dùng từ ngô nghê, sai cấu trúc câu liên tục. Vì sao có sự chênh lệch lớn giữa Input và Output như vậy và nên khắc phục bằng hướng tiếp cận nào ạ?\n` +
  `💬 Bình luận:\n` +
  `▲ 23 | 👤 Thầy Khải - 8 giờ trước\n` +
  `Điều này giải thích trọn vẹn bằng Output Hypothesis (Giả thuyết Đầu ra) của Merrill Swain. Khi đọc (Input), người học chỉ cần đoán nghĩa đại khái dựa vào ngữ cảnh là hiểu; nhưng khi viết (Output), họ buộc phải huy động kiến thức cú pháp chính xác nên mới lộ rõ những "lỗ hổng" kiến thức.\n` +
  `▲ 16 | 👤 Thanh Hằng - 6 giờ trước\n` +
  `Để lấp đầy lỗ hổng này, cô kết hợp Lexical Approach và Scaffolding: trước khi viết, cung cấp cho học viên bộ khung sườn bài viết và danh sách các cụm từ cố định (chunks/collocations) chuyên dùng cho văn viết để các em lắp ghép vào đúng ngữ cảnh.`;

function createEmptySection(index: number): ArticleSection {
  return {
    heading: `${index + 1}. `,
    body: "",
    image: "",
    caption: "",
    videoUrl: "",
  };
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  return parts
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatToday(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function parseAiTextToSections(rawText: string): ArticleSection[] {
  const lines = rawText.split("\n");
  const result: ArticleSection[] = [];
  let current: ArticleSection = { heading: "", body: "" };

  const pushCurrentIfNotEmpty = () => {
    if (
      current.heading.trim() ||
      current.body.trim() ||
      current.image?.trim() ||
      current.videoUrl?.trim()
    ) {
      result.push({
        heading: current.heading.trim(),
        body: current.body.trim(),
        image: current.image?.trim() || undefined,
        caption: current.caption?.trim() || undefined,
        videoUrl: current.videoUrl?.trim() || undefined,
      });
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const mdHeadingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (mdHeadingMatch) {
      pushCurrentIfNotEmpty();
      current = { heading: mdHeadingMatch[1].replace(/\*\*/g, "").trim(), body: "" };
      continue;
    }

    const boldHeadingMatch = trimmed.match(/^\*\*([^*]{4,95})\*\*$/);
    if (boldHeadingMatch && !trimmed.endsWith(".")) {
      pushCurrentIfNotEmpty();
      current = { heading: boldHeadingMatch[1].trim(), body: "" };
      continue;
    }

    const mdImageMatch = trimmed.match(/^!\[([^\]]*)\]\((https?:\/\/[^)]+)\)$/);
    if (mdImageMatch) {
      if (current.image) {
        pushCurrentIfNotEmpty();
        current = { heading: "", body: "" };
      }
      current.caption = mdImageMatch[1].trim() || undefined;
      current.image = mdImageMatch[2].trim();
      continue;
    }

    const mdVideoMatch = trimmed.match(/^\[video\]\((https?:\/\/[^)]+)\)$/i);
    const candidateVideoUrl = mdVideoMatch ? mdVideoMatch[1].trim() : trimmed;
    if (/^https?:\/\/\S+$/i.test(candidateVideoUrl)) {
      const videoCheck = getVideoEmbedInfo(candidateVideoUrl);
      if (videoCheck.type !== "invalid") {
        if (current.videoUrl) {
          pushCurrentIfNotEmpty();
          current = { heading: "", body: "" };
        }
        current.videoUrl = candidateVideoUrl;
        continue;
      }

      if (
        /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(candidateVideoUrl) ||
        candidateVideoUrl.includes("images.unsplash.com")
      ) {
        if (current.image) {
          pushCurrentIfNotEmpty();
          current = { heading: "", body: "" };
        }
        current.image = candidateVideoUrl;
        continue;
      }
    }

    current.body = current.body ? `${current.body}\n${trimmed}` : trimmed;
  }

  pushCurrentIfNotEmpty();
  return result;
}

function sectionsToAiMarkdown(sections: ArticleSection[]): string {
  return sections
    .map((sec) => {
      const chunks: string[] = [];
      if (sec.heading.trim()) chunks.push(`## ${sec.heading.trim()}`);
      if (sec.body.trim()) chunks.push(sec.body.trim());
      if (sec.videoUrl?.trim()) chunks.push(sec.videoUrl.trim());
      if (sec.image?.trim()) {
        chunks.push(`![${sec.caption || ""}](${sec.image.trim()})`);
      }
      return chunks.join("\n");
    })
    .join("\n\n");
}

function isArticleStillShort(sections: ArticleSection[]): boolean {
  const totalChars = sections.reduce((sum, s) => sum + (s.body?.length || 0), 0);
  return totalChars < 3200;
}

export function AdminPage({
  user,
  resources,
  theoryModules,
  discussions = [],
  managedAdmins = [],
  onSaveResource,
  onApproveResource,
  onDeleteResource,
  onSaveTheory,
  onDeleteTheory,
  onSaveManagedAdmin,
  onDeleteManagedAdmin,
  onPreviewResource,
  onPreviewTheory,
  onSeedFirestore,
  onOpenAuth,
  onNavigateHome,
}: {
  user: User | null;
  resources: Resource[];
  theoryModules: TheoryModule[];
  discussions?: Discussion[];
  managedAdmins?: ManagedAdmin[];
  onSaveResource: (item: Resource) => Promise<void>;
  onApproveResource: (id: string) => Promise<void>;
  onDeleteResource: (id: string) => Promise<void>;
  onSaveTheory: (item: TheoryModule) => Promise<void>;
  onDeleteTheory: (id: string) => Promise<void>;
  onSaveManagedAdmin?: (admin: ManagedAdmin) => Promise<void>;
  onDeleteManagedAdmin?: (email: string) => Promise<void>;
  onPreviewResource: (item: Resource) => void;
  onPreviewTheory: (item: TheoryModule) => void;
  onSeedFirestore: () => Promise<void>;
  onOpenAuth: () => void;
  onNavigateHome: () => void;
}) {
  const isSuperAdmin = Boolean(
    user && (user.isSuperAdmin || isSuperAdminEmail(user.email, user.name)),
  );

  const perms: AdminPermissions = useMemo(() => {
    if (isSuperAdmin) return SUPER_ADMIN_PERMISSIONS;
    return {
      ...DEFAULT_REGULAR_ADMIN_PERMISSIONS,
      ...(user?.permissions || {}),
    };
  }, [isSuperAdmin, user?.permissions]);

  const [activeTab, setActiveTab] = useState<"resources" | "theory" | "forum" | "admins">(
    "resources",
  );
  const [editorMode, setEditorMode] = useState<"ai-paste" | "manual">("ai-paste");
  const [rightPane, setRightPane] = useState<"preview" | "list">("preview");
  const [isFullPreview, setIsFullPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expandingId, setExpandingId] = useState<string | null>(null);
  const [translatingId, setTranslatingId] = useState<string | null>(null);
  const [isBulkRunning, setIsBulkRunning] = useState(false);
  const stopBulkRef = useRef(false);

  const [bulkDrafts, setBulkDrafts] = useState<ParsedDocDraft[]>([]);
  const [bulkProgress, setBulkProgress] = useState("");
  const [useAiForBulk, setUseAiForBulk] = useState(true);
  const [showJsonPasteBox, setShowJsonPasteBox] = useState(false);
  const [articleJsonInput, setArticleJsonInput] = useState("");

  const [forumRawInput, setForumRawInput] = useState("");
  const [forumDrafts, setForumDrafts] = useState<Discussion[]>([]);

  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminPerms, setNewAdminPerms] = useState<AdminPermissions>({
    ...DEFAULT_REGULAR_ADMIN_PERMISSIONS,
  });

  const [editingResourceId, setEditingResourceId] = useState<string | null>(null);
  const [editingTheoryId, setEditingTheoryId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [category, setCategory] = useState(resourceCategories[0]);
  const [theoryLabel, setTheoryLabel] = useState(theoryFilters[1]);
  const [level, setLevel] = useState(resourceLevels[0]);
  const [author, setAuthor] = useState(user?.name || "Ban Biên Tập ELT Hub");
  const [coverImage, setCoverImage] = useState(defaultCover);
  const [mainVideoUrl, setMainVideoUrl] = useState("");
  const [attachmentName, setAttachmentName] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [layout, setLayout] = useState<ArticleLayout>("standard");

  const [aiRawText, setAiRawText] = useState("");
  const [sections, setSections] = useState<ArticleSection[]>([
    {
      heading: "1. Mục tiêu & Bối cảnh áp dụng",
      body: "",
      image: "",
      caption: "",
      videoUrl: "",
    },
  ]);
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    if (activeTab === "admins" && !isSuperAdmin) {
      setActiveTab("resources");
    } else if (activeTab === "forum" && !perms.canBulkForum) {
      setActiveTab("resources");
    } else if (activeTab === "resources" && !perms.canPublishResources && perms.canPublishTheory) {
      setActiveTab("theory");
    } else if (activeTab === "theory" && !perms.canPublishTheory && perms.canPublishResources) {
      setActiveTab("resources");
    }
  }, [activeTab, isSuperAdmin, perms]);

  const pendingResources = useMemo(
    () => resources.filter((r) => r.status === "pending"),
    [resources],
  );

  const shortArticlesCount = useMemo(() => {
    const shortRes = resources.filter((r) => isArticleStillShort(r.sections)).length;
    const shortTheo = theoryModules.filter((m) => isArticleStillShort(m.sections)).length;
    return shortRes + shortTheo;
  }, [resources, theoryModules]);

  const untranslatedCount = useMemo(() => {
    const resCount = resources.filter(
      (r) => !r.titleEn || !r.sectionsEn || r.sectionsEn.length === 0,
    ).length;
    const theoCount = theoryModules.filter(
      (m) => !m.titleEn || !m.sectionsEn || m.sectionsEn.length === 0,
    ).length;
    const discCount = discussions.filter((d) => !d.titleEn).length;
    return resCount + theoCount + discCount;
  }, [resources, theoryModules, discussions]);

  useEffect(() => {
    if (!isFullPreview) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsFullPreview(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullPreview]);

  const parsedAiPreview = useMemo(() => parseAiTextToSections(aiRawText), [aiRawText]);

  const livePreviewSections = useMemo(() => {
    if (editorMode === "ai-paste") {
      return parsedAiPreview;
    }
    return sections
      .filter((s) => s.heading.trim() || s.body.trim() || s.image?.trim() || s.videoUrl?.trim())
      .map((s) => ({
        heading: s.heading.trim(),
        body: s.body.trim(),
        image: s.image?.trim() || undefined,
        caption: s.caption?.trim() || undefined,
        videoUrl: s.videoUrl?.trim() || undefined,
      }));
  }, [editorMode, parsedAiPreview, sections]);

  if (!user || user.role !== "admin") {
    return (
      <main className="admin-gate-page">
        <div className="admin-gate-card">
          <span className="section-kicker">Giới hạn quyền truy cập</span>
          <h1>Khu vực Quản trị viên</h1>
          <p>
            Trang quản lý nội dung chỉ khả dụng khi bạn đăng nhập bằng email thuộc danh sách{" "}
            <strong>Quản trị viên (Admin)</strong>.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <AppButton className="join-button modal-cta" onClick={onOpenAuth}>
              Đăng nhập tài khoản Admin <Icon name="arrow" size={18} />
            </AppButton>
            <button
              type="button"
              className="workspace-ghost-btn"
              style={{ width: "100%", padding: "11px" }}
              onClick={onNavigateHome}
            >
              Quay về Trang chủ
            </button>
          </div>
        </div>
      </main>
    );
  }

  // [SUPER ADMIN] Dịch song ngữ sang Tiếng Anh 1 bài lẻ
  const handleTranslateSingleArticle = async (
    item: Resource | TheoryModule,
    isResource: boolean,
  ) => {
    if (!perms.canAiExpand) return;
    setTranslatingId(item.id);
    try {
      const summaryText = isResource ? (item as Resource).description : (item as TheoryModule).text;
      const translated = await translateArticleToEnglish(item.title, summaryText, item.sections);
      if (translated) {
        if (isResource) {
          await onSaveResource({
            ...(item as Resource),
            titleEn: translated.titleEn,
            descriptionEn: translated.summaryEn,
            sectionsEn: translated.sectionsEn,
          });
        } else {
          await onSaveTheory({
            ...(item as TheoryModule),
            titleEn: translated.titleEn,
            textEn: translated.summaryEn,
            sectionsEn: translated.sectionsEn,
          });
        }
        setSavedNotice(`✓ Đã dịch xong bản Tiếng Anh cho bài "${item.title}"!`);
      } else {
        alert("AI phản hồi lỗi hoặc đang quá tải. Thầy cô thử lại sau vài giây nhé.");
      }
    } finally {
      setTranslatingId(null);
    }
  };

  // [SUPER ADMIN] Dịch HÀNG LOẠT toàn bộ bài viết & diễn đàn sang Tiếng Anh (giữ nguyên bản Tiếng Việt)
  const handleBulkTranslateAllToEnglish = async () => {
    if (!perms.canAiExpand) return;

    const targetRes = resources.filter(
      (r) => !r.titleEn || !r.sectionsEn || r.sectionsEn.length === 0,
    );
    const targetTheo = theoryModules.filter(
      (m) => !m.titleEn || !m.sectionsEn || m.sectionsEn.length === 0,
    );
    const targetDisc = discussions.filter((d) => !d.titleEn);
    const totalToTranslate = targetRes.length + targetTheo.length + targetDisc.length;

    if (totalToTranslate === 0) {
      alert("Toàn bộ bài viết và thảo luận trên hệ thống đều đã có bản Tiếng Anh rồi!");
      return;
    }

    if (
      !window.confirm(
        `Phát hiện ${totalToTranslate} mục chưa có bản Tiếng Anh (${targetRes.length} tài liệu, ${targetTheo.length} lý thuyết, ${targetDisc.length} thảo luận).\n\nHệ thống sẽ dùng Gemini AI dịch chuẩn văn phong học thuật ELT và lưu song song vào database (giữ nguyên 100% bản Tiếng Việt, ảnh Pixabay và video YouTube). Có thể bấm Dừng bất cứ lúc nào. Bắt đầu ngay?`,
      )
    ) {
      return;
    }

    setSaving(true);
    setIsBulkRunning(true);
    stopBulkRef.current = false;

    let done = 0;
    let successCount = 0;

    try {
      for (const item of targetRes) {
        if (stopBulkRef.current) break;
        done++;
        setTranslatingId(item.id);
        setBulkProgress(`🌐 Đang dịch sang Tiếng Anh (${done}/${totalToTranslate}): ${item.title}...`);

        const translated = await translateArticleToEnglish(
          item.title,
          item.description,
          item.sections,
        );
        if (translated) {
          await onSaveResource({
            ...item,
            titleEn: translated.titleEn,
            descriptionEn: translated.summaryEn,
            sectionsEn: translated.sectionsEn,
          });
          successCount++;
        }

        if (!stopBulkRef.current && done < totalToTranslate) {
          await new Promise((r) => setTimeout(r, 1400));
        }
      }

      for (const mod of targetTheo) {
        if (stopBulkRef.current) break;
        done++;
        setTranslatingId(mod.id);
        setBulkProgress(`🌐 Đang dịch sang Tiếng Anh (${done}/${totalToTranslate}): ${mod.title}...`);

        const translated = await translateArticleToEnglish(mod.title, mod.text, mod.sections);
        if (translated) {
          await onSaveTheory({
            ...mod,
            titleEn: translated.titleEn,
            textEn: translated.summaryEn,
            sectionsEn: translated.sectionsEn,
          });
          successCount++;
        }

        if (!stopBulkRef.current && done < totalToTranslate) {
          await new Promise((r) => setTimeout(r, 1400));
        }
      }

      for (const thread of targetDisc) {
        if (stopBulkRef.current) break;
        done++;
        setTranslatingId(thread.id);
        setBulkProgress(
          `🌐 Đang dịch thảo luận (${done}/${totalToTranslate}): ${thread.title}...`,
        );

        const translated = await translateDiscussionToEnglish(thread);
        if (translated) {
          await createDiscussionInDb({
            ...thread,
            titleEn: translated.titleEn,
            contentEn: translated.contentEn,
            comments: translated.comments,
          });
          successCount++;
        }

        if (!stopBulkRef.current && done < totalToTranslate) {
          await new Promise((r) => setTimeout(r, 1400));
        }
      }

      setSavedNotice(
        stopBulkRef.current
          ? `⏹ Đã tạm dừng! Đã dịch sang Tiếng Anh và lưu thành công ${successCount} mục.`
          : `✓ Hoàn tất! Đã dịch sang Tiếng Anh chuẩn học thuật và lưu song song ${successCount}/${totalToTranslate} mục!`,
      );
    } catch {
      alert(
        `Đã lưu được ${successCount} mục trước khi gặp gián đoạn mạng. Thầy cô bấm chạy lại để dịch tiếp các mục còn lại nhé.`,
      );
    } finally {
      setSaving(false);
      setIsBulkRunning(false);
      setTranslatingId(null);
      setBulkProgress("");
    }
  };

  const handleAddManagedAdmin = async (event: FormEvent) => {
    event.preventDefault();
    if (!isSuperAdmin || !onSaveManagedAdmin) return;

    const cleanEmail = newAdminEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      alert("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }

    if (isSuperAdminEmail(cleanEmail, newAdminName)) {
      alert("Tài khoản này mặc định đã là Super Admin với toàn quyền cao nhất.");
      return;
    }

    setSaving(true);
    try {
      const displayName = newAdminName.trim() || cleanEmail.split("@")[0];
      await onSaveManagedAdmin({
        email: cleanEmail,
        name: displayName,
        enabled: true,
        permissions: newAdminPerms,
        addedBy: user.name,
        updatedAt: formatToday(),
        updatedAtMs: Date.now(),
      });
      setNewAdminEmail("");
      setNewAdminName("");
      setNewAdminPerms({ ...DEFAULT_REGULAR_ADMIN_PERMISSIONS });
      setSavedNotice(`Đã cấp quyền quản lý cho tài khoản ${cleanEmail}!`);
    } catch {
      alert("Không thể lưu tài khoản quản lý lên Firestore. Vui lòng kiểm tra lại kết nối.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAdminPermission = async (
    adminItem: ManagedAdmin,
    key: keyof AdminPermissions,
  ) => {
    if (!isSuperAdmin || !onSaveManagedAdmin) return;
    const updatedPerms: AdminPermissions = {
      ...DEFAULT_REGULAR_ADMIN_PERMISSIONS,
      ...adminItem.permissions,
      [key]: !adminItem.permissions[key],
    };
    await onSaveManagedAdmin({
      ...adminItem,
      permissions: updatedPerms,
      updatedAt: formatToday(),
      updatedAtMs: Date.now(),
    });
  };

  const handleToggleAdminEnabled = async (adminItem: ManagedAdmin) => {
    if (!isSuperAdmin || !onSaveManagedAdmin) return;
    await onSaveManagedAdmin({
      ...adminItem,
      enabled: !adminItem.enabled,
      updatedAt: formatToday(),
      updatedAtMs: Date.now(),
    });
  };

  const handleExpandArticle = async (item: Resource | TheoryModule, isResource: boolean) => {
    if (!perms.canAiExpand) return;
    if (
      !window.confirm(
        `Giao cho AI viết sâu sắc, dài và chi tiết hơn cho bài "${item.title}"? (Giữ nguyên vị trí ảnh & video, chỉ mở rộng chữ)`,
      )
    ) {
      return;
    }

    setExpandingId(item.id);
    try {
      const expandedSections = await expandArticleContentWithGemini(
        item.title,
        (item as Resource).level || "Mọi cấp độ",
        item.sections,
      );

      if (expandedSections) {
        if (isResource) {
          await onSaveResource({ ...item, sections: expandedSections } as Resource);
        } else {
          await onSaveTheory({ ...item, sections: expandedSections } as TheoryModule);
        }
        setSavedNotice(`✓ Đã làm giàu thành công nội dung bài "${item.title}"!`);
      } else {
        alert("AI phản hồi lỗi hoặc đang bị quá tải. Thầy cô thử lại sau vài giây nhé.");
      }
    } catch {
      alert("Lỗi kết nối AI. Vui lòng kiểm tra lại mạng.");
    } finally {
      setExpandingId(null);
    }
  };

  const handleBulkExpandAllArticles = async () => {
    if (!perms.canAiExpand) return;
    const shortRes = resources.filter((r) => isArticleStillShort(r.sections));
    const shortTheo = theoryModules.filter((m) => isArticleStillShort(m.sections));
    const totalToExpand = shortRes.length + shortTheo.length;

    if (totalToExpand === 0) {
      alert("Tất cả bài viết trên hệ thống đều đã có nội dung dài và chi tiết rồi!");
      return;
    }

    if (
      !window.confirm(
        `Phát hiện ${totalToExpand} bài viết còn ngắn (hệ thống tự bỏ qua các bài đã viết sâu). AI sẽ lần lượt viết chi tiết từng bài, bổ sung ví dụ thực chiến trên lớp và lưu thẳng lên Firebase (có thể bấm Dừng bất cứ lúc nào). Bắt đầu ngay?`,
      )
    ) {
      return;
    }

    setSaving(true);
    setIsBulkRunning(true);
    stopBulkRef.current = false;

    let done = 0;
    let successCount = 0;

    try {
      for (const item of shortRes) {
        if (stopBulkRef.current) break;
        done++;
        setExpandingId(item.id);
        setBulkProgress(`✍️ Đang viết sâu bài (${done}/${totalToExpand}): ${item.title}...`);

        const expandedSections = await expandArticleContentWithGemini(
          item.title,
          item.level || "Mọi cấp độ",
          item.sections,
        );

        if (expandedSections) {
          await onSaveResource({ ...item, sections: expandedSections });
          successCount++;
        }

        if (!stopBulkRef.current && done < totalToExpand) {
          await new Promise((r) => setTimeout(r, 1500));
        }
      }

      for (const mod of shortTheo) {
        if (stopBulkRef.current) break;
        done++;
        setExpandingId(mod.id);
        setBulkProgress(`✍️ Đang viết sâu bài (${done}/${totalToExpand}): ${mod.title}...`);

        const expandedSections = await expandArticleContentWithGemini(
          mod.title,
          "Mọi cấp độ",
          mod.sections,
        );

        if (expandedSections) {
          await onSaveTheory({ ...mod, sections: expandedSections });
          successCount++;
        }

        if (!stopBulkRef.current && done < totalToExpand) {
          await new Promise((r) => setTimeout(r, 1500));
        }
      }

      setSavedNotice(
        stopBulkRef.current
          ? `⏹ Đã tạm dừng! Đã viết sâu và lưu thành công ${successCount} bài viết lên Firestore.`
          : `✓ Hoàn tất! Đã viết sâu, bổ sung ví dụ lớp học và lưu thành công ${successCount}/${totalToExpand} bài viết!`,
      );
    } catch {
      alert(
        `Đã lưu được ${successCount} bài trước khi gặp gián đoạn mạng. Thầy cô bấm chạy lại để tiếp tục các bài còn lại nhé.`,
      );
    } finally {
      setSaving(false);
      setIsBulkRunning(false);
      setExpandingId(null);
      setBulkProgress("");
    }
  };

  const handleRunAutoPixabay = async () => {
    if (!perms.canManageMedia) return;
    const total = resources.length + theoryModules.length;
    if (total === 0) return;

    const envKey = (import.meta.env.VITE_PIXABAY_API_KEY || "").trim();
    const savedKey = localStorage.getItem("elt_pixabay_key") || envKey || DEFAULT_PIXABAY_KEY;
    const inputKey = window.prompt(
      "Xác nhận mã Pixabay API Key để tự động gắn 3 ảnh stock chất lượng cao khác nhau cho toàn bộ bài viết:",
      savedKey,
    );

    if (inputKey === null) return;
    const pixabayKey = inputKey.trim() || DEFAULT_PIXABAY_KEY;
    localStorage.setItem("elt_pixabay_key", pixabayKey);

    setSaving(true);
    try {
      const result = await autoPopulateAllArticlesMedia(
        pixabayKey,
        resources,
        theoryModules,
        onSaveResource,
        onSaveTheory,
        (msg) => setBulkProgress(msg),
      );
      setSavedNotice(
        `✓ Hoàn tất! Đã gắn ${result.uniqueImagesAttached} ảnh stock Pixabay đẹp khác nhau hoàn toàn cho ${result.articlesUpdated} bài viết!`,
      );
    } catch (err) {
      if (err instanceof Error && err.message === "INVALID_PIXABAY_KEY") {
        localStorage.removeItem("elt_pixabay_key");
        alert("Mã Pixabay API Key chưa hợp lệ. Thầy cô kiểm tra lại key nhé!");
      } else {
        alert("Có lỗi khi cập nhật lên Firestore. Thầy cô thử lại nhé.");
      }
    } finally {
      setSaving(false);
      setBulkProgress("");
    }
  };

  const handleSyncYoutubeOnly = async () => {
    if (!perms.canManageMedia) return;
    const total = resources.length + theoryModules.length;
    if (total === 0) return;

    if (
      !window.confirm(
        `Hệ thống sẽ rà soát toàn bộ ${total} bài viết:\n• Gắn video YouTube minh họa cho những bài có chủ đề khớp 100%.\n• Tự động GỠ BỎ video ở những bài không có link YouTube phù hợp.\n• Giữ nguyên toàn bộ hình ảnh Pixabay hiện có.\n\nTiếp tục?`,
      )
    ) {
      return;
    }

    setSaving(true);
    try {
      const res = await syncYoutubeVideosForAllArticles(
        resources,
        theoryModules,
        onSaveResource,
        onSaveTheory,
        (msg) => setBulkProgress(msg),
      );
      setSavedNotice(
        `✓ Hoàn tất rà soát Video! Đã gắn video chuẩn cho ${res.matchedCount} bài khớp chủ đề và gỡ video lạc đề ở ${res.cleanedCount} bài còn lại.`,
      );
    } catch {
      alert("Có lỗi khi cập nhật Video lên Firestore. Thầy cô thử lại nhé.");
    } finally {
      setSaving(false);
      setBulkProgress("");
    }
  };

  const handleCleanWeirdImages = async () => {
    if (!perms.canManageMedia) return;
    const total = resources.length + theoryModules.length;
    if (total === 0) return;
    if (
      !window.confirm(
        `Xóa sạch các ảnh cũ bên trong bài viết, chỉ giữ lại 1 ảnh bìa Unsplash chuẩn cho toàn bộ ${total} bài?`,
      )
    ) {
      return;
    }

    setSaving(true);
    try {
      const count = await cleanUpWeirdImagesAcrossArticles(
        resources,
        theoryModules,
        onSaveResource,
        onSaveTheory,
        (msg) => setBulkProgress(msg),
      );
      setSavedNotice(`✓ Đã dọn sạch ảnh cũ và chuẩn hóa lại ${count} bài viết!`);
    } finally {
      setSaving(false);
      setBulkProgress("");
    }
  };

  const handleSelectBulkFiles = async (files: FileList | null) => {
    if (!perms.canBulkImport || !files || files.length === 0) return;
    const list = Array.from(files).filter((f) => {
      const lower = f.name.toLowerCase();
      return lower.endsWith(".docx") || lower.endsWith(".json");
    });

    if (list.length === 0) {
      alert("Vui lòng chọn file định dạng .docx hoặc .json");
      return;
    }

    const results: ParsedDocDraft[] = [];
    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      const lower = file.name.toLowerCase();

      if (lower.endsWith(".json")) {
        setBulkProgress(`Đang đọc file JSON (${i + 1}/${list.length}): ${file.name}...`);
        try {
          const text = await file.text();
          const jsonArticles = parseJsonToArticles(text, file.name);
          results.push(...jsonArticles);
        } catch {
          alert(`File JSON "${file.name}" bị sai cú pháp. Thầy cô kiểm tra lại dấu ngoặc nhé!`);
        }
      } else {
        setBulkProgress(
          `Đang đọc, bóc ảnh & tách bài (${i + 1}/${list.length}): ${file.name}...`,
        );
        const docArticles = await parseDocxToArticles(file, useAiForBulk);
        results.push(...docArticles);
      }
    }

    setBulkDrafts((prev) => [...prev, ...results]);
    setBulkProgress("");
  };

  const handleParsePastedArticleJson = () => {
    if (!perms.canBulkImport) return;
    try {
      const parsed = parseJsonToArticles(articleJsonInput, "JSON dán trực tiếp");
      if (parsed.length === 0) {
        alert("Không tìm thấy bài viết hợp lệ trong JSON. Kiểm tra lại trường 'title' nhé!");
        return;
      }
      setBulkDrafts((prev) => [...prev, ...parsed]);
      setArticleJsonInput("");
      setShowJsonPasteBox(false);
    } catch {
      alert("Mã JSON chưa đúng cú pháp (thiếu dấu phẩy hoặc ngoặc vuông/nhọn).");
    }
  };

  const handlePublishAllBulkDrafts = async () => {
    if (!perms.canBulkImport || bulkDrafts.length === 0) return;
    setSaving(true);
    try {
      for (let i = 0; i < bulkDrafts.length; i++) {
        setBulkProgress(`Đang xuất bản lên Firestore (${i + 1}/${bulkDrafts.length})...`);
        const built = buildFirestorePayload(bulkDrafts[i], user, i);
        if (built.target === "theory") {
          await onSaveTheory(built.data);
        } else {
          await onSaveResource(built.data);
        }
      }
      setSavedNotice(`Đã đăng thành công ${bulkDrafts.length} bài viết lên website!`);
      setBulkDrafts([]);
    } catch {
      alert("Lỗi khi xuất bản lên Firestore. Thầy cô kiểm tra lại kết nối mạng nhé.");
    } finally {
      setSaving(false);
      setBulkProgress("");
    }
  };

  const handlePreviewForumBulk = () => {
    if (!perms.canBulkForum) return;
    const parsed = parseForumBulkInput(forumRawInput);
    if (parsed.length === 0) {
      alert("Chưa nhận diện được chủ đề nào. Thầy cô kiểm tra lại định dạng văn bản hoặc JSON nhé!");
      return;
    }
    setForumDrafts(parsed);
  };

  const handlePublishForumBulk = async () => {
    if (!perms.canBulkForum || forumDrafts.length === 0) return;
    setSaving(true);
    try {
      for (const thread of forumDrafts) {
        await createDiscussionInDb(thread);
      }
      setSavedNotice(`Đã đăng thành công ${forumDrafts.length} cuộc thảo luận lên Diễn đàn!`);
      setForumDrafts([]);
      setForumRawInput("");
    } catch {
      alert("Lỗi khi đăng thảo luận lên Firestore. Thầy cô kiểm tra lại kết nối mạng nhé.");
    } finally {
      setSaving(false);
    }
  };

  const isEditing =
    (activeTab === "resources" && editingResourceId !== null) ||
    (activeTab === "theory" && editingTheoryId !== null);

  const resetForm = () => {
    setEditingResourceId(null);
    setEditingTheoryId(null);
    setTitle("");
    setSummary("");
    setCategory(resourceCategories[0]);
    setTheoryLabel(theoryFilters[1]);
    setLevel(resourceLevels[0]);
    setAuthor(user.name);
    setCoverImage(defaultCover);
    setMainVideoUrl("");
    setAttachmentName("");
    setAttachmentUrl("");
    setLayout("standard");
    setAiRawText("");
    setSections([createEmptySection(0)]);
  };

  const handleSwitchTab = (tab: "resources" | "theory" | "forum" | "admins") => {
    if (tab === "admins" && !isSuperAdmin) return;
    if (tab === "forum" && !perms.canBulkForum) return;
    if (tab === "resources" && !perms.canPublishResources) return;
    if (tab === "theory" && !perms.canPublishTheory) return;
    setActiveTab(tab);
    resetForm();
    setSavedNotice("");
  };

  const handleSwitchEditorMode = (nextMode: "ai-paste" | "manual") => {
    if (nextMode === "manual" && editorMode === "ai-paste" && aiRawText.trim()) {
      const parsed = parseAiTextToSections(aiRawText);
      if (parsed.length > 0) setSections(parsed);
    } else if (nextMode === "ai-paste" && editorMode === "manual") {
      const hasContent = sections.some((s) => s.body.trim() || s.image || s.videoUrl);
      if (hasContent) setAiRawText(sectionsToAiMarkdown(sections));
    }
    setEditorMode(nextMode);
  };

  const handleEditResource = (item: Resource) => {
    setActiveTab("resources");
    setEditingResourceId(item.id);
    setTitle(item.title);
    setSummary(item.description);
    setCategory(item.category);
    setLevel(item.level);
    setAuthor(item.author);
    setCoverImage(item.image);
    setMainVideoUrl(item.videoUrl || "");
    setAttachmentName(item.attachmentName || "");
    setAttachmentUrl(item.attachmentUrl || "");
    setLayout(item.layout || "zigzag");
    setSections(
      item.sections.length > 0 ? item.sections.map((s) => ({ ...s })) : [createEmptySection(0)],
    );
    setAiRawText(sectionsToAiMarkdown(item.sections));
    setRightPane("preview");
    setSavedNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEditTheory = (item: TheoryModule) => {
    setActiveTab("theory");
    setEditingTheoryId(item.id);
    setTitle(item.title);
    setSummary(item.text);
    setTheoryLabel(item.label);
    setAuthor(item.author);
    setCoverImage(item.image);
    setMainVideoUrl(item.videoUrl || "");
    setLayout(item.layout || "zigzag");
    setSections(
      item.sections.length > 0 ? item.sections.map((s) => ({ ...s })) : [createEmptySection(0)],
    );
    setAiRawText(sectionsToAiMarkdown(item.sections));
    setRightPane("preview");
    setSavedNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateSection = (index: number, patch: Partial<ArticleSection>) => {
    setSections((prev) =>
      prev.map((sec, idx) => (idx === index ? { ...sec, ...patch } : sec)),
    );
  };

  const handlePublish = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    setSaving(true);
    try {
      const finalSections: ArticleSection[] =
        livePreviewSections.length > 0
          ? livePreviewSections
          : [
              {
                heading: "",
                body: summary.trim(),
              },
            ];

      const authorName = author.trim() || user.name;
      const colorPick = avatarColors[authorName.length % avatarColors.length];

      if (activeTab === "resources" && perms.canPublishResources) {
        const existing = resources.find((r) => r.id === editingResourceId);
        const resourcePayload: Resource = {
          id: existing ? existing.id : String(Date.now()),
          title: title.trim(),
          titleEn: existing?.titleEn,
          description: summary.trim(),
          descriptionEn: existing?.descriptionEn,
          category,
          level,
          author: authorName,
          initials: getInitials(authorName),
          color: existing ? existing.color : colorPick,
          image: coverImage.trim() || defaultCover,
          downloads: existing ? existing.downloads : "0",
          downloadCount: existing?.downloadCount ?? 0,
          attachmentName: attachmentName.trim() || undefined,
          attachmentUrl: attachmentUrl.trim() || undefined,
          status: "approved",
          publishedAt: formatToday(),
          createdAtMs: existing?.createdAtMs || Date.now(),
          layout,
          videoUrl: mainVideoUrl.trim() || undefined,
          sections: finalSections,
          sectionsEn: existing?.sectionsEn,
        };
        await onSaveResource(resourcePayload);
        setSavedNotice(
          existing
            ? "Đã cập nhật & xuất bản bài viết lên Firestore!"
            : "Đã xuất bản bài viết mới lên Trang chủ!",
        );
      } else if (activeTab === "theory" && perms.canPublishTheory) {
        const existing = theoryModules.find((m) => m.id === editingTheoryId);
        const slug =
          title
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "") || `module-${Date.now()}`;

        const theoryPayload: TheoryModule = {
          id: existing ? existing.id : `${slug}-${Date.now()}`,
          title: title.trim(),
          titleEn: existing?.titleEn,
          label: theoryLabel,
          text: summary.trim(),
          textEn: existing?.textEn,
          author: authorName,
          initials: getInitials(authorName),
          color: existing ? existing.color : colorPick,
          publishedAt: formatToday(),
          createdAtMs: existing?.createdAtMs || Date.now(),
          image: coverImage.trim() || defaultCover,
          layout,
          videoUrl: mainVideoUrl.trim() || undefined,
          sections: finalSections,
          sectionsEn: existing?.sectionsEn,
        };
        await onSaveTheory(theoryPayload);
        setSavedNotice(
          existing
            ? "Đã cập nhật module lý thuyết lên Firestore!"
            : "Đã xuất bản module mới lên Trang Lý thuyết!",
        );
      }

      resetForm();
    } catch {
      alert("Lỗi khi lưu lên Firestore. Thầy cô hãy kiểm tra Firestore Rules và kết nối mạng.");
    } finally {
      setSaving(false);
    }
  };

  const previewTitle = title.trim() || "Tiêu đề bài viết xem trước";
  const previewSummary =
    summary.trim() ||
    "Mô tả tóm tắt nội dung bài viết sẽ hiển thị tại đây để giáo viên nắm nhanh trọng tâm.";
  const previewBadge = activeTab === "resources" ? category : theoryLabel;
  const previewAuthor = author.trim() || user.name;
  const previewInitials = getInitials(previewAuthor);

  return (
    <main className="admin-page">
      <div className="admin-container">
        <div className="admin-header-bar">
          <div>
            <span className="section-kicker">
              Admin Content Studio · {user.name}
              {isSuperAdmin ? " (SUPER ADMIN)" : ""}
            </span>
            <h1>Cổng Đăng Bài & Quản Lý Nội Dung</h1>
            <p>
              {isSuperAdmin
                ? "Toàn quyền quản trị hệ thống: dịch song ngữ EN/VI, phân quyền tài khoản quản lý, nhập hàng loạt và biên tập AI."
                : "Đồng bộ trực tiếp với Firebase Firestore. Dán nhanh bài từ AI, đính kèm giáo án gốc và duyệt đóng góp của giáo viên."}
            </p>
          </div>
          <div className="admin-header-actions" style={{ flexWrap: "wrap" }}>
            {perms.canAiExpand && (
              <>
                <button
                  type="button"
                  className="join-button"
                  style={{ padding: "9px 14px", fontSize: "12px", background: "#0284c7" }}
                  disabled={saving}
                  onClick={handleBulkTranslateAllToEnglish}
                >
                  {isBulkRunning && translatingId
                    ? "⏳ Đang dịch sang Tiếng Anh..."
                    : `🌐 Dịch sang Tiếng Anh (${untranslatedCount} mục)`}
                </button>
                <button
                  type="button"
                  className="join-button"
                  style={{ padding: "9px 14px", fontSize: "12px" }}
                  disabled={saving}
                  onClick={handleBulkExpandAllArticles}
                >
                  {isBulkRunning && expandingId
                    ? "⏳ Đang viết sâu hàng loạt..."
                    : `✍️ Viết sâu hàng loạt (${shortArticlesCount} bài ngắn)`}
                </button>
              </>
            )}
            {perms.canManageMedia && (
              <>
                <button
                  type="button"
                  className="workspace-ai-btn"
                  disabled={saving}
                  onClick={handleRunAutoPixabay}
                >
                  {saving && !isBulkRunning
                    ? "⏳ Đang xử lý..."
                    : "🖼️ Gắn các ảnh đẹp từ Pixabay"}
                </button>
                <button
                  type="button"
                  className="workspace-ghost-btn"
                  disabled={saving}
                  onClick={handleSyncYoutubeOnly}
                >
                  🎬 Gắn Video YouTube khớp chủ đề
                </button>
                <button
                  type="button"
                  className="workspace-ghost-btn"
                  disabled={saving}
                  onClick={handleCleanWeirdImages}
                >
                  🧹 Dọn ảnh xấu
                </button>
              </>
            )}
            {perms.canSeedData && (
              <button
                type="button"
                className="workspace-ghost-btn"
                onClick={async () => {
                  if (
                    window.confirm(
                      "Nạp toàn bộ 6 bài tài liệu, 6 module lý thuyết và 4 chủ đề diễn đàn mẫu lên Firestore?",
                    )
                  ) {
                    await onSeedFirestore();
                    setSavedNotice("Đã nạp thành công dữ liệu mẫu lên Firebase Firestore!");
                  }
                }}
              >
                ⚡ Nạp dữ liệu mẫu lên Firebase
              </button>
            )}
            <button type="button" className="workspace-ghost-btn" onClick={onNavigateHome}>
              Về Trang chủ
            </button>
          </div>
        </div>

        {/* Khối Nhập hàng loạt (.docx / .json) — Hiển thị khi có quyền canBulkImport */}
        {perms.canBulkImport && (
          <div
            className="admin-pending-panel"
            style={{ background: "#f4faf7", borderColor: "#cde3d7" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <div>
                <strong style={{ color: "var(--green)" }}>
                  📂 Nhập hàng loạt bài Lý thuyết, Tài liệu & Kinh nghiệm (.docx / .json)
                </strong>
                <span style={{ color: "var(--muted)" }}>
                  Chọn cùng lúc nhiều file .docx hoặc .json — hoặc dán thẳng mảng JSON từ AI.
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <label
                  style={{
                    fontSize: "13px",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={useAiForBulk}
                    onChange={(e) => setUseAiForBulk(e.target.checked)}
                  />
                  Dùng AI tách file Word lộn xộn
                </label>

                <button
                  type="button"
                  className="workspace-ghost-btn"
                  onClick={() => setShowJsonPasteBox((v) => !v)}
                >
                  {showJsonPasteBox ? "Đóng ô dán JSON" : "📋 Dán mã JSON"}
                </button>

                <label className="workspace-ai-btn" style={{ cursor: "pointer" }}>
                  + Chọn file (.docx / .json)
                  <input
                    type="file"
                    multiple
                    accept=".docx,.json"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      handleSelectBulkFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </div>

            {showJsonPasteBox && (
              <div style={{ marginTop: "14px" }}>
                <textarea
                  value={articleJsonInput}
                  onChange={(e) => setArticleJsonInput(e.target.value)}
                  placeholder='Dán mảng JSON bài viết vào đây, VD: [{ "target": "theory", "categoryOrLabel": "Phương pháp", "title": "...", "summary": "...", "sections": [...] }]'
                  className="admin-textarea"
                  rows={6}
                />
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
                  <button
                    type="button"
                    className="workspace-ai-btn"
                    onClick={handleParsePastedArticleJson}
                  >
                    ⚡ Đưa JSON vào danh sách chờ đăng
                  </button>
                </div>
              </div>
            )}

            {bulkProgress && (
              <div
                style={{
                  marginTop: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <p style={{ fontSize: "13px", fontWeight: 700, color: "var(--orange)" }}>
                  ⏳ {bulkProgress}
                </p>
                {isBulkRunning && (
                  <button
                    type="button"
                    className="workspace-ghost-btn"
                    style={{ borderColor: "#dc2626", color: "#dc2626" }}
                    onClick={() => {
                      stopBulkRef.current = true;
                    }}
                  >
                    ⏹ Dừng lại sau mục này
                  </button>
                )}
              </div>
            )}

            {bulkDrafts.length > 0 && (
              <div style={{ marginTop: "16px" }}>
                <div className="admin-pending-list" style={{ maxHeight: "360px", overflowY: "auto" }}>
                  {bulkDrafts.map((d, idx) => (
                    <div
                      key={idx}
                      className="admin-pending-item"
                      style={{ borderColor: "var(--line)" }}
                    >
                      <div className="pending-item-meta" style={{ flex: 1 }}>
                        <span className="admin-item-tag">
                          Nguồn: {d.sourceFile}
                          {d.author ? ` · Tác giả: ${d.author}` : ""} · {d.sections.length} mục ·{" "}
                          {d.imageCount} ảnh
                        </span>

                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            marginTop: "6px",
                            flexWrap: "wrap",
                          }}
                        >
                          <select
                            value={d.target}
                            onChange={(e) => {
                              const nextTarget = e.target.value as "theory" | "resource";
                              setBulkDrafts((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        target: nextTarget,
                                        categoryOrLabel:
                                          nextTarget === "theory"
                                            ? "Lý thuyết giảng dạy"
                                            : "Kinh nghiệm",
                                      }
                                    : item,
                                ),
                              );
                            }}
                            className="admin-input"
                            style={{ width: "auto", padding: "6px 10px", fontSize: "12px" }}
                          >
                            <option value="theory">Đăng vào: Trang Lý thuyết</option>
                            <option value="resource">Đăng vào: Tài liệu & Kinh nghiệm</option>
                          </select>

                          <select
                            value={d.categoryOrLabel}
                            onChange={(e) =>
                              setBulkDrafts((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, categoryOrLabel: e.target.value } : item,
                                ),
                              )
                            }
                            className="admin-input"
                            style={{ width: "auto", padding: "6px 10px", fontSize: "12px" }}
                          >
                            {(d.target === "theory"
                              ? theoryFilters.slice(1)
                              : resourceCategories
                            ).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>

                          <input
                            type="text"
                            value={d.title}
                            onChange={(e) =>
                              setBulkDrafts((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, title: e.target.value } : item,
                                ),
                              )
                            }
                            className="admin-input"
                            style={{
                              flex: 1,
                              minWidth: "240px",
                              padding: "6px 10px",
                              fontWeight: 700,
                            }}
                          />
                        </div>

                        <p style={{ marginTop: "6px" }}>{d.summary}</p>
                      </div>

                      <button
                        type="button"
                        className="admin-remove-sec-btn"
                        onClick={() => setBulkDrafts((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        Bỏ bài này
                      </button>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "10px",
                    marginTop: "14px",
                  }}
                >
                  <button
                    type="button"
                    className="workspace-ghost-btn"
                    onClick={() => setBulkDrafts([])}
                  >
                    Hủy danh sách
                  </button>
                  <AppButton className="join-button" onClick={handlePublishAllBulkDrafts}>
                    {saving
                      ? "Đang xuất bản..."
                      : `Xuất bản tất cả (${bulkDrafts.length} bài) lên Firestore`}
                  </AppButton>
                </div>
              </div>
            )}
          </div>
        )}

        {!perms.canBulkImport && bulkProgress && (
          <div className="admin-warning-banner">
            <span>⏳ {bulkProgress}</span>
            {isBulkRunning && (
              <button
                type="button"
                onClick={() => {
                  stopBulkRef.current = true;
                }}
              >
                ⏹ Dừng lại
              </button>
            )}
          </div>
        )}

        {pendingResources.length > 0 && perms.canApprovePending && (
          <div className="admin-pending-panel">
            <div className="admin-pending-head">
              <div>
                <strong>📥 Có {pendingResources.length} tài liệu đóng góp đang chờ duyệt</strong>
                <span>
                  Xem trước nội dung và duyệt xuất bản lên Trang chủ chỉ với 1 cú nhấp chuột.
                </span>
              </div>
            </div>
            <div className="admin-pending-list">
              {pendingResources.map((item) => (
                <div key={item.id} className="admin-pending-item">
                  <div className="pending-item-meta">
                    <span className="admin-item-tag">
                      {item.category} · {item.level} · Gửi bởi {item.author}
                    </span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    {item.attachmentUrl && (
                      <small style={{ color: "var(--green)", fontWeight: 700 }}>
                        📎 Đính kèm: {item.attachmentName || item.attachmentUrl}
                      </small>
                    )}
                  </div>
                  <div className="admin-pending-actions">
                    <button
                      type="button"
                      className="workspace-ghost-btn"
                      onClick={() => onPreviewResource(item)}
                    >
                      Xem trước
                    </button>
                    {perms.canPublishResources && (
                      <button
                        type="button"
                        className="workspace-ghost-btn"
                        onClick={() => handleEditResource(item)}
                      >
                        Sửa bài
                      </button>
                    )}
                    <button
                      type="button"
                      className="workspace-ai-btn"
                      onClick={async () => {
                        await onApproveResource(item.id);
                        setSavedNotice(`✓ Đã duyệt xuất bản bài "${item.title}" lên Trang chủ!`);
                      }}
                    >
                      ✓ Duyệt xuất bản
                    </button>
                    {perms.canDeleteArticles && (
                      <button
                        type="button"
                        className="admin-remove-sec-btn"
                        onClick={async () => {
                          if (window.confirm(`Từ chối và xóa bài "${item.title}"?`)) {
                            await onDeleteResource(item.id);
                          }
                        }}
                      >
                        Xóa
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="admin-tabs">
          {perms.canPublishResources && (
            <button
              type="button"
              className={`admin-tab-btn ${activeTab === "resources" ? "active" : ""}`}
              onClick={() => handleSwitchTab("resources")}
            >
              Tài liệu & Giáo án Trang chủ ({resources.length})
            </button>
          )}
          {perms.canPublishTheory && (
            <button
              type="button"
              className={`admin-tab-btn ${activeTab === "theory" ? "active" : ""}`}
              onClick={() => handleSwitchTab("theory")}
            >
              Module Kiến thức Lý thuyết ({theoryModules.length})
            </button>
          )}
          {perms.canBulkForum && (
            <button
              type="button"
              className={`admin-tab-btn ${activeTab === "forum" ? "active" : ""}`}
              onClick={() => handleSwitchTab("forum")}
            >
              💬 Nhập hàng loạt Diễn đàn
            </button>
          )}
          {isSuperAdmin && (
            <button
              type="button"
              className={`admin-tab-btn ${activeTab === "admins" ? "active" : ""}`}
              onClick={() => handleSwitchTab("admins")}
            >
              🛡️ Quản lý tài khoản Admin ({managedAdmins.length})
            </button>
          )}
        </div>

        {savedNotice && (
          <div className="admin-success-banner">
            <span>✓ {savedNotice}</span>
            <button type="button" onClick={() => setSavedNotice("")}>
              Đóng
            </button>
          </div>
        )}

        {activeTab === "admins" && isSuperAdmin ? (
          <div className="admin-grid">
            <form className="admin-editor-card" onSubmit={handleAddManagedAdmin}>
              <div className="admin-editor-head">
                <h2>Thêm tài khoản quản lý & Cấp quyền</h2>
              </div>

              <div className="admin-form-group">
                <label htmlFor="new-admin-email">Email tài khoản quản lý *</label>
                <input
                  id="new-admin-email"
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="VD: giaovien.quanly@gmail.com"
                  className="admin-input"
                  required
                />
                <small style={{ display: "block", marginTop: "5px", color: "var(--muted)", fontSize: "12px" }}>
                  Người dùng chỉ cần đăng ký/đăng nhập bằng đúng email này trên ELT Hub là sẽ tự động nhận được các quyền bạn bật bên dưới.
                </small>
              </div>

              <div className="admin-form-group">
                <label htmlFor="new-admin-name">Tên hiển thị / Ghi chú vai trò</label>
                <input
                  id="new-admin-name"
                  type="text"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="VD: Cô Thu Hà — Phụ trách duyệt bài"
                  className="admin-input"
                />
              </div>

              <div className="admin-form-group">
                <label>Chọn nhanh gói quyền mẫu</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  <button
                    type="button"
                    className="workspace-ghost-btn"
                    onClick={() => setNewAdminPerms({ ...DEFAULT_REGULAR_ADMIN_PERMISSIONS })}
                  >
                    Quản lý cơ bản (Đăng & duyệt bài)
                  </button>
                  <button
                    type="button"
                    className="workspace-ghost-btn"
                    onClick={() =>
                      setNewAdminPerms({
                        ...DEFAULT_REGULAR_ADMIN_PERMISSIONS,
                        canBulkImport: true,
                        canAiExpand: true,
                        canManageMedia: true,
                      })
                    }
                  >
                    Biên tập viên AI & Media
                  </button>
                  <button
                    type="button"
                    className="workspace-ghost-btn"
                    onClick={() => setNewAdminPerms({ ...SUPER_ADMIN_PERMISSIONS })}
                  >
                    Bật tất cả chức năng
                  </button>
                </div>
              </div>

              <div className="admin-sections-wrapper">
                <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "12px" }}>
                  Chi tiết các chức năng được phép sử dụng
                </h3>
                <div style={{ display: "grid", gap: "10px" }}>
                  {PERMISSION_ITEMS.map((perm) => {
                    const checked = newAdminPerms[perm.key];
                    return (
                      <label
                        key={perm.key}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "12px",
                          padding: "11px 14px",
                          borderRadius: "12px",
                          border: `1px solid ${checked ? "#86efac" : "var(--line)"}`,
                          background: checked ? "#f4faf7" : "#fbfcfa",
                          cursor: "pointer",
                        }}
                      >
                        <div>
                          <strong style={{ display: "block", fontSize: "13px", color: "var(--ink)" }}>
                            {perm.label}
                          </strong>
                          <span style={{ fontSize: "11px", color: "var(--muted)" }}>{perm.desc}</span>
                        </div>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setNewAdminPerms((prev) => ({
                              ...prev,
                              [perm.key]: e.target.checked,
                            }))
                          }
                          style={{ width: "18px", height: "18px", accentColor: "var(--green)" }}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="admin-submit-row">
                <AppButton type="submit" className="join-button">
                  {saving ? "Đang lưu..." : "+ Thêm tài khoản quản lý"} <Icon name="arrow" size={17} />
                </AppButton>
              </div>
            </form>

            <aside className="admin-list-card">
              <div className="admin-list-head">
                <h2>Danh sách tài khoản quản lý ({managedAdmins.length})</h2>
                <p style={{ fontSize: "12px", color: "var(--muted)", marginTop: "4px" }}>
                  Bấm trực tiếp vào từng nút chức năng bên dưới mỗi tài khoản để bật hoặc tắt quyền ngay lập tức.
                </p>
              </div>

              <div style={{ display: "grid", gap: "14px" }}>
                <div
                  style={{
                    padding: "14px 16px",
                    borderRadius: "14px",
                    border: "1.5px solid #fcd34d",
                    background: "#fffbeb",
                  }}
                >
                  <span className="admin-item-tag" style={{ color: "#b45309" }}>
                    👑 SUPER ADMIN (MẶC ĐỊNH)
                  </span>
                  <h3 style={{ fontSize: "16px", fontWeight: 700, margin: "2px 0" }}>
                    {user.name} ({user.email})
                  </h3>
                  <p style={{ fontSize: "12px", color: "#92400e" }}>
                    Toàn quyền quản trị hệ thống, AI, Media và phân quyền tài khoản.
                  </p>
                </div>

                {managedAdmins.length === 0 ? (
                  <div className="sim-empty-content">
                    Chưa có tài khoản quản lý phụ nào được thêm từ bảng này. Hãy nhập email ở cột bên trái để cấp quyền.
                  </div>
                ) : (
                  managedAdmins.map((adminItem) => {
                    const activeCount = PERMISSION_ITEMS.filter(
                      (p) => adminItem.permissions?.[p.key],
                    ).length;

                    return (
                      <div
                        key={adminItem.email}
                        style={{
                          padding: "16px",
                          borderRadius: "16px",
                          border: "1px solid var(--line)",
                          background: adminItem.enabled ? "white" : "#f8f9fa",
                          opacity: adminItem.enabled ? 1 : 0.72,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            justifyContent: "space-between",
                            gap: "10px",
                            flexWrap: "wrap",
                          }}
                        >
                          <div>
                            <span className="admin-item-tag">
                              {adminItem.enabled
                                ? `● ĐANG HOẠT ĐỘNG (${activeCount}/${PERMISSION_ITEMS.length} quyền)`
                                : "○ ĐÃ TẠM KHÓA QUYỀN ADMIN"}
                            </span>
                            <h3 style={{ fontSize: "16px", fontWeight: 700, margin: "2px 0" }}>
                              {adminItem.name}
                            </h3>
                            <p style={{ fontSize: "12px", color: "var(--muted)" }}>
                              {adminItem.email} · Cập nhật: {adminItem.updatedAt}
                            </p>
                          </div>

                          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                            <button
                              type="button"
                              className="workspace-ghost-btn"
                              onClick={() => handleToggleAdminEnabled(adminItem)}
                            >
                              {adminItem.enabled ? "Tạm khóa" : "Kích hoạt lại"}
                            </button>
                            <button
                              type="button"
                              className="admin-remove-sec-btn"
                              onClick={async () => {
                                if (
                                  onDeleteManagedAdmin &&
                                  window.confirm(
                                    `Gỡ bỏ toàn bộ quyền quản lý của tài khoản "${adminItem.email}"?`,
                                  )
                                ) {
                                  await onDeleteManagedAdmin(adminItem.email);
                                  setSavedNotice(`Đã gỡ quyền quản lý của ${adminItem.email}.`);
                                }
                              }}
                            >
                              Xóa
                            </button>
                          </div>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "7px",
                            marginTop: "12px",
                            paddingTop: "12px",
                            borderTop: "1px solid #edf0ed",
                          }}
                        >
                          {PERMISSION_ITEMS.map((perm) => {
                            const isOn = Boolean(adminItem.permissions?.[perm.key]);
                            return (
                              <button
                                key={perm.key}
                                type="button"
                                onClick={() => handleToggleAdminPermission(adminItem, perm.key)}
                                title={perm.desc}
                                style={{
                                  padding: "5px 10px",
                                  borderRadius: "99px",
                                  fontSize: "11px",
                                  fontWeight: 700,
                                  border: isOn ? "1px solid #16a34a" : "1px solid var(--line)",
                                  background: isOn ? "#dcfce7" : "#f3f4f6",
                                  color: isOn ? "#14532d" : "#6b7280",
                                  transition: "0.15s ease",
                                }}
                              >
                                {isOn ? "✓ " : "✕ "}
                                {perm.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>
          </div>
        ) : activeTab === "forum" && perms.canBulkForum ? (
          <div className="admin-editor-card">
            <div className="admin-editor-head">
              <h2>Nhập hàng loạt thảo luận Diễn đàn (40–50 cuộc hội thoại / lần)</h2>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="workspace-ghost-btn"
                  onClick={() => setForumRawInput(forumSampleTemplate)}
                >
                  Dán thử mẫu hội thoại
                </button>
                <button
                  type="button"
                  className="workspace-ai-btn"
                  onClick={handlePreviewForumBulk}
                >
                  ⚡ Phân tích & Xem trước ({forumDrafts.length} chủ đề)
                </button>
              </div>
            </div>

            <div className="admin-form-group">
              <label>
                Dán toàn bộ văn bản hội thoại AI tạo (dạng <code>👤 Tên - Đăng X giờ trước</code>{" "}
                &amp; <code>▲ 23 | 👤 Tên</code>) hoặc mảng JSON vào đây:
              </label>
              <textarea
                value={forumRawInput}
                onChange={(e) => setForumRawInput(e.target.value)}
                placeholder="Copy toàn bộ 40 đoạn hội thoại từ ChatGPT/Gemini và dán thẳng vào đây..."
                className="admin-textarea ai-master-textarea"
                rows={12}
              />
            </div>

            {forumDrafts.length > 0 && (
              <div style={{ marginTop: "20px" }}>
                <div
                  className="admin-pending-list"
                  style={{ maxHeight: "460px", overflowY: "auto" }}
                >
                  {forumDrafts.map((t, idx) => (
                    <div
                      key={t.id}
                      className="admin-pending-item"
                      style={{ borderColor: "var(--line)" }}
                    >
                      <div className="pending-item-meta" style={{ flex: 1 }}>
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            alignItems: "center",
                            flexWrap: "wrap",
                          }}
                        >
                          <select
                            value={t.category}
                            onChange={(e) =>
                              setForumDrafts((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, category: e.target.value } : item,
                                ),
                              )
                            }
                            className="admin-input"
                            style={{ width: "auto", padding: "4px 10px", fontSize: "12px" }}
                          >
                            <option value="Phương pháp">#Phương pháp</option>
                            <option value="Tài liệu">#Tài liệu</option>
                            <option value="Hoạt động lớp">#Hoạt động lớp</option>
                            <option value="Hỏi đáp">#Hỏi đáp</option>
                          </select>
                          <span className="admin-item-tag">
                            ▲ {t.upvotes} Upvote · {t.author} ({t.createdAt}) ·{" "}
                            {t.comments.length} bình luận
                          </span>
                        </div>
                        <input
                          type="text"
                          value={t.title}
                          onChange={(e) =>
                            setForumDrafts((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, title: e.target.value } : item,
                              ),
                            )
                          }
                          className="admin-input"
                          style={{ marginTop: "6px", padding: "6px 10px", fontWeight: 700 }}
                        />
                        <p style={{ marginTop: "6px" }}>{t.content.slice(0, 160)}...</p>
                      </div>
                      <button
                        type="button"
                        className="admin-remove-sec-btn"
                        onClick={() =>
                          setForumDrafts((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        Bỏ bài
                      </button>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "10px",
                    marginTop: "16px",
                  }}
                >
                  <button
                    type="button"
                    className="workspace-ghost-btn"
                    onClick={() => setForumDrafts([])}
                  >
                    Xóa danh sách nháp
                  </button>
                  <AppButton className="join-button" onClick={handlePublishForumBulk}>
                    {saving
                      ? "Đang đăng..."
                      : `Xuất bản tất cả (${forumDrafts.length} chủ đề) lên Diễn đàn`}
                  </AppButton>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="admin-grid">
            <form className="admin-editor-card" onSubmit={handlePublish}>
              <div className="admin-editor-head">
                <h2>
                  {isEditing
                    ? "Chỉnh sửa bài viết"
                    : activeTab === "resources"
                      ? "Đăng Tài liệu / Giáo án mới"
                      : "Soạn Module Lý thuyết mới"}
                </h2>
                {isEditing && (
                  <button type="button" className="workspace-ghost-btn" onClick={resetForm}>
                    + Tạo bài mới
                  </button>
                )}
              </div>

              <div className="admin-form-group">
                <label htmlFor="admin-post-title">Tiêu đề bài viết *</label>
                <input
                  id="admin-post-title"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="VD: Giáo án 45 phút: Speaking — Travel & Holidays"
                  className="admin-input"
                  required
                />
              </div>

              <div className="admin-form-row">
                {activeTab === "resources" ? (
                  <>
                    <div className="admin-form-group">
                      <label htmlFor="admin-cat">Chuyên mục</label>
                      <select
                        id="admin-cat"
                        value={category}
                        onChange={(event) => setCategory(event.target.value)}
                        className="admin-input"
                      >
                        {resourceCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="admin-form-group">
                      <label htmlFor="admin-level">Cấp độ học sinh</label>
                      <select
                        id="admin-level"
                        value={level}
                        onChange={(event) => setLevel(event.target.value)}
                        className="admin-input"
                      >
                        {resourceLevels.map((lv) => (
                          <option key={lv} value={lv}>
                            {lv}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : (
                  <div className="admin-form-group">
                    <label htmlFor="admin-theory-label">Nhóm chủ đề lý thuyết</label>
                    <select
                      id="admin-theory-label"
                      value={theoryLabel}
                      onChange={(event) => setTheoryLabel(event.target.value)}
                      className="admin-input"
                    >
                      {theoryFilters.slice(1).map((lbl) => (
                        <option key={lbl} value={lbl}>
                          {lbl}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="admin-form-group">
                  <label htmlFor="admin-author">Tác giả biên soạn</label>
                  <input
                    id="admin-author"
                    type="text"
                    value={author}
                    onChange={(event) => setAuthor(event.target.value)}
                    placeholder="Tên giáo viên..."
                    className="admin-input"
                    required
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label htmlFor="admin-summary">
                  Mô tả tóm tắt (hiển thị trên thẻ ngoài danh sách) *
                </label>
                <textarea
                  id="admin-summary"
                  value={summary}
                  onChange={(event) => setSummary(event.target.value)}
                  placeholder="Tóm tắt ngắn gọn giá trị cốt lõi của bài viết trong 1–2 câu..."
                  className="admin-textarea"
                  rows={2}
                  required
                />
              </div>

              {activeTab === "resources" && (
                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label htmlFor="admin-att-name">
                      Tên file đính kèm (.docx/.pptx/.pdf — tùy chọn)
                    </label>
                    <input
                      id="admin-att-name"
                      type="text"
                      value={attachmentName}
                      onChange={(event) => setAttachmentName(event.target.value)}
                      placeholder="VD: Giao_an_Speaking_Unit4.docx"
                      className="admin-input"
                    />
                  </div>
                  <div className="admin-form-group">
                    <label htmlFor="admin-att-url">
                      Link tải file giáo án gốc (Google Drive / PDF...)
                    </label>
                    <input
                      id="admin-att-url"
                      type="url"
                      value={attachmentUrl}
                      onChange={(event) => setAttachmentUrl(event.target.value)}
                      placeholder="https://drive.google.com/file/d/..."
                      className="admin-input"
                    />
                  </div>
                </div>
              )}

              <div className="admin-form-group">
                <label>Bố cục hiển thị bài viết</label>
                <div className="layout-picker-row">
                  <button
                    type="button"
                    className={`layout-choice-card ${layout === "standard" ? "active" : ""}`}
                    onClick={() => setLayout("standard")}
                  >
                    <strong>Bài viết tiêu chuẩn (1 cột)</strong>
                    <span>Khuyên dùng cho bài dán từ AI, giáo án chi tiết, bài có chèn video.</span>
                  </button>
                  <button
                    type="button"
                    className={`layout-choice-card ${layout === "zigzag" ? "active" : ""}`}
                    onClick={() => setLayout("zigzag")}
                  >
                    <strong>Editorial Zigzag (So le ảnh – chữ)</strong>
                    <span>Ảnh và văn bản đan xen trái – phải luân phiên từng phần.</span>
                  </button>
                </div>
              </div>

              <ImageUploader
                label="Ảnh bìa chính của bài viết *"
                value={coverImage}
                onChange={setCoverImage}
              />

              <div className="admin-form-group">
                <label htmlFor="admin-main-video">
                  Link Video minh họa chính (YouTube hoặc .mp4 — tùy chọn)
                </label>
                <input
                  id="admin-main-video"
                  type="text"
                  value={mainVideoUrl}
                  onChange={(event) => setMainVideoUrl(event.target.value)}
                  placeholder="VD: https://www.youtube.com/watch?v=... hoặc https://youtu.be/..."
                  className="admin-input"
                />
              </div>

              <div className="admin-sections-wrapper">
                <div className="editor-mode-switcher">
                  <button
                    type="button"
                    className={`editor-mode-btn ${editorMode === "ai-paste" ? "active" : ""}`}
                    onClick={() => handleSwitchEditorMode("ai-paste")}
                  >
                    ⚡ Dán nhanh từ AI (1 ô duy nhất)
                  </button>
                  <button
                    type="button"
                    className={`editor-mode-btn ${editorMode === "manual" ? "active" : ""}`}
                    onClick={() => handleSwitchEditorMode("manual")}
                  >
                    Chỉnh sửa từng phần thủ công
                  </button>
                </div>

                {editorMode === "ai-paste" ? (
                  <div className="ai-paste-box">
                    <div className="ai-paste-tips">
                      <div>
                        <strong>Mẹo dán nhanh từ ChatGPT / Gemini:</strong> Copy toàn bộ bài viết và
                        dán vào ô bên dưới. Hệ thống tự động nhận diện:
                        <ul>
                          <li>
                            <code>## Tiêu đề mục</code> → Tự tách thành tiêu đề lớn
                          </li>
                          <li>
                            <code>**từ khóa**</code> → Tự động <strong>in đậm nổi bật</strong>
                          </li>
                          <li>
                            Dán link <code>https://youtu.be/...</code> riêng 1 dòng → Tự nhúng Video
                          </li>
                          <li>
                            Dán <code>![chú thích](link-ảnh)</code> hoặc link ảnh → Tự chèn hình
                            ảnh
                          </li>
                        </ul>
                      </div>
                      <button
                        type="button"
                        className="workspace-ghost-btn"
                        onClick={() => {
                          setAiRawText(aiSampleTemplate);
                          setRightPane("preview");
                        }}
                      >
                        Dán thử bài mẫu AI
                      </button>
                    </div>

                    <textarea
                      value={aiRawText}
                      onChange={(event) => setAiRawText(event.target.value)}
                      placeholder="Dán toàn bộ nội dung bài viết từ AI vào đây..."
                      className="admin-textarea ai-master-textarea"
                      rows={12}
                    />

                    {parsedAiPreview.length > 0 && (
                      <div className="ai-detect-summary">
                        <span>
                          Đã nhận diện <strong>{parsedAiPreview.length}</strong> phần nội dung
                          {parsedAiPreview.some((s) => s.videoUrl) ? " · Có Video" : ""}
                          {parsedAiPreview.some((s) => s.image) ? " · Có hình ảnh" : ""}.
                        </span>
                        <button type="button" onClick={() => handleSwitchEditorMode("manual")}>
                          Tách ra từng ô để chỉnh ảnh →
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="admin-sections-top">
                      <div>
                        <h3>Danh sách các phần nội dung</h3>
                        <p>Có thể dùng cú pháp **từ khóa** trong nội dung để tự động in đậm.</p>
                      </div>
                      <button
                        type="button"
                        className="workspace-ghost-btn"
                        onClick={() =>
                          setSections((prev) => [...prev, createEmptySection(prev.length)])
                        }
                      >
                        + Thêm phần nội dung
                      </button>
                    </div>

                    {sections.map((sec, idx) => (
                      <div key={idx} className="admin-section-box">
                        <div className="admin-section-box-head">
                          <strong>Phần {idx + 1}</strong>
                          {sections.length > 1 && (
                            <button
                              type="button"
                              className="admin-remove-sec-btn"
                              onClick={() =>
                                setSections((prev) => prev.filter((_, sIdx) => sIdx !== idx))
                              }
                            >
                              Xóa phần này
                            </button>
                          )}
                        </div>

                        <div className="admin-form-group">
                          <label>Tiêu đề mục (để trống nếu không cần tiêu đề)</label>
                          <input
                            type="text"
                            value={sec.heading}
                            onChange={(event) => updateSection(idx, { heading: event.target.value })}
                            placeholder={`VD: ${idx + 1}. Hướng dẫn tổ chức hoạt động...`}
                            className="admin-input"
                          />
                        </div>

                        <div className="admin-form-group">
                          <label>Nội dung trình bày (hỗ trợ **in đậm** và gạch đầu dòng - )</label>
                          <textarea
                            value={sec.body}
                            onChange={(event) => updateSection(idx, { body: event.target.value })}
                            placeholder="Nhập nội dung chi tiết..."
                            className="admin-textarea"
                            rows={4}
                          />
                        </div>

                        <div className="admin-form-group">
                          <label>Link Video YouTube cho Phần {idx + 1} (tùy chọn)</label>
                          <input
                            type="text"
                            value={sec.videoUrl || ""}
                            onChange={(event) =>
                              updateSection(idx, { videoUrl: event.target.value })
                            }
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="admin-input"
                          />
                        </div>

                        <ImageUploader
                          label={`Hình ảnh minh họa cho Phần ${idx + 1} (tùy chọn)`}
                          value={sec.image || ""}
                          onChange={(url) => updateSection(idx, { image: url })}
                          compact
                        />

                        <div className="admin-form-group" style={{ marginTop: "10px" }}>
                          <label>Chú thích dưới ảnh (tùy chọn)</label>
                          <input
                            type="text"
                            value={sec.caption || ""}
                            onChange={(event) => updateSection(idx, { caption: event.target.value })}
                            placeholder="VD: Học sinh thảo luận cặp đôi trong 3 phút..."
                            className="admin-input"
                          />
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>

              <div className="admin-submit-row">
                {isEditing && (
                  <button type="button" className="workspace-ghost-btn" onClick={resetForm}>
                    Hủy chỉnh sửa
                  </button>
                )}
                <button
                  type="button"
                  className="workspace-ghost-btn"
                  onClick={() => setIsFullPreview(true)}
                >
                  Xem trước toàn trang
                </button>
                <AppButton type="submit" className="join-button">
                  {saving
                    ? "Đang lưu..."
                    : isEditing
                      ? "Lưu & Xuất bản bài viết"
                      : "Xuất bản bài viết"}{" "}
                  <Icon name="arrow" size={17} />
                </AppButton>
              </div>
            </form>

            <aside className="admin-right-panel">
              <div className="admin-right-tabs">
                <button
                  type="button"
                  className={`admin-right-tab ${rightPane === "preview" ? "active" : ""}`}
                  onClick={() => setRightPane("preview")}
                >
                  <span className="live-pulse-dot" /> Xem trước trực tiếp
                </button>
                <button
                  type="button"
                  className={`admin-right-tab ${rightPane === "list" ? "active" : ""}`}
                  onClick={() => setRightPane("list")}
                >
                  Bài đã đăng ({activeTab === "resources" ? resources.length : theoryModules.length})
                </button>
              </div>

              {rightPane === "preview" ? (
                <div className="admin-preview-card">
                  <div className="admin-preview-toolbar">
                    <span>
                      Bố cục:{" "}
                      <strong>{layout === "zigzag" ? "Editorial Zigzag" : "1 cột tiêu chuẩn"}</strong>
                    </span>
                    <button
                      type="button"
                      className="workspace-ghost-btn"
                      onClick={() => setIsFullPreview(true)}
                    >
                      Phóng to toàn màn hình ↗
                    </button>
                  </div>

                  <div className="admin-preview-scroll">
                    <div className="preview-block-label">1. Hiển thị dạng thẻ ngoài danh sách</div>
                    <div className="admin-mini-resource-card">
                      <div className="mini-card-thumb">
                        <img src={coverImage || defaultCover} alt={previewTitle} />
                        <span className="category-tag">{previewBadge}</span>
                      </div>
                      <div className="mini-card-body">
                        {activeTab === "resources" && <span className="level-label">{level}</span>}
                        <h4>{previewTitle}</h4>
                        <p>{previewSummary}</p>
                        <div className="mini-card-author">
                          <span
                            className="avatar avatar-mint"
                            style={{ width: "26px", height: "26px" }}
                          >
                            {previewInitials}
                          </span>
                          <strong>{previewAuthor}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="preview-block-label" style={{ marginTop: "24px" }}>
                      2. Hiển thị chi tiết bên trong bài viết
                    </div>

                    <div className="admin-article-sim">
                      <div className="article-badges">
                        <span className="category-tag static">{previewBadge}</span>
                        {activeTab === "resources" && <span className="level-label">{level}</span>}
                      </div>

                      <h2 className="sim-article-title">{previewTitle}</h2>
                      <p className="sim-article-lead">{previewSummary}</p>

                      <div className="sim-author-strip">
                        <span
                          className="avatar avatar-mint"
                          style={{ width: "28px", height: "28px" }}
                        >
                          {previewInitials}
                        </span>
                        <span>
                          Biên soạn bởi <strong>{previewAuthor}</strong> · {formatToday()}
                        </span>
                      </div>

                      {activeTab === "resources" && attachmentUrl && (
                        <div
                          style={{
                            padding: "10px 14px",
                            borderRadius: "10px",
                            background: "#edf5f1",
                            border: "1px solid #cce3d7",
                            fontSize: "12px",
                            marginBottom: "14px",
                            color: "var(--green)",
                            fontWeight: 700,
                          }}
                        >
                          📎 Đính kèm tệp gốc: {attachmentName || attachmentUrl}
                        </div>
                      )}

                      <div className="sim-cover-img">
                        <img src={coverImage || defaultCover} alt={previewTitle} />
                      </div>

                      {mainVideoUrl && (
                        <div style={{ marginBottom: "18px" }}>
                          <VideoEmbed url={mainVideoUrl} title={previewTitle} />
                        </div>
                      )}

                      {livePreviewSections.length === 0 ? (
                        <div className="sim-empty-content">
                          Nội dung chi tiết sẽ tự động hiện tại đây khi thầy cô gõ hoặc dán bài viết ở
                          cột bên trái...
                        </div>
                      ) : layout === "zigzag" ? (
                        <div className="sim-zigzag-list">
                          {livePreviewSections.map((sec, idx) => {
                            const hasMedia = Boolean(sec.image || sec.videoUrl);
                            return (
                              <div
                                key={`${sec.heading}-${idx}`}
                                className={`sim-zigzag-row ${idx % 2 === 1 ? "reverse" : ""} ${
                                  !hasMedia ? "single" : ""
                                }`}
                              >
                                <div className="sim-zigzag-text">
                                  {sec.heading && <h3>{sec.heading}</h3>}
                                  {sec.body && <RichTextBody content={sec.body} />}
                                </div>
                                {hasMedia && (
                                  <div className="sim-zigzag-media">
                                    {sec.videoUrl && (
                                      <VideoEmbed
                                        url={sec.videoUrl}
                                        title={sec.heading || previewTitle}
                                      />
                                    )}
                                    {sec.image && (
                                      <figure>
                                        <img src={sec.image} alt={sec.heading || previewTitle} />
                                        {sec.caption && <figcaption>{sec.caption}</figcaption>}
                                      </figure>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="sim-standard-list">
                          {livePreviewSections.map((sec, idx) => (
                            <div key={`${sec.heading}-${idx}`} className="sim-standard-sec">
                              {sec.heading && <h3>{sec.heading}</h3>}
                              {sec.body && <RichTextBody content={sec.body} />}
                              {sec.videoUrl && (
                                <div style={{ marginTop: "12px" }}>
                                  <VideoEmbed
                                    url={sec.videoUrl}
                                    title={sec.heading || previewTitle}
                                  />
                                </div>
                              )}
                              {sec.image && (
                                <figure className="sim-standard-fig">
                                  <img src={sec.image} alt={sec.heading || previewTitle} />
                                  {sec.caption && <figcaption>{sec.caption}</figcaption>}
                                </figure>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="admin-list-card">
                  <div
                    className="admin-list-head"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <h2>
                      {activeTab === "resources"
                        ? `Bài viết trên Trang chủ (${resources.length})`
                        : `Module trên Trang Lý thuyết (${theoryModules.length})`}
                    </h2>
                    {perms.canAiExpand && shortArticlesCount > 0 && (
                      <button
                        type="button"
                        className="workspace-ai-btn"
                        disabled={saving}
                        onClick={handleBulkExpandAllArticles}
                      >
                        ✍️ Viết sâu tất cả ({shortArticlesCount})
                      </button>
                    )}
                  </div>

                  <div className="admin-items-stack">
                    {activeTab === "resources"
                      ? resources.map((item) => {
                          const isShort = isArticleStillShort(item.sections);
                          const hasEn = Boolean(item.titleEn && item.sectionsEn?.length);
                          return (
                            <article
                              key={item.id}
                              className={`admin-item-row ${editingResourceId === item.id ? "editing" : ""}`}
                            >
                              <img src={item.image} alt={item.title} />
                              <div className="admin-item-info">
                                <span className="admin-item-tag">
                                  {item.category} · {item.level}
                                  {item.status === "pending" ? " · CHỜ DUYỆT" : ""}
                                  {perms.canAiExpand && !isShort ? " · ✓ VIẾT SÂU" : ""}
                                  {hasEn ? " · 🌐 EN" : ""}
                                </span>
                                <h3>{item.title}</h3>
                                <p>
                                  {item.author} · {item.publishedAt}
                                </p>
                                <div className="admin-item-actions">
                                  <button type="button" onClick={() => onPreviewResource(item)}>
                                    Xem bài
                                  </button>
                                  <button type="button" onClick={() => handleEditResource(item)}>
                                    Sửa
                                  </button>
                                  {perms.canAiExpand && (
                                    <>
                                      <button
                                        type="button"
                                        className="workspace-ai-btn"
                                        style={{
                                          padding: "4px 10px",
                                          color: "white",
                                          textDecoration: "none",
                                        }}
                                        disabled={expandingId === item.id || saving}
                                        onClick={() => handleExpandArticle(item, true)}
                                      >
                                        {expandingId === item.id
                                          ? "⏳ Đang viết..."
                                          : "✨ Viết sâu"}
                                      </button>
                                      <button
                                        type="button"
                                        className="workspace-ghost-btn"
                                        style={{ padding: "3px 9px", fontSize: "12px" }}
                                        disabled={translatingId === item.id || saving}
                                        onClick={() => handleTranslateSingleArticle(item, true)}
                                      >
                                        {translatingId === item.id
                                          ? "⏳ Đang dịch..."
                                          : hasEn
                                            ? "🌐 Dịch lại EN"
                                            : "🌐 Dịch EN"}
                                      </button>
                                    </>
                                  )}
                                  {perms.canDeleteArticles && (
                                    <button
                                      type="button"
                                      className="danger"
                                      onClick={async () => {
                                        if (window.confirm(`Xóa bài viết "${item.title}"?`)) {
                                          await onDeleteResource(item.id);
                                          if (editingResourceId === item.id) resetForm();
                                        }
                                      }}
                                    >
                                      Xóa
                                    </button>
                                  )}
                                </div>
                              </div>
                            </article>
                          );
                        })
                      : theoryModules.map((mod) => {
                          const isShort = isArticleStillShort(mod.sections);
                          const hasEn = Boolean(mod.titleEn && mod.sectionsEn?.length);
                          return (
                            <article
                              key={mod.id}
                              className={`admin-item-row ${editingTheoryId === mod.id ? "editing" : ""}`}
                            >
                              <img src={mod.image} alt={mod.title} />
                              <div className="admin-item-info">
                                <span className="admin-item-tag">
                                  {mod.label}
                                  {perms.canAiExpand && !isShort ? " · ✓ VIẾT SÂU" : ""}
                                  {hasEn ? " · 🌐 EN" : ""}
                                </span>
                                <h3>{mod.title}</h3>
                                <p>
                                  {mod.author} · {mod.publishedAt}
                                </p>
                                <div className="admin-item-actions">
                                  <button type="button" onClick={() => onPreviewTheory(mod)}>
                                    Xem bài
                                  </button>
                                  <button type="button" onClick={() => handleEditTheory(mod)}>
                                    Sửa
                                  </button>
                                  {perms.canAiExpand && (
                                    <>
                                      <button
                                        type="button"
                                        className="workspace-ai-btn"
                                        style={{
                                          padding: "4px 10px",
                                          color: "white",
                                          textDecoration: "none",
                                        }}
                                        disabled={expandingId === mod.id || saving}
                                        onClick={() => handleExpandArticle(mod, false)}
                                      >
                                        {expandingId === mod.id
                                          ? "⏳ Đang viết..."
                                          : "✨ Viết sâu"}
                                      </button>
                                      <button
                                        type="button"
                                        className="workspace-ghost-btn"
                                        style={{ padding: "3px 9px", fontSize: "12px" }}
                                        disabled={translatingId === mod.id || saving}
                                        onClick={() => handleTranslateSingleArticle(mod, false)}
                                      >
                                        {translatingId === mod.id
                                          ? "⏳ Đang dịch..."
                                          : hasEn
                                            ? "🌐 Dịch lại EN"
                                            : "🌐 Dịch EN"}
                                      </button>
                                    </>
                                  )}
                                  {perms.canDeleteArticles && (
                                    <button
                                      type="button"
                                      className="danger"
                                      onClick={async () => {
                                        if (window.confirm(`Xóa module "${mod.title}"?`)) {
                                          await onDeleteTheory(mod.id);
                                          if (editingTheoryId === mod.id) resetForm();
                                        }
                                      }}
                                    >
                                      Xóa
                                    </button>
                                  )}
                                </div>
                              </div>
                            </article>
                          );
                        })}
                  </div>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>

      {isFullPreview && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={() => setIsFullPreview(false)}
        >
          <div
            className="full-preview-modal"
            role="dialog"
            aria-modal="true"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="full-preview-topbar">
              <span className="preview-live-dot">
                <i /> CHẾ ĐỘ XEM TRƯỚC TOÀN MÀN HÌNH
              </span>
              <button
                type="button"
                className="workspace-ghost-btn"
                onClick={() => setIsFullPreview(false)}
              >
                Đóng xem trước (Esc)
              </button>
            </div>

            <div className="full-preview-content">
              <div className="article-badges">
                <span className="category-tag static">{previewBadge}</span>
                {activeTab === "resources" && <span className="level-label">{level}</span>}
              </div>

              <h1 style={{ fontSize: "clamp(30px, 4vw, 44px)", fontWeight: 700, marginBottom: "12px" }}>
                {previewTitle}
              </h1>
              <p className="article-lead">{previewSummary}</p>

              <div className="article-author-bar">
                <div className="author">
                  <span className="avatar avatar-mint">{previewInitials}</span>
                  <span>
                    <small>Biên soạn & chia sẻ bởi</small>
                    <strong>{previewAuthor}</strong>
                  </span>
                </div>
                <span className="article-date">Cập nhật: {formatToday()}</span>
              </div>

              <figure className="article-cover">
                <img src={coverImage || defaultCover} alt={previewTitle} />
              </figure>

              {mainVideoUrl && (
                <div style={{ marginBottom: "40px" }}>
                  <VideoEmbed url={mainVideoUrl} title={previewTitle} />
                </div>
              )}

              {layout === "zigzag" ? (
                <div className="zigzag-list">
                  {livePreviewSections.map((section, index) => {
                    const hasMedia = Boolean(section.image || section.videoUrl);
                    return (
                      <section
                        key={`${section.heading}-${index}`}
                        className={`zigzag-block ${index % 2 === 1 ? "reverse" : ""} ${
                          !hasMedia ? "full-width" : ""
                        }`}
                      >
                        <div className="zigzag-text">
                          {section.heading && <h2>{section.heading}</h2>}
                          <RichTextBody content={section.body} />
                        </div>
                        {hasMedia && (
                          <div className="zigzag-media-col">
                            {section.videoUrl && (
                              <VideoEmbed
                                url={section.videoUrl}
                                title={section.heading || previewTitle}
                              />
                            )}
                            {section.image && (
                              <figure className="zigzag-media">
                                <img src={section.image} alt={section.heading || previewTitle} />
                                {section.caption && <figcaption>{section.caption}</figcaption>}
                              </figure>
                            )}
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              ) : (
                <div className="standard-article-body">
                  {livePreviewSections.map((section, index) => (
                    <section key={`${section.heading}-${index}`} className="standard-section">
                      {section.heading && <h2>{section.heading}</h2>}
                      {section.body && <RichTextBody content={section.body} />}
                      {section.videoUrl && (
                        <div className="standard-media-box">
                          <VideoEmbed
                            url={section.videoUrl}
                            title={section.heading || previewTitle}
                          />
                        </div>
                      )}
                      {section.image && (
                        <figure className="standard-figure">
                          <img src={section.image} alt={section.heading || previewTitle} />
                          {section.caption && <figcaption>{section.caption}</figcaption>}
                        </figure>
                      )}
                    </section>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}