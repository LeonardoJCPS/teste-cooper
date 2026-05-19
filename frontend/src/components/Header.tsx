"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { UserMenu } from "@/components/UserMenu";
import "@/styles/header.css";

type HeaderProps = {
  user?: { name: string; email: string } | null;
};

export function Header({ user }: HeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/#good-things", label: "Good Things" },
    { href: "/#contact", label: "Contact" },
  ];

  return (
    <header className="site-header" role="banner">
      <div className="container site-header__inner">
        <Link href="/" className="site-header__logo" aria-label="Coopers - Página inicial">
          <span className="site-header__logo-icon" aria-hidden="true" />
          Coopers
        </Link>

        <nav className="site-nav" aria-label="Navegação principal">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="site-nav__link">
              {link.label}
            </Link>
          ))}
          {user ? (
            <Link
              href="/todos"
              className={`site-nav__link${pathname.startsWith("/todos") ? " site-nav__link--active" : ""}`}
            >
              My Tasks
            </Link>
          ) : null}
        </nav>

        <div className="site-header__actions">
          {user ? (
            <>
              <Link href="/todos" className="btn btn--primary site-header__tasks-btn">
                My Tasks
              </Link>
              <UserMenu name={user.name} email={user.email} />
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn--ghost">
                Login
              </Link>
              <Link href="/signup" className="btn btn--primary">
                Sign up
              </Link>
            </>
          )}

          <button
            type="button"
            className="site-header__menu-btn"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <span />
            <span />
            <span />
            <span className="sr-only">Abrir menu de navegação</span>
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        className={`site-header__mobile-nav${mobileOpen ? " site-header__mobile-nav--open" : ""}`}
        aria-label="Navegação mobile"
      >
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="site-nav__link"
            onClick={() => setMobileOpen(false)}
          >
            {link.label}
          </Link>
        ))}
        {user ? (
          <>
            <Link href="/todos" className="site-nav__link" onClick={() => setMobileOpen(false)}>
              My Tasks
            </Link>
            <div className="site-header__mobile-user">
              <UserMenu name={user.name} email={user.email} />
            </div>
          </>
        ) : (
          <>
            <Link href="/login" className="site-nav__link" onClick={() => setMobileOpen(false)}>
              Login
            </Link>
            <Link href="/signup" className="site-nav__link" onClick={() => setMobileOpen(false)}>
              Sign up
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
