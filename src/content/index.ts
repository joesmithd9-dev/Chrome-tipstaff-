import { extractPageAuthority } from "@lib/extractors";
import type { ExtensionMessage, Authority } from "@lib/types";

/**
 * Listen for messages from the background service worker.
 * Responds to PING with the extracted authority for the current page.
 */
chrome.runtime.onMessage.addListener(
  (
    message: ExtensionMessage,
    _sender,
    sendResponse: (authority: Authority | null) => void
  ) => {
    if (message.type === "PING") {
      sendResponse(extractPageAuthority());
      return true;
    }
  }
);
