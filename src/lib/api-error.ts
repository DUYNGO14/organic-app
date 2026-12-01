import { i18n } from "@/localization";
import type { ApiError, ApiResponse } from "@/types/api";
import { isAxiosError } from "axios";
import { ZodError } from "zod";

function readMessage(body: unknown) {
  if (!body || typeof body !== "object") return undefined;
  if ("message" in body && typeof body.message === "string" && body.message) return body.message;
  if ("errors" in body && Array.isArray(body.errors)) {
    const fieldMessage: unknown = body.errors[0]?.message;
    if (typeof fieldMessage === "string" && fieldMessage) return fieldMessage;
  }
  if ("error" in body && typeof body.error === "string") return body.error;
}

export function unwrapApiResponse<T>(body: ApiResponse<T> | ApiError): T {
  if (body?.success === true && "data" in body) return body.data;
  throw new Error(readMessage(body) ?? i18n.t("common.invalidServerResponse"));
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
