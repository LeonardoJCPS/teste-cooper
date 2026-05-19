"use client";

import { useEffect } from "react";
import { logClientError, shouldShowErrorStack } from "@/lib/client-error";
import { formatErrorStack } from "@/lib/errors";
import "@/styles/errors.css";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    logClientError("app/error.tsx", error);
  }, [error]);

  const showStack = shouldShowErrorStack();

  return (
    <div className="error-boundary container" role="alert">
      <h1 className="error-boundary__title">Erro na aplicação</h1>
      <p className="error-boundary__message">{error.message}</p>
      {error.digest ? (
        <p className="error-boundary__message">
          <small>Digest: {error.digest}</small>
        </p>
      ) : null}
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
  );
}
