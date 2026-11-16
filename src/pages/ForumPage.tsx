import { useMemo, useState } from "react";
import { AppButton } from "../components/AppButton";
import { Icon } from "../components/Icon";
import { MemberHoverCard } from "../components/MemberHoverCard";
import { pickLocalizedText, translateTag, useLanguage } from "../contexts/LanguageContext";
import { forumCategories } from "../data/mockData";
import { Discussion } from "../types";

type TimeRange = "all" | "day" | "week" | "month";

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;
const MONTH_MS = 30 * DAY_MS;

function estimateThreadAgeMs(thread: Discussion): number {
  const raw = (thread.createdAt || "").trim().toLowerCase();

  if (raw === "vừa xong" || raw === "just now") {
    return thread.createdAtMs ? Math.max(0, Date.now() - thread.createdAtMs) : 60 * 1000;
  }

  const minMatch = raw.match(/(\d+)\s*(?:phút|min)/i);
  if (minMatch) return parseInt(minMatch[1], 10) * 60 * 1000;

  const hourMatch = raw.match(/(\d+)\s*(?:giờ|hour|hr)/i);
  if (hourMatch) return parseInt(hourMatch[1], 10) * 60 * 60 * 1000;

  if (raw.includes("hôm qua") || raw.includes("yesterday")) {
    return 26 * 60 * 60 * 1000;
  }

  const dayMatch = raw.match(/(\d+)\s*(?:ngày|day)/i);
  if (dayMatch) return parseInt(dayMatch[1], 10) * DAY_MS;

  const weekMatch = raw.match(/(\d+)\s*(?:tuần|week)/i);
  if (weekMatch) return parseInt(weekMatch[1], 10) * WEEK_MS;

  const monthMatch = raw.match(/(\d+)\s*(?:tháng|month)/i);
  if (monthMatch) return parseInt(monthMatch[1], 10) * MONTH_MS;

  const dateMatch = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dateMatch) {
    const parsed = new Date(
      Number(dateMatch[3]),
      Number(dateMatch[2]) - 1,
      Number(dateMatch[1]),
    ).getTime();
    if (!Number.isNaN(parsed)) {
      return Math.max(0, Date.now() - parsed);
    }
  }

  if (thread.createdAtMs) {
    return Math.max(0, Date.now() - thread.createdAtMs);
  }

  return 0;
}

export function ForumPage({
  user,
  threads,
  onOpenAskModal,
  onOpenThread,
  onToggleUpvoteThread,
  onRequestAuth,
}: {
  user: { name: string; initials: string } | null;
  threads: Discussion[];
  onOpenAskModal: () => void;
  onOpenThread: (thread: Discussion) => void;
  onToggleUpvoteThread: (threadId: string) => void;
  onRequestAuth: () => void;
}) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  const [category, setCategory] = useState("Tất cả thảo luận");
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [query, setQuery] = useState("");

  const timeFilterOptions: Array<{ id: TimeRange; labelEn: string; labelVi: string }> = [
    { id: "all", labelEn: "All Time", labelVi: "Tất cả" },
    { id: "day", labelEn: "Today", labelVi: "Hôm nay" },
    { id: "week", labelEn: "This Week", labelVi: "Tuần này" },
    { id: "month", labelEn: "This Month", labelVi: "Tháng này" },
  ];

  const rankStyles = [
    { badgeClass: "rank-badge-gold", nameClass: "rank-name-gold" },
    { badgeClass: "rank-badge-blue", nameClass: "rank-name-blue" },
    { badgeClass: "rank-badge-orange", nameClass: "rank-name-orange" },
    { badgeClass: "rank-badge-blue", nameClass: "" },
    { badgeClass: "rank-badge-orange", nameClass: "" },
  ];

  const filteredDiscussions = useMemo(() => {
    const term = query.trim().toLowerCase();

    return threads
      .map((item) => ({
        item,
        ageMs: estimateThreadAgeMs(item),
      }))
      .filter(({ item, ageMs }) => {
        const matchesCategory = category === "Tất cả thảo luận" || item.category === category;

        const matchesTime =
          timeRange === "all" ||
          (timeRange === "day" && ageMs <= DAY_MS) ||
          (timeRange === "week" && ageMs <= WEEK_MS) ||
          (timeRange === "month" && ageMs <= MONTH_MS);

        const haystack = `${item.title} ${item.titleEn || ""} ${item.content} ${
          item.contentEn || ""
        } ${item.author} ${item.category} ${translateTag(item.category, "en")}`.toLowerCase();
        const matchesQuery = !term || haystack.includes(term);

        return matchesCategory && matchesTime && matchesQuery;
      })
      .sort((a, b) => {
        const upDiff = (b.item.upvotes ?? 0) - (a.item.upvotes ?? 0);
        if (upDiff !== 0) return upDiff;
        return a.ageMs - b.ageMs;
      })
      .map(({ item }) => item);
  }, [threads, category, timeRange, query]);

  // Xếp hạng Contributor thực tế: Ưu tiên (Số bài đăng + Số phản hồi) -> Số Upvote
  const leaderboard = useMemo(() => {
    const memberMap = new Map<
      string,
      {
        author: string;
        initials: string;
        color: string;
        postCount: number;
        commentCount: number;
        contributions: number;
        upvotes: number;
      }
    >();

    const ensureMember = (author: string, initials: string, color: string) => {
      const key = author.trim();
      let entry = memberMap.get(key);
      if (!entry) {
        entry = {
          author: key,
          initials,
          color,
          postCount: 0,
          commentCount: 0,
          contributions: 0,
          upvotes: 0,
        };
        memberMap.set(key, entry);
      }
      return entry;
    };

    threads.forEach((thread) => {
      if (thread.author?.trim()) {
        const postAuthor = ensureMember(thread.author, thread.initials, thread.color);
        postAuthor.postCount += 1;
        postAuthor.contributions += 1;
        postAuthor.upvotes += thread.upvotes ?? 0;
      }

      thread.comments.forEach((c) => {
        if (c.author?.trim()) {
          const commentAuthor = ensureMember(c.author, c.initials, c.color);
          commentAuthor.commentCount += 1;
          commentAuthor.contributions += 1;
          commentAuthor.upvotes += c.upvotes ?? 0;
        }
      });
    });

    return Array.from(memberMap.values())
      .sort((a, b) => {
        if (b.contributions !== a.contributions) {
          return b.contributions - a.contributions;
        }
        if (b.upvotes !== a.upvotes) {
          return b.upvotes - a.upvotes;
        }
        return b.postCount - a.postCount;
      })
      .slice(0, 5);
  }, [threads]);

  const handleAskClick = () => {
    if (user) onOpenAskModal();
    else onRequestAuth();
  };

  return (
    <main className="route-page forum-page">
      <section className="forum-header">
        <div>
          <span className="section-kicker">{isEn ? "Connect & Share" : "Kết nối & sẻ chia"}</span>
          <h1>{isEn ? "Teacher Discussion Forum" : "Diễn đàn thảo luận"}</h1>
          <p>
            {isEn
              ? "A supportive space where every teaching question gets practical peer answers."
              : "Nơi mọi câu hỏi nghề nghiệp đều được lắng nghe và giải đáp từ cộng đồng."}
          </p>
        </div>
        <form className="route-search forum-search" onSubmit={(event) => event.preventDefault()}>
          <Icon name="search" size={20} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={isEn ? "Search discussions" : "Tìm thảo luận"}
            placeholder={
              isEn ? "Search discussions, questions..." : "Tìm kiếm thảo luận, câu hỏi..."
            }
          />
        </form>
      </section>

      <section className="forum-layout">
        <aside className="forum-sidebar">
          <h2>{isEn ? "Categories" : "Danh mục"}</h2>
          {forumCategories.map((item) => (
            <AppButton
              key={item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              <span>{translateTag(item, lang)}</span>
              <Icon name="chevron" size={15} />
            </AppButton>
          ))}
          <AppButton className="join-button ask-button" onClick={handleAskClick}>
            {isEn ? "Ask a Question" : "Đặt câu hỏi"} <Icon name="arrow" size={16} />
          </AppButton>
        </aside>

        <div className="thread-list">
          <div
            className="thread-list-heading"
            style={{
              flexWrap: "wrap",
              gap: "12px",
              paddingBottom: "14px",
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
              <h2 style={{ padding: 0 }}>
                {isEn ? "Top Upvoted Discussions" : "Thảo luận nổi bật (Top Upvote)"}
              </h2>
              <span>
                {filteredDiscussions.length} {isEn ? "topics" : "chủ đề"}
              </span>
            </div>

            <div
              role="group"
              aria-label={isEn ? "Filter by time" : "Lọc theo thời gian"}
              style={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "6px",
              }}
            >
              {timeFilterOptions.map((opt) => {
                const active = timeRange === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTimeRange(opt.id)}
                    style={{
                      padding: "5px 11px",
                      borderRadius: "99px",
                      fontSize: "11px",
                      fontWeight: 700,
                      border: active ? "1px solid var(--orange)" : "1px solid var(--line)",
                      background: active ? "var(--orange)" : "var(--cream)",
                      color: active ? "white" : "#53665f",
                      transition: "0.15s ease",
                    }}
                  >
                    {isEn ? opt.labelEn : opt.labelVi}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredDiscussions.length > 0 ? (
            filteredDiscussions.map((item) => {
              const isUpvoted = user ? (item.upvotedBy ?? []).includes(user.name) : false;
              const displayTitle = pickLocalizedText(lang, item.titleEn, item.title);

              return (
                <article
                  className="thread-card reddit-thread-row"
                  key={item.id}
                  onClick={() => onOpenThread(item)}
                  style={{ cursor: "pointer" }}
                >
                  <button
                    type="button"
                    className={`thread-upvote-col ${isUpvoted ? "active" : ""}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (user) onToggleUpvoteThread(item.id);
                      else onRequestAuth();
                    }}
                    title={isEn ? "Upvote discussion" : "Upvote thảo luận"}
                  >
                    <span>▲</span>
                    <strong>{item.upvotes ?? 0}</strong>
                  </button>

                  <div>
                    <span className="thread-category">#{translateTag(item.category, lang)}</span>
                    <h3>{displayTitle}</h3>
                    <div className="thread-author-line">
                      <span
                        className={`avatar ${item.color}`}
                        style={{ width: "22px", height: "22px", fontSize: "9px" }}
                      >
                        {item.initials}
                      </span>
                      <MemberHoverCard
                        author={item.author}
                        initials={item.initials}
                        color={item.color}
                        threads={threads}
                        onSelectThread={onOpenThread}
                      />
                      <span>· {item.createdAt}</span>
                    </div>
                  </div>

                  <span className="comment-count">
                    <strong>{item.comments.length}</strong>
                    {isEn ? "replies" : "bình luận"}
                  </span>
                </article>
              );
            })
          ) : (
            <div style={{ padding: "48px 20px", textAlign: "center", color: "var(--muted)" }}>
              {isEn
                ? "No discussions found for this category and time range."
                : "Chưa có bài thảo luận nào phù hợp trong khoảng thời gian này."}
            </div>
          )}
        </div>

        <aside className="forum-right">
          <div className="leaderboard leaderboard-vibrant">
            <div className="leaderboard-head">
              <h2>{isEn ? "Top Contributors" : "Thành viên tích cực"}</h2>
              <span>{isEn ? "Hover for profile" : "Rê chuột xem hồ sơ"}</span>
            </div>
            {leaderboard.map((member, index) => {
              const style = rankStyles[index] || rankStyles[2];
              return (
                <div className={`leaderboard-row rank-row-${index + 1}`} key={member.author}>
                  <strong className={`rank-badge ${style.badgeClass}`}>0{index + 1}</strong>
                  <span className={`avatar ${member.color}`}>{member.initials}</span>
                  <div className="leaderboard-member-info">
                    <MemberHoverCard
                      author={member.author}
                      initials={member.initials}
                      color={member.color}
                      threads={threads}
                      nameClassName={style.nameClass}
                      align="right"
                      onSelectThread={onOpenThread}
                    />
                    <small>
                      {isEn
                        ? `${member.contributions} posts & replies · ▲ ${member.upvotes}`
                        : `${member.contributions} bài & phản hồi · ▲ ${member.upvotes}`}
                    </small>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rules-box">
            <Icon name="heart" size={23} />
            <h3>{isEn ? "Collegial Dialogue" : "Trao đổi tử tế"}</h3>
            <p>
              {isEn
                ? "Respect diverse teaching contexts, cite pedagogical sources, and upvote helpful peer replies."
                : "Tôn trọng khác biệt, chia sẻ có nguồn và nhấn Upvote cho những bình luận giải đáp hữu ích."}
            </p>
          </div>
        </aside>
      </section>
    </main>
  );
}