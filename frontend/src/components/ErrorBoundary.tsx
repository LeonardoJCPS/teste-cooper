"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { logClientError, shouldShowErrorStack } from "@/lib/client-error";
import { formatErrorStack } from "@/lib/errors";
import "@/styles/errors.css";

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  error: Error | null;
};

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logClientError("ErrorBoundary", error);
    console.error("Component stack:", errorInfo.componentStack);
  }

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    const { error } = this.state;
    const showStack = shouldShowErrorStack();

    return (
      <div className="error-boundary" role="alert">
        <h1 className="error-boundary__title">Algo deu errado</h1>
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
          onClick={() => this.setState({ error: null })}
        >
          Tentar novamente
        </button>
      </div>
    );
  }
}
