import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { authRouter } from "./routes/auth";
import { contactRouter } from "./routes/contact";
import { postsRouter } from "./routes/posts";
import { todosRouter } from "./routes/todos";

const app = express();
const PORT = Number(process.env.PORT ?? 3001);
const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:3000";

app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "coopers-backend" });
});

app.use("/api/auth", authRouter);
app.use("/api/posts", postsRouter);
app.use("/api/contact", contactRouter);
app.use("/api/todos", todosRouter);

app.listen(PORT, () => {
  console.log(`[backend] API rodando em http://localhost:${PORT}`);
});
