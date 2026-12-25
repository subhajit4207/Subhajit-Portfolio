export type GL = WebGL2RenderingContext;
export type Program = {
  p: WebGLProgram;
  u: Record<string, WebGLUniformLocation>;
};

const COMPLETE = 0x91b1; // KHR_parallel_shader_compile

/** Build programs without holding up the page. */
export async function build<Name extends string>(
  gl: GL,
  sources: Record<Name, [string, string]>,
  gone: () => boolean,
): Promise<Record<Name, Program>> {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const made = (Object.keys(sources) as Name[]).map((name) => {
    const p = gl.createProgram()!;
    const parts = sources[name].map((source, i) => {
      const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(p, s);
      return s;
    });
    gl.bindAttribLocation(p, 0, "aS");
    gl.linkProgram(p);
    return { name, p, parts };
  });
  if (parallel)
    while (!gone() && made.some((m) => !gl.getProgramParameter(m.p, COMPLETE)))
      await new Promise((r) => setTimeout(r, 30));
  if (gone()) throw new Error("The page was closed");

  const out = {} as Record<Name, Program>;
  made.forEach(({ name, p, parts }) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(
        `${name}: ${parts.map((s) => gl.getShaderInfoLog(s)).join(" ")} ${gl.getProgramInfoLog(p)}`,
      );
    parts.forEach((s) => gl.deleteShader(s));
    const u: Program["u"] = {};
    const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < count; i++) {
      const key = gl.getActiveUniform(p, i)!.name;
      u[key] = gl.getUniformLocation(p, key)!;
    }
    out[name] = { p, u };
  });
  return out;
}

/** A picture the graphics card can draw on or read from. */
export function texture(
  gl: GL,
  size?: { w: number; h: number; format: number; type: number },
) {
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (size)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      size.format,
      size.w,
      size.h,
      0,
      gl.RGBA,
      size.type,
      null,
    );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

export type Target = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number };

export function target(gl: GL, w: number, h: number, deep: boolean): Target {
  const t = texture(gl, {
    w,
    h,
    format: deep ? gl.RGBA16F : gl.RGBA,
    type: deep ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
  });
  const f = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    t,
    0,
  );
  return { t, f, w, h };
}

/** Put a picture, video or canvas into a texture, with its smaller copies. */
export function fill(gl: GL, t: WebGLTexture, source: TexImageSource, grey = false) {
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    grey ? gl.R8 : gl.RGBA,
    grey ? gl.RED : gl.RGBA,
    gl.UNSIGNED_BYTE,
    source,
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
}

/** Points in rows and columns, joined into triangles. */
export function grid(gl: GL, n: number) {
  const points: number[] = [];
  const joins: number[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      points.push((x / (n - 1)) * 2 - 1, (y / (n - 1)) * 2 - 1);
      if (x === n - 1 || y === n - 1) continue;
      const a = y * n + x;
      joins.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
    }
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(joins), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, count: joins.length };
}
