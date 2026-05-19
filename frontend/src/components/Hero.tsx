import Link from "next/link";
import "@/styles/hero.css";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__content">
          <span className="hero__badge">A task is called COOPER</span>
          <h1 id="hero-title" className="hero__title">
            Be a good <span>cooper</span>
          </h1>
          <p className="hero__description">
            Gerencie suas tarefas diárias de forma simples e eficiente. Organize,
            priorize e conclua tudo o que importa para você.
          </p>
          <div className="hero__actions">
            <Link href="/signup" className="btn btn--primary">
              Começar agora
            </Link>
            <Link href="/login" className="btn btn--secondary">
              Já tenho conta
            </Link>
          </div>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="100" cy="80" r="40" fill="#2D3436" />
            <rect x="60" y="130" width="80" height="50" rx="8" fill="#2D3436" />
            <rect x="30" y="50" width="30" height="8" rx="4" fill="#2D3436" opacity="0.3" />
            <rect x="140" y="60" width="40" height="8" rx="4" fill="#2D3436" opacity="0.3" />
            <path
              d="M70 170 L100 140 L130 170"
              stroke="#2D3436"
              strokeWidth="4"
              fill="none"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
