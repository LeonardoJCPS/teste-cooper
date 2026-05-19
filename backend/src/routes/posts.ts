import { Router } from "express";
import { asyncHandler } from "../lib/api-error";
import { prisma } from "../lib/prisma";

export const postsRouter = Router();

postsRouter.get(
  "/",
  asyncHandler("GET /api/posts", async (_req, res) => {
    const posts = await prisma.post.findMany({
      orderBy: { publishedAt: "desc" },
    });
    res.json({ posts });
  })
);
