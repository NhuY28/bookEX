import { t } from "../locales";
import { create } from "zustand";
import api, { getErrorMessage } from "../lib/api";
import type { SafeUser } from "../types";

interface AuthState {
  user: SafeUser | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  updateProfile: (data: {
    fullName?: string;
    phone?: string | null;
    address?: string | null;
  }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => {
  const savedToken = localStorage.getItem("lib_token");
  const savedUser = localStorage.getItem("lib_user")
    ? JSON.parse(localStorage.getItem("lib_user")!)
    : null;

  return {
    user: savedUser,
    token: savedToken,
    isLoading: false,
    error: null,

    login: async (email, password) => {
      set({ isLoading: true, error: null });
      try {
        const response = await api.post("/auth/login", { email, password });
        const { user, token } = response.data.data;
        localStorage.setItem("lib_token", token);
        localStorage.setItem("lib_user", JSON.stringify(user));
        set({ user, token, isLoading: false });
      } catch (err) {
        const message = getErrorMessage(err, t("authStore.signInFailed"));
        set({ error: message, isLoading: false });
        throw new Error(message, { cause: err });
      }
    },

    register: async (data) => {
      set({ isLoading: true, error: null });
      try {
        const response = await api.post("/auth/register", data);
        const { user, token } = response.data.data;
        localStorage.setItem("lib_token", token);
        localStorage.setItem("lib_user", JSON.stringify(user));
        set({ user, token, isLoading: false });
      } catch (err) {
        const message = getErrorMessage(err, t("authStore.registrationFailed"));
        set({ error: message, isLoading: false });
        throw new Error(message, { cause: err });
      }
    },

    logout: async () => {
      try {
        await api.post("/auth/logout");
      } catch {
        // ignore
      } finally {
        localStorage.removeItem("lib_token");
        localStorage.removeItem("lib_user");
        set({ user: null, token: null });
      }
    },

    checkAuth: async () => {
      const token = localStorage.getItem("lib_token");
      if (!token) {
        set({ user: null, token: null });
        return;
      }
      try {
        const response = await api.get("/auth/me");
        const user = response.data.data;
        localStorage.setItem("lib_user", JSON.stringify(user));
        set({ user, token });
      } catch {
        localStorage.removeItem("lib_token");
        localStorage.removeItem("lib_user");
        set({ user: null, token: null });
      }
    },

    updateProfile: async (data) => {
      set({ isLoading: true });
      try {
        const response = await api.put("/auth/profile", data);
        const user = response.data.data;
        localStorage.setItem("lib_user", JSON.stringify(user));
        set({ user, isLoading: false });
      } catch (err) {
        set({ isLoading: false });
        throw new Error(getErrorMessage(err, t("authStore.couldNotUpdateProfile")), {
          cause: err,
        });
      }
    },

    changePassword: async (currentPassword, newPassword) => {
      set({ isLoading: true });
      try {
        await api.post("/auth/change-password", {
          currentPassword,
          newPassword,
        });
        set({ isLoading: false });
      } catch (err) {
        set({ isLoading: false });
        throw new Error(getErrorMessage(err, t("authStore.couldNotChangePassword")), {
          cause: err,
        });
      }
    },
  };
});
