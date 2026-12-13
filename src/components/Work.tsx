"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { categories, projects, type Project } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import { ProjectCard } from "./ProjectCard";
import { ProjectLightbox } from "./ProjectLightbox";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/** How much of a row a card takes. */
export type Slot = "full" | "landscape" | "portrait" | "reel" | "wide" | "tall";

/* Phones run a 2-column grid (vertical pieces pair up), md+ a 12-column one:
   landscape takes half a row, vertical a quarter, so a row is two landscape
   pieces or one landscape beside two vertical ones. A row that can only get
   one landscape and one vertical piece widens both (8 + 4 columns) so it
   still fills edge to edge. The literal class names keep Tailwind's scanner
   happy. */
const slotClass: Record<Slot, string> = {
  full: "col-span-2 md:col-span-12",
  landscape: "col-span-2 md:col-span-6",
  portrait: "col-span-1 md:col-span-3",
  wide: "col-span-2 md:col-span-8",
  tall: "col-span-1 md:col-span-4",
  /* Vertical pieces with no landscape piece to sit beside run three to a
     row at their own ratio. */
  reel: "col-span-1 md:col-span-4",
};

const SPAN = { landscape: 6, portrait: 3 } as const;

/**
 * Packs pieces into full rows. Order is kept where it can be; when a row has
 * room for only a vertical piece, the next vertical piece is pulled forward
 * to fill it. The lead piece runs full width when it is landscape, a lone
 * landscape piece is promoted to full width, and a landscape + vertical pair
 * is widened to 8 + 4 columns so no row is left with a hole.
 */
function planGrid(items: Project[]): { ordered: Project[]; slots: Slot[] } {
  if (items.every((item) => item.aspect === "portrait")) {
    return { ordered: items, slots: items.map(() => "reel") };
  }

  const queue = [...items];
  const ordered: Project[] = [];
  const slots: Slot[] = [];
  const span = (item: Project) => SPAN[item.aspect === "portrait" ? "portrait" : "landscape"];

  if (queue[0].aspect !== "portrait") {
    ordered.push(queue.shift()!);
    slots.push("full");
  }

  while (queue.length) {
    const row: Project[] = [];
    let used = 0;
    while (queue.length && used < 12) {
      const index = queue.findIndex((item) => used + span(item) <= 12);
      if (index === -1) break;
      const [item] = queue.splice(index, 1);
      row.push(item);
      used += span(item);
    }

    const landscapes = row.filter((item) => item.aspect !== "portrait").length;
    const portraits = row.length - landscapes;
    for (const item of row) {
      const isPortrait = item.aspect === "portrait";
      let slot: Slot = isPortrait ? "portrait" : "landscape";
      if (row.length === 1 && !isPortrait) slot = "full";
      else if (landscapes === 1 && portraits === 1) slot = isPortrait ? "tall" : "wide";
      else if (landscapes === 0) slot = "reel";
      ordered.push(item);
      slots.push(slot);
    }
  }

  return { ordered, slots };
}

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
  const { ordered, slots } = useMemo(() => planGrid(visible), [visible]);

  return (
    <section id="work" aria-labelledby="work-heading" className="band rail-top">
      <div className="shell">
        <SectionHeading
          id="work-heading"
          label="selected work"
          title="Edits that do the talking"
          intro={
            projects.some((project) => project.preview)
              ? "A cut of recent pieces. Hover to preview, click to watch in full."
              : "A cut of recent pieces. Click any of them to watch in full."
          }
        />

        {categories.length > 2 ? (
          <Reveal variant="fade">
            <div
              role="group"
              aria-label="Filter work by category"
              className="mb-10 flex flex-wrap items-center gap-2"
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
                      "min-h-[2.5rem] rounded-full px-4 text-sm font-semibold transition-colors duration-250",
                      isActive
                        ? "bg-ink text-canvas-deep"
                        : "bg-canvas-raised text-ink-dim shadow-card hover:text-ink",
                    )}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </Reveal>
        ) : null}

        {ordered.length ? (
          <motion.div
            layout
            className="grid grid-flow-row-dense grid-cols-2 items-start gap-x-3 gap-y-6 md:grid-flow-row md:grid-cols-12 md:gap-x-8 md:gap-y-8"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {ordered.map((project, index) => {
                const slot = slots[index];
                return (
                <motion.div
                  key={project.id}
                  layout
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  className={slotClass[slot]}
                >
                  <ProjectCard
                    project={project}
                    index={index}
                    slot={slot}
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
        <a href="#contact" className="link-wipe mt-4 inline-block text-ink">
          Ask for work that matches your brief
        </a>
      </div>
    </div>
  );
}
