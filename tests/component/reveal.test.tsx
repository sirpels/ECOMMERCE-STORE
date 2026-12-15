import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Reveal } from "../../app/components/reveal";

// Replace only the globals these tests need and put them back afterwards, so the shared
// ResizeObserver stub from setup.ts stays in place (vi.unstubAllGlobals would remove it).
const restoreGlobals: Array<() => void> = [];
function replaceGlobal(target: object, key: string, value: unknown) {
  const original = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, { configurable: true, writable: true, value });
  restoreGlobals.push(() => {
    if (original) Object.defineProperty(target, key, original);
    else Reflect.deleteProperty(target, key);
  });
}

afterEach(() => {
  while (restoreGlobals.length) restoreGlobals.pop()!();
  vi.restoreAllMocks();
});

type ReportedEntry = { top: number; isIntersecting?: boolean; rootBottom?: number | null };

/**
 * jsdom has no IntersectionObserver. This one records what the component asks for and lets
 * each test deliver entries, the way the browser does after layout: the first entry gives
 * the starting position, later ones report scrolling in and out of view.
 */
class TestIntersectionObserver {
  static instances: TestIntersectionObserver[] = [];
  readonly callback: IntersectionObserverCallback;
  readonly options: IntersectionObserverInit;
  readonly observed: Element[] = [];
  connected = true;
  readonly disconnect = vi.fn(() => {
    this.connected = false;
  });

  constructor(callback: IntersectionObserverCallback, options: IntersectionObserverInit = {}) {
    this.callback = callback;
    this.options = options;
    TestIntersectionObserver.instances.push(this);
  }

  observe(element: Element) {
    this.observed.push(element);
  }

  unobserve() {}

  takeRecords() {
    return [];
  }

  /** Delivers one entry. As in the browser, a disconnected observer receives nothing. */
  report({ top, isIntersecting = false, rootBottom = 920 }: ReportedEntry) {
    if (!this.connected) return;
    const entry = {
      isIntersecting,
      boundingClientRect: { top } as DOMRectReadOnly,
      rootBounds: rootBottom === null ? null : ({ bottom: rootBottom } as DOMRectReadOnly),
    } as IntersectionObserverEntry;
    this.callback([entry], this as unknown as IntersectionObserver);
  }
}

function preferReducedMotion(reduce: boolean) {
  // jsdom has no matchMedia.
  replaceGlobal(window, "matchMedia", (query: string) => ({
    matches: reduce && query === "(prefers-reduced-motion: reduce)",
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
}

function renderReveal(props: Omit<ComponentProps<typeof Reveal>, "children"> = {}) {
  const view = render(<Reveal {...props}><p>Selected pieces</p></Reveal>);
  return { ...view, wrapper: view.container.firstElementChild as HTMLElement };
}

describe("Reveal scroll animation", () => {
  beforeEach(() => {
    TestIntersectionObserver.instances = [];
  });

  describe("when the effect cannot or should not run", () => {
    it("leaves content visible when the browser has no IntersectionObserver", () => {
      replaceGlobal(globalThis, "IntersectionObserver", undefined);
      const { wrapper } = renderReveal();

      expect(screen.getByText("Selected pieces")).toBeVisible();
      expect(wrapper).not.toHaveAttribute("data-reveal");
    });

    it("leaves content visible and observes nothing when reduced motion is preferred", () => {
      replaceGlobal(globalThis, "IntersectionObserver", TestIntersectionObserver);
      preferReducedMotion(true);
      const { wrapper } = renderReveal();

      expect(TestIntersectionObserver.instances).toHaveLength(0);
      expect(screen.getByText("Selected pieces")).toBeVisible();
      expect(wrapper).not.toHaveAttribute("data-reveal");
    });
  });

  describe("with IntersectionObserver and motion allowed", () => {
    beforeEach(() => {
      replaceGlobal(globalThis, "IntersectionObserver", TestIntersectionObserver);
      preferReducedMotion(false);
    });

    it("observes its own wrapper, with the fold line 8% above the bottom of the viewport", () => {
      const { wrapper } = renderReveal();

      expect(TestIntersectionObserver.instances).toHaveLength(1);
      const [observer] = TestIntersectionObserver.instances;
      expect(observer.observed).toEqual([wrapper]);
      expect(observer.options.rootMargin).toBe("0px 0px -8% 0px");
    });

    it.each([
      ["on the first screen", 400],
      ["above the viewport, after an anchor-link jump", -500],
    ])("leaves content that starts %s untouched and stops observing it", (_, top) => {
      const { wrapper } = renderReveal();
      const [observer] = TestIntersectionObserver.instances;

      observer.report({ top });

      expect(wrapper).not.toHaveAttribute("data-reveal");
      expect(observer.disconnect).toHaveBeenCalledTimes(1);
    });

    it("hides content that starts below the fold, then reveals it once it scrolls into view", () => {
      const { wrapper } = renderReveal();
      const [observer] = TestIntersectionObserver.instances;

      // Starting position: below the fold line, so it is out of sight and can be hidden.
      observer.report({ top: 1400 });
      expect(wrapper).toHaveAttribute("data-reveal", "pending");
      expect(observer.disconnect).not.toHaveBeenCalled();

      // Scrolling, but still not in view: it stays hidden and keeps being observed.
      observer.report({ top: 1100, isIntersecting: false });
      expect(wrapper).toHaveAttribute("data-reveal", "pending");
      expect(observer.disconnect).not.toHaveBeenCalled();

      // In view: revealed once, then no longer observed.
      observer.report({ top: 700, isIntersecting: true });
      expect(wrapper).toHaveAttribute("data-reveal", "in");
      expect(observer.disconnect).toHaveBeenCalledTimes(1);
    });

    it("uses 92% of the window height as the fold line when the browser reports no root bounds", () => {
      replaceGlobal(window, "innerHeight", 1000);
      const above = renderReveal();
      const below = renderReveal();
      const [aboveObserver, belowObserver] = TestIntersectionObserver.instances;

      aboveObserver.report({ top: 900, rootBottom: null });
      belowObserver.report({ top: 950, rootBottom: null });

      expect(above.wrapper).not.toHaveAttribute("data-reveal");
      expect(below.wrapper).toHaveAttribute("data-reveal", "pending");
    });

    it("stops observing when it is removed before being revealed", () => {
      const { wrapper, unmount } = renderReveal();
      const [observer] = TestIntersectionObserver.instances;
      observer.report({ top: 1400 });
      expect(wrapper).toHaveAttribute("data-reveal", "pending");

      unmount();

      expect(observer.disconnect).toHaveBeenCalledTimes(1);
    });

    it("does not measure layout while mounting", () => {
      // The starting position comes from the observer's first entry, which the browser
      // measures during rendering. Reading it here would force a synchronous layout for
      // every Reveal on the page.
      const measure = vi.spyOn(Element.prototype, "getBoundingClientRect");

      renderReveal();
      TestIntersectionObserver.instances[0].report({ top: 1400 });

      expect(measure).not.toHaveBeenCalled();
    });
  });

  describe("props", () => {
    beforeEach(() => {
      // Rendering only; keep the observer out of it whatever the test environment provides.
      replaceGlobal(globalThis, "IntersectionObserver", undefined);
    });

    it("passes className through and sets a stagger delay only when one is given", () => {
      const staggered = renderReveal({ className: "grid gap-4", delay: 120 }).wrapper;
      expect(staggered).toHaveClass("grid", "gap-4");
      expect(staggered.style.getPropertyValue("--reveal-delay")).toBe("120ms");

      expect(renderReveal().wrapper).not.toHaveAttribute("style");
      expect(renderReveal({ delay: 0 }).wrapper).not.toHaveAttribute("style");
    });
  });
});
