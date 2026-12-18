import { useMutation } from "@tanstack/react-query";
import type { ImagePickerAsset } from "expo-image-picker";
import { useAuthStore } from "@/features/auth";
import { avatarUploadApi } from "../api/avatar-upload.api";
import { avatarUploadKeys } from "./avatar-upload.keys";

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
