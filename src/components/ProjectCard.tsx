"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { Project } from "@/data/portfolio";
import { useFinePointer } from "@/hooks/useFinePointer";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

type ProjectCardProps = {
  project: Project;
  index: number;
  /** True when this card owns the single allowed preview slot. */
  isActive: boolean;
  onActivate: (id: string | null) => void;
  onOpen: (project: Project) => void;
  /** The lead piece runs full width. */
  featured?: boolean;
};

export function ProjectCard({
  project,
  index,
  isActive,
  onActivate,
  onOpen,
  featured = false,
}: ProjectCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [playing, setPlaying] = useState(false);
  const finePointer = useFinePointer();
  const reduced = useReducedMotion();

  const canPreview = Boolean(project.preview) && finePointer && !reduced;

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

  /* Playback follows the single active card, so only one clip ever runs. */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive && canPreview) {
      const attempt = video.play();
      if (attempt) {
        attempt.then(() => setPlaying(true)).catch(() => setPlaying(false));
      }
      return;
    }

    video.pause();
    video.currentTime = 0;
    setPlaying(false);
  }, [isActive, canPreview]);

  const aspectClass =
    project.aspect === "portrait" ? "aspect-[4/5]" : "aspect-video";

  return (
    <Reveal
      variant="wipe"
      delay={Math.min(index, 3) * 0.06}
      className={cn(featured && "md:col-span-2")}
    >
      <article
        className={cn(
          "group",
          !featured && index % 2 === 1 && "md:mt-14 lg:mt-20",
        )}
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
            className={cn(
              "well w-full",
              featured ? "aspect-video" : aspectClass,
            )}
          >
            {project.poster ? (
              <Image
                src={project.poster}
                alt=""
                fill
                sizes={
                  featured
                    ? "(max-width: 768px) 100vw, 84rem"
                    : "(max-width: 768px) 100vw, 42rem"
                }
                priority={featured && index === 0}
                className={cn(
                  "object-cover transition-[transform,opacity] duration-600 ease-cut",
                  "motion-safe:group-hover:scale-[1.03]",
                  playing && "opacity-0",
                )}
              />
            ) : (
              <div className="absolute inset-0 bg-stage-riser" />
            )}

            {project.preview ? (
              <video
                ref={videoRef}
                src={nearViewport ? project.preview : undefined}
                poster={project.poster || undefined}
                muted
                loop
                playsInline
                preload="none"
                aria-hidden
                tabIndex={-1}
                className={cn(
                  "absolute inset-0 h-full w-full object-cover transition-opacity duration-400",
                  playing ? "opacity-100" : "opacity-0",
                )}
              />
            ) : null}

            {/* Grade wash so type stays legible over any frame. */}
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-stage-deep/85 to-transparent"
            />

            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 md:p-6">
              <span className="type-slate text-bone/80">
                {project.category}
              </span>
              {project.duration ? (
                <span className="type-slate text-bone/80">
                  {project.duration}
                </span>
              ) : null}
            </div>

            {/* Preview affordance: only where hover previews actually work. */}
            {canPreview ? (
              <span
                aria-hidden
                className={cn(
                  "type-slate absolute right-4 top-4 border border-bone/25 px-2 py-1 text-bone/80 transition-opacity duration-250 md:right-6 md:top-6",
                  playing ? "opacity-0" : "opacity-0 group-hover:opacity-100",
                )}
              >
                Preview
              </span>
            ) : null}
          </div>

          <div className="mt-5 flex items-baseline justify-between gap-6 border-t border-stage-edge pt-4">
            <h3 className="type-item text-bone transition-colors duration-250 group-hover:text-tungsten">
              {project.title}
            </h3>
            {project.year ? (
              <span className="type-slate shrink-0">{project.year}</span>
            ) : null}
          </div>

          {project.description ? (
            <p className="type-body mt-2 max-w-copy line-clamp-2">
              {project.description}
            </p>
          ) : null}
        </button>
      </article>
    </Reveal>
  );
}
