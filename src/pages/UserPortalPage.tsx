import { MouseEvent, useMemo, useState } from "react";
import { AppButton } from "../components/AppButton";
import { Icon } from "../components/Icon";
import { SafeImage } from "../components/SafeImage";
import { pickLocalizedText, translateTag, useLanguage } from "../contexts/LanguageContext";
import { slugifyTitle } from "../lib/slugify";
import { Comment, Discussion, Resource, TheoryModule, User } from "../types";

type PortalTab = "all" | "resources" | "threads" | "comments" | "saved";

type UserCommentEntry = {
  comment: Comment;
  thread: Discussion;
};

export function UserPortalPage({
  user,
  resources,
  theoryModules,
  discussions,
  savedIds,
  onNavigate,
  onOpenAuth,
  onOpenContribute,
  onOpenAskModal,
}: {
  user: User | null;
  resources: Resource[];
  theoryModules: TheoryModule[];
  discussions: Discussion[];
  savedIds: string[];
  onNavigate: (path: string) => void;
  onOpenAuth: () => void;
  onOpenContribute: () => void;
  onOpenAskModal: () => void;
}) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  const [activeTab, setActiveTab] = useState<PortalTab>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, path: string) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    onNavigate(path);
  };

  const normalizedName = (user?.name || "").trim().toLowerCase();

  // 1. Tài liệu & Giáo án người dùng đã đăng
  const myResources = useMemo(() => {
    if (!user) return [];
    return resources.filter(
      (r) =>
        r.submittedByUid === user.uid ||
        r.author.trim().toLowerCase() === normalizedName,
    );
  }, [user, resources, normalizedName]);

  // 2. Module Lý thuyết người dùng đã biên soạn (nếu có)
  const myTheoryModules = useMemo(() => {
    if (!user) return [];
    return theoryModules.filter(
      (m) => m.author.trim().toLowerCase() === normalizedName,
    );
  }, [user, theoryModules, normalizedName]);

  // 3. Chủ đề Diễn đàn người dùng đã tạo
  const myThreads = useMemo(() => {
    if (!user) return [];
    return discussions.filter(
      (t) => t.author.trim().toLowerCase() === normalizedName,
    );
  }, [user, discussions, normalizedName]);

  // 4. Tất cả bình luận người dùng đã từng comment trên Diễn đàn
  const myComments = useMemo<UserCommentEntry[]>(() => {
    if (!user) return [];
    const list: UserCommentEntry[] = [];
    discussions.forEach((thread) => {
      thread.comments.forEach((comment) => {
        if (comment.author.trim().toLowerCase() === normalizedName) {
          list.push({ comment, thread });
        }
      });
    });
    return list;
  }, [user, discussions, normalizedName]);

  // 5. Tài liệu đã lưu
  const mySavedResources = useMemo(() => {
    return resources.filter((r) => savedIds.includes(r.id));
  }, [resources, savedIds]);

  // Tổng số Upvote nhận được từ bài đăng & bình luận
  const totalUpvotes = useMemo(() => {
    const threadUps = myThreads.reduce((sum, t) => sum + (t.upvotes ?? 0), 0);
    const commentUps = myComments.reduce((sum, item) => sum + (item.comment.upvotes ?? 0), 0);
    return threadUps + commentUps;
  }, [myThreads, myComments]);

  const term = searchQuery.trim().toLowerCase();

  const filteredResources = useMemo(() => {
    if (!term) return myResources;
    return myResources.filter((r) =>
      `${r.title} ${r.titleEn || ""} ${r.description} ${r.descriptionEn || ""} ${r.category}`
        .toLowerCase()
        .includes(term),
    );
  }, [myResources, term]);

  const filteredTheory = useMemo(() => {
    if (!term) return myTheoryModules;
    return myTheoryModules.filter((m) =>
      `${m.title} ${m.titleEn || ""} ${m.text} ${m.textEn || ""} ${m.label}`
        .toLowerCase()
        .includes(term),
    );
  }, [myTheoryModules, term]);

  const filteredThreads = useMemo(() => {
    if (!term) return myThreads;
    return myThreads.filter((t) =>
      `${t.title} ${t.titleEn || ""} ${t.content} ${t.contentEn || ""} ${t.category}`
        .toLowerCase()
        .includes(term),
    );
  }, [myThreads, term]);

  const filteredComments = useMemo(() => {
    if (!term) return myComments;
    return myComments.filter(({ comment, thread }) =>
      `${comment.content} ${comment.contentEn || ""} ${thread.title} ${thread.titleEn || ""}`
        .toLowerCase()
        .includes(term),
    );
  }, [myComments, term]);

  const filteredSaved = useMemo(() => {
    if (!term) return mySavedResources;
    return mySavedResources.filter((r) =>
      `${r.title} ${r.titleEn || ""} ${r.description} ${r.descriptionEn || ""}`
        .toLowerCase()
        .includes(term),
    );
  }, [mySavedResources, term]);

  if (!user) {
    return (
      <main className="admin-gate-page">
        <div className="admin-gate-card">
          <span className="section-kicker">
            {isEn ? "Member Portal" : "Cổng thành viên"}
          </span>
          <h1>{isEn ? "Sign In to View Your Activity" : "Đăng nhập để xem hoạt động cá nhân"}</h1>
          <p>
            {isEn
              ? "Access all the lesson plans you have shared, forum discussions you started, and replies you posted across ELT Hub."
              : "Theo dõi toàn bộ giáo án đã đóng góp, chủ đề thảo luận và bình luận của thầy cô trên ELT Hub."}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <AppButton className="join-button modal-cta" onClick={onOpenAuth}>
              {isEn ? "Sign In / Join Free" : "Đăng nhập / Đăng ký"} <Icon name="arrow" size={18} />
            </AppButton>
            <button
              type="button"
              className="workspace-ghost-btn"
              style={{ width: "100%", padding: "11px" }}
              onClick={() => onNavigate("/")}
            >
              {isEn ? "Back to Home" : "Quay về Trang chủ"}
            </button>
          </div>
        </div>
      </main>
    );
  }

  const totalPostsCount = myResources.length + myTheoryModules.length + myThreads.length;

  const tabs: Array<{ id: PortalTab; label: string; count: number }> = [
    {
      id: "all",
      label: isEn ? "All Activity" : "Tất cả hoạt động",
      count: totalPostsCount + myComments.length,
    },
    {
      id: "resources",
      label: isEn ? "Shared Resources" : "Tài liệu đã đăng",
      count: myResources.length + myTheoryModules.length,
    },
    {
      id: "threads",
      label: isEn ? "Forum Topics" : "Chủ đề diễn đàn",
      count: myThreads.length,
    },
    {
      id: "comments",
      label: isEn ? "My Comments" : "Bình luận đã viết",
      count: myComments.length,
    },
    {
      id: "saved",
      label: isEn ? "Saved Items" : "Đã lưu",
      count: mySavedResources.length,
    },
  ];

  const showResourcesBlock = activeTab === "all" || activeTab === "resources";
  const showThreadsBlock = activeTab === "all" || activeTab === "threads";
  const showCommentsBlock = activeTab === "all" || activeTab === "comments";
  const showSavedBlock = activeTab === "saved";

  return (
    <main className="admin-page">
      <div className="admin-container" style={{ maxWidth: "1120px" }}>
        {/* Header Cổng người dùng */}
        <section
          style={{
            padding: "30px 32px",
            borderRadius: "24px",
            background: "white",
            border: "1px solid var(--line)",
            boxShadow: "0 14px 36px rgba(21, 51, 46, 0.06)",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "20px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
              <span
                className={`avatar ${user.role === "admin" ? "avatar-gold" : "avatar-mint"}`}
                style={{ width: "64px", height: "64px", fontSize: "22px" }}
              >
                {user.initials}
              </span>
              <div>
                <span className="section-kicker" style={{ marginBottom: "4px" }}>
                  {isEn ? "Personal Member Portal" : "Cổng hoạt động cá nhân"}
                </span>
                <h1 style={{ fontSize: "clamp(26px, 3.5vw, 36px)", fontWeight: 700, lineHeight: 1.15 }}>
                  {user.name}
                </h1>
                <p style={{ color: "var(--muted)", fontSize: "13px", marginTop: "4px" }}>
                  {user.email} ·{" "}
                  <strong style={{ color: "var(--green)" }}>
                    {user.role === "admin"
                      ? isEn
                        ? "Administrator"
                        : "Quản trị viên"
                      : isEn
                        ? "Teacher Member"
                        : "Giáo viên thành viên"}
                  </strong>
                </p>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <button
                type="button"
                className="workspace-ghost-btn"
                onClick={onOpenAskModal}
              >
                {isEn ? "+ Ask on Forum" : "+ Đặt câu hỏi diễn đàn"}
              </button>
              <AppButton className="join-button" onClick={onOpenContribute}>
                {isEn ? "+ Contribute Resource" : "+ Đóng góp tài liệu"}{" "}
                <Icon name="arrow" size={16} />
              </AppButton>
            </div>
          </div>

          {/* 4 Thẻ thống kê nhanh */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "14px",
              marginTop: "24px",
              paddingTop: "22px",
              borderTop: "1px solid var(--line)",
            }}
          >
            <div
              style={{
                padding: "14px 18px",
                borderRadius: "14px",
                background: "#f4faf7",
                border: "1px solid #d5e7de",
              }}
            >
              <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 600 }}>
                {isEn ? "Published & Submitted Posts" : "Bài viết & Giáo án đã đăng"}
              </span>
              <strong style={{ display: "block", fontSize: "26px", color: "var(--green)", marginTop: "2px" }}>
                {myResources.length + myTheoryModules.length}
              </strong>
            </div>

            <div
              style={{
                padding: "14px 18px",
                borderRadius: "14px",
                background: "#fff8f3",
                border: "1px solid #f7d9c4",
              }}
            >
              <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 600 }}>
                {isEn ? "Forum Discussions Started" : "Chủ đề diễn đàn đã tạo"}
              </span>
              <strong style={{ display: "block", fontSize: "26px", color: "var(--orange)", marginTop: "2px" }}>
                {myThreads.length}
              </strong>
            </div>

            <div
              style={{
                padding: "14px 18px",
                borderRadius: "14px",
                background: "#f4f8fc",
                border: "1px solid #d2e4f3",
              }}
            >
              <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 600 }}>
                {isEn ? "Forum Comments Posted" : "Bình luận đã tham gia"}
              </span>
              <strong style={{ display: "block", fontSize: "26px", color: "#0369a1", marginTop: "2px" }}>
                {myComments.length}
              </strong>
            </div>

            <div
              style={{
                padding: "14px 18px",
                borderRadius: "14px",
                background: "#fffbeb",
                border: "1px solid #fde68a",
              }}
            >
              <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: 600 }}>
                {isEn ? "Total Upvotes Received" : "Tổng lượt Upvote nhận được"}
              </span>
              <strong style={{ display: "block", fontSize: "26px", color: "#b45309", marginTop: "2px" }}>
                ▲ {totalUpvotes}
              </strong>
            </div>
          </div>
        </section>

        {/* Thanh Tabs + Tìm kiếm */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "14px",
            marginBottom: "22px",
          }}
        >
          <div className="admin-tabs" style={{ marginBottom: 0 }}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`admin-tab-btn ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          <div style={{ minWidth: "260px", flex: "0 1 320px" }}>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isEn ? "Filter your posts or comments..." : "Tìm trong bài đăng & bình luận..."
              }
              className="admin-input"
              style={{ background: "white" }}
            />
          </div>
        </div>

        {/* Nội dung từng phân mục */}
        <div style={{ display: "grid", gap: "26px" }}>
          {/* 1. Tài liệu & Module đã đăng */}
          {showResourcesBlock && (
            <section
              style={{
                padding: "24px 26px",
                borderRadius: "20px",
                background: "white",
                border: "1px solid var(--line)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "16px",
                  paddingBottom: "12px",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <h2 style={{ fontSize: "20px", fontWeight: 700 }}>
                  {isEn
                    ? `📚 My Shared Resources & Articles (${filteredResources.length + filteredTheory.length})`
                    : `📚 Tài liệu & Bài viết đã đăng (${filteredResources.length + filteredTheory.length})`}
                </h2>
              </div>

              {filteredResources.length === 0 && filteredTheory.length === 0 ? (
                <div className="sim-empty-content">
                  {isEn ? (
                    <>
                      You haven't posted any lesson plans or resources yet. Click{" "}
                      <strong>“+ Contribute Resource”</strong> above to share your first teaching
                      material!
                    </>
                  ) : (
                    <>
                      Thầy cô chưa đăng tài liệu hoặc giáo án nào. Hãy bấm{" "}
                      <strong>“+ Đóng góp tài liệu”</strong> phía trên để chia sẻ bài đầu tiên!
                    </>
                  )}
                </div>
              ) : (
                <div style={{ display: "grid", gap: "12px" }}>
                  {filteredResources.map((item) => {
                    const href = `/tai-lieu/${slugifyTitle(item.title)}`;
                    const displayTitle = pickLocalizedText(lang, item.titleEn, item.title);
                    const displayDesc = pickLocalizedText(
                      lang,
                      item.descriptionEn,
                      item.description,
                    );
                    const isPending = item.status === "pending";

                    return (
                      <article
                        key={item.id}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "92px 1fr auto",
                          alignItems: "center",
                          gap: "16px",
                          padding: "14px",
                          borderRadius: "14px",
                          border: "1px solid var(--line)",
                          background: "#fbfcfa",
                        }}
                      >
                        <a
                          href={href}
                          onClick={(e) => handleLinkClick(e, href)}
                          style={{
                            width: "92px",
                            height: "72px",
                            borderRadius: "10px",
                            overflow: "hidden",
                            display: "block",
                          }}
                        >
                          <SafeImage
                            src={item.image}
                            alt={displayTitle}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        </a>

                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              flexWrap: "wrap",
                              gap: "8px",
                              marginBottom: "4px",
                            }}
                          >
                            <span className="admin-item-tag">
                              {translateTag(item.category, lang)} · {translateTag(item.level, lang)}
                            </span>
                            <span
                              style={{
                                padding: "2px 8px",
                                borderRadius: "99px",
                                fontSize: "10px",
                                fontWeight: 800,
                                background: isPending ? "#fef3c7" : "#dcfce7",
                                color: isPending ? "#b45309" : "#14532d",
                              }}
                            >
                              {isPending
                                ? isEn
                                  ? "⏳ Pending Review"
                                  : "⏳ Đang chờ duyệt"
                                : isEn
                                  ? "✓ Published"
                                  : "✓ Đã xuất bản"}
                            </span>
                            <span style={{ fontSize: "11px", color: "var(--muted)" }}>
                              · {item.publishedAt}
                            </span>
                          </div>

                          <a
                            href={href}
                            onClick={(e) => handleLinkClick(e, href)}
                            style={{
                              display: "inline-block",
                              fontSize: "17px",
                              fontWeight: 700,
                              color: "var(--ink)",
                              textDecoration: "underline",
                              textDecorationColor: "rgba(232, 111, 59, 0.45)",
                              textUnderlineOffset: "3px",
                            }}
                          >
                            {displayTitle}
                          </a>
                          <p
                            style={{
                              fontSize: "13px",
                              color: "var(--muted)",
                              marginTop: "4px",
                              lineHeight: 1.5,
                            }}
                          >
                            {displayDesc}
                          </p>
                        </div>

                        <a
                          href={href}
                          onClick={(e) => handleLinkClick(e, href)}
                          className="text-action"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          {isEn ? "Open page" : "Mở trang"} <Icon name="arrow" size={15} />
                        </a>
                      </article>
                    );
                  })}

                  {filteredTheory.map((mod) => {
                    const href = `/ly-thuyet/${slugifyTitle(mod.title)}`;
                    const displayTitle = pickLocalizedText(lang, mod.titleEn, mod.title);
                    const displayDesc = pickLocalizedText(lang, mod.textEn, mod.text);

                    return (
                      <article
                        key={mod.id}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "92px 1fr auto",
                          alignItems: "center",
                          gap: "16px",
                          padding: "14px",
                          borderRadius: "14px",
                          border: "1px solid var(--line)",
                          background: "#fbfcfa",
                        }}
                      >
                        <a
                          href={href}
                          onClick={(e) => handleLinkClick(e, href)}
                          style={{
                            width: "92px",
                            height: "72px",
                            borderRadius: "10px",
                            overflow: "hidden",
                            display: "block",
                          }}
                        >
                          <SafeImage
                            src={mod.image}
                            alt={displayTitle}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        </a>

                        <div style={{ minWidth: 0 }}>
                          <span className="admin-item-tag">
                            {translateTag(mod.label, lang)} · {mod.publishedAt}
                          </span>
                          <br />
                          <a
                            href={href}
                            onClick={(e) => handleLinkClick(e, href)}
                            style={{
                              display: "inline-block",
                              fontSize: "17px",
                              fontWeight: 700,
                              color: "var(--ink)",
                              textDecoration: "underline",
                              textDecorationColor: "rgba(232, 111, 59, 0.45)",
                              textUnderlineOffset: "3px",
                            }}
                          >
                            {displayTitle}
                          </a>
                          <p
                            style={{
                              fontSize: "13px",
                              color: "var(--muted)",
                              marginTop: "4px",
                              lineHeight: 1.5,
                            }}
                          >
                            {displayDesc}
                          </p>
                        </div>

                        <a
                          href={href}
                          onClick={(e) => handleLinkClick(e, href)}
                          className="text-action"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          {isEn ? "Open module" : "Đọc module"} <Icon name="arrow" size={15} />
                        </a>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* 2. Chủ đề Diễn đàn đã đăng */}
          {showThreadsBlock && (
            <section
              style={{
                padding: "24px 26px",
                borderRadius: "20px",
                background: "white",
                border: "1px solid var(--line)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "16px",
                  paddingBottom: "12px",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <h2 style={{ fontSize: "20px", fontWeight: 700 }}>
                  {isEn
                    ? `💬 Forum Discussions I Started (${filteredThreads.length})`
                    : `💬 Chủ đề Diễn đàn đã đăng (${filteredThreads.length})`}
                </h2>
              </div>

              {filteredThreads.length === 0 ? (
                <div className="sim-empty-content">
                  {isEn
                    ? "You haven't started any discussion topics on the forum yet."
                    : "Thầy cô chưa tạo chủ đề thảo luận nào trên diễn đàn."}
                </div>
              ) : (
                <div style={{ display: "grid", gap: "12px" }}>
                  {filteredThreads.map((thread) => {
                    const href = `/dien-dan?thread=${encodeURIComponent(thread.id)}`;
                    const displayTitle = pickLocalizedText(lang, thread.titleEn, thread.title);
                    const displayContent = pickLocalizedText(
                      lang,
                      thread.contentEn,
                      thread.content,
                    );

                    return (
                      <article
                        key={thread.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "16px",
                          flexWrap: "wrap",
                          padding: "16px 18px",
                          borderRadius: "14px",
                          border: "1px solid var(--line)",
                          background: "#fbfcfa",
                        }}
                      >
                        <div style={{ flex: 1, minWidth: "240px" }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              marginBottom: "4px",
                            }}
                          >
                            <span className="admin-item-tag">
                              #{translateTag(thread.category, lang)}
                            </span>
                            <span style={{ fontSize: "11px", color: "var(--muted)" }}>
                              ▲ {thread.upvotes ?? 0} Upvote · {thread.comments.length}{" "}
                              {isEn ? "replies" : "bình luận"} · {thread.createdAt}
                            </span>
                          </div>

                          <a
                            href={href}
                            onClick={(e) => handleLinkClick(e, href)}
                            style={{
                              display: "inline-block",
                              fontSize: "17px",
                              fontWeight: 700,
                              color: "var(--ink)",
                              textDecoration: "underline",
                              textDecorationColor: "rgba(232, 111, 59, 0.45)",
                              textUnderlineOffset: "3px",
                            }}
                          >
                            {displayTitle}
                          </a>

                          <p
                            style={{
                              fontSize: "13px",
                              color: "var(--muted)",
                              marginTop: "5px",
                              lineHeight: 1.5,
                            }}
                          >
                            {displayContent.slice(0, 180)}
                            {displayContent.length > 180 ? "..." : ""}
                          </p>
                        </div>

                        <a
                          href={href}
                          onClick={(e) => handleLinkClick(e, href)}
                          className="text-action"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          {isEn ? "View thread" : "Xem thảo luận"} <Icon name="arrow" size={15} />
                        </a>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* 3. Các bình luận đã từng comment (kèm hyperlink tới đúng cuộc thảo luận & bình luận) */}
          {showCommentsBlock && (
            <section
              style={{
                padding: "24px 26px",
                borderRadius: "20px",
                background: "white",
                border: "1px solid var(--line)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "16px",
                  paddingBottom: "12px",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <h2 style={{ fontSize: "20px", fontWeight: 700 }}>
                  {isEn
                    ? `🗨️ My Forum Comments & Replies (${filteredComments.length})`
                    : `🗨️ Các bình luận đã tham gia (${filteredComments.length})`}
                </h2>
              </div>

              {filteredComments.length === 0 ? (
                <div className="sim-empty-content">
                  {isEn
                    ? "You haven't posted any comments on the forum yet."
                    : "Thầy cô chưa bình luận trong chủ đề thảo luận nào."}
                </div>
              ) : (
                <div style={{ display: "grid", gap: "12px" }}>
                  {filteredComments.map(({ comment, thread }) => {
                    const commentHref = `/dien-dan?thread=${encodeURIComponent(thread.id)}&comment=${encodeURIComponent(comment.id)}`;
                    const threadHref = `/dien-dan?thread=${encodeURIComponent(thread.id)}`;
                    const displayComment = pickLocalizedText(
                      lang,
                      comment.contentEn,
                      comment.content,
                    );
                    const displayThreadTitle = pickLocalizedText(
                      lang,
                      thread.titleEn,
                      thread.title,
                    );

                    return (
                      <article
                        key={`${thread.id}-${comment.id}`}
                        style={{
                          padding: "16px 18px",
                          borderRadius: "14px",
                          border: "1px solid var(--line)",
                          background: "#fbfcfa",
                          display: "grid",
                          gap: "8px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: "8px",
                            fontSize: "12px",
                            color: "var(--muted)",
                          }}
                        >
                          <span>
                            {isEn ? "Commented on: " : "Bình luận trong bài: "}
                            <a
                              href={threadHref}
                              onClick={(e) => handleLinkClick(e, threadHref)}
                              style={{
                                fontWeight: 700,
                                color: "var(--green)",
                                textDecoration: "underline",
                              }}
                            >
                              {displayThreadTitle}
                            </a>
                          </span>

                          <span>
                            ▲ {comment.upvotes ?? 0} Upvote · {comment.createdAt}
                          </span>
                        </div>

                        <a
                          href={commentHref}
                          onClick={(e) => handleLinkClick(e, commentHref)}
                          style={{
                            display: "block",
                            padding: "12px 14px",
                            borderRadius: "10px",
                            background: "white",
                            border: "1px solid #e6ece8",
                            color: "var(--ink)",
                            fontSize: "14px",
                            lineHeight: 1.6,
                          }}
                        >
                          “{displayComment}”
                        </a>

                        <div style={{ display: "flex", justifyContent: "flex-end" }}>
                          <a
                            href={commentHref}
                            onClick={(e) => handleLinkClick(e, commentHref)}
                            className="text-action"
                          >
                            {isEn ? "Jump to comment" : "Đi tới bình luận"}{" "}
                            <Icon name="arrow" size={15} />
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* 4. Tài liệu đã lưu */}
          {showSavedBlock && (
            <section
              style={{
                padding: "24px 26px",
                borderRadius: "20px",
                background: "white",
                border: "1px solid var(--line)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "16px",
                  paddingBottom: "12px",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <h2 style={{ fontSize: "20px", fontWeight: 700 }}>
                  {isEn
                    ? `❤️ Saved Resources (${filteredSaved.length})`
                    : `❤️ Tài liệu đã lưu (${filteredSaved.length})`}
                </h2>
              </div>

              {filteredSaved.length === 0 ? (
                <div className="sim-empty-content">
                  {isEn
                    ? "You haven't bookmarked any resources yet."
                    : "Thầy cô chưa lưu tài liệu nào."}
                </div>
              ) : (
                <div style={{ display: "grid", gap: "12px" }}>
                  {filteredSaved.map((item) => {
                    const href = `/tai-lieu/${slugifyTitle(item.title)}`;
                    const displayTitle = pickLocalizedText(lang, item.titleEn, item.title);
                    const displayDesc = pickLocalizedText(
                      lang,
                      item.descriptionEn,
                      item.description,
                    );

                    return (
                      <article
                        key={item.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "16px",
                          padding: "14px 16px",
                          borderRadius: "14px",
                          border: "1px solid var(--line)",
                          background: "#fbfcfa",
                        }}
                      >
                        <div>
                          <span className="admin-item-tag">
                            {translateTag(item.category, lang)} · {item.author}
                          </span>
                          <br />
                          <a
                            href={href}
                            onClick={(e) => handleLinkClick(e, href)}
                            style={{
                              fontSize: "16px",
                              fontWeight: 700,
                              color: "var(--ink)",
                              textDecoration: "underline",
                            }}
                          >
                            {displayTitle}
                          </a>
                          <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "4px" }}>
                            {displayDesc}
                          </p>
                        </div>
                        <a
                          href={href}
                          onClick={(e) => handleLinkClick(e, href)}
                          className="text-action"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          {isEn ? "Open" : "Mở bài"} <Icon name="arrow" size={15} />
                        </a>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}