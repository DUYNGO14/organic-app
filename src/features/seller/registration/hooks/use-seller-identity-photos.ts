import { pickAccountImage } from "../../../account/shared/pick-account-image";
import { validateAccountImage } from "../../../account/shared/utils/validate-account-image";
import { useState } from "react";
import type { ImagePickerAsset } from "expo-image-picker";
import type { SellerApplication } from "../../application/schemas/seller-application.schema";
import type { SellerOnboardingConfig } from "../../contracts/seller-onboarding.schema";

type PhotoSide = "front" | "back";
type PhotoSource = "camera" | "library";
export type SellerIdentityPhoto = { uri?: string; asset?: ImagePickerAsset; mediaId?: string };

export function useSellerIdentityPhotos(
  showNotice: (title: string, message: string) => void,
  showCameraSettings: () => void,
  initial?: SellerApplication,
  config?: SellerOnboardingConfig,
) {
  const [front, setFront] = useState<SellerIdentityPhoto | null>(() => {
    const mediaId = initial?.documents?.find((document) => document.type === "IDENTITY_FRONT")?.mediaIds[0];
    return mediaId ? { mediaId } : null;
  });
  const [back, setBack] = useState<SellerIdentityPhoto | null>(() => {
    const mediaId = initial?.documents?.find((document) => document.type === "IDENTITY_BACK")?.mediaIds[0];
    return mediaId ? { mediaId } : null;
  });

  async function addPhoto(side: PhotoSide, source: PhotoSource) {
    try {
      const result = await pickAccountImage("document", source);
      if (result.status === "permission-denied") {
        if (result.canAskAgain) showNotice("Cần cấp quyền", "Cho phép ADIGO dùng camera để chụp CCCD.");
        else showCameraSettings();
        return;
      }
      if (result.status !== "selected") return;
      const validation = validateAccountImage(result.asset);
      if (!validation.valid) {
        if (validation.reason === "too-large") showNotice("Ảnh quá lớn", "Ảnh không được vượt quá 10 MB (10.485.760 byte).");
        else if (validation.reason === "invalid-type") showNotice("Định dạng chưa hỗ trợ", "Vui lòng chọn ảnh JPEG, PNG hoặc WebP.");
        else showNotice("Không thể kiểm tra ảnh", "Không xác định được dung lượng ảnh. Vui lòng chọn lại ảnh khác.");
        return;
      }
      if (config && ((result.asset.fileSize ?? result.asset.file?.size ?? 0) > config.maxFileBytes || !config.mimeTypes.includes(validation.mimeType))) {
        showNotice("Ảnh không hợp lệ", "Ảnh không đúng định dạng hoặc vượt dung lượng giấy tờ cho phép.");
        return;
      }
      (side === "front" ? setFront : setBack)({ uri: result.asset.uri, asset: { ...result.asset, mimeType: validation.mimeType } });
    } catch {
      showNotice("Không thể mở ảnh", "Vui lòng thử lại hoặc chọn cách thêm ảnh khác.");
    }
  }

  function removePhoto(side: PhotoSide) {
    (side === "front" ? setFront : setBack)(null);
  }

  function markSaved(side: PhotoSide, mediaId: string) {
    (side === "front" ? setFront : setBack)((current) => current ? { ...current, mediaId } : current);
  }

  return { front, back, addPhoto, removePhoto, markSaved };
}
