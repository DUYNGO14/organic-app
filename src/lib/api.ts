import { dummyJsonUrl, env } from "@/config/env";
import { clearTokens, getTokenSnapshot, replaceTokens } from "@/utils/token";
import { create, isAxiosError, type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { z } from "zod";

type AuthConfig = InternalAxiosRequestConfig & {
  authGeneration?: number;
  retried?: boolean;
};

const api = create({
  baseURL: env.EXPO_PUBLIC_API_URL,
  timeout: 15_000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

const authClient = create({
  baseURL: dummyJsonUrl,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

export const tokenPairSchema = z.object({
  accessToken: z.string().trim().min(1),
  refreshToken: z.string().trim().min(1),
});

let onLogout: (() => void) | undefined;
export function setOnLogout(callback: () => void) {
  onLogout = callback;
  return () => {
    if (onLogout === callback) onLogout = undefined;
  };
}

api.interceptors.request.use(async (config: AuthConfig) => {
  // Only DummyJSON's private routes receive the DummyJSON bearer token.
  if (config.baseURL !== dummyJsonUrl || !config.url?.startsWith("/auth/") ||
      config.url === "/auth/login" || config.url === "/auth/refresh") return config;

  const snapshot = await getTokenSnapshot();
  if (config.retried && config.authGeneration !== snapshot.generation) {
    throw new Error("The session changed before the request could be retried.");
  }
  if (snapshot.tokens && !snapshot.tokens.legacySession) {
    config.authGeneration = snapshot.generation;
    config.headers.set("Authorization", `Bearer ${snapshot.tokens.accessToken}`);
  }
  return config;
});

let refresh: { generation: number; promise: Promise<boolean> } | undefined;

async function refreshSession(generation: number, refreshToken: string) {
  try {
    const { data } = await authClient.post("/auth/refresh", { refreshToken });
    return await replaceTokens(generation, tokenPairSchema.parse(data));
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (status === 400 || status === 401 || status === 403) {
      if (await clearTokens(generation)) onLogout?.();
    }
    throw error;
  }
}

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const original = error.config as AuthConfig | undefined;
  if (error.response?.status !== 401 || original?.authGeneration === undefined || original.retried) {
    throw error;
  }

  const { tokens, generation } = await getTokenSnapshot();
  if (original.authGeneration !== generation || !tokens) throw error;
  if (!tokens.refreshToken) {
    if (await clearTokens(generation)) onLogout?.();
    throw error;
  }

  if (original.headers.get("Authorization") === `Bearer ${tokens.accessToken}`) {
    if (refresh?.generation !== generation) {
      const promise = refreshSession(generation, tokens.refreshToken).finally(() => {
        if (refresh?.promise === promise) refresh = undefined;
      });
      refresh = { generation, promise };
    }
    if (!(await refresh.promise)) throw error;
  }

  original.retried = true;
  return api(original);
});

export default api;
