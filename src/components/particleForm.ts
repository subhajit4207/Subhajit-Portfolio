/**
 * The hero's 3D object: ~25,000 glowing points that tell a short story as
 * the page scrolls.
 *
 *   1. A camera lens — an outer barrel ring, stepped rims, a spiral of
 *      iris blades and a glinting glass dome — turning gently.
 *   2. Every point flows into a play button inside a circle: the barrel
 *      becomes the circle, the iris becomes the triangle.
 *   3. It dissolves into dust that drifts outward into the page.
 *
 * Each point carries both its lens position and its play-button position,
 * generated from the same angle, so the morph flows radially instead of
 * scrambling. Graded like a film: aqua and tangerine, a few gold glints.
 * Points also breathe, shimmer and scatter from the pointer.
 *
 * Renders on a transparent canvas; three.js is imported on demand.
 */

export type FormFrame = {
  /** 0 = lens, 1 = play button. */
  morph: number;
  /** 0 = intact, 1 = fully dissolved. */
  scatter: number;
  /** Eased pointer, -0.5..0.5 from the viewport centre. */
  leanX: number;
  leanY: number;
  /** Seconds (frozen under reduced motion). */
  t: number;
};

export type ParticleForm = {
  render: (frame: FormFrame) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

const TAU = Math.PI * 2;

/* The play triangle, pointing right, centred on its centroid. */
const TRI = [
  [-0.78, 1.12],
  [-0.78, -1.12],
  [1.42, 0],
] as const;
const TRI_C = [(TRI[0][0] + TRI[1][0] + TRI[2][0]) / 3, 0];

/* Distance from the triangle's centroid to its edge along an angle. */
const triEdge = (angle: number) => {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let best = Infinity;
  for (let k = 0; k < 3; k++) {
    const [ax, ay] = TRI[k];
    const [bx, by] = TRI[(k + 1) % 3];
    /* Ray (c + s·d) against segment a→b. */
    const ex = bx - ax;
    const ey = by - ay;
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-6) continue;
    const ox = ax - TRI_C[0];
    const oy = ay - TRI_C[1];
    const s = (ox * ey - oy * ex) / den;
    const u = (ox * dy - oy * dx) / den;
    if (s > 0 && u >= 0 && u <= 1) best = Math.min(best, s);
  }
  return best === Infinity ? 1 : best;
};

export async function createParticleForm(host: HTMLElement): Promise<ParticleForm> {
  const THREE = await import("three");

  const small = window.matchMedia("(max-width: 767px)").matches;
  const SHAPE = small ? 13000 : 23000;
  const DUST = small ? 1800 : 3000;
  const COUNT = SHAPE + DUST;

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

  const lens = new Float32Array(COUNT * 3);
  const play = new Float32Array(COUNT * 3);
  const colorLens = new Float32Array(COUNT * 3);
  const colorPlay = new Float32Array(COUNT * 3);
  const seeds = new Float32Array(COUNT);

  const aqua = new THREE.Color("#3fd0c9");
  const teal = new THREE.Color("#2aa7a4");
  const tangerine = new THREE.Color("#ff8a3d");
  const gold = new THREE.Color("#ffd08a");
  const c = new THREE.Color();

  const put = (arr: Float32Array, i: number, x: number, y: number, z: number) => {
    arr[i * 3] = x;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z;
  };
  const tint = (arr: Float32Array, i: number, col: InstanceType<typeof THREE.Color>) => {
    arr[i * 3] = col.r;
    arr[i * 3 + 1] = col.g;
    arr[i * 3 + 2] = col.b;
  };
  const jitter = (s: number) => (Math.random() - 0.5) * s;

  for (let i = 0; i < COUNT; i++) {
    const a = Math.random() * TAU;
    const b = Math.random();
    seeds[i] = Math.random();

    if (i >= SHAPE) {
      /* Dust: a loose shell around both shapes. */
      const r = 2.6 + Math.random() * 1.6;
      const z = jitter(2.4);
      put(lens, i, Math.cos(a) * r, Math.sin(a) * r, z);
      put(play, i, Math.cos(a) * r, Math.sin(a) * r, z);
      c.copy(Math.random() < 0.5 ? aqua : tangerine).multiplyScalar(0.6);
      tint(colorLens, i, c);
      tint(colorPlay, i, c);
      continue;
    }

    const group = i / SHAPE;
    if (group < 0.3) {
      /* Barrel → circle. Same angle, so the ring simply flattens. */
      const z = jitter(0.7);
      const r = 1.95 + jitter(0.06) + (Math.abs(z) > 0.3 ? 0.04 : 0);
      put(lens, i, Math.cos(a) * r, Math.sin(a) * r, z);
      const rp = 2.05 + jitter(0.05);
      put(play, i, Math.cos(a) * rp, Math.sin(a) * rp, jitter(0.12));
      c.copy(teal).lerp(aqua, Math.random());
      tint(colorLens, i, c);
      tint(colorPlay, i, aqua);
      continue;
    }

    /* Inside: rims, iris blades and glass → the play triangle. */
    if (b < 0.22) {
      /* Stepped rims at two radii and depths. */
      const step = b < 0.11 ? 0 : 1;
      const r = [1.62, 1.36][step] + jitter(0.03);
      put(lens, i, Math.cos(a) * r, Math.sin(a) * r, [0.32, 0.5][step] + jitter(0.04));
      c.copy(aqua);
    } else if (b < 0.86) {
      /* Iris: seven curved blades spiralling in to a small opening. */
      const u = (b - 0.22) / 0.64;
      const r = 0.42 + u * 0.82;
      const blade = Math.floor((a / TAU) * 7);
      /* Each blade is a filled curved sheet; a share of points sit on its
         two edges so the blades read crisply against each other. */
      const edge = Math.random() < 0.32;
      const w = edge ? (Math.random() < 0.5 ? 0 : 1) : Math.random();
      const theta = (blade / 7) * TAU + u * 1.05 + w * 0.78;
      put(lens, i, Math.cos(theta) * r, Math.sin(theta) * r, 0.5 + w * 0.12 + u * 0.05 + jitter(0.02));
      c.copy(aqua).lerp(tangerine, Math.pow(u, 1.4));
      if (!edge) c.multiplyScalar(0.55);
    } else {
      /* Glass dome glinting over the iris. */
      const r = Math.sqrt(Math.random()) * 1.15;
      const z = 0.62 + Math.sqrt(Math.max(1.4 - r * r, 0)) * 0.35;
      put(lens, i, Math.cos(a) * r, Math.sin(a) * r, z);
      c.copy(Math.random() < 0.35 ? gold : aqua).multiplyScalar(0.8);
    }
    tint(colorLens, i, c);

    /* Play triangle: filled by area along the same angle, with an extra
       share of points pinned to the edge so the outline glows crisply. */
    const reach = triEdge(a);
    const onEdge = Math.random() < 0.28;
    const d = reach * (onEdge ? 1 : Math.sqrt(Math.random()) * 0.97);
    const face = Math.random() < 0.6 ? 0.22 : -0.22;
    put(
      play,
      i,
      TRI_C[0] + Math.cos(a) * d,
      TRI_C[1] + Math.sin(a) * d,
      onEdge ? jitter(0.44) : face + jitter(0.03),
    );
    c.copy(tangerine).lerp(gold, onEdge ? 0.5 : Math.random() * 0.25);
    tint(colorPlay, i, c);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(lens, 3));
  geometry.setAttribute("aPlay", new THREE.BufferAttribute(play, 3));
  geometry.setAttribute("aColorLens", new THREE.BufferAttribute(colorLens, 3));
  geometry.setAttribute("aColorPlay", new THREE.BufferAttribute(colorPlay, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uScatter: { value: 0 },
      uSpin: { value: 0 },
      uPointer: { value: new THREE.Vector3(99, 99, 0) },
      uScale: { value: renderer.getPixelRatio() },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aPlay;
      attribute vec3 aColorLens;
      attribute vec3 aColorPlay;
      attribute float aSeed;
      uniform float uTime;
      uniform float uMorph;
      uniform float uScatter;
      uniform float uSpin;
      uniform vec3 uPointer;
      uniform float uScale;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        /* Staggered morph: each point sets off at its own moment and
           arcs through depth on the way, so the change ripples. */
        float m = smoothstep(aSeed * 0.45, aSeed * 0.45 + 0.55, uMorph);
        /* Only the lens turns; the play button always lands upright. */
        float cs = cos(uSpin);
        float sn = sin(uSpin);
        vec3 lens = vec3(position.x * cs - position.y * sn, position.x * sn + position.y * cs, position.z);
        vec3 p = mix(lens, aPlay, m);
        p.z += sin(m * 3.14159) * (0.6 + aSeed * 0.8);

        vec3 dir = normalize(p + vec3(0.0001));
        float swell = sin(dot(dir, vec3(1.3, 0.7, -0.9)) * 3.0 - uTime * 0.9);
        p += dir * swell * 0.03;
        p += 0.018 * vec3(
          sin(uTime * 1.1 + aSeed * 40.0),
          cos(uTime * 0.9 + aSeed * 31.0),
          sin(uTime * 0.7 + aSeed * 17.0));

        /* Dissolve outward. */
        /* Eased so the play button first frays, then blows apart. */
        p += dir * uScatter * uScatter * (1.2 + aSeed * 4.0);

        vec4 world = modelMatrix * vec4(p, 1.0);
        vec3 away = world.xyz - uPointer;
        float d = length(away.xy);
        float push = smoothstep(1.2, 0.0, d);
        world.xyz += normalize(away + vec3(0.0, 0.0, 0.001)) * push * 0.45;

        vec4 mv = viewMatrix * world;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.8 + aSeed * 2.6) * uScale * (9.0 / -mv.z);
        vColor = mix(aColorLens, aColorPlay, m);
        vAlpha = (0.7 + 0.3 * aSeed) * (1.0 - uScatter * 0.9);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(vColor * a * vAlpha * 1.7, a * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const form = new THREE.Points(geometry, material);
  const rig = new THREE.Group();
  rig.add(form);
  scene.add(rig);

  let width = 1;
  let height = 1;
  const resize = (w: number, h: number) => {
    width = Math.max(1, w);
    height = Math.max(1, h);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize(host.clientWidth, host.clientHeight);

  const ray = new THREE.Vector3();
  const pointerWorld = new THREE.Vector3();

  const render = ({ morph, scatter, leanX, leanY, t }: FormFrame) => {
    const tall = width / height < 1;
    camera.position.set(0, 0, tall ? 15.5 : 10);
    camera.lookAt(0, 0, 0);

    /* The lens is seen at an angle and turns gently; the play button
       squares up to the viewer so it reads at a glance. */
    const face = 1 - Math.min(Math.max(morph, 0), 1);
    rig.position.set(tall ? 0 : 1.6, tall ? 2.0 : 0.3, 0);
    rig.rotation.set(
      (0.3 + Math.sin(t * 0.3) * 0.05) * face + leanY * 0.35,
      (-0.45 + Math.sin(t * 0.22) * 0.12) * face + leanX * 0.5,
      0,
    );

    ray.set(leanX * 2, -leanY * 2, 0.5).unproject(camera).sub(camera.position).normalize();
    pointerWorld.copy(camera.position).addScaledVector(ray, -camera.position.z / ray.z);

    material.uniforms.uTime.value = t;
    material.uniforms.uMorph.value = morph;
    material.uniforms.uScatter.value = scatter;
    material.uniforms.uSpin.value = t * 0.08;
    material.uniforms.uPointer.value.copy(pointerWorld);
    renderer.render(scene, camera);
  };

  const dispose = () => {
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };

  return { render, resize, dispose };
}
