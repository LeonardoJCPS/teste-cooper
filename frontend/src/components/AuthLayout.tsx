import Link from "next/link";
import "@/styles/auth.css";

type AuthLayoutProps = {
  children: React.ReactNode;
  visualTitle: string;
  visualDescription: string;
};

export function AuthLayout({
  children,
  visualTitle,
  visualDescription,
}: AuthLayoutProps) {
  return (
    <div className="auth-page">
      <div className="auth-page__grid">
        <aside className="auth-page__visual" aria-hidden="true">
          <div className="auth-page__visual-content">
            <Link
              href="/"
              className="site-header__logo"
              style={{ justifyContent: "center", marginBottom: "2rem" }}
            >
              <span className="site-header__logo-icon" />
              Coopers
            </Link>
            <h2 className="auth-page__visual-title">{visualTitle}</h2>
            <p>{visualDescription}</p>
          </div>
        </aside>
        <div className="auth-page__form-panel">{children}</div>
      </div>
    </div>
  );
}
