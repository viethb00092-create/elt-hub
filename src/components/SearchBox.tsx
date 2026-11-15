import { FormEvent } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { AppButton } from "./AppButton";
import { Icon } from "./Icon";

export function SearchBox({
  value,
  setValue,
  onSubmit,
  compact = false,
  placeholder,
}: {
  value: string;
  setValue: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  compact?: boolean;
  placeholder?: string;
}) {
  const { lang } = useLanguage();
  const isEn = lang === "en";
  const resolvedPlaceholder =
    placeholder ||
    (isEn ? "Search worksheets, games, ELT theory..." : "Tìm worksheet, game, lý thuyết...");

  return (
    <form className={`search-box ${compact ? "compact" : ""}`} onSubmit={onSubmit} role="search">
      <Icon name="search" size={compact ? 18 : 21} />
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={resolvedPlaceholder}
        aria-label={resolvedPlaceholder}
      />
      <AppButton className="search-button" type="submit">
        {isEn ? "Search" : "Tìm kiếm"} <Icon name="arrow" size={18} />
      </AppButton>
    </form>
  );
}