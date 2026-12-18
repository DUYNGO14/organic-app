import { getApiErrorCode, getErrorMessage } from "@/lib/api-error";
import { getMediaUploadErrorCode, getMediaUploadErrorMessage } from "@/features/media";
import { i18n } from "@/localization/index";
import { isAxiosError } from "axios";

const messages: Readonly<Partial<Record<string, string>>> = {
  INVALID_SESSION: "sellerErrors.sessionExpired",
  SELLER_ACCESS_DENIED: "sellerErrors.accessDenied",
  SELLER_RATE_LIMITED: "sellerErrors.rateLimited",
  VALIDATION_ERROR: "sellerErrors.invalidData",
  SELLER_ALREADY_EXISTS: "sellerErrors.sellerAlreadyExists",
  APPLICATION_ALREADY_EXISTS: "sellerErrors.applicationAlreadyExists",
  REAPPLICATION_NOT_ALLOWED: "sellerErrors.reapplicationNotAllowed",
  APPLICATION_NOT_FOUND: "sellerErrors.applicationNotFound",
  APPLICATION_NOT_EDITABLE: "sellerErrors.applicationNotEditable",
  APPLICATION_REVISION_CONFLICT: "sellerErrors.revisionConflict",
  SELLER_TRANSACTION_REQUIRED: "sellerErrors.saveUnavailable",
  INVALID_LEGAL_TYPE: "sellerErrors.invalidLegalType",
  CONTACT_EMAIL_NOT_VERIFIED: "sellerErrors.contactEmailNotVerified",
  TERMS_NOT_ACCEPTED: "sellerErrors.termsNotAccepted",
  TERMS_VERSION_OUTDATED: "sellerErrors.termsOutdated",
  APPLICATION_INCOMPLETE: "sellerErrors.applicationIncomplete",
  INVALID_STATUS_TRANSITION: "sellerErrors.invalidStatusTransition",
  CONTACT_DESTINATION_CHANGED: "sellerErrors.contactDestinationChanged",
  OTP_RESEND_COOLDOWN: "sellerErrors.otpResendCooldown",
  OTP_RATE_LIMITED: "sellerErrors.otpRateLimited",
  SELLER_SMS_UNAVAILABLE: "sellerErrors.smsUnavailable",
  SELLER_OTP_UNAVAILABLE: "sellerErrors.otpUnavailable",
  OTP_DELIVERY_FAILED: "sellerErrors.otpDeliveryFailed",
  OTP_INVALID: "sellerErrors.otpInvalid",
  INVALID_MEDIA: "sellerErrors.invalidMedia",
  INVALID_MEDIA_RECEIPT: "sellerErrors.invalidMediaReceipt",
  SELLER_MEDIA_UNAVAILABLE: "sellerErrors.mediaUnavailable",
  MEDIA_NOT_FOUND: "sellerErrors.mediaNotFound",
  MEDIA_FILE_TOO_LARGE: "sellerErrors.mediaFileTooLarge",
  MEDIA_IMAGE_TOO_SMALL: "sellerErrors.mediaImageTooSmall",
  SELLER_NOT_ACTIVE: "sellerErrors.sellerNotActive",
  SELLER_SHOP_MEDIA_LOCKED: "sellerErrors.shopMediaLocked",
  SELLER_SHOP_MEDIA_REVISION_CONFLICT: "sellerErrors.shopMediaRevisionConflict",
};

function getSellerErrorCode(error: unknown): string | undefined {
  const nestedCode = getApiErrorCode(error);
  if (nestedCode) return nestedCode;
  if (!isAxiosError(error)) return undefined;
  const body: unknown = error.response?.data;
  if (!body || typeof body !== "object") return undefined;
  if ("errorCode" in body && typeof body.errorCode === "string") return body.errorCode;
  if ("code" in body && typeof body.code === "string") return body.code;
}

export function getSellerErrorMessage(error: unknown, fallback: string) {
  const mediaCode = getMediaUploadErrorCode(error);
  const mediaRequest = isAxiosError(error) && /\/media\/upload(?:\/token)?(?:\?|$)/.test(error.config?.url ?? "");
  if (mediaCode && mediaRequest) {
    return getMediaUploadErrorMessage(error, fallback);
  }
  const code = getSellerErrorCode(error);
  const key = code && Object.hasOwn(messages, code) ? messages[code] : undefined;
  return key ? i18n.t(key) : getErrorMessage(error, fallback);
}
