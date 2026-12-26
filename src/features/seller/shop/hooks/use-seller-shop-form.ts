import { useState } from "react";
import { Platform } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { isAxiosError } from "axios";
import { resolveMediaUrl } from "@/features/media";
import { useUploadSellerShopMedia } from "@/features/seller/shop/hooks/use-seller-shop-media";
import { useSellerMe } from "@/features/seller/shop/hooks/use-seller-me";
import { useSellerStatus } from "@/features/seller/shared/hooks/use-seller-status";
import { useUpdateSellerShop } from "@/features/seller/shop/hooks/use-update-seller-shop";
import { getSellerErrorMessage } from "@/features/seller/shared/utils/seller-errors";

type PickedImage = {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
  fileSize?: number;
};

export function useSellerShopForm() {
  const statusQuery = useSellerStatus();
  const sellerMeQuery = useSellerMe();
  const uploadShopMedia = useUploadSellerShopMedia();
  const update = useUpdateSellerShop();
  const seller = statusQuery.data?.seller;
  const shopInfo = seller?.shopInfo;
  const coverUrl = resolveMediaUrl(shopInfo?.coverUrl ?? shopInfo?.coverPath);
  const logoUrl = resolveMediaUrl(shopInfo?.logoUrl ?? shopInfo?.logoPath);
  const [name, setName] = useState<string>();
  const [description, setDescription] = useState<string>();
  const [logo, setLogo] = useState<PickedImage>();
  const [cover, setCover] = useState<PickedImage>();
  const [logoPreviewError, setLogoPreviewError] = useState(false);
  const [coverPreviewError, setCoverPreviewError] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const canManage =
    seller?.status === "ACTIVE" &&
    sellerMeQuery.data?.seller.id === seller.id &&
    sellerMeQuery.data.capabilities.manageShop;

  const currentName = shopInfo?.name ?? "";
  const currentDescription = shopInfo?.description ?? "";
  const nextName = (name ?? currentName).trim();
  const nextDescription = (description ?? currentDescription).trim();
  const hasChanges = Boolean(logo || cover ||
    nextName !== currentName.trim() || nextDescription !== currentDescription.trim());

  async function pick(which: "logo" | "cover") {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: false,
      allowsEditing: which === "logo" || Platform.OS === "android",
      ...(which === "logo"
        ? { aspect: [1, 1] }
        : Platform.OS === "android"
          ? { aspect: [11, 5] }
          : {}),
      quality: 0.9,
    });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    const picked = {
      uri: asset.uri,
      fileName: asset.fileName,
      mimeType: asset.mimeType,
      fileSize: asset.fileSize,
    };
    if (which === "logo") {
      setLogo(picked);
      setLogoPreviewError(false);
    } else {
      setCover(picked);
      setCoverPreviewError(false);
    }
    setSuccess(false);
  }

  async function uploadImage(asset: PickedImage, which: "logo" | "cover") {
    return uploadShopMedia.mutateAsync({
      asset,
      purpose: which === "logo" ? "avatar" : "cover",
    });
  }

  async function save() {
    if (!seller || !canManage || busy || !hasChanges) return;
    setBusy(true);
    setError("");
    setSuccess(false);
    try {
      const body: {
        name?: string;
        description?: string;
        logoId?: string;
        coverId?: string;
      } = {};
      if (nextName !== currentName.trim()) body.name = nextName;
      if (nextDescription !== currentDescription.trim()) body.description = nextDescription;
      if (logo) {
        body.logoId = await uploadImage(logo, "logo");
      }
      if (cover) {
        body.coverId = await uploadImage(cover, "cover");
      }

      if (!Object.keys(body).length) {
        setSuccess(true);
        return;
      }
      await update.mutateAsync(body);
      setLogo(undefined);
      setCover(undefined);
      setName(undefined);
      setDescription(undefined);
      setSuccess(true);
    } catch (saveError) {
      setError(
        getSellerErrorMessage(
          saveError,
          "Không thể lưu thông tin shop. Vui lòng kiểm tra quyền quản lý và trạng thái gian hàng.",
        ),
      );
      if (isAxiosError(saveError) && saveError.response?.status === 403) {
        await Promise.all([statusQuery.refetch(), sellerMeQuery.refetch()]);
      }
    } finally {
      setBusy(false);
    }
  }

  return {
    statusQuery, sellerMeQuery, seller, shopInfo, coverUrl, logoUrl,
    name, setName, description, setDescription, logo, cover,
    logoPreviewError, setLogoPreviewError, coverPreviewError, setCoverPreviewError,
    error, success, setSuccess, busy, canManage, hasChanges, pick, save,
  };
}
