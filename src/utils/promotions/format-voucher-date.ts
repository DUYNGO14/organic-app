import { getFormattingLocale } from "@/localization";

export function formatVoucherDate(timestamp: number, dateOnly = false) {
  return new Intl.DateTimeFormat(getFormattingLocale(), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: dateOnly ? undefined : "2-digit",
    minute: dateOnly ? undefined : "2-digit",
  }).format(timestamp);
}
