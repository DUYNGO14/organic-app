import { i18n } from "@/localization";
import { getErrorMessage } from "@/lib/api-error";
import { isAxiosError } from "axios";

const mediaErrorKeys: Readonly<Record<string, string>> = {
  MEDIA_CLIENT_UNAUTHORIZED: "mediaUploadErrors.clientUnauthorized",
  MEDIA_UPLOAD_TOKEN_REQUIRED: "mediaUploadErrors.tokenRequired",
  MEDIA_UPLOAD_TOKEN_INVALID: "mediaUploadErrors.tokenInvalid",
  MEDIA_INVALID_PURPOSE: "mediaUploadErrors.invalidPurpose",
  MEDIA_FILE_REQUIRED: "mediaUploadErrors.fileRequired",
  MEDIA_INVALID_TYPE: "mediaUploadErrors.invalidType",
  MEDIA_FILE_TOO_LARGE: "mediaUploadErrors.fileTooLarge",
  MEDIA_IMAGE_TOO_SMALL: "mediaUploadErrors.imageTooSmall",
  MEDIA_IMAGE_TOO_LARGE: "mediaUploadErrors.imageTooLarge",
  MEDIA_STORAGE_UNAVAILABLE: "mediaUploadErrors.storageUnavailable",
  MEDIA_NOT_FOUND: "mediaUploadErrors.notFound",
  INTERNAL_SERVER_ERROR: "mediaUploadErrors.serverUnavailable",
};

function errorCandidates(body: unknown): unknown[] {
  if (!body || typeof body !== "object") return [];
  const candidates: unknown[] = [];
  if ("errorCode" in body) candidates.push(body.errorCode);
  if ("code" in body) candidates.push(body.code);
  if ("error" in body) {
    if (typeof body.error === "string") candidates.push(body.error);
    else if (body.error && typeof body.error === "object") {
      if ("code" in body.error) candidates.push(body.error.code);
      if ("message" in body.error) candidates.push(body.error.message);
    }
  }
  if ("message" in body) candidates.push(body.message);
  return candidates;
}

export function getMediaUploadErrorCode(error: unknown): string | undefined {
  if (!isAxiosError(error)) return undefined;
  const candidates = errorCandidates(error.response?.data);
  const mediaCode = candidates.find((value): value is string =>
    typeof value === "string" && /^MEDIA_[A-Z_]+$/.test(value));
  return mediaCode ?? candidates.find((value): value is string => value === "INTERNAL_SERVER_ERROR");
}

export function getMediaUploadErrorMessage(error: unknown, fallback: string): string {
  const code = getMediaUploadErrorCode(error);
  const key = code ? mediaErrorKeys[code] : undefined;
  if (key) return i18n.t(key);

  const message = getErrorMessage(error, fallback);
  return /^(?:MEDIA_[A-Z_]+|HTTP_ERROR|INTERNAL_SERVER_ERROR)$/.test(message)
    ? fallback
    : message;
}
