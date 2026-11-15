import { pickLocalizedText, translateTag, useLanguage } from "../contexts/LanguageContext";
import { Resource } from "../types";
import { AppButton } from "./AppButton";
import { Icon } from "./Icon";
import { SafeImage } from "./SafeImage";

export function ResourceCard({
  item,
  onOpen,
  saved,
  onSave,
}: {
  item: Resource;
  onOpen: () => void;
  saved: boolean;
  onSave: () => void;
}) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  const displayTitle = pickLocalizedText(lang, item.titleEn, item.title);
  const displayDesc = pickLocalizedText(lang, item.descriptionEn, item.description);
  const displayDownloads =
    item.downloadCount !== undefined ? String(item.downloadCount) : item.downloads;

  return (
    <article className="resource-card">
      <div className="card-image-wrap" style={{ position: "relative" }}>
        <SafeImage src={item.image} alt={displayTitle} className="card-image" />
        <span className="category-tag">{translateTag(item.category, lang)}</span>
        <AppButton
          className={`save-button ${saved ? "saved" : ""}`}
          onClick={onSave}
          ariaLabel={
            saved
              ? isEn
                ? "Remove from saved"
                : "Bỏ lưu tài liệu"
              : isEn
                ? "Save resource"
                : "Lưu tài liệu"
          }
        >
          <Icon name="heart" size={18} />
        </AppButton>
      </div>
      <div className="card-body">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "8px",
          }}
        >
          <span className="level-label">{translateTag(item.level, lang)}</span>
          {item.attachmentUrl && (
            <span className="card-file-pill">
              {isEn ? "📎 Source file" : "📎 Có file gốc"}
            </span>
          )}
        </div>
        <h3>{displayTitle}</h3>
        <p>{displayDesc}</p>
        <div className="card-meta">
          <div className="author">
            <span className={`avatar ${item.color}`}>{item.initials}</span>
            <span>
              <small>{isEn ? "Shared by" : "Chia sẻ bởi"}</small>
              <strong>{item.author}</strong>
            </span>
          </div>
          <span className="download-count">
            <Icon name="download" size={16} /> {displayDownloads}
          </span>
        </div>
        <AppButton className="detail-button" onClick={onOpen}>
          {isEn ? "View details" : "Xem chi tiết"} <Icon name="arrow" size={17} />
        </AppButton>
      </div>
    </article>
  );
}