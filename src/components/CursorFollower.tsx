"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useFinePointer } from "@/hooks/useFinePointer";

/**
 * A ring that trails the pointer, scaling up and picking up a label when it
 * passes over anything carrying a `data-cursor` attribute.
 *
 * The native cursor is deliberately left visible: this is an additive cue,
 * not a replacement, so nothing about clicking or hit targets changes. Wiring
 * is by data attribute, so components opt in with one prop and no imports.
 *
 * Not mounted at all on touch devices or under prefers-reduced-motion.
 */
export function CursorFollower() {
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);
  const finePointer = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = finePointer && !reduced;

  useEffect(() => {
    const node = ringRef.current;
    if (!node || !enabled) return;

    let frame = 0;
    let targetX = -200;
    let targetY = -200;
    let x = targetX;
    let y = targetY;

    const step = () => {
      x += (targetX - x) * 0.18;
      y += (targetY - y) * 0.18;
      node.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      const settled = Math.abs(targetX - x) < 0.1 && Math.abs(targetY - y) < 0.1;
      frame = settled ? 0 : requestAnimationFrame(step);
    };

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      setVisible(true);
      if (!frame) frame = requestAnimationFrame(step);

      const target = event.target as Element | null;
      const hit = target?.closest?.("[data-cursor]") as HTMLElement | null;
      if (hit) {
        setActive(true);
        setLabel(hit.dataset.cursor ?? "");
      } else {
        setActive(false);
        setLabel("");
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={ringRef}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[65] flex items-center justify-center rounded-full border border-ink/30 transition-[width,height,background-color,border-color,opacity] duration-300 ease-cut will-change-transform"
      style={{
        width: active ? "4.5rem" : "1.5rem",
        height: active ? "4.5rem" : "1.5rem",
        opacity: visible ? 1 : 0,
        backgroundColor: active ? "rgba(238,234,244,0.95)" : "transparent",
        borderColor: active ? "transparent" : "rgba(238,234,244,0.4)",
      }}
    >
      {label ? (
        <span className="type-slate !text-canvas-deep whitespace-nowrap">{label}</span>
      ) : null}
    </div>
  );
}
