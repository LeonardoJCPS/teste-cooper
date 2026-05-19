import { Router } from "express";
import { asyncHandler } from "../lib/api-error";
import {
  createSession,
  destroySession,
  getSession,
  hashPassword,
  verifyPassword,
} from "../lib/auth";
import { prisma } from "../lib/prisma";
import { sendPasswordResetEmail } from "../lib/mail";
import {
  buildResetPasswordUrl,
  generateResetToken,
  getResetTokenExpiry,
  hashResetToken,
} from "../lib/password-reset";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "../lib/validations";

const GENERIC_RESET_MESSAGE =
  "Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha.";

export const authRouter = Router();

authRouter.post(
  "/login",
  asyncHandler("POST /api/auth/login", async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten().fieldErrors });
      return;
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !(await verifyPassword(password, user.password))) {
      res.status(401).json({ error: { _form: ["E-mail ou senha incorretos"] } });
      return;
    }

    await createSession(res, {
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    res.json({ user: { id: user.id, name: user.name, email: user.email } });
  }, { message: "Erro ao fazer login" })
);

authRouter.post(
  "/register",
  asyncHandler("POST /api/auth/register", async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten().fieldErrors });
      return;
    }

    const { name, email, password } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing) {
      res.status(409).json({ error: { email: ["E-mail já cadastrado"] } });
      return;
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: await hashPassword(password),
      },
    });

    await createSession(res, {
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    res.status(201).json({
      user: { id: user.id, name: user.name, email: user.email },
    });
  }, { message: "Erro ao criar conta" })
);

authRouter.post("/logout", (_req, res) => {
  destroySession(res);
  res.json({ ok: true });
});

authRouter.get(
  "/me",
  asyncHandler("GET /api/auth/me", async (req, res) => {
    const session = await getSession(req);
    if (!session) {
      res.status(401).json({ user: null });
      return;
    }
    res.json({ user: session });
  })
);

authRouter.post(
  "/forgot-password",
  asyncHandler("POST /api/auth/forgot-password", async (req, res) => {
    const parsed = forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten().fieldErrors });
      return;
    }

    const { email } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });

    if (user) {
      const token = generateResetToken();
      const tokenHash = hashResetToken(token);
      const expiresAt = getResetTokenExpiry();

      await prisma.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      });

      await prisma.passwordResetToken.create({
        data: {
          tokenHash,
          userId: user.id,
          expiresAt,
        },
      });

      await sendPasswordResetEmail({
        name: user.name,
        email: user.email,
        resetUrl: buildResetPasswordUrl(token),
      });
    }

    res.json({ ok: true, message: GENERIC_RESET_MESSAGE });
  }, { message: "Erro ao solicitar redefinição de senha" })
);

authRouter.post(
  "/reset-password",
  asyncHandler("POST /api/auth/reset-password", async (req, res) => {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten().fieldErrors });
      return;
    }

    const { token, password } = parsed.data;
    const tokenHash = hashResetToken(token);

    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !resetRecord ||
      resetRecord.usedAt ||
      resetRecord.expiresAt < new Date()
    ) {
      res.status(400).json({
        error: { _form: ["Link inválido ou expirado. Solicite um novo e-mail."] },
      });
      return;
    }

    const passwordHash = await hashPassword(password);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.userId },
        data: { password: passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetRecord.id },
        data: { usedAt: new Date() },
      }),
      prisma.passwordResetToken.updateMany({
        where: {
          userId: resetRecord.userId,
          usedAt: null,
          id: { not: resetRecord.id },
        },
        data: { usedAt: new Date() },
      }),
    ]);

    res.json({ ok: true, message: "Senha redefinida com sucesso." });
  }, { message: "Erro ao redefinir senha" })
);
