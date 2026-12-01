import { useCartStore } from "@/features/cart";
import { setOnLogout } from "@/lib/api";
import { clearTokens, getTokenSnapshot, migrateLegacyTokens, saveTokens } from "@/utils/token";
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { getCurrentUser, login } from "../api/auth.api";
import { authApiBaseUrl } from "../api/auth.config";
import { loginWithProvider } from "../api/auth.service";
import { useAuthStore } from "../auth.store";
import type { CurrentUser } from "../schemas/auth-user.schema";
import { clearPendingMemberAction } from "../store/member-access";
import { authKeys } from "./auth.keys";

const currentUserOptions = queryOptions({
  queryKey: authKeys.me(),
  queryFn: ({ signal }) => getCurrentUser(signal),
  networkMode: "always",
  retry: false,
});

function activateSession(user: CurrentUser) {
  useAuthStore.getState().setSession({
    userData: { email: user.email, name: `${user.firstName} ${user.lastName}`.trim() },
    phone: user.phone,
  });
}

export function useCurrentUser(enabled: boolean) {
  return useQuery({ ...currentUserOptions, enabled });
}

export function useLogin() {
  const client = useQueryClient();
  return useMutation({
    mutationKey: authKeys.login(),
    meta: { silent: true },
    gcTime: 0,
    networkMode: "always",
    mutationFn: async (input: Parameters<typeof login>[0]) => {
      const tokens = await login(input);
      const generation = await saveTokens(tokens);
      try {
        client.removeQueries({ queryKey: authKeys.me() });
        const user = await client.fetchQuery(currentUserOptions);
        if ((await getTokenSnapshot()).generation === generation) activateSession(user);
      } catch (error) {
        await clearTokens(generation);
        throw error;
      }
    },
  });
}

export function useSocialLogin() {
  return useMutation({
    meta: { silent: true },
    gcTime: 0,
    networkMode: "always",
    mutationFn: async (provider: Parameters<typeof loginWithProvider>[0]) => {
      const result = await loginWithProvider(provider);
      if (!result) return;
      const { userData, accessToken, refreshToken } = result;
      const legacySession = { userData, phone: userData.phone };
      await saveTokens({ accessToken, refreshToken, legacySession });
      useAuthStore.getState().setSession(legacySession);
    },
  });
}

function resetSession(client: ReturnType<typeof useQueryClient>) {
  clearPendingMemberAction();
  useCartStore.getState().reset();
  client.clear();
  useAuthStore.getState().setSession(null);
}

export function useSignOut() {
  const client = useQueryClient();
  return async () => {
    try {
      await clearTokens();
    } finally {
      resetSession(client);
    }
  };
}

export function useSessionBootstrap() {
  const client = useQueryClient();
  const phase = useAuthStore((state) => state.phase);
  const setPhase = useAuthStore((state) => state.setPhase);
  const [loginRequired, setLoginRequired] = useState(false);
  const acknowledgeLogin = useCallback(() => setLoginRequired(false), []);
  const profile = useCurrentUser(phase === "restoring");
  const signOut = useSignOut();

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
        await migrateLegacyTokens(Boolean(authApiBaseUrl));
        const { tokens } = await getTokenSnapshot();
        if (!active) return;
        if (tokens?.legacySession && authApiBaseUrl) {
          useAuthStore.getState().setSession(tokens.legacySession);
        }
        setPhase(tokens?.accessToken && !tokens.legacySession ? "restoring" : "ready");
      } catch {
        if (active) setPhase("ready");
      }
    }
    void hydrate();
    return () => { active = false; };
  }, [setPhase]);

  useEffect(() => {
    if (phase !== "restoring" || !profile.data) return;
    activateSession(profile.data);
  }, [phase, profile.data]);

  return {
    isLoading: phase !== "ready" && !profile.isError,
    error: phase === "restoring" ? profile.error : null,
    isRetrying: profile.isFetching,
    loginRequired,
    acknowledgeLogin,
    retry: () => { void profile.refetch(); },
    discard: async () => {
      // Allow guest browsing even when device storage is unavailable.
      await signOut().catch(() => undefined);
    },
  };
}
