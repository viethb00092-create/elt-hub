import { useEffect } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Header } from "./components/Header";
import { NAV_PILLARS } from "./data/navigation";
import { AboutUsPage } from "./pages/AboutUsPage";
import { CurriculumAdminPage } from "./pages/CurriculumAdminPage";
import { HomePage } from "./pages/HomePage";
import { SubpageHub } from "./pages/SubpageHub";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);
  return null;
}

function KidSparkFooter() {
  return (
    <footer className="site-footer">
      <div
        className="ks-container"
        style={{
          padding: "36px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <strong style={{ color: "white", fontSize: "16px" }}>
            ✨ KidSpark English — Cambridge YLE & KET Interactive Hub
          </strong>
          <p style={{ fontSize: "12px", color: "#9db0aa", marginTop: "4px" }}>
            Midterm Project · Teaching English with Technology · Hoa Sen University
          </p>
        </div>
        <div
          style={{
            display: "flex",
            gap: "18px",
            fontSize: "13px",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <Link to="/">Home</Link>
          <Link to="/about-us">About Us</Link>
          {NAV_PILLARS.map((p) => (
            <Link key={p.id} to={`${p.basePath}/${p.subpages[0].slug}`}>
              {p.title}
            </Link>
          ))}
          <Link
            to="/admin"
            style={{
              padding: "5px 11px",
              borderRadius: "8px",
              background: "rgba(255, 255, 255, 0.12)",
              color: "#f3c86a",
              fontWeight: 800,
            }}
          >
            ⚙️ Admin JSON
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <div className="site-shell">
      <ScrollToTop />
      <Header />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about-us" element={<AboutUsPage />} />
        <Route path="/admin" element={<CurriculumAdminPage />} />

        <Route
          path="/vocabulary"
          element={<Navigate to="/vocabulary/word-bank" replace />}
        />
        <Route
          path="/grammar"
          element={<Navigate to="/grammar/grammar-guides" replace />}
        />
        <Route
          path="/skills"
          element={<Navigate to="/skills/listening" replace />}
        />

        <Route
          path="/vocabulary/:subSlug"
          element={<SubpageHub pillarId="vocabulary" />}
        />
        <Route
          path="/grammar/:subSlug"
          element={<SubpageHub pillarId="grammar" />}
        />
        <Route
          path="/skills/:subSlug"
          element={<SubpageHub pillarId="skills" />}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <KidSparkFooter />
    </div>
  );
}