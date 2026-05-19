import { Router } from "express";
import { asyncHandler } from "../lib/api-error";
import { sendContactEmail } from "../lib/mail";
import { contactSchema } from "../lib/validations";

export const contactRouter = Router();

contactRouter.post(
  "/",
  asyncHandler(
    "POST /api/contact",
    async (req, res) => {
      const parsed = contactSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.flatten().fieldErrors });
        return;
      }

      const result = await sendContactEmail(parsed.data);
      res.status(201).json({
        ok: true,
        messageId: result.messageId,
      });
    },
    { message: "Não foi possível enviar a mensagem. Tente novamente." }
  )
);
