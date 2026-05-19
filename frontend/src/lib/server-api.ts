import { cookies } from "next/headers";

export function getBackendUrl() {
  return process.env.BACKEND_URL ?? "http://localhost:3001";
}

/** Requisição SSR do Next.js para a API do backend (repassa cookies de sessão). */
export async function serverFetch(path: string, init?: RequestInit) {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  return fetch(`${getBackendUrl()}${path}`, {
    ...init,
    headers: {
      ...init?.headers,
      ...(cookieHeader ? { cookie: cookieHeader } : {}),
    },
    cache: "no-store",
  });
}
