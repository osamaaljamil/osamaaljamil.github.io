/* ---------- The loading screen. An 8-bit PETROTH skimmer crosses an oil spill: where it has been the sea is clean, and how far it has got is how much of the lab has loaded. It is drawn in a worker where the browser can, so it keeps moving while the lab is being built. ---------- */
const LOADING = (() => {
  const film = () => {
    let c, g, w, h, sea, bed, back, goal = 0, at = 0, end = 0, sent = 0, t0 = 0, last = 0;
    const F = { A: '0E11111F111111', E: '1F10101E10101F', G: '0E11101711110F', H: '1111111F111111', I: '0E04040404040E', J: '0702020202120C', K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11191513111111', O: '0E11111111110E', S: '0F10100E01011E', T: '1F040404040404', 0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010204081F', 3: '1F02040201110E', 4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808', 8: '0E11110E11110E', 9: '0E11110F01020C', '%': '18190204081303' };
    const box = (x, y, a, b, s) => { g.fillStyle = s; g.fillRect(Math.round(x), Math.round(y), a, b); }, noise = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return n - Math.floor(n); };
    const say = (s, x, y, k, col) => { for (const ch of s) { const f = F[ch]; if (f) for (let r = 0; r < 7; r++) { const v = parseInt(f.substr(r * 2, 2), 16); for (let i = 0; i < 5; i++) if (v >> 4 - i & 1) box(x + i * k, y + r * k, k, k, col); } x += 6 * k; } }, middle = (s, y, k, col) => { const x = Math.round((w - (s.length * 6 - 1) * k) / 2); say(s, x, y + k, k, 'rgba(4,14,18,.7)'); say(s, x, y, k, col); };
    // bands of colour with a dithered edge, like an old console
    const bands = (y0, y1, cols, x0, x1) => { const n = cols.length, s = (y1 - y0) / n; cols.forEach((q, i) => { const a = Math.round(y0 + i * s), b = Math.round(y0 + (i + 1) * s); box(x0, a, x1 - x0, b - a, q); if (i) for (let x = x0; x < x1; x++) { if (x % 2 === 0) box(x, a - 1, 1, 1, q); if (x % 4 === 1) box(x, a - 2, 1, 1, q); } }); };
    const sheet = (W, H, fn) => { const s = typeof document === 'undefined' ? new OffscreenCanvas(W, H) : Object.assign(document.createElement('canvas'), { width: W, height: H }), keep = g; g = s.getContext('2d'); fn(); g = keep; return s; };
    const size = (W, H) => { w = c.width = Math.max(60, W); h = c.height = Math.max(60, H); sea = Math.round(h * (h > w ? .56 : .62)); bed = h - Math.round(h * .07);
      const world = clean => sheet(w, h, () => {
        bands(0, sea, clean ? ['#10384a', '#175062', '#22707c', '#3a9698', '#6fbdb2'] : ['#0a1a22', '#0d222b', '#122d36', '#193a42', '#23494e'], 0, w);
        const sx = Math.round(w * .77), r = Math.round(Math.min(w, h) * .075), sy = sea - Math.round(sea * .3); for (let y = -r; y <= r; y++) { const a = Math.round(Math.sqrt(r * r - y * y)); if (!(y > r * .2 && y % 3 === 0)) box(sx - a, sy + y, a * 2, 1, clean ? '#f4fbf3' : '#51686a'); }
        [[.1, .5, 17], [.44, .6, 13], [.9, .42, 15]].forEach(([x, y, l]) => { x = Math.round(x * w); y = Math.round(y * sea); const q = clean ? '#b9ded6' : '#2d4a50'; box(x, y, l, 2, q); box(x + 3, y - 2, l - 8, 2, q); box(x - 3, y + 2, l + 7, 1, q); });
        // the tanker on the horizon
        const k = clean ? '#1b4a55' : '#0a161b', tx = Math.round(w * .3); box(tx, sea - 5, 34, 3, k); box(tx + 1, sea - 2, 32, 2, k); box(tx + 3, sea - 11, 7, 6, k); box(tx + 5, sea - 14, 2, 3, k); box(tx + 15, sea - 7, 2, 2, k); box(tx + 21, sea - 7, 2, 2, k); box(tx + 27, sea - 8, 1, 3, k);
        bands(sea, h, clean ? ['#25b3a8', '#1b9a96', '#147f82', '#0f656c', '#0c4f58'] : ['#10343a', '#0d2a30', '#0b2329', '#091c22', '#07161b'], 0, w);
        for (let x = 0; x < w; x++) { const y = bed + Math.round(Math.sin(x * .07) * 1.6 + Math.sin(x * .19)); box(x, y, 1, h - y, clean ? '#c9b98c' : '#2a2d2a'); if (noise(x, 3) > .7) box(x, y + 2 + noise(x, 4) * 4, 1, 1, clean ? '#a89a72' : '#1e211f'); if (noise(x, 9) > .93) for (let i = 0, l = 4 + noise(x, 5) * 7; i < l; i++) box(x + (i >> 1) % 2, y - i, 1, 1, clean ? '#2f8f5b' : '#16241f'); }
      }); back = [world(true), world(false)]; };
    // PETROTH from the side: hull with its name, black frame, white box with the dark lid, the white drum in front and the propeller behind
    const boat = (x, y, n) => {
      const K = '#14181c', D = '#0a0d10', L = '#46525b';
      box(x + 7, y - 5, 27, 5, K); box(x + 9, y - 6, 23, 1, L); box(x + 31, y - 3, 9, 3, K); box(x + 38, y - 2, 4, 2, K);
      box(x + 11, y - 13, 19, 8, '#eef2f1'); box(x + 11, y - 7, 19, 2, '#b4bfc1'); box(x + 8, y - 11, 3, 5, '#d5dcdc'); box(x + 10, y - 16, 21, 3, K); box(x + 11, y - 17, 19, 1, L); box(x + 9, y - 15, 2, 3, '#eef2f1'); box(x + 30, y - 15, 2, 3, '#eef2f1');
      box(x + 1, y, 36, 9, K); box(x, y + 1, 38, 7, K); box(x + 2, y, 34, 1, L); box(x + 2, y + 8, 34, 1, D);
      ['75744', '74647', '72222', '65655', '75557', '72222', '55755'].forEach((f, i) => { for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (+f[r] >> 2 - b & 1) box(x + 5 + i * 4 + b, y + 2 + r, 1, 1, '#f2f5f4'); });
      // the drum
      const dx = x + 38, dy = y - 1; [[3, 4], [1, 8], [1, 8], [0, 10], [0, 10], [0, 10], [0, 10], [1, 8], [1, 8], [3, 4]].forEach(([a, l], i) => box(dx + a, dy + i, l, 1, i > 6 ? '#b4bfc1' : '#eef2f1')); for (let i = 0; i < 6; i++) { const a = n * .35 + i * 1.047; box(dx + 4.5 + Math.cos(a) * 4.2, dy + 4.5 + Math.sin(a) * 4.2, 1, 1, '#4a565d'); } box(dx + 3, dy + 3, 4, 4, '#c3cccd'); box(dx + 4, dy + 4, 2, 2, '#14181c');
      box(x - 3, y + 3, 3, 2, L); n % 2 ? box(x - 5, y, 2, 8, '#8d9aa1') : box(x - 5, y + 2, 2, 4, '#8d9aa1');
    };
    const fish = (x, y, d, q) => { box(x, y, 6, 3, q); box(x + 1, y - 1, 4, 1, q); box(x + 1, y + 3, 4, 1, q); box(d > 0 ? x - 2 : x + 6, y - 1, 2, 2, q); box(d > 0 ? x - 2 : x + 6, y + 2, 2, 2, q); box(d > 0 ? x + 4 : x + 1, y, 1, 1, '#0b2a30'); };
    const draw = t => {
      const n = Math.floor(t * 8), B = 48, from = w < 160 ? -22 : Math.round(w * .02), x = Math.round(at < .85 ? from + (w - 45 - from) * at / .85 : w - 45 + 51 * (at - .85) / .15), y = sea - 4 + Math.round(Math.sin(t * 2.6) * .9), f = at >= 1 ? w + 60 : x + B - 3, wave = (i, k) => Math.round(Math.sin(i * .16 + n * .5) * 1.1 + Math.sin(i * .07 - n * .3) * (k || .8));
      g.drawImage(back[1], 0, 0); const cut = Math.max(0, Math.min(w, f)); if (cut) g.drawImage(back[0], 0, 0, cut, h, 0, 0, cut, h);
      if (f < w) for (let i = 0; i < h; i += 2) { const l = Math.floor(noise(i, n >> 2) * 6); if (l) g.drawImage(back[0], cut, i, Math.min(l, w - cut || 1), 2, cut, i, Math.min(l, w - cut || 1), 2); }
      // clean water behind, oil ahead
      for (let i = 0; i < cut; i++) { const v = wave(i); if (v < 0) box(i, sea + v, 1, -v, '#25b3a8'); if ((i + n) % 9 < 5) box(i, sea + v, 1, 1, '#d9fff5'); else box(i, sea + v, 1, 1, '#7fe0d2'); if (noise(i, n >> 2) > .985) box(i, sea + 3 + noise(i, 2) * 12, 3, 1, '#7fe0d2'); }
      const thick = Math.max(6, Math.round(h * .06)); for (let i = cut; i < w; i++) { const v = wave(i, .5), near = Math.max(0, 1 - (i - f) / 12), q = thick - near * 2 + (noise(i >> 1, 1) * 3 | 0); box(i, sea + v - 1, 1, q, '#0a0a10'); box(i, sea + v - 1, 1, 1, ['#5f2f74', '#1e6f6a', '#8c4a2c', '#2b2f45'][((i + n) >> 2) % 4]); if (noise(i, 7) > .8) box(i, sea + v + 2 + noise(i, 8) * 3, 2, 1, ['#3c2150', '#174b4a', '#4e2c22'][i % 3]); if (noise(i, 6) > .95) box(i, sea + v + q, 1, 1 + ((n + i) % 5), '#0a0a10'); }
      const life = [[.16, .4, 1, '#ff9a6b'], [.38, .62, -1, '#f4f7f2'], [.62, .34, 1, '#ff9a6b'], [.84, .6, -1, '#f4f7f2']]; life.forEach(([a, b, d, q], i) => { const px = Math.round(a * w + Math.sin(t * .5 + i * 2) * w * .05), dir = Math.cos(t * .5 + i * 2) > 0 ? 1 : -1; if (px + 10 < f - 6) fish(px, Math.round(sea + 10 + (bed - sea - 18) * b), dir, q); });
      // foam behind, and the oil the drum pulls in
      for (let i = 0; i < 9; i++) { const a = (n * 1.7 + i * 5) % 26, px = x - 6 - a; if (px > 0) box(px, sea + 1 + (i * 3 + n) % 4, a > 14 ? 1 : 2, 1, '#eafff9'); }
      boat(x, y, n); if (f < w) for (let i = 0; i < 6; i++) { const a = 1 - (t * 1.6 + i / 6) % 1; box(f + 2 + a * 11, sea + 1 - Math.sin(a * 3.1) * 4 + i % 3, 2, a > .5 ? 2 : 1, i % 3 ? '#0a0a10' : '#5f2f74'); } for (let i = 0; i < 4; i++) { const a = (t * 1.3 + i / 4) % 1; box(x + 41 - a * 9, y - 1 - Math.sin(a * 2.2) * 4, 1, 1, '#0a0a10'); }
      const k = Math.max(1, Math.floor(w * .84 / 84)), top = Math.round(h * (h > w ? .15 : .1)); middle('OSAMA AL JAMIL', top, k, '#ffffff'); const s = (w < 160 ? 'SKIMMING OIL ' : 'SKIMMING THE OIL ') + String(Math.min(100, Math.round(at / .85 * 100))).padStart(2, '0') + '%', k2 = Math.max(1, Math.min(k - 1, Math.floor(w * .8 / (s.length * 6)))); middle(s, top + 7 * k + 5 * k2, k2, '#cfe9e4');
    };
    const step = ms => { t0 = t0 || ms; const dt = Math.min(.1, (ms - (last || ms)) / 1000); last = ms; if (end) at = Math.min(1, at + dt * Math.max(.5, (1 - at) * 2.4)); else at += (goal * .845 - at) * Math.min(1, dt * 2.6); if (c) draw((ms - t0) / 1000); if (end && at >= 1 && !sent) { sent = 1; api.over && api.over(); } };
    const api = { init: (cv, W, H) => { c = cv; g = c.getContext('2d'); size(W, H); }, size, goal: p => goal = Math.max(goal, p), end: () => end = 1, step, stop: 0 }; return api;
  };
  const el = document.getElementById('load'), cv = document.getElementById('sea'), dims = () => { const W = innerWidth, H = innerHeight, p = Math.max(2, Math.round(Math.max(W / 215, Math.min(W, H) / 125))); cv.style.width = Math.ceil(W / p) * p + 'px'; cv.style.height = Math.ceil(H / p) * p + 'px'; return [Math.ceil(W / p), Math.ceil(H / p)]; };
  let post, over, kill = () => {}; const done = new Promise(r => over = r);
  try {
    if (!cv.transferControlToOffscreen || !window.Worker) throw 0;
    const src = `const f=(${film})();f.over=()=>postMessage(1);const go=ms=>{f.step(ms);requestAnimationFrame(go)};onmessage=e=>{const[k,...a]=e.data;f[k](...a);if(k==='init'){f.step(performance.now());requestAnimationFrame(go)}}`, url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), w = new Worker(url);
    const o = cv.transferControlToOffscreen(); w.onmessage = over; w.postMessage(['init', o, ...dims()], [o]); post = (...a) => w.postMessage(a); kill = () => { w.terminate(); URL.revokeObjectURL(url); };
  } catch (_) { const f = film(); let run = 1; f.over = over; f.init(cv, ...dims()); const go = ms => { if (!run) return; f.step(ms); requestAnimationFrame(go); }; go(performance.now()); post = (k, ...a) => f[k](...a); kill = () => run = 0; }
  /* The lab cannot be shown. The page says why and offers the rest of the portfolio: the 2D page, the CV and the profiles. It needs nothing but this file, so it also works when the 3D library is missing. */
  let dead = false; const stop = () => { removeEventListener('resize', fit); kill(); cv.remove(); };
  const fail = (why, o = {}) => {
    dead = true; stop(); ['role', 'aria-label', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow'].forEach(a => el.removeAttribute(a)); el.classList.remove('gone'); el.classList.add('fail');
    el.innerHTML = '<div id="nolab"><p class="nm">S. M. Osama Al Jamil</p><div role="alert"><p class="why"></p><p class="tip"></p></div><div class="go"></div><p class="ml"><a href="mailto:osama.al.jamil.ipe@gmail.com">osama.al.jamil.ipe@gmail.com</a></p></div>'; el.querySelector('.why').textContent = why; el.querySelector('.tip').textContent = o.tip || ''; el.querySelector('.tip').hidden = !o.tip;
    const go = el.querySelector('.go'), add = (t, u, f) => { const b = document.createElement(u ? 'a' : 'button'); b.className = 'btn' + (go.children.length ? '' : ' main'); b.textContent = t; if (u) b.href = u; else { b.type = 'button'; b.onclick = () => f(b); } go.append(b); return b; };
    if (o.again && !o.flat) add('Reload the page', '', () => location.reload()); if (o.flat) add('Open 2D portfolio', '', o.flat); if (o.again && o.flat) add('Reload the page', '', () => location.reload());
    add('Download CV', 'Osama_Al_Jamil_CV.pdf').download = 'Osama_Al_Jamil_CV.pdf'; for (const [t, u] of [['LinkedIn', 'https://www.linkedin.com/in/osama-al-jamil-9243733ba'], ['GitHub', 'https://github.com/osamaaljamil']]) { const a = add(t, u); a.target = '_blank'; a.rel = 'noopener'; }
  };
  const fit = () => post('size', ...dims()); addEventListener('resize', fit);
  return { fail, set: p => { if (dead) return; post('goal', p); el.setAttribute('aria-valuenow', Math.round(p * 100)); },
    // the last stretch: the skimmer runs to the far side, then the lab may show
    end: () => { post('end'); return Promise.race([done, new Promise(r => setTimeout(r, 1800))]); }, close: () => { removeEventListener('resize', fit); setTimeout(() => { kill(); cv.remove(); }, 700); } };
})();
