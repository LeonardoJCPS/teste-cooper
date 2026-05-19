import Link from "next/link";
import "@/styles/footer.css";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container site-footer__inner">
        <p className="site-footer__logo">Coopers</p>
        <nav className="site-footer__links" aria-label="Links do rodapé">
          <Link href="/#good-things" className="site-footer__link">
            Good Things
          </Link>
          <Link href="/#contact" className="site-footer__link">
            Contact
          </Link>
          <Link href="/login" className="site-footer__link">
            Login
          </Link>
        </nav>
        <p className="site-footer__copy">
          &copy; {year} Coopers. Todos os direitos reservados.
        </p>
      </div>
    </footer>
  );
}
