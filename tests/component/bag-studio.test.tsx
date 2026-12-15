import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import BagStudio from "../../app/bag-studio/bag-studio";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("3D bag colour studio", () => {
  it("updates the preview and the selected colour when another colour is chosen", () => {
    render(<BagStudio />);
    expect(screen.getByRole("button", { name: "Clay", pressed: true })).toBeVisible();
    expect(screen.getByRole("img", { name: "Clay tote bag concept illustration" })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Olive" }));

    const olive = screen.getByRole("button", { name: "Olive", pressed: true });
    expect(within(olive).getByText("Selected")).toBeVisible();
    expect(screen.getByRole("button", { name: "Clay", pressed: false })).toBeVisible();
    expect(screen.getByRole("group", { name: "Olive bag concept preview" })).toBeVisible();
    expect(screen.getByRole("img", { name: "Olive tote bag concept illustration" })).toBeVisible();
    expect(screen.queryByRole("img", { name: "Clay tote bag concept illustration" })).not.toBeInTheDocument();
  });

  it("keeps the static preview instead of loading 3D when reduced motion is preferred", () => {
    // jsdom has no matchMedia; report the user's reduced-motion preference.
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }));
    render(<BagStudio />);

    fireEvent.click(screen.getByRole("button", { name: "Load 3D viewer" }));

    expect(screen.getByText(/reduced-motion preference is on/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Load 3D viewer" })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Clay tote bag concept illustration" })).toBeVisible();
  });
});
