"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { ErrorStack } from "@/components/ErrorStack";
import { buildClientErrorState } from "@/lib/client-error";
import { fetchApi } from "@/lib/fetch-api";
import "@/styles/auth.css";

type AuthMode = "login" | "signup";

type AuthFormProps = {
  mode: AuthMode;
};

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/todos";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [errorStack, setErrorStack] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const isSignup = mode === "signup";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setErrorStack(undefined);
    setLoading(true);

    const endpoint = isSignup ? "/api/auth/register" : "/api/auth/login";
    const body = isSignup ? { name, email, password } : { email, password };

    try {
      const { ok, data } = await fetchApi(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!ok) {
        setErrors(
          (data.error as Record<string, string[]>) ?? { _form: ["Erro na autenticação"] }
        );
        setErrorStack(data.stack);
        return;
      }

      router.push(redirect);
      router.refresh();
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
      <h1 className="auth-page__title">
        {isSignup ? "Criar conta" : "Bem-vindo de volta"}
      </h1>
      <p className="auth-page__subtitle">
        {isSignup
          ? "Preencha os dados abaixo para começar a usar o Coopers."
          : "Entre com suas credenciais para acessar suas tarefas."}
      </p>

      <form onSubmit={handleSubmit} noValidate aria-label={isSignup ? "Cadastro" : "Login"}>
        {errors._form ? (
          <p className="form-error" role="alert">
            {errors._form[0]}
          </p>
        ) : null}
        <ErrorStack stack={errorStack} />

        {isSignup ? (
          <div className="form-group">
            <label htmlFor="auth-name" className="form-label">
              Nome
            </label>
            <input
              id="auth-name"
              type="text"
              className={`form-input${errors.name ? " form-input--error" : ""}`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
              aria-invalid={!!errors.name}
            />
            {errors.name ? (
              <span className="form-error" role="alert">
                {errors.name[0]}
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="form-group">
          <label htmlFor="auth-email" className="form-label">
            E-mail
          </label>
          <input
            id="auth-email"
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

        <div className="form-group">
          <label htmlFor="auth-password" className="form-label">
            Senha
          </label>
          <input
            id="auth-password"
            type="password"
            className={`form-input${errors.password ? " form-input--error" : ""}`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete={isSignup ? "new-password" : "current-password"}
            minLength={6}
            aria-invalid={!!errors.password}
          />
          {errors.password ? (
            <span className="form-error" role="alert">
              {errors.password[0]}
            </span>
          ) : null}
          {!isSignup ? (
            <p className="auth-page__forgot">
              <Link href="/forgot-password">Esqueceu a senha?</Link>
            </p>
          ) : null}
        </div>

        <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
          {loading ? "Aguarde..." : isSignup ? "Criar conta" : "Entrar"}
        </button>
      </form>

      <p className="auth-page__footer">
        {isSignup ? (
          <>
            Já tem conta? <Link href="/login">Faça login</Link>
          </>
        ) : (
          <>
            Não tem conta? <Link href="/signup">Cadastre-se</Link>
          </>
        )}
      </p>
    </div>
  );
}
