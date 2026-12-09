"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { enquireLink, heroRoutes, mainNav } from "@/content/navigation";
import { useScrolled } from "@/components/motion";
import { buttonClass } from "@/components/ui/Button";
import { MenuIcon, SearchIcon } from "@/components/ui/icons";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

// Quick search loads on first open (icon or "/"), not with the page.
const QuickSearch = dynamic(() => import("./QuickSearch"), { ssr: false });

/** True when a key press is meant for a text field, not a page shortcut. */
function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

/** Header height in its solid state; non-hero pages are padded by this much. */
export const HEADER_SPACER = "h-[68px] lg:h-20";

export function isHeroRoute(pathname: string) {
  return heroRoutes.includes(pathname);
}

/**
 * Dev-only hero comparison (?hero=b on localhost): the linen hero needs the
 * solid header from the top. Production builds drop the body of the effect.
 */
function useDevLinenHero() {
  const [linen, setLinen] = useState(false);
  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;
    const check = () => setLinen(!!document.querySelector("[data-hero-linen]"));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  return linen;
}

/**
 * Fixed header. Over an olive hero it starts transparent with logo-light;
 * after 40px of scroll (or on pages without a hero) it turns linen with blur
 * and logo-gold.
 */
export function Header() {
  const pathname = usePathname();
  const scrolled = useScrolled(40);
  const linenHero = useDevLinenHero();
  const solid = !isHeroRoute(pathname) || scrolled || linenHero;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus();
  }, []);
  const navigateFromMenu = useCallback(() => setMenuOpen(false), []);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoaded, setSearchLoaded] = useState(false);
  const openSearch = useCallback(() => {
    setMenuOpen(false);
    setSearchLoaded(true);
    setSearchOpen(true);
  }, []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  // "/" opens quick search from anywhere except a text field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      e.preventDefault();
      openSearch();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openSearch]);

  const ring = solid ? "focus-visible:ring-clay" : "focus-visible:ring-champagne";

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-sm bg-clay px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-linen focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color,padding] duration-700 ease-luxe motion-reduce:duration-200 ${
          solid
            ? "border-olive/10 bg-linen/90 py-3 backdrop-blur-xl"
            : "border-transparent bg-transparent pt-9 pb-5" /* clears the hero's 28px frame */
        }`}
      >
        <div className="container-site flex items-center justify-between gap-6">
          <Link
            href="/"
            aria-label="Dhaarvi Realty, home"
            className={`relative block rounded-sm focus-visible:outline-none focus-visible:ring-2 ${ring}`}
          >
            {/* Both logos are rendered and cross-faded so the swap never flashes.
                Only the one visible at first paint loads eagerly (React preloads eager
                images, and the hidden one would compete with the LCP image). */}
            <span
              className={`block transition-opacity duration-700 ease-luxe ${solid ? "opacity-0" : "opacity-100"}`}
            >
              <Logo tone="light" eager={isHeroRoute(pathname)} className="h-11 w-auto lg:h-14" />
            </span>
            <span
              aria-hidden
              className={`absolute inset-0 transition-opacity duration-700 ease-luxe ${solid ? "opacity-100" : "opacity-0"}`}
            >
              <Logo tone="gold" eager={!isHeroRoute(pathname)} className="h-11 w-auto lg:h-14" />
            </span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-10 lg:flex">
            <ul className="flex items-center gap-8">
              {mainNav.map((link) => {
                const current = link.href === pathname;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={current ? "page" : undefined}
                      className={`relative py-2 text-xs font-medium uppercase tracking-[0.18em] transition-colors duration-500 ease-std focus-visible:outline-none focus-visible:ring-2 ${ring} ${
                        solid ? "text-olive hover:text-clay" : "text-linen hover:text-champagne"
                      } after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-700 after:ease-luxe ${
                        current ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search"
              aria-keyshortcuts="/"
              aria-haspopup="dialog"
              className={`-mx-2 grid h-11 w-11 place-items-center rounded-sm transition-colors duration-500 ease-std focus-visible:outline-none focus-visible:ring-2 ${ring} ${
                solid ? "text-olive hover:text-clay" : "text-linen hover:text-champagne"
              }`}
            >
              <SearchIcon />
            </button>
            <Link
              href={enquireLink.href}
              className={buttonClass(solid ? "primary" : "onDark", "px-5 py-3")}
            >
              {enquireLink.label}
            </Link>
          </nav>

          <div className="-mr-2 flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search"
              aria-haspopup="dialog"
              className={`grid h-11 w-11 place-items-center rounded-sm transition-colors duration-500 focus-visible:outline-none focus-visible:ring-2 ${ring} ${
                solid ? "text-olive" : "text-linen"
              }`}
            >
              <SearchIcon />
            </button>
            <button
              ref={menuButton}
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
              className={`grid h-11 w-11 place-items-center rounded-sm transition-colors duration-500 focus-visible:outline-none focus-visible:ring-2 ${ring} ${
                solid ? "text-olive" : "text-linen"
              }`}
            >
              <MenuIcon />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        pathname={pathname}
        onClose={closeMenu}
        onNavigate={navigateFromMenu}
        onSearch={openSearch}
      />

      {searchLoaded && <QuickSearch open={searchOpen} onClose={closeSearch} />}
    </>
  );
}

/** Keeps content clear of the fixed header on pages without a hero. */
export function HeaderSpacer() {
  const pathname = usePathname();
  if (isHeroRoute(pathname)) return null;
  return <div aria-hidden className={HEADER_SPACER} />;
}
