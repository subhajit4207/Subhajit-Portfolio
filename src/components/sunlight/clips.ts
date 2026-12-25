import { useEffect, useRef } from "react";
import { reducedMotion, stage, touch } from "./wall/stage";

/* Which of the silent videos run. None do while the player is open, or for
   people who asked their device for less movement. */

const wanted = new Map<HTMLVideoElement, boolean>();

const apply = (video: HTMLVideoElement) => {
  if (wanted.get(video) && !stage.paused && !reducedMotion())
    video.play().catch(() => {});
  else video.pause();
};

export const want = (video: HTMLVideoElement | null, on: boolean) => {
  if (!video) return;
  wanted.set(video, on);
  apply(video);
};

/** Stop everything while the player is open, and carry on afterwards. */
export const hold = (on: boolean) => {
  stage.paused = on;
  if (!on) touch();
  wanted.forEach((_, video) => apply(video));
};

/** For a button with a picture in it. "view": the video runs while you can see
    it. "hover": it runs while you point at it, or on a touch screen while it
    is well inside the view. `share` is how much of it has to be in view. */
export function useClip(
  when: "view" | "hover",
  share = when === "view" ? 0.15 : 0.75,
) {
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = button.current!;
    const video = el.querySelector("video");
    const picture = el.querySelector("[data-picture]");
    const always = when === "view";

    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      stage.over = picture;
      if (!always) want(video, true);
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (stage.over === picture) stage.over = null;
      if (!always) want(video, false);
    };
    const focus = () => {
      if (!always && el.matches(":focus-visible")) want(video, true);
    };
    const blur = () => {
      if (!always) want(video, false);
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focus", focus);
    el.addEventListener("blur", blur);

    const seen =
      always || !matchMedia("(hover: hover)").matches
        ? new IntersectionObserver(
            ([e]) => {
              if (e.intersectionRatio >= share) want(video, true);
              else if (!e.isIntersecting || !always) want(video, false);
            },
            { threshold: [0, share] },
          )
        : null;
    seen?.observe(el);
    // Start loading a big one when it is a screen away.
    const near =
      always && video && !reducedMotion()
        ? new IntersectionObserver(
            ([e]) => {
              if (!e.isIntersecting) return;
              video.preload = "auto";
              near?.disconnect();
            },
            { rootMargin: "100% 0px" },
          )
        : null;
    near?.observe(el);

    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focus", focus);
      el.removeEventListener("blur", blur);
      seen?.disconnect();
      near?.disconnect();
      if (stage.over === picture) stage.over = null;
      if (video) wanted.delete(video);
    };
  }, [when, share]);

  return button;
}
