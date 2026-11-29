"use client";

import { useEffect, useRef, useState } from "react";

export type HalftonePalette = {
  ground: string;
  flow: string;
  hot: string;
};

// Tick8's Cyber-Hyperlocal palette: Deep Obsidian Void (#090D16) ground,
// Cyber Emerald (#0A8A5C) liquid halftone flow, Electric Mint (#00FFA3) crest bloom.
export const TICK8S_HALFTONE_PALETTE: HalftonePalette = {
  ground: "#090d16",
  flow: "#0a8a5c",
  hot: "#00ffa3",
};

type HalftoneFlowBgProps = {
  palette?: HalftonePalette;
  dotSize?: number;
};

function hexToRgb(hex: string): [number, number, number] {
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    clean =
      clean.charAt(0) +
      clean.charAt(0) +
      clean.charAt(1) +
      clean.charAt(1) +
      clean.charAt(2) +
      clean.charAt(2);
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(num) || clean.length < 6) return [0, 0, 0];
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

function backingSize(cssPx: number, dpr: number): number {
  return Math.max(1, Math.round(cssPx * Math.min(2, Math.max(1, dpr || 1))));
}

const VERT_SHADER = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const FRAG_SHADER =
  "precision highp float;" +
  "uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uHover;uniform float uIntro;uniform float uCell;" +
  "uniform vec3 uGround;uniform vec3 uFlow;uniform vec3 uHot;" +
  "float flow(vec2 p,float t){vec2 w=p*2.;for(int i=1;i<6;i++){float fi=float(i);" +
  "w+=vec2(.85/fi*sin(fi*w.y*1.2+t*.42+fi*2.3),.7/fi*cos(fi*w.x*1.05-t*.31+fi*1.1));}" +
  "float b=.5+.5*sin(w.x*2.6-w.y*1.7);return smoothstep(.15,1.,pow(b,2.2));}" +
  "void main(){" +
  "float a=.5236;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));" +
  "vec2 px=R*gl_FragCoord.xy;vec2 cell=floor(px/uCell);vec2 cc=(cell+.5)*uCell;" +
  "vec2 cs=(cc*R-.5*uRes)/uRes.y;" +
  "vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;" +
  "float I=flow(cs,uTime);" +
  "float md=length(cs-uMouse);I=clamp(I+uHover*.55*exp(-md*md*14.),0.,1.);" +
  "I*=uIntro;" +
  "float r=sqrt(I)*.54*uCell;float d=length(px-cc);" +
  "float dotm=1.-smoothstep(r-1.,r+.6,d);" +
  "float g=flow(p,uTime)*uIntro;" +
  "vec3 col=uGround+uFlow*g*.16;" +
  "vec3 ink=mix(uFlow,uHot,smoothstep(.7,1.,I)*.85);" +
  "col=mix(col,ink,dotm);" +
  "vec2 uv=gl_FragCoord.xy/uRes;col*=mix(.6,1.,smoothstep(1.1,.3,length((uv-.5)*vec2(1.,1.25))));" +
  "gl_FragColor=vec4(col,1.);}";

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * WebGL liquid-marbling halftone background layer customized for Tick8's palette.
 * Tracks pointer bloom on the parent hero section and falls back to CSS gradients if WebGL is unavailable.
 */
export function HalftoneFlowBg({
  palette = TICK8S_HALFTONE_PALETTE,
  dotSize = 7,
}: HalftoneFlowBgProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);
  const liveRef = useRef({ palette, dotSize });
  liveRef.current = { palette, dotSize };

  useEffect(() => {
    const holder = hostRef.current;
    if (!holder) return;

    const canvas = document.createElement("canvas");
    canvas.className = "host-halftone-canvas";
    holder.appendChild(canvas);

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    const vs = gl ? compileShader(gl, gl.VERTEX_SHADER, VERT_SHADER) : null;
    const fs = gl ? compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SHADER) : null;
    const program = gl ? gl.createProgram() : null;

    if (!gl || !vs || !fs || !program) {
      canvas.remove();
      setFailed(true);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      canvas.remove();
      setFailed(true);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = {
      res: uniform("uRes"),
      time: uniform("uTime"),
      mouse: uniform("uMouse"),
      hover: uniform("uHover"),
      intro: uniform("uIntro"),
      cell: uniform("uCell"),
      ground: uniform("uGround"),
      flow: uniform("uFlow"),
      hot: uniform("uHot"),
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const size = { w: 1, h: 1, left: 0, top: 0, dpr: 1 };
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, hover: 0, thover: 0 };

    let rafId = 0;
    let running = false;
    let onScreen = true;
    let elapsed = 0;
    let lastNow = performance.now();
    const startNow = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      const current = liveRef.current;

      if (!reduceMotion.matches) elapsed += dt;
      const rawIntro = reduceMotion.matches
        ? 1
        : Math.min(1, Math.max(0, (now - startNow - 180) / 1600));

      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      pointer.hover += (pointer.thover - pointer.hover) * 0.06;

      const ground = hexToRgb(current.palette.ground);
      const flow = hexToRgb(current.palette.flow);
      const hot = hexToRgb(current.palette.hot);

      gl.uniform2f(uniforms.res, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, elapsed + 4);
      gl.uniform2f(uniforms.mouse, pointer.x, pointer.y);
      gl.uniform1f(uniforms.hover, reduceMotion.matches ? 0 : pointer.hover);
      gl.uniform1f(uniforms.intro, 1 - Math.pow(1 - rawIntro, 3));
      gl.uniform1f(uniforms.cell, Math.max(3, current.dotSize) * size.dpr);
      gl.uniform3f(uniforms.ground, ground[0], ground[1], ground[2]);
      gl.uniform3f(uniforms.flow, flow[0], flow[1], flow[2]);
      gl.uniform3f(uniforms.hot, hot[0], hot[1], hot[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const measure = () => {
      const rect = canvas.getBoundingClientRect();
      size.w = rect.width;
      size.h = rect.height;
      size.left = rect.left;
      size.top = rect.top;
      size.dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      canvas.width = backingSize(rect.width, size.dpr);
      canvas.height = backingSize(rect.height, size.dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (!running) draw(performance.now());
    };

    const loop = (now: number) => {
      draw(now);
      rafId = running ? requestAnimationFrame(loop) : 0;
    };

    const sync = () => {
      const shouldRun = onScreen && !document.hidden && !reduceMotion.matches;
      if (shouldRun && !running) {
        running = true;
        lastNow = performance.now();
        rafId = requestAnimationFrame(loop);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(rafId);
        draw(performance.now());
      }
    };

    const sectionEl = holder.closest("section") ?? holder.parentElement ?? holder;

    const onPointerEnter = () => {
      const rect = canvas.getBoundingClientRect();
      size.left = rect.left;
      size.top = rect.top;
      pointer.thover = 1;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (size.h <= 0) return;
      pointer.tx = (event.clientX - size.left - size.w / 2) / size.h;
      pointer.ty = (size.h / 2 - (event.clientY - size.top)) / size.h;
    };

    const onPointerLeave = () => {
      pointer.thover = 0;
    };

    const ro = new ResizeObserver(measure);
    ro.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      onScreen = Boolean(entry?.isIntersecting);
      sync();
    });
    io.observe(sectionEl);

    document.addEventListener("visibilitychange", sync);
    reduceMotion.addEventListener("change", sync);
    sectionEl.addEventListener("pointerenter", onPointerEnter);
    sectionEl.addEventListener("pointermove", onPointerMove);
    sectionEl.addEventListener("pointerleave", onPointerLeave);

    measure();
    sync();

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduceMotion.removeEventListener("change", sync);
      sectionEl.removeEventListener("pointerenter", onPointerEnter);
      sectionEl.removeEventListener("pointermove", onPointerMove);
      sectionEl.removeEventListener("pointerleave", onPointerLeave);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, []);

  return (
    <div className="host-halftone-layer" aria-hidden="true">
      {failed ? <div className="host-halftone-fallback" /> : null}
      <div ref={hostRef} className="host-halftone-host" />
      <div className="host-halftone-scrim" />
    </div>
  );
}
