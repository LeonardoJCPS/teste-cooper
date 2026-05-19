import { createHash, randomBytes } from "node:crypto";

const TOKEN_BYTES = 32;
const EXPIRY_HOURS = 1;

export function generateResetToken(): string {
  return randomBytes(TOKEN_BYTES).toString("hex");
}

export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function getResetTokenExpiry(): Date {
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + EXPIRY_HOURS);
  return expiresAt;
}

export function getAppUrl(): string {
  return process.env.FRONTEND_URL ?? "http://localhost:3000";
}

export function buildResetPasswordUrl(token: string): string {
  return `${getAppUrl()}/reset-password?token=${encodeURIComponent(token)}`;
}
