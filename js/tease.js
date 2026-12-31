/* ---------- The cartoon on the start board, in 8 bits. A drop of oil hums along, sees PETROTH, panics and runs, hides under water while the boat looks for it, comes up to tease, and has to run again. It is a hint only: nothing here opens the game. Drawn on a small canvas about 13 times a second and stopped when the board goes. ---------- */
const TEASE = c => {
  const g = c.getContext('2d'), P = 2, LOOP = 15.4, F = { A: '0E11111F111111', E: '1F10101E10101F', H: '1111111F111111', I: '0E04040404040E', K: '11121418141211', L: '1010101010101F', N: '11191513111111', O: '0E11111111110E', P: '1E11111E101010', S: '0F10100E01011E', T: '1F040404040404', W: '1111111515150A', Y: '11110A04040404', '!': '04040404040004', '?': '0E110102040004' };
  const K = '#0a0a10', W = '#eef2f1', G = '#b4bfc1', INK = '#10141a'; let w = 0, h = 0, sea = 0, t = 0, n = 0, run = true, last = 0, poke = -9;
  const box = (a, b, m, q, s) => { g.fillStyle = s; g.fillRect(Math.round(a), Math.round(b), Math.round(m), Math.round(q)); }, ease = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
  const say = (s, a, b, col) => { for (const ch of s) { const f = F[ch]; if (f) for (let r = 0; r < 7; r++) { const v = parseInt(f.substr(r * 2, 2), 16); for (let i = 0; i < 5; i++) if (v >> 4 - i & 1) box(a + i, b + r, 1, 1, col); } a += ch === ' ' ? 4 : 6; } };
  const talk = (s, x, y) => { const m = [...s].reduce((q, ch) => q + (ch === ' ' ? 4 : 6), -1), a = Math.max(3, Math.min(w - m - 9, x - m / 2 - 3)), b = y - 15; box(a, b + 1, m + 6, 9, W); box(a + 1, b, m + 4, 11, W); box(Math.max(a + 2, Math.min(a + m + 1, x - 1)), b + 11, 3, 1, W); box(Math.max(a + 2, Math.min(a + m + 1, x - 1)) + 1, b + 12, 1, 1, W); say(s, a + 3, b + 2, INK); };
  const boat = (a, dir) => { const y = sea - 3 + Math.round(Math.sin(t * 2.6)); g.save(); if (dir < 0) { g.translate(Math.round(a) * 2 + 38, 0); g.scale(-1, 1); }
    box(a + 7, y - 4, 22, 4, INK); box(a + 10, y - 10, 16, 6, W); box(a + 10, y - 5, 16, 1, G); box(a + 9, y - 13, 18, 3, INK); box(a + 27, y - 2, 6, 2, INK); box(a, y, 31, 7, INK); box(a + 1, y, 29, 1, '#56626c'); box(a + 4, y + 3, 20, 1, '#45b0dc'); [[2, 3], [1, 5], [0, 7], [0, 7], [0, 7], [1, 5], [2, 3]].forEach(([q, l], i) => box(a + 31 + q, y - 1 + i, l, 1, i > 4 ? G : W)); box(a + 33 + n % 3, y + 1 + (n >> 1) % 3, 1, 1, INK); box(a - 2, y + (n % 2 ? 0 : 2), 1, n % 2 ? 6 : 2, G); for (let i = 0; i < 5; i++) box(a - 4 - (n * 2 + i * 3) % 15, sea + 1 + i % 3, 2, 1, '#eafff9'); g.restore(); };
  // the drop: calm with closed eyes, scared, cheeky with its tongue out, or only two eyes above the water
  const oil = (x, up, mood, look) => {
    x = Math.round(x); const y = Math.round(sea + 3 - up), s = mood === 'calm' ? (n >> 2) % 2 : 0, eye = (a, b, m, q, px, py) => { box(a, b, m, q, '#fff'); box(a + px, b + py, 1 + (m > 4), 1 + (m > 4), K); };
    if (mood === 'hide') { box(x - 7, sea, 15, 2, K); [-5, 1].forEach(e => { box(x + e - 1, sea - 5, 6, 6, K); if (t % 1.7 < .12) box(x + e, sea - 2, 4, 1, '#7a4a8f'); else eye(x + e, sea - 4, 4, 4, look < 0 ? 0 : 3, 1); }); return; }
    const r = [1, 3, 5, 9, 11, 13, 15, 15, 15, 13]; r.forEach((l, i) => box(x - (l >> 1) - (i > 6 ? s : 0), y - 13 + i + (i < 7 ? s : 0), l + (i > 6 ? s * 2 : 0), 1, K)); box(x - (15 >> 1) - s, y - 6, 15 + s * 2, 4, K); box(x - 5, y - 8 + s, 1, 3, '#8a4fa3'); box(x + 5, y - 5, 1, 2, '#1e6f6a');
    if (mood === 'calm') { [-4, 2].forEach(e => { box(x + e, y - 7, 1, 1, '#fff'); box(x + e + 1, y - 8, 2, 1, '#fff'); box(x + e + 3, y - 7, 1, 1, '#fff'); }); box(x - 1, y - 4, 3, 1, '#fff'); box(x - 2, y - 5, 1, 1, '#fff'); box(x + 2, y - 5, 1, 1, '#fff'); }
    if (mood === 'scared') { [-6, 1].forEach(e => eye(x + e, y - 10, 6, 6, look < 0 ? 0 : 4, 2)); box(x - 2, y - 3, 5, 3, '#ff6b4a'); box(x - 2, y - 3, 5, 1, '#7a2618'); for (let i = 0; i < 3; i++) { const f = (n + i * 2) % 6; box(x + (i - 1) * 9 + (i ? f >> 1 : -(f >> 1)), y - 14 - f, 1, 2, '#9fe3ff'); } if (up < 3) [-4, 3].forEach((e, i) => box(x + e, y - 1 + (n + i) % 2, 3, 2, K)); }
    if (mood === 'tease') { box(x - 5, y - 8, 4, 1, '#fff'); eye(x + 1, y - 10, 5, 5, look < 0 ? 0 : 3, 2); box(x - 3, y - 4, 7, 1, '#fff'); box(x - 1, y - 3, 4, 3 + (n >> 1) % 2, '#ff6b4a'); box(x, y - 2, 1, 2, '#c4452b'); }
  };
  const draw = () => {
    const A = Math.ceil(c.clientWidth / P), B = Math.ceil(c.clientHeight / P); if (!A) return; if (A !== w || B !== h) { w = c.width = A; h = c.height = B; } sea = h - 11; n = Math.floor(t * 8); const T = t % LOOP, wide = w > 230, mid = w * (wide ? .72 : .62), near = mid - (wide ? 66 : 56);
    ['#0b1f2b', '#0f2c39', '#143c49', '#1b505c'].forEach((q, i) => { const a = Math.round(sea * i / 4), b = Math.round(sea * (i + 1) / 4); box(0, a, w, b - a, q); if (i) for (let k = 0; k < w; k += 2) box(k, a - 1, 1, 1, q); }); for (let i = 0; i < w; i += 23) box(i + (i * 7) % 11, 3 + (i * 5) % Math.max(4, sea - 24), 1, 1, (i + n) % 5 ? '#7fb8bd' : '#fff');
    box(0, sea, w, h - sea, '#127a7c'); box(0, sea + 6, w, h, '#0c5a61');
    // who is where: first the boat comes up behind, then the chase to the right, the search back to the left, and the last dash
    const shake = n % 2 ? 1 : -1, step = Math.abs(Math.sin(t * 13)) * 4; let bx = -60, bd = 1, ox = 0, up = 0, mood = 'calm', look = -1, line = '';
    if (T < 6.6) bx = T < 3.9 ? mix(-46, near, ease(1, 3.2, T)) : mix(near, w + 14, Math.pow((T - 3.9) / 2.7, 1.5)); else if (T < 12.6) { bd = -1; bx = mix(w + 14, wide ? mid - 104 : -8, ease(8.4, 11.2, T)); } else bx = mix(wide ? mid - 104 : -8, w + 14, Math.pow(Math.min(1, (T - 12.6) / 2.6), 1.6));
    if (T < 2.9) { ox = mix(w + 12, mid, Math.min(1, T / 2.2)); up = Math.abs(Math.sin(t * 5)) * 2; line = T > .7 && T < 2.4 ? 'LA LA LA' : ''; }
    else if (T < 3.9) { mood = 'scared'; ox = mid + shake; up = Math.sin(Math.min(1, (T - 2.9) / .45) * Math.PI) * 10; line = T > 3 ? '!!!' : ''; }
    else if (T < 6.6) { mood = 'scared'; ox = mix(mid, w + 34, Math.pow((T - 3.9) / 1.9, 1.25)); up = step; line = T < 5.3 ? 'NOPE NOPE' : ''; }
    else if (T < 11.4) { mood = 'hide'; look = T < 9.7 ? 1 : -1; ox = mix(w + 12, mid, ease(6.8, 8, T)); line = T > 8 && T < 9.1 ? 'SHHH' : ''; if (Math.abs(bx + 19 - ox) < 26) mood = 'under'; }
    else if (T < 12.6) { mood = 'tease'; ox = mid; up = Math.abs(Math.sin((T - 11.4) * 8)) * 5; line = T > 11.5 ? 'TOO SLOW' : ''; }
    else { mood = 'scared'; ox = T < 13.1 ? mid + shake : mix(mid, w + 34, Math.pow((T - 13.1) / 1.5, 1.3)); up = T < 13.1 ? Math.sin((T - 12.6) * 6.28) * 8 : step; line = T < 13.9 ? 'EEK!' : ''; }
    const p = t - poke; if (p < .9 && mood !== 'under') { if (mood === 'calm' || mood === 'tease') mood = 'scared'; up += Math.sin(Math.min(1, p / .5) * Math.PI) * 9; line = 'HEY!'; }
    if (mood === 'hide') oil(ox, 0, mood, look); boat(bx, bd); if (mood === 'under') for (let i = 0; i < 4; i++) box(ox - 5 + i * 3, sea + 7 - (n + i * 3) % 7, 1, 1, '#d9fff5'); else if (mood !== 'hide') oil(ox, up, mood, look);
    if (mood === 'scared' && up < 5) for (let i = 0; i < 4; i++) box(ox - 9 - (n * 3 + i * 4) % 14, sea - (i + n) % 3, 1, 1, i % 2 ? K : '#d9fff5');
    for (let i = 0; i < w; i++) { const v = Math.round(Math.sin(i * .2 + n * .6)); box(i, sea + 2 + v, 1, 1, (i + n) % 8 < 4 ? '#d9fff5' : '#4fc4ba'); }
    if (line && ox < w + 6) talk(line, ox, sea - 13 - Math.min(up, wide ? 6 : 1)); say('OIL ON THE LOOSE', 9, 8, '#04141a'); say('OIL ON THE LOOSE', 8, 7, '#fff');
  };
  c.parentNode.onpointerdown = () => poke = t; const step = ms => { if (!run) return; if (ms - last > 70) { t += Math.min(.12, (ms - last) / 1000); last = ms; draw(); } requestAnimationFrame(step); }, stop = () => run = false; stop.at = s => { run = false; t = s; draw(); };
  if (CALM) stop.at(3.3); else requestAnimationFrame(step); return stop;
};
