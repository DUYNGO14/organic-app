import { useTranslation } from "react-i18next";

import { i18n } from "@/localization";
import vi from "./locales/vi.json";

type ContentKey = `uiText.${string}` | `contentText.${string}`;

function isContentKey(value: string): value is ContentKey {
  return value.startsWith("uiText.") || value.startsWith("contentText.");
}

const contentKeyByVietnamese = new Map<string, ContentKey>();
for (const namespace of [vi.contentText, vi.uiText]) {
  for (const [key, value] of Object.entries(namespace)) {
    contentKeyByVietnamese.set(value, `${namespace === vi.uiText ? "uiText" : "contentText"}.${key}` as ContentKey);
  }
}

function resolveContent(value: string, fallback = value, translate: (key: string, options: { defaultValue: string }) => string) {
  const key = isContentKey(value) ? value : contentKeyByVietnamese.get(value);
  return key ? translate(key, { defaultValue: fallback }) : fallback;
}

export function localizeContent(value: string, fallback = value) {
  return resolveContent(value, fallback, (key, options) => i18n.t(key, options));
}

export function useAppTranslation() {
  const { i18n: currentI18n, t } = useTranslation();
  const localize = (value: string, fallback = value) =>
    resolveContent(value, fallback, (key, options) => currentI18n.t(key, options));
  return { t, localize };
}
