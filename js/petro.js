/* ---------- PETROTH in 8 bits: its face for the game and the arcade box, and the small block letters. Used by the lab and by game.html. ---------- */
const PETRO = (() => {
  const F = { A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101711110F', H: '1111111F111111', I: '0E04040404040E', K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11191513111111', O: '0E11111111110E', P: '1E11111E101010', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E', W: '1111111515150A', Y: '11110A04040404', "'": '04040800000000', '!': '04040404040004' };
  const N = '#0b1f2b', W = '#eef2f1', G = '#b4bfc1', D = '#7d8a90', K = '#10141a', M = '#7fe0d2', R = '#ff6b4a', wide = s => [...s].reduce((q, c) => q + (c === ' ' ? 4 : c === "'" ? 4 : 6), -1);
  const text = (g, s, x, y, col, k = 1) => { g.fillStyle = col; for (const c of s) { const f = F[c]; if (f) for (let r = 0; r < 7; r++) { const v = parseInt(f.substr(r * 2, 2), 16); for (let i = 0; i < 5; i++) if (v >> 4 - i & 1) g.fillRect(x + (c === "'" ? i - 2 : i) * k, y + r * k, k, k); } x += (c === ' ' || c === "'" ? 4 : 6) * k; } };
  /* seen from the front, 50 by 44 blocks: the white cabin with its screen for a face, two floats and the roller between them. mood: hi, calm, happy, scan */
  const face = (g, X, Y, t, mood = 'calm', talk = false) => {
    const n = Math.floor(t * 8), up = Math.round(Math.sin(t * 2.4)), b = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(X + x, Y + y + up, w, h); }, shut = t % 3.7 < .13;
    b(24, 1, 1, 5, D); b(23, 0, 3, 2, n % 8 < 5 ? R : '#7a2f22');
    b(10, 6, 30, 22, W); b(9, 7, 32, 20, W); b(9, 25, 32, 2, G); b(39, 8, 2, 18, G); b(12, 9, 26, 12, N); b(11, 10, 28, 10, N); b(12, 9, 26, 1, '#16384a');
    const eye = x => { if (mood === 'happy') { b(x, 14, 1, 2, M); b(x + 1, 13, 1, 2, M); b(x + 2, 12, 2, 2, M); b(x + 4, 13, 1, 2, M); b(x + 5, 14, 1, 2, M); } else if (shut) b(x, 15, 6, 1, M); else { b(x, 12, 6, 6, M); b(x + (n % 34 > 26 ? 3 : 1), 13, 2, 2, '#fff'); } };
    if (mood === 'scan') { b(14, 14, 22, 2, '#1d5560'); b(14 + Math.round((Math.sin(t * 3.4) * .5 + .5) * 16), 12, 6, 6, M); } else { eye(16); eye(28); }
    b(13, 22, 3, 2, '#ffb3a1'); b(34, 22, 3, 2, '#ffb3a1'); if (talk && n % 2) { b(21, 21, 8, 5, K); b(22, 24, 6, 2, R); } else { b(20, 22, 1, 1, K); b(29, 22, 1, 1, K); b(21, 23, 8, 1, K); }
    if (mood === 'hi') { const a = n % 4 < 2 ? 0 : 3; b(41, 18, 3, 2, D); b(43 + (a ? 1 : 0), 12, 2, 7, D); b(42 + a, 8, 5, 5, K); b(42 + a, 7, 1, 2, K); b(44 + a, 6, 1, 2, K); b(46 + a, 7, 1, 2, K); }
    for (const x of [2, 36]) { b(x, 28, 12, 9, K); b(x + 1, 27, 10, 1, K); b(x + 1, 28, 10, 1, '#56626c'); b(x + 3, 32, 6, 1, '#2f3a42'); } b(14, 28, 22, 7, G); b(14, 28, 22, 1, W); b(14, 34, 22, 1, D); for (let i = 0; i < 6; i++) b(14 + i * 4, 29 + (n + i) % 5, 2, 1, D);
    for (let x = 0; x < 50; x++) { const v = Math.round(Math.sin(x * .3 + n * .5)); g.fillStyle = (x + n) % 9 < 5 ? '#d9fff5' : '#4fc4ba'; g.fillRect(X + x, Y + 37 + v, 1, 1); g.fillStyle = '#127a7c'; g.fillRect(X + x, Y + 38 + v, 1, 6 - v); }
  };
  /* from the side, 40 wide, going right */
  const boat = (g, X, Y, t) => { const n = Math.floor(t * 8), b = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(X + x, Y + y, w, h); }; b(8, 0, 19, 11, W); b(8, 10, 19, 1, G); b(15, 2, 13, 6, N); if (t % 3 < .13) b(21, 5, 4, 1, M); else { b(21, 3, 4, 4, M); b(24, 4, 1, 1, '#fff'); } b(12, -4, 1, 4, D); b(11, -5, 3, 2, n % 8 < 5 ? R : '#7a2f22'); b(0, 11, 31, 7, K); b(1, 11, 29, 1, '#56626c'); b(4, 14, 20, 1, M); b(31, 10, 7, 9, G); b(32, 9, 5, 11, W); b(33 + n % 3, 12 + (n >> 1) % 4, 1, 1, K); for (let i = 0; i < 5; i++) b(-4 - (n * 2 + i * 3) % 15, 17 + i % 3, 2, 1, '#eafff9'); };
  return { text, wide, face, boat, N, W, G, K, M, R };
})();
