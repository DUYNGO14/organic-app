import { env } from "@/config/env";
import { posthog } from "@/config/posthog";
import { useCartStore } from "@/features/cart";
import { setOnLogout } from "@/lib/axios";
import { clearTokens, getTokenSnapshot, saveTokens, type SessionTokens } from "@/utils/token";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { getSession, login, logout } from "../api/auth.api";
import { useAuthStore } from "../auth.store";
import { clearPendingMemberAction } from "../store/member-access";
import { authKeys } from "./auth.keys";

function activateSession(profile: SessionTokens["profile"]) {
  posthog?.identify(profile.userId, {
    email: profile.email,
    ...(profile.name ? { name: profile.name } : {}),
  });
  posthog?.logger.info("auth session activated");
  useAuthStore.getState().setSession({
    userData: { name: profile.name, email: profile.email },
  });
}

export function useLogin() {
  return useMutation({
    mutationKey: authKeys.login(),
    meta: { silent: true },
    gcTime: 0,
    networkMode: "always",
    mutationFn: async (input: Parameters<typeof login>[0]) => {
      const { accessToken, refreshToken, user } = await login(input);
      const storefrontBaseUrl = env.EXPO_PUBLIC_API_URL;
      if (!storefrontBaseUrl) return;
      const profile = {
        userId: user.userId,
        name: user.displayName?.trim() || user.fullname?.trim() || undefined,
        email: user.email ?? input.email,
      };
      await saveTokens({ accessToken, refreshToken, storefrontBaseUrl, profile });
      activateSession(profile);
    },
  });
}

function resetSession(client: ReturnType<typeof useQueryClient>) {
  clearPendingMemberAction();
  useCartStore.getState().reset();
  client.clear();
  posthog?.logger.info("auth session reset");
  posthog?.reset();
  useAuthStore.getState().setSession(null);
}

export function useSignOut() {
  const client = useQueryClient();
  return async () => {
    const { generation, tokens } = await getTokenSnapshot();
    if (tokens?.storefrontBaseUrl && tokens.storefrontBaseUrl === env.EXPO_PUBLIC_API_URL) {
      await logout();
    }
    if (await clearTokens(generation)) {
      posthog?.logger.info("user sign-out completed");
      posthog?.capture("user_signed_out");
      resetSession(client);
    }
  };
}

async function validateSession(signal?: AbortSignal) {
  const session = await getSession(signal);
  const { tokens, generation } = await getTokenSnapshot();
  return { profile: tokens?.profile?.userId === session.userId ? tokens.profile : null, generation };
}

export function useSessionBootstrap() {
  const client = useQueryClient();
  const phase = useAuthStore((state) => state.phase);
  const setPhase = useAuthStore((state) => state.setPhase);
  const [loginRequired, setLoginRequired] = useState(false);
  const acknowledgeLogin = useCallback(() => setLoginRequired(false), []);
  const session = useQuery({
    queryKey: authKeys.session(),
    queryFn: ({ signal }) => validateSession(signal),
    enabled: phase === "restoring",
    networkMode: "always",
    retry: false,
  });

  useEffect(() => setOnLogout(() => {
    const auth = useAuthStore.getState();
    resetSession(client);
    if (auth.session || auth.phase === "restoring") setLoginRequired(true);
  }), [client]);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        await useAuthStore.getState().hydrateOnboarding();
        const { tokens, generation } = await getTokenSnapshot();
        if (!active) return;
        const baseUrl = env.EXPO_PUBLIC_API_URL;
        if (baseUrl && tokens?.storefrontBaseUrl === baseUrl && tokens.profile?.userId) {
          setPhase("restoring");
          return;
        }
        if (baseUrl && tokens) await clearTokens(generation);
        if (active) setPhase("ready");
      } catch {
        if (active) setPhase("ready");
      }
    }
    void hydrate();
    return () => { active = false; };
  }, [setPhase]);

  useEffect(() => {
    const verified = session.data;
    if (phase !== "restoring" || !verified) return;
    if (verified.profile) {
      activateSession(verified.profile);
    } else {
      void clearTokens(verified.generation).catch(() => undefined).finally(() => resetSession(client));
    }
  }, [client, phase, session.data]);

  return {
    isLoading: phase !== "ready" && !session.isError,
    error: phase === "restoring" ? session.error : null,
    isRetrying: session.isFetching,
    loginRequired,
    acknowledgeLogin,
    retry: () => { void session.refetch(); },
    discard: async () => {
      await clearTokens().catch(() => undefined);
      resetSession(client);
    },
  };
}
