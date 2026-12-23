import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BagStudio from "../../app/bag-studio/bag-studio";

const LOW_POWER_MESSAGE =
  "This device appears to be in a low-power or data-saving mode, so the static preview is shown instead.";
const NO_WEBGL_MESSAGE = "3D graphics are unavailable in this browser, so the static preview is shown instead.";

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

type Device = { hardwareConcurrency: number; deviceMemory?: number; saveData?: boolean };

/**
 * Describes the device to the page. hardwareConcurrency is required on purpose: jsdom
 * otherwise reports the real CPU count of whichever machine runs the tests, so a 2-core
 * CI runner and a laptop would take different paths.
 */
function setDevice({ hardwareConcurrency, deviceMemory, saveData }: Device) {
  replaceGlobal(navigator, "hardwareConcurrency", hardwareConcurrency);
  replaceGlobal(navigator, "deviceMemory", deviceMemory);
  replaceGlobal(navigator, "connection", saveData === undefined ? undefined : { saveData });
}

/** jsdom has no WebGL, so each test states what the browser's canvas does when asked for it. */
function canvasContext(outcome: "unavailable" | "throws") {
  return vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => {
    if (outcome === "throws") throw new Error("The GPU process is unavailable.");
    return null;
  });
}

function loadViewer() {
  render(<BagStudio />);
  fireEvent.click(screen.getByRole("button", { name: "Load 3D viewer" }));
}

/** The static preview stays, the reason is announced, and the 3D viewer is never requested. */
function expectStaticPreview(message: string) {
  const reason = screen.getByText(message);
  expect(reason).toBeVisible();
  expect(reason).toHaveAttribute("aria-live", "polite");
  expect(screen.getByRole("img", { name: "Clay tote bag concept illustration" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Load 3D viewer" })).not.toBeInTheDocument();
  expect(screen.queryByText("Loading the 3D viewer…")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Rotate left" })).not.toBeInTheDocument();
}

beforeEach(() => {
  // jsdom has no matchMedia. These devices have no reduced-motion preference; that
  // fallback is covered in bag-studio.test.tsx.
  replaceGlobal(window, "matchMedia", (query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
});

afterEach(() => {
  while (restoreGlobals.length) restoreGlobals.pop()!();
  vi.restoreAllMocks();
});

describe("Bag Studio keeps the static preview instead of loading 3D", () => {
  it("when the browser asks to save data", () => {
    setDevice({ hardwareConcurrency: 8, deviceMemory: 8, saveData: true });
    const getContext = canvasContext("unavailable");

    loadViewer();

    expectStaticPreview(LOW_POWER_MESSAGE);
    // Decided from the device hints alone, before any WebGL context is created.
    expect(getContext).not.toHaveBeenCalled();
  });

  it.each([
    { limit: "reports 2 GB of memory", device: { hardwareConcurrency: 8, deviceMemory: 2 } },
    { limit: "has only 2 CPU cores", device: { hardwareConcurrency: 2, deviceMemory: 8 } },
  ])("when the device $limit", ({ device }) => {
    setDevice(device);
    const getContext = canvasContext("unavailable");

    loadViewer();

    expectStaticPreview(LOW_POWER_MESSAGE);
    expect(getContext).not.toHaveBeenCalled();
  });

  describe("on a device just above the low-power limits (3 cores, 4 GB)", () => {
    beforeEach(() => {
      setDevice({ hardwareConcurrency: 3, deviceMemory: 4 });
    });

    it("when the browser offers neither WebGL 2 nor WebGL", () => {
      const getContext = canvasContext("unavailable");

      loadViewer();

      expectStaticPreview(NO_WEBGL_MESSAGE);
      expect(getContext).toHaveBeenCalledWith("webgl2");
      expect(getContext).toHaveBeenCalledWith("webgl");
    });

    it("when creating a WebGL context throws", () => {
      const getContext = canvasContext("throws");

      loadViewer();

      expectStaticPreview(NO_WEBGL_MESSAGE);
      expect(getContext).toHaveBeenCalledTimes(1);
    });
  });
});
