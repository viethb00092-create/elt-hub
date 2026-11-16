import { FormEvent, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { Brand } from "./Brand";
import { Icon } from "./Icon";
import { SearchBox } from "./SearchBox";

const CONTACTS = [
  {
    nameVi: "Hoàng Bá Việt",
    nameEn: "Hoang Ba Viet",
    email: "viet.hb00092@sinhvien.hoasen.edu.vn",
  },
  {
    nameVi: "Huỳnh Ngọc Minh Khôi",
    nameEn: "Huynh Ngoc Minh Khoi",
    email: "khoi.hnm00013@sinhvien.hoasen.edu.vn",
  },
  {
    nameVi: "Vũ Đức Anh",
    nameEn: "Vu Duc Anh",
    email: "anh.vd00166@sinhvien.hoasen.edu.vn",
  },
];

export function Footer({
  onNavigate,
  onOpenContribute,
}: {
  onNavigate: (path: string) => void;
  onOpenContribute: () => void;
}) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(null);

  const handleSubscribe = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Brand onNavigate={onNavigate} />
          <p>
            {isEn
              ? "An open platform of lesson plans, ELT methodologies, and interactive classroom tools built for the English language teaching community."
              : "Nền tảng học liệu, phương pháp giảng dạy và công cụ tương tác thông minh dành cho cộng đồng giáo viên tiếng Anh Việt Nam."}
          </p>
          <div
            style={{
              marginTop: "14px",
              display: "grid",
              gap: "6px",
              fontSize: "12.5px",
              color: "#9db0aa",
              lineHeight: 1.6,
            }}
          >
            <div>
              <strong style={{ color: "#dce7e3" }}>
                {isEn ? "Host Institution:" : "Đơn vị chủ quản:"}
              </strong>{" "}
              <span style={{ color: "#f6d989", fontWeight: 700 }}>
                {isEn ? "Hoa Sen University" : "Trường Đại học Hoa Sen (Hoa Sen University)"}
              </span>
            </div>

            <div>
              <strong style={{ color: "#dce7e3" }}>
                {isEn ? "Contact Persons:" : "Người phụ trách:"}
              </strong>
              <ul
                style={{
                  marginTop: "4px",
                  paddingLeft: "14px",
                  display: "grid",
                  gap: "3px",
                  listStyle: "disc",
                }}
              >
                {CONTACTS.map((person) => (
                  <li key={person.email} style={{ color: "#fffdf8" }}>
                    <span style={{ fontWeight: 700, color: "#fffdf8" }}>
                      {isEn ? person.nameEn : person.nameVi}
                    </span>{" "}
                    <span style={{ color: "#9db0aa" }}>—</span>{" "}
                    <a
                      href={`mailto:${person.email}`}
                      style={{
                        color: "#ff8c5a",
                        fontWeight: 700,
                        textDecoration: "underline",
                        wordBreak: "break-all",
                      }}
                    >
                      {person.email}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <strong style={{ color: "#dce7e3" }}>
                {isEn ? "Last Updated:" : "Cập nhật lần cuối:"}
              </strong>{" "}
              <span style={{ color: "#f6d989", fontWeight: 700 }}>
                {isEn ? "November 15, 2026" : "15/11/2026"}
              </span>
            </div>
          </div>
        </div>

        <div className="footer-column">
          <h3>{isEn ? "Explore" : "Khám phá"}</h3>
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("/");
            }}
          >
            {isEn ? "Lesson Plans & Resources" : "Tài liệu & Giáo án"}
          </a>
          <a
            href="/ly-thuyet"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("/ly-thuyet");
            }}
          >
            {isEn ? "ELT Theory" : "Lý thuyết ELT"}
          </a>
          <a
            href="/dien-dan"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("/dien-dan");
            }}
          >
            {isEn ? "Community Forum" : "Diễn đàn"}
          </a>
          <a
            href="/cong-cu"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("/cong-cu");
            }}
          >
            {isEn ? "Classroom Tools" : "Công cụ lớp học"}
          </a>
        </div>

        <div className="footer-column">
          <h3>{isEn ? "Community" : "Cộng đồng"}</h3>
          <a
            href="#contribute"
            onClick={(event) => {
              event.preventDefault();
              onOpenContribute();
            }}
          >
            {isEn ? "Contribute Resources" : "Đóng góp tài liệu"}
          </a>
          <a
            href="/dien-dan"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("/dien-dan");
            }}
          >
            {isEn ? "Discussions & Q&A" : "Thảo luận & Hỏi đáp"}
          </a>
          <a href="mailto:viet.hb00092@sinhvien.hoasen.edu.vn">
            {isEn ? "Contact Editorial Team" : "Liên hệ Ban Biên Tập"}
          </a>
        </div>

        <div className="footer-column newsletter">
          <h3>{isEn ? "Teacher Newsletter" : "Bản tin cho giáo viên"}</h3>
          <p>
            {subscribed
              ? isEn
                ? "Thank you for subscribing to our weekly ELT digest!"
                : "Cảm ơn thầy cô đã đăng ký nhận bản tin!"
              : isEn
                ? "One practical teaching tip every week. No spam."
                : "Một email hữu ích mỗi tuần. Không spam."}
          </p>
          <SearchBox
            value={email}
            setValue={(val) => {
              setEmail(val);
              if (subscribed) setSubscribed(false);
            }}
            onSubmit={handleSubscribe}
            placeholder={isEn ? "Enter your email..." : "Nhập email của thầy cô..."}
            compact
          />
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          {isEn
            ? "© 2026 ELT Hub · Hoa Sen University · Last Updated: November 16, 2026"
            : "© 2026 ELT Hub · Trường Đại học Hoa Sen · Cập nhật: 16/11/2026"}
        </span>
        <div>
          <a
            href="#terms-of-use"
            onClick={(event) => {
              event.preventDefault();
              setLegalModal("terms");
            }}
          >
            {isEn ? "Terms of Use" : "Điều khoản sử dụng"}
          </a>
          <a
            href="#privacy-policy"
            onClick={(event) => {
              event.preventDefault();
              setLegalModal("privacy");
            }}
          >
            {isEn ? "Privacy Policy" : "Chính sách bảo mật"}
          </a>
        </div>
      </div>

      {legalModal && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={() => setLegalModal(null)}
        >
          <div
            className="resource-modal"
            style={{ display: "block", maxWidth: "540px", padding: "32px 28px", margin: "auto" }}
            role="dialog"
            aria-modal="true"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setLegalModal(null)}
              aria-label={isEn ? "Close" : "Đóng"}
            >
              <Icon name="close" size={20} />
            </button>
            <span className="section-kicker">
              {isEn ? "ELT Hub · Hoa Sen University" : "ELT Hub · Trường Đại học Hoa Sen"}
            </span>
            <h2 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "12px" }}>
              {legalModal === "terms"
                ? isEn
                  ? "Terms of Use"
                  : "Điều khoản sử dụng học liệu"
                : isEn
                  ? "Privacy Policy"
                  : "Chính sách bảo mật thông tin"}
            </h2>
            <p style={{ color: "var(--muted)", fontSize: "14px", lineHeight: 1.7 }}>
              {legalModal === "terms"
                ? isEn
                  ? "All lesson plans, methodology guides, and classroom tools on ELT Hub are shared freely for non-commercial educational and classroom teaching purposes. Please credit the original author and ELT Hub when redistributing."
                  : "Toàn bộ giáo án, bài viết phương pháp và công cụ trên ELT Hub được chia sẻ miễn phí phục vụ mục đích giảng dạy và nghiên cứu giáo dục phi thương mại. Khi trích dẫn lại học liệu, vui lòng ghi rõ nguồn tác giả và ELT Hub."
                : isEn
                  ? "ELT Hub respects your privacy and safeguards teacher emails, login credentials, and saved classroom decks via Firebase Authentication and Firestore Security Rules. For inquiries, contact Hoang Ba Viet (viet.hb00092@sinhvien.hoasen.edu.vn)."
                  : "ELT Hub cam kết bảo mật tuyệt đối thông tin email, tài khoản đăng nhập và bộ đề cá nhân của giáo viên trên hệ thống Firebase. Mọi thắc mắc vui lòng liên hệ Hoàng Bá Việt (viet.hb00092@sinhvien.hoasen.edu.vn)."}
            </p>
          </div>
        </div>
      )}
    </footer>
  );
}