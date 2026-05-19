"use client";

import "@/styles/errors.css";

type ErrorStackProps = {
  stack?: string;
  label?: string;
};

export function ErrorStack({ stack, label = "Stack trace" }: ErrorStackProps) {
  if (!stack) return null;

  return (
    <div className="error-stack" role="region" aria-label={label}>
      <span className="error-stack__label">{label}</span>
      <pre>{stack}</pre>
    </div>
  );
}
