import { useMutation } from "@tanstack/react-query";
import type { ImagePickerAsset } from "expo-image-picker";
import { avatarUploadApi } from "../api/avatar-upload.api";
import { accountKeys } from "./account.keys";

export const useAvatarUpload = () =>
  useMutation({
    mutationKey: accountKeys.avatarUpload(),
    meta: { silent: true },
    mutationFn: (asset: ImagePickerAsset) => avatarUploadApi.upload(asset),
  });
