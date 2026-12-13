"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { Project } from "@/data/portfolio";
import { useFinePointer } from "@/hooks/useFinePointer";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import type { Slot } from "./Work";

type ProjectCardProps = {
  project: Project;
  index: number;
  /** True when this card owns the single allowed preview slot. */
  isActive: boolean;
  onActivate: (id: string | null) => void;
  onOpen: (project: Project) => void;
  /** How much of a row the card takes — decided by the grid in Work.tsx. */
  slot: Slot;
};

export function ProjectCard({
  project,
  index,
  isActive,
  onActivate,
  onOpen,
  slot,
}: ProjectCardProps) {
  const featured = slot === "full";
  const vertical = slot === "portrait" || slot === "tall";
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [playing, setPlaying] = useState(false);
  const finePointer = useFinePointer();
  const reduced = useReducedMotion();

  const canPreview = Boolean(project.preview) && finePointer && !reduced;
  /* Autoplay cards run their clip whenever on screen, on every device. */
  const autoplay = Boolean(project.preview && project.autoplay) && !reduced;
  const [inView, setInView] = useState(false);

  /* Only attach the clip once the card is close to the viewport. Combined
     with preload="none" this means zero video bytes are fetched until the
     visitor actually hovers. */
  useEffect(() => {
    const node = frameRef.current;
    if (!node || !project.preview) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [project.preview]);

  useEffect(() => {
    const node = frameRef.current;
    if (!node || !autoplay) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.25,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [autoplay]);

  /* Playback follows the single active card, so only one hover clip ever
     runs; an autoplay card plays while it is on screen. */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if ((autoplay && inView && nearViewport) || (isActive && canPreview)) {
      const attempt = video.play();
      if (attempt) {
        attempt.then(() => setPlaying(true)).catch(() => setPlaying(false));
      }
      return;
    }

    video.pause();
    if (!autoplay) video.currentTime = 0;
    setPlaying(false);
  }, [isActive, canPreview, autoplay, inView, nearViewport]);

  /* A vertical piece sits beside a landscape one, so on md+ its frame must
     match a 16:9 frame in a card twice as wide plus the 2rem gap. Both
     frames sit inside cards padded 0.625rem a side, so the landscape frame
     is two of these frames plus 3.25rem wide (2 × 1.25rem padding + 2rem
     gap − 1.25rem of its own padding... worked out: 200% + 3.25rem).
     Percentage padding resolves against this frame's width. */
  const aspectClass = vertical
    ? "aspect-[4/5] md:aspect-auto md:pt-[calc((200%_+_3.25rem)*9/16)]"
    : slot === "reel"
      ? "aspect-[4/5]"
      : "aspect-video"; /* full, landscape and wide */

  /* Width is owned by the grid in Work.tsx — this only handles reveal. */
  return (
    <Reveal variant="fade" delay={Math.min(index, 3) * 0.06}>
      <article
        className="card group p-2 transition-[box-shadow,transform] duration-400 ease-cut hover:-translate-y-1 hover:shadow-[0_34px_70px_-34px_rgba(0,0,0,0.6)] md:p-2.5"
      >
        <button
          type="button"
          onClick={() => onOpen(project)}
          onMouseEnter={() => canPreview && onActivate(project.id)}
          onMouseLeave={() => canPreview && onActivate(null)}
          className="block w-full text-left"
          data-cursor={finePointer ? "Watch" : undefined}
          aria-label={`Open ${project.title}`}
        >
          <div
            ref={frameRef}
            className={cn("well w-full", aspectClass)}
          >
            {project.poster ? (
              <Image
                src={project.poster}
                alt=""
                fill
                sizes={
                  featured
                    ? "(max-width: 768px) 100vw, 84rem"
                    : vertical || slot === "reel"
                      ? "(max-width: 768px) 50vw, 28rem"
                      : "(max-width: 768px) 100vw, 42rem"
                }
                priority={featured && index === 0}
                /* Frames sit slightly down until hovered, then come up to
                   full exposure — the way a selected shot lights up. */
                className={cn(
                  "object-cover brightness-[0.78] saturate-[0.9] transition-[transform,opacity,filter] duration-600 ease-cut",
                  "group-hover:brightness-100 group-hover:saturate-100 motion-safe:group-hover:scale-[1.03]",
                  playing && "opacity-0",
                )}
              />
            ) : (
              <div className="absolute inset-0 bg-canvas-raised" />
            )}

            {project.preview ? (
              <video
                ref={videoRef}
                src={nearViewport ? project.preview : undefined}
                poster={project.poster || undefined}
                muted
                loop
                playsInline
                preload={autoplay ? "auto" : "none"}
                aria-hidden
                tabIndex={-1}
                className={cn(
                  "absolute inset-0 h-full w-full object-cover transition-opacity duration-400",
                  playing ? "opacity-100" : "opacity-0",
                )}
              />
            ) : null}

            {/* The frame stays clean; only a runtime, when there is one,
                is burned in, like a timecode on a viewer. */}
            {project.duration ? (
              <span className="type-slate absolute bottom-3 right-3 bg-canvas-deep/80 px-1.5 py-0.5 text-ink/85 md:bottom-4 md:right-4">
                {project.duration}
              </span>
            ) : null}

            {/* Preview affordance: only where hover previews actually work. */}
            {canPreview && !autoplay ? (
              <span
                aria-hidden
                className={cn(
                  "type-slate absolute right-4 top-4 border border-ink/25 px-2 py-1 text-ink/80 transition-opacity duration-250 md:right-6 md:top-6",
                  playing ? "opacity-0" : "opacity-0 group-hover:opacity-100",
                )}
              >
                Preview
              </span>
            ) : null}
          </div>

          <div className={cn("px-2 pb-2 pt-4", featured && "md:px-3 md:pt-5")}>
            <div className="flex items-start justify-between gap-4">
              <h3
                className={cn(
                  "type-item text-ink transition-colors duration-250 group-hover:text-iris",
                  (vertical || slot === "reel") &&
                    "max-md:text-[1.0625rem] md:text-[1.25rem]",
                )}
              >
                {project.title}
              </h3>
              {project.year ? (
                <span className="type-mono shrink-0 pt-1">{project.year}</span>
              ) : null}
            </div>

            <p className="type-mono mt-2.5 inline-block rounded-full bg-canvas px-2.5 py-1">
              {project.category.toLowerCase()}
            </p>

            {/* Only the lead piece carries its description in the grid; every
                piece shows it in full in the lightbox. */}
            {featured && project.description ? (
              <p className="type-body mt-3 max-w-copy line-clamp-2">
                {project.description}
              </p>
            ) : null}
          </div>
        </button>
      </article>
    </Reveal>
  );
}
