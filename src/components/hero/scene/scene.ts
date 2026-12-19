import { BLUES } from "@/lib/brand";
import { buildFigure, buildGround, buildVisor, slice, type Mesh } from "./geometry";
import { FIGURE_FS, FIGURE_VS, GROUND_FS, GROUND_VS, VISOR_FS, VISOR_VS } from "./shaders";

type RGB = [number, number, number];

export type SceneTheme = { paper: string; shade: string; line: string; deep: string; ice: string; hot: string };

export const LIGHT: SceneTheme = { paper: "#ffffff", shade: BLUES.ice, line: BLUES.cornflower, deep: BLUES.royal, ice: BLUES.sky, hot: BLUES.cobalt };
/** White engraving on sapphire, for brand material. */
export const DARK: SceneTheme = { paper: BLUES.sapphire, shade: BLUES.cobalt, line: BLUES.sky, deep: "#ffffff", ice: BLUES.cornflower, hot: "#ffffff" };

export type Layout = {
  /** Where the figure stands, as a fraction of the canvas (0 left / top, 1 right / bottom), and its height (crown to collar) as a fraction of the canvas height */
  x: number;
  y: number;
  size: number;
  /** Ground fades to `floor` opacity left of `from`, and is full right of `to` */
  quiet: { from: number; to: number; floor: number };
  ground: number;
};

export type Scene = {
  start(): void;
  stop(): void;
  /** Plays the build-up: the figure is scanned in from the collar up, then the visor lowers into place. */
  reveal(instant?: boolean): void;
  setColors(m: [string, string, string]): void;
  /** One scan pass, with a flash in the lens. */
  pulse(): void;
  /** Pointer over the page, -1..1 on each axis */
  point(x: number, y: number): void;
  setScroll(p: number): void;
  /** `glide` eases the figure to its new place */
  setLayout(l: Layout, glide?: boolean): void;
  /** Called after each drawn frame with where `point` (on the figure) sits, in CSS pixels. */
  track(point: RGB, cb: ((x: number, y: number) => void) | null): void;
  /** Draws one exact frame (brand stills, reduced motion). */
  still(opts?: { time?: number; yaw?: number; pitch?: number; figure?: boolean }): void;
  destroy(): void;
};

const hex = (h: string): RGB => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const ease = (a: number, b: number, rate: number, dt: number) => a + (b - a) * (1 - Math.exp(-rate * dt));
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const outCubic = (t: number) => 1 - (1 - t) ** 3;

/** The headset is the same sapphire in either theme. */
const SHELL = hex(BLUES.cobalt);
const SHELL_DEEP = hex(BLUES.royal);

const DIST = 7.4; // camera distance
const CROWN = 0.97;
const COLLAR = -1.36;

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(p) || gl.getAttachedShaders(p)!.map((s) => gl.getShaderInfoLog(s)).join("\n");
    throw new Error(`V2R scene shader: ${log}`);
  }
  const u: Record<string, WebGLUniformLocation | null> = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(p, i)!.name;
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}

function upload(gl: WebGL2RenderingContext, m: Mesh) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, m.position, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  if (m.normal.length) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, m.normal, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.BYTE, true, 4, 0);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.index, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, count: m.index.length };
}

/**
 * Returns null when WebGL2 isn't available. Draws nothing until the geometry is ready
 * (a few dozen ms of work, spread over several frames).
 */
export async function createScene(
  canvas: HTMLCanvasElement,
  opts: { layout: Layout; theme?: SceneTheme; maxDpr?: number; detail?: "high" | "low"; preserve?: boolean; alive?: () => boolean },
): Promise<Scene | null> {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance", preserveDrawingBuffer: opts.preserve });
  if (!gl) return null;
  const low = opts.detail === "low";
  const alive = opts.alive ?? (() => true);
  const figure = await slice(buildFigure(low ? 110 : 168, low ? 48 : 72), 6, alive);
  const visor = figure && (await slice(buildVisor(low ? 44 : 64, low ? 88 : 128), 6, alive));
  if (!figure || !visor) return null;

  const theme = opts.theme ?? LIGHT;
  const progF = program(gl, FIGURE_VS, FIGURE_FS);
  const progV = program(gl, VISOR_VS, VISOR_FS);
  const progG = program(gl, GROUND_VS, GROUND_FS);
  const mF = upload(gl, figure);
  const mV = upload(gl, visor);
  const mG = upload(gl, buildGround(low ? 70 : 120, low ? 110 : 200));

  const c = { paper: hex(theme.paper), shade: hex(theme.shade), line: hex(theme.line), deep: hex(theme.deep), ice: hex(theme.ice), hot: hex(theme.hot) };
  let colors: RGB[] = [hex(BLUES.sky), hex(BLUES.cornflower), hex(BLUES.sapphire)];
  let target = colors.map((x) => [...x] as RGB);

  let layout = opts.layout;
  let goal = layout;
  let dpr = 1;
  let time = 0;
  let revealAt = -1; // seconds on the scene clock; -1 = not started
  let pulseAt = -10;
  let yaw = -0.5, pitch = 0, tx = 0, ty = 0, hasPointer = false;
  let scroll = 0;
  let raf = 0, last = 0, slow = 0, quality = 1;
  let figureOn = true;
  let pin: { at: RGB; cb: (x: number, y: number) => void } | null = null;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, opts.maxDpr ?? 1.75) * quality;
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const proj = new Float32Array(16), view = new Float32Array(16), rot = new Float32Array(9);

  const draw = () => {
    const w = canvas.width, h = canvas.height;
    if (w < 2 || h < 2) return;

    // The figure keeps its size whatever the canvas shape: solve the lens for it, then shift the
    // image (not the camera), so it is always seen straight on rather than from the side.
    const span = CROWN - COLLAR;
    const zoom = layout.size * (1 + scroll * 0.22);
    const f = ((2 * zoom) / span) * DIST;
    const midY = (CROWN + COLLAR) / 2;
    const near = 0.5, far = 30;
    proj.fill(0);
    proj[0] = (f * h) / w;
    proj[5] = f;
    proj[8] = -(layout.x * 2 - 1);
    proj[9] = -(1 - (layout.y + scroll * 0.06) * 2);
    proj[10] = (far + near) / (near - far);
    proj[11] = -1;
    proj[14] = (2 * far * near) / (near - far);
    view.fill(0);
    view[0] = view[5] = view[10] = view[15] = 1;
    view[13] = -midY;
    view[14] = -DIST;

    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    rot.set([cy, sy * sp, -sy * cp, 0, cp, sp, sy, -cy * sp, cy * cp]);

    const age = revealAt < 0 ? -1 : time - revealAt;
    const scan = age < 0 ? -3 : -2 + outCubic(clamp01(age / 2.1)) * 3.2;
    const drop = age < 0 ? 1 : 1 - outCubic(clamp01((age - 1.25) / 1.1));
    const rise = age < 0 ? 0 : outCubic(clamp01(age / 1.8));
    const pa = time - pulseAt;
    const pulseY = pa < 1.5 ? -2 + (pa / 1.5) * 3.3 : 9;
    const flash = pa < 2.2 ? Math.exp(-(((pa - 1.15) * 4.2) ** 2)) : 0;

    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    if (layout.ground > 0 && rise > 0) {
      const { p, u } = progG;
      gl.useProgram(p);
      gl.uniformMatrix4fv(u.uProj, false, proj);
      gl.uniformMatrix4fv(u.uView, false, view);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uRise, rise);
      // Keep the land centred on the canvas, whichever side the figure stands.
      gl.uniform1f(u.uCentre, ((0.5 - layout.x) * 2 * DIST) / proj[0]);
      gl.uniform2f(u.uPointer, hasPointer ? ((tx * 0.5 + 0.5 - layout.x) * 2 * DIST) / proj[0] : 99, 0.4);
      gl.uniform2f(u.uRes, w, h);
      gl.uniform1f(u.uPx, dpr);
      gl.uniform4f(u.uFade, layout.quiet.from, layout.quiet.to, layout.quiet.floor, layout.ground * rise * (1 - scroll * 0.4));
      gl.uniform3fv(u.uPaper, c.paper);
      gl.uniform3fv(u.uLine, c.line);
      gl.uniform3fv(u.uIce, c.ice);
      gl.uniform3fv(u.uHot, c.hot);
      gl.bindVertexArray(mG.vao);
      gl.drawElements(gl.TRIANGLES, mG.count, gl.UNSIGNED_SHORT, 0);
      gl.clear(gl.DEPTH_BUFFER_BIT);
    }

    if (age >= 0 && figureOn) {
      const { p, u } = progF;
      gl.useProgram(p);
      gl.uniformMatrix4fv(u.uProj, false, proj);
      gl.uniformMatrix4fv(u.uView, false, view);
      gl.uniformMatrix3fv(u.uRot, false, rot);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uScan, scan);
      gl.uniform1f(u.uPulse, pulseY);
      // Line count follows the figure's height in CSS pixels, so lines never get too fine to see.
      const px = ((h / dpr) * zoom) / span;
      gl.uniform1f(u.uDensity, Math.max(14, Math.min(46, px / 5.8)));
      gl.uniform3fv(u.uPaper, c.paper);
      gl.uniform3fv(u.uShade, c.shade);
      gl.uniform3fv(u.uLine, c.line);
      gl.uniform3fv(u.uDeep, c.deep);
      gl.uniform3fv(u.uHot, c.hot);
      gl.bindVertexArray(mF.vao);
      gl.drawElements(gl.TRIANGLES, mF.count, gl.UNSIGNED_SHORT, 0);
    }

    if (drop < 1 && figureOn) {
      const { p, u } = progV;
      gl.useProgram(p);
      gl.uniformMatrix4fv(u.uProj, false, proj);
      gl.uniformMatrix4fv(u.uView, false, view);
      gl.uniformMatrix3fv(u.uRot, false, rot);
      gl.uniform1f(u.uTime, time);
      gl.uniform1f(u.uDrop, drop);
      gl.uniform1f(u.uFlash, flash);
      gl.uniform3fv(u.uLine, SHELL);
      gl.uniform3fv(u.uDeep, SHELL_DEEP);
      gl.uniform3fv(u.uM1, colors[0]);
      gl.uniform3fv(u.uM2, colors[1]);
      gl.uniform3fv(u.uM3, colors[2]);
      gl.bindVertexArray(mV.vao);
      gl.drawElements(gl.TRIANGLES, mV.count, gl.UNSIGNED_SHORT, 0);
    }
    gl.bindVertexArray(null);

    if (pin) {
      const [x, y, z] = pin.at;
      const X = rot[0] * x + rot[3] * y + rot[6] * z;
      const Y = rot[1] * x + rot[4] * y + rot[7] * z - midY;
      const W = DIST - (rot[2] * x + rot[5] * y + rot[8] * z);
      pin.cb((((proj[0] * X) / W - proj[8]) * 0.5 + 0.5) * canvas.clientWidth, (0.5 - ((proj[5] * Y) / W - proj[9]) * 0.5) * canvas.clientHeight);
    }
  };

  const step = (dt: number) => {
    time += dt;
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) colors[i][k] = ease(colors[i][k], target[i][k], 2.2, dt);
    if (layout !== goal) layout = { ...goal, x: ease(layout.x, goal.x, 2.4, dt), y: ease(layout.y, goal.y, 2.4, dt), size: ease(layout.size, goal.size, 2.4, dt) };
    // Looks around on its own, and follows the pointer once there is one.
    const idleYaw = -0.36 + Math.sin(time * 0.42) * 0.2 + Math.sin(time * 0.17 + 1) * 0.1;
    const idlePitch = Math.sin(time * 0.33 + 2) * 0.045;
    const px = tx - (layout.x * 2 - 1);
    const goalYaw = hasPointer ? Math.max(-0.95, Math.min(0.75, px * 0.72)) + Math.sin(time * 0.5) * 0.03 : idleYaw;
    const goalPitch = hasPointer ? Math.max(-0.26, Math.min(0.26, ty * 0.26)) + Math.sin(time * 0.4) * 0.012 : idlePitch;
    yaw = ease(yaw, goalYaw, 2.8, dt);
    pitch = ease(pitch, goalPitch + scroll * 0.12, 2.8, dt);
  };

  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // If frames are consistently slow, drop the resolution a notch (twice at most).
    slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 45 && quality > 0.6) {
      quality *= 0.75;
      slow = 0;
      resize();
    }
    step(dt);
    draw();
    raf = requestAnimationFrame(loop);
  };

  const ro = new ResizeObserver(() => {
    resize();
    if (!raf) draw();
  });
  ro.observe(canvas);
  resize();

  return {
    start() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    reveal(instant) {
      revealAt = instant ? time - 10 : time;
    },
    setColors(m) {
      target = m.map(hex) as RGB[];
    },
    pulse() {
      pulseAt = time;
    },
    point(x, y) {
      hasPointer = true;
      tx = x;
      ty = y;
    },
    setScroll(p) {
      scroll = clamp01(p);
    },
    setLayout(l, glide) {
      goal = l;
      if (!glide) layout = l;
    },
    track(at, cb) {
      pin = cb && { at, cb };
    },
    still(o = {}) {
      figureOn = o.figure ?? true;
      time = o.time ?? time;
      revealAt = time - 10;
      colors = target.map((x) => [...x] as RGB);
      yaw = o.yaw ?? yaw;
      pitch = o.pitch ?? pitch;
      draw();
    },
    destroy() {
      cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
