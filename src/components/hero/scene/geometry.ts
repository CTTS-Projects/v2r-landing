/**
 * The hero figure's geometry, built in the browser so there is no model file to download.
 * A head, neck and shoulders are described as a signed distance field (smooth blends of simple
 * solids) and sampled into a mesh. The work is split into short slices (see `slice`) so it never
 * blocks the page.
 */

export type Mesh = { position: Float32Array; normal: Int8Array; index: Uint16Array };

const { abs, cos, hypot, max, min, PI, sin, sqrt } = Math;

const smin = (a: number, b: number, k: number) => {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
};
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);

const ellipsoid = (x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
  const k0 = hypot(x / rx, y / ry, z / rz);
  const k1 = hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return k1 < 1e-5 ? -min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
};

/** Capsule from a to b whose radius runs from ra to rb. */
const limb = (
  x: number, y: number, z: number,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  ra: number, rb: number,
) => {
  const px = x - ax, py = y - ay, pz = z - az;
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  const h = max(0, min(1, (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)));
  return hypot(px - dx * h, py - dy * h, pz - dz * h) - (ra + (rb - ra) * h);
};

/** Height of the headset strap's centre line at depth z. The shader uses the same formula. */
export const strapY = (z: number) => 0.13 - z * 0.1;

/** Crown at y ≈ 0.96, chin at y ≈ -0.82, facing +z. Symmetric in x. */
function sdFigure(x: number, y: number, z: number) {
  x = abs(x);
  let d = 9;
  if (y > -1.15) {
    d = ellipsoid(x, y - 0.3, z + 0.12, 0.6, 0.66, 0.75);
    d = smin(d, ellipsoid(x, y + 0.16, z - 0.14, 0.465, 0.56, 0.47), 0.2);
    d = smin(d, ellipsoid(x, y + 0.5, z - 0.15, 0.355, 0.31, 0.4), 0.14);
    d = smin(d, ellipsoid(x, y + 0.69, z - 0.4, 0.15, 0.115, 0.13), 0.14);
    d = smin(d, ellipsoid(x - 0.29, y + 0.12, z - 0.4, 0.13, 0.11, 0.13), 0.14);
    if (z > 0.3) {
      d = smin(d, limb(x, y, z, 0, 0.04, 0.6, 0, -0.19, 0.715, 0.045, 0.072), 0.07);
      d = smin(d, ellipsoid(x - 0.058, y + 0.215, z - 0.66, 0.042, 0.038, 0.06), 0.035);
      // Lips, with the groove between them
      d = smin(d, ellipsoid(x, y + 0.405, z - 0.575, 0.155, 0.036, 0.062), 0.035);
      d = smin(d, ellipsoid(x, y + 0.472, z - 0.57, 0.13, 0.04, 0.06), 0.035);
      d = smax(d, -ellipsoid(x, y + 0.437, z - 0.655, 0.16, 0.009, 0.05), 0.02);
    }
    d = smin(d, ellipsoid(x - 0.565, y + 0.07, z + 0.12, 0.06, 0.17, 0.1), 0.09);
    d = smax(d, -ellipsoid(x - 0.65, y + 0.08, z + 0.09, 0.045, 0.1, 0.055), 0.05);
    // Headset strap: the skull swells gently where the band sits; the shader paints its edges.
    const s = max(0, min(1, (0.17 - abs(y - strapY(z))) / 0.11));
    d -= 0.034 * s * s * (3 - 2 * s);
  }
  const body = smin(
    limb(x, y, z, 0, -0.5, -0.18, 0, -1.3, -0.3, 0.3, 0.33),
    smin(limb(x, y, z, 0.1, -1.44, -0.32, 1.04, -1.72, -0.34, 0.27, 0.3), ellipsoid(x, y + 1.96, z + 0.2, 1, 0.66, 0.46), 0.2),
    0.34,
  );
  return smin(d, body, 0.11);
}

/** Wrap-around visor: a curved rounded box with the nose notch cut out (the logo's silhouette). */
export const VISOR = { y: 0.1, hx: 0.63, hy: 0.265 };
function sdVisor(x: number, y: number, z: number) {
  x = abs(x);
  y -= VISOR.y;
  const bent = z + x * x * 0.56 - 0.48;
  const r = 0.15;
  const qx = abs(x) - VISOR.hx + r, qy = abs(y) - VISOR.hy + r, qz = abs(bent) - 0.3 + r;
  const box = hypot(max(qx, 0), max(qy, 0), max(qz, 0)) + min(max(qx, qy, qz), 0) - r;
  const nose = ellipsoid(x, y + 0.3, z - 0.7, 0.15, 0.155, 0.6);
  return smax(box * 0.8, -nose, 0.07);
}

type Field = (x: number, y: number, z: number) => number;

function writeNormal(f: Field, x: number, y: number, z: number, out: Int8Array, i: number) {
  const e = 0.004;
  const nx = f(x + e, y, z) - f(x - e, y, z);
  const ny = f(x, y + e, z) - f(x, y - e, z);
  const nz = f(x, y, z + e) - f(x, y, z - e);
  const s = 127 / (hypot(nx, ny, nz) || 1);
  out[i] = nx * s;
  out[i + 1] = ny * s;
  out[i + 2] = nz * s;
}

function gridIndex(rows: number, cols: number) {
  const index = new Uint16Array((rows - 1) * (cols - 1) * 6);
  let k = 0;
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c, b = a + cols;
      index[k++] = a; index[k++] = b; index[k++] = a + 1;
      index[k++] = a + 1; index[k++] = b; index[k++] = b + 1;
    }
  }
  return index;
}

/** Yields between rows so the caller can hand the main thread back. */
export function* buildFigure(rows: number, half: number): Generator<void, Mesh> {
  const cols = half * 2 + 1; // mirrored, so only one side is traced
  const position = new Float32Array(rows * cols * 3);
  const normal = new Int8Array(rows * cols * 4);
  const top = 0.9585;
  for (let r = 0; r < rows; r++) {
    const s = r / (rows - 1);
    // Rows bunch up over the crown, where the surface turns horizontal.
    const y = s < 0.34 ? top - 0.665 * (1 - cos((s / 0.34) * PI * 0.5)) : 0.3 - ((s - 0.34) / 0.66) * 2.35;
    const az = y > -0.45 ? -0.04 : y < -1 ? -0.27 : -0.04 - ((-0.45 - y) / 0.55) * 0.23;
    for (let c = 0; c <= half; c++) {
      const a = (c / half) * PI; // 0 = face, PI = back of the head
      const dx = sin(a), dz = cos(a);
      let rad = 1.7;
      for (let i = 0; i < 48; i++) {
        const d = sdFigure(dx * rad, y, az + dz * rad);
        if (d < 0.0012) break;
        rad -= d * 0.86;
        if (rad <= 0) { rad = 0; break; }
      }
      const x = dx * rad, z = az + dz * rad;
      for (const [col, sign] of [[half + c, 1], [half - c, -1]] as const) {
        const p = (r * cols + col) * 3, n = (r * cols + col) * 4;
        position[p] = x * sign; position[p + 1] = y; position[p + 2] = z;
        writeNormal(sdFigure, x * sign, y, z, normal, n);
      }
    }
    yield;
  }
  return { position, normal, index: gridIndex(rows, cols) };
}

export function* buildVisor(rows: number, cols: number): Generator<void, Mesh> {
  const position = new Float32Array(rows * cols * 3);
  const normal = new Int8Array(rows * cols * 4);
  const cy = VISOR.y + 0.03, cz = 0.36;
  for (let r = 0; r < rows; r++) {
    const t = (r / (rows - 1)) * PI;
    for (let c = 0; c < cols; c++) {
      const a = (c / (cols - 1)) * PI * 2 - PI;
      const dx = sin(t) * sin(a), dy = cos(t) * 0.62, dz = sin(t) * cos(a);
      const l = 1 / sqrt(dx * dx + dy * dy + dz * dz);
      let rad = 1.1;
      for (let i = 0; i < 60; i++) {
        const d = sdVisor(dx * l * rad, cy + dy * l * rad, cz + dz * l * rad);
        if (d < 0.0008) break;
        rad -= d * 0.7;
        if (rad <= 0) { rad = 0; break; }
      }
      const x = dx * l * rad, y = cy + dy * l * rad, z = cz + dz * l * rad;
      const p = (r * cols + c) * 3;
      position[p] = x; position[p + 1] = y; position[p + 2] = z;
      writeNormal(sdVisor, x, y, z, normal, (r * cols + c) * 4);
    }
    yield;
  }
  return { position, normal, index: gridIndex(rows, cols) };
}

/** Flat grid for the moving ground; the vertex shader gives it height. */
export function buildGround(rows: number, cols: number): Mesh {
  const position = new Float32Array(rows * cols * 3);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const p = (r * cols + c) * 3;
      position[p] = (c / (cols - 1)) * 2 - 1;
      position[p + 2] = r / (rows - 1);
    }
  return { position, normal: new Int8Array(0), index: gridIndex(rows, cols) };
}

/** Runs a generator in slices of about `budget` ms, giving the main thread back in between. */
export async function slice<T>(gen: Generator<void, T>, budget = 6, alive: () => boolean = () => true): Promise<T | null> {
  for (;;) {
    const end = performance.now() + budget;
    do {
      const step = gen.next();
      if (step.done) return step.value;
    } while (performance.now() < end);
    await new Promise((r) => setTimeout(r));
    if (!alive()) return null;
  }
}
