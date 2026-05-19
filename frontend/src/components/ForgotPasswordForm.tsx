"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ErrorStack } from "@/components/ErrorStack";
import { buildClientErrorState } from "@/lib/client-error";
import { fetchApi } from "@/lib/fetch-api";
import "@/styles/auth.css";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [errorStack, setErrorStack] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setErrorStack(undefined);
    setSuccessMessage(null);
    setLoading(true);

    try {
      const { ok, data } = await fetchApi("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!ok) {
        setErrors(
          (data.error as Record<string, string[]>) ?? {
            _form: ["Não foi possível enviar o e-mail. Tente novamente."],
          }
        );
        setErrorStack(data.stack);
        return;
      }

      setSuccessMessage(
        (data.message as string) ??
          "Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha."
      );
    } catch (error) {
      const clientError = buildClientErrorState(
        "Erro de conexão. Tente novamente.",
        error
      );
      setErrors({ _form: [clientError.message] });
      setErrorStack(clientError.stack);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page__form-wrapper">
      <Link href="/login" className="auth-page__back">
        ← Voltar ao login
      </Link>

      <h1 className="auth-page__title">Recuperar senha</h1>
      <p className="auth-page__subtitle">
        Informe o e-mail da sua conta. Enviaremos um link para redefinir a senha.
      </p>

      {successMessage ? (
        <div className="auth-page__success" role="status">
          <p>{successMessage}</p>
          <p className="auth-page__footer" style={{ marginTop: "var(--space-lg)" }}>
            <Link href="/login">Voltar ao login</Link>
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate aria-label="Recuperar senha">
          {errors._form ? (
            <p className="form-error" role="alert">
              {errors._form[0]}
            </p>
          ) : null}
          <ErrorStack stack={errorStack} />

          <div className="form-group">
            <label htmlFor="forgot-email" className="form-label">
              E-mail
            </label>
            <input
              id="forgot-email"
              type="email"
              className={`form-input${errors.email ? " form-input--error" : ""}`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              aria-invalid={!!errors.email}
            />
            {errors.email ? (
              <span className="form-error" role="alert">
                {errors.email[0]}
              </span>
            ) : null}
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
            {loading ? "Enviando..." : "Enviar link"}
          </button>
        </form>
      )}
    </div>
  );
}
