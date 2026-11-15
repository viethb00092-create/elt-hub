import { FormEvent, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AppButton } from "../components/AppButton";
import { Icon } from "../components/Icon";
import { ResourceCard } from "../components/ResourceCard";
import { SearchBox } from "../components/SearchBox";
import { translateTag, useLanguage } from "../contexts/LanguageContext";
import { Resource, User } from "../types";

const homeFilters = ["Tất cả", "Đã lưu", "Tài liệu", "Kinh nghiệm", "Công cụ", "Kids", "Teens"];

export function HomePage({
  user = null,
  resources,
  loading = false,
  onSelectResource,
  savedIds,
  onToggleSaved,
  onOpenAuth,
  onOpenContribute,
  onNavigateForum,
}: {
  user?: User | null;
  resources: Resource[];
  loading?: boolean;
  onSelectResource: (item: Resource) => void;
  savedIds: string[];
  onToggleSaved: (id: string) => void;
  onOpenAuth: () => void;
  onOpenContribute: () => void;
  onNavigateForum?: () => void;
}) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeFilter, setActiveFilter] = useState("Tất cả");
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  useEffect(() => {
    if (searchParams.get("filter") === "saved") {
      setActiveFilter("Đã lưu");
      setAppliedSearch("");
      setSearch("");
      searchParams.delete("filter");
      setSearchParams(searchParams, { replace: true });
      window.setTimeout(() => {
        document.querySelector("#resources")?.scrollIntoView({ behavior: "smooth" });
      }, 80);
    }
  }, [searchParams, setSearchParams]);

  const approvedResources = useMemo(
    () => resources.filter((item) => item.status !== "pending"),
    [resources],
  );

  const filtered = useMemo(() => {
    const term = appliedSearch.trim().toLowerCase();
    return approvedResources.filter((item) => {
      const matchesFilter =
        activeFilter === "Tất cả" ||
        (activeFilter === "Đã lưu" && savedIds.includes(item.id)) ||
        item.category === activeFilter ||
        item.level === activeFilter;

      const haystack = `${item.title} ${item.titleEn || ""} ${item.description} ${
        item.descriptionEn || ""
      } ${item.category} ${translateTag(item.category, "en")} ${item.level}`.toLowerCase();

      const matchesSearch = !term || haystack.includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [approvedResources, activeFilter, appliedSearch, savedIds]);

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    setAppliedSearch(search);
    document.querySelector("#resources")?.scrollIntoView({ behavior: "smooth" });
  }

  function handleResetFilters() {
    setAppliedSearch("");
    setSearch("");
    setActiveFilter("Tất cả");
  }

  return (
    <main>
      <section className="hero">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="eyebrow">
              <Icon name="sparkle" size={17} />{" "}
              {isEn ? "100% Free for Teachers" : "Miễn phí 100% cho giáo viên"}
            </div>
            <h1>
              {isEn ? (
                <>
                  Where teachers find <em>inspiration</em> for every lesson.
                </>
              ) : (
                <>
                  Nơi thầy cô tìm thấy <em>cảm hứng</em> cho mỗi giờ dạy.
                </>
              )}
            </h1>
            <p className="hero-lead">
              {isEn
                ? "A hub of lesson plans, ELT methodologies, and smart classroom tools created by the English language teaching community."
                : "Kho tri thức, tài liệu và công cụ thông minh được tạo nên bởi cộng đồng giáo viên tiếng Anh Việt Nam."}
            </p>
            <SearchBox value={search} setValue={setSearch} onSubmit={handleSearch} />
            <div className="search-hints">
              <span>{isEn ? "Suggested:" : "Gợi ý:"}</span>
              <AppButton
                onClick={() => {
                  setSearch("Warm-up games");
                  setAppliedSearch("game");
                }}
              >
                Warm-up games
              </AppButton>
              <AppButton
                onClick={() => {
                  setSearch("Lesson plan");
                  setAppliedSearch("lesson plan");
                }}
              >
                Lesson plan
              </AppButton>
              <AppButton
                onClick={() => {
                  setSearch("Kids");
                  setAppliedSearch("kids");
                }}
              >
                Kids
              </AppButton>
            </div>
          </div>
          <div className="hero-visual">
            <div className="image-frame">
              <img
                src="https://images.unsplash.com/photo-1577896851231-70ef18881754?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&q=90&w=1200&h=1450"
                alt={
                  isEn
                    ? "Teacher guiding students in the classroom"
                    : "Giáo viên đang hướng dẫn học sinh trong lớp học"
                }
              />
              <div className="photo-credit">
                {isEn
                  ? "Photo: National Cancer Institute / Unsplash"
                  : "Ảnh: National Cancer Institute / Unsplash"}
              </div>
            </div>
            <div className="stat-card stat-teachers">
              <span className="stat-icon">
                <Icon name="users" size={22} />
              </span>
              <span>
                <strong>1,200+</strong>
                <small>{isEn ? "Active Teachers" : "Giáo viên đồng hành"}</small>
              </span>
            </div>
            <div className="stat-card stat-resources">
              <span className="stat-icon">
                <Icon name="book" size={22} />
              </span>
              <span>
                <strong>5,400+</strong>
                <small>{isEn ? "Free Resources" : "Tài liệu miễn phí"}</small>
              </span>
            </div>
            <div className="doodle doodle-arrow">
              <svg viewBox="0 0 70 58" aria-hidden="true">
                <path d="M4 48c23-2 36-15 45-36M38 14l13-4 2 14" />
              </svg>
            </div>
          </div>
        </div>
        <div className="trust-strip">
          <div>
            <Icon name="check" size={17} />
            <span>{isEn ? "Reviewed by educators" : "Kiểm duyệt bởi giáo viên"}</span>
          </div>
          <div>
            <Icon name="check" size={17} />
            <span>{isEn ? "Unlimited free downloads" : "Tải xuống không giới hạn"}</span>
          </div>
          <div>
            <Icon name="check" size={17} />
            <span>{isEn ? "Updated weekly" : "Cập nhật mỗi tuần"}</span>
          </div>
        </div>
      </section>

      <section className="resources-section" id="resources">
        <div className="section-inner">
          <div className="section-heading">
            <div>
              <span className="section-kicker">
                {isEn ? "Community Favorites" : "Được cộng đồng yêu thích"}
              </span>
              <h2>{isEn ? "Featured Resources This Week" : "Tài liệu nổi bật trong tuần"}</h2>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: "12px",
              }}
            >
              <p>
                {isEn
                  ? "Practical, creative teaching materials used and highly rated by ELT educators."
                  : "Những tài nguyên thiết thực, sáng tạo được giáo viên ELT sử dụng và đánh giá cao."}
              </p>
              <AppButton className="join-button" onClick={onOpenContribute}>
                {isEn ? "+ Contribute Resource" : "+ Đóng góp tài liệu"}{" "}
                <Icon name="arrow" size={16} />
              </AppButton>
            </div>
          </div>

          <div className="filter-bar" aria-label={isEn ? "Filter resources" : "Lọc tài liệu"}>
            {homeFilters.map((filter) => (
              <AppButton
                key={filter}
                className={activeFilter === filter ? "filter-chip active" : "filter-chip"}
                onClick={() => setActiveFilter(filter)}
              >
                {filter === "Đã lưu"
                  ? isEn
                    ? `Saved (${savedIds.length})`
                    : `Đã lưu (${savedIds.length})`
                  : translateTag(filter, lang)}
              </AppButton>
            ))}
            <span className="result-count">
              {filtered.length} {isEn ? "resources" : "tài liệu"}
            </span>
          </div>

          {loading ? (
            <div className="empty-state">
              <h3>{isEn ? "Loading library resources..." : "Đang tải dữ liệu từ thư viện..."}</h3>
              <p>{isEn ? "Please wait a moment." : "Vui lòng đợi trong giây lát."}</p>
            </div>
          ) : filtered.length > 0 ? (
            <div className="resource-grid">
              {filtered.map((item) => (
                <ResourceCard
                  key={item.id}
                  item={item}
                  onOpen={() => onSelectResource(item)}
                  saved={savedIds.includes(item.id)}
                  onSave={() => onToggleSaved(item.id)}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span>
                <Icon name="search" size={30} />
              </span>
              <h3>
                {activeFilter === "Đã lưu"
                  ? isEn
                    ? "You haven't saved any resources yet"
                    : "Thầy cô chưa lưu tài liệu nào"
                  : approvedResources.length === 0
                    ? isEn
                      ? "The Firestore library is currently empty"
                      : "Thư viện trên Firestore đang trống"
                    : isEn
                      ? "No matching resources found"
                      : "Chưa tìm thấy tài liệu phù hợp"}
              </h3>
              <p>
                {activeFilter === "Đã lưu"
                  ? isEn
                    ? "Click the heart icon on any resource card to bookmark it for later."
                    : "Hãy bấm vào biểu tượng trái tim trên mỗi thẻ tài liệu để lưu lại dùng sau."
                  : approvedResources.length === 0
                    ? isEn
                      ? "Sign in to the Admin Studio and seed initial sample data to Firestore."
                      : "Admin hãy đăng nhập vào Cổng Admin và bấm 'Nạp dữ liệu mẫu lên Firebase' để khởi tạo bài viết."
                    : isEn
                      ? "Try another keyword or reset the filters to view all resources."
                      : "Thử một từ khóa khác hoặc quay về xem tất cả tài liệu."}
              </p>
              <AppButton className="join-button" onClick={handleResetFilters}>
                {isEn ? "View All" : "Xem tất cả"}
              </AppButton>
            </div>
          )}

          <div className="browse-row">
            <AppButton className="browse-button" onClick={handleResetFilters}>
              {isEn ? "Explore Full Library" : "Khám phá toàn bộ thư viện"}{" "}
              <Icon name="arrow" size={18} />
            </AppButton>
          </div>
        </div>
      </section>

      <section className="community-banner">
        <div className="community-inner">
          <div className="community-art">
            <span className="bubble bubble-one">Aa</span>
            <span className="bubble bubble-two">?</span>
            <span className="bubble bubble-three">
              <Icon name="heart" size={22} />
            </span>
            <span className="community-avatar ca-one">MA</span>
            <span className="community-avatar ca-two">TH</span>
            <span className="community-avatar ca-three">HN</span>
          </div>
          <div className="community-copy">
            <span className="section-kicker light">
              {isEn ? "Grow Together" : "Cùng nhau phát triển"}
            </span>
            <h2>{isEn ? "No teacher has to teach alone." : "Không ai phải dạy học một mình."}</h2>
            <p>
              {isEn
                ? "Join our community to ask questions, exchange classroom strategies, and create more meaningful lessons together."
                : "Tham gia cộng đồng để đặt câu hỏi, chia sẻ kinh nghiệm và cùng hàng nghìn thầy cô tạo nên những giờ học ý nghĩa hơn."}
            </p>
            <AppButton
              className="community-button"
              onClick={() => {
                if (user && onNavigateForum) onNavigateForum();
                else onOpenAuth();
              }}
            >
              {user
                ? isEn
                  ? "Enter Discussion Forum"
                  : "Vào diễn đàn thảo luận"
                : isEn
                  ? "Join the Community"
                  : "Tham gia cộng đồng"}{" "}
              <Icon name="arrow" size={18} />
            </AppButton>
          </div>
        </div>
      </section>
    </main>
  );
}