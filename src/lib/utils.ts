import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge conditional class names, resolving Tailwind conflicts. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Reduce a YouTube reference to the bare 11-character id.
 *
 * Share links carry a tail (`abc123?feature=share`, `abc123&t=12`). Pasted
 * straight into an embed URL that tail swallows our own query string, so
 * `autoplay` and `rel` silently stop working. Strip anything after the id.
 */
export function youtubeId(reference: string) {
  return reference.split(/[?&#/]/)[0];
}
