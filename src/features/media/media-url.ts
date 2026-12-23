import { env } from "@/config/env";

export function resolveMediaUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (/^(?:https?:|file:|content:|data:)/i.test(path)) return path;

  const baseUrl = env.EXPO_PUBLIC_UPLOAD_URL?.replace(/\/+$/, "");
  if (!baseUrl) return undefined;
  return `${baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
}
