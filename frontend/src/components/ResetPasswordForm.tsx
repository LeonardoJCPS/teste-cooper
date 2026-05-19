"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { ErrorStack } from "@/components/ErrorStack";
import { buildClientErrorState } from "@/lib/client-error";
import { fetchApi } from "@/lib/fetch-api";
import "@/styles/auth.css";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [errorStack, setErrorStack] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const tokenMissing = !token;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setErrorStack(undefined);

    if (password !== confirmPassword) {
      setErrors({ confirmPassword: ["As senhas não coincidem"] });
      return;
    }

    setLoading(true);

    try {
      const { ok, data } = await fetchApi("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      if (!ok) {
        setErrors(
          (data.error as Record<string, string[]>) ?? {
            _form: ["Não foi possível redefinir a senha."],
          }
        );
        setErrorStack(data.stack);
        return;
      }

      setSuccessMessage(
        (data.message as string) ?? "Senha redefinida com sucesso."
      );
      setTimeout(() => {
        router.push("/login");
        router.refresh();
      }, 2500);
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

  if (tokenMissing) {
    return (
      <div className="auth-page__form-wrapper">
        <Link href="/login" className="auth-page__back">
          ← Voltar ao login
        </Link>
        <h1 className="auth-page__title">Link inválido</h1>
        <p className="auth-page__subtitle" role="alert">
          Este link de redefinição está incompleto ou expirou. Solicite um novo
          e-mail.
        </p>
        <p className="auth-page__footer">
          <Link href="/forgot-password">Solicitar novo link</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="auth-page__form-wrapper">
      <Link href="/login" className="auth-page__back">
        ← Voltar ao login
      </Link>

      <h1 className="auth-page__title">Nova senha</h1>
      <p className="auth-page__subtitle">
        Escolha uma nova senha para a sua conta (mínimo 6 caracteres).
      </p>

      {successMessage ? (
        <div className="auth-page__success" role="status">
          <p>{successMessage}</p>
          <p>Redirecionando para o login...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate aria-label="Nova senha">
          {errors._form ? (
            <p className="form-error" role="alert">
              {errors._form[0]}
            </p>
          ) : null}
          <ErrorStack stack={errorStack} />

          <div className="form-group">
            <label htmlFor="reset-password" className="form-label">
              Nova senha
            </label>
            <input
              id="reset-password"
              type="password"
              className={`form-input${errors.password ? " form-input--error" : ""}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              minLength={6}
              aria-invalid={!!errors.password}
            />
            {errors.password ? (
              <span className="form-error" role="alert">
                {errors.password[0]}
              </span>
            ) : null}
          </div>

          <div className="form-group">
            <label htmlFor="reset-confirm-password" className="form-label">
              Confirmar senha
            </label>
            <input
              id="reset-confirm-password"
              type="password"
              className={`form-input${errors.confirmPassword ? " form-input--error" : ""}`}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
              minLength={6}
              aria-invalid={!!errors.confirmPassword}
            />
            {errors.confirmPassword ? (
              <span className="form-error" role="alert">
                {errors.confirmPassword[0]}
              </span>
            ) : null}
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
            {loading ? "Salvando..." : "Redefinir senha"}
          </button>
        </form>
      )}
    </div>
  );
}
