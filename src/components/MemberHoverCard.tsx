import { useMemo, useRef, useState } from "react";
import { pickLocalizedText, useLanguage } from "../contexts/LanguageContext";
import { memberProfiles } from "../data/mockData";
import { Discussion } from "../types";

export function MemberHoverCard({
  author,
  initials,
  color,
  threads,
  nameClassName = "",
  align = "left",
  onSelectThread,
}: {
  author: string;
  initials: string;
  color: string;
  threads: Discussion[];
  nameClassName?: string;
  align?: "left" | "right";
  onSelectThread?: (thread: Discussion) => void;
}) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  const [open, setOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);

  const handleMouseEnter = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimer.current = window.setTimeout(() => {
      setOpen(false);
    }, 180);
  };

  const activity = useMemo(() => {
    const writtenPosts = threads.filter((t) => t.author === author);
    const writtenComments: {
      commentId: string;
      content: string;
      contentEn?: string;
      upvotes: number;
      thread: Discussion;
    }[] = [];

    let totalUpvotes = 0;

    threads.forEach((t) => {
      if (t.author === author) {
        totalUpvotes += t.upvotes ?? 0;
      }
      t.comments.forEach((c) => {
        if (c.author === author) {
          totalUpvotes += c.upvotes ?? 0;
          writtenComments.push({
            commentId: c.id,
            content: c.content,
            contentEn: c.contentEn,
            upvotes: c.upvotes ?? 0,
            thread: t,
          });
        }
      });
    });

    const profile = memberProfiles[author] || {
      role: isEn ? "ELT Community Educator" : "Thành viên cộng đồng ELT",
      school: isEn ? "English Language Teacher" : "Giáo viên Tiếng Anh",
      bio: isEn
        ? "Actively sharing classroom experiences, lesson ideas, and peer support across the ELT community."
        : "Tích cực chia sẻ kinh nghiệm giảng dạy và học liệu mở cùng đồng nghiệp.",
    };

    return { writtenPosts, writtenComments, totalUpvotes, profile };
  }, [author, threads, isEn]);

  return (
    <span
      className="member-hover-wrap"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={(event) => event.stopPropagation()}
    >
      <span className={`member-trigger-name ${nameClassName}`}>{author}</span>

      {open && (
        <div
          className={`member-popover ${align === "right" ? "align-right" : ""}`}
          role="tooltip"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <div className="member-popover-head">
            <span className={`avatar ${color}`}>{initials}</span>
            <div>
              <strong>{author}</strong>
              <span className="member-role-tag">{activity.profile.role}</span>
              <small>{activity.profile.school}</small>
            </div>
          </div>

          <p className="member-bio">{activity.profile.bio}</p>

          <div className="member-stats-row">
            <div>
              <strong>{activity.writtenPosts.length}</strong>
              <span>{isEn ? "Posts" : "Bài viết"}</span>
            </div>
            <div>
              <strong>{activity.writtenComments.length}</strong>
              <span>{isEn ? "Replies" : "Bình luận"}</span>
            </div>
            <div>
              <strong>{activity.totalUpvotes}</strong>
              <span>{isEn ? "Upvotes" : "Upvote"}</span>
            </div>
          </div>

          <div className="member-history">
            <div className="member-history-group">
              <h4>
                {isEn
                  ? `Topics Started (${activity.writtenPosts.length})`
                  : `Bài đã viết (${activity.writtenPosts.length})`}
              </h4>
              {activity.writtenPosts.length > 0 ? (
                <ul>
                  {activity.writtenPosts.slice(0, 2).map((post) => {
                    const postTitle = pickLocalizedText(lang, post.titleEn, post.title);
                    return (
                      <li key={post.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            onSelectThread?.(post);
                          }}
                        >
                          • {postTitle}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="member-empty-note">
                  {isEn ? "No topics started yet." : "Chưa đăng chủ đề mới."}
                </p>
              )}
            </div>

            <div className="member-history-group">
              <h4>
                {isEn
                  ? `Recent Replies (${activity.writtenComments.length})`
                  : `Bình luận gần đây (${activity.writtenComments.length})`}
              </h4>
              {activity.writtenComments.length > 0 ? (
                <ul>
                  {activity.writtenComments.slice(0, 2).map((item) => {
                    const replyText = pickLocalizedText(lang, item.contentEn, item.content);
                    const threadTitle = pickLocalizedText(
                      lang,
                      item.thread.titleEn,
                      item.thread.title,
                    );
                    return (
                      <li key={item.commentId}>
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            onSelectThread?.(item.thread);
                          }}
                        >
                          “{replyText.slice(0, 58)}
                          {replyText.length > 58 ? "..." : ""}”
                          <small>
                            {isEn ? `in: ${threadTitle}` : `trong: ${threadTitle}`}
                          </small>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="member-empty-note">
                  {isEn ? "No replies posted yet." : "Chưa có bình luận nào."}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </span>
  );
}