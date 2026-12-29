import { create } from "zustand";
import vi from "./vi.json";
import en from "./en.json";

export type Language = "vi" | "en";
export type TranslationKey = keyof typeof vi;
const messages: Record<Language, Record<TranslationKey, string>> = { vi, en };
const storageKey = "library_language";

function initialLanguage(): Language {
  try {
    return localStorage.getItem(storageKey) === "en" ? "en" : "vi";
  } catch {
    return "vi";
  }
}

export const useLocale = create<{
  language: Language;
  setLanguage: (language: Language) => void;
}>((set) => ({
  language: initialLanguage(),
  setLanguage: (language) => {
    try {
      localStorage.setItem(storageKey, language);
    } catch {
      // Language switching still works when browser storage is unavailable.
    }
    set({ language });
  },
}));

function updateDocumentLanguage(language: Language) {
  document.documentElement.lang = language;
  document.title = messages[language]["common.documentTitle"];
}

updateDocumentLanguage(useLocale.getState().language);
useLocale.subscribe(({ language }) => updateDocumentLanguage(language));
window.addEventListener("storage", (event) => {
  if (event.key === storageKey) {
    useLocale.setState({ language: event.newValue === "en" ? "en" : "vi" });
  }
});

export function getLocale() {
  return useLocale.getState().language === "en" ? "en-US" : "vi-VN";
}

export function translateBorrowStatus(status: string): string {
  const key = `common.status.${status}`;
  return Object.hasOwn(vi, key) ? t(key as TranslationKey) : status;
}

export function t(
  key: TranslationKey,
  values: Record<string, string | number> = {},
): string {
  const message = messages[useLocale.getState().language][key] ?? vi[key];
  return message.replace(/\{(\w+)\}/g, (match, name: string) =>
    values[name] === undefined ? match : String(values[name]),
  );
}
