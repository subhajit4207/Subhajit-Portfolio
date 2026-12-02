"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * The page's background: glowing waveform ribbons — bundles of fine light
 * threads undulating like audio on an edit timeline — over deep teal,
 * with soft light pools set in a fixed left/right rhythm and a field of
 * faint specks for depth.
 *
 * Scrolling moves it: each ribbon drifts up at its own speed (parallax),
 * the waves shift phase, and the grade slides from aqua toward tangerine
 * as you go down the page.
 *
 * One fragment shader on a full-screen quad, rendered at reduced
 * resolution and ~40fps, paused while the tab is hidden; a single still
 * frame under reduced motion; plain teal if WebGL is unavailable.
 */

const VERT = /* glsl */ `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = /* glsl */ `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime;
uniform float uScroll;   /* scrolled distance in viewport heights */
uniform float uProgress; /* 0 at the top of the page, 1 at the bottom */

const vec3 TEAL_DEEP = vec3(0.039, 0.122, 0.137);
const vec3 TEAL = vec3(0.055, 0.165, 0.184);
const vec3 AQUA = vec3(0.247, 0.816, 0.788);
const vec3 TANGERINE = vec3(1.0, 0.541, 0.239);
const vec3 GOLD = vec3(1.0, 0.816, 0.541);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

/* One ribbon: a bundle of thin threads following the same waveform. */
float ribbon(vec2 p, float baseY, float freq, float amp, float speed, float seed) {
  float glow = 0.0;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float offset = (fi - 2.5) * 0.012;
    float wave = baseY
      + amp * sin(p.x * freq + uTime * speed + seed + fi * 0.18 + uScroll * 1.4)
            * (0.55 + 0.45 * sin(p.x * 0.6 + uTime * 0.07 + seed))
      + 0.03 * sin(p.x * freq * 2.7 - uTime * speed * 1.3 + seed * 2.0)
      + offset;
    float d = abs(p.y - wave);
    glow += exp(-d * 260.0) * 0.55 + exp(-d * 28.0) * 0.05;
  }
  return glow;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  /* Base: deep teal, a touch lighter toward the top of the screen. */
  vec3 col = mix(TEAL_DEEP, TEAL, smoothstep(-0.6, 0.6, p.y));

  /* Light pools in a fixed rhythm: they alternate sides every screen as
     the page scrolls, so the light walks down the page with you. */
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float slot = floor(uScroll) + fk - 1.0;
    float side = mod(slot, 2.0) < 0.5 ? -1.0 : 1.0;
    vec2 c = vec2(side * aspect * 0.32, (slot - uScroll) * -1.0 + 0.1);
    float pool = exp(-dot(p - c, p - c) * 3.2);
    vec3 tint = mix(AQUA, TANGERINE, mod(slot, 3.0) / 2.0);
    col += tint * pool * 0.16;
  }

  /* Ribbons, each drifting up at its own parallax rate and wrapping. */
  float grade = uProgress;
  for (int r = 0; r < 3; r++) {
    float fr = float(r);
    float rate = 0.18 + fr * 0.12;
    float baseY = fract(0.2 + fr * 0.33 + uScroll * rate) * 1.4 - 0.7;
    float g = ribbon(p, baseY, 2.2 + fr * 0.9, 0.12 + fr * 0.03, 0.35 + fr * 0.12, fr * 2.4);
    vec3 tint = mix(AQUA, TANGERINE, clamp(grade * 1.3 + fr * 0.33 - 0.2, 0.0, 1.0));
    /* Fade ribbons near the top and bottom edges of the screen. */
    float edge = smoothstep(0.62, 0.45, abs(baseY));
    col += tint * g * edge * 0.55;
  }

  /* Specks: a sparse twinkling field with slow parallax. */
  vec2 grid = (p + vec2(0.0, uScroll * 0.25)) * 90.0;
  vec2 cell = floor(grid);
  float h = hash(cell);
  if (h > 0.985) {
    vec2 f = fract(grid) - 0.5;
    float twinkle = 0.5 + 0.5 * sin(uTime * (1.0 + h * 3.0) + h * 40.0);
    col += mix(AQUA, GOLD, hash(cell + 7.0)) * exp(-dot(f, f) * 40.0) * twinkle * 0.5;
  }

  /* Vignette and dither. */
  col *= 1.0 - smoothstep(0.55, 1.25, length(p * vec2(0.85, 1.1)));
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

export function GlowBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn(gl.getShaderInfoLog(shader));
        return null;
      }
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uScroll = gl.getUniformLocation(program, "uScroll");
    const uProgress = gl.getUniformLocation(program, "uProgress");

    /* Soft light needs no full resolution. */
    const scale = Math.min(window.devicePixelRatio || 1, 2) * 0.6;
    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    let scrollEase = window.scrollY;
    let frame = 0;
    let last = 0;
    let shown = false;
    const start = performance.now();

    const draw = (now: number) => {
      scrollEase += (window.scrollY - scrollEase) * (reduced ? 1 : 0.1);
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, reduced ? 8 : (now - start) / 1000);
      gl.uniform1f(uScroll, scrollEase / window.innerHeight);
      gl.uniform1f(uProgress, Math.min(Math.max(scrollEase / max, 0), 1));
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!shown) {
        shown = true;
        setReady(true);
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 24) return;
      last = now;
      draw(now);
    };

    const onScrollStill = () => draw(performance.now());
    if (reduced) {
      draw(performance.now());
      window.addEventListener("scroll", onScrollStill, { passive: true });
      window.addEventListener("resize", onScrollStill);
    } else {
      frame = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScrollStill);
      window.removeEventListener("resize", onScrollStill);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-full w-full transition-opacity duration-1200"
      style={{ opacity: ready ? 1 : 0 }}
    />
  );
}
