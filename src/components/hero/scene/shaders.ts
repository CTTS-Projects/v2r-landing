/**
 * WebGL2 shaders for the hero figure. Everything is drawn in one visual language: engraved
 * contour lines whose weight follows the light, the way a banknote portrait is cut.
 */

const NOISE = /* glsl */ `
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`;

const HEAD = /* glsl */ `#version 300 es
precision highp float;
`;

export const FIGURE_VS = `${HEAD}
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
uniform mat4 uProj, uView;
uniform mat3 uRot;
uniform float uTime, uScan, uPulse;
out vec3 vObj, vN, vPos;
void main(){
  vec3 p = aPos;
  // Rows ripple as a scan line passes them, then settle into place.
  float band = exp(-pow((p.y - uScan) * 7., 2.)) + exp(-pow((p.y - uPulse) * 9., 2.)) * .55;
  p.xz *= 1. + band * .05 * sin(p.y * 130. + uTime * 7.);
  vObj = aPos;
  vN = uRot * aNormal;
  vec4 v = uView * vec4(uRot * p, 1.);
  vPos = v.xyz;
  gl_Position = uProj * v;
}`;

export const FIGURE_FS = `${HEAD}
in vec3 vObj, vN, vPos;
uniform vec3 uPaper, uShade, uLine, uDeep, uHot;
uniform float uTime, uScan, uPulse, uDensity;
out vec4 o;
${NOISE}
void main(){
  float y = vObj.y;
  float edge = uScan + (noise(vec2(vObj.x * 9. + vObj.z * 7., uTime * 2.)) - .5) * .05;
  if (y > edge) discard;

  vec3 n = normalize(vN), v = normalize(-vPos);
  float nv = max(dot(n, v), 0.);
  float key = dot(n, normalize(vec3(-.55, .62, .62)));
  float fill = max(dot(n, normalize(vec3(.85, -.1, .35))), 0.);
  float shade = clamp(.62 - key * .58 - fill * .16, 0., 1.);
  shade = max(shade, smoothstep(.42, .04, nv) * .95);           // crisp silhouette
  shade = max(shade, smoothstep(-.66, -.95, y) * smoothstep(.25, .5, vObj.z + .42) * .75 * smoothstep(-1.32, -1.0, y)); // under the chin

  // Contour lines. Weight follows the shading; a slow swell keeps them alive.
  float swell = sin(y * 5. - uTime * .9) * .5 + .5;
  // Slices tilt slightly, so the lines bend around the nose, lips and brow.
  float f = (y + vObj.z * .24) * uDensity + noise(vObj.xz * 3.2) * .22;
  float w = fwidth(f);
  float d = abs(fract(f) - .5) * 2.;                             // 1 at a line's centre
  float weight = mix(.07, .9, pow(shade, 1.3)) + swell * .05;
  float line = smoothstep(1. - weight - w * 1.1, 1. - weight + w * 1.1, d);
  line = mix(line, weight, smoothstep(.75, 1.6, w));             // too fine to draw: average instead

  vec3 ink = mix(uLine, uDeep, smoothstep(.35, .95, shade));
  vec3 paper = mix(uPaper, uShade, shade * .75);
  vec3 col = mix(paper, ink, line);

  // Headset strap
  float sy = .13 - vObj.z * .1;
  float s = abs(y - sy);
  float inStrap = step(-1., y) * smoothstep(.088, .084, s);
  float seam = smoothstep(.004, .0, abs(s - .058));
  float sheen = pow(max(dot(reflect(-normalize(vec3(-.5, .75, .6)), n), v), 0.), 24.);
  vec3 strap = mix(vec3(.012, .102, .4), vec3(.106, .369, .902), smoothstep(.9, .2, shade) * .55 + seam * .6) + sheen * .5; // same blues as the visor, in either theme
  col = mix(col, strap, inStrap);

  // Scan lines: one builds the figure on load, one passes each time a vision is sent.
  float hot = smoothstep(.07, 0., edge - y) + smoothstep(.05, 0., abs(y - uPulse));
  col = mix(col, uHot, clamp(hot, 0., 1.) * .95);

  float a = smoothstep(-1.98, -1.3, y);
  a *= mix(1., line, smoothstep(-1.15, -1.75, y));               // the shoulders dissolve into lines
  o = vec4(col * a, a);
}`;

export const VISOR_VS = `${HEAD}
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
uniform mat4 uProj, uView;
uniform mat3 uRot;
uniform float uDrop;
out vec3 vObj, vN, vPos, vON;
void main(){
  vObj = aPos; vON = aNormal;
  vN = uRot * aNormal;
  vec4 v = uView * vec4(uRot * (aPos + vec3(0., uDrop * .25, uDrop * .9)), 1.);
  vPos = v.xyz;
  gl_Position = uProj * v;
}`;

export const VISOR_FS = `${HEAD}
in vec3 vObj, vN, vPos, vON;
uniform mat3 uRot;
uniform vec3 uLine, uDeep, uM1, uM2, uM3;
uniform float uTime, uDrop, uFlash;
out vec4 o;
${NOISE}
float ridge(float x, float s){ return noise(vec2(x, s)) * .6 + noise(vec2(x * 2.3, s + 4.)) * .28 + noise(vec2(x * 5.9, s + 9.)) * .12; }

// The place the wearer is looking at. q is the lens, about -1..1 across.
vec3 world(vec2 q, vec2 par){
  float hz = -.18;
  float t = uTime;
  vec2 s = q + par * .22;
  vec3 c = mix(uM2, uM3, smoothstep(hz, 1.1, s.y));
  c = mix(uM1, c, smoothstep(hz - .05, hz + .62, s.y));
  vec2 sg = (s + 4.) * vec2(30., 14.), sc = fract(sg) - .5;
  float st = step(.955, hash(floor(sg))) * smoothstep(.16, .05, length(sc * vec2(1., 1.2))) * smoothstep(.3, 1., s.y);
  c += st * .55;
  vec2 sp = (q + par * .3 - vec2(.06, hz + .36)) * vec2(1.95, 1.);
  float sd = length(sp);
  c = mix(c, mix(uM1, vec3(1), .82), smoothstep(.305, .292, sd));
  c += uM1 * .32 * smoothstep(.95, .28, sd);
  for (int i = 0; i < 4; i++){
    float k = float(i);
    float x = q.x * (1.5 - k * .18) + par.x * (.3 + k * .32) + t * (.035 + k * .05) + k * 13.;
    float h = hz + .25 - k * .24 + (ridge(x * 1.9, k) - .5) * (.52 + k * .06) + par.y * (.1 + k * .1);
    float e = fwidth(q.y) * 1.2;
    vec3 rc = mix(mix(uM2, uM1, .32 - k * .1), uM3 * .6, k * .3);
    float below = smoothstep(h + e, h - e, q.y);
    // the same contour lines as the figure, cut into the hills
    float g = (h - q.y) * 24.; float gw = fwidth(g);
    float cut = smoothstep(.8 - gw, .8 + gw, abs(fract(g) - .5) * 2.) * exp(-g * .16);
    rc = mix(rc, mix(uM1, vec3(1), .3), cut * .5);
    c = mix(c, rc, below);
  }
  return c;
}

void main(){
  vec3 n = normalize(vN), v = normalize(-vPos);
  vec3 on = normalize(vON);
  float nv = max(dot(n, v), 0.);
  vec3 vo = transpose(uRot) * v;                                  // view direction in the headset's space

  // Shell
  float key = max(dot(n, normalize(vec3(-.5, .75, .6))), 0.);
  float spec = pow(max(dot(reflect(-normalize(vec3(-.45, .8, .55)), n), v), 0.), 40.);
  vec3 col = mix(uDeep, uLine, .12 + key * .3) + spec * .75;
  col = mix(col, uLine, pow(1. - nv, 2.5) * .5);

  // Lens: the front face, inset, with the nose notch
  vec2 p = vec2(vObj.x, vObj.y - .1);
  vec2 b = abs(p) - vec2(.575, .212) + .115;
  float lens = length(max(b, 0.)) + min(max(b.x, b.y), 0.) - .115;
  vec2 np = p + vec2(0., .305);
  float nose = (length(np / vec2(.185, .19)) - 1.) * .18;
  float h = clamp(.5 - .5 * (lens + nose) / .06, 0., 1.);
  lens = mix(lens, -nose, h) + .06 * h * (1. - h);
  float front = smoothstep(.12, .2, on.z);
  float aa = fwidth(lens) * 1.1;
  float glass = smoothstep(aa, -aa, lens) * front;

  vec2 par = vec2(vo.x, vo.y) / max(vo.z, .35);
  vec2 q = vec2(p.x / .57, p.y / .3);
  vec3 w = world(q, -par);
  // Glass: a soft streak that slides as the head turns, darker at the rim
  float streak = q.x * .9 + q.y * .5 + par.x * 1.6;
  w += (smoothstep(.16, .0, abs(streak + .62)) * .16 + smoothstep(.05, .0, abs(streak + .34)) * .12) * smoothstep(-1., .6, q.y);
  w *= mix(.62, 1., smoothstep(0., -.05, lens));
  w = mix(w, vec3(1), uFlash * .75);
  col = mix(col, w, glass);
  float rw = fwidth(lens) * 1.3 + .0012;
  float rim = smoothstep(rw, rw * .35, abs(lens - rw)) * front;
  col = mix(col, mix(uM1, vec3(1), .5), rim * .85);

  float a = 1. - smoothstep(.55, 1., uDrop);
  o = vec4(col * a, a);
}`;

export const GROUND_VS = `${HEAD}
layout(location=0) in vec3 aPos;
uniform mat4 uProj, uView;
uniform float uTime, uRise, uCentre;
uniform vec2 uPointer;
out vec3 vW;
out float vH;
${NOISE}
void main(){
  float depth = aPos.z;                                           // 0 near, 1 far
  float z = mix(2.1, -8., pow(depth, 1.35));
  float x = aPos.x * mix(4.2, 9.5, depth) + uCentre;
  float zz = z + uTime * .34;
  float h = noise(vec2(x * .55, zz * .62)) * .62 + noise(vec2(x * 1.35 + 3., zz * 1.3)) * .25;
  float away = smoothstep(.25, 2.1, abs(x)) * .85 + .15;          // a clearing around the figure
  h *= away * mix(.75, 1.9, depth);
  h += exp(-pow(length(vec2(x, z) - uPointer) * .95, 2.)) * .22;  // the land lifts under the cursor
  float y = -1.78 + h * uRise;
  vW = vec3(x, y, zz); vH = h;
  gl_Position = uProj * (uView * vec4(x, y, z, 1.));
}`;

export const GROUND_FS = `${HEAD}
in vec3 vW;
in float vH;
uniform vec3 uPaper, uLine, uIce, uHot;
uniform vec4 uFade;                                              // x: left edge of the quiet zone, y: right edge, z: floor opacity, w: overall
uniform vec2 uRes;
uniform float uTime, uPx;
out vec4 o;
${NOISE}
void main(){
  float f = vW.z * 5.2, w = fwidth(f);
  float d = abs(fract(f) - .5) * 2.;
  float t = w * 1.15 * uPx;                                       // half a CSS pixel or so, at any density
  float line = smoothstep(1. - t - w, 1. - t + w * .6, d);
  line = mix(line, .35, smoothstep(.45, 1.1, w * uPx));
  // Short runs of brighter ink travel along some of the lines.
  float id = floor(f);
  float run = fract(vW.x * .11 - uTime * (.05 + hash(vec2(id, 2.)) * .1) + hash(vec2(id, 7.)));
  float pulse = smoothstep(.86, .99, run) * smoothstep(1., .992, run) * step(.55, hash(vec2(id, 5.)));
  vec2 uv = gl_FragCoord.xy / uRes;
  float quiet = mix(uFade.z, 1., smoothstep(uFade.x, uFade.y, uv.x));
  float far = smoothstep(.0, .1, uv.y) ;
  vec3 ink = mix(uIce, uLine, clamp(vH * 1.5, 0., 1.));
  vec3 col = mix(uPaper, mix(ink, uHot, pulse), line);
  float a = line * mix(.8, 1., pulse);
  float horizon = smoothstep(2.3, .9, (-vW.z + uTime * .34) * .28);
  float k = quiet * far * horizon * uFade.w;
  // Opaque paper hides the lines behind each hill; only the lines themselves carry ink.
  o = vec4(mix(uPaper, col, a * k), 1.) ;
  float cover = k;
  o *= cover;
}`;
