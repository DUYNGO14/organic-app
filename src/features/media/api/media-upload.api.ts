import { env } from "@/config/env";
import { mediaUploadTokenSchema, uploadedMediaSchema } from "@/features/media/schemas/media-upload.schema";
import api, { postWithBearer } from "@/lib/axios";
import type { AxiosRequestConfig } from 'axios';
import { Platform } from "react-native";

type UploadAsset = { uri: string; fileName?: string | null; mimeType?: string | null; size?: number };
type UploadOptions = {
  purpose: string;
  visibility: "public" | "private";
  owner: { uploadedBy: string; uploadedByType: "user" | "seller" };
  signal?: AbortSignal;
  onTiming?: (stage: string, milliseconds: number) => void;
};
const unwrap = (value: unknown): unknown => value && typeof value === "object" && "data" in value ? (value as { data: unknown }).data : value;

function config() {
  const client = Platform.OS === "ios" ? env.EXPO_PUBLIC_MEDIA_CLIENT_IOS : env.EXPO_PUBLIC_MEDIA_CLIENT_ANDROID;
  const secret = Platform.OS === "ios" ? env.EXPO_PUBLIC_MEDIA_CLIENT_SECRET_IOS : env.EXPO_PUBLIC_MEDIA_CLIENT_SECRET_ANDROID;
  if(!env.EXPO_PUBLIC_UPLOAD_URL || !client || !secret) throw new Error("Thiếu cấu hình upload tệp.");
  return { baseUrl: env.EXPO_PUBLIC_UPLOAD_URL, client, secret };
}

export const mediaUploadApi = {
  getPrivateReadCredentials: async (purpose: string, signal?: AbortSignal) => {
    const { baseUrl, client, secret } = config();
    const { data } = await api.post<unknown>(`${baseUrl}/media/upload/token`, { purpose }, {
      headers: { "x-media-client": client, "x-media-client-secret": secret },
      signal,
    });
    const token = mediaUploadTokenSchema.parse(unwrap(data));
    return {
      url: `${baseUrl}/media/private/`,
      accessToken: token.accessToken,
    };
  },
  upload: async (asset: UploadAsset, options: UploadOptions) => {
    const tokenBody = { purpose: options.purpose, ...options.owner };
    const { baseUrl, client, secret } = config();
    const tokenStart = Date.now();
    const tokenResponse = await api.post<unknown>(`${baseUrl}/media/upload/token`, tokenBody, {
      headers: { "x-media-client": client, "x-media-client-secret": secret },
      signal: options.signal,
    }).finally(() => options.onTiming?.('token', Date.now() - tokenStart));
    const token = mediaUploadTokenSchema.parse(unwrap(tokenResponse.data));
    const mimeType = asset.mimeType || "image/jpeg";
    const extension = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : mimeType === "application/pdf" ? "pdf" : "jpg";
    const formData = new FormData();
    formData.append("file", { uri: asset.uri, name: asset.fileName || `upload.${extension}`, type: mimeType } as unknown as Blob);
    const uploadStart = Date.now();
    const request: AxiosRequestConfig = {
      params: { purpose: options.purpose, visibility: options.visibility }, timeout: 60_000,
      signal: options.signal,
    };
    const response = await postWithBearer<unknown>(`${baseUrl}/media/upload`, formData, token.accessToken, request)
      .finally(() => options.onTiming?.('transfer', Date.now() - uploadStart));
    return uploadedMediaSchema.parse(unwrap(response));
  },
};
