import { env } from "@/config/env";
import { getApiErrorCode } from "@/lib/api-error";
import { clearTokens, getTokenSnapshot, markRefreshPending, replaceTokens } from "@/utils/token";
import { create, isAxiosError, type AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from "axios";
import { z } from "zod";

type AuthConfig = InternalAxiosRequestConfig & {
  authGeneration?: number;
  retried?: boolean;
  requireSession?: boolean;
};

const api = create({
  baseURL: env.EXPO_PUBLIC_API_URL,
  timeout: 15_000,
  headers: { Accept: "application/json", "Content-Type": "application/json" },
});

export function getWithSession<TResponse>(url: string, config?: AxiosRequestConfig) {
  const requestConfig: AxiosRequestConfig & { requireSession: true } = {
    ...config,
    requireSession: true,
  };
  return api.get<TResponse>(url, requestConfig);
}

const authClient = create({
  baseURL: env.EXPO_PUBLIC_API_URL,
  timeout: 15_000,
  headers: { "Content-Type": "application/json" },
});

export async function postWithBearer<TResponse>(
  url: string,
  body: FormData,
  bearerToken: string,
  config: Pick<AxiosRequestConfig, "params" | "timeout"> = {},
) {
  const { data } = await api.post<TResponse>(url, body, {
    ...config,
    headers: {
      Authorization: `Bearer ${bearerToken}`,
      "Content-Type": "multipart/form-data",
    },
  });
  return data;
}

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
  const baseUrl = env.EXPO_PUBLIC_API_URL;
  if (!baseUrl || config.baseURL !== baseUrl ||
      (!config.requireSession && config.url !== "/auth/session" && config.url !== "/auth/logout")) return config;

  const snapshot = await getTokenSnapshot();
  if (config.retried && config.authGeneration !== snapshot.generation) {
    throw new Error("The session changed before the request could be retried.");
  }
  if (snapshot.tokens?.storefrontBaseUrl === baseUrl) {
    config.authGeneration = snapshot.generation;
    config.headers.set("Authorization", `Bearer ${snapshot.tokens.accessToken}`);
  }
  return config;
});

let refresh: { generation: number; promise: Promise<boolean> } | undefined;
let uncertainRefresh: { generation: number; error: unknown } | undefined;

async function refreshSession(generation: number, refreshToken: string) {
  // Persist this before sending so a restart cannot replay a possibly consumed token.
  if (!(await markRefreshPending(generation))) return false;
  try {
    const { data } = await authClient.post<unknown>("/auth/refresh", { refreshToken });
    const result = z.object({
      success: z.literal(true),
      code: z.literal("TOKEN_REFRESHED"),
      data: tokenPairSchema,
    }).parse(data);
    return await replaceTokens(generation, result.data);
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401 && getApiErrorCode(error) === "INVALID_SESSION") {
      if (await clearTokens(generation)) onLogout?.();
    } else {
      // The server may already have consumed this rotating refresh token.
      uncertainRefresh = { generation, error };
    }
    throw error;
  }
}

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const original = error.config as AuthConfig | undefined;
  if (error.response?.status !== 401 || getApiErrorCode(error) !== "INVALID_SESSION" ||
      original?.authGeneration === undefined) {
    throw error;
  }

  const { tokens, generation } = await getTokenSnapshot();
  if (original.authGeneration !== generation || !tokens) throw error;
  if (original.retried || !tokens.refreshToken) {
    if (await clearTokens(generation)) onLogout?.();
    throw error;
  }

  if (original.headers.get("Authorization") === `Bearer ${tokens.accessToken}`) {
    if (uncertainRefresh?.generation === generation) throw uncertainRefresh.error;
    if (refresh?.generation !== generation) {
      if (tokens.refreshPending) {
        if (await clearTokens(generation)) onLogout?.();
        throw error;
      }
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
