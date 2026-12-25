/* Gets the pictures and the videos here.

   The pictures are small, so they all come first. Then there is something to
   see everywhere, also when a video takes its time.

   On some internet lines the connection to this site freezes in the middle of
   a download and never carries on. That is why there is a second copy of
   /public, on GitHub Pages. When the line freezes, and for a day after it,
   everything that is not here yet comes from there. */

const COPY = "https://subhajit4207.github.io/Subhajit-Portfolio/public";
const MEMO = "line-freezes";
const LOOK = 500; // ms between two looks
const QUIET = 4; // looks spent waiting for nothing: it is frozen

type Media = HTMLImageElement | HTMLVideoElement;

const isPicture = (el: Media): el is HTMLImageElement => el.tagName === "IMG";
const here = (img: HTMLImageElement) => img.complete && !!img.naturalWidth;
const broken = (el: Media) =>
  isPicture(el)
    ? el.complete && !el.naturalWidth
    : !!el.error || el.networkState === el.NETWORK_NO_SOURCE;

const whole = ({ buffered: b, duration }: HTMLVideoElement) =>
  b.length === 1 && b.start(0) < 0.2 && b.end(0) > duration - 0.2;

const first = new Map<Media, URL>(); // where it came from at first
const copied = new Set<Media>(); // these come from the second copy

/** Get it from the second copy, or from this site again. */
function take(el: Media, copy: boolean) {
  const url = first.get(el) ?? (el.currentSrc ? new URL(el.currentSrc) : null);
  if (!url) return;
  first.set(el, url);
  if (copy) copied.add(el);
  else copied.delete(el);
  // The address of a resized picture has the real one in it.
  const path = url.searchParams.get("url") ?? url.pathname;
  const file = copy ? COPY + path : url.href.replace(url.hash, "");
  el.crossOrigin = copy ? "anonymous" : null;
  if (isPicture(el)) {
    el.removeAttribute("srcset");
    el.src = file;
    return;
  }
  // It carries on from where it was.
  el.src = file + (el.currentTime ? `#t=${el.currentTime}` : url.hash);
}

let arrived = () => {};
/** Settles when the pictures are here, or after three seconds. */
const pictures = new Promise<void>((done) => {
  arrived = done;
});

/** Load a video before it is needed. */
export const load = (video: HTMLVideoElement) =>
  pictures.then(() => {
    video.preload = "auto";
  });

/** `run` starts a video again after its address changed, if it should run. */
export function startLoading(
  page: HTMLElement,
  run: (video: HTMLVideoElement) => void,
) {
  const imgs = Array.from(page.querySelectorAll("img"));
  const videos = Array.from(page.querySelectorAll("video"));
  const failed = new Set<Media>();
  let copy = false;
  let quiet = 0; // looks spent waiting since something arrived or moved

  const move = (el: Media, to: boolean) => {
    take(el, to);
    if (!isPicture(el)) run(el);
  };

  const look = () => {
    if (document.hidden || !navigator.onLine) return;
    [...imgs, ...videos].forEach((el) => {
      if (!broken(el) || failed.has(el)) return;
      failed.add(el);
      move(el, !copied.has(el));
    });
    const waiting: Media[] = [
      ...imgs.filter((img) => !img.complete),
      ...videos.filter(
        (v) =>
          !v.paused &&
          v.networkState === v.NETWORK_LOADING &&
          v.readyState < v.HAVE_FUTURE_DATA,
      ),
    ];
    if (!waiting.length || ++quiet < QUIET) return;
    quiet = 0;
    // The other place may be fine. If all of these are there, it is not.
    const behind = waiting.filter((el) => copied.has(el) !== copy);
    if (behind.length) {
      behind.forEach((el) => move(el, copy));
      return;
    }
    copy = !copy;
    imgs.forEach((img) => here(img) || move(img, copy));
    videos.forEach((v) => whole(v) || move(v, copy));
    try {
      localStorage.setItem(MEMO, String(copy ? Date.now() : 0));
    } catch {
      // Then it is only for this visit.
    }
  };

  const fresh = (e: Event) => {
    quiet = 0;
    if (e.type === "load" && imgs.every(here)) arrived();
  };
  const signs = ["load", "progress", "timeupdate"];
  signs.forEach((sign) => page.addEventListener(sign, fresh, true));

  try {
    if (Date.now() - Number(localStorage.getItem(MEMO)) < 864e5) {
      copy = true;
      videos.forEach((v) => take(v, true));
    }
  } catch {
    // Not allowed to remember.
  }
  imgs.forEach((img) => (img.loading = "eager"));
  if (imgs.every(here)) arrived();
  const late = setTimeout(arrived, 3000);
  const looks = setInterval(look, LOOK);
  return () => {
    clearTimeout(late);
    clearInterval(looks);
    signs.forEach((sign) => page.removeEventListener(sign, fresh, true));
  };
}
