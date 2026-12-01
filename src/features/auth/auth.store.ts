import { storage } from "@/utils/secure-store";
import type { AuthSession } from "@/types/user";
import { create } from "zustand";

const ONBOARDING_KEY = "organic-onboarding-complete";

type AuthState = {
  phase: "hydrating" | "restoring" | "ready";
  session: AuthSession | null;
  hasCompletedOnboarding: boolean;
  hydrateOnboarding: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  setSession: (session: AuthSession | null) => void;
  setPhase: (phase: AuthState["phase"]) => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  phase: "hydrating",
  session: null,
  hasCompletedOnboarding: false,
  hydrateOnboarding: async () => {
    const completed = await storage.getBoolean(ONBOARDING_KEY).catch(() => false);
    set({ hasCompletedOnboarding: completed });
  },
  completeOnboarding: async () => {
    await storage.setBoolean(ONBOARDING_KEY, true);
    set({ hasCompletedOnboarding: true });
  },
  setSession: (session) => set({ session, phase: "ready" }),
  setPhase: (phase) => set({ phase }),
}));
