"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BRAND_LOGO_SRC, BRAND_NAME } from "./brand";

const storeLinks = [
  { href: "/shop", label: "Shop" },
  { href: "/women", label: "Women" },
  { href: "/men", label: "Men" },
  { href: "/fabrics", label: "Fabrics" },
  { href: "/lace", label: "Lace" },
  { href: "/bags", label: "Bags" },
  { href: "/shoes", label: "Shoes" },
];

function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Wordmark({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onNavigate}
      aria-label={`${BRAND_NAME} — home`}
      className="flex items-center gap-2.5 leading-none sm:gap-3"
    >
      <span className="relative block size-11 shrink-0 overflow-hidden rounded-full bg-surface sm:size-14">
        <Image
          src={BRAND_LOGO_SRC}
          alt=""
          fill
          sizes="(min-width: 640px) 56px, 44px"
          loading="eager"
          className="scale-[1.42] object-cover"
        />
      </span>
      <span className="display text-[0.95rem] leading-[1.05] font-medium text-primary sm:text-[1.2rem]" aria-hidden="true">
        Home of Classic
        <br />
        Fashion Design
      </span>
    </Link>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M3 8h18M3 16h12" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M5 8h14l-1 13H6L5 8z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDialogElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [condensed, setCondensed] = useState(false);

  // Hide the category row while scrolling down, bring it back when scrolling up.
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        if (Math.abs(y - lastY) < 6) return;
        setCondensed(y > 160 && y > lastY);
        lastY = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  function openMenu() {
    menuRef.current?.showModal();
    // Without this, the browser focuses the unnamed scrolling container inside the dialog.
    closeButtonRef.current?.focus();
  }

  function closeMenu() {
    menuRef.current?.close();
  }

  const accountLinkClass = (href: string) =>
    `link-line text-[0.6875rem] font-medium uppercase tracking-[0.2em] ${isCurrent(pathname, href) ? "text-primary" : "text-muted hover:text-primary"}`;

  return (
    <>
      <aside aria-label="Demonstration notice" className="bg-foreground px-4 py-2 text-center text-[0.625rem] font-medium uppercase leading-4 tracking-[0.22em] text-surface/85">
        Demonstration storefront · Pieces, prices and imagery are illustrative
      </aside>

      <header className={`sticky top-0 z-40 border-b border-border bg-background/92 backdrop-blur-md ${condensed ? "" : "lg:border-b-transparent"}`}>
        <div className="shell grid h-[var(--header-height)] grid-cols-[1fr_auto_1fr] items-center">
          <div className="flex items-center">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={openMenu}
              aria-haspopup="dialog"
              aria-controls="site-menu"
              className="-ml-2 inline-flex min-h-11 min-w-11 items-center gap-2 px-2 lg:hidden"
            >
              <MenuIcon />
              <span className="sr-only sm:not-sr-only sm:text-[0.6875rem] sm:font-medium sm:uppercase sm:tracking-[0.2em]">Menu</span>
            </button>
            <Link
              href="/advisor"
              aria-current={isCurrent(pathname, "/advisor") ? "page" : undefined}
              className={`hidden lg:inline ${accountLinkClass("/advisor")}`}
            >
              Style Advisor
            </Link>
          </div>

          <Wordmark />

          <nav aria-label="Customer account" className="flex items-center justify-end gap-6">
            <Link
              href="/account"
              aria-current={isCurrent(pathname, "/account") ? "page" : undefined}
              className={`hidden lg:inline ${accountLinkClass("/account")}`}
            >
              Account
            </Link>
            <Link
              href="/cart"
              aria-current={isCurrent(pathname, "/cart") ? "page" : undefined}
              className="-mr-2 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-2 text-muted hover:text-primary lg:mr-0 lg:min-w-0 lg:px-0"
            >
              <BagIcon />
              <span className="sr-only lg:not-sr-only lg:text-[0.6875rem] lg:font-medium lg:uppercase lg:tracking-[0.2em]">Cart</span>
            </Link>
          </nav>
        </div>

        {/* Desktop category row. It is drawn over the page just below the bar, not inside the
            header's layout, so showing or hiding it never changes the header's height (a height
            change made scroll anchoring move the page, which flipped the row again in a loop).
            The spacer after the header keeps its space at the top of the page. While hidden, the
            links stay in the Tab order and the row reappears when one of them has focus. */}
        <div
          className={`hidden overflow-hidden transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out)] lg:absolute lg:inset-x-0 lg:top-full lg:grid lg:border-b lg:border-border lg:bg-background/92 lg:backdrop-blur-md ${condensed ? "grid-rows-[0fr] opacity-0 focus-within:grid-rows-[1fr] focus-within:opacity-100" : "grid-rows-[1fr] opacity-100"}`}
        >
          <nav aria-label="Storefront" className="min-h-0">
            <ul className="flex h-[var(--nav-row-height)] items-center justify-center gap-10 pb-4">
              {storeLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
                    className={`link-line text-[0.6875rem] font-medium uppercase tracking-[0.24em] ${isCurrent(pathname, link.href) ? "text-primary" : "text-muted hover:text-primary"}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <div aria-hidden="true" className="hidden h-[var(--nav-row-height)] lg:block" />

      <dialog
        ref={menuRef}
        id="site-menu"
        aria-label="Site menu"
        onClose={() => menuButtonRef.current?.focus()}
        className="menu-dialog m-0 h-dvh max-h-none w-[min(100vw,26rem)] max-w-none bg-background p-0 text-foreground"
      >
        <div className="flex h-full flex-col overflow-y-auto px-6 pb-8">
          <div className="flex h-[var(--header-height)] shrink-0 items-center justify-between">
            <Wordmark onNavigate={closeMenu} />
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeMenu}
              className="-mr-2 inline-flex min-h-11 min-w-11 items-center justify-center"
            >
              <CloseIcon />
              <span className="sr-only">Close menu</span>
            </button>
          </div>

          <nav aria-label="Storefront menu" className="mt-6 border-t border-border">
            <ul>
              {storeLinks.map((link) => (
                <li key={link.href} className="border-b border-border">
                  <Link
                    href={link.href}
                    onClick={closeMenu}
                    aria-current={isCurrent(pathname, link.href) ? "page" : undefined}
                    className="display flex min-h-16 items-center justify-between text-[2rem] aria-[current=page]:text-primary"
                  >
                    {link.label}
                    <span aria-hidden="true" className="text-base text-muted">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="mt-8 grid gap-1">
            {[
              { href: "/advisor", label: "Fabric & Style Advisor" },
              { href: "/account", label: "Account" },
              { href: "/cart", label: "Cart" },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  className="inline-flex min-h-11 items-center text-xs font-medium uppercase tracking-[0.2em] text-muted hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-auto pt-10 text-xs leading-5 text-muted">
            This is a demonstration storefront. Pieces, prices and imagery are illustrative and have not been verified.
          </p>
        </div>
      </dialog>
    </>
  );
}
