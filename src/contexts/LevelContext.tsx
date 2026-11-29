import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import {
  CAMBRIDGE_LEVELS,
  CefrLevelId,
  getLevelMeta,
  LevelMeta,
} from "../data/navigation";

const LEVEL_STORAGE_KEY = "kidspark_active_level";
const STARS_STORAGE_KEY = "kidspark_learner_stars";

function isValidLevel(val: string | null): val is CefrLevelId {
  return CAMBRIDGE_LEVELS.some((lv) => lv.id === val);
}

interface LevelContextValue {
  level: CefrLevelId;
  levelMeta: LevelMeta;
  setLevel: (next: CefrLevelId) => void;
  stars: number;
  addStars: (amount: number) => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  buildLeveledLink: (pathname: string, overrideLevel?: CefrLevelId) => string;
}

const LevelContext = createContext<LevelContextValue | undefined>(undefined);

export function LevelProvider({ children }: { children: ReactNode }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const [storedLevel, setStoredLevel] = useState<CefrLevelId>(() => {
    const urlLv = new URLSearchParams(window.location.search).get("level");
    if (isValidLevel(urlLv)) return urlLv;
    const saved = window.localStorage.getItem(LEVEL_STORAGE_KEY);
    return isValidLevel(saved) ? saved : "starters";
  });

  const [stars, setStars] = useState<number>(() => {
    const raw = window.localStorage.getItem(STARS_STORAGE_KEY);
    const parsed = raw ? parseInt(raw, 10) : 12;
    return Number.isNaN(parsed) ? 12 : parsed;
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const isLearningRoute =
    location.pathname.startsWith("/vocabulary") ||
    location.pathname.startsWith("/grammar") ||
    location.pathname.startsWith("/skills");

  const urlLevelParam = searchParams.get("level");

  // Ưu tiên lấy trực tiếp từ URL nếu hợp lệ để không bao giờ bị lệch nhịp state
  const level: CefrLevelId = isValidLevel(urlLevelParam)
    ? urlLevelParam
    : storedLevel;

  // Chỉ đồng bộ xuôi từ URL vào bộ nhớ khi chính tham số trên URL thay đổi
  useEffect(() => {
    if (isValidLevel(urlLevelParam)) {
      setStoredLevel(urlLevelParam);
      window.localStorage.setItem(LEVEL_STORAGE_KEY, urlLevelParam);
    }
  }, [urlLevelParam]);

  // Chỉ tự gắn ?level=... khi người dùng gõ tay đường dẫn thiếu tham số level
  useEffect(() => {
    if (isLearningRoute && !isValidLevel(urlLevelParam)) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set("level", storedLevel);
      setSearchParams(nextParams, { replace: true });
    }
  }, [isLearningRoute, urlLevelParam, storedLevel, searchParams, setSearchParams]);

  const setLevel = useCallback(
    (next: CefrLevelId) => {
      setStoredLevel(next);
      window.localStorage.setItem(LEVEL_STORAGE_KEY, next);
      if (isLearningRoute) {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.set("level", next);
        setSearchParams(nextParams, { replace: true });
      }
    },
    [isLearningRoute, searchParams, setSearchParams],
  );

  const addStars = useCallback((amount: number) => {
    setStars((prev) => {
      const updated = prev + amount;
      window.localStorage.setItem(STARS_STORAGE_KEY, String(updated));
      return updated;
    });
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const buildLeveledLink = useCallback(
    (pathname: string, overrideLevel?: CefrLevelId) => {
      const targetLv = overrideLevel || level;
      if (
        pathname.startsWith("/vocabulary") ||
        pathname.startsWith("/grammar") ||
        pathname.startsWith("/skills")
      ) {
        return `${pathname}?level=${targetLv}`;
      }
      return pathname;
    },
    [level],
  );

  return (
    <LevelContext.Provider
      value={{
        level,
        levelMeta: getLevelMeta(level),
        setLevel,
        stars,
        addStars,
        sidebarCollapsed,
        toggleSidebar,
        buildLeveledLink,
      }}
    >
      {children}
    </LevelContext.Provider>
  );
}

export function useLevel() {
  const ctx = useContext(LevelContext);
  if (!ctx) {
    throw new Error("useLevel must be used inside <LevelProvider>");
  }
  return ctx;
}