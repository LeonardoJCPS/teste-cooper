import { Router } from "express";
import { asyncHandler } from "../lib/api-error";
import { getSession } from "../lib/auth";
import { prisma } from "../lib/prisma";
import {
  clearTodosSchema,
  reorderSchema,
  todoSchema,
  todoUpdateSchema,
} from "../lib/validations";

export const todosRouter = Router();

todosRouter.get(
  "/",
  asyncHandler("GET /api/todos", async (req, res) => {
    const session = await getSession(req);
    if (!session) {
      res.status(401).json({ error: "Não autorizado" });
      return;
    }

    const todos = await prisma.todo.findMany({
      where: { userId: session.userId },
      orderBy: [{ completed: "asc" }, { position: "asc" }],
    });

    res.json({ todos });
  })
);

todosRouter.post(
  "/",
  asyncHandler("POST /api/todos", async (req, res) => {
    const session = await getSession(req);
    if (!session) {
      res.status(401).json({ error: "Não autorizado" });
      return;
    }

    const parsed = todoSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten().fieldErrors });
      return;
    }

    const maxPosition = await prisma.todo.aggregate({
      where: { userId: session.userId, completed: false },
      _max: { position: true },
    });

    const todo = await prisma.todo.create({
      data: {
        title: parsed.data.title,
        userId: session.userId,
        position: (maxPosition._max.position ?? -1) + 1,
      },
    });

    res.status(201).json({ todo });
  })
);

todosRouter.delete(
  "/clear",
  asyncHandler("DELETE /api/todos/clear", async (req, res) => {
    const session = await getSession(req);
    if (!session) {
      res.status(401).json({ error: "Não autorizado" });
      return;
    }

    const parsed = clearTodosSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten().fieldErrors });
      return;
    }

    const { completed } = parsed.data;
    const result = await prisma.todo.deleteMany({
      where: { userId: session.userId, completed },
    });

    res.json({ ok: true, deletedCount: result.count });
  }, { message: "Erro ao limpar tarefas" })
);

todosRouter.put(
  "/reorder",
  asyncHandler("PUT /api/todos/reorder", async (req, res) => {
    const session = await getSession(req);
    if (!session) {
      res.status(401).json({ error: "Não autorizado" });
      return;
    }

    const parsed = reorderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten().fieldErrors });
      return;
    }

    const { activeIds, completedIds } = parsed.data;

    const updates = [
      ...activeIds.map((id, position) =>
        prisma.todo.updateMany({
          where: { id, userId: session.userId },
          data: { position, completed: false },
        })
      ),
      ...completedIds.map((id, position) =>
        prisma.todo.updateMany({
          where: { id, userId: session.userId },
          data: { position, completed: true },
        })
      ),
    ];

    await prisma.$transaction(updates);
    res.json({ ok: true });
  })
);

todosRouter.patch(
  "/:id",
  asyncHandler("PATCH /api/todos/:id", async (req, res) => {
    const session = await getSession(req);
    if (!session) {
      res.status(401).json({ error: "Não autorizado" });
      return;
    }

    const parsed = todoUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten().fieldErrors });
      return;
    }

    const id = String(req.params.id);
    const existing = await prisma.todo.findFirst({
      where: { id, userId: session.userId },
    });

    if (!existing) {
      res.status(404).json({ error: "Tarefa não encontrada" });
      return;
    }

    const data = { ...parsed.data };

    if (data.completed !== undefined && data.completed !== existing.completed) {
      const maxPosition = await prisma.todo.aggregate({
        where: { userId: session.userId, completed: data.completed },
        _max: { position: true },
      });
      data.position = (maxPosition._max.position ?? -1) + 1;
    }

    const todo = await prisma.todo.update({ where: { id }, data });
    res.json({ todo });
  })
);

todosRouter.delete(
  "/:id",
  asyncHandler("DELETE /api/todos/:id", async (req, res) => {
    const session = await getSession(req);
    if (!session) {
      res.status(401).json({ error: "Não autorizado" });
      return;
    }

    const id = String(req.params.id);
    const existing = await prisma.todo.findFirst({
      where: { id, userId: session.userId },
    });

    if (!existing) {
      res.status(404).json({ error: "Tarefa não encontrada" });
      return;
    }

    await prisma.todo.delete({ where: { id } });
    res.json({ ok: true });
  })
);
