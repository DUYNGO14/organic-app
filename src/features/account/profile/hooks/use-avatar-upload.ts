import { useMutation } from "@tanstack/react-query";
import type { ImagePickerAsset } from "expo-image-picker";
import { avatarUploadApi } from "../api/avatar-upload.api";
import { avatarUploadKeys } from "./avatar-upload.keys";

export const useAvatarUpload = () =>
  useMutation({
    mutationKey: avatarUploadKeys.mutation(),
    meta: { silent: true },
    mutationFn: (asset: ImagePickerAsset) => avatarUploadApi.upload(asset),
  });
