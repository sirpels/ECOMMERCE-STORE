import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { LacePhotoZoom } from "../../app/lace/lace-photo-zoom";

// jsdom 29 does not implement HTMLDialogElement.showModal() or close(); this stand-in opens the
// dialog and fires "close" like a browser. Modal focus trapping is not emulated here.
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

describe("lace photograph zoom", () => {
  it("names the preview button starting with its visible caption (WCAG 2.5.3)", () => {
    render(<LacePhotoZoom />);
    const preview = screen.getByRole("button", { name: "Inspect embroidery: enlarge the lace photograph" });
    const caption = within(preview).getByText("Inspect embroidery");
    expect(preview.getAttribute("aria-label")?.toLowerCase().startsWith(caption.textContent!.trim().toLowerCase())).toBe(true);
  });

  it("opens by keyboard and returns focus to the preview when closed", async () => {
    const user = userEvent.setup();
    render(<LacePhotoZoom />);
    const preview = screen.getByRole("button", { name: "Inspect embroidery: enlarge the lace photograph" });

    await user.tab();
    expect(preview).toHaveFocus();
    await user.keyboard("{Enter}");

    const dialog = screen.getByRole("dialog", { name: "Enlarged lace photograph" });
    const close = within(dialog).getByRole("button", { name: "Close" });
    close.focus();
    await user.keyboard("{Enter}");

    expect(screen.queryByRole("dialog", { name: "Enlarged lace photograph" })).not.toBeInTheDocument();
    expect(preview).toHaveFocus();
  });
});
