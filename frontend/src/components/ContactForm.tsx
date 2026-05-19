"use client";

import { FormEvent, useState } from "react";
import { ErrorStack } from "@/components/ErrorStack";
import { buildClientErrorState } from "@/lib/client-error";
import { fetchApi } from "@/lib/fetch-api";
import "@/styles/contact.css";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [errorStack, setErrorStack] = useState<string | undefined>();
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    setErrorStack(undefined);
    setSuccess("");
    setLoading(true);

    try {
      const { ok, data } = await fetchApi("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      if (!ok) {
        setErrors(
          (data.error as Record<string, string[]>) ?? { _form: ["Erro ao enviar"] }
        );
        setErrorStack(data.stack);
        return;
      }

      setSuccess("Mensagem enviada com sucesso! Entraremos em contato em breve.");
      setName("");
      setEmail("");
      setMessage("");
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
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="container">
        <header className="contact__intro">
          <h2 id="contact-title" className="section__title">
            Contact us
          </h2>
          <p className="section__subtitle">
            Tem alguma dúvida ou sugestão? Envie uma mensagem e nossa equipe
            responderá o mais breve possível.
          </p>
        </header>

        <div className="contact__grid">
          <form
            className="contact__form"
            onSubmit={handleSubmit}
            noValidate
            aria-label="Formulário de contato"
          >
            {errors._form ? (
              <p className="form-error" role="alert">
                {errors._form[0]}
              </p>
            ) : null}
            <ErrorStack stack={errorStack} />
            {success ? (
              <p className="form-success" role="status">
                {success}
              </p>
            ) : null}

            <div className="form-group">
              <label htmlFor="contact-name" className="form-label">
                Nome
              </label>
              <input
                id="contact-name"
                type="text"
                className={`form-input${errors.name ? " form-input--error" : ""}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
              />
              {errors.name ? (
                <span id="contact-name-error" className="form-error" role="alert">
                  {errors.name[0]}
                </span>
              ) : null}
            </div>

            <div className="form-group">
              <label htmlFor="contact-email" className="form-label">
                E-mail
              </label>
              <input
                id="contact-email"
                type="email"
                className={`form-input${errors.email ? " form-input--error" : ""}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
              />
              {errors.email ? (
                <span id="contact-email-error" className="form-error" role="alert">
                  {errors.email[0]}
                </span>
              ) : null}
            </div>

            <div className="form-group">
              <label htmlFor="contact-message" className="form-label">
                Mensagem
              </label>
              <textarea
                id="contact-message"
                className={`form-textarea${errors.message ? " form-textarea--error" : ""}`}
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                aria-invalid={!!errors.message}
                aria-describedby={
                  errors.message ? "contact-message-error" : undefined
                }
              />
              {errors.message ? (
                <span id="contact-message-error" className="form-error" role="alert">
                  {errors.message[0]}
                </span>
              ) : null}
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--block"
              disabled={loading}
            >
              {loading ? "Enviando..." : "Enviar mensagem"}
            </button>
          </form>

          <aside className="contact__info" aria-label="Informações de contato">
            <div className="contact__info-item">
              <span className="contact__info-icon" aria-hidden="true">
                ✉
              </span>
              <div>
                <strong>E-mail</strong>
                <p>contato@coopers.digital</p>
              </div>
            </div>
            <div className="contact__info-item">
              <span className="contact__info-icon" aria-hidden="true">
                📍
              </span>
              <div>
                <strong>Endereço</strong>
                <p>Curitiba, PR — Brasil</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
