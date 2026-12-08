import { i18n } from "@/localization";
import type { ApiError, ApiResponse } from "@/types/api";
import { isAxiosError } from "axios";
import { ZodError } from "zod";

function firstMessage(value: unknown): string | undefined {
  if (typeof value === "string") return value.trim() || undefined;
  if (!Array.isArray(value)) return undefined;
  return value.find((item): item is string => typeof item === "string" && item.trim().length > 0)?.trim();
}

function readMessage(body: unknown) {
  if (!body || typeof body !== "object") return undefined;
  const message = "message" in body ? firstMessage(body.message) : undefined;
  if (message) return message;

  if ("error" in body && body.error && typeof body.error === "object" && "message" in body.error) {
    const nestedMessage = firstMessage(body.error.message);
    if (nestedMessage) return nestedMessage;
  }

  if ("errors" in body && Array.isArray(body.errors)) {
    const fieldMessage: unknown = body.errors[0]?.message;
    const legacyMessage = firstMessage(fieldMessage);
    if (legacyMessage) return legacyMessage;
  }
  if ("error" in body && typeof body.error === "string") return firstMessage(body.error);
}

export function unwrapApiResponse<T>(body: ApiResponse<T> | ApiError): T {
  if (body && typeof body === "object" && "success" in body && body.success === true && "data" in body) {
    return body.data;
  }
  throw new Error(readMessage(body) ?? i18n.t("common.invalidServerResponse"));
}

export function getApiErrorCode(error: unknown): string | undefined {
  if (!isAxiosError(error)) return undefined;
  const body: unknown = error.response?.data;
  if (!body || typeof body !== "object" || !("error" in body)) return undefined;
  const nested = body.error;
  if (nested && typeof nested === "object" && "code" in nested && typeof nested.code === "string") {
    return nested.code;
  }
}

export function getErrorMessage(
  error: unknown,
  fallback = i18n.t("common.genericRequestError"),
) {
  if (error instanceof ZodError) {
    if (__DEV__) console.warn("[API] Unexpected response", error.issues.map(({ code, path }) => ({ code, path })));
    return i18n.t("common.invalidServerResponse");
  }
  if (isAxiosError(error)) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") return i18n.t("common.requestTimeout");
    if (!error.response) return i18n.t("common.networkError");
    return readMessage(error.response.data) ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
}
