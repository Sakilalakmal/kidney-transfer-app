import { create } from "zustand";

import type { AuthUser } from "../types/api";

type AuthState = {
  bootstrapped: boolean;
  hasCompletedOnboarding: boolean;
  token: string | null;
  user: AuthUser | null;
  finishBootstrap: () => void;
  completeOnboarding: () => void;
  setSession: (token: string, user: AuthUser) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  bootstrapped: false,
  hasCompletedOnboarding: false,
  token: null,
  user: null,
  finishBootstrap: () => set({ bootstrapped: true }),
  completeOnboarding: () => set({ hasCompletedOnboarding: true }),
  setSession: (token, user) => set({ token, user, hasCompletedOnboarding: true }),
  logout: () => set({ token: null, user: null }),
}));

