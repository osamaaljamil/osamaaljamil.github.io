/* ---------- Renderer, baked light, materials, model decoding ---------- */
const PHONE = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 560;
/* If the browser closed the lab on this phone while it was in use, the next visits run in a lighter mode. The mark is taken off when the page is left in the normal way. */
const SAFE = PHONE && (() => { try { const s = localStorage, k = 'lab-open', on = v => s.setItem(k, v); if (s.getItem(k) === '1') s.setItem('lab-safe', Date.now() + 12096e5); addEventListener('pagehide', () => on('0')); addEventListener('pageshow', () => on('1')); document.addEventListener('visibilitychange', () => on(document.hidden ? '0' : '1')); on(document.hidden ? '0' : '1'); return +s.getItem('lab-safe') > Date.now(); } catch (_) { return false; } })();
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const $ = s => document.querySelector(s), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const T = THREE;
/* media lives in assets/ next to this page; 'd-photo' means assets/photo.webp */
const asset = id => { id = id.replace(/^d-/, ''); return 'assets/' + id + (id.startsWith('v-') ? '.mp4' : /^plex/.test(id) ? '.woff2' : /^(petroth|probes|hand)$/.test(id) ? '.bin' : '.webp') + (/^(lm0|lm1|probes)$/.test(id) ? '?v=4' : /^[pv]-heat$/.test(id) ? '?v=2' : ''); };
/* the ?v= of this script, passed on to the phone page files so a new release never mixes with cached old ones */
const REL = (document.currentScript.src.match(/\?.*/) || [''])[0];
/* every file is asked for once and shared, so boot can start the downloads long before a stage needs them. One retry if a request fails. */
const got = {}, once = (url, f) => { if (!got[url]) { got[url] = f().catch(() => new Promise(r => setTimeout(r, 700)).then(f)); got[url].catch(() => delete got[url]); } return got[url]; };
const load = (url, as) => once(url, async () => { const r = await fetch(url); if (!r.ok) throw new Error('missing ' + url); return r[as](); });
const bytes = async id => new Uint8Array(await load(asset(id), 'arrayBuffer'));
const addScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
async function gunzip(id) { const u = await bytes(id); if (window.DecompressionStream) return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); if (!window.pako) await addScript('https://cdnjs.cloudflare.com/ajax/libs/pako/2.1.0/pako.min.js'); return pako.ungzip(u); }
const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const picture = id => { const u = asset(id); return once(u, () => image(u)); };

let R, scene, cam, U, ENV;
/* uMain and uAcc fade the two baked light layers: room lights, and neon plus screens */
const uni = { uMain: { value: 0 }, uAcc: { value: 0 }, uTime: { value: 0 }, uLm0: { value: null }, uLm1: { value: null }, uP0: { value: null }, uP1: { value: null }, uP2: { value: null }, uP3: { value: null } };

function initRenderer(canvas) {
  R = new T.WebGLRenderer({ canvas, antialias: !SAFE, powerPreference: 'high-performance' });
  if (!R.capabilities.isWebGL2) throw new Error('webgl2');
  R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.2; R.autoClear = false; R.info.autoReset = false;
  scene = new T.Scene(); scene.background = new T.Color(0x050607); cam = new T.PerspectiveCamera(62, 1, .03, 30); cam.rotation.order = 'YXZ'; scene.add(cam);
}
/* A phone may take the graphics away while the page is in the background. three.js loads the rest again by itself; the reflection map has to be drawn again. */
function keepContext(canvas) {
  let wait; canvas.addEventListener('webglcontextlost', () => { clearTimeout(wait); wait = setTimeout(() => { mouse.off(); $('#ui').inert = true; LOADING.fail('The 3D view stopped.', { tip: 'Reload the page to start the lab again, or open the 2D portfolio.', again: 1, flat: openFlat }); }, 4000); });
  canvas.addEventListener('webglcontextrestored', () => { clearTimeout(wait); if (view.ready && !view.flat) { $('#load').classList.add('gone'); $('#load').innerHTML = ''; $('#ui').inert = false; } const old = ENV; if (!old) return; buildEnv(); [scene, HS2].forEach(s => s && s.traverse(o => { if (o.material && o.material.envMap === old) o.material.envMap = ENV; })); });
}
async function loadLight() {
  const [a, b, raw] = await Promise.all([picture('d-lm0'), picture('d-lm1'), gunzip('d-probes')]);
  const lm = i => { const t = new T.Texture(i); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; };
  uni.uLm0.value = lm(a); uni.uLm1.value = lm(b);
  const { nx, ny, nz } = GRID, n = nx * ny * nz;
  for (let q = 0; q < 4; q++) { const d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) d[i * 4 + c] = raw[(q * 3 + c) * n + i]; d[i * 4 + 3] = 255; } const t = new T.DataTexture3D(d, nx, ny, nz); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.minFilter = t.magFilter = T.LinearFilter; t.unpackAlignment = 4; t.needsUpdate = true; uni['uP' + q].value = t; }
}
/* A tiny stand-in room, blurred into a reflection map. Reflections are then corrected to the real walls in the shader. */
function buildEnv() {
  const s = new T.Scene(), add = (x, y, z, w, h, d, c, k = 1) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).convertSRGBToLinear().multiplyScalar(k), side: 2 })); m.position.set(x, y - 1.6, z); s.add(m); };
  add(0, -.05, 0, 12, .1, 9, 0x4a4a46); add(0, 3.45, 0, 12, .1, 9, 0x3a3c3e); add(0, 1.7, -4.55, 12, 3.4, .1, 0x8b8b84, .8); add(0, 1.7, 4.55, 12, 3.4, .1, 0x74746e, .7); add(6.05, 1.7, 0, .1, 3.4, 9, 0x83837c, .8); add(-6.05, 1.7, 0, .1, 3.4, 9, 0x83807a, .8);
  add(-.8, 2.7, -1.95, 2.8, .05, .2, 0xe8f1ff, 9); add(P.bar, 2.7, .55, 2.4, .05, .2, 0xe8f1ff, 9); add(P.bar2, 2.7, .72, 2.4, .05, .2, 0xf4f3ea, 8); add(3, 1.72, 4.4, 1.92, 1.08, .05, 0xaebccc, 1.1); add(P.arcade[0] + .2, 1.66, P.arcade[2] - .1, .1, .24, .6, 0xffb52e, 3); add(-1.2, 1.2, .7, .5, .4, .05, 0x2f9aa0, .5); add(4.1, 2.7, -.75, .2, .05, 2.2, 0xe8f1ff, 6); add(4.6, 2.7, 3, .2, .05, 1.6, 0xfff0dc, 5);
  add(5.9, 1.62, -.75, .05, 1.56, 3.2, 0xffffff, 1.1); add(-5.9, 1.66, 1.75, .05, 1.7, 3, 0xe9dcc2, 1); add(-.8, 1, -3.7, 3, 2, 1.5, 0xb0b5a8, .5); add(-.97, 1.36, -2.9, 1.4, .9, .1, 0xf0f6ff, 1.5); add(-5.6, 1.21, -2.1, .05, .56, 1, 0x4f86ff, 1.6); add(P.tank[0], .3, P.tank[2], 2, .1, 1.5, 0x1f5f5a, .35);
  const g = new T.PMREMGenerator(R); ENV = g.fromScene(s, .012, .05, 30).texture; g.dispose(); s.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
}
const GL_LIGHT = `
varying vec3 vWP; varying vec4 vM; uniform float uMain,uAcc,uTime; uniform highp sampler3D uP0,uP1,uP2,uP3;
#ifdef SHELL
varying vec2 vLm; uniform sampler2D uLm0,uLm1;
#endif
vec3 dec(vec3 c){return c*c*6.;}
vec3 baked(vec3 wn){
#ifdef SHELL
  return dec(texture2D(uLm0,vLm).rgb)*uMain+dec(texture2D(uLm1,vLm).rgb)*uAcc;
#else
  vec3 q=((vWP+wn*.1)-vec3(${GRID.o.map(x => x.toFixed(3))}))/vec3(${GRID.s.map(x => x.toFixed(5))}); q=(q+.5)/vec3(${GRID.nx}.,${GRID.ny}.,${GRID.nz}.);
  vec3 d0=(texture(uP1,q).xyz*2.-1.)*1.6,d1=(texture(uP3,q).xyz*2.-1.)*1.6;
  return dec(texture(uP0,q).rgb)*max(.06,1.+dot(d0,wn))*uMain+dec(texture(uP2,q).rgb)*max(.06,1.+dot(d1,wn))*uAcc;
#endif
}`;
/* One material family for the whole lab. Light comes from the bake, so there are no real-time lights or shadows to pay for. */
function labMat(o = {}, x = {}) {
  const { shell, ...rest } = x, m = new T.MeshStandardMaterial({ vertexColors: !x.noVC, envMap: ENV, roughness: .6, ...o });
  if (shell) m.defines = { ...m.defines, SHELL: 1 }; if (x.data !== false && !shell) m.defines = { ...m.defines, AMAT: 1 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni, x.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
varying vec3 vWP; varying vec4 vM;
#ifdef AMAT
attribute vec4 aMat;
#endif
#ifdef SHELL
attribute vec2 aLm; varying vec2 vLm;
#endif
${x.vp || ''}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${x.vn || ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${x.vv || ''}`).replace('#include <project_vertex>', `#include <project_vertex>
vWP=(modelMatrix*vec4(transformed,1.)).xyz;
#ifdef AMAT
vM=aMat;
#else
vM=vec4(-1.,0.,0.,0.);
#endif
#ifdef SHELL
vLm=aLm;
#endif
`);
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GL_LIGHT + (x.fp || ''));
    f = f.replace('#include <envmap_physical_pars_fragment>', T.ShaderChunk.envmap_physical_pars_fragment.replace(/reflectVec = inverseTransformDirection\( reflectVec, viewMatrix \);/g, `reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
vec3 bA=(vec3(6.,3.4,4.5)-vWP)/reflectVec,bB=(vec3(-6.,0.,-4.5)-vWP)/reflectVec,bM=max(bA,bB); reflectVec=vWP+reflectVec*max(0.,min(min(bM.x,bM.y),bM.z))-vec3(0.,1.6,0.);`));
    f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + (x.fc || '')).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nif(vM.x>=0.)roughnessFactor=vM.x;\n${x.fr || ''}`).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif(vM.x>=0.)metalnessFactor=vM.y;\n' + (x.fm || '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (x.fn || ''));
    f = f.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
vec3 wn=inverseTransformDirection(normal,viewMatrix); vec3 bk=baked(wn)${x.gain ? '*' + x.gain : ''}; irradiance+=bk*PI; iblIrradiance=vec3(0.);
float occ=clamp(dot(bk,vec3(.3,.59,.11))*1.5+.04,0.,1.1); radiance*=occ*mix(vec3(1.),bk/(dot(bk,vec3(.34))+.02),.35);`);
    f = f.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColorE*(vM.z*8.*uMain+vM.w*8.*uAcc);\n${x.fe || ''}`).replace('void main() {', 'void main() {\nvec3 vColorE=' + (x.noVC ? 'vec3(1.)' : 'vColor') + ';');
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => JSON.stringify([x.key || '', !!shell, x.data !== false]); return m;
}
/* flat screens and boards: a canvas or image on a plane */
/* a phone draws still pictures in normal memory: a second copy of each on the graphics chip is what it can least afford. video: the picture changes with a clip, so it stays on the chip */
const ctx2 = (c, video) => c.getContext('2d', PHONE && !video ? { willReadFrequently: true } : undefined);
const canvasTex = (w, h, draw, video) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = ctx2(c, video); draw(g, w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); t.g = g; return t; };
const plane = (w, h, mat) => new T.Mesh(new T.PlaneGeometry(w, h), mat);
const boardMat = (map, o = {}) => labMat({ map, roughness: o.r === undefined ? .7 : o.r, vertexColors: false }, { noVC: 1, data: false, key: 'board' + (o.gain || ''), gain: o.gain });
const glowMat = (map, k = 1, layer = 'uAcc') => { const m = new T.MeshBasicMaterial({ map }); m.onBeforeCompile = s => { s.uniforms.uK = uni[layer]; s.fragmentShader = s.fragmentShader.replace('uniform vec3 diffuse;', 'uniform vec3 diffuse;uniform float uK;').replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb*=uK*${k.toFixed(2)};`); }; m.customProgramCacheKey = () => layer + k; return m; };
let haloTex; const halo = (hex, w, h, o) => { haloTex = haloTex || canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.55)'); r.addColorStop(.35, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: haloTex, color: hex, transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: 2 })); m.userData.o = o; return m; };

/* CAD models: quantised, delta coded, gzipped at build time */
const MODELS = {};
async function loadModel(name) {
  if (MODELS[name]) return MODELS[name];
  const b = await gunzip('d-' + name), L = new DataView(b.buffer, b.byteOffset).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + L))); let o = 4 + L; const parts = {};
  for (const p of h.parts) {
    const n = p.n, take = k => b.subarray(o, o += k), lo = take(n * 3), hi = take(n * 3), nn = take(n * 3), ci = take(n), il = take(p.i), ih = take(p.i), pos = new Float32Array(n * 3), nor = new Int8Array(n * 3), col = new Uint8Array(n * 3), idx = new Uint16Array(p.i);
    for (let a = 0; a < 3; a++) { let l = 0; for (let i = 0; i < n; i++) { const z = lo[i + a * n] | hi[i + a * n] << 8; l = (l + ((z >>> 1) ^ -(z & 1))) << 16 >> 16; pos[i * 3 + a] = h.mn[a] + l / 32767 * h.sz[a]; nor[i * 3 + a] = nn[i + a * n] << 24 >> 24; } }
    const pal = p.pal.map(c => c.map(v => v < 12 ? v + 34 : v)); for (let i = 0; i < n; i++) { const c = pal[ci[i]]; for (let a = 0; a < 3; a++) col[i * 3 + a] = Math.round(Math.pow(c[a] / 255, 2.2) * 255); }
    let l = 0; for (let i = 0; i < p.i; i++) { const z = il[i] | ih[i] << 8; l += (z >>> 1) ^ -(z & 1); idx[i] = l; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3, true)); g.setAttribute('color', new T.BufferAttribute(col, 3, true)); g.setIndex(new T.BufferAttribute(idx, 1));
    if (p.uv) { const uv = new Uint16Array(n * 2), src = take(n * 4); for (let i = 0; i < n * 2; i++) uv[i] = src[i * 2] | src[i * 2 + 1] << 8; g.setAttribute('uv', new T.BufferAttribute(uv, 2, true)); }
    parts[p.name] = g;
  }
  return MODELS[name] = { parts, mn: h.mn, sz: h.sz };
}

