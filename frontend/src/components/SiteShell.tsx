import { Footer } from "./Footer";
import { Header } from "./Header";
import { serverFetch } from "@/lib/server-api";

type SiteShellProps = {
  children: React.ReactNode;
};

export async function SiteShell({ children }: SiteShellProps) {
  const res = await serverFetch("/api/auth/me");
  let user: { name: string; email: string } | null = null;

  if (res.ok) {
    const data = await res.json();
    if (data.user) {
      user = { name: data.user.name, email: data.user.email };
    }
  }

  return (
    <>
      <Header user={user} />
      <main id="main-content">{children}</main>
      <Footer />
    </>
  );
}
