"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { useFinePointer } from "@/hooks/useFinePointer";
import { cn } from "@/lib/utils";

/**
 * Pulls its child a short distance toward the pointer while the pointer is
 * near it, then springs back. Deliberately weak (a ~14px maximum offset) so
 * the control never drifts away from where it was clicked.
 *
 * Inert on touch devices and under prefers-reduced-motion, where it renders
 * as a plain wrapper.
 */
export function Magnetic({
  children,
  strength = 0.28,
  radius = 90,
  className,
}: {
  children: ReactNode;
  /** Fraction of the pointer offset applied. Keep well below 1. */
  strength?: number;
  /** How close the pointer must be, in px, before the pull starts. */
  radius?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const finePointer = useFinePointer();
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || !finePointer || reduced) return;

    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;

    const step = () => {
      x += (targetX - x) * 0.15;
      y += (targetY - y) * 0.15;
      node.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;

      const settled = Math.abs(targetX - x) < 0.1 && Math.abs(targetY - y) < 0.1;
      if (settled) {
        node.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(step);
    };

    const onMove = (event: PointerEvent) => {
      const box = node.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      const distance = Math.hypot(dx, dy);

      if (distance < radius + Math.max(box.width, box.height) / 2) {
        targetX = dx * strength;
        targetY = dy * strength;
      } else {
        targetX = 0;
        targetY = 0;
      }
      if (!frame) frame = requestAnimationFrame(step);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
      node.style.transform = "";
    };
  }, [finePointer, reduced, strength, radius]);

  // Display comes from a class, not an inline style, so callers can still
  // hide the wrapper responsively (e.g. "hidden md:inline-flex").
  return (
    <span ref={ref} className={cn("inline-flex", className)}>
      {children}
    </span>
  );
}
