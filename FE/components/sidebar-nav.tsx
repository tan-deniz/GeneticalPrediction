"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string };

const iconButton =
  "inline-flex size-11 items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800";

export function SidebarNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const [openFor, setOpenFor] = useState<string | null>(null);
  // Sayfa değişince menü kendiliğinden kapanır (açıldığı yol ≠ şu anki yol).
  const open = openFor === pathname;
  const panel = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = menuButton.current;
    const focusable = () =>
      Array.from(panel.current?.querySelectorAll<HTMLElement>("a, button") ?? []);
    focusable()[0]?.focus();
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenFor(null);
      } else if (event.key === "Tab") {
        // Odak menünün dışına kaçmasın.
        const elements = focusable();
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={menuButton}
        type="button"
        onClick={() => setOpenFor(pathname)}
        aria-label="Menüyü aç"
        aria-expanded={open}
        aria-controls="sidebar"
        className={iconButton}
      >
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className={open ? "fixed inset-0 z-40" : "hidden"}>
        <div className="absolute inset-0 bg-black/60" onClick={() => setOpenFor(null)} aria-hidden />
        <nav
          id="sidebar"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Menü"
          className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-slate-800 bg-slate-900 p-4"
        >
          <div className="mb-4 flex items-center justify-between">
            <span className="font-semibold text-cyan-300">Menü</span>
            <button type="button" onClick={() => setOpenFor(null)} aria-label="Menüyü kapat" className={iconButton}>
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <ul className="space-y-1">
            {items.map(({ href, label }) => {
              const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
              // /predictions/new ve /predictions aynı anda "aktif" görünmesin.
              const shadowed = items.some(
                (other) => other.href !== href && other.href.startsWith(`${href}/`) && pathname.startsWith(other.href),
              );
              const current = active && !shadowed;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current ? "page" : undefined}
                    className={`flex min-h-11 items-center rounded-lg px-3 ${current ? "bg-cyan-500 font-semibold text-slate-950" : "hover:bg-slate-800"}`}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </>
  );
}
