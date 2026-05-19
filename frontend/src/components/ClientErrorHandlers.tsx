"use client";

import { useEffect } from "react";
import { logClientError } from "@/lib/client-error";

/**
 * Captura erros globais não tratados no navegador e imprime stack traces.
 */
export function ClientErrorHandlers() {
  useEffect(() => {
    function onError(event: ErrorEvent) {
      logClientError("window.onerror", event.error ?? event.message);
    }

    function onUnhandledRejection(event: PromiseRejectionEvent) {
      logClientError("unhandledrejection", event.reason);
    }

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);

    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  return null;
}
