import type { InkParams, InkPoint } from "./params";

const VERTEX_SHADER = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 pos = vec2(
    float((gl_VertexID & 1) << 2) - 1.0,
    float((gl_VertexID & 2) << 1) - 1.0
  );
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 outColor;

uniform sampler2D uFromTex;
uniform sampler2D uToTex;
uniform sampler2D uNoiseTex;

uniform vec2 uViewport;
uniform vec2 uTexSize;
uniform vec2 uScroll;
uniform vec2 uClick;
uniform float uProgress;
uniform float uElapsed;
uniform float uMaxDist;
uniform float uRef;
uniform vec2 uSeed;
uniform mat2 uSeedRot;
uniform vec3 uRimColor;

uniform float uTendril;
uniform float uNoiseScale;
uniform float uSoftness;
uniform float uDrift;

float gnoise(vec2 p) {
  vec2 uv = (p + 0.5) / 256.0;
  return texture(uNoiseTex, uv).r * 2.0 - 1.0;
}

float fbm3(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 3; i++) {
    v += a * gnoise(p);
    p = rot * p * 2.02 + 13.7;
    a *= 0.5;
  }
  return v;
}

float fbm4(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * gnoise(p);
    p = rot * p * 2.02 + 17.3;
    a *= 0.5;
  }
  return v;
}

float fbm5(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * gnoise(p);
    p = rot * p * 2.02 + 19.1;
    a *= 0.5;
  }
  return v;
}

vec4 sampleSnap(sampler2D tex, vec2 css) {
  vec2 docPos = css + uScroll;
  vec2 uv = vec2(
    clamp(docPos.x / max(uTexSize.x, 1.0), 0.0, 1.0),
    1.0 - clamp(docPos.y / max(uTexSize.y, 1.0), 0.0, 1.0)
  );
  return texture(tex, uv);
}

void main() {
  vec2 css = vec2(vUv.x * uViewport.x, (1.0 - vUv.y) * uViewport.y);
  vec2 rel = css - uClick;
  float d = length(rel);

  float lin = clamp(uElapsed / 1.5, 0.0, 1.0);
  float R = uProgress * 0.7 * uMaxDist;
  float c1 = max(0.0, (lin - 0.45) / 0.55);
  float c2 = max(0.0, (lin - 0.97) / 0.03);
  float cleanup = uMaxDist * (0.4 * c1 * c1 + c2);

  float bandW = min(0.30 * R + 26.0, 260.0);
  float soft = max(uSoftness, 0.6);

  // Early-out for pixels clearly inside or clearly outside the transition band
  if (d < R * 0.58 + cleanup - 1.8 - max(26.0, bandW) - 2.0 * soft) {
    outColor = vec4(0.0, 0.0, 0.0, 0.0);
    return;
  }
  if (d > R * 1.42 * 1.24 + cleanup + 1.8 + max(18.0, bandW * 0.55) + 2.0 * soft) {
    outColor = sampleSnap(uFromTex, css);
    return;
  }

  vec2 p = rel / max(uRef, 1.0);
  vec2 dir = uSeedRot * (rel / max(d, 0.001));
  float t = uElapsed * uDrift;
  float ns = uNoiseScale;

  vec2 q = p * 2.4 * ns + uSeed;
  vec2 w = vec2(
    fbm3(q + vec2(0.0, 0.31 * t)),
    fbm3(q + vec2(5.2, 1.3) - vec2(0.27 * t, 0.0))
  );
  float blob = fbm5(q + 2.3 * w + vec2(0.12 * t, -0.08 * t));

  vec2 lq = dir * 0.9 + uSeed.yx * 0.37 + vec2(0.06 * t);
  float lobes = gnoise(lq) * 0.75 + gnoise(lq * 2.1 + 9.1) * 0.25;
  float reach = clamp(1.0 + 0.22 * 1.6 * lobes + 0.20 * 1.5 * blob, 0.58, 1.42);
  float f = d - R * reach;

  // Tendrils
  float gate = smoothstep(-0.35, 0.4, fbm3(dir * 1.6 + uSeed * 0.61 + 3.7));
  vec2 tq = dir * 2.2 * ns + (d / max(uRef, 1.0)) * vec2(2.6, -1.9) * ns + 1.2 * w + uSeed * 1.7 + vec2(0.0, 0.18 * t);
  float ridgePx = abs(fbm4(tq)) * max(d, 24.0) / (4.0 * ns);
  float L = uTendril * 0.24 * R * gate * (0.35 + 0.65 * (gnoise(dir * 3.1 + uSeed * 0.43 + vec2(0.1 * t)) * 0.5 + 0.5));
  float along = clamp(f / max(L, 1.0), 0.0, 1.0);
  float width = clamp(R * 0.022, 1.5, 9.0) * (1.0 - along * along) * gate;
  float ft = max(f - L, ridgePx - width);

  // Smooth union
  float h = clamp(0.5 + 0.5 * (ft - f) / 6.0, 0.0, 1.0);
  f = mix(ft, f, h) - 6.0 * h * (1.0 - h);

  // Paper fibres (static in screen space)
  vec2 fq = css * 0.34 + uSeed * 13.0;
  mat2 rot2 = mat2(1.6, -1.2, 1.2, 1.6);
  float fibre = gnoise(fq) * 0.65 + gnoise(rot2 * fq + 5.3) * 0.35;
  f += 1.8 * fibre;
  f -= cleanup;

  float inked = 1.0 - smoothstep(-soft, soft, f);
  float thinW = mix(3.0, 26.0, clamp(blob * 0.8 + 0.3, 0.0, 1.0));
  float cov = inked * mix(0.6, 1.0, smoothstep(0.0, thinW, -f));

  // Diffusion haze & micro-droplets just ahead of the front
  float hazeW = mix(4.0, 16.0, clamp(0.5 + 0.5 * blob, 0.0, 1.0));
  float haze = (1.0 - smoothstep(0.0, hazeW, f)) * smoothstep(-0.3, 0.6, 0.35 * fibre + w.x);
  cov = max(cov, haze * 0.24 * step(0.0, f));

  if (f > 0.0 && f < 18.0) {
    float drop = smoothstep(0.58, 0.72, gnoise(css * 0.42 + uSeed * 7.1));
    cov = max(cov, drop * 0.45 * (1.0 - f / 18.0));
  }

  // Marbled swirling band
  float u = f / max(bandW, 1.0);
  if (u > -1.0 && u < 0.55) {
    vec2 mq = p * 6.5 * ns + uSeed * 0.83 + 2.1 * w;
    vec2 warp2 = vec2(
      fbm3(mq * 0.8 + vec2(4.1, 0.3 * t)),
      fbm3(mq * 0.8 + vec2(-2.7, -0.25 * t))
    );
    vec2 mq2 = mq + 2.6 * warp2;
    vec2 warp3 = vec2(
      fbm3(mq2 * 0.6 + 7.7),
      fbm3(mq2 * 0.6 - 5.3)
    );
    float marble = fbm5(mq2 + 1.4 * warp3 + vec2(0.1 * t));
    float th = mix(-0.8, 0.8, smoothstep(-1.0, 0.55, u));
    float streak = smoothstep(th - 0.035, th + 0.035, marble);
    float veil = smoothstep(th - 0.30, th - 0.02, marble) * (1.0 - streak) * 0.3;
    float m = clamp(streak + veil, 0.0, 1.0);
    float bw = smoothstep(-1.0, -0.82, u) * (1.0 - smoothstep(0.37, 0.55, u));
    cov = mix(cov, m, bw);
  }

  vec4 fromCol = sampleSnap(uFromTex, css);
  float alpha = clamp((1.0 - cov) * fromCol.a, 0.0, 1.0);

  outColor = vec4(fromCol.rgb * alpha, alpha);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Failed to create WebGL2 shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) ?? "Unknown shader error";
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function buildNoiseBytes(): Uint8Array {
  const size = 256;
  const data = new Uint8Array(size * size);
  let s = 1337;
  for (let i = 0; i < data.length; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    data[i] = (s >>> 24) & 0xff;
  }
  return data;
}

export class InkWebGLRenderer {
  readonly gl: WebGL2RenderingContext;
  readonly maxTextureSize: number;
  private program: WebGLProgram;
  private vao: WebGLVertexArrayObject;
  private noiseTex: WebGLTexture;
  private fromTex: WebGLTexture | null = null;
  private toTex: WebGLTexture | null = null;
  private fbo: WebGLFramebuffer | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null>;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) {
      throw new Error("WebGL2 unavailable");
    }
    this.gl = gl;
    this.maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const prog = gl.createProgram();
    if (!prog) throw new Error("Failed to create WebGL2 program");
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(prog) ?? "Program link error";
      throw new Error(log);
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    this.program = prog;

    const vao = gl.createVertexArray();
    if (!vao) throw new Error("Failed to create VAO");
    this.vao = vao;

    const noiseTex = gl.createTexture();
    if (!noiseTex) throw new Error("Failed to create noise texture");
    this.noiseTex = noiseTex;
    gl.bindTexture(gl.TEXTURE_2D, noiseTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.R8,
      256,
      256,
      0,
      gl.RED,
      gl.UNSIGNED_BYTE,
      buildNoiseBytes(),
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);

    this.fbo = gl.createFramebuffer();

    const names = [
      "uFromTex",
      "uToTex",
      "uNoiseTex",
      "uViewport",
      "uTexSize",
      "uScroll",
      "uClick",
      "uProgress",
      "uElapsed",
      "uMaxDist",
      "uRef",
      "uSeed",
      "uSeedRot",
      "uRimColor",
      "uTendril",
      "uNoiseScale",
      "uSoftness",
      "uDrift",
    ];
    this.uniforms = {};
    for (const n of names) {
      this.uniforms[n] = gl.getUniformLocation(prog, n);
    }
  }

  uploadCanvasTexture(source: HTMLCanvasElement): WebGLTexture {
    const { gl } = this;
    const tex = gl.createTexture();
    if (!tex) throw new Error("Failed to allocate snapshot texture");
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  deleteTexture(tex: WebGLTexture | null) {
    if (tex) this.gl.deleteTexture(tex);
  }

  freezeCurrentFrameToTexture(widthPx: number, heightPx: number): WebGLTexture | null {
    const { gl } = this;
    const tex = gl.createTexture();
    if (!tex) return null;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, widthPx, heightPx, 0);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  setActiveTextures(fromTex: WebGLTexture, toTex: WebGLTexture) {
    this.fromTex = fromTex;
    this.toTex = toTex;
  }

  render(opts: {
    viewportWidth: number;
    viewportHeight: number;
    texWidth: number;
    texHeight: number;
    scrollX: number;
    scrollY: number;
    click: InkPoint;
    progress: number;
    elapsed: number;
    maxDist: number;
    seed: [number, number];
    seedRot: [number, number, number, number];
    rimColor: [number, number, number];
    params: InkParams;
  }) {
    if (!this.fromTex || !this.toTex) return;
    const { gl, uniforms } = this;

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.disable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.fromTex);
    gl.uniform1i(uniforms.uFromTex!, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.toTex);
    gl.uniform1i(uniforms.uToTex!, 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.noiseTex);
    gl.uniform1i(uniforms.uNoiseTex!, 2);

    gl.uniform2f(uniforms.uViewport!, opts.viewportWidth, opts.viewportHeight);
    gl.uniform2f(uniforms.uTexSize!, opts.texWidth, opts.texHeight);
    gl.uniform2f(uniforms.uScroll!, opts.scrollX, opts.scrollY);
    gl.uniform2f(uniforms.uClick!, opts.click.x, opts.click.y);
    gl.uniform1f(uniforms.uProgress!, opts.progress);
    gl.uniform1f(uniforms.uElapsed!, opts.elapsed);
    gl.uniform1f(uniforms.uMaxDist!, opts.maxDist);
    gl.uniform1f(uniforms.uRef!, Math.max(opts.viewportWidth, opts.viewportHeight));
    gl.uniform2f(uniforms.uSeed!, opts.seed[0], opts.seed[1]);
    gl.uniformMatrix2fv(uniforms.uSeedRot!, false, opts.seedRot);
    gl.uniform3f(uniforms.uRimColor!, opts.rimColor[0], opts.rimColor[1], opts.rimColor[2]);
    gl.uniform1f(uniforms.uTendril!, opts.params.tendril);
    gl.uniform1f(uniforms.uNoiseScale!, opts.params.noiseScale);
    gl.uniform1f(uniforms.uSoftness!, opts.params.softness);
    gl.uniform1f(uniforms.uDrift!, opts.params.drift);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy() {
    const { gl } = this;
    gl.deleteTexture(this.noiseTex);
    if (this.fbo) gl.deleteFramebuffer(this.fbo);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.program);
  }
}
