import { useTranslation } from "react-i18next";

import { i18n } from "./index";
import en from "./locales/content.en.json";
import uiEn from "./locales/ui.en.json";

const englishContent: Readonly<Record<string, string>> = { ...en, ...uiEn };

// Keep catalog and fixture values stable for storage, filtering, and acknowledgments.
function normalizeContent(value: string) {
  const normalized = value.includes("\n")
    ? value.replace(/\s+/g, " ").replace(/^ /, value.startsWith("\n") ? "" : " ")
      .replace(/ $/, value.endsWith("\n") ? "" : " ")
    : value;
  return normalized;
}

function translateContent(value: string) {
  const normalized = normalizeContent(value);
  const key = normalized.trim();
  if (!Object.hasOwn(englishContent, key)) return value;
  return normalized.replace(key, englishContent[key]);
}

const originalContent = (value: string) => {
  const normalized = normalizeContent(value);
  return Object.hasOwn(englishContent, normalized.trim()) ? normalized : value;
};

export function localizeContent(value: string) {
  return i18n.resolvedLanguage === "en" ? translateContent(value) : originalContent(value);
}

export function useAppTranslation() {
  const { i18n, t } = useTranslation();
  const localize = i18n.resolvedLanguage === "en" ? translateContent : originalContent;
  return { t, localize };
}
