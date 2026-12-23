"use client";

import { useEffect, useRef, useState } from "react";
import { isLowPowerDevice } from "@/lib/device-tier";

const VERTEX = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAGMENT = `#extension GL_OES_standard_derivatives : enable
precision mediump float;
uniform vec2 r;uniform float t;uniform vec3 a;uniform vec2 m;
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  vec2 p=uv*vec2(r.x/r.y,1.)*2.4;
  p+=(m-.5)*.6;
  float v=0.;
  for(int i=0;i<5;i++){
    float fi=float(i);
    p+=vec2(sin(p.y*1.2+t*.35+fi*1.7),cos(p.x*1.05-t*.28+fi))*.42;
    v+=sin(p.x*.9+p.y*1.1)*.2;
  }
  float d=abs(fract(v*6.)-.5);
  float w=fwidth(v*6.)*1.2;
  float line=1.-smoothstep(.0,w,d-.0);
  float fade=smoothstep(.0,.7,uv.x)*(.25+.75*uv.y);
  float alpha=line*.22*fade;
  gl_FragColor=vec4(a*alpha,alpha);
}`;

const INK_REFRESH_FRAMES = 60;
const MAX_PIXEL_RATIO = 1.5;
const FRAME_INTERVAL_MS = 1000 / 30;
const FALLBACK_INK: [number, number, number] = [0.95, 0.95, 0.96];

function readInk(): [number, number, number] {
  const hex = getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim().replace("#", "");
  if (hex.length !== 6) return FALLBACK_INK;
  const channels = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return channels.some(Number.isNaN) ? FALLBACK_INK : [channels[0], channels[1], channels[2]];
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

export function ShaderCanvas({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || armed || isLowPowerDevice()) return;
    const nearby = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setArmed(true);
    }, { rootMargin: "400px 0px" });
    nearby.observe(canvas);
    return () => nearby.disconnect();
  }, [armed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!armed) return;
    const gl = canvas?.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!canvas || !gl || !gl.getExtension("OES_standard_derivatives")) return;

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, "r");
    const uTime = gl.getUniformLocation(program, "t");
    const uInk = gl.getUniformLocation(program, "a");
    const uMouse = gl.getUniformLocation(program, "m");

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let frame = 0;
    let raf = 0;
    let visible = false;
    let ink = readInk();
    const start = performance.now();

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const draw = () => {
      if (frame++ % INK_REFRESH_FRAMES === 0) ink = readInk();
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uTime, reducedMotion ? 4 : (performance.now() - start) / 1000);
      gl.uniform3f(uInk, ink[0], ink[1], ink[2]);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let lastDraw = 0;
    const loop = (now: number) => {
      if (now - lastDraw >= FRAME_INTERVAL_MS) {
        lastDraw = now;
        draw();
      }
      if (visible && !reducedMotion) raf = requestAnimationFrame(loop);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    });
    observer.observe(canvas);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw();
    });
    resizeObserver.observe(canvas);

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.tx = (event.clientX - rect.left) / rect.width;
      mouse.ty = 1 - (event.clientY - rect.top) / rect.height;
    };
    canvas.parentElement?.addEventListener("pointermove", onPointerMove);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      resizeObserver.disconnect();
      canvas.parentElement?.removeEventListener("pointermove", onPointerMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [armed]);

  return <canvas ref={canvasRef} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
