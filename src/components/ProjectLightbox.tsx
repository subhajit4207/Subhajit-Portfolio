"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Project } from "@/data/portfolio";
import { youtubeId } from "@/lib/utils";

type ProjectLightboxProps = {
  project: Project | null;
  onClose: () => void;
};

/**
 * Expanded view for a single piece. The player is only mounted while the
 * dialog is open, so no video or third-party iframe is fetched during the
 * initial page load.
 */
export function ProjectLightbox({ project, onClose }: ProjectLightboxProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!project) return;

    restoreRef.current = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button, video[controls], iframe, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((node) => !node.hasAttribute("disabled"));

      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKeyDown);
      restoreRef.current?.focus?.();
    };
  }, [project, onClose]);

  const meta = project
    ? [project.category, project.year, project.duration].filter(Boolean)
    : [];

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.25 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-canvas-deep/95 p-4 backdrop-blur-sm md:p-8"
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            initial={reduced ? undefined : { opacity: 0, scale: 0.985 }}
            animate={reduced ? undefined : { opacity: 1, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-full w-full max-w-5xl overflow-y-auto"
          >
            <div className="mb-4 flex items-start justify-between gap-6">
              <div>
                <h2 id="lightbox-title" className="type-item text-ink">
                  {project.title}
                </h2>
                {meta.length ? (
                  <p className="type-slate mt-2">{meta.join("  /  ")}</p>
                ) : null}
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="btn btn-line shrink-0 !min-h-[2.5rem] !px-4 !py-2"
              >
                Close
              </button>
            </div>

            {/* Vertical pieces get a vertical frame — a 16:9 box would
                pillarbox a Short into a thin strip. */}
            <div
              className={
                project.aspect === "portrait"
                  ? "well mx-auto aspect-[9/16] h-[70svh] w-auto"
                  : "well aspect-video w-full"
              }
            >
              {project.youtubeId ? (
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={`https://www.youtube-nocookie.com/embed/${youtubeId(project.youtubeId)}?autoplay=1&rel=0`}
                  title={project.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : project.video ? (
                <video
                  className="absolute inset-0 h-full w-full object-contain"
                  src={project.video}
                  poster={project.poster || undefined}
                  controls
                  autoPlay
                  playsInline
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center p-8 text-center">
                  <p className="type-body">
                    No full video is attached to this piece yet.
                  </p>
                </div>
              )}
            </div>

            {project.description ? (
              <p className="type-body mt-5 max-w-copy">{project.description}</p>
            ) : null}

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              {project.software?.length ? (
                <p className="type-slate">{project.software.join("  ·  ")}</p>
              ) : null}
              {project.href ? (
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-wipe text-[0.9375rem]"
                >
                  View the finished piece
                </a>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
