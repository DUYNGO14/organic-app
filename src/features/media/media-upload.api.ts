import { env } from "@/config/env";
import api, { postWithBearer } from "@/lib/axios";
import type { ImagePickerAsset } from "expo-image-picker";
import { Platform } from "react-native";
import { mediaUploadTokenSchema, uploadedMediaSchema } from "./media-upload.schema";

type UploadAsset = Pick<ImagePickerAsset, "uri" | "fileName" | "mimeType">;
type UploadOptions = { purpose: string; visibility: "public" | "private" };
const unwrap = (value: unknown): unknown => value && typeof value === "object" && "data" in value ? (value as { data: unknown }).data : value;

function config() {
  const client = Platform.OS === "ios" ? env.EXPO_PUBLIC_MEDIA_CLIENT_IOS : env.EXPO_PUBLIC_MEDIA_CLIENT_ANDROID;
  const secret = Platform.OS === "ios" ? env.EXPO_PUBLIC_MEDIA_CLIENT_SECRET_IOS : env.EXPO_PUBLIC_MEDIA_CLIENT_SECRET_ANDROID;
  if (!env.EXPO_PUBLIC_UPLOAD_URL || !client || !secret) throw new Error("Thiếu cấu hình upload tệp.");
  return { baseUrl: env.EXPO_PUBLIC_UPLOAD_URL, client, secret };
}

export const mediaUploadApi = {
  upload: async (asset: UploadAsset, options: UploadOptions) => {
    const { baseUrl, client, secret } = config();
    const tokenResponse = await api.post<unknown>(`${baseUrl}/media/upload/token`, { purpose: options.purpose }, {
      headers: { "x-media-client": client, "x-media-client-secret": secret },
    });
    const token = mediaUploadTokenSchema.parse(unwrap(tokenResponse.data));
    const mimeType = asset.mimeType || "image/jpeg";
    const extension = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : mimeType === "application/pdf" ? "pdf" : "jpg";
    const formData = new FormData();
    formData.append("file", { uri: asset.uri, name: asset.fileName || `upload.${extension}`, type: mimeType } as unknown as Blob);
    const response = await postWithBearer<unknown>(`${baseUrl}/media/upload`, formData, token.accessToken, {
      params: options, timeout: 60_000,
    });
    return uploadedMediaSchema.parse(unwrap(response));
  },
};
