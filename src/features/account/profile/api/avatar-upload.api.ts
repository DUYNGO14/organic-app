import type { ImagePickerAsset } from "expo-image-picker";
import { mediaUploadApi } from "@/features/media/media-upload.api";

export const avatarUploadApi = {
  upload: async (
    asset: Pick<ImagePickerAsset, "uri" | "fileName" | "mimeType">,
    userId: string,
  ) => {
    const media = await mediaUploadApi.upload(asset, {
      purpose: "avatar", visibility: "public",
      owner: { uploadedBy: userId, uploadedByType: "user" },
    });
    if (!media.mediaDomain || !media.path) throw new Error("Media response is missing the public avatar URL.");
    return `${media.mediaDomain.replace(/\/+$/, "")}${media.path}`;
  },
};
