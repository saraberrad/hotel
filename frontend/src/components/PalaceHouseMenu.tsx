"use client";

import Link from "next/link";
import { useEffect } from "react";
import styles from "@/app/page.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
};

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/rooms", label: "Chambres & suites" },
  { href: "/bookings", label: "Réservations" },
  { href: "/stays", label: "Séjours" },
  { href: "/dashboard", label: "Espace professionnel" },
  { href: "/login", label: "Connexion" },
] as const;

export function PalaceHouseMenu({ open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      className={styles.menuBackdrop}
      data-open={open}
      aria-hidden={!open}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="palace-menu"
        className={styles.menuPanel}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        data-open={open}
      >
        <button type="button" className={styles.menuClose} onClick={onClose} aria-label="Fermer le menu">
          <span className={styles.menuCloseIcon} aria-hidden />
        </button>
        <p className={styles.menuBrand}>Palace House</p>
        <nav className={styles.menuNav} aria-label="Navigation">
          <ul className={styles.menuList}>
            {LINKS.map((item) => (
              <li key={item.href} className={styles.menuItem}>
                <Link href={item.href} className={styles.menuLink} onClick={onClose}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
