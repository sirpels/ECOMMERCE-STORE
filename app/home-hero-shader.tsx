"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./home-hero.module.css";
import { homeHeroFragmentShader, homeHeroVertexShader } from "./home-hero-shaders";

const MAX_DEVICE_PIXEL_RATIO = 1.5;
/** WCAG 2.2.2 (Pause, Stop, Hide): the backdrop moves for at most five seconds, then holds its last frame. */
export const ANIMATION_SECONDS = 5;

/**
 * Software (CPU) WebGL renderers. They draw every frame on the processor, so this continuously
 * animated shader keeps the page busy; the static image is shown instead.
 * - SwiftShader: Chrome's CPU renderer (headless Chrome, CI and lab audits, blocklisted GPUs).
 * - llvmpipe, lavapipe, softpipe: Mesa's CPU renderers (Linux without GPU drivers, virtual machines).
 * - Microsoft Basic Render Driver: the Windows adapter used when no GPU driver is available.
 * - "Software renderer/rasterizer": generic names, such as Apple Software Renderer.
 */
const SOFTWARE_RENDERER_PATTERN =
  /swiftshader|llvmpipe|lavapipe|softpipe|basic render driver|software (?:renderer|rasterizer)/i;

/** Placeholders some browsers report as RENDERER instead of the real renderer name. */
const PLACEHOLDER_RENDERER_NAMES = new Set(["webkit webgl", "mozilla"]);

export type WebGLRendererKind = "hardware" | "software" | "unknown";

/** A missing name, or only a placeholder, is "unknown": it is never assumed to be hardware. */
export function classifyWebGLRenderer(renderer: string | null | undefined): WebGLRendererKind {
  const name = renderer?.trim();
  if (!name || PLACEHOLDER_RENDERER_NAMES.has(name.toLowerCase())) return "unknown";
  return SOFTWARE_RENDERER_PATTERN.test(name) ? "software" : "hardware";
}

/**
 * The most specific renderer name the browser exposes, or null when it is hidden or unreadable.
 * RENDERER is read first; when it is only a placeholder (as in Chrome and Safari), the
 * WEBGL_debug_renderer_info extension is asked for the real name.
 */
export function readWebGLRenderer(gl: WebGLRenderingContext): string | null {
  const named = (value: unknown) =>
    typeof value === "string" && classifyWebGLRenderer(value) !== "unknown" ? value : null;

  try {
    const renderer = named(gl.getParameter(gl.RENDERER));
    if (renderer) return renderer;
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    return debugInfo ? named(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : null;
  } catch {
    return null;
  }
}

/**
 * Used only when the renderer name is hidden. Browsers refuse a context requested with
 * failIfMajorPerformanceCaveat when WebGL would be software-rendered, so a refusal (or an error)
 * keeps the static image. A browser that hides the name and ignores this flag still animates,
 * exactly as before; hiding the name is usually a privacy setting in GPU-accelerated browsers.
 */
function browserReportsPerformanceCaveat() {
  try {
    const probe = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true });
    if (!probe) return true;
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    return false;
  } catch {
    return true;
  }
}

/** True when WebGL is known, or reported by the browser, to run on a GPU. */
function isHardwareAccelerated(gl: WebGLRenderingContext) {
  const kind = classifyWebGLRenderer(readWebGLRenderer(gl));
  if (kind === "unknown") return !browserReportsPerformanceCaveat();
  return kind === "hardware";
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("The browser could not create a homepage shader.");

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;

  const message = gl.getShaderInfoLog(shader) || "Unknown shader compilation error.";
  gl.deleteShader(shader);
  throw new Error(message);
}

function createProgram(gl: WebGLRenderingContext) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, homeHeroVertexShader);
  let fragmentShader: WebGLShader;

  try {
    fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, homeHeroFragmentShader);
  } catch (error) {
    gl.deleteShader(vertexShader);
    throw error;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    throw new Error("The browser could not create a homepage shader program.");
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.detachShader(program, vertexShader);
  gl.detachShader(program, fragmentShader);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;

  const message = gl.getProgramInfoLog(program) || "Unknown shader linking error.";
  gl.deleteProgram(program);
  throw new Error(message);
}

export default function HomeHeroShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const panel = canvas?.parentElement;
    if (!canvas || !panel) return;

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let gl: WebGLRenderingContext | null = null;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let timeLocation: WebGLUniformLocation | null = null;
    let resolutionLocation: WebGLUniformLocation | null = null;
    let mouseLocation: WebGLUniformLocation | null = null;
    let frameId: number | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let isIntersecting = false;
    let isPageVisible = document.visibilityState === "visible";
    let isActive = false;
    let isDisposed = false;
    let hasFailed = false;
    let reducedMotion = motionPreference.matches;
    let elapsedTime = 0;
    let finished = false;
    let lastFrameTime: number | null = null;
    let mouseX = 10;
    let mouseY = 10;

    const stopLoop = () => {
      isActive = false;
      lastFrameTime = null;
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
    };

    const stopWatching = () => {
      intersectionObserver?.disconnect();
      intersectionObserver = null;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionPreference.removeEventListener("change", handleMotionPreferenceChange);
    };

    /** Matches the drawing buffer to the canvas's displayed size. Returns true when it changed. */
    const resize = () => {
      if (!gl) return false;
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));

      if (canvas.width === width && canvas.height === height) return false;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      return true;
    };

    const releaseRenderer = () => {
      stopLoop();
      resizeObserver?.disconnect();
      resizeObserver = null;
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      panel.removeEventListener("pointermove", handlePointerMove);
      panel.removeEventListener("pointerleave", handlePointerLeave);
      if (gl && buffer) gl.deleteBuffer(buffer);
      if (gl && program) gl.deleteProgram(program);
      buffer = null;
      program = null;
      timeLocation = null;
      resolutionLocation = null;
      mouseLocation = null;
      gl = null;
      if (!isDisposed) setReady(false);
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      hasFailed = true;
      stopWatching();
      releaseRenderer();
    };

    const handlePointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      if (bounds.width === 0 || bounds.height === 0) return;
      mouseX = ((event.clientX - bounds.left) / bounds.width * 2 - 1) * (bounds.width / bounds.height);
      mouseY = 1 - (event.clientY - bounds.top) / bounds.height * 2;
    };

    const handlePointerLeave = () => {
      mouseX = 10;
      mouseY = 10;
    };

    const draw = () => {
      if (!gl || !program || !timeLocation || !resolutionLocation || !mouseLocation) return;
      gl.useProgram(program);
      gl.uniform1f(timeLocation, elapsedTime);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform2f(mouseLocation, mouseX, mouseY);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // Size changes are handled by the ResizeObserver below, not here: reading the
    // canvas size on every frame forced a layout whenever anything had changed.
    const render = (now: number) => {
      frameId = null;
      if (!gl || !program || !timeLocation || !resolutionLocation || !mouseLocation || !isActive) return;

      if (lastFrameTime !== null) elapsedTime += (now - lastFrameTime) / 1000;
      lastFrameTime = now;
      if (elapsedTime >= ANIMATION_SECONDS) {
        // Hold the final frame: keep the context (so the canvas stays visible) but stop for good.
        elapsedTime = ANIMATION_SECONDS;
        finished = true;
        draw();
        stopLoop();
        stopWatching();
        return;
      }
      draw();
      frameId = requestAnimationFrame(render);
    };

    const initializeRenderer = () => {
      try {
        gl = canvas.getContext("webgl", {
          alpha: true,
          antialias: false,
          powerPreference: "low-power",
        });
        if (!gl) throw new Error("WebGL is unavailable.");

        if (!isHardwareAccelerated(gl)) {
          // The intended result, not an error, so nothing is logged: on a software renderer the
          // static image stays, the same view as with reduced motion. Never retried.
          hasFailed = true;
          stopWatching();
          releaseRenderer();
          return;
        }

        program = createProgram(gl);
        buffer = gl.createBuffer();
        if (!buffer) throw new Error("The browser could not create a homepage vertex buffer.");

        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.useProgram(program);

        const positionLocation = gl.getAttribLocation(program, "a_position");
        timeLocation = gl.getUniformLocation(program, "u_time");
        resolutionLocation = gl.getUniformLocation(program, "u_resolution");
        mouseLocation = gl.getUniformLocation(program, "u_mouse");
        if (positionLocation < 0 || !timeLocation || !resolutionLocation || !mouseLocation) {
          throw new Error("The homepage shader attributes or uniforms could not be found.");
        }

        gl.enableVertexAttribArray(positionLocation);
        gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
        canvas.addEventListener("webglcontextlost", handleContextLost, { once: true });
        panel.addEventListener("pointermove", handlePointerMove, { passive: true });
        panel.addEventListener("pointerleave", handlePointerLeave);
        // Resizing clears the canvas, and this callback runs after the frame's drawing,
        // so redraw at once; otherwise a resize would show one blank frame.
        resizeObserver = new ResizeObserver(() => {
          if (resize() && (isActive || finished)) draw();
        });
        resizeObserver.observe(canvas);
        resize();
        setReady(true);
      } catch (error) {
        hasFailed = true;
        stopWatching();
        releaseRenderer();
        console.error("The homepage shader could not start; showing the image fallback.", error);
      }
    };

    const updateActivity = () => {
      if (isDisposed || hasFailed || finished) return;

      if (reducedMotion) {
        releaseRenderer();
        return;
      }

      const shouldRun = isIntersecting && isPageVisible;
      if (!shouldRun) {
        if (isActive) stopLoop();
        return;
      }

      if (!gl) initializeRenderer();
      if (!gl || isActive) return;

      isActive = true;
      lastFrameTime = null;
      frameId = requestAnimationFrame(render);
    };

    const handleVisibilityChange = () => {
      isPageVisible = document.visibilityState === "visible";
      updateActivity();
    };

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      updateActivity();
    };

    intersectionObserver = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting && entry.intersectionRatio > 0;
      updateActivity();
    });
    intersectionObserver.observe(canvas);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionPreference.addEventListener("change", handleMotionPreferenceChange);
    updateActivity();

    return () => {
      isDisposed = true;
      stopWatching();
      releaseRenderer();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`${styles.shaderCanvas} ${ready ? styles.shaderCanvasReady : ""}`}
    />
  );
}
