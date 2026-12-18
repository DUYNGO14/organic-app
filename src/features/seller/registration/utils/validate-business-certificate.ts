import type { DocumentPickerAsset } from "expo-document-picker";

export const MAX_CERTIFICATE_BYTES = 10_485_760;
export const MAX_CERTIFICATE_FILES = 3;
export const CERTIFICATE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export type CertificateMimeType = (typeof CERTIFICATE_MIME_TYPES)[number];
export type BusinessCertificate = {
  uri?: string;
  name: string;
  size?: number;
  mimeType?: CertificateMimeType;
  mediaId?: string;
};

export type CertificateValidation =
  | { valid: true; file: BusinessCertificate }
  | { valid: false; reason: "invalid-type" | "too-large" | "unknown-size" };

export function validateBusinessCertificate(asset: DocumentPickerAsset): CertificateValidation {
  const size = asset.size ?? asset.file?.size;
  if (!size || !Number.isFinite(size) || size <= 0) return { valid: false, reason: "unknown-size" };
  if (size > MAX_CERTIFICATE_BYTES) return { valid: false, reason: "too-large" };

  const reported = asset.mimeType?.toLowerCase() || asset.file?.type.toLowerCase();
  const extension = /\.(jpe?g|png|webp|pdf)$/i.exec(asset.name)?.[1]?.toLowerCase();
  const fromName: CertificateMimeType | undefined = extension === "jpg" || extension === "jpeg"
    ? "image/jpeg" : extension === "png" ? "image/png"
      : extension === "webp" ? "image/webp" : extension === "pdf" ? "application/pdf" : undefined;
  const mimeType = (reported && reported !== "application/octet-stream" ? reported : fromName);
  if (!CERTIFICATE_MIME_TYPES.some((type) => type === mimeType)) return { valid: false, reason: "invalid-type" };
  return { valid: true, file: { uri: asset.uri, name: asset.name, size, mimeType: mimeType as CertificateMimeType } };
}
