import * as THREE from 'three';

// =====================================================================
// Light-ribbon scene for the opening titles.
// Everything is driven by plain numbers on `state`; the GSAP timeline in
// CinematicIntro tweens them and this module copies them into uniforms.
// =====================================================================

const NAME_W = 10; // world width of the assembled name
const MAX_LETTERS = 16;

// sRGB hex -> vec3 (custom shaders output raw values, no colour management)
const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
};

const RED = '#E50914';
const CRIMSON = '#830008';
const HIGHLIGHT = '#FF2838';
const TUNNEL_PALETTE = [
  ['#E50914', 0.4],
  ['#830008', 0.27],
  ['#FF2838', 0.1],
  ['#D23A0A', 0.11], // orange
  ['#3A1168', 0.08], // dark purple
  ['#1C3A94', 0.04], // subtle blue accent
];

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

// Rough device class: fewer instances and a lower pixel ratio on 'low'.
export function perfTier() {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  return cores <= 4 || memory <= 3 || (coarse && small) ? 'low' : 'high';
}

// Seeded random so the composition is identical on every play.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Draws the name on a 2D canvas and slices it into vertical runs of ink:
// every run becomes one light strip.
function sliceName(text, fontFamily, step) {
  const fontPx = 220;
  const pad = 24;
  const gap = fontPx * 0.05;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const font = `400 ${fontPx}px ${fontFamily}`;
  ctx.font = font;
  const letters = [...text];
  const widths = letters.map((l) => ctx.measureText(l).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (letters.length - 1);
  const metrics = ctx.measureText(text);
  const ascent = metrics.actualBoundingBoxAscent || fontPx * 0.72;
  const descent = metrics.actualBoundingBoxDescent || 0;

  canvas.width = Math.ceil(total + pad * 2);
  canvas.height = Math.ceil(ascent + descent + pad * 2);
  ctx.font = font;
  ctx.fillStyle = '#fff';
  const baseline = pad + ascent;
  const ranges = [];
  let x = pad;
  letters.forEach((l, i) => {
    ctx.fillText(l, x, baseline);
    ranges.push([x - gap / 2, x + widths[i] + gap / 2]);
    x += widths[i] + gap;
  });

  const { width: W, height: H } = canvas;
  const data = ctx.getImageData(0, 0, W, H).data;
  const scale = NAME_W / total;
  const midX = pad + total / 2;
  const midY = baseline - (ascent - descent) / 2;
  const strips = [];

  for (let px = 0; px < W; px += step) {
    const cx = Math.min(W - 1, Math.floor(px + step / 2));
    const letter = ranges.findIndex(([a, b]) => cx >= a && cx < b);
    if (letter < 0) continue;
    let start = -1;
    for (let y = 0; y <= H; y++) {
      const ink = y < H && data[(y * W + cx) * 4 + 3] > 120;
      if (ink && start < 0) start = y;
      if (!ink && start >= 0) {
        if (y - start >= 2) {
          strips.push({
            x: (cx - midX) * scale,
            y: (midY - (start + y) / 2) * scale,
            h: (y - start) * scale,
            letter,
          });
        }
        start = -1;
      }
    }
  }

  return { strips, stripW: step * scale, nameH: (ascent + descent) * scale, letters: letters.length };
}

// --------------------------------------------------------------------
// Shaders
// --------------------------------------------------------------------

const LETTER_VERT = /* glsl */ `
  #define MAX_LETTERS ${MAX_LETTERS}
  uniform float uLetters[MAX_LETTERS];
  uniform float uExplode;
  uniform float uNameH;
  attribute vec3 aStart;
  attribute vec3 aTarget;
  attribute vec2 aSize;
  attribute vec4 aInfo; // letter, rand, layer, rand2
  varying vec2 vUv;
  varying float vLayer;
  varying float vProg;
  varying float vRand;
  varying float vWX;
  varying float vDepth;
  varying float vNameY;

  void main() {
    float r = aInfo.y;
    float r2 = aInfo.w;
    float lp = uLetters[int(aInfo.x + 0.5)];
    float p = clamp((lp - r * 0.42) / 0.58, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - p, 4.0);

    // Curved flight from the strip's own direction and depth
    vec3 pos = mix(aStart, aTarget, e);
    pos.y += sin(e * 3.14159) * (r2 - 0.5) * 1.8;
    pos.x += sin(e * 3.14159) * (r - 0.5) * 1.2;
    // Long thin ribbons while travelling, condensing into the glyph
    float hS = mix(4.0 + r2 * 7.0, 1.0, smoothstep(0.0, 1.0, e));
    float wS = mix(0.3, 1.0, e);

    // Scene 3: the typography splits into fine strips that open around the camera
    float ex = uExplode;
    float ex2 = ex * ex;
    float side = sign(aTarget.x + (r - 0.5) * 0.6);
    pos.x += aTarget.x * ex2 * (1.0 + r * 3.5) + side * ex2 * (0.6 + r2 * 3.2);
    pos.y += aTarget.y * ex2 * (1.5 + r2 * 3.0) + (r - 0.5) * ex2 * 2.5;
    pos.z += (-aInfo.z * 1.2 + (r2 - 0.45) * 38.0) * ex2;
    hS *= 1.0 + ex * (1.5 + r * 8.0);
    wS *= mix(1.0, 0.28, ex);

    vec3 local = vec3(position.x * aSize.x * wS, position.y * aSize.y * hS, 0.0);
    vec4 world = modelMatrix * vec4(pos + local, 1.0);
    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;

    vUv = uv;
    vLayer = aInfo.z;
    vProg = e;
    vRand = r;
    vWX = world.x;
    vDepth = -mv.z;
    vNameY = (aTarget.y + position.y * aSize.y) / uNameH + 0.5;
  }
`;

const LETTER_FRAG = /* glsl */ `
  uniform vec3 uFront;
  uniform vec3 uBack;
  uniform vec3 uHi;
  uniform float uSweep;
  uniform float uOpacity;
  uniform float uLayers;
  uniform float uHalo;
  uniform float uExplode;
  varying vec2 vUv;
  varying float vLayer;
  varying float vProg;
  varying float vRand;
  varying float vWX;
  varying float vDepth;
  varying float vNameY;

  void main() {
    float across = abs(vUv.x - 0.5) * 2.0;
    float lf = vLayer / max(uLayers - 1.0, 1.0); // 0 = front face, 1 = deepest extrusion
    float a;
    vec3 col;

    if (uHalo > 0.5) {
      // Soft additive haze around the face: a cheap, controlled bloom
      a = exp(-across * across * 3.5) * smoothstep(0.0, 0.3, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y)) * 0.045;
      col = mix(uFront, uHi, 0.35);
    } else {
      float soft = mix(mix(0.75, 0.18, vProg), 1.0, uExplode);
      a = 1.0 - smoothstep(1.0 - soft, 1.0, across);
      col = mix(uFront, uBack, pow(lf, 0.6)) * mix(1.0, 0.38, lf);
      // Key light from above: dark crimson at the base, red at the top
      col *= mix(0.5, 1.22, smoothstep(0.0, 1.0, vNameY));
      // Bright red rim on the top edge of the face
      col = mix(col, uHi * 1.15, smoothstep(0.9, 1.0, vNameY) * (1.0 - lf) * 0.75);
      // Strips glow hot while travelling / separating
      col = mix(col, uHi * 1.5, (1.0 - vProg) * 0.65 + uExplode * 0.45);
      col *= 0.86 + vRand * 0.28;
    }

    // Travelling light reflection across the letters
    float s = exp(-pow((vWX - uSweep) * 1.9, 2.0)) * (1.0 - lf);
    col += vec3(1.0, 0.72, 0.7) * s * (uHalo > 0.5 ? 0.3 : 0.62);

    a *= smoothstep(0.6, 3.2, vDepth); // never fill the lens
    a *= smoothstep(0.0, 0.04, vProg) * uOpacity;
    gl_FragColor = vec4(col, a);
  }
`;

const TUNNEL_VERT = /* glsl */ `
  uniform float uStretch;
  attribute vec3 aPos;  // angle, radius, z
  attribute vec3 aDim;  // width, length, brightness
  attribute vec3 aColor;
  attribute float aWall; // 1 = tall vertical strip, 0 = fine trail
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vDepth;
  varying float vBright;

  void main() {
    float th = aPos.x;
    vec3 c = vec3(cos(th) * aPos.y * 1.3, sin(th) * aPos.y, aPos.z);
    vec3 tang = mix(vec3(-sin(th), cos(th), 0.0), vec3(0.0, 1.0, 0.0), aWall);
    vec3 p = c + tang * position.x * aDim.x + vec3(0.0, 0.0, 1.0) * position.y * aDim.y * uStretch;
    // Slight outward slant so distant strips never turn edge-on and shimmer
    p.x += cos(th) * position.y * 0.09 * aWall;
    vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vUv = uv;
    vColor = aColor;
    vDepth = -mv.z;
    vBright = aDim.z;
  }
`;

const TUNNEL_FRAG = /* glsl */ `
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vDepth;
  varying float vBright;

  void main() {
    float across = abs(vUv.x - 0.5) * 2.0;
    float a = exp(-across * across * 3.0);
    a *= smoothstep(0.0, 0.3, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
    a *= (1.0 - smoothstep(20.0, 110.0, vDepth)) * smoothstep(0.0, 2.5, vDepth);
    vec3 col = vColor * vBright * (0.95 + 0.4 * pow(a, 4.0)); // the core stays in its own hue
    gl_FragColor = vec4(col, a * uIntensity);
  }
`;

const BG_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;

const bgFrag = (lines) => /* glsl */ `
  uniform float uAspect;
  uniform float uAmbient;
  uniform float uBeam;
  uniform float uBeamW;
  uniform float uEmerge;
  uniform float uEmergeA;
  uniform float uTime;
  varying vec2 vUv;

  float hash(float n) { return fract(sin(n) * 43758.5453); }

  void main() {
    vec2 p = vUv - 0.5;
    p.x *= uAspect;
    // Deep red ambient glow
    vec2 q = p * vec2(0.75, 1.5);
    vec3 col = vec3(0.32, 0.0, 0.025) * exp(-dot(q, q) * 4.5) * uAmbient;

    // Central vertical beam
    float vfall = exp(-p.y * p.y * 1.4);
    float flick = 0.93 + 0.07 * sin(uTime * 41.0) * sin(uTime * 17.0);
    float core = exp(-pow(p.x / (0.0018 + uBeamW), 2.0));
    float halo = exp(-pow(p.x / (0.045 + uBeamW * 9.0), 2.0));
    col += (vec3(1.0, 0.3, 0.32) * core * 1.25 + vec3(0.85, 0.02, 0.07) * halo * 0.5) * uBeam * vfall * flick;

    // Fine strips emerging from the beam
    for (int i = 0; i < ${lines}; i++) {
      float fi = float(i);
      float side = mod(fi, 2.0) * 2.0 - 1.0;
      float d = (0.015 + hash(fi) * 0.45) * uEmerge * side;
      float w = 0.0009 + hash(fi + 7.0) * 0.0018;
      float len = 0.12 + hash(fi + 3.0) * 0.32;
      float y0 = (hash(fi + 11.0) - 0.5) * 0.18;
      float l = exp(-pow((p.x - d) / w, 2.0)) * (1.0 - smoothstep(0.0, len, abs(p.y - y0)));
      col += vec3(0.95, 0.05, 0.1) * l * (0.35 + hash(fi + 5.0) * 0.65) * uEmergeA;
    }
    gl_FragColor = vec4(col, 1.0);
  }
`;

const DUST_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  attribute vec4 aSeed;
  varying float vA;
  void main() {
    vec3 p = position;
    p.y += mod(uTime * (0.15 + aSeed.x * 0.35) + aSeed.y * 16.0, 16.0) - 8.0;
    p.x += sin(uTime * 0.4 + aSeed.z * 6.28) * 0.3;
    vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp((1.2 + aSeed.w * 2.4) * uPixel * 26.0 / max(-mv.z, 0.1), 0.0, 24.0);
    vA = smoothstep(0.5, 4.0, -mv.z) * (1.0 - smoothstep(20.0, 90.0, -mv.z)) * (0.25 + aSeed.w * 0.75);
  }
`;

const DUST_FRAG = /* glsl */ `
  uniform float uOpacity;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = exp(-d * d * 4.0) * vA * uOpacity;
    gl_FragColor = vec4(1.0, 0.32, 0.2, a);
  }
`;

// --------------------------------------------------------------------

function quadGeometry(count) {
  const base = new THREE.PlaneGeometry(1, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute('position', base.getAttribute('position'));
  geo.setAttribute('uv', base.getAttribute('uv'));
  geo.instanceCount = count;
  base.dispose();
  return geo;
}

function buildLetters({ strips, stripW, letters }, layers, depth, haloMode) {
  const rand = rng(7);
  // Each strip keeps one flight path; every extrusion layer follows it.
  const paths = strips.map((s) => {
    const mode = (s.letter * 3 + Math.floor(rand() * 2)) % 5;
    const r = rand();
    const r2 = rand();
    const j = () => rand() * 2 - 1;
    let start;
    if (mode === 0) start = [s.x * 1.7 + j(), s.y * 1.6 + j(), -28 - rand() * 34]; // out of the depth
    else if (mode === 1) start = [s.x - 11 - rand() * 12, s.y + j() * 3, -14 + rand() * 18]; // from the left
    else if (mode === 2) start = [s.x + j() * 2, s.y + 7 + rand() * 9, -16 + rand() * 18]; // from above
    else if (mode === 3) start = [s.x + 11 + rand() * 12, s.y + j() * 3, -14 + rand() * 18]; // from the right
    else start = [s.x + j() * 2, s.y - 7 - rand() * 9, -16 + rand() * 18]; // from below
    return { start, r, r2 };
  });

  const layerList = haloMode ? [0] : Array.from({ length: layers }, (_, i) => layers - 1 - i); // back to front
  const count = strips.length * layerList.length;
  const aStart = new Float32Array(count * 3);
  const aTarget = new Float32Array(count * 3);
  const aSize = new Float32Array(count * 2);
  const aInfo = new Float32Array(count * 4);
  let k = 0;
  for (const layer of layerList) {
    const z = -layer * depth;
    strips.forEach((s, i) => {
      const { start, r, r2 } = paths[i];
      aStart.set([start[0], start[1], start[2] + z], k * 3);
      // Slight oblique offset keeps the extrusion visible even head-on
      aTarget.set([s.x - z * 0.09, s.y + z * 0.15, z], k * 3);
      aSize.set(haloMode ? [stripW * 16, s.h + 0.7] : [stripW * 0.92, s.h], k * 2);
      aInfo.set([s.letter, r, layer, r2], k * 4);
      k++;
    });
  }
  const geo = quadGeometry(count);
  geo.setAttribute('aStart', new THREE.InstancedBufferAttribute(aStart, 3));
  geo.setAttribute('aTarget', new THREE.InstancedBufferAttribute(aTarget, 3));
  geo.setAttribute('aSize', new THREE.InstancedBufferAttribute(aSize, 2));
  geo.setAttribute('aInfo', new THREE.InstancedBufferAttribute(aInfo, 4));
  return { geo, letters };
}

function buildTunnel(count) {
  const rand = rng(21);
  const aPos = new Float32Array(count * 3);
  const aDim = new Float32Array(count * 3);
  const aColor = new Float32Array(count * 3);
  const aWall = new Float32Array(count);
  const colors = TUNNEL_PALETTE.map(([hex, w]) => [rgb(hex), w]);
  for (let i = 0; i < count; i++) {
    // Most strips line the left/right walls so they read as vertical light
    const wall = rand() < 0.7;
    aWall[i] = wall ? 1 : 0;
    const th = wall ? (rand() < 0.5 ? 0 : Math.PI) + (rand() - 0.5) * 1.1 : rand() * Math.PI * 2;
    const radius = 1.1 + Math.pow(rand(), 0.8) * 6.5;
    aPos.set([th, radius, 26 - rand() * 150], i * 3);
    const bright = 0.5 + rand() * 0.9;
    if (wall) aDim.set([2 + rand() * 7, 0.05 + rand() * 0.16, bright], i * 3);
    else aDim.set([0.015 + rand() * 0.04, 1 + rand() * 3, bright], i * 3);
    let pick = rand();
    let c = colors[0][0];
    for (const [col, w] of colors) {
      if ((pick -= w) <= 0) {
        c = col;
        break;
      }
    }
    aColor.set([c.x, c.y, c.z], i * 3);
  }
  const geo = quadGeometry(count);
  geo.setAttribute('aPos', new THREE.InstancedBufferAttribute(aPos, 3));
  geo.setAttribute('aDim', new THREE.InstancedBufferAttribute(aDim, 3));
  geo.setAttribute('aColor', new THREE.InstancedBufferAttribute(aColor, 3));
  geo.setAttribute('aWall', new THREE.InstancedBufferAttribute(aWall, 1));
  return geo;
}

function buildDust(count) {
  const rand = rng(99);
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    pos.set([(rand() - 0.5) * 34, (rand() - 0.5) * 2, 18 - rand() * 90], i * 3);
    seed.set([rand(), rand(), rand(), rand()], i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  return geo;
}

// --------------------------------------------------------------------

export function createLightScene(canvas, { name, fontFamily, tier = 'high' }) {
  const low = tier === 'low';
  const dprCap = low ? 1.25 : 1.75;
  let dpr = Math.min(window.devicePixelRatio || 1, dprCap);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !low,
    alpha: false,
    powerPreference: 'high-performance',
    stencil: false,
  });
  renderer.setClearColor(0x000000, 1);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 400);

  // ---- name strips (extruded) + halo
  const slices = sliceName(name, fontFamily, 2);
  const layers = low ? 4 : 7;
  const depth = 0.9 / (layers - 1);
  const letterUniforms = {
    uLetters: { value: new Array(MAX_LETTERS).fill(0) },
    uExplode: { value: 0 },
    uNameH: { value: slices.nameH },
    uFront: { value: rgb(RED) },
    uBack: { value: rgb(CRIMSON) },
    uHi: { value: rgb(HIGHLIGHT) },
    uSweep: { value: -100 },
    uOpacity: { value: 1 },
    uLayers: { value: layers },
    uHalo: { value: 0 },
  };
  const nameGroup = new THREE.Group();
  scene.add(nameGroup);

  const letterMat = new THREE.ShaderMaterial({
    uniforms: letterUniforms,
    vertexShader: LETTER_VERT,
    fragmentShader: LETTER_FRAG,
    transparent: true,
    depthWrite: false,
  });
  const lettersMesh = new THREE.Mesh(buildLetters(slices, layers, depth, false).geo, letterMat);
  lettersMesh.frustumCulled = false;
  nameGroup.add(lettersMesh);

  const haloUniforms = { ...letterUniforms, uHalo: { value: 1 }, uOpacity: { value: 0 } };
  const haloMat = new THREE.ShaderMaterial({
    uniforms: haloUniforms,
    vertexShader: LETTER_VERT,
    fragmentShader: LETTER_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const haloMesh = new THREE.Mesh(buildLetters(slices, 1, 0, true).geo, haloMat);
  haloMesh.frustumCulled = false;
  haloMesh.renderOrder = 2;
  nameGroup.add(haloMesh);

  // ---- tunnel of light
  const tunnelUniforms = { uStretch: { value: 1 }, uIntensity: { value: 0 } };
  const tunnelMat = new THREE.ShaderMaterial({
    uniforms: tunnelUniforms,
    vertexShader: TUNNEL_VERT,
    fragmentShader: TUNNEL_FRAG,
    side: THREE.DoubleSide, // strips are seen from inside the tunnel
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const tunnel = new THREE.Mesh(buildTunnel(low ? 1300 : 2400), tunnelMat);
  tunnel.frustumCulled = false;
  tunnel.renderOrder = 1;
  scene.add(tunnel);

  // ---- atmospheric dust
  const dustUniforms = { uTime: { value: 0 }, uPixel: { value: dpr }, uOpacity: { value: 0 } };
  const dustMat = new THREE.ShaderMaterial({
    uniforms: dustUniforms,
    vertexShader: DUST_VERT,
    fragmentShader: DUST_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(buildDust(low ? 220 : 650), dustMat);
  dust.frustumCulled = false;
  dust.renderOrder = 3;
  scene.add(dust);

  // ---- background: ambient glow, beam, emerging strips (screen space)
  const bgUniforms = {
    uAspect: { value: 1 },
    uAmbient: { value: 0 },
    uBeam: { value: 0 },
    uBeamW: { value: 0 },
    uEmerge: { value: 0 },
    uEmergeA: { value: 0 },
    uTime: { value: 0 },
  };
  const bgMat = new THREE.ShaderMaterial({
    uniforms: bgUniforms,
    vertexShader: BG_VERT,
    fragmentShader: bgFrag(low ? 10 : 18),
    depthTest: false,
    depthWrite: false,
  });
  const bgGeo = new THREE.PlaneGeometry(1, 1);
  const bg = new THREE.Mesh(bgGeo, bgMat);
  bg.frustumCulled = false;
  bg.renderOrder = -10;
  scene.add(bg);

  // ---- tweenable state (GSAP writes here)
  const state = {
    ambient: 0,
    beam: 0,
    beamW: 0,
    emerge: 0,
    emergeA: 0,
    dust: 0,
    letters: Array.from({ length: slices.letters }, () => ({ p: 0 })),
    halo: 0,
    explode: 0,
    sweep: -NAME_W,
    tunnel: 0,
    camK: 1.12,
    camX: -0.9,
    camY: -0.35,
    rotY: -0.16,
    rotX: 0.06,
    fly: 0,
    roll: 0,
  };

  let fitDist = 20;
  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const aspect = w / h;
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.fov = aspect < 0.8 ? 48 : 40;
    camera.updateProjectionMatrix();
    bgUniforms.uAspect.value = aspect;
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const fill = aspect < 0.8 ? 0.86 : aspect < 1.3 ? 0.74 : 0.62;
    fitDist = Math.max(NAME_W / 2 / (halfH * aspect * fill), slices.nameH / 2 / (halfH * 0.45));
  };
  resize();

  // ---- render loop
  let running = true;
  let lastZ = null;
  let elapsed = 0;
  let frames = 0;
  let slowFrames = 0;
  const FLY_END = -125;

  const render = (dt) => {
    if (!running) return;
    elapsed += dt;
    const S = state;

    // Adaptive resolution: drop the pixel ratio if the first frames are slow
    frames++;
    if (dt > 0.024) slowFrames++;
    if (frames === 40 && slowFrames > 16 && dpr > 1) {
      dpr = Math.max(1, dpr * 0.7);
      renderer.setPixelRatio(dpr);
      dustUniforms.uPixel.value = dpr;
      resize();
    }

    const startZ = fitDist * S.camK;
    const z = startZ + (FLY_END - startZ) * S.fly;
    const settle = 1 - S.fly;
    camera.position.set(S.camX * settle, S.camY * settle, z);
    camera.lookAt(S.camX * settle * 0.2, S.camY * settle * 0.2, z - 30);
    camera.rotateZ(S.roll);

    const speed = lastZ === null || dt <= 0 ? 0 : Math.abs(z - lastZ) / dt;
    lastZ = z;
    tunnelUniforms.uStretch.value = 1 + Math.min(speed / 22, 8); // motion-blur trails
    tunnelUniforms.uIntensity.value = S.tunnel;

    nameGroup.rotation.set(S.rotX, S.rotY, 0);
    S.letters.forEach((l, i) => (letterUniforms.uLetters.value[i] = l.p));
    letterUniforms.uExplode.value = S.explode;
    letterUniforms.uSweep.value = S.sweep;
    haloUniforms.uOpacity.value = S.halo;

    bgUniforms.uAmbient.value = S.ambient;
    bgUniforms.uBeam.value = S.beam;
    bgUniforms.uBeamW.value = S.beamW;
    bgUniforms.uEmerge.value = S.emerge;
    bgUniforms.uEmergeA.value = S.emergeA;
    bgUniforms.uTime.value = elapsed;
    dustUniforms.uTime.value = elapsed;
    dustUniforms.uOpacity.value = S.dust;

    renderer.render(scene, camera);
  };

  // Compile shaders up front so the first animated frame doesn't hitch.
  renderer.compile(scene, camera);
  renderer.render(scene, camera);

  const dispose = () => {
    running = false;
    [lettersMesh, haloMesh, tunnel, dust].forEach((m) => m.geometry.dispose());
    bgGeo.dispose();
    [letterMat, haloMat, tunnelMat, dustMat, bgMat].forEach((m) => m.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  };

  return {
    state,
    nameWidth: NAME_W,
    render,
    resize,
    stop: () => {
      running = false;
    },
    dispose,
  };
}
