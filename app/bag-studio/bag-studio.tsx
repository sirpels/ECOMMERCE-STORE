"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { BagConceptIllustration } from "@/app/components/bag-concept-illustration";
import type { CameraAction } from "./bag-viewer";

const BagViewer = dynamic(() => import("./bag-viewer"), {
  ssr: false,
  loading: () => <p className="p-6 text-center text-muted" role="status">Loading the 3D viewer…</p>,
});

const colors = [
  { name: "Clay", hex: "#a75f4a" },
  { name: "Olive", hex: "#617459" },
  { name: "Midnight", hex: "#374455" },
] as const;

type ViewerBoundaryProps = { children: ReactNode; onError: () => void };

class ViewerBoundary extends Component<ViewerBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function fallbackReason() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "Your reduced-motion preference is on, so the static color preview is shown instead.";
  }

  const device = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };

  if (device.connection?.saveData || (device.deviceMemory && device.deviceMemory <= 2) ||
      (device.hardwareConcurrency && device.hardwareConcurrency <= 2)) {
    return "This device appears to be in a low-power or data-saving mode, so the static preview is shown instead.";
  }

  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!context) return "3D graphics are unavailable in this browser, so the static preview is shown instead.";
    context.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return "3D graphics are unavailable in this browser, so the static preview is shown instead.";
  }

  return null;
}

export default function BagStudio() {
  const [colorIndex, setColorIndex] = useState(0);
  const [viewerRequested, setViewerRequested] = useState(false);
  const [fallback, setFallback] = useState<string | null>(null);
  const [cameraAction, setCameraAction] = useState<CameraAction | null>(null);
  const color = colors[colorIndex];
  const isInteractive = viewerRequested && !fallback;
  const previewRef = useRef<HTMLDivElement>(null);
  const focusPreviewAfterLoad = useRef(false);

  // The Load button disappears once used, so move keyboard focus to the preview it changed.
  useEffect(() => {
    if (!focusPreviewAfterLoad.current || (!viewerRequested && !fallback)) return;
    focusPreviewAfterLoad.current = false;
    previewRef.current?.focus();
  }, [viewerRequested, fallback]);

  function loadViewer() {
    focusPreviewAfterLoad.current = true;
    const reason = fallbackReason();
    if (reason) {
      setFallback(reason);
      return;
    }
    setViewerRequested(true);
  }

  function moveCamera(kind: CameraAction["kind"]) {
    setCameraAction((previous) => ({ kind, key: (previous?.key ?? 0) + 1 }));
  }

  function handleViewerKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!isInteractive || event.target !== event.currentTarget) return;
    const keys: Record<string, CameraAction["kind"]> = {
      ArrowLeft: "left", ArrowRight: "right", ArrowUp: "zoom-in", ArrowDown: "zoom-out",
      "+": "zoom-in", "-": "zoom-out",
    };
    const kind = keys[event.key];
    if (kind) {
      event.preventDefault();
      moveCamera(kind);
    }
  }

  return (
    <div className="bg-surface p-4 ring-1 ring-border sm:p-8">
      <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-12">
        <div className="min-w-0">
          <div
            ref={previewRef}
            className="flex aspect-[4/3] w-full min-w-0 items-center justify-center overflow-hidden bg-accent p-4"
            role="group"
            aria-label={`${color.name} bag concept preview`}
            // In the static fallback the preview takes focus from the script only (-1), not from Tab.
            tabIndex={isInteractive ? 0 : fallback ? -1 : undefined}
            onKeyDown={handleViewerKeyDown}
          >
            {isInteractive ? (
              <ViewerBoundary onError={() => setFallback("The 3D viewer could not load. The static preview remains available.")}>
                <BagViewer color={color.hex} cameraAction={cameraAction} onContextLost={() => setFallback("The 3D connection was lost. The static preview remains available.")} />
              </ViewerBoundary>
            ) : <BagConceptIllustration color={color.hex} label={`${color.name} tote bag concept illustration`} />}
          </div>
          <p className="mt-3 text-sm text-muted" aria-live="polite">
            {fallback ?? (isInteractive
              ? "Drag to rotate; scroll or pinch to zoom. Focus the preview and use arrow keys, or use the buttons."
              : "Static concept preview. The 3D viewer loads only if you choose to open it.")}
          </p>
        </div>

        <div className="min-w-0">
          <fieldset>
            <legend className="eyebrow text-muted">Concept color</legend>
            <div className="mt-3 grid gap-2">
              {colors.map((option, index) => (
                <button
                  key={option.name}
                  type="button"
                  aria-pressed={colorIndex === index}
                  onClick={() => setColorIndex(index)}
                  className={`flex min-h-12 items-center gap-3 border px-3 py-2 text-left text-sm font-medium transition-colors hover:border-primary ${colorIndex === index ? "border-primary bg-accent" : "border-foreground/60"}`}
                >
                  <span className="h-6 w-6 shrink-0 rounded-full border border-border" style={{ backgroundColor: option.hex }} aria-hidden="true" />
                  {option.name}
                  {/* Visible selected marker; aria-pressed already conveys the state to assistive technology. */}
                  {colorIndex === index ? <span aria-hidden="true" className="caption ml-auto text-primary">Selected</span> : null}
                </button>
              ))}
            </div>
          </fieldset>

          {!viewerRequested && !fallback && (
            <button type="button" onClick={loadViewer} className="btn btn-dark mt-6 w-full">
              Load 3D viewer
            </button>
          )}

          {isInteractive && (
            <div className="mt-5" aria-label="3D camera controls">
              <p className="eyebrow text-muted">View controls</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" onClick={() => moveCamera("left")} className="min-h-11 border border-foreground/60 px-2 text-sm transition-colors hover:border-primary hover:bg-accent">Rotate left</button>
                <button type="button" onClick={() => moveCamera("right")} className="min-h-11 border border-foreground/60 px-2 text-sm transition-colors hover:border-primary hover:bg-accent">Rotate right</button>
                <button type="button" onClick={() => moveCamera("zoom-in")} className="min-h-11 border border-foreground/60 px-2 text-sm transition-colors hover:border-primary hover:bg-accent">Zoom in</button>
                <button type="button" onClick={() => moveCamera("zoom-out")} className="min-h-11 border border-foreground/60 px-2 text-sm transition-colors hover:border-primary hover:bg-accent">Zoom out</button>
                <button type="button" onClick={() => moveCamera("reset")} className="col-span-2 min-h-11 border border-foreground/60 px-2 text-sm transition-colors hover:border-primary hover:bg-accent">Reset view</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
