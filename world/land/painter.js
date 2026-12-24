// The island's painter: a very small WebGL 2 engine for one thing only, this land seen from the south.
// The ground and the sea are real (heights, light, foam); everything that stands on them is a flat drawing that always faces her,
// with its shadow lying on the ground. A few calls draw it all: land, rails, sea, sky, shadows, drawings.
//
// opt.level: 3 all of it · 2 the same with fewer dots (map.js) · 1 for the slowest phone: no ink round the hills, no shadows, plain grass and
// plain sea, and an album of half the size. album and art belong to who calls (map.js): with them the same island can be painted again
// on a new canvas, when the phone has taken the old one away.
window.Painter = (canvas, built, opt = {}) => {
  const low = opt.level === 1;
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: !low, stencil: true, powerPreference: 'low-power', preserveDrawingBuffer: !!opt.keep });
  if (!gl) return null;
  const { NX, NZ, STEP, X0, Z0, W, D } = Land, SIZE = low ? 1024 : 2048, LAYERS = 4, SHARP = low ? 0.5 : 1, F = 22, MAX = 3200, SIMPLE = low ? '#define LOW\n' : '';

  const COMMON = `#version 300 es
  precision highp float; precision highp sampler2DArray;
  uniform vec3 uC, uT, uSun, uLight, uShade, uFog; uniform vec2 uU, uZ, uS; uniform float uOff, uCurve, uTime, uNight, uFar;
  const vec2 ORG = vec2(${X0}., ${Z0}.), SIZ = vec2(${W}., ${D}.);
  vec4 proj(vec3 P) { vec3 q = P - uC; float d = -q.y * uU.y - q.z * uU.x; return vec4(q.x * uS.x, (q.y * uU.x - q.z * uU.y) * uS.y + uOff * d, uZ.x * d + uZ.y, d); }
  float roll(float z) { float k = uT.z - z; return uCurve * k * k; }
  float aa(float v, float e) { float w = max(fwidth(v), 1e-4); return smoothstep(e - w, e + w, v); }
  float line(float v, float e, float w) { float f = max(fwidth(v), 1e-4); return 1. - smoothstep(w * f, (w + 1.) * f, abs(v - e)); }
  vec3 mist(vec3 c, float d) { return mix(c, uFog, clamp((d - uFar) / (uFar * 1.9), 0., .82)); }
  `;
  // ---------- The land ----------
  const LAND_V = `layout(location=0) in vec3 p; uniform sampler2D uN; uniform float uInk; out vec3 vW; out float vD;
  void main() { vec3 P = p; vW = p; P.y -= roll(P.z); vec4 c = proj(P); vD = c.w;
    if (uInk > 0.) { vec2 n = texture(uN, (p.xz - ORG) / SIZ).xy * 2. - 1.; float ny = sqrt(max(0., 1. - dot(n, n))); vec2 s = vec2(n.x, ny * uU.x - n.y * uU.y); s /= max(length(s), .05); c.xy += s * uInk * c.w * vec2(uS.x / uS.y, 1.); c.z += .012 * c.w; }
    gl_Position = c; }`;
  const LAND_F = `in vec3 vW; in float vD; out vec4 o; uniform sampler2D uN, uM, uG, uZ1; uniform float uInk, uSnow, uBloom; uniform vec3 uGrass;
  void main() {
    if (uInk > 0.) { o = vec4(mist(mix(vec3(.228,.228,.36), vec3(.09,.09,.24), uNight), vD), 1.); return; }
    vec2 uv = (vW.xz - ORG) / SIZ; vec4 n4 = texture(uN, uv), m = texture(uM, uv), g = texture(uG, uv);
    vec3 n; n.xz = n4.xy * 2. - 1.; n.y = sqrt(max(0., 1. - dot(n.xz, n.xz)));
    vec4 b = texture(uZ1, vW.xz * .083);
#ifdef LOW
    vec4 a = b, c = b;
#else
    vec4 a = texture(uZ1, vW.xz * .021), c = texture(uZ1, vW.xz * .37);
#endif
    float slope = 1. - n.y + (b.r - .5) * .06, near = 1. - smoothstep(60., 130., vD);
    // grass: big calm meadows in two tones; the clean edge is only for the view from high up
    vec3 col = g.rgb * uGrass; float mead = b.r * .3 + a.r * .7;
    col *= mix(mix(.95, 1.035, aa(mead, .5)), mix(.985, 1.015, smoothstep(.3, .7, mead)), near);
    // petals on the grass
    float pet = g.a * 1.2 - .12 + (c.r - .5) * .9; col = mix(col, vec3(1.08, .85, .95), aa(pet, .42) * .9);
    // a ploughed field
    float fld = aa(m.b, .5); if (m.b > .3) { float s = sin((vW.x * .985 + vW.z * .17) * 5.2); vec3 e = mix(vec3(.80,.60,.40), vec3(.70,.49,.33), aa(s, .1)); e = mix(e, vec3(.55,.76,.38), aa(sin(vW.z * 6.) * .5 + c.r, .82) * aa(s, .35)); col = mix(col, e, fld); col = mix(col, vec3(.45,.33,.3), line(m.b, .5, 1.) * .65); }
    // the sand and its wet edge
    float beach = vW.y + (b.r - .5) * .34 + slope * 2.; vec3 sand = mix(vec3(.98,.88,.66), vec3(.955,.835,.60), smoothstep(.45, .65, b.g)); sand = mix(vec3(.86,.73,.53), sand, aa(vW.y, .1));
    sand *= 1. - .05 * aa(c.b, .78) * near;
    float sa = 1. - aa(beach, .62); col = mix(col, sand, sa); col = mix(col, vec3(.42,.52,.3), line(beach, .62, .6) * .4 * near);
    // paths and the square
    float pw = m.r + (b.r - .5) * .16; vec3 path = mix(vec3(.97,.885,.71), vec3(.95,.86,.68), smoothstep(.45, .65, b.g)); float pa = aa(pw, .5);
    path *= 1. - .1 * (1. - smoothstep(.035, .055, abs(m.r - .73 + (c.r - .5) * .05))) * near;   // the marks of the wheels, only on the roads
    col = mix(col, mix(col, vec3(.35,.3,.36), .42), line(pw, .47, 1.1) * (1. - sa * .6)); col = mix(col, path, pa);
    if (m.g > .3) { vec2 q = vW.xz * 1.25; q.x += .5 * mod(floor(q.y), 2.); vec2 f = abs(fract(q) - .5); float st = max(f.x, f.y); float id = fract(sin(dot(floor(q), vec2(12.99, 78.2))) * 43758.5); vec3 pv = mix(vec3(.93,.85,.72), vec3(.87,.77,.64), id); pv = mix(pv, vec3(.70,.60,.55), aa(st, .44) * near * .8); float ga = aa(m.g, .5); col = mix(col, pv, ga); col = mix(col, vec3(.33,.3,.4), line(m.g, .5, 1.3) * .7); }
#ifndef LOW
    // from close, tufts of grass and little flowers, each in its place
    float close = 1. - smoothstep(26., 52., vD), lawn = (1. - pa) * (1. - sa) * (1. - fld) * step(m.g, .3) * step(slope, .14);
    if (close * lawn > .01) {
      vec2 q = vW.xz * vec2(.95, 1.25); q.x += .5 * mod(floor(q.y), 2.); vec2 id = floor(q); float h = fract(sin(dot(id, vec2(12.99, 78.2))) * 43758.5), h2 = fract(h * 57.3), h3 = fract(h * 311.7);
      vec2 e = (fract(q) - .5) / vec2(.95, 1.25) - (vec2(h2, h3) - .5) * .42; float up = (.1 - e.y) / .24, x = abs(e.x), w = fwidth(vW.x);
      float bl = min(x, abs(x - .11 * up - .015)), tuft = step(0., up) * step(up, 1.) * (1. - smoothstep(.022 * (1.1 - up), .022 * (1.1 - up) + w, bl)) * step(.5, h);
      col = mix(col, col * vec3(.80, .88, .80), tuft * close * lawn);
      vec2 e3 = e - vec2(0., .02); float fl = 1. - smoothstep(.055, .055 + w, length(e3)), ht = 1. - smoothstep(.02, .02 + w, length(e3)), on = step(h, uBloom * .22);
      vec3 fc = h2 < .4 ? vec3(1.) : h2 < .7 ? vec3(1., .86, .3) : vec3(1., .62, .74); col = mix(col, mix(fc, vec3(1., .72, .1), ht), fl * on * close * lawn);
    }
#endif
    // rock where it is steep; dry stone walls where it is steep and there are terraces
    float ter = n4.b, thr = ter > .05 && ter < .15 ? 9. : mix(.34, .24, ter), rk = aa(slope, thr) * (1. - aa(m.r, .62));
    if (slope > thr - .1) {
      vec3 cliff = mix(vec3(.80,.74,.68), vec3(.90,.85,.77), aa(fract(vW.y * .55 + b.r * 1.3), .45)); cliff = mix(cliff, vec3(.67,.61,.62), aa(b.g, .66));
      vec2 q = vec2((vW.x + vW.z * .4) * 1.5, vW.y * 3.); q.x += .5 * mod(floor(q.y), 2.) + c.r * .5; vec2 f = abs(fract(q) - .5); float id = fract(sin(dot(floor(q), vec2(12.99, 78.2))) * 43758.5);
      vec3 dry = mix(vec3(.87,.80,.69), vec3(.75,.68,.60), id); dry = mix(dry, vec3(.45,.40,.46), aa(max(f.x, f.y), .4) * near);
      vec3 st = mix(cliff, dry, aa(ter, .3) * step(vW.y + b.r, 8.6)); st = mix(st, vec3(.55,.62,.42), aa(b.b, .72) * .5);
      col = mix(col, st, rk); col = mix(col, vec3(.24,.23,.36), line(slope, thr, .9) * mix(.35, .75, near) * (1. - pa));
    }
    // snow on the tops
    float sn = vW.y + (b.r - .5) * 2.6 + (n.y - .6) * 3.; float sw = aa(sn, uSnow); col = mix(col, mix(vec3(.80,.87,.98), vec3(1.), aa(n.y, .62)), sw); col = mix(col, vec3(.5,.56,.74), line(sn, uSnow, .8) * .6);
    // light: two tones, like the drawings; the shadow is violet, never grey
    float l = dot(n, uSun) - uSun.y + (b.r - .5) * .05; float k = .42 * smoothstep(-.42, -.36, l) + .43 * smoothstep(-.17, -.11, l) + .15 * smoothstep(.1, .16, l);
#ifndef LOW
    k *= 1. - .34 * smoothstep(.6, .67, texture(uZ1, vW.xz * .0062 + vec2(uTime * .0022, uTime * .0008)).r) * (1. - uNight);
#endif
    // the warm light of the lamps in the evening, in two clean rings
    vec3 own = col; col = max(vec3(0.), mix(vec3(dot(col, vec3(.3, .55, .15))), col, 1. + .5 * uNight)) * (1. + .12 * uNight) * mix(uShade, uLight, k);   // at night every region keeps its own colour
    float wl = (.5 * smoothstep(.16, .24, n4.a) + .5 * smoothstep(.5, .6, n4.a)) * uNight; col = mix(col, own * vec3(1.1, .85, .58), wl * .8);
    o = vec4(mist(col, vD), 1.); }`;
  // ---------- The sea ----------
  const SEA_V = `layout(location=0) in vec2 p; out vec3 vW; out float vD; uniform vec2 uSeaX, uSeaZ;
  void main() { vec3 P = vec3(mix(uSeaX.x, uSeaX.y, p.x), 0., mix(uSeaZ.x, uSeaZ.y, p.y * p.y)); vW = P; P.y -= roll(P.z); vec4 c = proj(P); vD = c.w; gl_Position = c; }`;
  const SEA_F = `in vec3 vW; in float vD; out vec4 o; uniform sampler2D uH, uM, uZ1; uniform vec3 uSea0, uSea1, uSea2; uniform float uGlit; uniform vec2 uRes; uniform vec3 uDive;
  // the bottom of the sea, seen through the window that goes with the submarine: sand with ripples, meadows, and the light that plays on it
  vec3 bottom(vec3 col, float n) {
    vec2 w = vW.xz - uDive.xy; float a = atan(w.y, w.x), R = uDive.z * (1. + .022 * sin(a * 5. + uTime * 1.3) + .016 * sin(a * 9. - uTime * 1.9)), e = length(w * vec2(1., 1.12));
    if (e > R + 1.2) return col;
    float b = texture(uZ1, vW.xz * .07 + 1.7).r, g = texture(uZ1, vW.xz * .11 + 5.).g, rip = sin(vW.z * 3.4 + b * 14. + vW.x * .5), net = abs(texture(uZ1, vW.xz * .1 + uTime * .013).r - .5) + abs(texture(uZ1, vW.zx * .085 - uTime * .011).r - .5);
    vec3 s = mix(vec3(.98,.88,.66), vec3(.88,.74,.55), aa(rip, .78) * .7); s = mix(s, vec3(.52,.80,.62), aa(b, .68) * .75); s = mix(s, vec3(.80,.74,.80), aa(g, .74) * .8);
    s = mix(s, mix(vec3(.36,.86,.90), vec3(.10,.40,.72), uNight), .42 + .3 * uNight); s += .16 * (1. - aa(net, .07)) * (1. - .5 * uNight); s *= 1.06 - .18 * smoothstep(.45, 1., e / R) + .2 * uNight * smoothstep(5., 1., length(w));
    float wall = 1. - aa(length((w + vec2(0., -1.5)) * vec2(1., 1.12)), R); s = mix(uSea2 * .62, s, max(wall, step(0., w.y)));   // the far side of the window has some depth
    float rim = abs(e - R); vec3 f = mix(vec3(1.), vec3(.62,.70,1.), uNight * .7); col = mix(col, s, 1. - aa(e, R)); return mix(col, f, (1. - aa(rim, .17 + .09 * sin(a * 7. - uTime * 2.))) * .95 + (1. - aa(abs(e - R - .8), .06)) * .5); }
  void main() {
    vec2 uv = (vW.xz - ORG) / SIZ; vec2 inside = step(vec2(0.), uv) * step(uv, vec2(1.)); float d = inside.x * inside.y > 0. ? -texture(uH, uv).r * 3.7 : 12.6, lake = inside.x * inside.y > 0. ? texture(uM, uv).a : 0.;
    float n = texture(uZ1, vW.xz * .045 + vec2(uTime * .006, uTime * .004)).r;
#ifdef LOW
    { vec3 c = mix(uSea0, uSea1, aa(d + (n - .5) * 3., 2.6)); c = mix(c, uSea2, aa(d + (n - .5) * 3., 8.)); vec3 fm = mix(vec3(1.), vec3(.62,.70,1.), uNight * .75); if (lake > .3) c = mix(c, vec3(1.,.70,.78) * mix(vec3(1.), vec3(.5,.5,.86), uNight), aa(lake, .42));
      if (uDive.z > 0.) { o = vec4(bottom(c * mix(vec3(1.), uLight, .5), n), 1.); return; }
      c = mix(c * mix(vec3(1.), uLight, .5), fm, 1. - aa(d, .42 + .2 * sin(uTime * .9 + n * 9.))); o = vec4(mist(c, vD), 1.); return; }
#endif
    float n2 = texture(uZ1, vW.xz * .16 - vec2(uTime * .012, 0.)).r, near = 1. - smoothstep(70., 190., vD);
    float q = d + (n - .5) * 3.4;
    vec3 col = mix(uSea0, mix(uSea0, uSea1, .62), aa(q, 1.5)); col = mix(col, uSea1, aa(q, 3.4)); col = mix(col, mix(uSea1, uSea2, .5), aa(q, 6.4)); col = mix(col, uSea2, aa(q, 10.2));
    // meadows of posidonia
    float po = texture(uZ1, vW.xz * .055 + 3.).g; col = mix(col, mix(col, uSea2 * .8, .5), aa(po, .64) * smoothstep(3.5, 4.5, d) * (1. - smoothstep(8.5, 11., d)));
    // the net of light in the shallows
    float net = abs(n2 - .5) + abs(texture(uZ1, vW.zx * .13 + uTime * .01).r - .5); col += .11 * (1. - aa(net, .09)) * (1. - smoothstep(2., 5., d)) * near;
    vec3 foam = mix(vec3(1.), vec3(.62,.70,1.), uNight * .75);
    if (lake > .3) { vec3 pk = mix(vec3(1.,.74,.80), vec3(.97,.62,.75), aa(q * .5 + n * 2. , 1.9)) * mix(vec3(1.), vec3(.5,.5,.86), uNight); col = mix(col, pk, aa(lake, .42)); foam = mix(foam, vec3(1.,.97,.95), .5); }
    // foam: the edge that breathes, and two lines that come in
    float br = .42 + .24 * sin(uTime * .9 + n * 9.); float f = 1. - aa(d + (n2 - .5) * .7, br);
    float wx = d * .34 + uTime * .07 + n * .8, ww = max(fwidth(wx), 1e-4); f = max(f, (1. - smoothstep(ww * 1.2, ww * 2.4, abs(fract(wx) - .5))) * step(ww, .2) * (1. - smoothstep(1.8, 4.6, d)) * .85 * step(.38, n2) * (lake > .3 ? 0. : 1.));
    // little waves that come and go
    vec2 g = vW.xz * vec2(.21, .42); g.x += .5 * mod(floor(g.y), 2.); vec2 id = floor(g); float r = fract(sin(dot(id, vec2(12.99, 78.2))) * 43758.5); vec2 e = (fract(g) - .5) * vec2(2.8, 2.6) + vec2(r - .5, fract(r * 7.) - .5) * .8;
    float arc = abs(e.y - .16 * cos(e.x * 6.3)); float on = smoothstep(.55, .9, sin(uTime * .55 + r * 40.)); f = max(f, (1. - aa(arc, .05)) * step(abs(e.x), .5) * on * .62 * (lake > .3 ? .5 : 1.) * (1. - smoothstep(130., 330., vD)));
    // the sun, or the moon, on the water
    float sx = (gl_FragCoord.x / uRes.x - .5 - uSun.x * .3) * 2.6; vec2 g2 = vW.xz * vec2(.42, 1.05); g2.x += .5 * mod(floor(g2.y), 2.); vec2 i2 = floor(g2); float r2 = fract(sin(dot(i2, vec2(39.34, 11.13))) * 24634.6); vec2 e2 = (fract(g2) - .5) * vec2(1.6, 2.6);
    float gl = (1. - aa(length(e2) + abs(e2.x) * .3, .42)) * smoothstep(.5, .95, sin(uTime * (.7 + r2) + r2 * 50.)) * exp(-sx * sx * 2.) * uGlit * step(lake, .3);
    col *= mix(vec3(1.), uLight, .5); col = mix(col, foam, f); col = mix(col, min(uLight * 1.05 + .12, vec3(1.)), clamp(gl, 0., .85)); if (uDive.z > 0.) col = bottom(col, n);
    o = vec4(mist(col, vD), 1.); }`;
  // ---------- The sky ----------
  const SKY_V = `layout(location=0) in vec2 p; out vec2 v; void main() { v = p; gl_Position = vec4(p * 2. - 1., .9999, 1.); }`;
  const SKY_F = `in vec2 v; out vec4 o; uniform vec3 uTop, uLow; uniform vec2 uRes; uniform float uHor;
  void main() { float h = clamp((v.y - uHor) / max(.12, 1. - uHor + .1), 0., 1.); vec3 c = mix(uLow, uTop, smoothstep(-.15, 1.05, h));
    vec2 q = gl_FragCoord.xy / uRes.y * 34.; vec2 id = floor(q); float r = fract(sin(dot(id, vec2(12.99, 78.2))) * 43758.5); vec2 e = fract(q) - .5 - (vec2(fract(r * 9.), fract(r * 31.)) - .5) * .6; float s = step(.8, r) * (1. - smoothstep(.03, .075, length(e))) * (.55 + .45 * sin(uTime * 1.6 + r * 90.));
    o = vec4(c + s * smoothstep(.55, 1., uNight), 1.); }`;
  // ---------- The drawings, and their shadows ----------
  const IN = `layout(location=0) in vec2 k; layout(location=1) in vec4 a0; layout(location=2) in vec4 a1; layout(location=3) in vec4 a2; layout(location=4) in vec4 a3; layout(location=5) in vec4 a4; layout(location=6) in vec2 a5;
  uniform vec2 uWind;
  vec2 shape() { vec2 q = vec2(k.x - .5, a3.y > .5 ? k.y - .5 : k.y), l = q * a1.xy * vec2(1. + a3.z, 1. - a3.z);
    l.x += a0.w * k.y * k.y * a1.y * (.045 * sin(uTime * 1.5 + a0.x * .32 + a0.z * .21) + .02 * sin(uTime * 3.7 + a0.x)) * uWind.x;
    float s = sin(a1.z), c = cos(a1.z); return vec2(l.x * c - l.y * s, l.x * s + l.y * c); }`;
  const SPR_V = `${IN} out vec3 vU; out vec2 vK; out vec4 vC; flat out float vA; out float vD; flat out float vG;
  void main() { vec2 l = shape() + a5; vec3 P = a0.xyz; P.y -= roll(P.z);
    vec4 c = proj(P + vec3(l.x, l.y * uU.x, -l.y * uU.y)), s = proj(P + vec3(l.x, l.y, .3));
    c.z = s.z / s.w * c.w; gl_Position = c; vD = c.w; vK = k; vU = vec3(mix(a2.x, a2.z, k.x), mix(a2.w, a2.y, k.y), max(a3.x, 0.)); vC = a4; vA = a1.w; vG = a3.x; }`;
  const SPR_F = `in vec3 vU; in vec2 vK; in vec4 vC; flat in float vA; in float vD; flat in float vG; out vec4 o; uniform sampler2DArray uA;
  void main() {
    if (vG < -2.5) { float r = length(vec2(vK.x - .5, vK.y * .5)) * 2., q = (r - .74) / .24; if (q < 0. || q > 1.) discard; vec3 h = clamp(abs(fract((1. - q) * .78 + vec3(0., 2., 1.) / 3.) * 6. - 3.) - 1., 0., 1.); float e = smoothstep(0., .12, q) * smoothstep(1., .88, q); o = vec4(mix(h, vec3(1.), .25), 1.) * e * vA * smoothstep(.02, .3, vK.y); return; }   // the rainbow, its feet lost in the air
    if (vG < -1.5) { float x = vK.x, y = abs(vK.y - .5) * 2.; float e = (1. - smoothstep(x * .8, x + .06, y)) * pow(1. - x, 1.3); o = vec4(vC.rgb * e * vA, 0.); return; }          // the beam
    if (vG < -.5) { float r = length(vK - .5) * 2.; float e = pow(max(0., 1. - r), 2.2) + .25 * pow(max(0., 1. - r * 2.6), 2.); o = vec4(vC.rgb * e * vA, 0.); return; }              // a light
    vec4 t = texture(uA, vU); if (t.a < .01) discard;
    vec3 c = t.rgb / t.a, L = mix(uShade, uLight, clamp(.74 + (vK.x - .5) * uSun.x * .75 + (vK.y - .5) * .22, 0., 1.));
    float lamp = 1. - smoothstep(.05, .13, distance(c, vec3(1., .886, .478)));
    vec3 day = mix(c, mix(vec3(.66,.86,.95), vec3(.85,.95,1.), step(.5, fract((vK.x + vK.y) * 9.))), lamp * step(.95, vC.w));
    vec3 lit = mix(day * L, vec3(1.,.87,.48), lamp * uNight) * vC.rgb;
    lit += max(vC.w < 0. ? -vC.w : 0., 0.) * (1. - lit);
    o = vec4(vC.w > .7 && vC.w < .9 ? lit : mist(lit, vD), 1.) * t.a * vA; }`;
  const SHD_V = `${IN} uniform sampler2D uH; uniform vec2 uCast; out vec3 vU; flat out float vA;
  void main() { vec2 l = shape() + a5; float up = a0.y; vec2 g = a0.xz + vec2(l.x, 0.) + uCast * l.y; float h = texture(uH, (g - ORG) / SIZ).r; float base = texture(uH, (a0.xz - ORG) / SIZ).r;
    g += uCast * max(0., up - base); h = max(texture(uH, (g - ORG) / SIZ).r, 0.);
    vec3 P = vec3(g.x, h + .05, g.y); P.y -= roll(P.z); vec4 c = proj(P); c.z -= .006 * c.w; gl_Position = a3.w > 0. ? c : vec4(2., 2., 2., 1.);
    vU = vec3(mix(a2.x, a2.z, k.x), mix(a2.w, a2.y, k.y), max(a3.x, 0.)); vA = a3.w * a1.w; }`;
  const SHD_F = `in vec3 vU; flat in float vA; out vec4 o; uniform sampler2DArray uA; uniform vec4 uDark;
  void main() { if (texture(uA, vU).a < .55) discard; o = vec4(uDark.rgb, 1.) * uDark.a * vA; }`;

  // ---------- The rails: a ribbon that lies on the ground, laid little by little ----------
  const RAIL_V = `layout(location=0) in vec3 p; layout(location=1) in vec2 s; out vec2 vS; out float vD; void main() { vec3 P = p; P.y -= roll(P.z); vec4 c = proj(P); c.z -= .005 * c.w; vD = c.w; vS = s; gl_Position = c; }`;
  const RAIL_F = `in vec2 vS; in float vD; out vec4 o; uniform float uDone;
  void main() { if (vS.x > uDone) discard; float t = abs(vS.y), f = fwidth(vS.x) * 1.1; vec3 c = mix(vec3(.84,.77,.68), vec3(.93,.87,.78), aa(1. - t, .16));
    float sl = 1. - smoothstep(.23, .23 + f, abs(fract(vS.x * 1.1) - .5)); sl = mix(sl, .46, clamp(f * 1.6 - .3, 0., 1.)); c = mix(c, vec3(.60,.42,.32), sl * step(t, .8));
    c = mix(c, vec3(.42,.44,.60), 1. - aa(abs(t - .5), .085)); o = vec4(mist(c * mix(uShade, uLight, .85), vD), 1.); }`;

  // fwidth has no place in a vertex shader: the shared lines leave it out there
  const strip = (s) => s.replace(/float aa\([^\n]*\n[^\n]*\n/, '');
  const mk = (v, f) => { const c = COMMON; const P = gl.createProgram(); const add = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(P, h); }; add(gl.VERTEX_SHADER, strip(c) + v); add(gl.FRAGMENT_SHADER, c.replace('\n', `\n${SIMPLE}`) + f); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(P)); const u = {}, n = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(P, i); u[a.name] = gl.getUniformLocation(P, a.name); } return { p: P, u }; };

  // ---------- What stays on the card ----------
  const tex = (unit, target, w, h, internal, format, type, data, filter, wrap) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(target, 0, internal, w, h, 0, format, type, data);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, filter || gl.LINEAR); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(target, gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE);
    return t;
  };
  const TILE = 32; let P, railVao, railN = 0, landVao, nets, seaVao, seaCount, skyVao, sprVao, shdVao, inst, atlas, tintTex, stripN;
  const data = new Float32Array(MAX * F);
  function noiseTile() { // R: big soft blobs, G: other blobs, B: grain. It repeats with no seam
    const S = 256, a = new Uint8Array(S * S * 4), r = Land.rng(5), lat = [8, 8, 40].map((n) => ({ n, v: Float32Array.from({ length: n * n }, r) }));
    const val = (o, x, y, f) => { const n = o.n * f, i = Math.floor(x * n), j = Math.floor(y * n), u = x * n - i, v = y * n - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), q = (p, w) => o.v[(p % n % o.n) + (w % n % o.n) * o.n]; return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; };
    for (let y = 0, k = 0; y < S; y++) for (let x = 0; x < S; x++, k += 4) { const u = x / S, v = y / S; a[k] = 255 * Math.max(0, Math.min(1, (val(lat[0], u, v, 1) * 0.86 + val(lat[0], u, v, 2) * 0.14 - 0.5) * 1.35 + 0.5)); a[k + 1] = 255 * Math.max(0, Math.min(1, (val(lat[1], u, v, 1) * 0.84 + val(lat[1], u, v, 2) * 0.16 - 0.5) * 1.35 + 0.5)); a[k + 2] = 255 * val(lat[2], u, v, 1); a[k + 3] = 255; }
    return a;
  }
  function setup() {
    P = { land: mk(LAND_V, LAND_F), sea: mk(SEA_V, SEA_F), sky: mk(SKY_V, SKY_F), spr: mk(SPR_V, SPR_F), shd: mk(SHD_V, SHD_F), rail: mk(RAIL_V, RAIL_F) };
    const half = new Float32Array(built.H);
    tex(1, gl.TEXTURE_2D, NX, NZ, gl.R16F, gl.RED, gl.FLOAT, half);
    tex(2, gl.TEXTURE_2D, NX, NZ, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, built.NRM);
    tex(3, gl.TEXTURE_2D, NX, NZ, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, built.M);
    tintTex = tex(4, gl.TEXTURE_2D, NX, NZ, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null);
    tex(5, gl.TEXTURE_2D, 256, 256, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, noiseTile(), gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT); gl.generateMipmap(gl.TEXTURE_2D);
    atlas = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, atlas); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 5, gl.RGBA8, SIZE, SIZE, LAYERS);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // the land's net: only where there is land, in tiles of 32 × 32 squares, so that only the tiles on the screen are drawn; and once more twice as coarse, for the whole island from high up
    const v = new Float32Array(NX * NZ * 3), idx = [], H = built.H;
    for (let j = 0, i = 0; j < NZ; j++) for (let k = 0; k < NX; k++, i++) { v[i * 3] = X0 + k * STEP; v[i * 3 + 1] = H[i]; v[i * 3 + 2] = Z0 + j * STEP; }
    nets = [1, 2].map((q) => { const rows = []; for (let J = 0; J < NZ; J += TILE) { const row = []; for (let K = 0; K < NX; K += TILE) { const from = idx.length;
      for (let j = J; j < J + TILE && j + q < NZ; j += q) for (let k = K; k < K + TILE && k + q < NX; k += q) { const a = j * NX + k, d = q * NX; if (Math.max(H[a], H[a + q], H[a + d], H[a + d + q]) < -0.05) continue; idx.push(a, a + d, a + q, a + q, a + d, a + d + q); }
      row.push([from, idx.length]); } rows.push(row); } return rows; });
    const buf = (t, d, u) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, u || gl.STATIC_DRAW); return b; };
    landVao = gl.createVertexArray(); gl.bindVertexArray(landVao); buf(gl.ARRAY_BUFFER, v); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); buf(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx));
    if (built.rails) { const R = built.rails, a = [], n = R.length; let len = 0;
      for (let i = 0; i <= n; i++) { const c = R[i % n], b = R[(i + 1) % n], z = R[(i + n - 1) % n], dx = b[0] - z[0], dz = b[2] - z[2], q = 0.86 / (Math.hypot(dx, dz) || 1); for (const s of [-1, 1]) { const x = c[0] - dz * q * s, w = c[2] + dx * q * s; a.push(x, Math.max(c[1], built.height(x, w)) + 0.05, w, len, s); } len += Math.hypot(b[0] - c[0], b[2] - c[2]); }
      railVao = gl.createVertexArray(); gl.bindVertexArray(railVao); buf(gl.ARRAY_BUFFER, new Float32Array(a)); for (const [k, c, o] of [[0, 3, 0], [1, 2, 12]]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, c, gl.FLOAT, false, 20, o); } railN = a.length / 5; }
    const grid = (nx, nz) => { const a = [], q = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) a.push(i / nx, j / nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; q.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); } return [new Float32Array(a), new Uint16Array(q)]; };
    const flat = (nx, nz) => { const o = gl.createVertexArray(), [a, q] = grid(nx, nz); gl.bindVertexArray(o); buf(gl.ARRAY_BUFFER, a); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); buf(gl.ELEMENT_ARRAY_BUFFER, q); return [o, q.length]; };
    [seaVao, seaCount] = flat(1, 60); [skyVao] = flat(1, 1);
    inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    const many = (vao) => { gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, inst); let o = 0; [4, 4, 4, 4, 4, 2].forEach((n, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, n, gl.FLOAT, false, F * 4, o); gl.vertexAttribDivisor(i + 1, 1); o += n * 4; }); };
    [sprVao] = flat(1, 1); many(sprVao); [shdVao, stripN] = flat(1, 5); many(shdVao);
    gl.bindVertexArray(null);
  }
  setup();

  // ---------- The album of drawings ----------
  // add([{ id, svg, w, h, px }]) → Promise: draws them all at once in one picture and keeps where each one is (art). A drawing that
  // changes keeps its place; drop(id) leaves its place free for another one of the same size.
  const art = opt.art || {}, album = opt.album || new Map(), free = [], shelves = []; let layer = 0, cy = 0;   // shelves: where there is still room: the end of a row, and under what is shorter than its row
  const GAP = 8, NS = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"';
  async function sheet(place, L0, top, wide, hgt, left = 0) {
    const c = document.createElement('canvas'); c.width = wide; c.height = hgt; const g = c.getContext('2d');
    const src = `<svg ${NS} width="${wide}" height="${hgt}" viewBox="0 0 ${wide} ${hgt}">${place.map((q) => q.svg.replace(/^\s*<svg/, `<svg x="${q.x - left}" y="${q.y - top}" width="${q.w}" height="${q.h}"`)).join('')}</svg>`;
    const im = new Image(); im.decoding = 'async'; im.src = URL.createObjectURL(new Blob([src], { type: 'image/svg+xml' }));
    try { await im.decode(); } catch (e) { // one drawing that is not strict XML would spoil the whole sheet: then one by one, and that one read as a page reads it
      URL.revokeObjectURL(im.src); if (place.length > 1) { for (const q of place) await sheet([q], L0, Math.max(0, q.y - 4), Math.min(SIZE, q.w + 8), Math.min(SIZE - Math.max(0, q.y - 4), q.h + 8), Math.max(0, q.x - 4)); } else if (place[0] && !place[0].again) { const el = new DOMParser().parseFromString(place[0].svg, 'text/html').querySelector('svg'); if (el) await sheet([{ ...place[0], again: true, svg: new XMLSerializer().serializeToString(el) }], L0, top, wide, hgt, left); } else console.warn('album', place[0] && place[0].id, e.message); return;
    }
    for (const q of place) if (q.gold) { const a = [q.x - left - 4, q.y - top - 4, q.w + 8, q.h + 8]; g.save(); g.shadowColor = '#ffc21a'; for (let i = 0; i < 3; i++) { g.shadowBlur = 5; g.drawImage(im, ...a, ...a); } g.restore(); }
    g.drawImage(im, 0, 0);
    URL.revokeObjectURL(im.src); upload(c, L0, top, left);
  }
  async function add(list) {
    const place = [], again = [], ends = new Map(), todo = list.map((q) => ({ ...q, pw: Math.ceil(q.w * q.px * SHARP), ph: Math.ceil(q.h * q.px * SHARP) })).sort((a, b) => b.ph - a.ph);
    let x = GAP, y = cy + GAP, row = 0;
    const flush = async () => { if (!place.length) return; const top = Math.max(0, place[0].y - GAP), hgt = Math.min(SIZE, Math.ceil(y + row + GAP)) - top; await sheet(place.splice(0), layer, top, SIZE, hgt); };
    const keep = (q, spot) => { art[q.id] = Object.assign(art[q.id] || {}, { u0: spot.x / SIZE, v0: spot.y / SIZE, u1: (spot.x + q.pw) / SIZE, v1: (spot.y + q.ph) / SIZE, layer: spot.layer, w: q.w, h: q.h, spot }); album.set(q.id, { id: q.id, svg: q.svg, w: q.w, h: q.h, px: q.px, gold: q.gold }); };
    const shut = () => { if (row && x < SIZE - 60) shelves.push({ layer, y, h: row, x }); };
    const under = [], left = (l, x, y, h, w, full) => { if (full - h - GAP > 44 && w > 44) under.push({ layer: l, x, y: y + h + GAP, h: full - h - GAP, end: x + w + GAP }); };
    for (const q of todo) {
      const w = q.pw, h = q.ph, same = art[q.id] && art[q.id].on === gl && art[q.id].spot, k = same && same.w === w && same.h === h ? -2 : free.findIndex((f) => f.w === w && f.h === h);
      if (k !== -1) { const spot = k === -2 ? same : free.splice(k, 1)[0]; if (k !== -2 && same) free.push(same); keep(q, spot); art[q.id].on = gl; again.push([q, spot]); continue; }
      const end = shelves.filter((r) => r.h >= h && (q.any || r.h < h * 1.7) && r.x + w + GAP <= (r.end || SIZE)).sort((a, b) => a.h - b.h)[0];
      if (end) { if (same) free.push(same); keep(q, { x: end.x, y: end.y, w, h, layer: end.layer }); art[q.id].on = gl; if (!ends.has(end)) ends.set(end, []); ends.get(end).push({ id: q.id, svg: q.svg, x: end.x, y: end.y, w, h, gold: q.gold }); left(end.layer, end.x, end.y, h, w, end.h); end.x += w + GAP; continue; }
      if (x + w + GAP > SIZE) { shut(); x = GAP; y += row + GAP; row = 0; }
      // the next page takes what is left at the foot of this one as one more row; and with no page left: any row where it fits, or else smaller
      if (y + h + GAP > SIZE) { if (layer + 1 >= LAYERS) { if (!q.any) { shelves.push(...under.splice(0)); todo.push({ ...q, any: 1 }); } else if (h > 60) todo.push({ ...q, pw: Math.ceil(w * 0.7), ph: Math.ceil(h * 0.7) }); else console.warn('The album is full', q.id); continue; } shut(); await flush(); if (!row && SIZE - y > 60) shelves.push({ layer, y, h: SIZE - GAP - y, x: GAP }); layer++; cy = 0; x = GAP; y = GAP; row = 0; }
      if (same) free.push(same);
      place.push({ id: q.id, svg: q.svg, x, y, w, h, gold: q.gold }); keep(q, { x, y, w, h, layer }); art[q.id].on = gl;
      x += w + GAP; row = Math.max(row, h); left(layer, x - w - GAP, y, h, w, row);
    }
    shut(); shelves.push(...under); const last = place.length ? y + row : cy; await flush(); cy = last;
    for (const [r, list] of ends) { const x0 = list[0].x - 4, z = list[list.length - 1]; await sheet(list, r.layer, r.y - 4, Math.min(SIZE - x0, z.x + z.w + 4 - x0), Math.min(SIZE - r.y + 4, r.h + 8), x0); }
    for (const [q, f] of again) await sheet([{ id: q.id, svg: q.svg, x: f.x, y: f.y, w: f.w, h: f.h, gold: q.gold }], f.layer, Math.max(0, f.y - 4), Math.min(SIZE - Math.max(0, f.x - 4), f.w + 8), Math.min(SIZE - Math.max(0, f.y - 4), f.h + 8), Math.max(0, f.x - 4));
    gl.activeTexture(gl.TEXTURE0); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    return { layer, used: cy };
  }
  function drop(id) { const a = art[id]; if (a && a.on === gl) free.push(a.spot); delete art[id]; album.delete(id); }
  function upload(c, L0, top, left = 0) { if (gl.isContextLost()) return; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, atlas); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, left, top, L0, c.width, c.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
  function tint(t) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tintTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NZ, gl.RGBA, gl.UNSIGNED_BYTE, t); }

  // ---------- The camera ----------
  const cam = { x: 0, y: 0, z: 0, dist: 100, pitch: 0.9, fov: 0.6, off: 0, curve: 0, w: 1, h: 1 };
  let C = [0, 0, 0], S = [1, 1], U = [1, 0], Z = [1, 1];
  function aim() {
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), f = 1 / Math.tan(cam.fov / 2), n = cam.dist * 0.12, fr = cam.dist * 6 + 200;
    C = [cam.x, cam.y + sp * cam.dist, cam.z + cp * cam.dist]; S = [(f * cam.h) / cam.w, f]; U = [cp, sp]; Z = [(fr + n) / (fr - n), (-2 * fr * n) / (fr - n)];
  }
  // a point of the land → where it is on the screen, in the canvas's own pixels, and how many pixels one unit is there
  function toScreen(x, y, z, up = 0) {
    const k = cam.z - z, py = y - cam.curve * k * k - C[1] + up * U[0], pz = z - C[2] - up * U[1], d = -py * U[1] - pz * U[0];
    const cy = (py * U[0] - pz * U[1]) * S[1] / d + cam.off;
    return { x: ((x - C[0]) * S[0] / d * 0.5 + 0.5) * cam.w, y: (0.5 - cy * 0.5) * cam.h, s: (S[1] * cam.h * 0.5) / d, d };
  }
  // where the finger touches the ground (flat, at the height the camera looks at)
  function toLand(px, py, high = cam.y) {
    const nx = (px / cam.w) * 2 - 1, ny = 1 - (py / cam.h) * 2 - cam.off, rx = nx / S[0], ry = ny / S[1];
    const dy = -U[1] + ry * U[0], dz = -U[0] - ry * U[1]; if (dy > -0.02) return null;
    const t = (high - C[1]) / dy; return { x: C[0] + rx * t, z: C[2] + dz * t };
  }

  // ---------- One picture ----------
  const T = { land: 0, spr: 0 }; let n = 0;
  const begin = () => { n = 0; };
  // one drawing: where it stands, its size, and all the rest with a sensible value
  function put(a, x, y, z, w, h, o) {
    if (n >= MAX || !a) return;
    const i = n++ * F, d = data;
    d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = o.sway || 0;
    d[i + 4] = w; d[i + 5] = h; d[i + 6] = o.rot || 0; d[i + 7] = o.alpha == null ? 1 : o.alpha;
    if (o.flip) { d[i + 8] = a.u1; d[i + 10] = a.u0; } else { d[i + 8] = a.u0; d[i + 10] = a.u1; } d[i + 9] = a.v0; d[i + 11] = a.v1;
    d[i + 12] = a.layer; d[i + 13] = o.mid ? 1 : 0; d[i + 14] = o.sq || 0; d[i + 15] = o.shadow || 0;
    d[i + 16] = o.r == null ? 1 : o.r; d[i + 17] = o.g == null ? 1 : o.g; d[i + 18] = o.b == null ? 1 : o.b; d[i + 19] = o.flash ? -o.flash : o.clear ? 0.8 : o.glass ? 1 : 0;
    d[i + 20] = o.ax || 0; d[i + 21] = o.ay || 0;
  }
  // something in the sky: at a place of the screen (0…1), h pixels high, behind everything
  function sky(a, sx, sy, h, o) { if (!a) return; const d = cam.dist * 5, ny = (sy * 2 - 1 - cam.off) / S[1], nx = (sx * 2 - 1) / S[0], u = (2 * d) / (S[1] * cam.h), z = C[2] - d * U[0] - ny * d * U[1], k = cam.z - z; put(a, C[0] + nx * d, C[1] - d * U[1] + ny * d * U[0] + cam.curve * k * k, z, (h * u * a.w) / a.h, h * u, o); }
  const GLOW = { u0: 0, v0: 0, u1: 1, v1: 1, layer: -1, w: 1, h: 1 }, BOW = { u0: 0, v0: 0, u1: 1, v1: 1, layer: -3, w: 2, h: 1 }, BEAM = { u0: 0, v0: 0, u1: 1, v1: 1, layer: -2 };
  const use = (q, L) => {
    gl.useProgram(q.p); const u = q.u;
    if (u.uC) gl.uniform3f(u.uC, C[0], C[1], C[2]); if (u.uT) gl.uniform3f(u.uT, cam.x, cam.y, cam.z); if (u.uU) gl.uniform2f(u.uU, U[0], U[1]); if (u.uZ) gl.uniform2f(u.uZ, Z[0], Z[1]); if (u.uS) gl.uniform2f(u.uS, S[0], S[1]);
    if (u.uOff) gl.uniform1f(u.uOff, cam.off); if (u.uCurve) gl.uniform1f(u.uCurve, cam.curve); if (u.uTime) gl.uniform1f(u.uTime, L.time); if (u.uNight) gl.uniform1f(u.uNight, L.night); if (u.uFar) gl.uniform1f(u.uFar, cam.dist * 1.25);
    if (u.uSun) gl.uniform3fv(u.uSun, L.sun); if (u.uLight) gl.uniform3fv(u.uLight, L.light); if (u.uShade) gl.uniform3fv(u.uShade, L.shade); if (u.uFog) gl.uniform3fv(u.uFog, L.fog);
    if (u.uH) gl.uniform1i(u.uH, 1); if (u.uN) gl.uniform1i(u.uN, 2); if (u.uM) gl.uniform1i(u.uM, 3); if (u.uG) gl.uniform1i(u.uG, 4); if (u.uZ1) gl.uniform1i(u.uZ1, 5); if (u.uA) gl.uniform1i(u.uA, 0);
    if (u.uRes) gl.uniform2f(u.uRes, canvas.width, canvas.height); if (u.uWind) gl.uniform2f(u.uWind, L.wind, 0);
    return u;
  };
  function draw(L) {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    let u;
    // the tiles of land that can be seen, the nearest first (what they hide is then not painted)
    const near = toLand(cam.w / 2, cam.h * 1.02), far = toLand(cam.w / 2, 0), z1 = near ? near.z + 6 : 96, z0 = far ? far.z - 34 : -96, net = nets[(S[1] * cam.h * 0.5) / cam.dist < 6 ? 1 : 0], runs = [], side = TILE * STEP;
    for (let j = net.length - 1; j >= 0; j--) { const zt = Z0 + j * side; if (zt > z1 || zt + side < z0) continue; const wide = Math.max(4, C[1] * U[1] + (C[2] - zt) * U[0]) / S[0] + 4; let run = null;
      net[j].forEach(([a, b], k) => { const x = X0 + k * side; if (a === b) return; if (x > C[0] + wide || x + side < C[0] - wide) { run = null; return; } if (run && run[1] === a) run[1] = b; else runs.push((run = [a, b])); }); }
    const land = () => { for (const [a, b] of runs) gl.drawElements(gl.TRIANGLES, b - a, gl.UNSIGNED_INT, a * 4); };
    gl.bindVertexArray(landVao);
    u = use(P.land, L); gl.uniform1f(u.uInk, 0); gl.uniform1f(u.uSnow, L.snow); gl.uniform3fv(u.uGrass, L.grass); if (u.uBloom) gl.uniform1f(u.uBloom, L.bloom || 0); land();
    if (!low) { gl.uniform1f(u.uInk, (L.ink || 1.5) * 2 * (canvas.height / cam.h) / canvas.height); land(); }
    if (railN && L.rails > 0) { gl.bindVertexArray(railVao); u = use(P.rail, L); gl.uniform1f(u.uDone, L.rails); gl.drawArrays(gl.TRIANGLE_STRIP, 0, railN); }
    T.land = runs.reduce((n, r) => n + r[1] - r[0], 0) / 3;
    gl.bindVertexArray(seaVao); u = use(P.sea, L); const wide = cam.dist * 3 + 120; gl.uniform2f(u.uSeaX, cam.x - wide, cam.x + wide); gl.uniform2f(u.uSeaZ, Math.min(130, cam.z + cam.dist * 1.2 + 30), cam.z - cam.dist * 5 - 160); gl.uniform3fv(u.uSea0, L.sea[0]); gl.uniform3fv(u.uSea1, L.sea[1]); gl.uniform3fv(u.uSea2, L.sea[2]); gl.uniform1f(u.uGlit, L.glitter); if (u.uDive) gl.uniform3f(u.uDive, ...(L.dive || [0, 0, 0])); gl.drawElements(gl.TRIANGLES, seaCount, gl.UNSIGNED_SHORT, 0);
    gl.bindVertexArray(skyVao); u = use(P.sky, L); gl.uniform3fv(u.uTop, L.top); gl.uniform3fv(u.uLow, L.low); gl.uniform1f(u.uHor, L.horizon); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    // the drawings: shadows first (each spot darkens only once), then themselves from the back to the front
    gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * F);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (L.dark[3] > 0.02 && !low) { gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.bindVertexArray(shdVao); u = use(P.shd, L); gl.uniform2f(u.uCast, L.cast[0], L.cast[1]); gl.uniform4fv(u.uDark, L.dark); gl.drawElementsInstanced(gl.TRIANGLES, stripN, gl.UNSIGNED_SHORT, 0, n); gl.disable(gl.STENCIL_TEST); }
    gl.bindVertexArray(sprVao); use(P.spr, L); gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, n);
    gl.depthMask(true); gl.bindVertexArray(null); T.spr = n;
  }
  return { gl, low, add, drop, art, album, tint, cam, aim, eye: () => C, toScreen, toLand, begin, put, sky, draw, GLOW, BEAM, BOW, T };
};
