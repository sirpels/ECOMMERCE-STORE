import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import HomeHeroShader, { ANIMATION_SECONDS, classifyWebGLRenderer, readWebGLRenderer } from "../../app/home-hero-shader";
import styles from "../../app/home-hero.module.css";

// Renderer names as Chrome 156 reports them (WEBGL_debug_renderer_info), plus Mesa's own format.
const SWIFTSHADER = "ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)";
const LLVMPIPE = "llvmpipe (LLVM 15.0.7, 256 bits)";
const LLVMPIPE_VIA_ANGLE = "ANGLE (Mesa, llvmpipe (LLVM 17.0.6, 256 bits), OpenGL 4.5)";
const INTEL_GPU = "ANGLE (Intel, Intel(R) HD Graphics 620 (0x00005916) Direct3D11 vs_5_0 ps_5_0, D3D11)";
const PLACEHOLDER = "WebKit WebGL";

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

/** jsdom has no IntersectionObserver. show() reports the hero on screen, as the browser does after layout. */
class TestIntersectionObserver {
  static instances: TestIntersectionObserver[] = [];
  readonly callback: IntersectionObserverCallback;
  connected = true;
  readonly disconnect = vi.fn(() => {
    this.connected = false;
  });

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    TestIntersectionObserver.instances.push(this);
  }

  observe() {}
  unobserve() {}
  takeRecords() {
    return [];
  }

  show() {
    if (!this.connected) return;
    const entry = { isIntersecting: true, intersectionRatio: 1 } as IntersectionObserverEntry;
    this.callback([entry], this as unknown as IntersectionObserver);
  }
}

const RENDERER = 0x1f01;
const UNMASKED_RENDERER_WEBGL = 0x9246;

type RendererInfo = {
  /** gl.RENDERER. Chrome and Safari report a placeholder here. */
  renderer?: unknown;
  /** The name from WEBGL_debug_renderer_info; undefined means the extension is unavailable. */
  unmasked?: unknown;
  /** Reading any parameter throws, as a hardened browser might. */
  unreadable?: boolean;
};

/** Just enough of a WebGL context for the shader, with spies to see how far it got. */
function fakeWebGL({ renderer = PLACEHOLDER, unmasked, unreadable = false }: RendererInfo) {
  return {
    RENDERER,
    VERTEX_SHADER: 0x8b31,
    FRAGMENT_SHADER: 0x8b30,
    COMPILE_STATUS: 0x8b81,
    LINK_STATUS: 0x8b82,
    ARRAY_BUFFER: 0x8892,
    STATIC_DRAW: 0x88e4,
    FLOAT: 0x1406,
    TRIANGLES: 0x0004,
    getParameter: vi.fn((parameter: number) => {
      if (unreadable) throw new Error("WebGL parameters are blocked.");
      if (parameter === RENDERER) return renderer;
      if (parameter === UNMASKED_RENDERER_WEBGL) return unmasked;
      return null;
    }),
    getExtension: vi.fn((name: string) =>
      name === "WEBGL_debug_renderer_info" && unmasked !== undefined ? { UNMASKED_RENDERER_WEBGL } : null,
    ),
    createShader: vi.fn(() => ({})),
    shaderSource: vi.fn(),
    compileShader: vi.fn(),
    getShaderParameter: vi.fn(() => true),
    getShaderInfoLog: vi.fn(() => ""),
    deleteShader: vi.fn(),
    createProgram: vi.fn(() => ({})),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    detachShader: vi.fn(),
    getProgramParameter: vi.fn(() => true),
    getProgramInfoLog: vi.fn(() => ""),
    deleteProgram: vi.fn(),
    createBuffer: vi.fn(() => ({})),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    deleteBuffer: vi.fn(),
    useProgram: vi.fn(),
    getAttribLocation: vi.fn(() => 0),
    getUniformLocation: vi.fn(() => ({})),
    enableVertexAttribArray: vi.fn(),
    vertexAttribPointer: vi.fn(),
    viewport: vi.fn(),
    uniform1f: vi.fn(),
    uniform2f: vi.fn(),
    drawArrays: vi.fn(),
  };
}
type FakeWebGL = ReturnType<typeof fakeWebGL>;
const asContext = (gl: FakeWebGL) => gl as unknown as WebGLRenderingContext;

/**
 * jsdom has no WebGL. The hero canvas receives `gl`. A request with failIfMajorPerformanceCaveat
 * (the browser probe) receives a context only when the browser reports no performance caveat.
 */
function provideWebGL(gl: FakeWebGL | null, { caveat }: { caveat: boolean } = { caveat: false }) {
  const loseContext = vi.fn();
  const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(((
    type: string,
    attributes?: WebGLContextAttributes,
  ) => {
    if (type !== "webgl") return null;
    if (attributes?.failIfMajorPerformanceCaveat) {
      return caveat ? null : { getExtension: () => ({ loseContext }) };
    }
    return gl;
  }) as never);
  const probeCalls = () =>
    getContext.mock.calls.filter(([, attributes]) => (attributes as WebGLContextAttributes | undefined)?.failIfMajorPerformanceCaveat);
  return { getContext, probeCalls, loseContext };
}

function renderOnScreen() {
  const { container } = render(<HomeHeroShader />);
  const canvas = container.querySelector("canvas")!;
  act(() => TestIntersectionObserver.instances.at(-1)!.show());
  return canvas;
}

/** Lets jsdom run two animation frames, so a running shader would have drawn by then. */
async function nextFrames() {
  await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  TestIntersectionObserver.instances = [];
  replaceGlobal(window, "IntersectionObserver", TestIntersectionObserver);
  // jsdom has no matchMedia. These visitors have no reduced-motion preference.
  replaceGlobal(window, "matchMedia", () => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  while (restoreGlobals.length) restoreGlobals.pop()!();
  vi.restoreAllMocks();
});

describe("classifyWebGLRenderer", () => {
  it.each([SWIFTSHADER, "Google SwiftShader"])("treats SwiftShader as software: %s", (name) => {
    expect(classifyWebGLRenderer(name)).toBe("software");
  });

  it.each([LLVMPIPE, LLVMPIPE_VIA_ANGLE])("treats llvmpipe as software: %s", (name) => {
    expect(classifyWebGLRenderer(name)).toBe("software");
  });

  it.each([
    "ANGLE (Microsoft, Microsoft Basic Render Driver (0x0000008C) Direct3D11 vs_5_0 ps_5_0, D3D11)",
    "softpipe",
    "Apple Software Renderer",
  ])("treats other CPU renderers as software: %s", (name) => {
    expect(classifyWebGLRenderer(name)).toBe("software");
  });

  it.each([INTEL_GPU, "Apple GPU", "Adreno (TM) 740", "Mali-G78 MC20"])("treats a named GPU as hardware: %s", (name) => {
    expect(classifyWebGLRenderer(name)).toBe("hardware");
  });

  it.each([null, undefined, "", "   ", PLACEHOLDER, "Mozilla"])("never assumes hardware without a real name: %s", (name) => {
    expect(classifyWebGLRenderer(name)).toBe("unknown");
  });
});

describe("readWebGLRenderer", () => {
  it("uses RENDERER when it already holds a real name, without asking for the debug extension", () => {
    const gl = fakeWebGL({ renderer: "Apple GPU" });
    expect(readWebGLRenderer(asContext(gl))).toBe("Apple GPU");
    expect(gl.getExtension).not.toHaveBeenCalled();
  });

  it("asks the debug extension when RENDERER is only a placeholder", () => {
    expect(readWebGLRenderer(asContext(fakeWebGL({ unmasked: SWIFTSHADER })))).toBe(SWIFTSHADER);
  });

  it.each([
    ["the debug extension is unavailable", {}],
    ["the extension also returns a placeholder", { unmasked: PLACEHOLDER }],
    ["the extension returns nothing", { unmasked: "" }],
    ["reading parameters throws", { unreadable: true }],
  ] as Array<[string, RendererInfo]>)("returns null when %s", (_case, info) => {
    expect(readWebGLRenderer(asContext(fakeWebGL(info)))).toBeNull();
  });
});

describe("HomeHeroShader", () => {
  it("uses a real class name for the visible shader, so the 'not ready' checks below mean something", () => {
    expect(styles.shaderCanvasReady).toMatch(/\S/);
  });

  it("starts and keeps drawing on a hardware renderer", async () => {
    const gl = fakeWebGL({ unmasked: INTEL_GPU });
    const { probeCalls } = provideWebGL(gl);

    const canvas = renderOnScreen();

    expect(canvas).toHaveClass(styles.shaderCanvasReady);
    expect(gl.compileShader).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(gl.drawArrays).toHaveBeenCalled());
    expect(probeCalls()).toHaveLength(0);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it.each([
    ["SwiftShader", SWIFTSHADER],
    ["llvmpipe", LLVMPIPE],
  ])("keeps the static image on %s without compiling, drawing or logging an error", async (_name, renderer) => {
    const gl = fakeWebGL({ unmasked: renderer });
    const { getContext, probeCalls } = provideWebGL(gl);

    const canvas = renderOnScreen();
    await nextFrames();

    expect(canvas).not.toHaveClass(styles.shaderCanvasReady);
    expect(gl.createShader).not.toHaveBeenCalled();
    expect(gl.drawArrays).not.toHaveBeenCalled();
    expect(probeCalls()).toHaveLength(0);
    expect(consoleError).not.toHaveBeenCalled();

    // It stops watching and does not try again when the hero is reported on screen later.
    const observer = TestIntersectionObserver.instances.at(-1)!;
    expect(observer.disconnect).toHaveBeenCalled();
    act(() => observer.show());
    expect(getContext).toHaveBeenCalledTimes(1);
  });

  describe("when the renderer name is hidden", () => {
    it.each([
      ["the debug extension is unavailable", {}],
      ["reading renderer information throws", { unreadable: true }],
    ] as Array<[string, RendererInfo]>)("animates when %s and the browser reports no performance caveat", async (_case, info) => {
      const gl = fakeWebGL(info);
      const { probeCalls, loseContext } = provideWebGL(gl, { caveat: false });

      const canvas = renderOnScreen();

      expect(probeCalls()).toHaveLength(1);
      expect(loseContext).toHaveBeenCalledTimes(1);
      expect(canvas).toHaveClass(styles.shaderCanvasReady);
      await waitFor(() => expect(gl.drawArrays).toHaveBeenCalled());
      expect(consoleError).not.toHaveBeenCalled();
    });

    it.each([
      ["the debug extension is unavailable", {}],
      ["reading renderer information throws", { unreadable: true }],
    ] as Array<[string, RendererInfo]>)("keeps the static image without an error when %s and the browser reports a caveat", async (_case, info) => {
      const gl = fakeWebGL(info);
      const { probeCalls } = provideWebGL(gl, { caveat: true });

      const canvas = renderOnScreen();
      await nextFrames();

      expect(probeCalls()).toHaveLength(1);
      expect(canvas).not.toHaveClass(styles.shaderCanvasReady);
      expect(gl.createShader).not.toHaveBeenCalled();
      expect(gl.drawArrays).not.toHaveBeenCalled();
      expect(consoleError).not.toHaveBeenCalled();
    });
  });

  it("still reports a genuine failure when WebGL is unavailable", () => {
    provideWebGL(null);

    const canvas = renderOnScreen();

    expect(canvas).not.toHaveClass(styles.shaderCanvasReady);
    expect(consoleError).toHaveBeenCalledWith(
      "The homepage shader could not start; showing the image fallback.",
      expect.any(Error),
    );
  });
});

describe("HomeHeroShader animation length (WCAG 2.2.2)", () => {
  /** Frames run only when the test says so, at the timestamps it chooses. */
  function controlFrames() {
    let queue: FrameRequestCallback[] = [];
    replaceGlobal(window, "requestAnimationFrame", (callback: FrameRequestCallback) => {
      queue.push(callback);
      return queue.length;
    });
    replaceGlobal(window, "cancelAnimationFrame", () => {
      queue = [];
    });
    return {
      pending: () => queue.length,
      run(milliseconds: number) {
        const callbacks = queue;
        queue = [];
        act(() => callbacks.forEach((callback) => callback(milliseconds)));
      },
    };
  }
  const timesDrawn = (gl: FakeWebGL) => gl.uniform1f.mock.calls.map(([, seconds]) => seconds as number);

  it("animates for five seconds, then holds the last frame and stops for good", () => {
    const frames = controlFrames();
    const gl = fakeWebGL({ unmasked: INTEL_GPU });
    provideWebGL(gl);
    const canvas = renderOnScreen();

    for (let ms = 0; ms <= 4000; ms += 1000) frames.run(ms);
    expect(timesDrawn(gl).at(-1)).toBe(4);
    expect(frames.pending()).toBe(1); // still animating before five seconds

    frames.run(6500); // a long frame crosses the limit
    expect(timesDrawn(gl).at(-1)).toBe(ANIMATION_SECONDS);
    expect(Math.max(...timesDrawn(gl))).toBe(ANIMATION_SECONDS);
    expect(frames.pending()).toBe(0); // no further frames are requested
    expect(canvas).toHaveClass(styles.shaderCanvasReady); // the final frame stays on screen
    expect(gl.deleteProgram).not.toHaveBeenCalled();

    // Coming back on screen does not restart the motion.
    const observer = TestIntersectionObserver.instances.at(-1)!;
    expect(observer.disconnect).toHaveBeenCalled();
    const draws = gl.drawArrays.mock.calls.length;
    act(() => observer.show());
    expect(frames.pending()).toBe(0);
    expect(gl.drawArrays).toHaveBeenCalledTimes(draws);
  });

  it("counts only time on screen, so the motion never exceeds five seconds in total", () => {
    const frames = controlFrames();
    const gl = fakeWebGL({ unmasked: INTEL_GPU });
    provideWebGL(gl);
    renderOnScreen();
    const observer = TestIntersectionObserver.instances.at(-1)!;

    frames.run(0);
    frames.run(3000);
    act(() => observer.callback([{ isIntersecting: false, intersectionRatio: 0 } as IntersectionObserverEntry], observer as unknown as IntersectionObserver));
    expect(frames.pending()).toBe(0); // paused off screen

    act(() => observer.show());
    frames.run(60_000); // first frame back only restarts the clock
    frames.run(61_000);
    expect(timesDrawn(gl).at(-1)).toBe(4);
    frames.run(63_000);
    expect(timesDrawn(gl).at(-1)).toBe(ANIMATION_SECONDS);
    expect(frames.pending()).toBe(0);
  });
});
