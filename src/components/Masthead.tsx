"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { identity, navLinks } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import { Magnetic } from "./Magnetic";

const links = navLinks;
const sectionIds = links.map((link) => link.href.slice(1));

export function Masthead() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const [menuOpen, setMenuOpen] = useState(false);
  const lastScroll = useRef(0);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  /* Hide on scroll down, reveal on scroll up. Never hides while the menu is
     open or while the page is near the top. */
  useEffect(() => {
    let frame = 0;

    const evaluate = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      if (!menuOpen) {
        setHidden(y > 160 && y > lastScroll.current);
      }
      lastScroll.current = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(evaluate);
    };

    evaluate();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [menuOpen]);

  /* Active section indicator. */
  useEffect(() => {
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node));

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    toggleRef.current?.focus();
  }, []);

  /* Lock the page, wire Escape, and keep Tab inside the menu. */
  useEffect(() => {
    if (!menuOpen) return;

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = [
        toggleRef.current,
        ...Array.from(
          menuRef.current?.querySelectorAll<HTMLElement>("a[href], button") ??
            [],
        ),
      ].filter((node): node is HTMLElement => Boolean(node));

      if (focusable.length < 2) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, closeMenu]);

  return (
    <>
      <motion.header
        animate={{ y: hidden && !reduced ? "-180%" : "0%" }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed inset-x-[var(--frame)] top-[var(--frame)] z-50"
      >
        {/* Sits inside the hero frame at the top; once scrolled it becomes
            a floating white pill so it reads over any section. */}
        <nav
          aria-label="Primary"
          className={cn(
            "pointer-events-auto mx-auto flex items-center justify-between gap-6 text-ink transition-[max-width,background-color,box-shadow,padding,margin] duration-600 ease-cut",
            scrolled || menuOpen
              ? "mt-2 max-w-[52rem] rounded-full bg-canvas-raised/85 px-3 py-2 shadow-[0_16px_40px_-18px_rgba(0,0,0,0.6)] backdrop-blur-xl md:mt-3"
              : "max-w-none px-4 py-4 md:px-8 md:py-6",
          )}
        >
          <a
            href="#top"
            className="flex items-center gap-2.5 text-ink no-underline"
            aria-label={`${identity.name}, back to top`}
          >
            <span
              aria-hidden
              className="grid h-9 w-9 place-items-center rounded-full bg-ink text-[0.8125rem] font-extrabold tracking-tight text-canvas-deep"
            >
              {identity.initials}
            </span>
            <span className="hidden text-[0.9375rem] font-bold tracking-tight sm:inline">
              {identity.name}
            </span>
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {links.map((link) => {
              const isActive = active === link.href.slice(1);
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "inline-flex min-h-[2.25rem] items-center rounded-full px-3.5 text-sm font-semibold no-underline transition-colors duration-250",
                      isActive
                        ? "bg-ink text-canvas-deep"
                        : "text-ink-dim hover:bg-canvas-raised hover:text-ink",
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-3">
            <Magnetic className="hidden md:inline-flex">
              <a href="#contact" className="btn btn-solid !min-h-[2.5rem] !px-5 !py-2 !text-sm">
                Start a project
              </a>
            </Magnetic>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="-mr-2 flex h-11 w-11 items-center justify-center text-ink md:hidden"
            >
              <span className="sr-only">
                {menuOpen ? "Close menu" : "Open menu"}
              </span>
              <span aria-hidden className="relative block h-3 w-6">
                <span
                  className={cn(
                    "absolute left-0 block h-0.5 w-6 bg-current transition-transform duration-400 ease-cut",
                    menuOpen ? "top-1.5 rotate-45" : "top-0",
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 block h-0.5 w-6 bg-current transition-transform duration-400 ease-cut",
                    menuOpen ? "top-1.5 -rotate-45" : "top-3",
                  )}
                />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="mobile-menu"
            key="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            ref={menuRef}
            className="fixed inset-0 z-40 bg-canvas text-ink md:hidden"
          >
            <div className="shell flex h-full flex-col justify-between pb-12 pt-28">
              <ul className="flex flex-col gap-1">
                {links.map((link, index) => (
                  <li key={link.href} className="overflow-hidden">
                    <motion.a
                      href={link.href}
                      onClick={closeMenu}
                      initial={reduced ? undefined : { y: "100%" }}
                      animate={reduced ? undefined : { y: "0%" }}
                      transition={{
                        duration: 0.5,
                        delay: 0.04 * index,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="type-section block py-1 text-ink no-underline"
                    >
                      {link.label}
                    </motion.a>
                  </li>
                ))}
              </ul>
              <p className="text-sm font-medium text-ink">
                {identity.role}
                {identity.location ? ` — ${identity.location}` : ""}
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
