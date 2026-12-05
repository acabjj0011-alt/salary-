"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, Wrench, Phone } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { SiteContentMap } from "@/lib/default-data";

interface HeaderProps {
  content: SiteContentMap;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function Header({ content }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "#services", label: "Услуги и цены" },
    { href: "#process", label: "Порядок работы" },
    { href: "#booking", label: "Запись на сервис" },
    { href: "#contacts", label: "Контакты" },
  ];

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1360px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-workshop)] text-white">
            <Wrench className="h-4 w-4" strokeWidth={1.5} />
          </span>
          <span className="text-[17px] font-medium tracking-tight">
            {content.brand_name}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Основная навигация">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-normal text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <a
            href={`tel:${content.phone_primary.replace(/[^\d+]/g, "")}`}
            className="flex items-center gap-2 font-mono text-[13px] text-[var(--text-secondary)] tabular-nums transition-colors duration-150 hover:text-[var(--text-primary)]"
          >
            <Phone className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.5} />
            <span>{content.phone_primary}</span>
          </a>

          <Link
            href="/tma"
            className="text-sm text-[var(--text-muted)] transition-colors duration-150 hover:text-[var(--text-primary)]"
          >
            Telegram App
          </Link>

          <Link
            href="/admin"
            className="text-sm text-[var(--text-muted)] transition-colors duration-150 hover:text-[var(--text-primary)]"
          >
            Админ
          </Link>

          <a
            href="#booking"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-hover)]"
          >
            {content.hero_cta_primary}
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)] md:hidden"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" strokeWidth={1.5} />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          )}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-4 md:hidden"
          >
            <div className="flex flex-col gap-2">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex h-10 items-center rounded-lg px-3 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-raised)]"
                >
                  {item.label}
                </a>
              ))}
              <div className="my-2 h-px bg-[var(--border-hairline)]" />
              <div className="flex items-center justify-between px-3 py-1">
                <a
                  href={`tel:${content.phone_primary.replace(/[^\d+]/g, "")}`}
                  className="font-mono text-[13px] text-[var(--text-secondary)] tabular-nums"
                >
                  {content.phone_primary}
                </a>
                <div className="flex items-center gap-3 text-sm">
                  <Link
                    href="/tma"
                    onClick={() => setMobileOpen(false)}
                    className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    Telegram App
                  </Link>
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    Админ
                  </Link>
                </div>
              </div>
              <a
                href="#booking"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex h-11 items-center justify-center rounded-lg bg-[var(--accent)] px-4 text-sm font-medium text-white"
              >
                {content.hero_cta_primary}
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
