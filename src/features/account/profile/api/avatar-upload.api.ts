import { env } from "@/config/env";
import api, { postWithBearer } from "@/lib/axios";
import type { ImagePickerAsset } from "expo-image-picker";
import { Platform } from "react-native";
import {
  uploadTokenSchema,
  uploadedMediaSchema,
} from "../schemas/avatar-upload.schema";

function responseData(value: unknown) {
  return value && typeof value === "object" && "data" in value
    ? value.data
    : value;
}

function getMediaClient() {
  const client =
    Platform.OS === "ios"
      ? env.EXPO_PUBLIC_MEDIA_CLIENT_IOS
      : env.EXPO_PUBLIC_MEDIA_CLIENT_ANDROID;
  const secret =
    Platform.OS === "ios"
      ? env.EXPO_PUBLIC_MEDIA_CLIENT_SECRET_IOS
      : env.EXPO_PUBLIC_MEDIA_CLIENT_SECRET_ANDROID;

  if (!env.EXPO_PUBLIC_UPLOAD_URL || !client || !secret) {
    throw new Error("Thiếu cấu hình upload ảnh đại diện.");
  }

  return { baseUrl: env.EXPO_PUBLIC_UPLOAD_URL, client, secret };
}

async function requestUploadToken() {
  const { baseUrl, client, secret } = getMediaClient();
  const { data } = await api.post<unknown>(
    `${baseUrl}/media/upload/token`,
    {},
    { headers: { "x-media-client": client, "x-media-client-secret": secret } },
  );
  return uploadTokenSchema.parse(responseData(data));
}

export const avatarUploadApi = {
  upload: async (
    asset: Pick<ImagePickerAsset, "uri" | "fileName" | "mimeType">,
  ) => {
    const { baseUrl } = getMediaClient();
    const token = await requestUploadToken();
    const formData = new FormData();
    const mimeType = asset.mimeType || "image/jpeg";
    const extension = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
    formData.append("file", {
      uri: asset.uri,
      name: `avatar.${extension}`,
      type: mimeType,
    } as unknown as Blob);

    const data = await postWithBearer<unknown>(
      `${baseUrl}/media/upload`,
      formData,
      token.accessToken,
      {
        params: { purpose: "avatar", visibility: "public" },
        timeout: 60_000,
      },
    );
    const media = uploadedMediaSchema.parse(responseData(data));
    return `${media.mediaDomain.replace(/\/+$/, "")}${media.path}`;
  },
};
