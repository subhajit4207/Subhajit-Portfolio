"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /**
   * `rise`  — content lifts out of a mask. The signature move, reserved for
   *           headings and the hero so it stays meaningful.
   * `fade`  — a near-static settle for supporting copy.
   * `wipe`  — a bottom-up clip, mirroring an edit transition. For media.
   */
  variant?: "rise" | "fade" | "wipe";
};

const viewport = { once: true, margin: "-12% 0px -8% 0px" } as const;
const ease = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  className,
  delay = 0,
  variant = "fade",
}: RevealProps) {
  const reduced = useReducedMotion();

  // Reduced motion gets the finished state immediately — no exceptions.
  if (reduced) return <div className={className}>{children}</div>;

  if (variant === "rise") {
    /* The in-view check sits on the unclipped mask, not on the moving
       child: a child parked below an overflow-hidden parent is clipped out
       entirely, so an observer on it never fires and the heading never
       appears. */
    return (
      <motion.div
        className={className}
        style={{ overflow: "hidden" }}
        initial="hidden"
        whileInView="shown"
        viewport={viewport}
      >
        <motion.div
          variants={{
            hidden: { y: "110%" },
            shown: { y: "0%", transition: { duration: 0.85, delay, ease } },
          }}
        >
          {children}
        </motion.div>
      </motion.div>
    );
  }

  if (variant === "wipe") {
    return (
      <motion.div
        className={className}
        initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
        viewport={viewport}
        transition={{ duration: 0.9, delay, ease }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{ duration: 0.6, delay, ease }}
    >
      {children}
    </motion.div>
  );
}
