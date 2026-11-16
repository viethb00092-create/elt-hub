import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { User } from "../types";
import { AppButton } from "./AppButton";
import { Brand } from "./Brand";
import { Icon } from "./Icon";

export function Header({
  currentPath,
  onNavigate,
  user,
  savedCount,
  pendingCount = 0,
  onOpenSaved,
  onOpenContribute,
  onOpenAuth,
  onLogout,
}: {
  currentPath: string;
  onNavigate: (path: string) => void;
  user: User | null;
  savedCount: number;
  pendingCount?: number;
  onOpenSaved: () => void;
  onOpenContribute: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}) {
  const { lang, setLang } = useLanguage();
  const isEn = lang === "en";

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNavClick = (path: string) => {
    setMenuOpen(false);
    setAccountOpen(false);
    onNavigate(path);
  };

  const renderLangSwitch = () => (
    <div
      role="group"
      aria-label="Language switcher"
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "3px",
        borderRadius: "99px",
        border: "1px solid var(--line)",
        background: "var(--cream)",
        gap: "2px",
      }}
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        style={{
          padding: "5px 10px",
          borderRadius: "99px",
          fontSize: "12px",
          fontWeight: 800,
          background: isEn ? "var(--green)" : "transparent",
          color: isEn ? "white" : "var(--muted)",
          transition: "0.15s ease",
        }}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("vi")}
        style={{
          padding: "5px 10px",
          borderRadius: "99px",
          fontSize: "12px",
          fontWeight: 800,
          background: !isEn ? "var(--green)" : "transparent",
          color: !isEn ? "white" : "var(--muted)",
          transition: "0.15s ease",
        }}
      >
        VI
      </button>
    </div>
  );

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Brand onNavigate={handleNavClick} />
        <nav
          className={`main-nav ${menuOpen ? "open" : ""}`}
          aria-label={isEn ? "Main navigation" : "Điều hướng chính"}
        >
          <a
            className={currentPath.startsWith("/ly-thuyet") ? "active" : ""}
            href="/ly-thuyet"
            onClick={(event) => {
              event.preventDefault();
              handleNavClick("/ly-thuyet");
            }}
          >
            {isEn ? "ELT Theory" : "Lý thuyết"}
          </a>
          <a
            className={currentPath.startsWith("/dien-dan") ? "active" : ""}
            href="/dien-dan"
            onClick={(event) => {
              event.preventDefault();
              handleNavClick("/dien-dan");
            }}
          >
            {isEn ? "Forum" : "Diễn đàn"}
          </a>
          <a
            className={currentPath.startsWith("/cong-cu") ? "active" : ""}
            href="/cong-cu"
            onClick={(event) => {
              event.preventDefault();
              handleNavClick("/cong-cu");
            }}
          >
            {isEn ? "Tools" : "Công cụ"}
          </a>

          {!user && (
            <button
              type="button"
              className="mobile-nav-auth-btn"
              onClick={() => {
                setMenuOpen(false);
                onOpenAuth();
              }}
            >
              {isEn ? "Sign In / Join Free →" : "Đăng nhập / Tham gia miễn phí →"}
            </button>
          )}
        </nav>

        <div className="nav-actions">
          {renderLangSwitch()}

          {user ? (
            <div className="user-menu-wrap" ref={accountRef}>
              <button
                type="button"
                className={`user-trigger-btn ${accountOpen ? "open" : ""}`}
                onClick={() => setAccountOpen((prev) => !prev)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
              >
                <span className={`avatar ${user.role === "admin" ? "avatar-gold" : "avatar-mint"}`}>
                  {user.initials}
                </span>
                <span className="user-trigger-name">{user.name}</span>
                {user.role === "admin" && (
                  <span className="user-admin-dot">
                    ADMIN{pendingCount > 0 ? ` · ${pendingCount}` : ""}
                  </span>
                )}
                <span className="user-caret">▾</span>
              </button>

              {accountOpen && (
                <div className="user-dropdown" role="menu">
                  <div
                    className="user-dropdown-head"
                    style={{ cursor: "pointer" }}
                    onClick={() => handleNavClick("/ho-so")}
                  >
                    <span className={`avatar ${user.role === "admin" ? "avatar-gold" : "avatar-mint"}`}>
                      {user.initials}
                    </span>
                    <div>
                      <strong>{user.name}</strong>
                      <span className={`role-pill ${user.role === "admin" ? "is-admin" : ""}`}>
                        {user.role === "admin"
                          ? isEn
                            ? "Administrator (Admin)"
                            : "Quản trị viên (Admin)"
                          : isEn
                            ? "Teacher Member"
                            : "Giáo viên thành viên"}
                      </span>
                    </div>
                  </div>

                  {user.role === "admin" && (
                    <div className="user-dropdown-section">
                      <span className="dropdown-section-label">
                        {isEn ? "System Administration" : "Quản trị hệ thống"}
                      </span>
                      <button
                        type="button"
                        role="menuitem"
                        className="dropdown-item is-admin-action"
                        onClick={() => handleNavClick("/admin")}
                      >
                        <Icon name="sparkle" size={16} />
                        <span>
                          {isEn ? "Admin Content Studio" : "Cổng đăng bài & Duyệt bài"}
                          {pendingCount > 0
                            ? isEn
                              ? ` (${pendingCount} pending)`
                              : ` (${pendingCount} chờ duyệt)`
                            : ""}
                        </span>
                      </button>
                    </div>
                  )}

                  <div className="user-dropdown-section">
                    <span className="dropdown-section-label">
                      {isEn ? "Personal Account" : "Tài khoản cá nhân"}
                    </span>
                    <button
                      type="button"
                      role="menuitem"
                      className="dropdown-item"
                      onClick={() => handleNavClick("/ho-so")}
                    >
                      <Icon name="users" size={16} />
                      <span>
                        {isEn ? "My Portal & Activity" : "Cổng cá nhân & Hoạt động"}
                      </span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="dropdown-item"
                      onClick={() => {
                        setAccountOpen(false);
                        onOpenContribute();
                      }}
                    >
                      <Icon name="book" size={16} />
                      <span>{isEn ? "+ Contribute Resource" : "+ Đóng góp tài liệu"}</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="dropdown-item"
                      onClick={() => {
                        setAccountOpen(false);
                        onOpenSaved();
                      }}
                    >
                      <Icon name="heart" size={16} />
                      <span>
                        {isEn
                          ? `Saved Resources (${savedCount})`
                          : `Tài liệu đã lưu (${savedCount})`}
                      </span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="dropdown-item"
                      onClick={() => handleNavClick("/dien-dan")}
                    >
                      <Icon name="users" size={16} />
                      <span>{isEn ? "Community Forum" : "Thảo luận cộng đồng"}</span>
                    </button>
                  </div>

                  <div className="user-dropdown-footer">
                    <button
                      type="button"
                      role="menuitem"
                      className="dropdown-item is-logout"
                      onClick={() => {
                        setAccountOpen(false);
                        onLogout();
                      }}
                    >
                      <span>{isEn ? "Sign Out" : "Đăng xuất"}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <AppButton className="login-button" onClick={onOpenAuth}>
                {isEn ? "Sign In" : "Đăng nhập"}
              </AppButton>
              <AppButton className="join-button" onClick={onOpenAuth}>
                {isEn ? "Join Free" : "Tham gia miễn phí"} <Icon name="arrow" size={16} />
              </AppButton>
            </>
          )}
        </div>

        <AppButton
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          ariaLabel={isEn ? "Open menu" : "Mở menu"}
        >
          <Icon name={menuOpen ? "close" : "menu"} size={23} />
        </AppButton>
      </div>
    </header>
  );
}