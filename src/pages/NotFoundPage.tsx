import { AppButton } from "../components/AppButton";
import { useLanguage } from "../contexts/LanguageContext";

export function NotFoundPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { lang } = useLanguage();
  const isEn = lang === "en";

  return (
    <main className="not-found">
      <span className="section-kicker">404</span>
      <h1>{isEn ? "Page Not Found" : "Trang này chưa tồn tại"}</h1>
      <p>
        {isEn
          ? "Return to ELT Hub to continue exploring teaching resources and classroom tools."
          : "Quay lại ELT Hub để tiếp tục khám phá tài nguyên dành cho giáo viên."}
      </p>
      <AppButton className="join-button" onClick={() => onNavigate("/")}>
        {isEn ? "Back to Home" : "Về trang chủ"}
      </AppButton>
    </main>
  );
}