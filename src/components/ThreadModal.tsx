import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { pickLocalizedText, translateTag, useLanguage } from "../contexts/LanguageContext";
import { Discussion } from "../types";
import { AppButton } from "./AppButton";
import { Icon } from "./Icon";
import { MemberHoverCard } from "./MemberHoverCard";

export function ThreadModal({
  user,
  thread,
  allThreads,
  highlightCommentId = null,
  onClose,
  onAddComment,
  onToggleUpvoteThread,
  onToggleUpvoteComment,
  onSelectThread,
  onOpenAuth,
}: {
  user: { name: string; initials: string } | null;
  thread: Discussion | null;
  allThreads: Discussion[];
  highlightCommentId?: string | null;
  onClose: () => void;
  onAddComment: (threadId: string, content: string) => void;
  onToggleUpvoteThread: (threadId: string) => void;
  onToggleUpvoteComment: (threadId: string, commentId: string) => void;
  onSelectThread: (thread: Discussion) => void;
  onOpenAuth: () => void;
}) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  const [comment, setComment] = useState("");
  const commentRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!thread) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [thread, onClose]);

  useEffect(() => {
    if (!thread || !highlightCommentId) return;
    const timer = window.setTimeout(() => {
      const targetEl = commentRefs.current[highlightCommentId];
      targetEl?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [thread, highlightCommentId]);

  const sortedComments = useMemo(() => {
    if (!thread) return [];
    return [...thread.comments].sort((a, b) => (b.upvotes ?? 0) - (a.upvotes ?? 0));
  }, [thread]);

  if (!thread) return null;

  const isThreadUpvoted = user ? (thread.upvotedBy ?? []).includes(user.name) : false;
  const displayTitle = pickLocalizedText(lang, thread.titleEn, thread.title);
  const displayContent = pickLocalizedText(lang, thread.contentEn, thread.content);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!comment.trim()) return;
    onAddComment(thread.id, comment.trim());
    setComment("");
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="resource-modal thread-modal-box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="thread-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="thread-modal-head">
          <AppButton className="modal-close" onClick={onClose} ariaLabel={isEn ? "Close" : "Đóng"}>
            <Icon name="close" size={21} />
          </AppButton>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
            <span className="thread-badge-pill">#{translateTag(thread.category, lang)}</span>
            <button
              type="button"
              className={`upvote-pill ${isThreadUpvoted ? "active" : ""}`}
              onClick={() => (user ? onToggleUpvoteThread(thread.id) : onOpenAuth())}
              title={isEn ? "Upvote this topic" : "Upvote chủ đề này"}
            >
              <span>▲</span>
              <strong>{thread.upvotes ?? 0}</strong>
              <span>Upvote</span>
            </button>
          </div>

          <h2 id="thread-modal-title">{displayTitle}</h2>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span className={`avatar ${thread.color}`}>{thread.initials}</span>
            <div>
              <MemberHoverCard
                author={thread.author}
                initials={thread.initials}
                color={thread.color}
                threads={allThreads}
                onSelectThread={onSelectThread}
              />
              <span style={{ display: "block", color: "var(--muted)", fontSize: "12px" }}>
                {isEn ? `Posted ${thread.createdAt}` : `Đăng ${thread.createdAt}`}
              </span>
            </div>
          </div>

          <p className="thread-modal-body">{displayContent}</p>
        </div>

        <div className="thread-comments-area">
          <div className="comments-area-header">
            <h3>
              {isEn
                ? `Replies (${sortedComments.length})`
                : `Bình luận (${sortedComments.length})`}
            </h3>
            <span>
              {isEn ? "Sorted by: Most Helpful (Upvote)" : "Sắp xếp theo: Hữu ích nhất (Upvote)"}
            </span>
          </div>

          {sortedComments.length === 0 ? (
            <p
              style={{
                color: "var(--muted)",
                fontSize: "14px",
                textAlign: "center",
                padding: "22px 0",
              }}
            >
              {isEn
                ? "No replies yet. Be the first to share your classroom experience!"
                : "Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ kinh nghiệm!"}
            </p>
          ) : (
            <div className="comment-stack">
              {sortedComments.map((item, index) => {
                const upvotes = item.upvotes ?? 0;
                const isUpvoted = user ? (item.upvotedBy ?? []).includes(user.name) : false;
                const isTopHelpful = index === 0 && upvotes > 0;
                const isHighlighted = highlightCommentId === item.id;
                const displayReply = pickLocalizedText(lang, item.contentEn, item.content);

                return (
                  <div
                    key={item.id}
                    ref={(el) => {
                      commentRefs.current[item.id] = el;
                    }}
                    className={`reddit-comment-card ${isTopHelpful ? "top-helpful" : ""}`}
                    style={
                      isHighlighted
                        ? {
                            borderColor: "var(--orange)",
                            boxShadow: "0 0 0 3px rgba(232, 111, 59, 0.16)",
                          }
                        : undefined
                    }
                  >
                    <button
                      type="button"
                      className={`comment-upvote-box ${isUpvoted ? "active" : ""}`}
                      onClick={() =>
                        user ? onToggleUpvoteComment(thread.id, item.id) : onOpenAuth()
                      }
                      title={
                        isEn
                          ? "Upvote to highlight helpful replies"
                          : "Bấm Upvote để đẩy bình luận hay lên đầu"
                      }
                    >
                      <span className="upvote-arrow">▲</span>
                      <strong>{upvotes}</strong>
                    </button>

                    <div className="comment-main-content">
                      <div className="comment-meta-row">
                        <span
                          className={`avatar ${item.color}`}
                          style={{ width: "28px", height: "28px" }}
                        >
                          {item.initials}
                        </span>
                        <MemberHoverCard
                          author={item.author}
                          initials={item.initials}
                          color={item.color}
                          threads={allThreads}
                          onSelectThread={onSelectThread}
                        />
                        {isTopHelpful && (
                          <span className="top-comment-badge">
                            {isEn ? "★ Most Helpful" : "★ Top hữu ích"}
                          </span>
                        )}
                        <span className="comment-time">{item.createdAt}</span>
                      </div>
                      <p>{displayReply}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="thread-reply-bar">
          {user ? (
            <form
              onSubmit={handleSubmit}
              style={{ display: "flex", alignItems: "center", gap: "12px" }}
            >
              <span className="avatar avatar-mint">{user.initials}</span>
              <input
                type="text"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder={
                  isEn
                    ? "Write a reply to share your teaching experience..."
                    : "Viết bình luận chia sẻ kinh nghiệm..."
                }
                aria-label={isEn ? "Reply content" : "Nội dung bình luận"}
                style={{
                  flex: 1,
                  padding: "10px 16px",
                  border: "1px solid var(--line)",
                  borderRadius: "99px",
                  fontSize: "14px",
                }}
              />
              <AppButton type="submit" className="join-button">
                {isEn ? "Post" : "Gửi"}
              </AppButton>
            </form>
          ) : (
            <div style={{ textAlign: "center", color: "var(--muted)", fontSize: "14px" }}>
              {isEn ? "Please " : "Vui lòng "}
              <button
                type="button"
                style={{ color: "var(--orange)", fontWeight: 700, textDecoration: "underline" }}
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
              >
                {isEn ? "Sign In" : "Đăng nhập"}
              </button>
              {isEn
                ? " to join the discussion and upvote replies."
                : " để tham gia bình luận và Upvote."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}