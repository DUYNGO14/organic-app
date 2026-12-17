import { pickAccountImage } from "../../shared/pick-account-image";
import { validateAccountImage } from "../../shared/utils/validate-account-image";
import { useState } from "react";

type PhotoSide = "front" | "back";
type PhotoSource = "camera" | "library";

export function useSellerIdentityPhotos(
  showNotice: (title: string, message: string) => void,
  showCameraSettings: () => void,
) {
  const [front, setFront] = useState<string | null>(null);
  const [back, setBack] = useState<string | null>(null);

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
      (side === "front" ? setFront : setBack)(result.asset.uri);
    } catch {
      showNotice("Không thể mở ảnh", "Vui lòng thử lại hoặc chọn cách thêm ảnh khác.");
    }
  }

  function removePhoto(side: PhotoSide) {
    (side === "front" ? setFront : setBack)(null);
  }

  return { front, back, addPhoto, removePhoto };
}
