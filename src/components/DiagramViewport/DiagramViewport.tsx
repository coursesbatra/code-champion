import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cx } from "../../utils/cx";
import styles from "./DiagramViewport.module.css";

const MIN_SCALE = 0.2;
const MAX_SCALE = 3;
const ZOOM_STEP = 1.25;
const PAN_STEP = 60;
const PADDING = 24;
/** Space kept free at the top for the floating toolbar. */
const TOOLBAR_SPACE = 52;
const MIN_HEIGHT = 260;
const MAX_HEIGHT = 620;
const DRAG_THRESHOLD = 3;
const GRID_SIZE = 22;
const HINT_MS = 1400;

interface View {
  x: number;
  y: number;
  scale: number;
}

interface DragState {
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  moved: boolean;
}

function clampScale(scale: number) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

interface DiagramViewportProps {
  /** For screen readers, e.g. "UML class diagram". */
  label: string;
  children: ReactNode;
  /**
   * Open at this zoom (1 = 100%), centred, instead of shrinking the diagram to fit.
   * Big diagrams then start at a readable size and can be dragged; Fit still fits.
   */
  initialScale?: number;
  /**
   * Shown above the diagram in fullscreen only, e.g. the scenario tabs that normally sit outside
   * the viewport, so they can still be used without leaving fullscreen.
   */
  fullscreenHeader?: ReactNode;
  /** Shown as a drawer on the right in fullscreen only, e.g. the details of a clicked box. */
  fullscreenPanel?: ReactNode;
}

/**
 * A canvas for big diagrams: drag to pan, Ctrl + scroll (or pinch) to zoom, Fit, and true fullscreen.
 * No scrollbars. The transform is written straight to the DOM, so moving never re-renders the diagram.
 */
export function DiagramViewport({
  label,
  children,
  initialScale,
  fullscreenHeader,
  fullscreenPanel,
}: DiagramViewportProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const view = useRef<View>({ x: 0, y: 0, scale: 1 });
  const drag = useRef<DragState | null>(null);
  const fullscreenRef = useRef(false);

  const [zoom, setZoom] = useState(100);
  const [height, setHeight] = useState(MIN_HEIGHT);
  const [fullscreen, setFullscreen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [showHint, setShowHint] = useState(false);

  /** Moves/zooms the content. animate = smooth transition (buttons, Fit); off for drag and wheel. */
  const apply = useCallback((next: View, animate = false) => {
    const content = contentRef.current;
    const viewport = viewportRef.current;
    if (!content || !viewport) return;

    view.current = next;
    content.classList.toggle(styles.animate, animate);
    content.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.scale})`;
    // The dotted grid moves and zooms with the diagram, so it feels like one canvas.
    viewport.style.backgroundPosition = `${next.x}px ${next.y}px`;
    viewport.style.backgroundSize = `${GRID_SIZE * next.scale}px ${GRID_SIZE * next.scale}px`;
    setZoom(Math.round(next.scale * 100));
  }, []);

  /** Shows the whole diagram, centered, never bigger than 100%. */
  const fit = useCallback(
    (animate = false) => {
      const viewport = viewportRef.current;
      const content = contentRef.current;
      if (!viewport || !content || !content.offsetWidth) return;

      const { offsetWidth: cw, offsetHeight: ch } = content;
      const { clientWidth: vw, clientHeight: vh } = viewport;
      const availableHeight = vh - TOOLBAR_SPACE - PADDING;
      const scale = clampScale(Math.min((vw - PADDING * 2) / cw, availableHeight / ch, 1));
      apply({ scale, x: (vw - cw * scale) / 2, y: TOOLBAR_SPACE + (availableHeight - ch * scale) / 2 }, animate);
    },
    [apply],
  );

  /** Zooms keeping the point (px, py) of the viewport still, so you zoom "into" what you point at. */
  /** The starting view: `initialScale` centred if given, otherwise fit to screen. */
  const reset = useCallback(
    (animate = false) => {
      const viewport = viewportRef.current;
      const content = contentRef.current;
      if (!initialScale || fullscreenRef.current) return fit(animate);
      if (!viewport || !content || !content.offsetWidth) return;

      const { offsetWidth: cw, offsetHeight: ch } = content;
      const { clientWidth: vw, clientHeight: vh } = viewport;
      const availableHeight = vh - TOOLBAR_SPACE - PADDING;
      const scale = clampScale(initialScale);
      apply({ scale, x: (vw - cw * scale) / 2, y: TOOLBAR_SPACE + (availableHeight - ch * scale) / 2 }, animate);
    },
    [apply, fit, initialScale],
  );

  const zoomAt = useCallback(
    (px: number, py: number, factor: number, animate = false) => {
      const { x, y, scale } = view.current;
      const next = clampScale(scale * factor);
      const ratio = next / scale;
      apply({ scale: next, x: px - (px - x) * ratio, y: py - (py - y) * ratio }, animate);
    },
    [apply],
  );

  const zoomFromCenter = (factor: number) => {
    const viewport = viewportRef.current;
    if (viewport) zoomAt(viewport.clientWidth / 2, viewport.clientHeight / 2, factor, true);
  };

  // Inline height follows the diagram (between MIN and MAX); then fit whenever the size changes.
  useEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;

    const observer = new ResizeObserver(() => {
      if (!fullscreenRef.current && content.offsetWidth) {
        const widthScale = initialScale ?? Math.min(1, (viewport.clientWidth - PADDING * 2) / content.offsetWidth);
        const wanted = content.offsetHeight * widthScale + TOOLBAR_SPACE + PADDING;
        setHeight(Math.round(Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, wanted))));
      }
      requestAnimationFrame(() => reset());
    });
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, [reset, initialScale]);

  // Wheel needs a non-passive listener to stop the page from scrolling while zooming.
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    let hintTimer: ReturnType<typeof setTimeout> | undefined;

    function onWheel(event: WheelEvent) {
      // Inline, a plain scroll keeps scrolling the page. Ctrl/⌘ + scroll (and trackpad pinch) zooms.
      if (!fullscreenRef.current && !event.ctrlKey && !event.metaKey) {
        setShowHint(true);
        clearTimeout(hintTimer);
        hintTimer = setTimeout(() => setShowHint(false), HINT_MS);
        return;
      }
      event.preventDefault();
      const rect = viewport!.getBoundingClientRect();
      zoomAt(event.clientX - rect.left, event.clientY - rect.top, Math.exp(-event.deltaY * 0.0015));
    }

    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      viewport.removeEventListener("wheel", onWheel);
      clearTimeout(hintTimer);
    };
  }, [zoomAt]);

  // Keep state in sync when the browser leaves fullscreen (Esc, browser button).
  useEffect(() => {
    function onChange() {
      const active = document.fullscreenElement === rootRef.current;
      fullscreenRef.current = active;
      setFullscreen(active);
    }
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  function setExpanded(active: boolean) {
    fullscreenRef.current = active;
    setFullscreen(active);
  }

  async function toggleFullscreen() {
    const root = rootRef.current;
    if (!root) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else if (fullscreen) {
      setExpanded(false); // leaving the CSS fallback
    } else if (typeof root.requestFullscreen === "function") {
      await root.requestFullscreen().catch(() => setExpanded(true));
    } else {
      setExpanded(true); // browsers without the Fullscreen API: fill the window with CSS
    }
    viewportRef.current?.focus();
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    drag.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: view.current.x,
      originY: view.current.y,
      moved: false,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state) return;
    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;

    if (!state.moved) {
      // Small movements stay clicks/hovers; only a real drag pans.
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      state.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setDragging(true);
    }
    apply({ ...view.current, x: state.originX + dx, y: state.originY + dy });
  }

  function endDrag() {
    drag.current = null;
    setDragging(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const { x, y, scale } = view.current;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [PAN_STEP, 0],
      ArrowRight: [-PAN_STEP, 0],
      ArrowUp: [0, PAN_STEP],
      ArrowDown: [0, -PAN_STEP],
    };

    if (event.key in moves) {
      const [dx, dy] = moves[event.key];
      apply({ scale, x: x + dx, y: y + dy }, true);
    } else if (event.key === "+" || event.key === "=") {
      zoomFromCenter(ZOOM_STEP);
    } else if (event.key === "-") {
      zoomFromCenter(1 / ZOOM_STEP);
    } else if (event.key === "0") {
      reset(true);
    } else if (event.key === "Escape" && fullscreen && !document.fullscreenElement) {
      setExpanded(false);
    } else {
      return;
    }
    event.preventDefault();
  }

  return (
    <div ref={rootRef} className={cx(styles.root, fullscreen && styles.fullscreen)}>
      {fullscreen && fullscreenHeader && <div className={styles.fullscreenHeader}>{fullscreenHeader}</div>}
      <div
        ref={viewportRef}
        className={cx(styles.viewport, dragging && styles.dragging)}
        style={fullscreen ? undefined : { height }}
        tabIndex={0}
        role="application"
        aria-label={`${label}. Drag to move, Ctrl + scroll or + and − to zoom, 0 to fit.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        <div ref={contentRef} className={styles.content}>
          {children}
        </div>
      </div>

      <div className={styles.toolbar} role="toolbar" aria-label="Diagram controls">
        <button type="button" className={styles.tool} onClick={() => zoomFromCenter(1 / ZOOM_STEP)} aria-label="Zoom out" title="Zoom out (−)">
          −
        </button>
        <button type="button" className={cx(styles.tool, styles.zoom)} onClick={() => reset(true)} title={initialScale ? "Reset zoom (0)" : "Fit to screen (0)"}>
          {zoom}%
        </button>
        <button type="button" className={styles.tool} onClick={() => zoomFromCenter(ZOOM_STEP)} aria-label="Zoom in" title="Zoom in (+)">
          +
        </button>
        <span className={styles.separator} aria-hidden />
        <button type="button" className={styles.tool} onClick={() => reset(true)} aria-label={initialScale ? "Reset zoom" : "Fit to screen"} title={initialScale ? "Reset zoom (0)" : "Fit to screen (0)"}>
          <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden>
            <path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4" />
          </svg>
        </button>
        <button
          type="button"
          className={styles.tool}
          onClick={toggleFullscreen}
          aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
          title={fullscreen ? "Exit fullscreen (Esc)" : "Fullscreen"}
        >
          <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden>
            {fullscreen ? (
              <path d="M9 4v4a1 1 0 0 1-1 1H4M20 9h-4a1 1 0 0 1-1-1V4M15 20v-4a1 1 0 0 1 1-1h4M4 15h4a1 1 0 0 1 1 1v4" />
            ) : (
              <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
            )}
          </svg>
        </button>
      </div>

      {fullscreen && fullscreenPanel && <div className={styles.fullscreenPanel}>{fullscreenPanel}</div>}

      <p className={cx(styles.hint, showHint && styles.hintVisible)} aria-hidden>
        {fullscreen ? "Scroll to zoom · drag to move" : "Hold Ctrl and scroll to zoom · drag to move"}
      </p>
    </div>
  );
}
