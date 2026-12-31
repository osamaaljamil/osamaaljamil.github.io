/* ---------- The logo in the browser tab. A ring with one piece for each place in the lab, filled as the visitor opens them, with a tick when all are seen. When the visitor goes to another tab it becomes a warning light that blinks for a minute and then stays on, and the title says that the machine is still running. ---------- */
const TAB = (() => {
  const link = document.querySelector('link[rel=icon]'), seen = new Set(); let el = link, timer = 0, was = document.title, total = 12;
  const draw = fn => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64; g.fillStyle = '#23272c'; g.fillRect(0, 0, 64, 64); g.lineCap = g.lineJoin = 'round'; fn(g); return c.toDataURL(); };
  const line = (g, col, w, ...ls) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); ls.forEach(l => { for (let i = 0; i < l.length; i += 2) i ? g.lineTo(l[i], l[i + 1]) : g.moveTo(l[0], l[1]); }); g.stroke(); };
  const ring = () => draw(g => {
    const n = seen.size, a = Math.PI * 2 / total; g.lineCap = 'butt'; g.lineWidth = 11; for (let i = 0; i < total; i++) { const s = i * a - Math.PI / 2; g.strokeStyle = i < n ? '#45b0dc' : '#4b545f'; g.beginPath(); g.arc(32, 32, 23, s + a * .12, s + a * .88); g.stroke(); }
    g.lineCap = 'round'; if (n >= total) line(g, '#f2f5f8', 6, [23, 32, 30, 39, 42, 25]); else { g.fillStyle = '#f2f5f8'; g.beginPath(); g.arc(32, 32, 7, 0, 7); g.fill(); }
  });
  const lamp = on => draw(g => { g.fillStyle = '#9aa3ad'; g.fillRect(14, 46, 36, 9); g.fillStyle = on ? '#ff6b4a' : '#7a3a2e'; g.beginPath(); g.moveTo(20, 44); g.lineTo(20, 32); g.arc(32, 32, 12, Math.PI, 0); g.lineTo(44, 44); g.fill(); if (on) line(g, '#ff6b4a', 4, [32, 6, 32, 12], [10, 16, 15, 20], [54, 16, 49, 20]); });
  // a new element each time, because some browsers do not look at a changed address
  const show = href => { const n = link.cloneNode(); n.href = href; n.setAttribute('sizes', '64x64'); el.replaceWith(n); el = n; };
  const away = () => { if (timer) return; was = document.title; document.title = 'Machine still running…'; const on = lamp(true), off = lamp(false); let n = 0; show(on); timer = setInterval(() => { if (++n > 60) { clearInterval(timer); show(on); } else show(n % 2 ? off : on); }, 1000); };
  const back = () => { if (!timer) return; clearInterval(timer); timer = 0; document.title = was; show(ring()); };
  const look = () => document.hidden ? away() : back(); document.addEventListener('visibilitychange', look); addEventListener('pageshow', look); show(ring());
  return { seen: (id, all) => { total = all; if (seen.has(id)) return; seen.add(id); if (!timer) show(ring()); } };
})();
