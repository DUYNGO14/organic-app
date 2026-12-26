import { mediaUploadApi } from "@/features/media";
import { localizeContent } from "@/localization/content";
import { sellerStatusApi } from "@/features/seller/shared/api/seller-status.api";
import { useRef } from "react";
import { sellerApplicationApi } from "@/features/seller/application/api/seller-application.api";
import { sellerRegistrationMediaApi } from "@/features/seller/shared/api/seller-registration-media.api";
import type { SellerIdentityPhoto } from "@/features/seller/registration/hooks/use-seller-identity-photos";
import type { BusinessCertificate } from "@/features/seller/registration/utils/validate-business-certificate";
import { sellerObjectIdSchema, type SellerOnboardingConfig, type SellerDocumentType, type SellerLegalType } from "@/features/seller/contracts/seller-onboarding.schema";
import type { SellerRegistrationValues } from "@/features/seller/registration/schemas/seller-registration.schema";
import { useSaveSellerDocuments } from "@/features/seller/application/hooks/use-save-seller-application";

type Side = "front" | "back";

export function useSellerDocumentUploads(config: SellerOnboardingConfig) {
  const saveDocuments = useSaveSellerDocuments();
  const pendingLinks = useRef(new Map<string, string>());

  async function save(
    applicationId: string,
    values: SellerRegistrationValues,
    photos: { front: SellerIdentityPhoto | null; back: SellerIdentityPhoto | null },
    onCertificateLinked: (index: number, mediaId: string) => void,
    onPhotoLinked: (side: Side, mediaId: string) => void,
  ) {
    const legalType: SellerLegalType = values.business === "Cá nhân" ? "INDIVIDUAL"
      : values.business === "Hộ kinh doanh" ? "HOUSEHOLD" : "BUSINESS";
    const registrationType: SellerDocumentType | null = legalType === "HOUSEHOLD"
      ? "HOUSEHOLD_REGISTRATION" : legalType === "BUSINESS" ? "BUSINESS_REGISTRATION" : null;
    if (!photos.front || !photos.back) throw new Error("Vui lòng chọn đủ ảnh mặt trước và mặt sau CCCD.");
    if (registrationType && !values.certificates.length) throw new Error("Vui lòng chọn giấy chứng nhận đăng ký kinh doanh.");

    const status = await sellerStatusApi.get();
    const ownerId = status.owner?.id;
    if (!ownerId || !sellerObjectIdSchema.safeParse(ownerId).success) {
      throw new Error("Không xác định được chủ tài khoản đăng ký gian hàng. Vui lòng tải lại hồ sơ.");
    }
    if (status.application?.id !== applicationId) {
      throw new Error("Hồ sơ đăng ký đã thay đổi. Vui lòng tải lại hồ sơ trước khi tiếp tục.");
    }
    const mediaAccess = await sellerRegistrationMediaApi.checkApplicationAccess(applicationId);
    if (mediaAccess.userId && mediaAccess.userId !== ownerId) {
      throw new Error("Tài khoản của hồ sơ không khớp phiên đăng nhập. Vui lòng tải lại hồ sơ.");
    }
    const link = async (
      asset: { uri: string; fileName: string; mimeType: string; size: number },
    ) => {
      if (asset.size > config.maxFileBytes || !config.mimeTypes.includes(asset.mimeType)) {
        throw new Error(`${localizeContent("uiText.file", "Tệp")} ${asset.fileName} ${localizeContent("uiText.hasAnUnsupportedFormatOrExceedsTheSizeLimit", "không đúng định dạng hoặc vượt dung lượng cho phép.")}`);
      }
      const key = `${applicationId}:${ownerId}:user:${asset.uri}`;
      let mediaId = pendingLinks.current.get(key);
      if (!mediaId) {
        const media = await mediaUploadApi.upload(asset, {
          purpose: "document", visibility: "private",
          owner: { uploadedBy: ownerId, uploadedByType: "user" },
        });
        if (media.status !== "ready" || media.purpose !== "document" || media.visibility !== "private") {
          throw new Error("Tệp tải lên không hợp lệ. Vui lòng thử lại.");
        }
        mediaId = media.id;
        pendingLinks.current.set(key, mediaId);
      }
      await sellerRegistrationMediaApi.linkApplication(applicationId, { mediaId });
      pendingLinks.current.delete(key);
      return mediaId;
    };

    const certificateIds: string[] = [];
    if (registrationType) for (const [index, file] of values.certificates.entries()) {
      const mediaId = file.mediaId ?? await link(certificateAsset(file));
      certificateIds.push(mediaId);
      if (!file.mediaId) onCertificateLinked(index, mediaId);
    }
    const photoIds = {} as Record<Side, string>;
    for (const side of ["front", "back"] as const) {
      const photo = photos[side]!;
      const mediaId = photo.mediaId ?? await link(photoAsset(photo, side));
      photoIds[side] = mediaId;
      if (!photo.mediaId) onPhotoLinked(side, mediaId);
    }

    // PATCH replaces every document group; read the latest snapshot before merging.
    const latest = await sellerApplicationApi.get(applicationId);
    const replaced = new Set<SellerDocumentType>(["IDENTITY_FRONT", "IDENTITY_BACK", "HOUSEHOLD_REGISTRATION", "BUSINESS_REGISTRATION"]);
    const documents = (latest.documents ?? [])
      .filter((document) => !replaced.has(document.type) && config.allowedDocuments[legalType].includes(document.type))
      .map((document) => ({ type: document.type, mediaIds: document.mediaIds }));
    if (registrationType) documents.push({ type: registrationType, mediaIds: certificateIds });
    documents.push({ type: "IDENTITY_FRONT", mediaIds: [photoIds.front] });
    documents.push({ type: "IDENTITY_BACK", mediaIds: [photoIds.back] });
    return saveDocuments.mutateAsync({ applicationId, body: { documents } });
  }

  return { save };
}

function certificateAsset(file: BusinessCertificate) {
  if (!file.uri || !file.mimeType || !file.size) throw new Error(`${localizeContent("uiText.file", "Tệp")} ${file.name} ${localizeContent("uiText.isNoLongerOnYourDevicePleaseSelectItAgain", "không còn trên thiết bị. Vui lòng chọn lại.")}`);
  return { uri: file.uri, fileName: file.name, mimeType: file.mimeType, size: file.size };
}

function photoAsset(photo: SellerIdentityPhoto, side: Side) {
  const asset = photo.asset;
  const size = asset?.fileSize ?? asset?.file?.size;
  const mimeType = asset?.mimeType ?? asset?.file?.type;
  if (!photo.uri || !size || !mimeType) throw new Error(`${localizeContent("uiText.photo", "Ảnh")} ${localizeContent(side === "front" ? "mặt trước" : "mặt sau")} ${localizeContent("uiText.isNoLongerOnYourDevicePleaseSelectItAgain", "không còn trên thiết bị. Vui lòng chọn lại.")}`);
  const extension = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
  return { uri: photo.uri, fileName: asset?.fileName || `cccd-${side}.${extension}`, mimeType, size };
}
