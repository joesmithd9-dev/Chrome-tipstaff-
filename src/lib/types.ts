// Shared types for the Tipstaff Chrome Extension

/** A legal authority extracted from a web page */
export interface Authority {
  title: string;
  url: string;
  extractedAt: string;
  notes?: string;
}

/** Messages sent between content script, background, and side panel */
export type ExtensionMessage =
  | { type: "EXTRACT_AUTHORITY"; payload: Authority }
  | { type: "AUTHORITY_ADDED"; payload: Authority }
  | { type: "GET_AUTHORITY"; payload: { url: string } }
  | { type: "PING" };

/** Result returned by API calls */
export interface ApiResult<T> {
  data?: T;
  error?: string;
}

/** User session / auth state */
export interface AuthState {
  isAuthenticated: boolean;
  token?: string;
  userId?: string;
}
