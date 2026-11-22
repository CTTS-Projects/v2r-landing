"use client";

import { useEffect, useRef } from "react";
import { useVision } from "../VisionContext";
import { hexToRgb01 } from "@/lib/moods";
import { prefersReducedMotion } from "@/lib/gsap";

const VERT = `
attribute vec2 a;
void main(){ gl_Position = vec4(a, 0.0, 1.0); }
`;

// A living "vision orb": domain-warped noise inside a lit sphere, over a faint nebula.
const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;
uniform vec2 u_center;
uniform float u_radius;
uniform float u_pulse;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0; float a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}

void main(){
  float s = min(u_res.x, u_res.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / s;
  float t = u_time * 0.06;
  vec3 ink = vec3(0.047, 0.043, 0.039);

  // Background nebula
  vec2 q = vec2(fbm(p * 1.2 + vec2(0.0, t)), fbm(p * 1.2 + vec2(5.2, -t)));
  float neb = fbm(p * 0.9 + 1.5 * q + t * 0.5);
  vec3 col = mix(ink, u_c3, smoothstep(0.35, 0.95, neb) * 0.85);
  col = mix(col, u_c2 * 0.5, smoothstep(0.62, 1.0, neb) * 0.3);

  // Orb
  vec2 pc = p - u_center;
  float R = u_radius * (1.0 + 0.014 * sin(u_time * 0.5));
  float ang = atan(pc.y, pc.x);
  float wob = (fbm(vec2(ang * 1.5, t * 3.0)) - 0.5) * 0.04;
  float r = length(pc);
  float edge = R + wob * R;
  vec2 sp = pc / R;
  float z = sqrt(max(0.0, 1.0 - dot(sp, sp)));
  vec3 n = normalize(vec3(sp, z + 0.001));
  vec3 L = normalize(vec3(u_mouse - u_center, 0.85));
  float diff = clamp(dot(n, L), 0.0, 1.0);

  vec2 tp = sp * (1.0 + 0.55 * (1.0 - z)) * 1.6;
  vec2 w1 = vec2(fbm(tp + vec2(t * 2.0, 0.0)), fbm(tp + vec2(3.3, t * 1.6)));
  float sw = fbm(tp + 2.2 * w1 + vec2(-t, t * 0.7));
  vec3 orb = mix(u_c3, u_c2, smoothstep(0.2, 0.75, sw));
  orb = mix(orb, u_c1, smoothstep(0.48, 0.95, sw) * (0.35 + 0.65 * diff));
  orb *= 0.32 + 0.9 * diff;
  float rim = pow(1.0 - z, 2.5);
  orb += u_c1 * rim * 0.32;
  float inside = 1.0 - smoothstep(edge - 0.012, edge + 0.004, r);
  col = mix(col, orb, inside);

  // Atmosphere
  float halo = exp(-max(r - edge, 0.0) * 6.5) * (1.0 - inside);
  col += mix(u_c2, u_c1, 0.55) * halo * 0.3 * (0.45 + 0.55 * diff);

  // Pointer glow
  float md = length(p - u_mouse);
  col += u_c1 * exp(-md * md * 9.0) * 0.07;

  // Pulse ring on submit
  if (u_pulse < 1.0) {
    float pr = edge + u_pulse * 1.7;
    float ring = exp(-pow((r - pr) * 12.0, 2.0)) * (1.0 - u_pulse);
    col += u_c1 * ring * 0.6;
    col += u_c1 * inside * (1.0 - u_pulse) * 0.22;
  }

  vec2 vp = gl_FragCoord.xy / u_res - 0.5;
  col *= 1.0 - dot(vp, vp) * 0.85;
  col += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.025;
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export function AuraCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { mood, pulse } = useVision();
  const colors = useRef({
    target: mood.colors.map(hexToRgb01),
    current: mood.colors.map(hexToRgb01),
  });
  const pulseAge = useRef(1);
  const firstPulse = useRef(pulse);

  useEffect(() => {
    colors.current.target = mood.colors.map(hexToRgb01);
  }, [mood]);

  useEffect(() => {
    if (pulse !== firstPulse.current) pulseAge.current = 0;
  }, [pulse]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power", preserveDrawingBuffer: false });
    if (!gl) {
      canvas.dataset.fallback = "true";
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      canvas.dataset.fallback = "true";
      return;
    }
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uRes = u("u_res"), uTime = u("u_time"), uMouse = u("u_mouse");
    const uC1 = u("u_c1"), uC2 = u("u_c2"), uC3 = u("u_c3");
    const uCenter = u("u_center"), uRadius = u("u_radius"), uPulse = u("u_pulse");

    const reduce = prefersReducedMotion();
    let w = 0, h = 0;
    let center: [number, number] = [0.42, 0.05];
    let radius = 0.36;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      // The orb is soft, so render under native resolution for speed.
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.62;
      w = Math.max(2, Math.round(rect.width * scale));
      h = Math.max(2, Math.round(rect.height * scale));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      const aspect = rect.width / Math.max(1, rect.height);
      if (aspect > 1.15) {
        center = [Math.min(0.5 * aspect - 0.42, 0.46), 0.06];
        radius = 0.34;
      } else {
        center = [0, 0.26];
        radius = aspect < 0.7 ? 0.36 : 0.3;
      }
      if (!running) frame(performance.now());
    };

    const mouse = { x: 0.3, y: 0.3, tx: 0.3, ty: 0.3 };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const s = Math.min(rect.width, rect.height);
      mouse.tx = (e.clientX - rect.left - rect.width / 2) / s;
      mouse.ty = -(e.clientY - rect.top - rect.height / 2) / s;
    };

    let raf = 0;
    let running = false;
    let last = performance.now();
    let time = 12;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) time += dt;
      const k = 1 - Math.exp(-dt * 3.2);
      mouse.x += (mouse.tx - mouse.x) * k;
      mouse.y += (mouse.ty - mouse.y) * k;
      const c = colors.current;
      const ck = 1 - Math.exp(-dt * 1.6);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c.current[i][j] += (c.target[i][j] - c.current[i][j]) * ck;
      if (pulseAge.current < 1) pulseAge.current = Math.min(1, pulseAge.current + dt / 2.2);

      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, time);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform3fv(uC1, c.current[0]);
      gl.uniform3fv(uC2, c.current[1]);
      gl.uniform3fv(uC3, c.current[2]);
      gl.uniform2f(uCenter, center[0], center[1]);
      gl.uniform1f(uRadius, radius);
      gl.uniform1f(uPulse, pulseAge.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      frame(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    let inView = true;
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !document.hidden) start();
      else stop();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden || !inView ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pointermove", onMove, { passive: true });

    start();
    canvas.dataset.ready = "true";

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          "radial-gradient(40% 55% at 72% 46%, color-mix(in oklab, var(--m1) 55%, transparent), color-mix(in oklab, var(--m2) 35%, transparent) 45%, transparent 70%), #0c0b0a",
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-[1.6s] data-[ready=true]:opacity-100 data-[fallback=true]:hidden"
      />
    </div>
  );
}
