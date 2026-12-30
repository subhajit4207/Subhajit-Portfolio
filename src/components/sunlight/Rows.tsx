"use client";

import { useEffect, useRef } from "react";
import { useClip } from "./clips";
import { rows, type Film, type Piece } from "./content";
import { Frame } from "./Frame";
import { day } from "./wall/days";
import { reducedMotion, tick } from "./wall/stage";
import s from "./Sunlight.module.css";

type Open = (film: Film) => void;

export function Tile({
  piece,
  service,
  onOpen,
}: {
  piece: Piece;
  /** Set when it lies under one of the services. */
  service?: number;
  onOpen: Open;
}) {
  const button = useClip("hover");
  return (
    <li style={{ "--ratio": piece.ratio } as React.CSSProperties}>
      <button
        ref={button}
        type="button"
        className={s.tile}
        onClick={() => onOpen(piece)}
        aria-label={`Watch ${piece.title}, ${piece.line}`}
      >
        <Frame
          still={piece.src}
          clip={piece.clip ? piece.src : undefined}
          kind={service === undefined ? "plain" : "service"}
          service={service}
          sizes={
            piece.ratio < 1
              ? "(max-width: 760px) 50vw, (max-width: 1000px) 25vw, 14vw"
              : "(max-width: 760px) 80vw, 34vw"
          }
        />
        <i className={s.play}>Play</i>
      </button>
      <p data-ink>
        {piece.title} <span>{piece.line}</span>
      </p>
    </li>
  );
}

/* A row without an end. It drifts by itself, moves with the page and can be
   dragged. Without this script it is a list you can scroll sideways. */
function Row({
  pieces,
  way,
  onOpen,
}: {
  pieces: Piece[];
  way: 1 | -1;
  onOpen: Open;
}) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = list.current!;
    const items = Array.from(el.children) as HTMLElement[];
    const still = reducedMotion();
    let starts: number[] = [];
    let widths: number[] = [];
    let gap = 0;
    let total = 1;
    const measure = () => {
      gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      starts = items.map((i) => i.offsetLeft);
      widths = items.map((i) => i.offsetWidth);
      total = widths.reduce((sum, w) => sum + w + gap, 0);
    };
    const resized = new ResizeObserver(measure);
    resized.observe(el);
    el.dataset.moving = "true";
    measure();

    let x = 0; // how far the row has moved
    let drift = 0; // px a second, by itself
    let push = 0; // px a second, left over from a throw
    let glide = 0; // px still to go, to show the one you tabbed to
    let lastY = scrollY;
    let held = false;
    let moved = false;
    let from = 0;
    let start = 0;
    let lastX = 0;
    let lastAt = 0;

    /** Where a piece is now, once those off one end join the other end. */
    const place = (i: number) => {
      const min = -widths[i] - gap;
      const at = (starts[i] + x - min) % total;
      return (at < 0 ? at + total : at) + min;
    };
    const stop = tick((_, dt) => {
      const scrolled = scrollY - lastY;
      lastY = scrollY;
      const box = el.getBoundingClientRect();
      if (box.bottom < -innerHeight || box.top > innerHeight * 2) return;
      if (!held) {
        const rest = still || el.matches(":hover, :focus-within");
        drift += ((rest ? 0 : way * 20) - drift) * (1 - Math.exp(-5 * dt));
        push *= Math.exp(-3.4 * dt);
        const step = glide * (1 - Math.exp(-9 * dt));
        glide -= step;
        x += (drift + push) * dt + step;
        if (!still) x += way * scrolled * 0.24;
      }
      items.forEach((item, i) => {
        item.style.transform = `translate3d(${place(i) - starts[i]}px,0,0)`;
      });
    });

    const down = (e: PointerEvent) => {
      moved = false;
      if (e.button) return;
      held = true;
      push = glide = 0;
      from = lastX = e.clientX;
      lastAt = e.timeStamp;
      start = x;
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      if (!moved && Math.abs(e.clientX - from) > 6) {
        moved = true;
        el.setPointerCapture(e.pointerId);
        el.dataset.held = "true";
      }
      if (!moved) return;
      x = start + e.clientX - from;
      const took = Math.max(1, e.timeStamp - lastAt);
      push = push * 0.6 + ((e.clientX - lastX) / took) * 1000 * 0.4;
      lastX = e.clientX;
      lastAt = e.timeStamp;
    };
    const up = (e: PointerEvent) => {
      held = false;
      delete el.dataset.held;
      if (!moved || e.timeStamp - lastAt > 90) push = 0;
    };
    // Letting go after a drag is not a click.
    const click = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    const focus = (e: FocusEvent) => {
      const i = items.findIndex((item) => item.contains(e.target as Node));
      if (i < 0 || !(e.target as Element).matches(":focus-visible")) return;
      el.scrollLeft = 0;
      glide = (el.clientWidth - widths[i]) / 2 - place(i);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    el.addEventListener("focusin", focus);
    return () => {
      stop();
      resized.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
      el.removeEventListener("focusin", focus);
      delete el.dataset.moving;
      items.forEach((item) => (item.style.transform = ""));
    };
  }, [way]);

  return (
    <ul ref={list} className={s.row}>
      {pieces.map((p) => (
        <Tile key={p.id} piece={p} onOpen={onOpen} />
      ))}
    </ul>
  );
}

export function Rows({ onOpen }: { onOpen: Open }) {
  return (
    <section className={s.more} {...day("more")} aria-labelledby="more-title">
      <div className={s.head}>
        <div data-ink>
          <h2 id="more-title">More work</h2>
          <p>
            Openers, promos and logo reveals. Open any of them to watch with
            sound.
          </p>
        </div>
        <i data-spot />
      </div>
      <Row pieces={rows[0]} way={-1} onOpen={onOpen} />
      <Row pieces={rows[1]} way={1} onOpen={onOpen} />
    </section>
  );
}
