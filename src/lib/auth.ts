import type { AuthState } from "./types";

const AUTH_STORAGE_KEY = "tipstaff_auth";

/** Loads auth state from Chrome storage. */
export async function loadAuth(): Promise<AuthState> {
  return new Promise((resolve) => {
    chrome.storage.local.get(AUTH_STORAGE_KEY, (result) => {
      const stored = result[AUTH_STORAGE_KEY] as AuthState | undefined;
      resolve(stored ?? { isAuthenticated: false });
    });
  });
}

/** Persists auth state to Chrome storage. */
export async function saveAuth(state: AuthState): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [AUTH_STORAGE_KEY]: state }, resolve);
  });
}

/** Clears auth state from Chrome storage (sign-out). */
export async function clearAuth(): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.remove(AUTH_STORAGE_KEY, resolve);
  });
}
