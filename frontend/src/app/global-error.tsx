"use client";

import { useEffect } from "react";
import { logClientError, shouldShowErrorStack } from "@/lib/client-error";
import { formatErrorStack } from "@/lib/errors";
import "@/styles/globals.css";
import "@/styles/errors.css";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    logClientError("app/global-error.tsx", error);
  }, [error]);

  const showStack = shouldShowErrorStack();

  return (
    <html lang="pt-BR">
      <body>
        <div className="error-boundary container" role="alert">
          <h1 className="error-boundary__title">Erro crítico</h1>
          <p className="error-boundary__message">{error.message}</p>
          {showStack ? (
            <div className="error-stack">
              <span className="error-stack__label">Stack trace</span>
              <pre>{formatErrorStack(error)}</pre>
            </div>
          ) : null}
          <button
            type="button"
            className="btn btn--primary"
            style={{ marginTop: "1rem" }}
            onClick={reset}
          >
            Tentar novamente
          </button>
        </div>
      </body>
    </html>
  );
}
