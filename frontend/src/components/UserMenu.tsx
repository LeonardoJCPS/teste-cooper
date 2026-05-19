"use client";

import { useEffect, useId, useRef, useState } from "react";
import "@/styles/user-menu.css";

type UserMenuProps = {
  name: string;
  email: string;
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function LogoutIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`user-menu__chevron${open ? " user-menu__chevron--open" : ""}`}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export function UserMenu({ name, email }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const initials = getInitials(name);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  async function handleLogout() {
    setOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }

  return (
    <div className="user-menu" ref={containerRef}>
      <button
        type="button"
        className="user-menu__trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
      >
        <span className="user-menu__trigger-avatar" aria-hidden="true">
          {initials}
        </span>
        <span className="user-menu__trigger-name">{name}</span>
        <ChevronIcon open={open} />
        <span className="sr-only">Menu do usuário</span>
      </button>

      {open ? (
        <div
          id={menuId}
          className="user-menu__dropdown"
          role="menu"
          aria-label="Menu do usuário"
        >
          <div className="user-menu__profile" role="none">
            <span className="user-menu__profile-avatar" aria-hidden="true">
              {initials}
            </span>
            <div className="user-menu__profile-info">
              <span className="user-menu__profile-name">{name}</span>
              <span className="user-menu__profile-email">{email}</span>
            </div>
          </div>

          <hr className="user-menu__divider" />

          <button
            type="button"
            className="user-menu__item"
            role="menuitem"
            onClick={handleLogout}
          >
            <LogoutIcon />
            <span>Sair</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
