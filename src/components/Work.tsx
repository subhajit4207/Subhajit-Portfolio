"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { categories, projects, type Project } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import { ProjectCard } from "./ProjectCard";
import { ProjectLightbox } from "./ProjectLightbox";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function Work() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [openProject, setOpenProject] = useState<Project | null>(null);

  const visible = useMemo(
    () =>
      activeCategory === "All"
        ? projects
        : projects.filter((project) => project.category === activeCategory),
    [activeCategory],
  );

  return (
    <section id="work" aria-labelledby="work-heading" className="band rail-top">
      <div className="shell">
        <SectionHeading
          id="work-heading"
          title="Selected work"
          intro="A cut of recent pieces. Hover to preview, click to watch in full."
        />

        {categories.length > 2 ? (
          <Reveal variant="fade">
            <div
              role="group"
              aria-label="Filter work by category"
              className="mb-12 flex flex-wrap items-center gap-x-7 gap-y-3 border-b border-stage-edge pb-5"
            >
              {categories.map((category) => {
                const isActive = category === activeCategory;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      "relative py-1 text-[0.9375rem] transition-colors duration-250",
                      isActive ? "text-bone" : "text-bone-dim hover:text-bone",
                    )}
                  >
                    {category}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute -bottom-[1.35rem] left-0 h-px w-full origin-left bg-tungsten transition-transform duration-400 ease-cut",
                        isActive ? "scale-x-100" : "scale-x-0",
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </Reveal>
        ) : null}

        {visible.length ? (
          <motion.div
            layout
            className="grid grid-cols-1 items-start gap-x-8 gap-y-14 md:grid-cols-2 md:gap-y-6"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((project, index) => {
                /* The lead piece runs full width, but only when it is
                   landscape — a full-bleed vertical card would tower over
                   everything below it. */
                const featured =
                  index === 0 && project.aspect !== "portrait";
                return (
                <motion.div
                  key={project.id}
                  layout
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  className={cn(featured && "md:col-span-2")}
                >
                  <ProjectCard
                    project={project}
                    index={index}
                    featured={featured}
                    isActive={previewId === project.id}
                    onActivate={setPreviewId}
                    onOpen={setOpenProject}
                  />
                </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          <EmptyWork filtered={projects.length > 0} />
        )}
      </div>

      <ProjectLightbox
        project={openProject}
        onClose={() => setOpenProject(null)}
      />
    </section>
  );
}

/**
 * Shown before any pieces have been added (or when a filter matches nothing).
 * Ghost frames keep the layout legible; the copy points somewhere useful
 * instead of apologising.
 *
 * To fill this in, add entries to `projects` in src/data/portfolio.ts.
 */
function EmptyWork({ filtered }: { filtered: boolean }) {
  if (filtered) {
    return (
      <p className="type-body py-12">Nothing in this category yet.</p>
    );
  }

  return (
    <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
      <div className="well aspect-video md:col-span-2" />
      <div className="well aspect-video" />
      <div className="well aspect-video md:mt-14" />
      <div className="md:col-span-2">
        <p className="type-lead max-w-prose">
          Selected pieces are going up here shortly.
        </p>
        <a href="#contact" className="link-wipe mt-4 inline-block text-bone">
          Ask for work that matches your brief
        </a>
      </div>
    </div>
  );
}
