/* Turns a block of words on the page into a picture of the same words in the
   same places, so the glass can bend them. */

export const PAD = 14; // room around the block, in px

export function print(el: HTMLElement, dpr: number) {
  const box = el.getBoundingClientRect();
  const w = box.width + 2 * PAD;
  const h = box.height + 2 * PAD;
  const k = Math.min(2 * dpr, 4000 / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w * k));
  c.height = Math.max(1, Math.ceil(h * k));
  const x = c.getContext("2d")!;
  x.fillStyle = "#000";
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = "#fff";
  x.scale(k, k);
  x.translate(PAD - box.left, PAD - box.top);

  const spacing = "letterSpacing" in x;
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let n = walk.nextNode() as Text | null;
  while (n) {
    const css = getComputedStyle(n.parentElement!);
    const plain = css.letterSpacing === "normal";
    x.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    if (spacing) x.letterSpacing = plain ? "0px" : css.letterSpacing;
    x.globalAlpha = Number(css.getPropertyValue("--ink")) || 1;
    const up = Math.round(x.measureText("x").fontBoundingBoxAscent);
    // Word by word, or letter by letter where the browser cannot space letters.
    const bit = spacing || plain ? /\S+/g : /\S/g;
    let m = bit.exec(n.data);
    while (m) {
      range.setStart(n, m.index);
      range.setEnd(n, m.index + m[0].length);
      const r = range.getClientRects()[0];
      if (r) x.fillText(m[0], r.left, r.top + up);
      m = bit.exec(n.data);
    }
    n = walk.nextNode() as Text | null;
  }
  return c;
}
