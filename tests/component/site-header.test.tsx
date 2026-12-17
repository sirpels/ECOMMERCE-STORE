import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "../../app/components/site-header";

const navigation = vi.hoisted(() => ({ pathname: "/" }));

// The header reads the current route, and there is no Next.js router in jsdom.
vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

// jsdom 29 does not implement HTMLDialogElement.showModal() or close(). This stand-in follows
// the browser behaviour the menu relies on: showModal() opens the dialog; close() closes it and
// fires a "close" event. Modal focus trapping and the Escape key are not emulated here.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

afterAll(() => {
  const prototype = HTMLDialogElement.prototype as Partial<Pick<HTMLDialogElement, "showModal" | "close">>;
  delete prototype.showModal;
  delete prototype.close;
});

beforeEach(() => {
  navigation.pathname = "/";
});

const storeSections = [
  ["Shop", "/shop"],
  ["Women", "/women"],
  ["Men", "/men"],
  ["Fabrics", "/fabrics"],
  ["Lace", "/lace"],
  ["Bags", "/bags"],
  ["Shoes", "/shoes"],
];

describe("site header", () => {
  it("links to every store section and has an accessible home link", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("link", { name: "Home of Classic Fashion Design — home" })).toHaveAttribute("href", "/");

    const storefront = screen.getByRole("navigation", { name: "Storefront" });
    const sectionLinks = within(storefront).getAllByRole("link");
    expect(sectionLinks.map((link) => [link.textContent, link.getAttribute("href")])).toEqual(storeSections);

    const account = screen.getByRole("navigation", { name: "Customer account" });
    expect(within(account).getByRole("link", { name: "Account" })).toHaveAttribute("href", "/account");
    expect(within(account).getByRole("link", { name: "Cart" })).toHaveAttribute("href", "/cart");
    expect(screen.getByRole("link", { name: "Style Advisor" })).toHaveAttribute("href", "/advisor");
  });

  it("marks only the section being viewed as the current page", () => {
    navigation.pathname = "/men";
    render(<SiteHeader />);

    const storefront = screen.getByRole("navigation", { name: "Storefront" });
    expect(within(storefront).getByRole("link", { name: "Men" })).toHaveAttribute("aria-current", "page");
    for (const link of within(storefront).getAllByRole("link")) {
      if (link.textContent !== "Men") expect(link).not.toHaveAttribute("aria-current");
    }
    expect(screen.getByRole("link", { name: "Style Advisor" })).not.toHaveAttribute("aria-current");
  });

  it("opens the mobile menu and closes it again, returning focus to the Menu button", () => {
    render(<SiteHeader />);
    expect(screen.queryByRole("dialog", { name: "Site menu" })).not.toBeInTheDocument();

    const menuButton = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(menuButton);

    const menu = screen.getByRole("dialog", { name: "Site menu" });
    expect(menu).toBeVisible();
    const menuSections = within(within(menu).getByRole("navigation", { name: "Storefront menu" })).getAllByRole("link");
    expect(menuSections.map((link) => link.getAttribute("href"))).toEqual(storeSections.map(([, href]) => href));
    expect(within(menu).getByRole("link", { name: "Fabric & Style Advisor" })).toHaveAttribute("href", "/advisor");

    fireEvent.click(within(menu).getByRole("button", { name: "Close menu" }));

    expect(screen.queryByRole("dialog", { name: "Site menu" })).not.toBeInTheDocument();
    expect(menuButton).toHaveFocus();
  });

  it("opens the mobile menu by keyboard with focus on its Close button, then returns focus to Menu", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    const menuButton = screen.getByRole("button", { name: "Menu" });
    for (let step = 0; step < 8 && document.activeElement !== menuButton; step += 1) await user.tab();
    expect(menuButton).toHaveFocus();

    await user.keyboard("{Enter}");

    const menu = screen.getByRole("dialog", { name: "Site menu" });
    const close = within(menu).getByRole("button", { name: "Close menu" });
    expect(close).toHaveFocus();
    await user.tab();
    expect(within(menu).getByRole("link", { name: "Shop" })).toHaveFocus();

    close.focus();
    await user.keyboard("{Enter}");

    expect(screen.queryByRole("dialog", { name: "Site menu" })).not.toBeInTheDocument();
    expect(menuButton).toHaveFocus();
  });
});
