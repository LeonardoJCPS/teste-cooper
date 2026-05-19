const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

export type BrevoRecipient = {
  email: string;
  name?: string;
};

export type BrevoSender = {
  email: string;
  name?: string;
};

export type SendTransactionalEmailInput = {
  sender: BrevoSender;
  to: BrevoRecipient[];
  subject: string;
  htmlContent: string;
  textContent?: string;
  replyTo?: BrevoRecipient;
  tags?: string[];
};

export type SendTransactionalEmailResult = {
  messageId: string;
};

type BrevoErrorBody = {
  code?: string;
  message?: string;
};

export class BrevoApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "BrevoApiError";
    this.status = status;
    this.code = code;
  }
}

function getApiKey(): string {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    throw new Error(
      "BREVO_API_KEY não configurada. Defina a chave em backend/.env"
    );
  }
  return apiKey;
}

/**
 * Envia e-mail transacional via Brevo.
 * @see https://developers.brevo.com/reference/send-transac-email
 */
export async function sendTransactionalEmail(
  input: SendTransactionalEmailInput
): Promise<SendTransactionalEmailResult> {
  const apiKey = getApiKey();

  const response = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: input.sender,
      to: input.to,
      subject: input.subject,
      htmlContent: input.htmlContent,
      textContent: input.textContent,
      replyTo: input.replyTo,
      tags: input.tags,
    }),
  });

  const body = (await response.json().catch(() => ({}))) as
    | SendTransactionalEmailResult
    | BrevoErrorBody;

  if (!response.ok) {
    const err = body as BrevoErrorBody;
    throw new BrevoApiError(
      response.status,
      err.message ?? `Erro Brevo (${response.status})`,
      err.code
    );
  }

  const result = body as SendTransactionalEmailResult;
  if (!result.messageId) {
    throw new BrevoApiError(
      response.status,
      "Resposta da Brevo sem messageId"
    );
  }

  return result;
}
