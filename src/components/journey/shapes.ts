import { mulberry32 } from "@/lib/moods";

/**
 * Point clouds for the journey morph. Each shape returns N points in roughly [-1, 1].
 * The first `accent` indices are reserved for the meaningful part of the shape
 * (the seed, the light in the doorway, the overlap, the last step) so those
 * particles carry the accent colour through every transition.
 * The sphere is 3D and is rotated per frame, so it also gets z.
 */

export type Shape = { x: Float32Array; y: Float32Array; z?: Float32Array };

const TAU = Math.PI * 2;

function gauss(r: () => number) {
  return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(TAU * r());
}

function alloc(n: number, withZ = false): Shape {
  return { x: new Float32Array(n), y: new Float32Array(n), ...(withZ ? { z: new Float32Array(n) } : {}) };
}

/** 0. A thought: loose, unfocused drift */
export function scatter(n: number, accent: number): Shape {
  const r = mulberry32(11);
  const s = alloc(n);
  for (let i = 0; i < n; i++) {
    const a = r() * TAU;
    const d = Math.pow(r(), 0.7) * (i < accent ? 0.9 : 1.25);
    s.x[i] = Math.cos(a) * d * 1.25 + gauss(r) * 0.04;
    s.y[i] = Math.sin(a) * d * 0.85 + gauss(r) * 0.04;
  }
  return s;
}

/** 1. Imagine: a seed inside a ring */
export function seed(n: number, accent: number): Shape {
  const r = mulberry32(22);
  const s = alloc(n);
  for (let i = 0; i < n; i++) {
    if (i < accent) {
      const a = r() * TAU;
      const d = Math.sqrt(r()) * 0.12;
      s.x[i] = Math.cos(a) * d;
      s.y[i] = Math.sin(a) * d;
    } else {
      const a = r() * TAU;
      const ring = r() < 0.75 ? 0.72 : 0.42;
      const d = ring + gauss(r) * (ring > 0.5 ? 0.012 : 0.008);
      s.x[i] = Math.cos(a) * d;
      s.y[i] = Math.sin(a) * d;
    }
  }
  return s;
}

/** 2. Visualise: a world (fibonacci sphere, rotated at draw time) */
export function sphere(n: number): Shape {
  const s = alloc(n, true);
  const r = mulberry32(33);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    // Permute so accent particles land as scattered "lights", not a polar cap.
    const j = (i * 7919) % n;
    const y = 1 - ((j + 0.5) / n) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * j + r() * 0.02;
    s.x[i] = Math.cos(th) * rad * 0.78;
    s.y[i] = y * 0.78;
    s.z![i] = Math.sin(th) * rad * 0.78;
  }
  return s;
}

/** 3. Step inside: a doorway with light spilling out */
export function portal(n: number, accent: number): Shape {
  const r = mulberry32(44);
  const s = alloc(n);
  const hw = 0.4; // half width
  const bottom = -0.72;
  const shoulder = 0.12;
  const arcR = hw;
  const straight = shoulder - bottom;
  const arcLen = Math.PI * arcR;
  const perim = straight * 2 + arcLen;
  for (let i = 0; i < n; i++) {
    if (i < accent) {
      // light inside the door + a pool on the floor
      if (r() < 0.62) {
        const u = r() * 2 - 1;
        const v = r();
        const top = shoulder + Math.sqrt(Math.max(0, 1 - u * u)) * arcR;
        s.x[i] = u * hw * 0.92;
        s.y[i] = bottom + Math.pow(v, 1.6) * (top - bottom) * 0.98;
      } else {
        const v = r();
        const spread = 0.4 + v * 0.9;
        s.x[i] = (r() * 2 - 1) * spread;
        s.y[i] = bottom - v * 0.22;
      }
    } else if (r() < 0.82) {
      // frame
      let d = r() * perim;
      const jitter = gauss(r) * 0.008;
      if (d < straight) {
        s.x[i] = -hw + jitter;
        s.y[i] = bottom + d;
      } else if (d < straight + arcLen) {
        d -= straight;
        const a = Math.PI - d / arcR;
        s.x[i] = Math.cos(a) * (arcR + jitter);
        s.y[i] = shoulder + Math.sin(a) * (arcR + jitter);
      } else {
        d -= straight + arcLen;
        s.x[i] = hw + jitter;
        s.y[i] = shoulder - d;
      }
    } else {
      // horizon line
      s.x[i] = (r() * 2 - 1) * 1.2;
      s.y[i] = bottom + gauss(r) * 0.004;
    }
  }
  return s;
}

/** 4. Align: who you are and who you're becoming, overlapping */
export function align(n: number, accent: number): Shape {
  const r = mulberry32(55);
  const s = alloc(n);
  const R = 0.52;
  const off = 0.26;
  for (let i = 0; i < n; i++) {
    if (i < accent) {
      // fill the lens where both circles overlap
      let x = 0, y = 0;
      for (let k = 0; k < 20; k++) {
        x = (r() * 2 - 1) * (R - off);
        y = (r() * 2 - 1) * R;
        if (Math.hypot(x + off, y) < R && Math.hypot(x - off, y) < R) break;
      }
      s.x[i] = x;
      s.y[i] = y;
    } else {
      const a = r() * TAU;
      const cx = i % 2 === 0 ? -off : off;
      const d = R + gauss(r) * 0.01;
      s.x[i] = cx + Math.cos(a) * d;
      s.y[i] = Math.sin(a) * d;
    }
  }
  return s;
}

/** 5. Reinforce: a rising streak of days, and a sun at the top */
export function rise(n: number, accent: number): Shape {
  const r = mulberry32(66);
  const s = alloc(n);
  const bars = 7;
  const bw = 0.15;
  const gap = 0.085;
  const total = bars * bw + (bars - 1) * gap;
  const x0 = -total / 2;
  const base = -0.72;
  const heights = Array.from({ length: bars }, (_, k) => 0.18 + k * 0.17);
  for (let i = 0; i < n; i++) {
    if (i < accent) {
      if (r() < 0.55) {
        // last bar
        const k = bars - 1;
        s.x[i] = x0 + k * (bw + gap) + r() * bw;
        s.y[i] = base + r() * heights[k];
      } else {
        // sun
        const a = r() * TAU;
        const d = Math.sqrt(r()) * 0.11;
        s.x[i] = x0 + total - bw / 2 + Math.cos(a) * d;
        s.y[i] = base + heights[bars - 1] + 0.3 + Math.sin(a) * d;
      }
    } else {
      const k = Math.floor(r() * (bars - 1));
      const edge = r() < 0.55;
      if (edge) {
        // outline the bars so they read crisply
        const side = r();
        const h = heights[k];
        const bx = x0 + k * (bw + gap);
        if (side < 0.5) {
          s.x[i] = bx + (r() < 0.5 ? 0 : bw);
          s.y[i] = base + r() * h;
        } else {
          s.x[i] = bx + r() * bw;
          s.y[i] = base + h;
        }
      } else {
        s.x[i] = x0 + k * (bw + gap) + r() * bw;
        s.y[i] = base + Math.pow(r(), 0.8) * heights[k];
      }
    }
  }
  return s;
}
