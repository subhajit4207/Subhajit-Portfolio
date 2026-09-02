"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { useFinePointer } from "@/hooks/useFinePointer";

/**
 * The room the work hangs in: two static graded pools of light (warm key,
 * cool fill) plus an optional spotlight that trails the pointer.
 *
 * The previous implementation redrew an unchanging canvas gradient on every
 * animation frame, which burned battery for no visual gain. This version is
 * pure CSS compositing; the only JS is a transform on a single layer, and the
 * loop parks itself as soon as the pointer settles.
 */
export function AmbientBackground() {
  const spotRef = useRef<HTMLDivElement>(null);
  const finePointer = useFinePointer();
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = spotRef.current;
    if (!node || !finePointer || reduced) return;

    let frame = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 3;
    let currentX = targetX;
    let currentY = targetY;

    const step = () => {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;
      node.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;

      const settled =
        Math.abs(targetX - currentX) < 0.5 && Math.abs(targetY - currentY) < 0.5;
      frame = settled ? 0 : requestAnimationFrame(step);
    };

    const handleMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!frame) frame = requestAnimationFrame(step);
    };

    node.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    node.style.opacity = "1";
    window.addEventListener("pointermove", handleMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handleMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [finePointer, reduced]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      {/* Warm key light, upper left. */}
      <div
        className="hidden md:block absolute -left-[20%] -top-[10%] h-[70vw] w-[70vw] rounded-full opacity-[0.35] blur-[60px] motion-safe:animate-drift md:h-[65vmax] md:w-[65vmax] md:opacity-[0.55] md:blur-[90px]"
        style={{
          background:
            "radial-gradient(circle, rgba(217,160,91,0.16) 0%, rgba(217,160,91,0.05) 45%, transparent 70%)",
        }}
      />
      {/* Cool fill, lower right. */}
      <div
      className="absolute -bottom-[10%] -right-[15%] h-[65vw] w-[65vw] rounded-full opacity-[0.3] blur-[60px] motion-safe:animate-drift md:h-[60vmax] md:w-[60vmax] md:opacity-[0.5] md:blur-[100px]"
        style={{
          animationDelay: "-9s",
          background:
            "radial-gradient(circle, rgba(111,135,148,0.16) 0%, rgba(111,135,148,0.05) 45%, transparent 70%)",
        }}
      />
      {/* Pointer spotlight — mounted only where it can be driven. */}
      {finePointer && !reduced ? (
        <div
          ref={spotRef}
          className="absolute left-0 top-0 h-[38rem] w-[38rem] rounded-full opacity-0 blur-[70px] transition-opacity duration-1000 will-change-transform"
          style={{
            marginLeft: "-19rem",
            marginTop: "-19rem",
            background:
              "radial-gradient(circle, rgba(237,230,218,0.05) 0%, transparent 65%)",
          }}
        />
      ) : null}
    </div>
  );
}
