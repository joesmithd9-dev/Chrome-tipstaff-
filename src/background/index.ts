import type { ExtensionMessage, Authority } from "@lib/types";

const CONTEXT_MENU_ID = "add-authority";

/** Set up context menu on install */
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: CONTEXT_MENU_ID,
    title: "Add Authority to Tipstaff",
    contexts: ["page", "link", "selection"],
  });
});

/** Open side panel when the extension action button is clicked */
chrome.action.onClicked.addListener((tab) => {
  if (tab.id !== undefined) {
    chrome.sidePanel.open({ tabId: tab.id });
  }
});

/** Handle context menu click – extract authority from active tab and broadcast */
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== CONTEXT_MENU_ID || !tab?.id) return;

  chrome.tabs.sendMessage(
    tab.id,
    { type: "PING" } satisfies ExtensionMessage,
    (authority: Authority | null) => {
      if (chrome.runtime.lastError || !authority) return;

      const message: ExtensionMessage = {
        type: "EXTRACT_AUTHORITY",
        payload: authority,
      };

      // Broadcast to all extension views (side panel)
      chrome.runtime.sendMessage(message).catch(() => {
        // Side panel may not be open – store in local storage for later
        chrome.storage.local.set({ pendingAuthority: authority });
      });
    }
  );
});

/** Relay messages from content scripts to the side panel */
chrome.runtime.onMessage.addListener(
  (message: ExtensionMessage, _sender, sendResponse) => {
    if (message.type === "EXTRACT_AUTHORITY") {
      chrome.runtime.sendMessage(message).catch(() => {
        chrome.storage.local.set({ pendingAuthority: message.payload });
      });
    }
    sendResponse(true);
    return true;
  }
);
