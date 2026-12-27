import { useEffect, useState } from "react";

import config from "../../../core/config.js";
import Button from "../../../shared/components/Button.jsx";
import { useToast } from "../../../shared/components/useToast.js";

export default function ServiceWorkerManager() {
  const toast = useToast();
  const [updateReady, setUpdateReady] = useState(false);

  useEffect(() => {
    if (!config.offlineEnabled) return undefined;
    if (import.meta.env.DEV) return undefined;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return undefined;

    let registration;
    let cancelled = false;

    const register = async () => {
      try {
        registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
        if (cancelled) return;

        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              setUpdateReady(true);
            }
          });
        });
      } catch {
        return;
      }
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register);

    return () => {
      cancelled = true;
      window.removeEventListener("load", register);
    };
  }, []);

  useEffect(() => {
    if (!updateReady) return undefined;
    toast.info(
      "Update available",
      "A new version of Talish Talks is ready. Reload to apply it.",
    );
  }, [updateReady, toast]);

  if (!updateReady) return null;

  return (
    <div
      style={{
        position: "fixed",
        zIndex: 300,
        left: "50%",
        transform: "translateX(-50%)",
        bottom: "calc(var(--space-6) + var(--safe-bottom))",
        display: "flex",
        alignItems: "center",
        gap: "var(--space-3)",
        padding: "var(--space-3) var(--space-4)",
        background: "var(--surface-inverse)",
        color: "var(--text-inverse)",
        borderRadius: "var(--radius-md)",
        boxShadow: "var(--shadow-lg)",
      }}
    >
      <span style={{ fontSize: "var(--text-sm)" }}>A new version is ready.</span>
      <Button size="sm" onClick={() => window.location.reload()}>
        Reload
      </Button>
    </div>
  );
}
