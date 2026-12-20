import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cx } from "../../../utils/cx";
import styles from "./Tooltip.module.css";

interface TooltipProps {
  /** What the tooltip says. */
  content: ReactNode;
  children: ReactNode;
  /** The wrapper element: "div" for block content such as a grid cell, "span" inline. */
  as?: "span" | "div";
  className?: string;
}

interface Position {
  top: number;
  left: number;
  above: boolean;
}

const WIDTH = 320;
const ROOM_BELOW = 200;

/**
 * Shows `content` while the pointer is over `children` or focus is inside them.
 * The bubble is rendered on <body>, so a parent with overflow: hidden never clips it.
 */
export function Tooltip({ content, children, as: Tag = "span", className }: TooltipProps) {
  const anchor = useRef<HTMLElement | null>(null);
  const id = useId();
  const [position, setPosition] = useState<Position | null>(null);

  function show() {
    const rect = anchor.current?.getBoundingClientRect();
    if (!rect) return;
    const above = rect.bottom + ROOM_BELOW > window.innerHeight && rect.top > ROOM_BELOW;
    const half = Math.min(WIDTH, window.innerWidth - 16) / 2;
    const centre = rect.left + rect.width / 2;
    setPosition({
      left: Math.min(window.innerWidth - half - 8, Math.max(half + 8, centre)),
      top: above ? rect.top - 8 : rect.bottom + 8,
      above,
    });
  }

  const hide = () => setPosition(null);

  // A fixed bubble would drift away from its anchor on scroll: hide it instead. Escape hides it too.
  useEffect(() => {
    if (!position) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && hide();
    window.addEventListener("scroll", hide, { capture: true, passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", hide, { capture: true });
      window.removeEventListener("keydown", onKey);
    };
  }, [position]);

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        anchor.current = node;
      }}
      className={cx(styles.anchor, className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      aria-describedby={position ? id : undefined}
    >
      {children}
      {position &&
        createPortal(
          <span
            id={id}
            role="tooltip"
            className={cx(styles.bubble, position.above && styles.above)}
            style={{ top: position.top, left: position.left, maxWidth: Math.min(WIDTH, window.innerWidth - 16) }}
          >
            {content}
          </span>,
          document.body,
        )}
    </Tag>
  );
}
