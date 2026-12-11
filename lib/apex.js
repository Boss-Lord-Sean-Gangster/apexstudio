/* =========================================================
   APEX STUDIO — lib/apex.js
   Hero: WebGL liquid cursor reveal (driver-base -> driver-helmet)
   Page: GSAP + ScrollTrigger + Lenis
   initApex() is called once from components/Experience.jsx and
   returns a cleanup function (React unmount / Strict Mode / HMR).
   ========================================================= */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/* ---------------------------------------------------------
   TUNABLES — change the feel of the site here
   --------------------------------------------------------- */
const CONFIG = {
  // images (both 2752x1536, pixel-aligned)
  baseSrc: "/driver-base.jpg",
  helmetSrc: "/driver-helmet.jpg",
  matteSrc: "/driver-matte.png",   // R = backdrop of base, G = backdrop of helmet (lets the CSS blob show through)
  imgW: 2752,
  imgH: 1536,

  // liquid reveal
  trailLength: 24,           // points in the trail (max 24, shader array size)
  blobRadius: 0.16,          // head radius as a fraction of viewport height (desktop)
  blobRadiusMaxW: 0.30,      // ...but never more than this fraction of viewport width (phones)
  smoothing: 0.12,           // lerp per frame toward the pointer (lower = more liquid lag)
  mergeK: 0.08,              // smooth-min strength, fraction of viewport height
  noiseScale: 3.0,           // simplex noise scale for the wobbly edge
  noiseAmp: 0.022,           // edge wobble, fraction of viewport height
  noiseSpeed: 0.12,
  edgeSoftness: 6,           // px soft edge of the mask
  refraction: 0.015,         // UV offset along the SDF gradient inside the blob
  chroma: 1.5,               // px chromatic split on the rim
  specular: 0.45,            // rim highlight strength
  speedGrow: 0.35,           // blob grows up to 1 + this with pointer speed
  idleStop: 250,             // ms without movement before the blob starts closing
  closeTime: 0.7,            // s to shrink to zero
  openTime: 0.3,             // s to reopen

  // framing
  headlineLine: 0.41,        // headline centre, as a fraction of image height from the top (eyes/nose)
  faceCentre: 0.36,          // centre of the face (start point of the blob)
  mobileZoom: 3.0,           // on portrait screens the image is this many viewport widths wide (max)
  maxDpr: 2,

  // colours
  colors: { bg: "#EFEAE2", ink: "#0E0E0E", muted: "#6B6760", red: "#D7261E" },

  // speed band and footer
  gaugeMax: 360,             // km/h at the end of the dial
  gaugeTop: 312,             // km/h the needle sweeps to
  lapSeconds: 84.612,        // lap time shown by the footer timer (one car lap = 9s of animation)

  // footer clock
  studioTimeZone: "Asia/Kolkata",
};

/* ---------------------------------------------------------
   Helpers
   --------------------------------------------------------- */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const hexToRGB = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

export function initApex() {
let disposed = false;
const ac = new AbortController();
const signal = ac.signal;
const cleanups = [];
const cssVar = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
const SANS = cssVar("--font-inter-tight", '"Inter Tight"');
const SERIF = cssVar("--font-instrument-serif", '"Instrument Serif"');

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
const hasGSAP = true;

document.body.classList.add("is-loading");
if (canHover) document.documentElement.classList.add("has-cursor");

/* ---------------------------------------------------------
   Smooth scroll (Lenis) wired into ScrollTrigger
   --------------------------------------------------------- */
let lenis = null;
if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
if (!reduceMotion) {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  const lenisRaf = (t) => lenis.raf(t * 1000);
  gsap.ticker.add(lenisRaf);
  cleanups.push(() => { gsap.ticker.remove(lenisRaf); lenis.destroy(); });
  // (default lagSmoothing keeps long frames from skipping the intro)
  lenis.stop(); // until the loader is done
}
const scrollToEl = (target) => {
  const el = typeof target === "string" ? (target === "#top" ? document.body : $(target)) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el === document.body ? 0 : el, { duration: 1.4 });
  else el === document.body ? window.scrollTo({ top: 0, behavior: "smooth" }) : el.scrollIntoView({ behavior: "smooth" });
};

/* =========================================================
   LOADER — counts 0-100 while the photos download
   ========================================================= */
function loadWithProgress(urls, onProgress) {
  const loaded = new Array(urls.length).fill(0);
  const totals = new Array(urls.length).fill(0);
  const report = () => {
    const t = totals.reduce((a, b) => a + b, 0);
    const l = loaded.reduce((a, b) => a + b, 0);
    onProgress(t ? l / t : 0);
  };
  return Promise.all(urls.map((url, i) => new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url);
    xhr.responseType = "blob";
    xhr.onprogress = (e) => { if (e.lengthComputable) { totals[i] = e.total; loaded[i] = e.loaded; report(); } };
    const fallback = () => { const img = new Image(); img.onload = img.onerror = () => resolve(img); img.src = url; };
    xhr.onload = () => {
      if (xhr.status >= 400 || !xhr.response) return fallback();
      totals[i] = totals[i] || xhr.response.size; loaded[i] = totals[i]; report();
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = fallback;
      img.src = URL.createObjectURL(xhr.response);
    };
    xhr.onerror = fallback; // e.g. file:// — still load the image
    xhr.send();
  })));
}

async function runLoader() {
  const num = $("#loader-num"), bar = $("#loader-bar"), lights = $$(".light");
  let shown = 0, target = 0, raf;
  const tick = () => {
    shown = lerp(shown, target, 0.12);
    if (target >= 1 && shown > 0.995) shown = 1;
    num.textContent = Math.round(shown * 100);
    bar.style.width = shown * 100 + "%";
    lights.forEach((l, i) => l.classList.toggle("is-on", shown >= (i + 1) / 5 - 0.001));
    if (shown < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  const fonts = document.fonts ? Promise.race([
    Promise.all([
      document.fonts.load(`500 100px ${SANS}`).catch(() => {}),
      document.fonts.load(`italic 400 100px ${SERIF}`).catch(() => {}),
    ]),
    new Promise((r) => setTimeout(r, 2500)),
  ]) : Promise.resolve();

  const [imgs] = await Promise.all([
    loadWithProgress([CONFIG.baseSrc, CONFIG.helmetSrc, CONFIG.matteSrc], (p) => { target = Math.max(target, p * 0.98); }),
    fonts,
  ]);
  target = 1;
  await new Promise((r) => { const w = () => (shown >= 1 ? r() : requestAnimationFrame(w)); w(); });
  cancelAnimationFrame(raf);
  return imgs;
}

/* =========================================================
   HERO — WebGL liquid reveal
   ========================================================= */
const VERT = `
attribute vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
#define N 24
uniform sampler2D uBase, uHelmet, uMatte, uText;
uniform vec2  uRes;          // canvas size, device px
uniform vec4  uImg;          // image rect: x, y (from bottom), w, h — device px
uniform vec3  uTrail[N];     // x, y (device px, y up), radius (device px)
uniform float uTime, uK, uNoiseScale, uNoiseAmp, uNoiseSpeed, uSoft, uRefract, uChroma, uSpec, uDpr;
uniform float uTextAlpha, uTextShift, uHasBlob;
uniform vec3  uBound;        // bounding circle of the whole blob (skip work outside it)
uniform vec3  uInk;

// --- 2D simplex noise (Ashima Arts, MIT) ---
vec3 permute(vec3 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m; m = m*m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float smin(float a, float b, float k){
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// signed distance to the merged trail (negative = inside)
float field(vec2 p){
  float d = 1e5;
  for (int i = 0; i < N; i++) {
    vec3 t = uTrail[i];
    if (t.z < 0.5) continue;
    d = smin(d, length(p - t.xy) - t.z, uK);
  }
  return d + snoise(p / uRes.y * uNoiseScale + vec2(uTime * uNoiseSpeed, -uTime * uNoiseSpeed * 0.8)) * uNoiseAmp;
}

vec2 toImg(vec2 p){ return (p - uImg.xy) / uImg.zw; }
float inImg(vec2 uv){ return step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0); }

void main(){
  vec2 p = gl_FragCoord.xy;
  vec2 iuv = toImg(p);

  // ---- liquid mask ----
  float d = 1e5;
  vec2 n = vec2(0.0);
  if (uHasBlob > 0.5 && length(p - uBound.xy) < uBound.z) {
    d = field(p);
    if (d < uSoft + 2.0) {                   // only near/inside the blob: gradient for refraction
      float e = 1.5 * uDpr;
      n = normalize(vec2(field(p + vec2(e, 0.0)) - d, field(p + vec2(0.0, e)) - d) + 1e-6);
    }
  }
  float mask = 1.0 - smoothstep(-uSoft * 0.5, uSoft * 0.5, d);
  float rim  = smoothstep(-14.0 * uDpr, 0.0, d) * mask;          // thin band inside the edge
  float lens = smoothstep(-0.10 * uRes.y, 0.0, d) * mask;        // stronger toward the edge

  // ---- base layer ----
  vec3 base = texture2D(uBase, iuv).rgb;
  float baseA = (1.0 - texture2D(uMatte, iuv).r) * inImg(iuv);

  // ---- helmet layer, refracted, with a chromatic rim ----
  vec2 ruv = iuv - n * lens * uRefract;
  vec2 ca = n * rim * uChroma * uDpr / uImg.z;
  vec3 helm = vec3(
    texture2D(uHelmet, ruv + ca).r,
    texture2D(uHelmet, ruv).g,
    texture2D(uHelmet, ruv - ca).b);
  float helmA = (1.0 - texture2D(uMatte, ruv).g) * inImg(ruv);

  vec3 col = mix(base, helm, mask);
  float a = mix(baseA, helmA, mask);
  vec4 outc = vec4(col * a, a);              // premultiplied

  // ---- headline: solid ink outside, glassy + refracted inside ----
  vec2 tp = (p - vec2(0.0, uTextShift)) / uRes;
  float tSolid = texture2D(uText, tp).a;
  vec2 tr = tp - n * lens * uRefract * 1.6;
  vec2 o = vec2(1.5 * uDpr) / uRes;
  float tGlass = 0.25 * (texture2D(uText, tr + vec2(o.x, 0.0)).a + texture2D(uText, tr - vec2(o.x, 0.0)).a
                       + texture2D(uText, tr + vec2(0.0, o.y)).a + texture2D(uText, tr - vec2(0.0, o.y)).a);
  float ta = mix(tSolid, tGlass * 0.65, mask) * uTextAlpha;
  vec3 tcol = mix(uInk, vec3(0.97, 0.96, 0.94), mask);
  outc = vec4(tcol * ta, ta) + outc * (1.0 - ta);

  // ---- specular highlight along the rim ----
  float s = rim * pow(max(dot(n, normalize(vec2(-0.55, 0.85))), 0.0), 4.0) * uSpec;
  outc = vec4(vec3(s), s) + outc * (1.0 - s);

  gl_FragColor = outc;
}`;

function createHero(images) {
  const canvas = $("#hero-canvas");
  const media = $("#hero-media");
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false })
          || canvas.getContext("experimental-webgl");
  if (!gl) return null;

  // --- compile ---
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; }
    return s;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const U = {};
  ["uBase", "uHelmet", "uMatte", "uText", "uRes", "uImg", "uTrail", "uTime", "uK", "uNoiseScale", "uNoiseAmp",
   "uNoiseSpeed", "uSoft", "uRefract", "uChroma", "uSpec", "uDpr", "uTextAlpha", "uTextShift", "uHasBlob", "uInk", "uBound"]
    .forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));

  // --- textures (same sampler settings for both photos = same UVs) ---
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const makeTex = (unit, src) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    return t;
  };
  makeTex(0, images[0]);
  makeTex(1, images[1]);
  makeTex(2, images[2]);
  const textCanvas = document.createElement("canvas");
  const tctx = textCanvas.getContext("2d");
  const textTex = makeTex(3, null);
  gl.uniform1i(U.uBase, 0); gl.uniform1i(U.uHelmet, 1); gl.uniform1i(U.uMatte, 2); gl.uniform1i(U.uText, 3);
  gl.uniform3fv(U.uInk, hexToRGB(CONFIG.colors.ink));

  // --- state ---
  const S = {
    W: 0, H: 0, dpr: 1, cw: 0, ch: 0,
    img: { x: 0, y: 0, w: 0, h: 0 },            // css px, y from bottom
    head: { x: 0, y: 0 }, target: { x: 0, y: 0 },
    trail: [], open: 0, speedScale: 1,
    pointer: { x: 0, y: 0, inside: false, lastMove: -1e9, dragging: false, everMoved: false },
    letters: [], textDirty: true, textShift: 0, textAlpha: 1,
    running: false, visible: true, t0: performance.now(), last: performance.now(),
  };
  const trailArr = new Float32Array(24 * 3);

  // --- layout: object-fit cover, anchored bottom-centre (zoomed-out on portrait) ---
  function layout() {
    S.dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);
    S.cw = canvas.clientWidth; S.ch = canvas.clientHeight;
    S.W = Math.round(S.cw * S.dpr); S.H = Math.round(S.ch * S.dpr);
    canvas.width = S.W; canvas.height = S.H;
    textCanvas.width = S.W; textCanvas.height = S.H;
    gl.viewport(0, 0, S.W, S.H);

    const a = CONFIG.imgW / CONFIG.imgH, r = S.cw / S.ch;
    let w = r >= a ? S.cw : S.ch * a;
    if (r < 0.9) w = Math.max(S.cw, Math.min(S.ch * a, S.cw * CONFIG.mobileZoom));
    const h = w / a;
    S.img = { x: (S.cw - w) / 2, y: 0, w, h };
    S.textDirty = true;
    if (!S.trail.length) {
      const f = facePoint();
      S.head = { ...f }; S.target = { ...f };
      S.trail = Array.from({ length: CONFIG.trailLength }, () => ({ ...f }));
    }
  }
  // css px, y from top, of a point given as a fraction of the image
  const imgPoint = (fx, fy) => ({ x: S.img.x + fx * S.img.w, y: S.ch - S.img.h + fy * S.img.h });
  const facePoint = () => imgPoint(0.5, CONFIG.faceCentre);

  // --- headline drawn to its own texture so it can be refracted ---
  const WORDS = [
    { text: "Apex", font: (s) => `500 ${s}px ${SANS}, system-ui, sans-serif`, track: -0.045, scale: 1 },
    { text: " ", font: (s) => `500 ${s}px ${SANS}, system-ui, sans-serif`, track: 0, scale: 0.9 },
    { text: "Racing", font: (s) => `italic 400 ${s}px ${SERIF}, Georgia, serif`, track: -0.01, scale: 1.08 },
  ];
  const glyphCount = WORDS.reduce((n, w) => n + w.text.length, 0);
  S.letters = new Array(glyphCount).fill(0); // 0 = hidden below, 1 = in place

  function drawText() {
    const ctx = tctx, d = S.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, S.W, S.H);
    // size: clamp(64px, 11vw, 200px), shrunk to fit narrow screens
    let size = clamp(S.cw * 0.11, 64, 200);
    const measure = (s) => {
      let w = 0;
      for (const wd of WORDS) { ctx.font = wd.font(s * wd.scale); for (const ch of wd.text) w += ctx.measureText(ch).width + wd.track * s; }
      return w;
    };
    ctx.setTransform(d, 0, 0, d, 0, 0);
    let total = measure(size);
    const maxW = S.cw * 0.92;
    if (total > maxW) { size *= maxW / total; total = measure(size); }

    const cy = imgPoint(0.5, CONFIG.headlineLine).y;
    const baseline = cy + size * 0.34;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, baseline - size * 1.05, S.cw, size * 1.55);   // mask so letters rise from below
    ctx.clip();
    ctx.fillStyle = CONFIG.colors.ink;
    ctx.textBaseline = "alphabetic";
    let x = (S.cw - total) / 2, gi = 0;
    for (const wd of WORDS) {
      ctx.font = wd.font(size * wd.scale);
      for (const ch of wd.text) {
        const p = S.letters[gi++];
        if (p > 0.001 && ch !== " ") ctx.fillText(ch, x, baseline + (1 - p) * size * 1.15);
        x += ctx.measureText(ch).width + wd.track * size;
      }
    }
    ctx.restore();
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
    S.textDirty = false;
  }

  // --- pointer ---
  const toLocal = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (S.cw / r.width), y: (e.clientY - r.top) * (S.ch / r.height), r };
  };
  const onMove = (e) => {
    if (e.pointerType === "touch" && !S.pointer.dragging) return;
    const l = toLocal(e);
    const inside = e.clientX >= l.r.left && e.clientX <= l.r.right && e.clientY >= l.r.top && e.clientY <= l.r.bottom;
    S.pointer.inside = inside;
    if (!inside) return;
    S.pointer.x = l.x; S.pointer.y = l.y;
    S.pointer.lastMove = performance.now();
    S.pointer.everMoved = true;
  };
  window.addEventListener("pointermove", onMove, { passive: true, signal });
  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch") return;
    S.pointer.dragging = true; onMove(e);
  }, { signal });
  const endDrag = () => { if (S.pointer.dragging) { S.pointer.dragging = false; S.pointer.lastMove = performance.now(); } };
  window.addEventListener("pointerup", endDrag, { signal });
  window.addEventListener("pointercancel", endDrag, { signal });
  document.addEventListener("mouseleave", () => { S.pointer.inside = false; }, { signal });

  // --- frame ---
  function frame(now) {
    if (!S.running) return;
    requestAnimationFrame(frame);
    const dt = Math.min((now - S.last) / 1000, 0.05); S.last = now;
    const k60 = dt * 60;
    const t = (now - S.t0) / 1000;
    const P = S.pointer;

    // cursor only: the blob exists only while the pointer moves over the hero (or a finger drags on it)
    const idleFor = now - P.lastMove;
    S.target.x = P.x; S.target.y = P.y;
    const openTarget = P.dragging || (P.everMoved && P.inside && idleFor < CONFIG.idleStop) ? 1 : 0;
    // when the blob is fully closed, jump straight to the pointer so it never streaks across the face
    if (S.open === 0 && openTarget) {
      S.head.x = P.x; S.head.y = P.y;
      S.trail = S.trail.map(() => ({ x: P.x, y: P.y }));
    }
    if (openTarget > S.open) S.open = Math.min(1, S.open + dt / CONFIG.openTime);
    else S.open = Math.max(0, S.open - dt / CONFIG.closeTime);
    const openEase = S.open * S.open * (3 - 2 * S.open);

    const prev = { ...S.head };
    const a = 1 - Math.pow(1 - CONFIG.smoothing, k60);
    S.head.x = lerp(S.head.x, S.target.x, a);
    S.head.y = lerp(S.head.y, S.target.y, a);
    const speed = Math.hypot(S.head.x - prev.x, S.head.y - prev.y) / Math.max(k60, 0.001);
    const grow = 1 + clamp(speed / 40, 0, 1) * CONFIG.speedGrow;
    S.speedScale = lerp(S.speedScale, grow, 0.08);

    S.trail.unshift({ x: S.head.x, y: S.head.y });
    S.trail.length = CONFIG.trailLength;

    const R = Math.min(S.ch * CONFIG.blobRadius, S.cw * CONFIG.blobRadiusMaxW) * openEase * S.speedScale;
    let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
    for (let i = 0; i < 24; i++) {
      const pt = S.trail[i];
      const age = i / CONFIG.trailLength;
      const r = pt ? R * Math.pow(1 - age, 1.25) : 0;
      trailArr[i * 3] = pt ? pt.x * S.dpr : 0;
      trailArr[i * 3 + 1] = pt ? (S.ch - pt.y) * S.dpr : 0;
      trailArr[i * 3 + 2] = r * S.dpr;
      if (pt && r > 0.5) { bx0 = Math.min(bx0, pt.x - r); bx1 = Math.max(bx1, pt.x + r); by0 = Math.min(by0, pt.y - r); by1 = Math.max(by1, pt.y + r); }
    }
    // bounding circle (+ margin for smooth-min, noise and the soft edge)
    const margin = (CONFIG.mergeK + CONFIG.noiseAmp) * S.ch + CONFIG.edgeSoftness + 8;
    const bcx = (bx0 + bx1) / 2, bcy = (by0 + by1) / 2, brad = Math.hypot(bx1 - bx0, by1 - by0) / 2 + margin;

    if (S.textDirty) drawText();

    gl.uniform2f(U.uRes, S.W, S.H);
    gl.uniform4f(U.uImg, S.img.x * S.dpr, S.img.y * S.dpr, S.img.w * S.dpr, S.img.h * S.dpr);
    gl.uniform3fv(U.uTrail, trailArr);
    gl.uniform1f(U.uTime, t);
    gl.uniform1f(U.uK, CONFIG.mergeK * S.H);
    gl.uniform1f(U.uNoiseScale, CONFIG.noiseScale);
    gl.uniform1f(U.uNoiseAmp, CONFIG.noiseAmp * S.H * openEase);
    gl.uniform1f(U.uNoiseSpeed, CONFIG.noiseSpeed);
    gl.uniform1f(U.uSoft, CONFIG.edgeSoftness * S.dpr);
    gl.uniform1f(U.uRefract, CONFIG.refraction);
    gl.uniform1f(U.uChroma, CONFIG.chroma);
    gl.uniform1f(U.uSpec, CONFIG.specular);
    gl.uniform1f(U.uDpr, S.dpr);
    gl.uniform1f(U.uTextAlpha, S.textAlpha);
    gl.uniform1f(U.uTextShift, S.textShift * S.dpr);
    gl.uniform1f(U.uHasBlob, R > 0.5 ? 1 : 0);
    gl.uniform3f(U.uBound, bcx * S.dpr, (S.ch - bcy) * S.dpr, R > 0.5 ? brad * S.dpr : 0);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const start = () => { if (!S.running && S.visible) { S.running = true; S.last = performance.now(); requestAnimationFrame(frame); } };
  const stop = () => { S.running = false; };

  // pause when the hero is off screen
  const io = new IntersectionObserver(([en]) => { S.visible = en.isIntersecting; S.visible ? start() : stop(); }, { threshold: 0 });
  io.observe(media);
  cleanups.push(() => { io.disconnect(); stop(); });
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { layout(); }, 80); }, { signal });
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); stop(); document.documentElement.classList.replace("webgl", "no-webgl"); }, { signal });

  layout();
  return {
    S, start, stop,
    setLetters(arr) { S.letters = arr; S.textDirty = true; },
    setScroll(shift, alpha) { S.textShift = shift; S.textAlpha = alpha; },
    height: () => S.ch,
  };
}

/* =========================================================
   Text splitting helpers
   ========================================================= */
// wraps each word in .rw > span so it can rise from a mask
function splitRise(el) {
  if (el.dataset.split) return $$(".rw > span", el);
  el.dataset.split = "1";
  const walk = (node) => {
    [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const o = document.createElement("span"); o.className = "rw";
          const i = document.createElement("span"); i.textContent = part;
          o.appendChild(i); frag.appendChild(o);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) walk(c);
    });
  };
  walk(el);
  return $$(".rw > span", el);
}
// wraps each word in .w (for the scrubbed brighten)
function splitWords(el) {
  if (el.dataset.split) return $$(".w", el);
  el.dataset.split = "1";
  const walk = (node) => {
    [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) walk(c);
    });
  };
  walk(el);
  return $$(".w", el);
}

/* =========================================================
   Page interactions (cursor, nav, menu, previews, form, clock)
   ========================================================= */
function initCursor() {
  if (!canHover) return;
  const c = $(".cursor"), dot = $(".cursor__dot"), ring = $(".cursor__ring");
  const hero = $("#hero-media"), foot = $(".foot");
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
  window.addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true, signal });
  const loop = () => {
    if (disposed) return;
    rx = lerp(rx, x, 0.16); ry = lerp(ry, y, 0.16);
    dot.style.transform = `translate(${x}px, ${y}px)`;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    const el = document.elementFromPoint(x, y);
    const overHero = !!el && hero.contains(el) && document.documentElement.classList.contains("webgl");
    c.classList.toggle("is-hidden", overHero || !!(el && el.closest(".product__img, .svc__row")));
    c.classList.toggle("is-link", !!(el && el.closest("a, button, input, select, textarea, label")));
    c.classList.toggle("is-dark", !!(el && (foot.contains(el) || el.closest(".menu") || (el.closest(".drop__content") && !el.closest(".drop__cover")))));
    requestAnimationFrame(loop);
  };
  loop();
}

function initNavAndMenu() {
  const nav = $("#nav"), menu = $("#menu"), openBtn = $("#menu-open"), closeBtn = $("#menu-close");
  const open = () => {
    menu.hidden = false; openBtn.setAttribute("aria-expanded", "true");
    lenis && lenis.stop();
    if (hasGSAP) {
      gsap.fromTo(menu, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "power3.inOut" });
      gsap.fromTo($$(".menu__list a", menu), { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: "power3.out", stagger: 0.06, delay: 0.25 });
    }
    closeBtn.focus();
  };
  const close = (cb) => {
    const done = () => { menu.hidden = true; openBtn.setAttribute("aria-expanded", "false"); lenis && lenis.start(); cb && cb(); };
    if (hasGSAP) gsap.to(menu, { clipPath: "inset(0 0 100% 0)", duration: 0.55, ease: "power3.inOut", onComplete: done });
    else done();
  };
  openBtn.addEventListener("click", open, { signal });
  closeBtn.addEventListener("click", () => close(() => openBtn.focus()), { signal });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) close(() => openBtn.focus()); }, { signal });

  // smooth anchor links everywhere
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute("href");
    if (href === "#" ) { e.preventDefault(); return; }
    e.preventDefault();
    if (!menu.hidden) close(() => scrollToEl(href));
    else scrollToEl(href === "#form" ? "#form" : href);
  }, { signal });

  // compact frosted nav after the hero
  if (hasGSAP) {
    ScrollTrigger.create({
      trigger: ".intro", start: "top 85%",
      onEnter: () => nav.classList.add("is-compact"),
      onLeaveBack: () => nav.classList.remove("is-compact"),
    });
  }
}

function initServicesPreview() {
  const pv = $("#svc-preview"), inner = $(".svc-preview__in", pv);
  if (!canHover) return;
  let x = 0, y = 0, px = 0, py = 0, on = false;
  $$(".svc__row").forEach((row) => {
    row.addEventListener("pointerenter", () => {
      const i = +row.dataset.preview - 1;
      inner.style.transform = `translateY(${-i * 25}%)`;
      on = true; pv.classList.add("is-on");
    }, { signal });
    row.addEventListener("pointerleave", () => { on = false; pv.classList.remove("is-on"); }, { signal });
  });
  window.addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true, signal });
  const loop = () => {
    if (disposed) return;
    px = lerp(px, x, 0.14); py = lerp(py, y, 0.14);
    pv.style.left = px + 24 + "px"; pv.style.top = py - 90 + "px";
    requestAnimationFrame(loop);
  };
  loop();
}

function initWorkPill() {
  const pill = $("#view-pill");
  if (!canHover) return;
  let x = 0, y = 0, px = 0, py = 0, on = false;
  $$(".product__img").forEach((c) => {
    c.addEventListener("pointerenter", () => { on = true; pill.classList.add("is-on"); }, { signal });
    c.addEventListener("pointerleave", () => { on = false; pill.classList.remove("is-on"); }, { signal });
  });
  window.addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true, signal });
  const loop = () => {
    if (disposed) return;
    px = lerp(px, x, 0.2); py = lerp(py, y, 0.2);
    pill.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%) scale(${on ? 1 : 0.4})`;
    requestAnimationFrame(loop);
  };
  loop();
}

function initForm() {
  const form = $("#form"), ok = $("#form-ok");
  const select = $("#f-budget");
  select.addEventListener("change", () => select.classList.toggle("has-value", !!select.value), { signal });
  const rules = {
    name: (v) => v.trim().length > 1,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    budget: (v) => !!v,
    message: (v) => v.trim().length > 4,
  };
  const check = (el) => { const good = rules[el.name](el.value); el.closest(".fld").classList.toggle("is-bad", !good); return good; };
  $$("input, select, textarea", form).forEach((el) => {
    el.addEventListener("blur", () => { if (el.value) check(el); }, { signal });
    el.addEventListener("input", () => { if (el.closest(".fld").classList.contains("is-bad")) check(el); }, { signal });
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = $$("input, select, textarea", form);
    const allGood = fields.map(check).every(Boolean);
    if (!allGood) { const bad = $(".is-bad input, .is-bad select, .is-bad textarea", form); bad && bad.focus(); return; }
    form.classList.add("is-sent");
    ok.hidden = false;
    hasGSAP && gsap.from(ok, { y: 16, opacity: 0, duration: 0.6, ease: "power3.out" });
  }, { signal });
}

function initClock() {
  const el = $("#clock");
  let fmt;
  try { fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: CONFIG.studioTimeZone, timeZoneName: "short" }); }
  catch { fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }); }
  const tick = () => { el.textContent = fmt.format(new Date()); };
  tick();
  const iv = setInterval(tick, 1000);
  cleanups.push(() => clearInterval(iv));
  $("#year").textContent = new Date().getFullYear();
}

function initToggle() {
  const fb = $("#hero-fallback");
  fb.addEventListener("click", () => fb.classList.toggle("is-on"), { signal });
}

/* ---------- shop: filters, add to cart (fly-to-cart dot) ---------- */
function initShop() {
  const chips = $$(".chip"), cards = $$(".product");
  chips.forEach((chip) => chip.addEventListener("click", () => {
    const f = chip.dataset.filter;
    chips.forEach((c) => { const on = c === chip; c.classList.toggle("is-on", on); c.setAttribute("aria-pressed", on ? "true" : "false"); });
    const show = cards.filter((c) => f === "all" || c.dataset.cat === f);
    const hide = cards.filter((c) => !show.includes(c));
    gsap.to(cards, {
      opacity: 0, y: 20, duration: 0.25, ease: "power2.in",
      onComplete: () => {
        $("#shop-grid").classList.toggle("is-filtered", f !== "all");
        hide.forEach((c) => c.classList.add("is-hidden"));
        show.forEach((c) => c.classList.remove("is-hidden"));
        gsap.fromTo(show, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.06, clearProps: "transform" });
        ScrollTrigger.refresh();
      },
    });
  }, { signal }));

  const cart = $("#cart"), countEl = $("#cart-count");
  let count = 0;
  $$(".product__add").forEach((btn) => btn.addEventListener("click", () => {
    const from = btn.getBoundingClientRect(), to = cart.getBoundingClientRect();
    const dot = document.createElement("i");
    dot.className = "fly-dot";
    document.body.appendChild(dot);
    const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2;
    const x1 = to.left + to.width - 14, y1 = to.top + to.height / 2;
    const o = { t: 0 };
    gsap.to(o, {
      t: 1, duration: 0.75, ease: "power2.in",
      onUpdate: () => {
        const t = o.t, arc = Math.sin(t * Math.PI) * -140;
        dot.style.transform = `translate(${lerp(x0, x1, t)}px, ${lerp(y0, y1, t) + arc}px) scale(${1 - t * 0.5})`;
      },
      onComplete: () => {
        dot.remove();
        count += 1;
        countEl.textContent = count;
        cart.setAttribute("aria-label", `Cart, ${count} item${count === 1 ? "" : "s"}`);
        gsap.fromTo(countEl, { scale: 1.8 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" });
      },
    });
    btn.classList.add("is-added");
    const label = btn.firstChild;
    label.textContent = "Added ";
    setTimeout(() => { if (!disposed) { btn.classList.remove("is-added"); label.textContent = "Add to cart "; } }, 1600);
  }, { signal }));
}

/* ---------- tire reveal: pinned section, the tire rolls left to right and wipes the cover away ---------- */
function initTireReveal() {
  const tire = $("#drop-tire"), wheel = $(".drop__wheel"), cover = $("#drop-cover"), smoke = $$(".drop__smoke i");
  const p = { v: 0 };
  const render = () => {
    const vw = window.innerWidth, w = tire.offsetWidth;
    const x = lerp(-w * 1.1, vw + w * 0.3, p.v);       // tire left edge
    const centre = x + w / 2;
    tire.style.transform = `translate3d(${x}px, 0, 0)`;
    wheel.style.transform = `rotate(${(x / (Math.PI * w)) * 360}deg)`;
    cover.style.clipPath = `inset(0 0 0 ${clamp((centre / vw) * 100, 0, 100)}%)`;
  };
  gsap.timeline({
    scrollTrigger: { trigger: "#drop", start: "top top", end: "+=170%", pin: true, scrub: 0.8, invalidateOnRefresh: true },
  })
    .to(p, { v: 1, ease: "none", duration: 1, onUpdate: render }, 0)
    .fromTo(smoke, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1.2, stagger: 0.04, duration: 0.25, ease: "power1.out" }, 0.05)
    .to(smoke, { opacity: 0, duration: 0.3 }, 0.75)
    .fromTo(".drop__text > *", { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.04, duration: 0.3, ease: "power2.out" }, 0.45)
    .fromTo(".drop__img", { scale: 1.15, rotate: -4 }, { scale: 1, rotate: 0, duration: 0.6, ease: "power2.out" }, 0.3)
    .fromTo(".drop__tracks", { backgroundPositionX: "0px" }, { backgroundPositionX: "-600px", duration: 1, ease: "none" }, 0);
  render();
}

/* ---------- footer: live lap timer synced to the car on the circuit ---------- */
function initFooterLap() {
  const svg = $(".foot__track svg"), out = $("#foot-lap");
  if (!svg || !out) return;
  let visible = false;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); });
  io.observe(svg);
  cleanups.push(() => io.disconnect());
  const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(3).padStart(6, "0")}`;
  function loop() {
    if (disposed || !visible) return;
    const t = svg.getCurrentTime ? svg.getCurrentTime() : performance.now() / 1000;
    out.textContent = fmt(((t % 9) / 9) * CONFIG.lapSeconds);
    requestAnimationFrame(loop);
  }
}

/* ---------- footer newsletter ---------- */
function initNews() {
  const form = $("#news"), ok = $("#news-ok");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("input", form);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) { ok.textContent = "Please enter a valid email."; input.focus(); return; }
    ok.textContent = "You're on the grid. We'll email you before the next drop.";
    form.reset();
  }, { signal });
}

/* =========================================================
   Scroll animations
   ========================================================= */
function initScroll(hero) {
  if (!hasGSAP) return;

  // hero pins for 60vh: image scales to .92 with rounded corners, headline moves up and fades
  const heroTl = gsap.timeline({
    scrollTrigger: { trigger: "#hero", start: "top top", end: "+=60%", pin: true, scrub: true },
  });
  const proxy = { shift: 0, alpha: 1 };
  heroTl.to("#hero-media", { scale: 0.92, borderRadius: 24, ease: "none" }, 0)
        .to(".hero__hint, .hero__tag", { opacity: 0, ease: "none", duration: 0.4 }, 0)
        .to(proxy, {
          shift: () => (hero ? hero.height() * 0.18 : 0), alpha: 0, ease: "none",
          onUpdate: () => hero && hero.setScroll(proxy.shift, proxy.alpha),
        }, 0);
  if (!hero) heroTl.to("#hero-title", { yPercent: -60, opacity: 0, ease: "none" }, 0);

  // 1. intro: words brighten from muted to ink (scrubbed)
  const words = splitWords($("#intro-text"));
  gsap.to(words, {
    color: CONFIG.colors.ink, ease: "none", stagger: 0.1,
    scrollTrigger: { trigger: "#intro-text", start: "top 82%", end: "bottom 45%", scrub: true },
  });

  // headings: words rise out of a mask
  $$(".reveal-words").forEach((el) => {
    const parts = splitRise(el);
    gsap.from(parts, {
      yPercent: 110, duration: 1.1, ease: "power3.out", stagger: 0.05,
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  // services rows
  gsap.from(".svc__row", {
    y: 40, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08,
    scrollTrigger: { trigger: ".svc", start: "top 85%" },
  });

  // work: images clip in, meta fades
  $$(".product").forEach((card) => {
    const st = { trigger: card, start: "top 90%" };
    gsap.fromTo($(".product__img", card), { clipPath: "inset(100% 0% 0% 0% round 18px)" }, {
      clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 1.3, ease: "power4.out", scrollTrigger: st,
    });
    gsap.from($(".product__img > img, .product__art", card), { scale: 1.25, duration: 1.6, ease: "power3.out", scrollTrigger: { ...st } });
    gsap.from([$(".product__meta", card), $(".product__foot", card)], { y: 16, opacity: 0, duration: 0.8, delay: 0.3, stagger: 0.08, ease: "power3.out", scrollTrigger: { ...st } });
  });

  // tire rolls across the pinned section and reveals the drop behind it
  initTireReveal();

  // speedometer: needle and arc sweep as the band scrolls through
  const gauge = { v: 0 };
  const needle = $("#gauge-needle"), fill = $("#gauge-fill"), gnum = $("#gauge-num");
  gsap.to(gauge, {
    v: CONFIG.gaugeTop, ease: "power2.out",
    scrollTrigger: { trigger: ".speed", start: "top 85%", end: "center 45%", scrub: 0.6 },
    onUpdate: () => {
      const f = gauge.v / CONFIG.gaugeMax;
      needle.style.transform = `rotate(${-90 + 180 * f}deg)`;
      fill.style.strokeDashoffset = String(1 - f);
      gnum.textContent = Math.round(gauge.v);
    },
  });

  // numbers count up once
  $$(".count").forEach((el) => {
    const to = parseFloat(el.dataset.to), dec = +(el.dataset.dec || 0), o = { v: 0 };
    gsap.to(o, {
      v: to, duration: 1.8, ease: "power2.out",
      onUpdate: () => (el.textContent = o.v.toFixed(dec)),
      scrollTrigger: { trigger: ".speed", start: "top 80%", once: true },
    });
  });

  // process: horizontal scroll on >=768px, vertical stack below
  const mm = gsap.matchMedia();
  cleanups.push(() => mm.revert());
  mm.add("(min-width: 768px)", () => {
    const track = $("#process-track"), lapBar = $("#lap-bar"), lapSector = $("#lap-sector");
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: ".process__pin", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: (self) => {
          lapBar.style.transform = `scaleX(${self.progress})`;
          lapSector.textContent = "S" + Math.min(4, 1 + Math.floor(self.progress * 4));
        },
      },
    });
  });
  mm.add("(max-width: 767px)", () => {
    $$(".step").forEach((s) => gsap.from(s, { y: 40, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: s, start: "top 88%" } }));
  });

  // quote footer + contact pieces
  gsap.from(".quote footer", { y: 20, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: ".quote footer", start: "top 92%" } });
  gsap.from(".contact .pill--big, .form .fld, .form__send", {
    y: 24, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.07,
    scrollTrigger: { trigger: ".contact", start: "top 75%" },
  });

  // footer wordmark slides up
  gsap.from(".foot__word", { yPercent: 40, opacity: 0, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: ".foot__word", start: "top 98%" } });
  gsap.fromTo(".foot__word", { backgroundPosition: "100% 0" }, {
    backgroundPosition: "0% 0", ease: "none",
    scrollTrigger: { trigger: ".foot", start: "top 60%", end: "bottom bottom", scrub: true },
  });
  gsap.from(".foot__track svg", { opacity: 0, y: 30, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: ".foot", start: "top 85%" } });
  gsap.fromTo(".circuit:not(.circuit--dash)", { strokeDasharray: "1 1", strokeDashoffset: 1 }, {
    strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", scrollTrigger: { trigger: ".foot", start: "top 85%" },
  });

  // pins were created in different places: sort every trigger by page position, then measure
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  // refresh once fonts settle
  document.fonts && document.fonts.ready.then(() => { if (!disposed) ScrollTrigger.refresh(); });
}

/* =========================================================
   Intro sequence (after the loader)
   ========================================================= */
function playIntro(hero) {
  const loader = $("#loader");
  const done = () => { loader.style.display = "none"; document.body.classList.remove("is-loading"); lenis && lenis.start(); };
  if (!hasGSAP) { done(); if (hero) hero.setLetters(new Array(hero.S.letters.length).fill(1)); return; }

  const tl = gsap.timeline({ onComplete: done });
  // lights out and away we go
  tl.add(() => $$(".light").forEach((l) => l.classList.remove("is-on")), "+=0.45")
    .to([".lights", ".loader__row"], { y: -30, opacity: 0, duration: 0.5, ease: "power2.in", stagger: 0.05 }, "+=0.25")
    .to(loader, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "-=0.1")
    .fromTo(["#hero-canvas", "#hero-fallback"], { scale: 1.06, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.6, ease: "power3.out" }, "-=0.55")
    .fromTo(".nav > *", { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.06, clearProps: "transform" }, "-=1.1")
    .fromTo(".hero__hint, .hero__tag", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8 }, "-=0.6");

  if (hero) {
    const L = new Array(hero.S.letters.length).fill(0);
    const objs = L.map(() => ({ v: 0 }));
    tl.to(objs, {
      v: 1, duration: 1.1, ease: "power3.out", stagger: 0.05,
      onUpdate: () => hero.setLetters(objs.map((o) => o.v)),
    }, "-=1.3");
  } else {
    tl.fromTo("#hero-title", { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, ease: "power3.out" }, "-=1.3");
  }
}

/* =========================================================
   Boot
   ========================================================= */
const ctx = gsap.context(() => {});
(async () => {
  initCursor();
  initNavAndMenu();
  initServicesPreview();
  initWorkPill();
  initForm();
  initClock();
  initToggle();
  initShop();
  initFooterLap();
  initNews();

  const images = await runLoader();
  if (disposed) return;

  let hero = null;
  if (!reduceMotion) {
    try { hero = createHero(images); } catch (err) { console.error(err); hero = null; }
  }
  document.documentElement.classList.remove("webgl", "no-webgl");
  document.documentElement.classList.add(hero ? "webgl" : "no-webgl");
  if (hero) hero.start();

  ctx.add(() => {
    initScroll(hero);
    playIntro(hero);
  });
})();

/* ---------- cleanup ---------- */
return () => {
  disposed = true;
  ac.abort();
  ctx.revert();
  cleanups.forEach((fn) => { try { fn(); } catch (e) { /* ignore */ } });
  ScrollTrigger.getAll().forEach((t) => t.kill());
  document.documentElement.classList.remove("webgl", "no-webgl", "has-cursor");
};
}
