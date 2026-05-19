/** Utilitários compartilhados para normalização e formatação de erros. */

export function normalizeError(error: unknown): Error {
  if (error instanceof Error) {
    return error;
  }

  if (typeof error === "string") {
    return new Error(error);
  }

  try {
    return new Error(JSON.stringify(error));
  } catch {
    return new Error("Erro desconhecido");
  }
}

export function formatErrorStack(error: unknown): string {
  const err = normalizeError(error);
  return err.stack ?? `${err.name}: ${err.message}`;
}

export function isDevEnvironment(): boolean {
  return process.env.NODE_ENV === "development";
}
