import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { CurriculumProvider } from "./contexts/CurriculumContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { LevelProvider } from "./contexts/LevelContext";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <LevelProvider>
          <CurriculumProvider>
            <App />
          </CurriculumProvider>
        </LevelProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
);