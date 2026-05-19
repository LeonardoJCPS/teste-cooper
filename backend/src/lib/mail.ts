import { sendTransactionalEmail } from "./brevo";

export type ContactEmail = {
  name: string;
  email: string;
  message: string;
};

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getSender() {
  const email =
    process.env.BREVO_SENDER_EMAIL ??
    process.env.SMTP_FROM ??
    "noreply@coopers.test";
  const name = process.env.BREVO_SENDER_NAME ?? "Coopers";

  return { email, name };
}

function getContactRecipient() {
  return process.env.CONTACT_TO ?? "contato@coopers.test";
}

/**
 * Envia o e-mail do formulário de contato via API transacional da Brevo.
 */
export async function sendContactEmail(data: ContactEmail) {
  const sender = getSender();
  const toEmail = getContactRecipient();
  const subject = `[Coopers] Contato de ${data.name}`;
  const textContent = `Nome: ${data.name}\nE-mail: ${data.email}\n\n${data.message}`;
  const htmlContent = `
    <h2>Novo contato pelo site</h2>
    <p><strong>Nome:</strong> ${escapeHtml(data.name)}</p>
    <p><strong>E-mail:</strong> ${escapeHtml(data.email)}</p>
    <p><strong>Mensagem:</strong></p>
    <p>${escapeHtml(data.message).replace(/\n/g, "<br>")}</p>
  `.trim();

  return sendTransactionalEmail({
    sender,
    to: [{ email: toEmail, name: "Coopers" }],
    subject,
    htmlContent,
    textContent,
    replyTo: { email: data.email, name: data.name },
    tags: ["contact-form"],
  });
}

export type PasswordResetEmail = {
  name: string;
  email: string;
  resetUrl: string;
};

/**
 * Envia link de redefinição de senha para o e-mail cadastrado do usuário.
 */
export async function sendPasswordResetEmail(data: PasswordResetEmail) {
  const sender = getSender();
  const subject = "Redefinir sua senha — Coopers";
  const textContent = `Olá, ${data.name}

Recebemos um pedido para redefinir a senha da sua conta Coopers.

Acesse o link abaixo (válido por 1 hora):
${data.resetUrl}

Se você não solicitou isso, ignore este e-mail.`;

  const htmlContent = `
    <h2>Redefinir senha</h2>
    <p>Olá, <strong>${escapeHtml(data.name)}</strong>,</p>
    <p>Recebemos um pedido para redefinir a senha da sua conta Coopers.</p>
    <p>
      <a href="${escapeHtml(data.resetUrl)}" style="display:inline-block;padding:12px 24px;background:#f2c94c;color:#2d3436;text-decoration:none;border-radius:8px;font-weight:600;">
        Redefinir senha
      </a>
    </p>
    <p style="font-size:14px;color:#636e72;">Este link expira em 1 hora.</p>
    <p style="font-size:14px;color:#636e72;">Se você não solicitou a redefinição, ignore este e-mail.</p>
    <p style="font-size:12px;color:#636e72;word-break:break-all;">${escapeHtml(data.resetUrl)}</p>
  `.trim();

  return sendTransactionalEmail({
    sender,
    to: [{ email: data.email, name: data.name }],
    subject,
    htmlContent,
    textContent,
    tags: ["password-reset"],
  });
}
