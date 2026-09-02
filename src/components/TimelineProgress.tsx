"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/**
 * A playhead pinned to the bottom of the viewport that tracks reading
 * progress. It is the one piece of site chrome that borrows directly from an
 * edit timeline, and it stays 2px tall so it reads as a scrubber rather than
 * browser furniture.
 */
export function TimelineProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 h-0.5 bg-stage-edge/60"
    >
      <motion.div
        style={{ scaleX, originX: 0 }}
        className="h-full w-full bg-tungsten"
      />
    </div>
  );
}
