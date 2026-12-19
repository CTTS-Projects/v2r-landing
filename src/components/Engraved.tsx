/**
 * Decorative line work in the same engraved style as the hero figure: spheres cut into contour
 * lines, and fine measured rings. Plain SVG, so it stays sharp at any size and costs almost nothing.
 * Shapes with `depth` drift on scroll (ScrollDirector); deeper shapes move further.
 */

type Placed = { size: string; depth?: number; className?: string };

const rad = (d: number) => (d * Math.PI) / 180;
const f = (n: number) => Number(n.toFixed(2));

/** The visible part of a sphere's latitude line at height h (-1..1), seen from `tilt` degrees above. */
function latitude(h: number, tilt: number, R: number) {
  const t = rad(tilt);
  const r = Math.sqrt(1 - h * h);
  const k = (-h * Math.tan(t)) / r;
  if (k >= 1) return null; // hidden behind the sphere
  const rx = f(r * R), ry = f(r * R * Math.sin(t));
  const cy = -h * Math.cos(t) * R;
  if (k <= -1) return `M${-rx} ${f(cy)}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
  const phi = Math.asin(k);
  const x = f(r * R * Math.cos(phi));
  const y = f(cy + r * R * Math.sin(phi) * Math.sin(t));
  return `M${-x} ${y}A${rx} ${ry} 0 ${phi < 0 ? 1 : 0} 0 ${x} ${y}`;
}

/** A sphere drawn as contour lines that thicken into shadow. Short runs of light travel along a few of them. */
export function ContourSphere({ size, depth = 0, className = "", lines = 12 }: Placed & { lines?: number }) {
  const gap = 200 / lines;
  const cuts = Array.from({ length: lines }, (_, i) => {
    const h = 0.95 - (i / (lines - 1)) * 1.9;
    return { d: latitude(h, 24, 98), w: f(gap * (0.07 + 0.5 * ((1 - h) / 2) ** 1.5)), i };
  }).filter((c): c is { d: string; w: number; i: number } => c.d !== null);

  return (
    <span aria-hidden data-depth={depth || undefined} className={`pointer-events-none absolute ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="-100 -100 200 200" className="float block size-full text-cornflower" style={{ animationDelay: `${-depth * 3}s` }}>
        <circle r="99" fill="var(--bg)" stroke="currentColor" strokeWidth={f(gap * 0.08)} />
        <g fill="none" stroke="currentColor">
          {cuts.map((c) => (
            <path key={c.i} d={c.d} strokeWidth={c.w} />
          ))}
        </g>
        <g fill="none" stroke="var(--color-sky)" strokeLinecap="round">
          {cuts
            .filter((c) => c.i % 4 === 2)
            .map((c) => (
              <path key={c.i} d={c.d} pathLength={100} strokeDasharray="9 91" strokeWidth={Math.max(1.6, f(c.w * 0.4))} className="run" style={{ animationDelay: `${-c.i * 1.3}s` }} />
            ))}
        </g>
      </svg>
    </span>
  );
}

/** A fine ring in perspective with measured ticks, turning slowly. */
export function OrbitRing({ size, tilt = 68, turn = 0, depth = 0, className = "" }: Placed & { tilt?: number; turn?: number }) {
  const ry = f(96 * Math.cos(rad(tilt)));
  const e = (r: number) => ({ rx: f(r), ry: f((r / 96) * ry), pathLength: 360, vectorEffect: "non-scaling-stroke" as const });
  return (
    <span aria-hidden data-depth={depth || undefined} className={`pointer-events-none absolute ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="-100 -100 200 200" className="block size-full overflow-visible text-cornflower" fill="none" stroke="currentColor" style={{ transform: `rotate(${turn}deg)` }}>
        <ellipse {...e(96)} strokeWidth="1" opacity="0.55" />
        <ellipse {...e(92.5)} strokeWidth="7" strokeDasharray="0.35 2.65" className="ticks" opacity="0.5" />
        <ellipse {...e(87)} strokeWidth="1" opacity="0.22" />
        <ellipse {...e(96)} strokeWidth="2.5" strokeDasharray="26 334" className="sweep" />
      </svg>
    </span>
  );
}

/** Concentric contour rings: the waitlist backdrop. */
export function ContourField({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="-500 -500 1000 1000" className={`pointer-events-none absolute text-cornflower ${className}`} fill="none" stroke="currentColor">
      {Array.from({ length: 16 }, (_, i) => {
        const r = 262 + i * 17 + i * i * 0.5;
        return (
          <g key={i}>
            <circle r={f(r)} strokeWidth={f(0.5 + i * 0.16)} opacity={f(0.12 + i * 0.022)} />
            {i % 3 === 1 && (
              <circle r={f(r)} pathLength={360} strokeWidth="2.5" strokeDasharray="22 338" className="sweep" style={{ animationDuration: `${16 + i * 2}s`, animationDirection: i % 2 ? "normal" : "reverse" }} />
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** The fixed light field behind every section. */
export function Atmosphere() {
  return (
    <div aria-hidden className="atmosphere">
      <span className="atm atm-a" />
      <span className="atm atm-b" />
      <span className="atm atm-c" />
    </div>
  );
}
