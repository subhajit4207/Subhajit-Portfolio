"use client";

import { useEffect, useState } from "react";

/**
 * True only for devices with a precise pointer that can hover — i.e. a real
 * mouse or trackpad. Every hover-dependent interaction on the site is gated
 * behind this so touch devices get a tap-based path instead of a dead one.
 *
 * Starts false so the server render and the first client render match, then
 * upgrades after mount.
 */
export function useFinePointer() {
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(query.matches);

    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return finePointer;
}
