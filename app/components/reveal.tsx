"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Stagger in milliseconds, for sibling elements that reveal together. */
  delay?: number;
};

/**
 * Fades content up as it scrolls into view.
 *
 * Server HTML is always fully visible. Only after hydration, and only for content
 * that starts below the fold, is it hidden and then revealed. This means:
 * - no flash of hidden content above the fold,
 * - nothing stays hidden if JavaScript fails,
 * - no hydration mismatch, because React never renders the data attribute.
 * Reduced-motion users skip the effect entirely (see globals.css as well).
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // The observer's first callback reports where the element starts, measured by the
    // browser during rendering, so no layout is forced here. With the -8% bottom margin,
    // rootBounds.bottom is the same 92%-of-viewport fold line used for revealing.
    let isFirstCallback = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (isFirstCallback) {
          isFirstCallback = false;
          const foldLine = entry.rootBounds?.bottom ?? window.innerHeight * 0.92;
          // Content that starts above the fold (or above the viewport), or that already holds
          // focus, is left untouched.
          if (entry.boundingClientRect.top < foldLine || element.contains(document.activeElement)) {
            observer.disconnect();
            return;
          }
          // It starts below the fold, out of sight, so hiding it now causes no flash.
          element.dataset.reveal = "pending";
          return;
        }
        if (!entry.isIntersecting) return;
        element.dataset.reveal = "in";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    // Keyboard focus can land on hidden or still-fading content (WCAG 2.4.7). Show it at once:
    // globals.css gives "shown" no hiding styles and turns off any fade that is still running.
    function showFocusedContent() {
      if (!element || !element.dataset.reveal || element.dataset.reveal === "shown") return;
      observer.disconnect();
      element.dataset.reveal = "shown";
    }
    element.addEventListener("focusin", showFocusedContent);
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.removeEventListener("focusin", showFocusedContent);
    };
  }, []);

  const style = delay ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties) : undefined;

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
