import type { ImagePickerAsset } from "expo-image-picker";

export const MAX_ACCOUNT_IMAGE_BYTES = 10_485_760;

export type AccountImageMimeType = "image/jpeg" | "image/png" | "image/webp";

export type AccountImageValidation =
  | { valid: true; mimeType: AccountImageMimeType }
  | { valid: false; reason: "too-large" | "invalid-type" | "unknown-size" };

function mimeTypeFromName(name: string | null | undefined): AccountImageMimeType | undefined {
  const extension = /\.(jpe?g|png|webp)(?:[?#]|$)/i.exec(name ?? "")?.[1]?.toLowerCase();
  if (extension === "jpg" || extension === "jpeg") return "image/jpeg";
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
}

export function validateAccountImage(asset: ImagePickerAsset): AccountImageValidation {
  const size = asset.fileSize ?? asset.file?.size;
  if (size === undefined || !Number.isFinite(size) || size <= 0) {
    return { valid: false, reason: "unknown-size" };
  }
  if (size > MAX_ACCOUNT_IMAGE_BYTES) return { valid: false, reason: "too-large" };

  const reportedType = asset.mimeType?.toLowerCase() || asset.file?.type.toLowerCase();
  const mimeType = reportedType || mimeTypeFromName(asset.fileName) || mimeTypeFromName(asset.uri);
  if (mimeType !== "image/jpeg" && mimeType !== "image/png" && mimeType !== "image/webp") {
    return { valid: false, reason: "invalid-type" };
  }
  return { valid: true, mimeType };
}
