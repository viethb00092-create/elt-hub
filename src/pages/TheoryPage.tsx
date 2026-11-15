import { useMemo, useState } from "react";
import { AppButton } from "../components/AppButton";
import { Icon } from "../components/Icon";
import { pickLocalizedText, translateTag, useLanguage } from "../contexts/LanguageContext";
import { theoryFilters } from "../data/mockData";
import { TheoryModule } from "../types";

export function TheoryPage({
  modules: allModules,
  onOpenModule,
}: {
  modules: TheoryModule[];
  onOpenModule: (module: TheoryModule) => void;
}) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  const [filter, setFilter] = useState("Tất cả");
  const [query, setQuery] = useState("");

  const modules = useMemo(() => {
    const term = query.trim().toLowerCase();
    return allModules.filter((item) => {
      const matchesFilter = filter === "Tất cả" || item.label === filter;
      const haystack = `${item.title} ${item.titleEn || ""} ${item.label} ${translateTag(
        item.label,
        "en",
      )} ${item.text} ${item.textEn || ""}`.toLowerCase();
      const matchesQuery = !term || haystack.includes(term);
      return matchesFilter && matchesQuery;
    });
  }, [allModules, filter, query]);

  return (
    <main className="route-page">
      <section className="route-hero theory-hero">
        <div className="route-hero-inner">
          <span className="section-kicker">{isEn ? "Knowledge Library" : "Thư viện kiến thức"}</span>
          <h1>
            {isEn
              ? "ELT Theory & Teaching Methodologies"
              : "Kiến thức & phương pháp giảng dạy ELT"}
          </h1>
          <p>
            {isEn
              ? "Research-grounded pedagogical frameworks made clear and actionable for every classroom decision."
              : "Nền tảng học thuật trực quan, dễ ứng dụng để thầy cô tự tin hơn trong mỗi quyết định sư phạm."}
          </p>
          <form className="route-search" onSubmit={(event) => event.preventDefault()}>
            <Icon name="search" size={20} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label={isEn ? "Search methodologies" : "Tìm phương pháp"}
              placeholder={
                isEn
                  ? "Search methodologies, e.g. PPP, TBLT, CLT..."
                  : "Tìm phương pháp, ví dụ: PPP, TBLT..."
              }
            />
            <AppButton type="submit" className="join-button">
              {isEn ? "Search" : "Tìm phương pháp"}
            </AppButton>
          </form>
        </div>
      </section>
      <section className="route-content">
        <div className="filter-bar route-filters">
          {theoryFilters.map((item) => (
            <AppButton
              key={item}
              className={`filter-chip ${filter === item ? "active" : ""}`}
              onClick={() => setFilter(item)}
            >
              {translateTag(item, lang)}
            </AppButton>
          ))}
        </div>
        <div className="route-title-row">
          <div>
            <span className="section-kicker">{isEn ? "Browse by Topic" : "Học theo chủ đề"}</span>
            <h2>{isEn ? "ELT Knowledge Modules" : "Danh sách module kiến thức"}</h2>
          </div>
          <span>
            {modules.length} {isEn ? "modules" : "module"}
          </span>
        </div>
        <div className="module-grid">
          {modules.map((module) => {
            const displayTitle = pickLocalizedText(lang, module.titleEn, module.title);
            const displayText = pickLocalizedText(lang, module.textEn, module.text);

            return (
              <article className="module-card" key={module.id}>
                <img src={module.image} alt={displayTitle} />
                <div>
                  <span>{translateTag(module.label, lang)}</span>
                  <h3>{displayTitle}</h3>
                  <p>{displayText}</p>
                  <AppButton className="text-action" onClick={() => onOpenModule(module)}>
                    {isEn ? "Read module" : "Đọc module"} <Icon name="arrow" size={17} />
                  </AppButton>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}