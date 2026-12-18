import { render, screen } from "@testing-library/react";
import type { Metadata } from "next";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import * as account from "../../app/account/page";
import * as admin from "../../app/admin/page";
import * as inventory from "../../app/admin/inventory/page";
import * as adminOrders from "../../app/admin/orders/page";
import * as adminProducts from "../../app/admin/products/page";
import * as newProduct from "../../app/admin/products/new/page";
import * as editProduct from "../../app/admin/products/[id]/edit/page";
import * as cart from "../../app/cart/page";
import * as health from "../../app/health/page";
import * as login from "../../app/login/page";
import * as order from "../../app/order/page";
import * as orders from "../../app/orders/page";

// The root layout's default title, which every page without its own title would share with home.
const HOME_TITLE = "Home of Classic Fashion Design";

type PageModule = { metadata?: Metadata; default: (props: never) => ReactElement | Promise<ReactElement> };

const placeholderPages: Array<[string, PageModule]> = [
  ["/account", account], ["/admin", admin], ["/admin/inventory", inventory], ["/admin/orders", adminOrders],
  ["/admin/products", adminProducts], ["/admin/products/new", newProduct], ["/admin/products/[id]/edit", editProduct],
  ["/cart", cart], ["/login", login], ["/order", order], ["/orders", orders],
];

describe("page titles (WCAG 2.4.2)", () => {
  it.each(placeholderPages)("%s has its own title matching its main heading", async (_route, page) => {
    const title = page.metadata?.title;
    expect(typeof title).toBe("string");
    expect(title).not.toBe(HOME_TITLE);
    render(await page.default({ params: Promise.resolve({ id: "mrw-01" }) } as never));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(title as string);
  });

  it("gives the health page its own title", () => {
    expect(health.metadata?.title).toBe("Health check");
  });

  it("gives every placeholder page a different title", () => {
    const titles = placeholderPages.map(([, page]) => page.metadata?.title);
    expect(new Set(titles).size).toBe(titles.length);
  });
});
