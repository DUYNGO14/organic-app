import { getApiErrorCode, getErrorMessage } from "@/lib/api-error";
import { i18n } from "@/localization";

const messages: Readonly<Partial<Record<string, string>>> = {
  INVALID_CREDENTIALS: "auth.theEmailOrPasswordIsIncorrect",
  INVALID_VERIFICATION_CODE: "auth.theCodeIsInvalidOrExpired",
  INVALID_VERIFICATION_REQUEST: "auth.couldNotSendTheRequestPlease",
  REGISTRATION_CONFLICT: "auth.registrationConflict",
  RATE_LIMITED: "auth.rateLimited",
  REGISTRATION_UNAVAILABLE: "auth.couldNotSendTheRequestPlease",
  AUTH_UNAVAILABLE: "auth.authUnavailable",
};

export function getAuthErrorMessage(error: unknown, fallback: string) {
  const code = getApiErrorCode(error);
  const key = code && Object.hasOwn(messages, code) ? messages[code] : undefined;
  return key ? i18n.t(key) : getErrorMessage(error, fallback);
}
