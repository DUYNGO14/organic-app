import { useMutation } from "@tanstack/react-query";
import type { ImagePickerAsset } from "expo-image-picker";
import { useAuthStore } from "@/features/auth/public";
import { avatarUploadApi } from "@/features/account/profile/api/avatar-upload.api";
import { avatarUploadKeys } from "@/features/account/profile/hooks/avatar-upload.keys";

export const useAvatarUpload = () =>
  useMutation({
    mutationKey: avatarUploadKeys.mutation(),
    meta: { silent: true },
    mutationFn: (asset: ImagePickerAsset) => {
      const userId = useAuthStore.getState().session?.userId;
      if (!userId) throw new Error("Vui lòng đăng nhập để tải ảnh đại diện.");
      return avatarUploadApi.upload(asset, userId);
    },
  });
