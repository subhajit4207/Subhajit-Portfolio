import {
  DAYS,
  GLASS,
  SERVICE_LOOKS,
  WINDOW,
  type Day,
} from "./days";
import {
  build,
  fill,
  grid,
  target,
  texture,
  type GL,
  type Program,
  type Target,
} from "./gl";
import { PAD, print } from "./ink";
import { start, whole } from "./shaders";
import {
  Spring,
  clamp,
  lerp,
  reducedMotion,
  smooth,
  stage,
  tick,
  touch,
} from "./stage";

/* A sunlit wall behind the whole page. It draws the words and videos of the
   page on itself, so a piece of real glass can stand in front of them, bend
   them and throw rainbows. The page underneath stays a normal page: the text
   can be selected, the buttons work, and without WebGL you simply see that.

   What the wall looks for in the page:
   [data-day]      a section, with its name in days.ts
   [data-spot]     in a section: the room where the glass rests
   [data-fit]      in a section: what its light lines up with
   [data-ink]      a block of words
   [data-picture]  a picture or video, or a sheet of paper */

type V3 = [number, number, number];

const EYE = 3.73; // from the eye to the wall. Half the screen's height is 1.
const OFF = 0.5; // from the glass to the wall
const NEAR = EYE / (EYE - OFF); // how much bigger the glass looks for that
const NARROW = 760; // px

/** From best to fastest. Slow machines step down by themselves. */
const LEVELS = [
  { pixels: 3.4e6, rays: 12, colours: 9, mesh: 150, beams: 820 },
  { pixels: 2.4e6, rays: 9, colours: 7, mesh: 120, beams: 720 },
  { pixels: 1.5e6, rays: 7, colours: 6, mesh: 96, beams: 600 },
  { pixels: 0.9e6, rays: 5, colours: 5, mesh: 80, beams: 500 },
];

/** What the small first version can draw. The others come a moment later. */
const EARLY_WINDOWS: number[] = [WINDOW.panes, WINDOW.curtain];
const EARLY_GLASS: number[] = [GLASS.cube, GLASS.play];

type Section = {
  el: HTMLElement;
  spot: HTMLElement;
  fit: HTMLElement | null;
  name: string;
  day: Day;
  shade: V3;
  light: V3;
  sun: V3;
};

type Kind = "plain" | "raw" | "final" | "service" | "paper";
type Picture = {
  el: HTMLElement;
  img: HTMLImageElement | null;
  video: HTMLVideoElement | null;
  kind: Kind;
  service: number;
  at: [number, number];
  radius: number;
  t: WebGLTexture | null;
  w: number;
  h: number;
  fresh: boolean;
  /** How far it has opened from its middle line. */
  open: number;
  /** For the services: the last one picked lies on top. */
  z: number;
  up: Spring;
};

type Ink = {
  el: HTMLElement;
  t: WebGLTexture | null;
  old: boolean;
  role: string;
  service: number;
};

const linear = (hex: string): V3 =>
  [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as V3;
const unit = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
const mix = (a: V3, b: V3, k: number): V3 => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
  lerp(a[2], b[2], k),
];
const ease = (x: number) => 1 - (1 - clamp(x)) ** 4;

/** How each shape hangs in the air and turns. */
const pose = (glass: number, t: number): V3 => {
  const s = Math.sin;
  if (glass === GLASS.rod) return [0, 0.4 + 0.5 * s(t * 0.3), 0];
  if (glass === GLASS.gem)
    return [0.34 + 0.08 * s(t * 0.5), 0.9 * s(t * 0.22), 0.12 * s(t * 0.4)];
  if (glass === GLASS.can)
    return [0.26 + 0.1 * s(t * 0.4), 0.6 * s(t * 0.3), 0.3 + 0.1 * s(t * 0.33)];
  if (glass <= GLASS.bubbles)
    return [
      0.5 + 0.34 * s(t * 0.43),
      0.62 + 0.55 * s(t * 0.31),
      0.16 * s(t * 0.27),
    ];
  return [
    -0.28 + 0.16 * s(t * 0.5),
    0.34 * s(t * 0.37),
    0.12 + 0.12 * s(t * 0.27),
  ];
};

/** Which part of a picture shows when it fills a box, like object-fit: cover. */
const cover = (
  picture: number,
  box: number,
  at: [number, number],
): [number, number, number, number] => {
  if (box > picture) {
    const s = picture / box;
    return [0, (1 - s) * at[1], 1, s];
  }
  const s = box / picture;
  return [(1 - s) * at[0], 0, s, 1];
};

/** True when the processor would have to draw all this: far too slow. Asking
    before the shaders are built would hold up the start. */
const noCard = (gl: GL) => {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  return (
    !!info &&
    /swiftshader|llvmpipe|basic render|software/i.test(
      String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)),
    )
  );
};

export function startWall(
  page: HTMLElement,
  host: HTMLElement,
  services: string[],
) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true,
  });
  if (
    !context ||
    !(
      context.getExtension("EXT_color_buffer_float") ||
      context.getExtension("EXT_color_buffer_half_float")
    )
  ) {
    page.dataset.wall = "off";
    return () => {};
  }
  const gl: GL = context;

  let gone = false;
  const undo: (() => void)[] = [];
  const end = () => {
    if (gone) return;
    gone = true;
    undo.forEach((f) => f());
    delete page.dataset.wall;
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  /** Stop and show the plain page instead. */
  const giveUp = () => {
    if (gone) return;
    end();
    page.dataset.wall = "off";
  };
  canvas.addEventListener("webglcontextlost", giveUp);
  host.append(canvas);

  const font = Promise.race([
    document.fonts
      .load('500 90px "Host Grotesk"')
      .then(() => document.fonts.ready),
    new Promise((r) => setTimeout(r, 2500)),
  ]);
  const closed = () => gone;
  let complete = false; // every shape and window can be drawn
  Promise.all([build(gl, start, closed), font])
    .then(([programs]) => {
      if (gone) return;
      if (noCard(gl)) return giveUp();
      run(programs);
      // The other shapes and windows, while the first ones are already on.
      return build(gl, whole, closed).then((rest) => {
        const old = { ...programs };
        Object.assign(programs, rest);
        (Object.keys(rest) as (keyof typeof rest)[]).forEach((name) =>
          gl.deleteProgram(old[name].p),
        );
        complete = true;
      });
    })
    .catch((e) => {
      if (gone) return;
      console.warn("The wall could not start, showing the plain page.", e);
      giveUp();
    });

  const run = (P: Record<keyof typeof start, Program>) => {
    const still = reducedMotion();
    const counted = "requestVideoFrameCallback" in HTMLVideoElement.prototype;
    const on = <K extends keyof WindowEventMap>(
      type: K,
      fn: (e: WindowEventMap[K]) => void,
    ) => {
      addEventListener(type, fn, { passive: true });
      undo.push(() => removeEventListener(type, fn));
    };

    // ---- what is on the page
    const all = (q: string) =>
      Array.from(page.querySelectorAll<HTMLElement>(q));
    const sections: Section[] = all("[data-day]").map((el) => {
      const name = el.dataset.day!;
      const day = DAYS[name];
      return {
        el,
        name,
        day,
        spot: el.querySelector<HTMLElement>("[data-spot]") ?? el,
        fit: el.querySelector<HTMLElement>("[data-fit]"),
        shade: linear(day.shade),
        light: linear(day.light),
        sun: unit(day.sun),
      };
    });
    const pictures: Picture[] = all("[data-picture]").map((el) => {
      const [x, y] = (el.dataset.at ?? "50 50").split(" ").map(Number);
      const o: Picture = {
        el,
        img: el.querySelector("img"),
        video: el.querySelector("video"),
        kind: (el.dataset.picture || "plain") as Kind,
        service: Number(el.dataset.service ?? -1),
        at: [x / 100, y / 100],
        radius: parseFloat(getComputedStyle(el).borderRadius) || 0,
        t: null,
        w: 16,
        h: 9,
        fresh: false,
        open: 0,
        z: 0,
        up: new Spring(0, 2.4, 0.7),
      };
      const v = o.video;
      if (v && counted) {
        const next = () => {
          if (gone) return;
          o.fresh = true;
          v.requestVideoFrameCallback(next);
        };
        v.requestVideoFrameCallback(next);
      }
      return o;
    });
    const inks: Ink[] = all("[data-ink]").map((el) => ({
      el,
      t: null,
      old: false,
      role: el.dataset.ink ?? "",
      service: Number(el.dataset.service ?? -1),
    }));
    const compare = page.querySelector<HTMLElement>("[data-compare]");
    const looks = services.map((name) => {
      const l = SERVICE_LOOKS[name] ?? SERVICE_LOOKS.Ads;
      return {
        shade: linear(l.shade),
        light: linear(l.light),
        glass: l.glass,
      };
    });

    // ---- what it draws on
    let level = host.clientWidth < NARROW ? 1 : 0;
    let mesh = grid(gl, LEVELS[level].mesh);
    const quad = (() => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      return () => {
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
    })();
    const blank = texture(gl, {
      w: 1,
      h: 1,
      format: gl.RGBA,
      type: gl.UNSIGNED_BYTE,
    });

    let W = 1;
    let H = 1;
    let dpr = 1;
    let scene: Target; // the wall with everything on it
    let front: Target; // the same, with the glass in front
    let sky: Target; // daylight
    let beams: Target; // light through the glass, and its shadow
    const targets = () => [scene, front, sky, beams];
    const size = () => {
      const l = LEVELS[level];
      W = Math.max(1, host.clientWidth);
      H = Math.max(1, host.clientHeight);
      dpr = Math.min(
        devicePixelRatio || 1,
        2,
        Math.max(0.6, Math.sqrt(l.pixels / (W * H))),
      );
      const w = Math.round(W * dpr);
      const h = Math.round(H * dpr);
      canvas.width = w;
      canvas.height = h;
      targets().forEach((o) => {
        if (!o) return;
        gl.deleteTexture(o.t);
        gl.deleteFramebuffer(o.f);
      });
      scene = target(gl, w, h, true);
      front = target(gl, w, h, true);
      sky = target(gl, Math.max(1, Math.round((360 * W) / H)), 360, false);
      beams = target(
        gl,
        Math.max(1, Math.round((l.beams * W) / H)),
        l.beams,
        true,
      );
    };
    size();

    let timer = 0;
    const resized = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (gone) return;
        size();
        inks.forEach((i) => (i.old = true));
        touch();
      }, 120);
    });
    resized.observe(host);
    resized.observe(page);
    // The font came late: print the words again.
    const again = () => {
      inks.forEach((i) => (i.old = true));
      touch();
    };
    document.fonts.addEventListener("loadingdone", again);
    undo.push(() => {
      clearTimeout(timer);
      resized.disconnect();
      document.fonts.removeEventListener("loadingdone", again);
    });

    // ---- the visitor
    const mouse = { x: 0, y: 0, at: -1e9 };
    on("pointermove", (e) => {
      touch();
      if (e.pointerType !== "mouse") return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.at = performance.now();
    });
    on("scroll", touch);
    on("keydown", touch);

    // ---- drawing helpers
    const use = (p: Program) => {
      gl.useProgram(p.p);
      return p.u;
    };
    const bind = (
      u: Program["u"],
      name: string,
      t: WebGLTexture,
      unit_: number,
    ) => {
      gl.activeTexture(gl.TEXTURE0 + unit_);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(u[name], unit_);
    };
    const onto = (o: Target | null) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.f : null);
      gl.viewport(0, 0, o ? o.w : canvas.width, o ? o.h : canvas.height);
    };

    // ---- moving parts
    const gx = new Spring(0, 1.05, 0.72);
    const gy = new Spring(0, 1.05, 0.72);
    const gs = new Spring(0.1, 1.1, 0.6);
    const pull = new Spring(0, 1.2, 1);
    const room = new Spring(0, 1.1, 0.9);
    const turnX = new Spring(0, 0.9, 0.55);
    const turnY = new Spring(0, 0.9, 0.55);
    let service = -1;
    let picks = 0;
    const shape = {
      from: looks[stage.service].glass,
      to: looks[stage.service].glass,
      p: 1,
    };
    const lit: number[] = looks.map((_, i) => (i === stage.service ? 1 : 0));
    const wallNow = {
      shade: looks[stage.service].shade,
      light: looks[stage.service].light,
    };

    let t = 0;
    let first = 0;
    let before = 0;
    let slow = 0; // ms a frame takes, on average
    let limit = 25; // more than this is too slow
    let was = 0; // how slow it was before the first step down
    let from = 0; // and at which level
    let changed = 0;
    let known = 0; // how far the sun is up behind the later windows
    let jitter = 0;
    let drawnAt = 0;
    let lastY = -1;

    /** How far a section has come into view: 0 at the bottom, 1 near the top. */
    const entered = (r: DOMRect) => smooth((H * 0.9 - r.top) / (H * 0.85));

    /** Where the glass rests in a section: middle in px, size, room to float. */
    const rest = (s: Section) => {
      if (s.name === "raw" && compare) {
        const r = compare.getBoundingClientRect();
        return {
          x: r.left + (r.width * stage.split) / 100,
          y: r.top + r.height / 2,
          size: ((r.height / H) * 1.05) / (0.795 * NEAR),
          fx: 0,
          fy: 0,
        };
      }
      const r = s.spot.getBoundingClientRect();
      const s_ = Math.min(s.day.size, Math.min(r.width, r.height) / H / 0.84);
      const wide = s_ * 0.78 * H;
      return {
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        size: s_,
        fx: Math.min(W * 0.1, Math.max(5, (r.width - wide) / 2)),
        fy: Math.min(H * 0.08, Math.max(5, (r.height - wide) / 2)),
      };
    };

    const draw = (now: number, dt: number) => {
      if (stage.paused) return;
      if (
        still &&
        scrollY === lastY &&
        now - stage.touched > 900 &&
        now - drawnAt < 400
      )
        return;
      drawnAt = now;
      lastY = scrollY;
      if (!first) first = before = changed = now;

      // Step down when this computer cannot keep up. If even the lowest quality
      // is no faster, the browser itself holds back, to save a battery for
      // example. Then we go back to where we were.
      const took = now - before;
      before = now;
      if (took < 900) slow = slow * 0.95 + Math.min(100, took) * 0.05;
      const go = (to: number) => {
        level = to;
        changed = now;
        slow = 12;
        gl.deleteVertexArray(mesh.vao);
        mesh = grid(gl, LEVELS[level].mesh);
        size();
      };
      if (!still && now - changed > 2500) {
        if (slow <= limit) was = 0;
        else if (level < LEVELS.length - 1) {
          if (!was) {
            was = slow;
            from = level;
          }
          go(level + 1);
        } else if (was) {
          if (slow > was * 0.85) {
            limit = slow * 1.4;
            go(from);
          }
          was = 0;
        }
      }
      const quality = LEVELS[level];
      if (!still) t += dt;
      const sunrise = still ? 1 : ease((now - first) / 2200);
      if (complete) known = still ? 1 : Math.min(1, known + dt / 1.5);

      // ---- where we are: section a, and k of the way into the next
      const boxes = sections.map((s) => s.el.getBoundingClientRect());
      const line = H * 0.56;
      let a = 0;
      let k = 0;
      for (let i = 0; i < sections.length; i++) {
        const top = boxes[i].top;
        if (top <= line + H * 0.3) {
          a = i;
          k = 0;
        }
        if (i && top <= line + H * 0.3 && top > line - H * 0.3) {
          a = i - 1;
          k = smooth((line + H * 0.3 - top) / (H * 0.6));
          break;
        }
      }
      const b = Math.min(a + 1, sections.length - 1);
      const A = sections[a];
      const B = sections[b];

      // ---- the services change the wall and the glass
      if (stage.service !== service) {
        const opened = service < 0 || still ? 1 : 0;
        service = stage.service;
        picks++;
        pictures.forEach((o) => {
          if (o.service !== service) return;
          o.z = picks;
          o.open = opened;
        });
      }
      const look = looks[service];
      if (shape.p >= 1 && shape.to !== look.glass) {
        shape.from = shape.to;
        shape.to = look.glass;
        shape.p = 0;
      }
      // Hurry when someone has already pointed at the next one.
      const hurry = shape.to === look.glass ? 0.75 : 0.25;
      shape.p = still ? 1 : Math.min(1, shape.p + dt / hurry);
      const soon = still ? 1 : 1 - Math.exp(-4.5 * dt);
      wallNow.shade = mix(wallNow.shade, look.shade, soon);
      wallNow.light = mix(wallNow.light, look.light, soon);
      lit.forEach((v, i) => {
        const goal = i === service ? 1 : 0;
        lit[i] = still ? goal : v + (goal - v) * (1 - Math.exp(-9 * dt));
      });
      const wallOf = (s: Section) => (s.name === "services" ? wallNow : s);
      const glassOf = (s: Section) =>
        s.name === "services" ? shape.to : s.day.glass;
      let ga = glassOf(A);
      let gb = glassOf(B);
      let gk = k;
      if (A.name === "services" && k < 0.002) {
        ga = shape.from;
        gb = shape.to;
        gk = smooth(shape.p);
      }

      const shade = mix(wallOf(A).shade, wallOf(B).shade, k);
      const light = mix(wallOf(A).light, wallOf(B).light, k);
      const sun = unit(mix(A.sun, B.sun, k));
      const wide = W / H;
      const fit = clamp(wide / 1.35, 0.42, 1);

      // ---- where the glass is
      const ra = rest(A);
      const rb = rest(B);
      let x = lerp(ra.x, rb.x, k);
      let y = lerp(ra.y, rb.y, k);
      if (!still) {
        x += Math.sin(t * 0.42) * lerp(ra.fx, rb.fx, k);
        y += Math.sin(t * 0.61 + 1) * lerp(ra.fy, rb.fy, k);
      }
      const follows = (s: Section) =>
        s.name === "hero"
          ? stage.over
            ? 0
            : 1
          : s.name === "contact"
            ? 0.8
            : s.name === "raw"
              ? 0
              : 0.12;
      const near = pull.to(
        !still && now - mouse.at < 2600
          ? lerp(follows(A), follows(B), k)
          : 0,
        dt,
      );
      x = lerp(x, mouse.x, near);
      y = lerp(y, mouse.y, near);
      // Outside the screen until its own shape is there.
      const ready = (g: number) => (complete || EARLY_GLASS.includes(g) ? 1 : 0);
      x = lerp(W + H * 0.5, x, lerp(ready(ga), ready(gb), gk));
      const goalS = lerp(ra.size, rb.size, k);
      // Make room for the video someone points at.
      let aside = 0;
      if (stage.over && !still && A.name !== "hero" && A.name !== "raw") {
        const r = stage.over.getBoundingClientRect();
        const half = goalS * 0.33 * H;
        if (
          x + half > r.left &&
          x - half < r.right &&
          y + half > r.top &&
          y - half < r.bottom
        )
          aside =
            y > (r.top + r.bottom) / 2 ? r.bottom + half - y : r.top - half - y;
      }
      y += room.to(aside, dt);
      const goalX = ((x / W) * 2 - 1) * wide * (1 - OFF / EYE);
      const goalY = (1 - (y / H) * 2) * (1 - OFF / EYE);
      // The glass that divides raw and final has to keep up with your hand.
      const grip = lerp(A.name === "raw" ? 1 : 0, B.name === "raw" ? 1 : 0, k);
      gx.speed = gy.speed = lerp(1.05, 6, grip * grip * grip);
      gx.damping = gy.damping = lerp(0.72, 1, grip);
      if (still || now === first) {
        gx.set(goalX);
        gy.set(goalY);
        if (still) gs.set(goalS);
      }
      const cx = gx.to(goalX, dt);
      const cy = gy.to(goalY, dt);
      const sz = Math.max(0.05, gs.to(goalS, dt));

      const turn = mix(pose(ga, t), pose(gb, t), gk);
      const tilt = 1 - grip;
      const rx = turn[0] - tilt * turnX.to(clamp(gy.v, -4, 4) * 0.28, dt);
      const ry = turn[1] + tilt * turnY.to(clamp(gx.v, -4, 4) * 0.3, dt);
      const c1 = Math.cos(rx);
      const s1 = Math.sin(rx);
      const c2 = Math.cos(ry);
      const s2 = Math.sin(ry);
      const c3 = Math.cos(turn[2]);
      const s3 = Math.sin(turn[2]);
      const spin = [
        c2 * c3,
        c1 * s3 + s1 * s2 * c3,
        s1 * s3 - c1 * s2 * c3,
        -c2 * s3,
        c1 * c3 - s1 * s2 * s3,
        s1 * c3 + c1 * s2 * s3,
        s2,
        -s1 * c2,
        c1 * c2,
      ];
      const glass = (u: Program["u"], steps: number) => {
        gl.uniform1i(u.uA, ga);
        gl.uniform1i(u.uB, gb);
        gl.uniform1i(u.uZ, 0);
        gl.uniform1i(u.uSt, steps);
        gl.uniform1f(u.uK, gk);
        gl.uniform1f(u.uSz, sz);
        gl.uniform3f(u.uC, cx, cy, OFF);
        gl.uniformMatrix3fv(u.uM, false, spin);
        gl.uniform1f(u.uAs, wide);
        gl.uniform3f(u.uL, sun[0], sun[1], sun[2]);
      };

      // ---- 1 daylight
      let u = use(P.daylight);
      gl.disable(gl.BLEND);
      onto(sky);
      const place = (name: string, i: number) => {
        const s = sections[i];
        const at = s.day.at ?? [0, 0];
        let px = at[0];
        if (s.fit) {
          const r = s.fit.getBoundingClientRect();
          px = ((((r.left + r.width / 2) / W) * 2 - 1) * wide) / fit;
          // Curtains stay partly closed where the picture is as wide as the page.
          const share = Math.min(
            r.width / W,
            s.day.window === WINDOW.curtain ? 0.66 : 9,
          );
          gl.uniform1f(u.uCw, (share * wide) / fit);
        }
        gl.uniform3f(u[name], px, at[1], entered(boxes[i]));
      };
      gl.uniform1f(u.uCw, 1);
      place("uPa", a);
      place("uPb", b);
      gl.uniform1f(u.uT, t);
      gl.uniform1f(u.uAs, wide);
      gl.uniform1f(u.uF, fit);
      gl.uniform1f(u.uK, k);
      gl.uniform1i(u.uA, A.day.window);
      gl.uniform1i(u.uB, B.day.window);
      gl.uniform1f(u.uLf, lerp(A.day.leaves ?? 0, B.day.leaves ?? 0, k));
      gl.uniform1f(u.uSh, 0.2 * Math.sin((scrollY / H) * 0.9));
      const sunOf = (s: Section) =>
        EARLY_WINDOWS.includes(s.day.window) ? 1 : ease(known);
      gl.uniform1f(u.uOn, sunrise * lerp(sunOf(A), sunOf(B), k));
      quad();

      // ---- 2 light through the glass
      onto(beams);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      u = use(P.rainbow);
      glass(u, level > 1 ? 14 : 18);
      gl.uniform1f(u.uN, quality.colours);
      const side = unit([sun[2], 0, -sun[0]]);
      gl.uniform3f(u.uU, side[0], side[1], side[2]);
      gl.uniform3f(
        u.uV,
        sun[1] * side[2] - sun[2] * side[1],
        sun[2] * side[0] - sun[0] * side[2],
        sun[0] * side[1] - sun[1] * side[0],
      );
      gl.bindVertexArray(mesh.vao);
      gl.drawElementsInstanced(
        gl.TRIANGLES,
        mesh.count,
        gl.UNSIGNED_SHORT,
        0,
        quality.colours,
      );
      u = use(P.glassShadow);
      glass(u, 18);
      quad();

      // ---- 3 the wall
      onto(scene);
      gl.disable(gl.BLEND);
      u = use(P.wall);
      bind(u, "tG", sky.t, 0);
      bind(u, "tC", beams.t, 1);
      gl.uniform3f(u.uS, shade[0], shade[1], shade[2]);
      gl.uniform3f(u.uL, light[0], light[1], light[2]);
      gl.uniform2f(u.uCt, 1 / beams.w, 1 / beams.h);
      gl.uniform1f(u.uAs, wide);
      gl.uniform1f(u.uCg, (0.86 * 7) / quality.colours);
      quad();

      // ---- 4 pictures
      let loads = now === first ? 9 : 2; // new pictures this frame
      // Services below one that is fully open cannot be seen.
      const top = pictures.reduce(
        (z, o) => (o.kind === "service" && o.open >= 1 ? Math.max(z, o.z) : z),
        1,
      );
      const shown: {
        o: Picture;
        q: [number, number, number, number];
        uv: [number, number, number, number];
        clip: [number, number, number, number];
        cast: boolean;
      }[] = [];
      pictures.forEach((o) => {
        const r = o.el.getBoundingClientRect();
        const far = r.top > H * 2.2 || r.bottom < -H * 1.2;
        if (far) {
          if (o.t && (r.top > H * 5 || r.bottom < -H * 4)) {
            gl.deleteTexture(o.t);
            o.t = null;
          }
          return;
        }
        // Get it ready before it comes into view.
        if (!o.t && loads && o.img?.complete && o.img.naturalWidth) {
          loads--;
          o.t = texture(gl);
          fill(gl, o.t, o.img);
          o.w = o.img.naturalWidth;
          o.h = o.img.naturalHeight;
        }
        const gone_ =
          r.bottom < -80 || r.top > H + 80 || r.right < -80 || r.left > W + 80;
        if (gone_ || !r.width) return;
        const v = o.video;
        if (
          v &&
          v.readyState > 1 &&
          (counted ? o.fresh : !v.paused)
        ) {
          o.fresh = false;
          o.t = o.t ?? texture(gl);
          fill(gl, o.t, v);
          o.w = v.videoWidth;
          o.h = v.videoHeight;
        }
        let clip: [number, number, number, number] = [-1, -1, 2, 2];
        let cast = true;
        if (o.kind === "service") {
          if (o.z < top) return;
          o.open = Math.min(1, o.open + dt / 0.75);
          const e = ease(o.open) / 2;
          if (e < 0.499) clip = [-1, 0.5 - e, 2, 0.5 + e];
          cast = o.z === top;
        } else if (o.kind === "raw") {
          clip = [-1, -1, stage.split / 100, 2];
          cast = false;
        } else if (o.kind === "final") {
          clip = [stage.split / 100, -1, 2, 2];
        } else if (o.t && o.open < 1) {
          if (now === first || still) o.open = 1;
          else if (r.top < H * 0.95 && r.bottom > 0) o.open += dt / 1.1;
          const e = 0.5 * (1 - ease(o.open));
          if (e > 0.001) clip = [-1, e, 2, 1 - e];
        }

        const up = o.up.to(stage.over === o.el ? 1 : 0, dt);
        const grow = 1 + 0.018 * up;
        const q: [number, number, number, number] = [
          r.left + r.width / 2,
          r.top + r.height / 2,
          (r.width / 2) * grow,
          (r.height / 2) * grow,
        ];
        shown.push({
          o,
          q,
          uv: cover(o.w / o.h, r.width / r.height, o.at),
          clip,
          cast,
        });
      });

      shown.sort((x_, y_) => x_.o.z - y_.o.z);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      u = use(P.glow);
      const reach = H * 0.36;
      gl.uniform2f(u.uRs, W, H);
      gl.uniform1f(u.uPd, reach);
      gl.uniform1f(u.uPx, 2 / H);
      shown.forEach(({ o, q, uv, cast }) => {
        if (!cast || !o.t) return;
        bind(u, "t", o.t, 0);
        gl.uniform4f(u.uQ, ...q);
        gl.uniform4f(u.uUv, ...uv);
        const big = clamp(q[2] / (W * 0.28));
        const fade = o.kind === "plain" ? ease(o.open) : 1;
        gl.uniform1f(u.uAl, fade * (0.14 + 0.18 * big + 0.16 * o.up.x));
        quad();
      });
      shown.forEach(({ o, q, uv, clip, cast }) => {
        if (cast) {
          gl.blendFunc(gl.ZERO, gl.SRC_COLOR);
          u = use(P.pictureShadow);
          gl.uniform2f(u.uRs, W, H);
          gl.uniform1f(u.uPd, 110);
          gl.uniform4f(u.uQ, ...q);
          gl.uniform2f(u.uOf, 26 * sun[0], -34 * sun[1]);
          gl.uniform1f(u.uUp, Math.max(0, o.up.x));
          gl.uniform1f(u.uAl, 1);
          quad();
        }
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        u = use(P.picture);
        bind(u, "t", o.t ?? blank, 0);
        bind(u, "tC", beams.t, 1);
        bind(u, "tG", sky.t, 2);
        gl.uniform2f(u.uRs, W, H);
        gl.uniform1f(u.uPd, 1);
        gl.uniform1f(u.uRd, o.radius);
        // Raw and final are there to compare, so keep them clean.
        const clean = o.kind === "raw" || o.kind === "final";
        gl.uniform1f(u.uCs, clean ? 0.02 : 0.08);
        gl.uniform3f(u.uS, shade[0], shade[1], shade[2]);
        gl.uniform4f(u.uQ, ...q);
        gl.uniform4f(u.uUv, ...uv);
        // A blank sheet until the picture is there and has opened on it.
        if (!o.t || (o.kind === "plain" && o.open < 1)) {
          gl.uniform1f(u.uPp, 1);
          gl.uniform4f(u.uCl, -1, -1, 2, 2);
          quad();
        }
        if (!o.t) return;
        gl.uniform1f(u.uPp, 0);
        gl.uniform4f(u.uCl, ...clip);
        quad();
      });

      // ---- 5 words
      gl.blendFunc(gl.ZERO, gl.SRC_COLOR);
      let prints = now === first ? 99 : 1; // words ahead of time, one a frame
      inks.forEach((i) => {
        const r = i.el.getBoundingClientRect();
        if (r.top > H * 2.2 || r.bottom < -H * 1.2 || !r.width) {
          if (i.t && (r.top > H * 5 || r.bottom < -H * 4)) {
            gl.deleteTexture(i.t);
            i.t = null;
          }
          return;
        }
        const seen = r.bottom > -20 && r.top < H + 20;
        if ((!i.t || i.old) && (seen || prints > 0)) {
          if (!seen) prints--;
          i.t = i.t ?? texture(gl);
          fill(gl, i.t, print(i.el, dpr), true);
          i.old = false;
          u = use(P.words);
        }
        if (!seen || !i.t) return;
        let ink = 1;
        if (i.service >= 0)
          ink =
            i.role === "name"
              ? lerp(0.78, 1, lit[i.service])
              : smooth(lit[i.service] * 2 - 1);
        if (ink < 0.01) return;
        u = use(P.words);
        gl.uniform2f(u.uRs, W, H);
        gl.uniform1f(u.uPd, 0);
        bind(u, "t", i.t, 0);
        gl.uniform1f(u.uAl, ink);
        gl.uniform4f(
          u.uQ,
          r.left + r.width / 2,
          r.top + r.height / 2,
          r.width / 2 + PAD,
          r.height / 2 + PAD,
        );
        quad();
      });

      // ---- 6 the glass in front of it all
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, scene.f);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, front.f);
      gl.blitFramebuffer(
        0,
        0,
        scene.w,
        scene.h,
        0,
        0,
        scene.w,
        scene.h,
        gl.COLOR_BUFFER_BIT,
        gl.NEAREST,
      );
      onto(front);
      const mx = (((cx * NEAR) / wide) * 0.5 + 0.5) * scene.w;
      const my = (cy * NEAR * 0.5 + 0.5) * scene.h;
      const big = (sz * 0.93 * NEAR * 1.12 * scene.h) / 2;
      const x0 = Math.max(0, Math.floor(mx - big));
      const y0 = Math.max(0, Math.floor(my - big));
      const x1 = Math.min(scene.w, Math.ceil(mx + big));
      const y1 = Math.min(scene.h, Math.ceil(my + big));
      if (x1 > x0 && y1 > y0) {
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(x0, y0, x1 - x0, y1 - y0);
        u = use(P.glass);
        glass(u, level > 1 ? 18 : 24);
        bind(u, "tS", scene.t, 0);
        gl.uniform2f(u.uRs, scene.w, scene.h);
        gl.uniform1f(u.uD, EYE);
        gl.uniform1f(u.uN, quality.rays);
        jitter = (jitter + 0.61803) % 1;
        gl.uniform1f(u.uJ, still ? 0.5 : jitter);
        gl.uniform3f(u.uS, shade[0], shade[1], shade[2]);
        gl.uniform3f(u.uT, light[0], light[1], light[2]);
        quad();
        gl.disable(gl.SCISSOR_TEST);
      }
      onto(null);
      u = use(P.finish);
      bind(u, "t", front.t, 0);
      quad();

      // Hand over from the plain page once the wall has faded in.
      if (now === first) canvas.dataset.on = "true";
      else if (!page.dataset.wall && now - first > 520) page.dataset.wall = "on";
    };
    undo.push(tick(draw, 10));
  };

  return end;
}
