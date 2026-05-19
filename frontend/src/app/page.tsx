import { ContactForm } from "@/components/ContactForm";
import { GoodThingsCarousel } from "@/components/GoodThingsCarousel";
import { Hero } from "@/components/Hero";
import { SiteShell } from "@/components/SiteShell";
import { serverFetch } from "@/lib/server-api";

export default async function HomePage() {
  const res = await serverFetch("/api/posts");
  const data = res.ok ? await res.json() : { posts: [] };

  return (
    <SiteShell>
      <Hero />
      <GoodThingsCarousel posts={data.posts ?? []} />
      <ContactForm />
    </SiteShell>
  );
}
