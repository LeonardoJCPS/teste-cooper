import type { NextFunction, Request, Response } from "express";
import { formatErrorStack, isDevEnvironment, normalizeError } from "./errors";

type ApiErrorOptions = {
  message?: string;
  status?: number;
};

export function logServerError(context: string, error: unknown): void {
  const err = normalizeError(error);
  console.error(`\n[API Error] ${context}`);
  console.error(`Message: ${err.message}`);
  console.error("Stack trace:");
  console.error(formatErrorStack(err));
  console.error("");
}

export function sendApiError(
  res: Response,
  context: string,
  error: unknown,
  options: ApiErrorOptions = {},
) {
  const { message = "Erro interno do servidor", status = 500 } = options;
  logServerError(context, error);

  const body: Record<string, unknown> = { error: message };
  if (isDevEnvironment()) {
    body.stack = formatErrorStack(error);
  }

  res.status(status).json(body);
}

export function asyncHandler(
  context: string,
  handler: (req: Request, res: Response, next: NextFunction) => Promise<void>,
  options?: ApiErrorOptions,
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await handler(req, res, next);
    } catch (error) {
      if ((error as Error).message === "UNAUTHORIZED") {
        res.status(401).json({ error: "Não autorizado" });
        return;
      }
      sendApiError(res, context, error, options);
    }
  };
}
