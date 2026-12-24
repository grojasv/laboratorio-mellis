// The island's painter: a very small WebGL 2 engine for one thing only, this land seen from the south.
// The ground and the sea are real (heights, light, foam); everything that stands on them is a flat drawing that always faces her,
// with its shadow lying on the ground. A few calls draw it all: land, rails, sea, sky, shadows, drawings.
//
// What does not change from one picture to the next is painted once and kept (the ground, the noises of the sea): each picture has to be cheap.
// opt.level: 3 all of it · 2 a smaller album · 1 for the slowest phone: an album of half the size and rougher edges. album and art belong to who calls (map.js): with them the same island can be painted again
// on a new canvas, when the phone has taken the old one away.
// opt.care: for a card that breaks when it copies (the Pixel 10's): every drawing goes up from the phone's own memory (docs/WORLD.md).
//
//   const paint = Painter(canvas, opt); paint.add(…)…; paint.ground(built); paint.draw(light)
// It starts with no land: the card gets the looks ready and the album is drawn while the ground is still being worked out (shape.js).
window.Painter = (canvas, opt = {}) => {
  const low = opt.level === 1; let built = null;
  const gl = canvas.getContext('webgl2', Painter.how(low, opt.keep));
  if (!gl) return null; const sharper = gl.getExtension('EXT_texture_filter_anisotropic'), told = gl.getExtension('KHR_parallel_shader_compile');   // asked before there is work: to ask is to wait for all that the card has to do
  const { NX, NZ, STEP, X0, Z0, W, D } = Land, SIZE = low ? 1024 : 2048, LAYERS = 4, SHARP = low ? 0.5 : opt.level === 2 ? 0.75 : 1,   // how many dots a drawing keeps: a phone that paints fewer needs fewer of them, and half the memory
     F = 22, MAX = 3200, SURF = 8 / 0.21;

  const COMMON = `#version 300 es
  precision highp float; precision mediump sampler2D; precision mediump sampler2DArray;
  uniform vec3 uC, uT, uSun, uLight, uShade, uFog; uniform vec2 uU, uZ, uS; uniform float uOff, uCurve, uTime, uNight, uFar;
  const vec2 ORG = vec2(${X0}., ${Z0}.), SIZ = vec2(${W}., ${D}.), HALF = vec2(${0.5 / NX}, ${0.5 / NZ}); const float SURF = ${SURF};
  vec4 proj(vec3 P) { vec3 q = P - uC; float d = -q.y * uU.y - q.z * uU.x; return vec4(q.x * uS.x, (q.y * uU.x - q.z * uU.y) * uS.y + uOff * d, uZ.x * d + uZ.y, d); }
  float roll(float z) { float k = uT.z - z; return uCurve * k * k; }
  float far(float d) { return clamp((d - uFar) / (uFar * 1.9), 0., .82); }
  float aa(float v, float e) { float w = max(fwidth(v), 1e-4); return smoothstep(e - w, e + w, v); }
  float line(float v, float e, float w) { float f = max(fwidth(v), 1e-4); return 1. - smoothstep(w * f, (w + 1.) * f, abs(v - e)); }
  vec3 mist(vec3 c, float d) { return mix(c, uFog, far(d)); }
  `;
  // ---------- The land ----------
  // Its painting is heavy sums (EARTH_F), so they are done once, seen from straight above, in one texture for each tile of the net; each picture
  // only reads it and puts the light of the hour on it (LAND_F). The ink round the hills is the same net once more, a little fatter and behind.
  const LAND_V = `layout(location=0) in vec3 p; uniform vec4 uTile; out highp vec4 vT; out highp vec2 vN; out float vF;
  void main() { vT = vec4((p.xz - uTile.xy) * uTile.z + .5, (p.xz - uTile.xy) * uTile.w + .5); vN = p.xz; vec3 P = p; P.y -= roll(P.z); gl_Position = proj(P); vF = far(gl_Position.w); }`;
  const LAND_F = `in highp vec4 vT; in highp vec2 vN; in float vF; out vec4 o; uniform sampler2D uT0, uT1, uN, uZ1; uniform float uMix;
  void main() { vec4 t = texture(uT0, vT.xy); if (uMix < 1.) t = mix(texture(uT1, vT.zw), t, uMix);
    float k = t.a * (1. - .34 * smoothstep(.6, .67, texture(uZ1, vN * .0062 + vec2(uTime * .0022, uTime * .0008)).r) * (1. - uNight));
    vec3 l = mix(uShade, uLight, k), col = t.rgb * l;
    if (uNight > 0.) { // at night every region keeps its own colour; the warm light of the lamps, in two clean rings
      float a = texture(uN, (vN - ORG) / SIZ).a; col = max(vec3(0.), mix(vec3(dot(t.rgb, vec3(.3, .55, .15))), t.rgb, 1. + .5 * uNight)) * (1. + .12 * uNight) * l;
      col = mix(col, t.rgb * vec3(1.1, .85, .58), (.4 * smoothstep(.16, .24, a) + .4 * smoothstep(.5, .6, a)) * uNight); }
    o = vec4(mix(col, uFog, vF), 1.); }`;
  const INK_V = `layout(location=0) in vec3 p; uniform sampler2D uN; uniform float uInk; out float vF;
  void main() { vec3 P = p; P.y -= roll(P.z); vec4 c = proj(P); vF = far(c.w);
    { vec2 n = texture(uN, (p.xz - ORG) / SIZ).xy * 2. - 1.; float ny = sqrt(max(0., 1. - dot(n, n))); vec2 s = vec2(n.x, ny * uU.x - n.y * uU.y); s /= max(length(s), .05); c.xy += s * uInk * c.w * vec2(uS.x / uS.y, 1.); c.z += .012 * c.w; }
    gl_Position = c; }`;
  const INK_F = `in float vF; out vec4 o; void main() { o = vec4(mix(mix(vec3(.228,.228,.36), vec3(.09,.09,.24), uNight), uFog, vF), 1.); }`;
  // uAt: the corner of the piece and its side · uSee: how much is seen of what is only for near, and of what is only for very near; how thick a line is
  const FLAT_V = `layout(location=0) in vec2 p; out vec2 v; void main() { v = p; gl_Position = vec4(p * 2. - 1., .9999, 1.); }`;
  const EARTH_F = `in vec2 v; out vec4 o; uniform sampler2D uH, uN, uM, uG, uZ1; uniform float uSnow, uBloom; uniform vec3 uGrass, uAt, uSee;
  float ink(float v, float e, float w) { return line(v, e, w * uSee.z); }
  void main() {
    vec3 vW = vec3(uAt.x + v.x * uAt.z, 0., uAt.y + v.y * uAt.z); vec2 uv = (vW.xz - ORG) / SIZ; vW.y = texture(uH, uv + HALF).r; vec4 n4 = texture(uN, uv), m = texture(uM, uv), g = texture(uG, uv);
    vec3 n; n.xz = n4.xy * 2. - 1.; n.y = sqrt(max(0., 1. - dot(n.xz, n.xz)));
    vec4 b = texture(uZ1, vW.xz * .083);
    vec4 a = texture(uZ1, vW.xz * .021), c = texture(uZ1, vW.xz * .37);
    float slope = 1. - n.y + (b.r - .5) * .06, near = uSee.x;
    // grass: big calm meadows in two tones; the clean edge is only for the view from high up
    vec3 col = g.rgb * uGrass; float mead = b.r * .3 + a.r * .7;
    col *= mix(mix(.95, 1.035, aa(mead, .5)), mix(.985, 1.015, smoothstep(.3, .7, mead)), near);
    // petals on the grass
    float pet = g.a * 1.2 - .12 + (c.r - .5) * .9; col = mix(col, vec3(1.08, .85, .95), aa(pet, .42) * .9);
    // a ploughed field
    float fld = aa(m.b, .5); if (m.b > .3) { float s = sin((vW.x * .985 + vW.z * .17) * 5.2); vec3 e = mix(vec3(.80,.60,.40), vec3(.70,.49,.33), aa(s, .1)); e = mix(e, vec3(.55,.76,.38), aa(sin(vW.z * 6.) * .5 + c.r, .82) * aa(s, .35)); col = mix(col, e, fld); col = mix(col, vec3(.45,.33,.3), ink(m.b, .5, 1.) * .65); }
    // the sand and its wet edge
    float beach = vW.y + (b.r - .5) * .34 + slope * 2.; vec3 sand = mix(vec3(.98,.88,.66), vec3(.955,.835,.60), smoothstep(.45, .65, b.g)); sand = mix(vec3(.86,.73,.53), sand, aa(vW.y, .1));
    sand *= 1. - .05 * aa(c.b, .78) * near;
    float sa = 1. - aa(beach, .62); col = mix(col, sand, sa); col = mix(col, vec3(.42,.52,.3), ink(beach, .62, .6) * .4 * near);
    // paths and the square
    float pw = m.r + (b.r - .5) * .16; vec3 path = mix(vec3(.97,.885,.71), vec3(.95,.86,.68), smoothstep(.45, .65, b.g)); float pa = aa(pw, .5);
    path *= 1. - .1 * (1. - smoothstep(.035, .055, abs(m.r - .73 + (c.r - .5) * .05))) * near;   // the marks of the wheels, only on the roads
    col = mix(col, mix(col, vec3(.35,.3,.36), .42), ink(pw, .47, 1.1) * (1. - sa * .6)); col = mix(col, path, pa);
    if (m.g > .3) { vec2 q = vW.xz * 1.25; q.x += .5 * mod(floor(q.y), 2.); vec2 f = abs(fract(q) - .5); float st = max(f.x, f.y); float id = fract(sin(dot(floor(q), vec2(12.99, 78.2))) * 43758.5); vec3 pv = mix(vec3(.93,.85,.72), vec3(.87,.77,.64), id); pv = mix(pv, vec3(.70,.60,.55), aa(st, .44) * near * .8); float ga = aa(m.g, .5); col = mix(col, pv, ga); col = mix(col, vec3(.33,.3,.4), ink(m.g, .5, 1.3) * .7); }
    // from close, tufts of grass and little flowers, each in its place
    float close = uSee.y, lawn = (1. - pa) * (1. - sa) * (1. - fld) * step(m.g, .3) * step(slope, .14);
    if (close * lawn > .01) {
      vec2 q = vW.xz * vec2(.95, 1.25); q.x += .5 * mod(floor(q.y), 2.); vec2 id = floor(q); float h = fract(sin(dot(id, vec2(12.99, 78.2))) * 43758.5), h2 = fract(h * 57.3), h3 = fract(h * 311.7);
      vec2 e = (fract(q) - .5) / vec2(.95, 1.25) - (vec2(h2, h3) - .5) * .42; float up = (.1 - e.y) / .24, x = abs(e.x), w = fwidth(vW.x);
      float bl = min(x, abs(x - .11 * up - .015)), tuft = step(0., up) * step(up, 1.) * (1. - smoothstep(.022 * (1.1 - up), .022 * (1.1 - up) + w, bl)) * step(.5, h);
      col = mix(col, col * vec3(.80, .88, .80), tuft * close * lawn);
      vec2 e3 = e - vec2(0., .02); float fl = 1. - smoothstep(.055, .055 + w, length(e3)), ht = 1. - smoothstep(.02, .02 + w, length(e3)), on = step(h, uBloom * .22);
      vec3 fc = h2 < .4 ? vec3(1.) : h2 < .7 ? vec3(1., .86, .3) : vec3(1., .62, .74); col = mix(col, mix(fc, vec3(1., .72, .1), ht), fl * on * close * lawn);
    }
    // rock where it is steep; dry stone walls where it is steep and there are terraces
    float ter = n4.b, thr = ter > .05 && ter < .15 ? 9. : mix(.34, .24, ter), rk = aa(slope, thr) * (1. - aa(m.r, .62));
    if (slope > thr - .1) {
      vec3 cliff = mix(vec3(.80,.74,.68), vec3(.90,.85,.77), aa(fract(vW.y * .55 + b.r * 1.3), .45)); cliff = mix(cliff, vec3(.67,.61,.62), aa(b.g, .66));
      vec2 q = vec2((vW.x + vW.z * .4) * 1.5, vW.y * 3.); q.x += .5 * mod(floor(q.y), 2.) + c.r * .5; vec2 f = abs(fract(q) - .5); float id = fract(sin(dot(floor(q), vec2(12.99, 78.2))) * 43758.5);
      vec3 dry = mix(vec3(.87,.80,.69), vec3(.75,.68,.60), id); dry = mix(dry, vec3(.45,.40,.46), aa(max(f.x, f.y), .4) * near);
      vec3 st = mix(cliff, dry, aa(ter, .3) * step(vW.y + b.r, 8.6)); st = mix(st, vec3(.55,.62,.42), aa(b.b, .72) * .5);
      col = mix(col, st, rk); col = mix(col, vec3(.24,.23,.36), ink(slope, thr, .9) * mix(.35, .75, near) * (1. - pa));
    }
    // snow on the tops
    float sn = vW.y + (b.r - .5) * 2.6 + (n.y - .6) * 3.; float sw = aa(sn, uSnow); col = mix(col, mix(vec3(.80,.87,.98), vec3(1.), aa(n.y, .62)), sw); col = mix(col, vec3(.5,.56,.74), ink(sn, uSnow, .8) * .6);
    // light: two tones, like the drawings; the shadow is violet, never grey (LAND_F)
    float l = dot(n, uSun) - uSun.y + (b.r - .5) * .05; float k = .42 * smoothstep(-.42, -.36, l) + .43 * smoothstep(-.17, -.11, l) + .15 * smoothstep(.1, .16, l);
    o = vec4(col, k); }`;
  // ---------- The sea ----------
  const SEA_V = `layout(location=0) in vec2 p; out vec3 vW; out float vD; uniform vec2 uSeaX, uSeaZ;
  void main() { vec3 P = vec3(mix(uSeaX.x, uSeaX.y, p.x), 0., mix(uSeaZ.x, uSeaZ.y, p.y * p.y)); vW = P; P.y -= roll(P.z); vec4 c = proj(P); vD = c.w; gl_Position = c; }`;
  // What is still in the sea is painted once (STILL_F: noises and the lake, SURF_F: a square of little waves and sparks that repeats with no
  // seam, each with the moment it shines); each picture reads the two of them and the depth
  const STILL_F = `in vec2 v; out vec4 o; uniform sampler2D uM, uZ1; void main() { vec2 p = ORG + v * SIZ; o = vec4(texture(uZ1, p * .045).r, texture(uZ1, p * .055 + 3.).g, texture(uM, v).a, texture(uZ1, p * .16).r); }`;
  const SURF_F = `in vec2 v; out vec4 o; float luck(vec2 id, vec2 a, float b) { return fract(sin(dot(id, a)) * b); }
  void main() { vec2 p = v * SURF, g = p * vec2(.21, .42); g.x += .5 * mod(floor(g.y), 2.); float r = luck(mod(floor(g), vec2(8., 16.)), vec2(12.99, 78.2), 43758.5); vec2 e = (fract(g) - .5) * vec2(2.8, 2.6) + vec2(r - .5, fract(r * 7.) - .5) * .8;
    vec2 h = p * vec2(.42, 1.05); h.x += .5 * mod(floor(h.y), 2.); float q = luck(mod(floor(h), vec2(16., 40.)), vec2(39.34, 11.13), 24634.6); vec2 u = (fract(h) - .5) * vec2(1.6, 2.6);
    o = vec4((1. - aa(abs(e.y - .16 * cos(e.x * 6.3)), .05)) * step(abs(e.x), .5), r, 1. - aa(length(u) + abs(u.x) * .3, .42), q); }`;
  const SEA_F = `in vec3 vW; in float vD; out vec4 o; uniform sampler2D uH, uStill, uSurf, uZ1; uniform vec3 uSea0, uSea1, uSea2; uniform float uGlit; uniform vec2 uRes; uniform vec3 uDive;
//DIVE
  float to(float v, float e, float w) { return smoothstep(e - w, e + w, v); }
  void main() {
    vec2 uv = (vW.xz - ORG) / SIZ, i2 = step(abs(uv - .5), vec2(.5)); vec4 s = texture(uStill, uv), g = texture(uSurf, vW.xz / SURF); float in1 = i2.x * i2.y, d = mix(12.6, -texture(uH, uv + HALF).r * 3.7, in1), lake = s.b * in1, n = s.r, q = d + (n - .5) * 3.4;
    float w = max(fwidth(q), 1e-4), wd = max(fwidth(d), 1e-4), f = 0., wx = d * .34 + uTime * .07 + n * .8, ww = max(fwidth(wx), 1e-4);
    vec3 col = mix(uSea0, mix(uSea0, uSea1, .62), to(q, 1.5, w)); col = mix(col, uSea1, to(q, 3.4, w)); col = mix(col, mix(uSea1, uSea2, .5), to(q, 6.4, w)); col = mix(col, uSea2, to(q, 10.2, w));
    vec3 foam = mix(vec3(1.), vec3(.62,.70,1.), uNight * .75);
    // meadows of posidonia
    if (d < 11.) col = mix(col, mix(col, uSea2 * .8, .5), aa(s.g, .64) * smoothstep(3.5, 4.5, d) * (1. - smoothstep(8.5, 11., d)));
    if (lake > .3) { vec3 pk = mix(vec3(1.,.74,.80), vec3(.97,.62,.75), aa(q * .5 + n * 2. , 1.9)) * mix(vec3(1.), vec3(.5,.5,.86), uNight); col = mix(col, pk, aa(lake, .42)); foam = mix(foam, vec3(1.,.97,.95), .5); }
    if (d < 5.) {
      // the net of light in the shallows
      float net = abs(s.a - .5) + abs(textureLod(uZ1, vW.zx * .13 + uTime * .01, 0.).r - .5); col += .11 * (1. - to(net, .09, .03)) * (1. - smoothstep(2., 5., d)) * (1. - smoothstep(70., 190., vD));
      // foam: the edge that breathes, and two lines that come in
      f = 1. - to(d + (s.a - .5) * .7, .42 + .24 * sin(uTime * .9 + n * 9.), wd);
      f = max(f, (1. - smoothstep(ww * 1.2, ww * 2.4, abs(fract(wx) - .5))) * step(ww, .2) * (1. - smoothstep(1.8, 4.6, d)) * .85 * step(.38, s.a) * step(lake, .3)); }
    // little waves that come and go; the sun, or the moon, on the water
    f = max(f, g.r * smoothstep(.55, .9, sin(uTime * .55 + g.g * 40.)) * .62 * (lake > .3 ? .5 : 1.) * (1. - smoothstep(130., 330., vD)));
    float sx = (gl_FragCoord.x / uRes.x - .5 - uSun.x * .3) * 2.6, gl = g.b * smoothstep(.5, .95, sin(uTime * (.7 + g.a) + g.a * 50.)) * exp(-sx * sx * 2.) * uGlit * step(lake, .3);
    col *= mix(vec3(1.), uLight, .5); col = mix(col, foam, f); col = mix(col, min(uLight * 1.05 + .12, vec3(1.)), clamp(gl, 0., .85));
    //DOWN
    o = vec4(mist(col, vD), 1.); }`;
  // ---------- The sky ----------
  const SKY_F = `in vec2 v; out vec4 o; uniform vec3 uTop, uLow; uniform vec2 uRes; uniform float uHor;
  void main() { float h = clamp((v.y - uHor) / max(.12, 1. - uHor + .1), 0., 1.); vec3 c = mix(uLow, uTop, smoothstep(-.15, 1.05, h));
    if (uNight < .55) { o = vec4(c, 1.); return; }
    vec2 q = gl_FragCoord.xy / uRes.y * 34.; vec2 id = floor(q); float r = fract(sin(dot(id, vec2(12.99, 78.2))) * 43758.5); vec2 e = fract(q) - .5 - (vec2(fract(r * 9.), fract(r * 31.)) - .5) * .6; float s = step(.8, r) * (1. - smoothstep(.03, .075, length(e))) * (.55 + .45 * sin(uTime * 1.6 + r * 90.));
    o = vec4(c + s * smoothstep(.55, 1., uNight), 1.); }`;
  // ---------- The drawings, and their shadows ----------
  const IN = `layout(location=0) in vec2 k; layout(location=1) in vec4 a0; layout(location=2) in vec4 a1; layout(location=3) in vec4 a2; layout(location=4) in vec4 a3; layout(location=5) in vec4 a4; layout(location=6) in vec2 a5;
  uniform vec2 uWind;
  vec2 shape() { vec2 q = vec2(k.x - .5, a3.y > .5 ? k.y - .5 : k.y), l = q * a1.xy * vec2(1. + a3.z, 1. - a3.z);
    l.x += a0.w * k.y * k.y * a1.y * (.045 * sin(uTime * 1.5 + a0.x * .32 + a0.z * .21) + .02 * sin(uTime * 3.7 + a0.x)) * uWind.x;
    float s = sin(a1.z), c = cos(a1.z); return vec2(l.x * c - l.y * s, l.x * s + l.y * c); }`;
  const SPR_V = `${IN} out highp vec3 vU; out vec3 vK; out vec4 vC; flat out float vA; out float vF; flat out float vG;
  void main() { vec2 l = shape() + a5; vec3 P = a0.xyz; P.y -= roll(P.z);
    vec4 c = proj(P + vec3(l.x, l.y * uU.x, -l.y * uU.y)), s = proj(P + vec3(l.x, l.y, .3));
    c.z = s.z / s.w * c.w; gl_Position = c; vF = a4.w > .7 && a4.w < .9 ? 0. : far(c.w); vK = vec3(k, .74 + (k.x - .5) * uSun.x * .75 + (k.y - .5) * .22); vU = vec3(mix(a2.x, a2.z, k.x), mix(a2.w, a2.y, k.y), max(a3.x, 0.)); vC = a4; vA = a1.w; vG = a3.x; }`;
  const SPR_F = `in highp vec3 vU; in vec3 vK; in vec4 vC; flat in float vA; in float vF; flat in float vG; out vec4 o; uniform sampler2DArray uA;
  void main() {
    if (vG < -.5) {
    if (vG < -2.5) { float r = length(vec2(vK.x - .5, vK.y * .5)) * 2., q = (r - .74) / .24; if (q < 0. || q > 1.) discard; vec3 h = clamp(abs(fract((1. - q) * .78 + vec3(0., 2., 1.) / 3.) * 6. - 3.) - 1., 0., 1.); float e = smoothstep(0., .12, q) * smoothstep(1., .88, q); o = vec4(mix(h, vec3(1.), .25), 1.) * e * vA * smoothstep(.02, .3, vK.y); return; }   // the rainbow, its feet lost in the air
    if (vG < -1.5) { float x = vK.x, y = abs(vK.y - .5) * 2.; float e = (1. - smoothstep(x * .8, x + .06, y)) * pow(1. - x, 1.3); o = vec4(vC.rgb * e * vA, 0.); return; }          // the beam
    if (vG < -.5) { float r = length(vK.xy - .5) * 2.; float e = pow(max(0., 1. - r), 2.2) + .25 * pow(max(0., 1. - r * 2.6), 2.); o = vec4(vC.rgb * e * vA, 0.); return; } }              // a light
    vec4 t = texture(uA, vU); if (t.a < .01) discard;
    vec3 c = t.rgb / t.a, lit = c * mix(uShade, uLight, min(vK.z, 1.));
    if (uNight > 0. || vC.w > .95) { float lamp = 1. - smoothstep(.05, .13, distance(c, vec3(1., .886, .478)));   // windows: glass by day, a lamp at night
      if (vC.w > .95) lit = mix(lit, mix(vec3(.66,.86,.95), vec3(.85,.95,1.), step(.5, fract((vK.x + vK.y) * 9.))) * mix(uShade, uLight, min(vK.z, 1.)), lamp); lit = mix(lit, vec3(1.,.87,.48), lamp * uNight); }
    lit *= vC.rgb; lit += max(-vC.w, 0.) * (1. - lit);
    o = vec4(mix(lit, uFog, vF), 1.) * t.a * vA; }`;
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
  // rough: a drawing whose colours need no more than half the figures: a small card works them out twice as fast
  const mk = (v, f, rough = '') => { const c = COMMON, P = gl.createProgram(), hs = [], add = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(P, h); hs.push(h); }; add(gl.VERTEX_SHADER, strip(c) + v); add(gl.FRAGMENT_SHADER, c + rough + f); gl.linkProgram(P); return { p: P, hs }; };
  // nobody asks how it went until the land is here: asking makes the phone wait for the card
  const made = ({ p: P, hs }) => { if (!gl.getProgramParameter(P, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(hs.map((h) => gl.getShaderInfoLog(h)).join() + gl.getProgramInfoLog(P)); const u = {}, n = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(P, i); u[a.name] = gl.getUniformLocation(P, a.name); } return { p: P, u }; };

  // ---------- What stays on the card ----------
  const tex = (unit, target, w, h, internal, format, type, data, filter, wrap) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(target, 0, internal, w, h, 0, format, type, data);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, filter || gl.LINEAR); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(target, gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE);
    return t;
  };
  const TILE = 32, HALFP = 'precision mediump float;\n', LOOKS = { spr: [SPR_V, SPR_F, HALFP], earth: [FLAT_V, EARTH_F], sea: [SEA_V, SEA_F], land: [LAND_V, LAND_F, HALFP], ink: [INK_V, INK_F, HALFP], still: [FLAT_V, STILL_F], surf: [FLAT_V, SURF_F], sky: [FLAT_V, SKY_F], shd: [SHD_V, SHD_F, HALFP], rail: [RAIL_V, RAIL_F] }, P = {}; let railVao, railN = 0, landVao, nets, seaVao, seaCount, skyVao, sprVao, shdVao, inst, atlas, tintTex, stripN;
  // The looks are made ready while the ground is worked out: asked for one by one, then waited for
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), set = (k) => { if (!P[k]) P[k] = mk(...LOOKS[k]); };
  async function ready() { for (const k in LOOKS) { set(k); gl.flush(); await wait(told ? 8 : 30); } for (const k in LOOKS) for (let i = 0; told && i < 200 && !gl.isContextLost() && !gl.getProgramParameter(P[k].p, told.COMPLETION_STATUS_KHR); i++) await wait(12); }
  const data = new Float32Array(MAX * F);
  function noiseTile() { // R: big soft blobs, G: other blobs, B: grain. It repeats with no seam
    const S = 256, a = new Uint8Array(S * S * 4), r = Land.rng(5), lat = [8, 8, 40].map((n) => ({ n, v: Float32Array.from({ length: n * n }, r) }));
    const val = (o, x, y, f) => { const n = o.n * f, i = Math.floor(x * n), j = Math.floor(y * n), u = x * n - i, v = y * n - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), q = (p, w) => o.v[(p % n % o.n) + (w % n % o.n) * o.n]; return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; };
    for (let y = 0, k = 0; y < S; y++) for (let x = 0; x < S; x++, k += 4) { const u = x / S, v = y / S; a[k] = 255 * Math.max(0, Math.min(1, (val(lat[0], u, v, 1) * 0.86 + val(lat[0], u, v, 2) * 0.14 - 0.5) * 1.35 + 0.5)); a[k + 1] = 255 * Math.max(0, Math.min(1, (val(lat[1], u, v, 1) * 0.84 + val(lat[1], u, v, 2) * 0.16 - 0.5) * 1.35 + 0.5)); a[k + 2] = 255 * val(lat[2], u, v, 1); a[k + 3] = 255; }
    return a;
  }
  let noise = null, pages = 0;
  // The album grows page by page: a new one with the old one copied in it
  function page(more = 1) {
    const T = gl.TEXTURE_2D_ARRAY, old = atlas, had = pages; pages += more; atlas = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, atlas); gl.texStorage3D(T, 5, gl.RGBA8, SIZE, SIZE, pages);
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (!had) return; const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f);
    for (let i = 0; i < had; i++) for (let l = 0; l < 5; l++) { gl.framebufferTextureLayer(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, old, l, i); gl.copyTexSubImage3D(T, l, 0, 0, i, 0, 0, SIZE >> l, SIZE >> l); }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteTexture(old);
  }
  // A little at a time: nap() lets the phone move meanwhile
  async function ground(land, nap) {
    built = land; for (const k in LOOKS) set(k); await nap(); for (const k in P) if (!P[k].u) P[k] = made(P[k]); await nap();
    const half = new Float32Array(built.H);
    tex(1, gl.TEXTURE_2D, NX, NZ, gl.R16F, gl.RED, gl.FLOAT, half);
    tex(2, gl.TEXTURE_2D, NX, NZ, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, built.NRM);
    tex(3, gl.TEXTURE_2D, NX, NZ, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, built.M);
    tintTex = tex(4, gl.TEXTURE_2D, NX, NZ, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null);
    tex(5, gl.TEXTURE_2D, 256, 256, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, noise || noiseTile(), gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT); gl.generateMipmap(gl.TEXTURE_2D); await nap();
    // the land's net: only where there is land, in tiles of 32 × 32 squares, so that only the tiles on the screen are drawn; and once more twice as coarse, for the whole island from high up
    const v = new Float32Array(NX * NZ * 3), idx = new Uint32Array(NX * NZ * 8), H = built.H; let at = 0;
    for (let j = 0, i = 0; j < NZ; j++) for (let k = 0; k < NX; k++, i++) { v[i * 3] = X0 + k * STEP; v[i * 3 + 1] = H[i]; v[i * 3 + 2] = Z0 + j * STEP; }
    nets = [1, 2].map((q) => { const rows = []; for (let J = 0; J < NZ; J += TILE) { const row = []; for (let K = 0; K < NX; K += TILE) { const from = at;
      for (let j = J; j < J + TILE && j + q < NZ; j += q) for (let k = K; k < K + TILE && k + q < NX; k += q) { const a = j * NX + k, d = q * NX; if (Math.max(H[a], H[a + q], H[a + d], H[a + d + q]) < -0.05) continue; idx[at] = a; idx[at + 1] = idx[at + 4] = a + d; idx[at + 2] = idx[at + 3] = a + q; idx[at + 5] = a + d + q; at += 6; }
      row.push([from, at]); } rows.push(row); } return rows; }); await nap();
    const steep = (J, K) => { for (let j = J; j < Math.min(NZ, J + TILE); j += 2) for (let k = K; k < Math.min(NX, K + TILE); k += 2) { const i = (j * NX + k) * 4, a = built.NRM[i] - 127.5, b = built.NRM[i + 1] - 127.5; if (a * a + b * b > 2300 && H[j * NX + k] > 0.2) return true; } return false; };   // only a hill has a line round it
    tiles = nets[0].map((row, j) => row.map((r, k) => ({ x: X0 + k * SIDE, z: Z0 + j * SIDE, hill: steep(j * TILE, k * TILE), base: null, fine: null, was: null, mix: 1, seen: 0, a: r[0], b: r[1] }))); await nap();
    const buf = (t, d, u) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, u || gl.STATIC_DRAW); return b; };
    landVao = gl.createVertexArray(); gl.bindVertexArray(landVao); buf(gl.ARRAY_BUFFER, v); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); buf(gl.ELEMENT_ARRAY_BUFFER, idx.subarray(0, at));
    if (built.rails) { const R = built.rails, a = [], n = R.length; let len = 0;
      for (let i = 0; i <= n; i++) { const c = R[i % n], b = R[(i + 1) % n], z = R[(i + n - 1) % n], dx = b[0] - z[0], dz = b[2] - z[2], q = 0.86 / (Math.hypot(dx, dz) || 1); for (const s of [-1, 1]) { const x = c[0] - dz * q * s, w = c[2] + dx * q * s; a.push(x, Math.max(c[1], built.height(x, w)) + 0.05, w, len, s); } len += Math.hypot(b[0] - c[0], b[2] - c[2]); }
      railVao = gl.createVertexArray(); gl.bindVertexArray(railVao); buf(gl.ARRAY_BUFFER, new Float32Array(a)); for (const [k, c, o] of [[0, 3, 0], [1, 2, 12]]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, c, gl.FLOAT, false, 20, o); } railN = a.length / 5; }
    const grid = (nx, nz) => { const a = [], q = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) a.push(i / nx, j / nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; q.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); } return [new Float32Array(a), new Uint16Array(q)]; };
    const flat = (nx, nz) => { const o = gl.createVertexArray(), [a, q] = grid(nx, nz); gl.bindVertexArray(o); buf(gl.ARRAY_BUFFER, a); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); buf(gl.ELEMENT_ARRAY_BUFFER, q); return [o, q.length]; };
    [seaVao, seaCount] = flat(1, 60); [skyVao] = flat(1, 1);
    inst = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    const many = (vao) => { gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, inst); let o = 0; [4, 4, 4, 4, 4, 2].forEach((n, i) => { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, n, gl.FLOAT, false, F * 4, o); gl.vertexAttribDivisor(i + 1, 1); o += n * 4; }); };
    [sprVao] = flat(1, 1); many(sprVao); [shdVao, stripN] = flat(1, 5); many(shdVao);
    gl.bindVertexArray(null); await nap(); await still(nap);
  }
  page(opt.care ? LAYERS : low ? 1 : 2);   // what everybody needs: to grow is to copy, and that is a stop

  // ---------- The album of drawings ----------
  // add([{ id, svg, w, h, px }]) → Promise: draws them all at once in one picture and keeps where each one is (art). A drawing that
  // changes keeps its place; drop(id) leaves its place free for another one of the same size.
  const art = opt.art || {}, album = opt.album || new Map(), free = [], shelves = []; let layer = 0, cy = 0;   // shelves: where there is still room: the end of a row, and under what is shorter than its row
  const GAP = 8, NS = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"';
  async function sheet(place, L0, top, wide, hgt, left = 0) {
    const c = document.createElement('canvas'); c.width = wide; c.height = hgt; const g = c.getContext('2d', { willReadFrequently: !!opt.care });
    const src = `<svg ${NS} width="${wide}" height="${hgt}" viewBox="0 0 ${wide} ${hgt}">${place.map((q) => q.svg.replace(/^\s*<svg/, `<svg x="${q.x - left}" y="${q.y - top}" width="${q.w}" height="${q.h}"`)).join('')}</svg>`;
    const im = new Image(); im.decoding = 'async'; im.src = 'data:image/svg+xml,' + src.replace(/[%#\n]/g, encodeURIComponent);   // a blob's address makes the page wait for the browser
    try { await im.decode(); } catch (e) { // one drawing that is not strict XML would spoil the whole sheet: then one by one, and that one read as a page reads it
      if (place.length > 1) { for (const q of place) await sheet([q], L0, Math.max(0, q.y - 4), Math.min(SIZE, q.w + 8), Math.min(SIZE - Math.max(0, q.y - 4), q.h + 8), Math.max(0, q.x - 4)); } else if (place[0] && !place[0].again) { const el = new DOMParser().parseFromString(place[0].svg, 'text/html').querySelector('svg'); if (el) await sheet([{ ...place[0], again: true, svg: new XMLSerializer().serializeToString(el) }], L0, top, wide, hgt, left); } else console.warn('album', place[0] && place[0].id, e.message); return;
    }
    for (const q of place) if (q.gold) { const a = [q.x - left - 4, q.y - top - 4, q.w + 8, q.h + 8]; g.save(); g.shadowColor = '#ffc21a'; for (let i = 0; i < 3; i++) { g.shadowBlur = 5; g.drawImage(im, ...a, ...a); } g.restore(); }
    g.drawImage(im, 0, 0);
    upload(c, L0, top, left); c.width = c.height = 0; await wait(0);   // the paper is given back at once, not when somebody comes to tidy up
  }
  async function add(list) {
    const place = [], again = [], ends = new Map(), todo = list.map((q) => ({ ...q, pw: Math.ceil(q.w * q.px * SHARP), ph: Math.ceil(q.h * q.px * SHARP) })).sort((a, b) => b.ph - a.ph);
    let x = GAP, y = cy + GAP, row = 0;
    const flush = async () => { if (!place.length) return; const top = Math.max(0, place[0].y - GAP), hgt = Math.min(SIZE, Math.ceil(y + row + GAP)) - top; cy = y + row; await sheet(place.splice(0), layer, top, SIZE, hgt); };
    const keep = (q, spot) => { art[q.id] = Object.assign(art[q.id] || {}, { u0: spot.x / SIZE, v0: spot.y / SIZE, u1: (spot.x + q.pw) / SIZE, v1: (spot.y + q.ph) / SIZE, layer: spot.layer, w: q.w, h: q.h, spot }); album.set(q.id, { id: q.id, svg: q.svg, w: q.w, h: q.h, px: q.px, gold: q.gold }); };
    const shut = () => { if (row && x < SIZE - 60) shelves.push({ layer, y, h: row, x }); };
    const under = [], left = (l, x, y, h, w, full) => { if (full - h - GAP > 44 && w > 44) under.push({ layer: l, x, y: y + h + GAP, h: full - h - GAP, end: x + w + GAP }); };
    for (const q of todo) {
      const w = q.pw, h = q.ph, same = art[q.id] && art[q.id].on === gl && art[q.id].spot, k = same && same.w === w && same.h === h ? -2 : free.findIndex((f) => f.w === w && f.h === h);
      if (k !== -1) { const spot = k === -2 ? same : free.splice(k, 1)[0]; if (k !== -2 && same) free.push(same); keep(q, spot); art[q.id].on = gl; again.push([q, spot]); continue; }
      const end = shelves.filter((r) => r.h >= h && (q.any || r.h < h * 1.7) && r.x + w + GAP <= (r.end || SIZE)).sort((a, b) => a.h - b.h)[0];
      if (end) { if (same) free.push(same); keep(q, { x: end.x, y: end.y, w, h, layer: end.layer }); art[q.id].on = gl; if (!ends.has(end)) ends.set(end, []); ends.get(end).push({ id: q.id, svg: q.svg, x: end.x, y: end.y, w, h, gold: q.gold }); left(end.layer, end.x, end.y, h, w, end.h); end.x += w + GAP; continue; }
      if (x + w + GAP > SIZE) { shut(); if (y + row - (place[0] || { y }).y > 200) await flush(); x = GAP; y += row + GAP; row = 0; }
      // the next page takes what is left at the foot of this one as one more row; and with no page left: any row where it fits, or else smaller
      if (y + h + GAP > SIZE) { if (layer + 1 >= LAYERS) { if (!q.any) { shelves.push(...under.splice(0)); todo.push({ ...q, any: 1 }); } else if (h > 60) todo.push({ ...q, pw: Math.ceil(w * 0.7), ph: Math.ceil(h * 0.7) }); else console.warn('The album is full', q.id); continue; } shut(); await flush(); if (!row && SIZE - y > 60) shelves.push({ layer, y, h: SIZE - GAP - y, x: GAP }); layer++; cy = 0; x = GAP; y = GAP; row = 0; }
      if (same) free.push(same);
      place.push({ id: q.id, svg: q.svg, x, y, w, h, gold: q.gold }); keep(q, { x, y, w, h, layer }); art[q.id].on = gl;
      x += w + GAP; row = Math.max(row, h); left(layer, x - w - GAP, y, h, w, row);
    }
    shut(); shelves.push(...under); await flush();
    for (const [r, list] of ends) { const x0 = list[0].x - 4, z = list[list.length - 1]; await sheet(list, r.layer, r.y - 4, Math.min(SIZE - x0, z.x + z.w + 4 - x0), Math.min(SIZE - r.y + 4, r.h + 8), x0); }
    for (const [q, f] of again) await sheet([{ id: q.id, svg: q.svg, x: f.x, y: f.y, w: f.w, h: f.h, gold: q.gold }], f.layer, Math.max(0, f.y - 4), Math.min(SIZE - Math.max(0, f.x - 4), f.w + 8), Math.min(SIZE - Math.max(0, f.y - 4), f.h + 8), Math.max(0, f.x - 4));
    return { layer, used: cy };
  }
  function drop(id) { const a = art[id]; if (a && a.on === gl) free.push(a.spot); delete art[id]; album.delete(id); }
  // A canvas goes to its page without leaving the card, and its smaller copies are made for that piece only (docs/WORLD.md, "The album")
  function upload(c, L0, top, left = 0) {
    if (gl.isContextLost()) return; while (L0 >= pages) page(); const T2 = gl.TEXTURE_2D, T3 = gl.TEXTURE_2D_ARRAY, FB = gl.READ_FRAMEBUFFER, B = 16, x0 = Math.floor(left / B) * B, y0 = Math.floor(top / B) * B, w = Math.min(SIZE, Math.ceil((left + c.width) / B) * B) - x0, h = Math.min(SIZE, Math.ceil((top + c.height) / B) * B) - y0;
    if (opt.care) { byHand(c, L0, top, left, x0, y0, w, h); return; }
    const flat = gl.createTexture(), tile = gl.createTexture(), f = gl.createFramebuffer(), from = (t, l) => gl.framebufferTexture2D(FB, gl.COLOR_ATTACHMENT0, T2, t, l);
    gl.activeTexture(gl.TEXTURE6); gl.bindTexture(T3, atlas); gl.bindTexture(T2, flat); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(T2, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.bindFramebuffer(FB, f); from(flat, 0); gl.copyTexSubImage3D(T3, 0, left, top, L0, 0, 0, c.width, c.height);
    gl.bindTexture(T2, tile); gl.texStorage2D(T2, 5, gl.RGBA8, w, h); gl.framebufferTextureLayer(FB, gl.COLOR_ATTACHMENT0, atlas, 0, L0); gl.copyTexSubImage2D(T2, 0, 0, 0, x0, y0, w, h); gl.generateMipmap(T2);
    for (let l = 1; l < 5; l++) { from(tile, l); gl.copyTexSubImage3D(T3, l, x0 >> l, y0 >> l, L0, 0, 0, w >> l, h >> l); }
    gl.bindFramebuffer(FB, null); gl.deleteFramebuffer(f); gl.deleteTexture(flat); gl.deleteTexture(tile); gl.activeTexture(gl.TEXTURE0);
  }
  // With care. The smaller copies are kept here (papers), with what stands next to each drawing
  const papers = [];
  function byHand(c, L0, top, left, x0, y0, w, h) {
    const T3 = gl.TEXTURE_2D_ARRAY, set = papers[L0] = papers[L0] || [1, 2, 3, 4].map((l) => { const k = document.createElement('canvas'); k.width = k.height = SIZE >> l; return k.getContext('2d', { willReadFrequently: true }); }), up = (g, l, sx, sy, x, y, n, m) => { const d = new Uint8Array(g.getImageData(sx, sy, n, m).data.buffer); for (let i = 3; i < d.length; i += 4) { const a = d[i]; if (a && a < 255) for (let j = i - 3; j < i; j++) d[j] = (d[j] * a + 127) / 255; } gl.texSubImage3D(T3, l, x, y, L0, n, m, 1, gl.RGBA, gl.UNSIGNED_BYTE, d); };
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T3, atlas); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); up(c.getContext('2d'), 0, 0, 0, left, top, c.width, c.height);
    set.forEach((g, i) => { const l = i + 1, at = [x0 >> l, y0 >> l, w >> l, h >> l], a = i ? at : [left / 2, top / 2, c.width / 2, c.height / 2]; g.clearRect(...a); if (i) g.drawImage(set[i - 1].canvas, x0 >> i, y0 >> i, w >> i, h >> i, ...at); else g.drawImage(c, ...a); up(g, l, at[0], at[1], ...at); });
  }
  function tint(t) { ver++; gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tintTex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NX, NZ, gl.RGBA, gl.UNSIGNED_BYTE, t); }

  // ---------- The ground, painted once ----------
  // Every tile of the net has a texture of the ground from above (the colour, and in alpha how much sun it gets): a small one always (base), and
  // while she is near a finer one (fine), as fine as it is seen. They are painted in pieces, a few in each picture, and come in softly. When the season
  // or the sun change they are painted again in the same way. What is not seen for longest gives its place to the others (ROOM bytes).
  const SIDE = TILE * STEP, BASE = 128, EDGE = 4, SIZES = [BASE, 256, 512, 1024], SEE = { 128: [0, 0, 0.8], 256: [0.4, 0, 0.9], 512: [0.75, 0.3, 1.2], 1024: [1, 1, 2.4] }, ROOM = (opt.level === 3 ? 80 : 46) * 1e6, PIECE = 256, spare = {}, fb = gl.createFramebuffer();
  let tiles = [], turn = 0, held = 0, job = null, ver = 0, wasTone = '', sunAt = [0, 0, 0];
  const bytes = (n) => n * n * 5.4, onto = (t) => { gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); };
  function leaf(n) {
    if (spare[n] && spare[n].length) return spare[n].pop(); held += bytes(n); const T = gl.TEXTURE_2D, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(T, t); gl.texStorage2D(T, Math.log2(n) - 2, gl.RGBA8, n, n);
    gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (sharper) gl.texParameterf(T, sharper.TEXTURE_MAX_ANISOTROPY_EXT, low ? 2 : 4); return t;
  }
  const free1 = (q) => { if (q) (spare[q.n] = spare[q.n] || []).push(q.tex); };
  function thrift() { // more than its share: the leaves nobody uses, and then those of the tiles that were seen longest ago
    for (const n of SIZES) while (held > ROOM && spare[n] && spare[n].length) { gl.deleteTexture(spare[n].pop()); held -= bytes(n); }
    while (held > ROOM) { let old = null; for (const row of tiles) for (const t of row) if (t.fine && t.seen < turn - 1 && !(job && job.t === t) && (!old || t.seen < old.seen)) old = t; if (!old) return; gl.deleteTexture(old.fine.tex); held -= bytes(old.fine.n); old.fine = null; }
  }
  // one piece of a leaf: the whole of a small one
  function paintLeaf(q, L, y0, y1, x0, x1) {
    const n = q.n, u = use(P.earth, L), one = SIDE / (n - EDGE * 2); onto(q.tex); gl.viewport(0, 0, n, n); gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, x1 - x0, y1 - y0);
    gl.uniform3fv(u.uSun, q.sun); gl.uniform1f(u.uSnow, L.snow); gl.uniform1f(u.uBloom, L.bloom || 0); gl.uniform3fv(u.uGrass, L.grass); gl.uniform3f(u.uAt, q.x - one * EDGE, q.z - one * EDGE, one * n); gl.uniform3fv(u.uSee, SEE[n]);
    gl.bindVertexArray(skyVao); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); gl.disable(gl.SCISSOR_TEST);
  }
  const small = (q) => { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, q.tex); gl.generateMipmap(gl.TEXTURE_2D); };
  const begin1 = (t, n, L) => ({ n, tex: leaf(n), x: t.x, z: t.z, sun: L.sun, ver }), old1 = (q, L) => q.ver !== ver || Math.hypot(q.sun[0] - L.sun[0], q.sun[1] - L.sun[1], q.sun[2] - L.sun[2]) > 0.05;
  function hang(t, q) { const had = t.fine || t.base; if (t.was) free1(t.was); t.was = null; if (q.n === BASE) { if (t.fine) free1(t.base); else t.was = t.base; t.base = q; } else { t.was = had === t.base ? { ...had, keep: 1 } : had; t.fine = q; } t.mix = t.was ? 0 : 1; }
  const settle1 = (t) => { if (t.was && !t.was.keep) free1(t.was); t.was = null; t.mix = 1; };
  // seen: the tiles of this picture, each with how many dots it covers across (want). dots: how many may be painted now
  function bake(seen, L, dots, dt) {
    const tone = [L.snow, L.bloom, ...L.grass].join(); if (tone !== wasTone) { wasTone = tone; ver++; } gl.disable(gl.DEPTH_TEST); turn++; let done = false;
    for (const t of seen) { t.seen = turn; if (!t.base) { const q = begin1(t, BASE, L); paintLeaf(q, L, 0, BASE, 0, BASE); small(q); t.base = q; done = true; } if (t.was) { t.mix += dt / 0.35; if (t.mix >= 1) settle1(t); } }
    if (job && (job.t.seen !== turn || job.q.n > job.t.want * 2 || job.q.ver !== ver)) { free1(job.q); job = null; }
    while (dots > 0) {
      if (!job) {
        let best = null, most = 0; for (const t of seen) { if (held > ROOM) t.want = Math.min(t.want, 512); if (t.was) continue; const has = t.fine || t.base, k = t.want > has.n ? t.want / has.n + t.want / 4096 : old1(has, L) ? 1 + t.want / 4096 : 0; if (k > most) { most = k; best = t; } }
        if (!best) for (const t of seen) if (!best && t.fine && old1(t.base, L)) { best = t; best.low = true; }
        if (!best) break; const has = best.fine || best.base, n = best.low ? BASE : Math.max(best.want, best.fine ? BASE * 2 : BASE); best.low = false; job = { t: best, q: begin1(best, n, L), at: 0 };
      }
      const { t, q } = job, side = Math.ceil(q.n / PIECE), i = job.at++, p = Math.min(PIECE, q.n), x = (i % side) * p, y = Math.floor(i / side) * p; paintLeaf(q, L, y, y + p, x, x + p); dots -= p * p; done = true;
      if (job.at >= side * side) { small(q); hang(t, q); job = null; thrift(); }
    }
    gl.enable(gl.DEPTH_TEST); if (done) gl.bindFramebuffer(gl.FRAMEBUFFER, null); return done;
  }
  const flat1 = (unit, w, h, q, wrap) => { const t = tex(unit, gl.TEXTURE_2D, w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, wrap && gl.LINEAR_MIPMAP_LINEAR, wrap); onto(t); gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(skyVao); use(q, { time: 0, night: 0 }); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); if (wrap) { gl.activeTexture(gl.TEXTURE0 + unit); gl.generateMipmap(gl.TEXTURE_2D); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); };
  async function still(nap) { const n = low ? 512 : 1024; flat1(7, W * 4, D * 4, P.still); await done1(); await nap(); flat1(8, n, n, P.surf, gl.REPEAT); await done1(); }
  // Behind the clouds the card gets one thing at a time: it paints them too
  let gate = null; const free2 = () => { if (!gate) return true; if (gl.isContextLost()) { gate = null; return true; } const s = gl.clientWaitSync(gate, 0, 0); if (s === gl.TIMEOUT_EXPIRED) return false; gl.deleteSync(gate); gate = null; return true; };
  const shut2 = () => { if (!gate) { gate = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } }, done1 = async () => { shut2(); for (let i = 0; i < 100 && !free2(); i++) await wait(8); };
  // The ground of the whole land, small, so that no trip finds a bare tile: a few in each picture; how many are left
  function lay(L, most) { let left = 0; gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); for (const row of tiles) for (const t of row) if (t.a !== t.b && !t.base) { if (most-- > 0) { const q = begin1(t, BASE, L); paintLeaf(q, L, 0, BASE, 0, BASE); small(q); t.base = q; } else left++; } gl.enable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return left; }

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
  const T = { land: 0, spr: 0, n: 0, left: 1 }; let n = 0;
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
    if (u.uSun && L.sun) gl.uniform3fv(u.uSun, L.sun); if (u.uLight && L.sun) gl.uniform3fv(u.uLight, L.light); if (u.uShade && L.sun) gl.uniform3fv(u.uShade, L.shade); if (u.uFog && L.sun) gl.uniform3fv(u.uFog, L.fog);
    if (u.uH) gl.uniform1i(u.uH, 1); if (u.uN) gl.uniform1i(u.uN, 2); if (u.uM) gl.uniform1i(u.uM, 3); if (u.uG) gl.uniform1i(u.uG, 4); if (u.uZ1) gl.uniform1i(u.uZ1, 5); if (u.uA) gl.uniform1i(u.uA, 0); if (u.uStill) { gl.uniform1i(u.uStill, 7); gl.uniform1i(u.uSurf, 8); } if (u.uT0) gl.uniform1i(u.uT0, 9); if (u.uT1) gl.uniform1i(u.uT1, 10);
    if (u.uRes) gl.uniform2f(u.uRes, canvas.width, canvas.height); if (u.uWind) gl.uniform2f(u.uWind, L.wind, 0);
    return u;
  };
  // the window that goes with the submarine is another sea: its own lines come late, with the submarine (toys-art.js)
  let diver = null; const dive = () => { if (P.dive || !window.DIVE || !built) return P.dive; if (!diver) { diver = mk(SEA_V, SEA_F.replace('//DIVE', window.DIVE).replace('//DOWN', 'col = bottom(col, n);')); gl.flush(); if (told) return null; } return !told || gl.getProgramParameter(diver.p, told.COMPLETION_STATUS_KHR) ? (P.dive = made(diver)) : null; };
  function draw(L) {
    let u;
    // the tiles of land that can be seen, the nearest first (what they hide is then not painted)
    const near = toLand(cam.w / 2, cam.h * 1.02), far = toLand(cam.w / 2, 0), z1 = near ? near.z + 6 : 96, z0 = far ? far.z - 34 : -96, big = S[1] * canvas.height * 0.5, rough = big / cam.dist < 9 ? 1 : 0, net = nets[rough], seen = [], runs = [], edge = nets[low ? 1 : rough];
    for (let j = net.length - 1; j >= 0; j--) { const zt = Z0 + j * SIDE; if (zt > z1 || zt + SIDE < z0) continue; const deep = Math.max(4, C[1] * U[1] + (C[2] - zt) * U[0]), wide = deep / S[0] + 4, want = (big / Math.max(cam.dist * 0.6, deep - SIDE * U[0])) * SIDE * 0.72; let run = null;
      net[j].forEach(([a, b], k) => { const x = X0 + k * SIDE; if (a === b) return; if (x > C[0] + wide || x + SIDE < C[0] - wide) { run = null; return; } const t = tiles[j][k], [c, d] = edge[j][k]; t.want = SIZES.find((n) => n >= want) || 1024; t.a = a; t.b = b; seen.push(t); if (!t.hill) run = null; else if (run && run[1] === c) run[1] = d; else runs.push((run = [c, d])); }); }
    gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); const since = Math.min(0.1, Math.max(0.001, L.time - (T.at || 0))); T.at = L.time;
    if (L.hid) { // nobody sees it yet: only the ground is painted, as quick as the card can without stopping the clouds
      T.fine = 99; if (!free2()) return; const poor = () => seen.filter((t) => t.was || (t.fine || t.base || { n: 0 }).n < Math.min(t.want, 256)).length, n = poor() ? 256 : 512; for (const t of seen) t.want = Math.min(t.want, n); if (!bake(seen, L, 2 * 65536, 9)) lay(L, 6); T.fine = poor(); shut2(); T.n++; return; }
    if (!bake(seen, L, L.dots || (low ? 1 : 2) * 65536, since) && T.left) T.left = lay(L, 1);
    gl.viewport(0, 0, canvas.width, canvas.height); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    gl.bindVertexArray(landVao); u = use(P.land, L);
    for (const t of seen) { const q = t.fine || t.base, w = t.was, k = (q.n - EDGE * 2) / q.n / SIDE, h = SIDE / 2, m = w ? (w.n - EDGE * 2) / w.n / SIDE : k; gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, q.tex); if (w) { gl.activeTexture(gl.TEXTURE10); gl.bindTexture(gl.TEXTURE_2D, w.tex); } gl.uniform4f(u.uTile, t.x + h, t.z + h, k, m); gl.uniform1f(u.uMix, t.mix); gl.drawElements(gl.TRIANGLES, t.b - t.a, gl.UNSIGNED_INT, t.a * 4); }
    u = use(P.ink, L); gl.uniform1f(u.uInk, (L.ink || 1.5) * 2 / cam.h); for (const [a, b] of runs) gl.drawElements(gl.TRIANGLES, b - a, gl.UNSIGNED_INT, a * 4);
    if (railN && L.rails > 0) { gl.bindVertexArray(railVao); u = use(P.rail, L); gl.uniform1f(u.uDone, L.rails); gl.drawArrays(gl.TRIANGLE_STRIP, 0, railN); }
    T.land = seen.reduce((n, t) => n + t.b - t.a, 0) / 3; T.fine = seen.filter((t) => t.want > (t.fine || t.base).n || t.was).length;
    gl.bindVertexArray(seaVao); u = use(L.dive && dive() ? P.dive : P.sea, L); const wide = cam.dist * 3 + 120; gl.uniform2f(u.uSeaX, cam.x - wide, cam.x + wide); gl.uniform2f(u.uSeaZ, Math.min(200, cam.z + cam.dist * 1.2 + 30), cam.z - cam.dist * 5 - 160); gl.uniform3fv(u.uSea0, L.sea[0]); gl.uniform3fv(u.uSea1, L.sea[1]); gl.uniform3fv(u.uSea2, L.sea[2]); gl.uniform1f(u.uGlit, L.glitter); if (u.uDive) gl.uniform3f(u.uDive, ...(L.dive || [0, 0, 0])); gl.drawElements(gl.TRIANGLES, seaCount, gl.UNSIGNED_SHORT, 0);
    gl.bindVertexArray(skyVao); u = use(P.sky, L); gl.uniform3fv(u.uTop, L.top); gl.uniform3fv(u.uLow, L.low); gl.uniform1f(u.uHor, L.horizon); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
    // the drawings: shadows first (each spot darkens only once), then themselves from the back to the front
    gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * F);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (L.dark[3] > 0.02) { gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.bindVertexArray(shdVao); u = use(P.shd, L); gl.uniform2f(u.uCast, L.cast[0], L.cast[1]); gl.uniform4fv(u.uDark, L.dark); gl.drawElementsInstanced(gl.TRIANGLES, stripN, gl.UNSIGNED_SHORT, 0, n); gl.disable(gl.STENCIL_TEST); }
    gl.bindVertexArray(sprVao); use(P.spr, L); gl.drawElementsInstanced(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0, n);
    gl.depthMask(true); gl.bindVertexArray(null); T.spr = n; T.n++;
  }
  return { gl, low, dive, sharp: low ? 1 : SHARP, ground, ready, grain() { noise = noiseTile(); }, get pages() { return pages; }, get held() { return held; }, add, drop, art, album, tint, cam, aim, eye: () => C, toScreen, toLand, begin, put, sky, draw, GLOW, BEAM, BOW, T };
};
// …and how its canvas is asked for: map.js looks at what the phone has with the same one, so that the first is not thrown away
Painter.how = (low, keep) => ({ alpha: false, antialias: !low, stencil: true, powerPreference: 'low-power', preserveDrawingBuffer: !!keep });
