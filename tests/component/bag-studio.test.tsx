import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import BagStudio from "../../app/bag-studio/bag-studio";

// The real viewer needs WebGL and three.js, which jsdom does not provide.
vi.mock("../../app/bag-studio/bag-viewer", () => ({ default: () => <p>Mock 3D viewer</p> }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, "hardwareConcurrency");
});

function stubMotionPreference(reduce: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduce && query === "(prefers-reduced-motion: reduce)",
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
}

async function loadViewerByKeyboard() {
  const user = userEvent.setup();
  render(<BagStudio />);
  const load = screen.getByRole("button", { name: "Load 3D viewer" });
  for (let step = 0; step < 6 && document.activeElement !== load; step += 1) await user.tab();
  expect(load).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(screen.queryByRole("button", { name: "Load 3D viewer" })).not.toBeInTheDocument();
  return user;
}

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

  it("moves keyboard focus to the preview after the 3D viewer is loaded", async () => {
    stubMotionPreference(false);
    // A capable device: above the low-power limits, with a WebGL context available.
    Object.defineProperty(navigator, "hardwareConcurrency", { configurable: true, value: 8 });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ getExtension: () => null } as never);

    const user = await loadViewerByKeyboard();

    const preview = screen.getByRole("group", { name: "Clay bag concept preview" });
    expect(preview).toHaveFocus();
    expect(preview).toHaveAttribute("tabindex", "0");
    expect(await screen.findByText("Mock 3D viewer")).toBeVisible();
    await user.tab();
    expect(screen.getByRole("button", { name: "Clay", pressed: true })).toHaveFocus();
  });

  it("moves keyboard focus to the static preview when the 3D viewer falls back", async () => {
    stubMotionPreference(true);

    await loadViewerByKeyboard();

    const preview = screen.getByRole("group", { name: "Clay bag concept preview" });
    expect(preview).toHaveFocus();
    // Focusable from the script only, so it does not add a Tab stop.
    expect(preview).toHaveAttribute("tabindex", "-1");
    expect(screen.getByText(/reduced-motion preference is on/)).toBeVisible();
  });
});
