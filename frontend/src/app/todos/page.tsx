import { TodoApp } from "@/components/TodoApp";
import { SiteShell } from "@/components/SiteShell";
import { serverFetch } from "@/lib/server-api";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function TodosPage() {
  const res = await serverFetch("/api/auth/me");

  if (!res.ok) {
    redirect("/login?redirect=/todos");
  }

  const data = await res.json();
  if (!data.user) {
    redirect("/login?redirect=/todos");
  }

  return (
    <SiteShell>
      <TodoApp userName={data.user.name} />
    </SiteShell>
  );
}
