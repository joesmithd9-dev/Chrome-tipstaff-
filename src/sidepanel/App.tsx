import { useEffect, useState, useCallback } from "react";
import type { Authority, ExtensionMessage } from "@lib/types";

type Status = "idle" | "adding" | "success" | "error";

export default function App() {
  const [authorities, setAuthorities] = useState<Authority[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [pendingAuthority, setPendingAuthority] = useState<Authority | null>(
    null
  );

  /** Load any authority queued while the panel was closed */
  useEffect(() => {
    chrome.storage.local.get("pendingAuthority", (result) => {
      if (result.pendingAuthority) {
        setPendingAuthority(result.pendingAuthority as Authority);
        chrome.storage.local.remove("pendingAuthority");
      }
    });
  }, []);

  /** Listen for authorities pushed from the background worker */
  useEffect(() => {
    const handler = (message: ExtensionMessage) => {
      if (message.type === "EXTRACT_AUTHORITY") {
        setPendingAuthority(message.payload);
      }
    };
    chrome.runtime.onMessage.addListener(handler);
    return () => chrome.runtime.onMessage.removeListener(handler);
  }, []);

  /** Capture authority from the active tab on demand */
  const captureCurrentPage = useCallback(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab?.id) return;
      chrome.tabs.sendMessage(
        tab.id,
        { type: "PING" } satisfies ExtensionMessage,
        (authority: Authority | null) => {
          if (chrome.runtime.lastError || !authority) return;
          setPendingAuthority(authority);
        }
      );
    });
  }, []);

  /** Add the pending authority to the local list (and later to API) */
  const handleAdd = useCallback(async () => {
    if (!pendingAuthority) return;
    setStatus("adding");
    setErrorMsg("");

    try {
      // TODO: replace with real API call using addAuthority() from @lib/api
      await new Promise<void>((resolve) => setTimeout(resolve, 400));
      setAuthorities((prev) => [pendingAuthority, ...prev]);
      setPendingAuthority(null);
      setStatus("success");
      setTimeout(() => setStatus("idle"), 2000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Unknown error");
      setStatus("error");
    }
  }, [pendingAuthority]);

  return (
    <div className="container">
      <header className="header">
        <h1 className="title">⚖️ Tipstaff</h1>
        <p className="subtitle">Authority Tracker</p>
      </header>

      <section className="capture-section">
        <button className="btn btn-secondary" onClick={captureCurrentPage}>
          📋 Capture Current Page
        </button>

        {pendingAuthority && (
          <div className="authority-preview">
            <p className="preview-label">Ready to add:</p>
            <p className="preview-title" title={pendingAuthority.title}>
              {pendingAuthority.title}
            </p>
            <a
              className="preview-url"
              href={pendingAuthority.url}
              target="_blank"
              rel="noreferrer"
              title={pendingAuthority.url}
            >
              {pendingAuthority.url}
            </a>
            <button
              className="btn btn-primary"
              onClick={handleAdd}
              disabled={status === "adding"}
            >
              {status === "adding" ? "Adding…" : "✚ Add Authority"}
            </button>
          </div>
        )}

        {status === "success" && (
          <p className="feedback success">✓ Authority added!</p>
        )}
        {status === "error" && (
          <p className="feedback error">✕ {errorMsg}</p>
        )}
      </section>

      <section className="list-section">
        <h2 className="list-heading">
          Added Authorities{" "}
          <span className="badge">{authorities.length}</span>
        </h2>

        {authorities.length === 0 ? (
          <p className="empty-state">
            No authorities added yet. Right-click any page or use the button
            above.
          </p>
        ) : (
          <ul className="authority-list">
            {authorities.map((auth) => (
              <li key={`${auth.url}-${auth.extractedAt}`} className="authority-item">
                <p className="item-title">{auth.title}</p>
                <a
                  className="item-url"
                  href={auth.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {auth.url}
                </a>
                <time className="item-time" dateTime={auth.extractedAt}>
                  {new Date(auth.extractedAt).toLocaleString()}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
