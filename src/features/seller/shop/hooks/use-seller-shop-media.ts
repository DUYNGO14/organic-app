import { useMutation } from "@tanstack/react-query";
import { mediaUploadApi } from "@/features/media";
import { sellerMeApi } from "@/features/seller/shop/api/seller-me.api";
import { sellerMeKeys } from "@/features/seller/shop/hooks/seller-me.keys";

type ShopImageAsset = {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
  fileSize?: number;
};

export function useUploadSellerShopMedia() {
  return useMutation({
    mutationKey: sellerMeKeys.mediaLink(),
    meta: { silent: true },
    mutationFn: async ({ asset, purpose }: { asset: ShopImageAsset; purpose: "avatar" | "cover" }) => {
      const access = await sellerMeApi.checkMediaAccess();
      if (!access.userId?.trim()) {
        throw new Error("Không xác định được chủ tài khoản để tải ảnh shop.");
      }
      const uploaded = await mediaUploadApi.upload(
        {
          uri: asset.uri,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
          size: asset.fileSize,
        },
        {
          purpose,
          visibility: "public",
          owner: { uploadedBy: access.userId, uploadedByType: "seller" },
        },
      );
      if (uploaded.purpose !== purpose || uploaded.visibility !== "public" || uploaded.status !== "ready") {
        throw new Error("Ảnh shop tải lên không hợp lệ. Vui lòng chọn lại ảnh.");
      }
      await sellerMeApi.linkMedia({ mediaId: uploaded.id });
      return uploaded.id;
    },
  });
}
