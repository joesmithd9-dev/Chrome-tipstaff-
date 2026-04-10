import type { Authority } from "./types";

/**
 * Extracts the current page title and URL from the active tab's document.
 * Intended to run inside a content script context.
 */
export function extractPageAuthority(): Authority {
  return {
    title: document.title || "(no title)",
    url: window.location.href,
    extractedAt: new Date().toISOString(),
  };
}
