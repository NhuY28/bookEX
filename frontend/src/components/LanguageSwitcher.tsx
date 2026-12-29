import { Languages } from "lucide-react";
import { t, useLocale } from "../locales";

export function LanguageSwitcher() {
  const { language, setLanguage } = useLocale();

  return (
    <label className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-hairline px-1.5 py-1 text-xs text-ink">
      <Languages className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="sr-only">{t("common.language")}</span>
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value === "en" ? "en" : "vi")}
        className="max-w-24 cursor-pointer bg-canvas py-0.5 focus:outline-primary"
      >
        <option value="vi" lang="vi">Tiếng Việt</option>
        <option value="en" lang="en">English</option>
      </select>
    </label>
  );
}
