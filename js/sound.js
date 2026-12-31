/* ---------- The sound of the lab. Nothing is a recording: every sound is made here from noise and tones, and follows what the machines are doing at that moment. Quiet by design, softer with distance, and silent until the first click. HEAR holds what the machines do, written by scene.js on every frame. PETROTH floats still and is electric, so it makes no sound here. ---------- */
const SOUND = (() => {
  // the sound of each machine, built once for a sound card or, in the tests, for a file
  const build = ac => {
    const R0 = ac.sampleRate, noise = (sec, tilt) => { const b = ac.createBuffer(1, R0 * sec, R0), d = b.getChannelData(0); let a = 0, c = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (tilt === 2) d[i] = (a = (a + .02 * w) / 1.02) * 3.4; else if (tilt) { a = .985 * a + w * .12; c = .8 * c + w * .12; d[i] = (a + c + w * .1) * .8; } else d[i] = w; } const n = R0 * .05 | 0; for (let i = 0; i < n; i++) { const k = i / n, j = d.length - n + i; d[j] = d[j] * Math.sqrt(1 - k) + d[i] * Math.sqrt(k); } return Object.assign(b, { cut: n / R0 }); };
    const white = noise(4), pink = noise(5, 1), brown = noise(6, 2), G = (v, to) => { const g = ac.createGain(); g.gain.value = v; to && g.connect(to); return g; };
    const F = (type, f, q, to) => { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; }, S = (buf, to, rate = 1) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = buf.cut; s.loopEnd = buf.duration; s.playbackRate.value = rate; s.connect(to); s.start(0, Math.random() * 2); return s; }, O = (type, f, to) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(); return o; };
    const out = G(1), lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; lim.connect(ac.destination); out.connect(F('highpass', 48, .6, lim));
    // a small concrete room
    const ir = ac.createBuffer(2, R0 * .7, R0); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length; y += ((Math.random() * 2 - 1) - y) * (.55 - .4 * t); d[i] = y * Math.pow(1 - t, 3.2) * (i < R0 * .008 ? 0 : 1); } } const room = ac.createConvolver(); room.buffer = ir; const wet = G(.22, out); room.connect(wet);
    const place = () => { const p = ac.createStereoPanner ? ac.createStereoPanner() : G(1), g = G(0, p), lp = F('lowpass', 9000, .3, g); p.connect(out); p.connect(room); return { p, g, lp, in: lp }; }, B = { cnc: place(), print: place(), pc: place(), arcade: place() };
    // slow unevenness, so nothing sounds like a loop
    const drift = (hz, depth, param) => { const f = F('lowpass', hz, .5, G(depth, param)); S(brown, f, .7 + Math.random() * .5); };
    const c = B.cnc.in, N = {};
    N.hum = G(.05, c); O('sine', 100, G(.35, N.hum)); S(brown, F('lowpass', 210, .4, G(.6, N.hum)));
    N.sp = G(0, c); N.s1 = O('triangle', 40, G(.3, N.sp)); N.s2 = O('sine', 240, G(.1, N.sp)); N.s3 = O('sine', 482, G(.05, N.sp)); N.sb = F('bandpass', 1500, 1.6, G(.16, N.sp)); S(pink, N.sb);
    // the cut: every tooth that enters the metal opens the noise a little
    N.cut = G(0, c); const am = G(.55, N.cut), am2 = G(.8, am); N.tooth = O('sawtooth', 160, G(.4, am.gain)); N.turn = O('sine', 40, G(.2, am2.gain)); N.c1 = F('bandpass', 1100, 1.1, G(1, am2)); N.c2 = F('bandpass', 3300, 1.7, G(.75, am2)); S(white, N.c1); S(white, N.c2, .83); N.low = O('sawtooth', 160, F('bandpass', 420, .8, G(.13, N.cut)));
    N.chat = G(0, c); const ch = G(.5, N.chat); O('sine', 27, G(.45, ch.gain)); const cb = F('bandpass', 1350, 2.4, ch); O('sawtooth', 655, cb); O('sawtooth', 667, cb); S(white, F('bandpass', 2300, 5, ch));
    // coolant: the spray, and the water that runs down the door and into the tray
    N.wet = G(0, c); const sp = G(.6, N.wet), run = G(.5, N.wet); S(white, F('highpass', 1100, .4, F('lowpass', 6200, .4, sp))); drift(5, .5, sp.gain); S(pink, F('bandpass', 460, .9, run)); drift(11, 1.6, run.gain); S(white, F('bandpass', 880, 3, G(.22, run)), .5);
    N.ax = G(0, c); N.a1 = O('triangle', 300, G(.5, N.ax)); N.a2 = O('sine', 905, G(.16, N.ax)); S(pink, F('bandpass', 700, 1, G(.35, N.ax)));
    // printer: two stepper motors, the fans, the bed screw
    const p = B.print.in; N.x = G(0, p); N.x1 = O('triangle', 400, G(.6, N.x)); N.x2 = O('square', 400, F('lowpass', 1500, .7, G(.13, N.x))); N.y = G(0, p); N.y1 = O('triangle', 190, N.y); N.fan = G(0, p); S(pink, F('bandpass', 620, .5, G(1, N.fan))); S(white, F('bandpass', 2600, .6, G(.1, N.fan))); O('sine', 187, G(.045, N.fan)); O('sine', 374, G(.02, N.fan)); N.z = G(0, p); O('triangle', 118, N.z); O('triangle', 236, G(.4, N.z));
    // the fans of the PC and the air of the room
    S(pink, F('bandpass', 480, .5, G(.5, B.pc.in))); O('sine', 121, G(.04, B.pc.in)); const air = G(.012, out); S(brown, F('lowpass', 170, .4, air));
    const to = (q, v, t, k = .08) => q.setTargetAtTime(v, t, k);
    let line = { f: 300, dip: 0 }, until = -1, clicked = 0;
    // short sounds
    const puff = (t, buf, type, f0, f1, q, v, len, pan = 0, bus = out) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); s.buffer = buf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(.012, len * .3)); g.gain.exponentialRampToValueAtTime(.0001, t + len); if (l.pan) l.pan.value = pan; s.connect(f); f.connect(g); g.connect(l); l.connect(bus); if (bus === out) l.connect(room); s.start(t, Math.random() * 3); s.stop(t + len + .02); };
    const ping = (t, f0, f1, v, len, bus = out, type = 'sine') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(bus); o.start(t); o.stop(t + len + .02); };
    const one = {
      step: (t, n) => { const v = .8 + Math.random() * .4; puff(t, brown, 'lowpass', 260, 90, .7, .16 * v, .11, n ? .12 : -.12); puff(t + .012, white, 'bandpass', 1900, 1100, .8, .007 * v, .06, n ? .12 : -.12); },
      tick: t => { puff(t, white, 'bandpass', 2600, 1700, 1.6, .03, .028); ping(t, 1150, 760, .008, .04); },
      move: t => puff(t, pink, 'bandpass', 260, 620, .7, .022, .75),
      key: t => { puff(t, white, 'bandpass', 1500, 700, 1.2, .06, .05, 0, B.cnc.in); ping(t, 210, 120, .06, .07, B.cnc.in); },
      door: t => { puff(t, pink, 'bandpass', 420, 300, .8, .12, 1.1, 0, B.cnc.in); puff(t + 1.05, brown, 'lowpass', 300, 90, .7, .3, .14, 0, B.cnc.in); },
      tool: t => { [0, .16].forEach((d, i) => { puff(t + d, brown, 'lowpass', 700, 160, .8, .34 - i * .1, .12, 0, B.cnc.in); ping(t + d, 1650 - i * 420, 1500 - i * 400, .02, .16, B.cnc.in); }); puff(t + .3, white, 'highpass', 2600, 3800, .5, .05, .32, 0, B.cnc.in); },
      warn: t => [0, .2].forEach(d => { ping(t + d, 880, 878, .028, .13); ping(t + d, 1760, 1757, .006, .11); }),
      zip: t => puff(t, white, 'bandpass', 1500, 2500, 3, .02, .05, 0, B.print.in)
    };
    // the arcade box: a short tune on two square voices, then a rest
    const TUNE = [0, 7, 12, 16, 12, 7, 5, 9, 12, 17, 12, 9, 7, 11, 14, 19, 14, 11, 12, null, 16, 12, 24, null], BASS = [0, 5, 7, 0]; let beat = 0, next = 0;
    const tune = t => { if (next < t) next = t; while (next < t + .2) { const n = TUNE[beat], hz = q => 261.6 * Math.pow(2, q / 12); if (n != null) ping(next, hz(n), hz(n), .11, .13, sq, 'square'); if (beat % 6 === 0) ping(next, hz(BASS[beat / 6]) / 4, hz(BASS[beat / 6]) / 4, .16, .3, sq, 'triangle'); next += .15; if (++beat === TUNE.length) { beat = 0; next += 4.5; } } }, sq = F('lowpass', 2400, .5, B.arcade.in);
    // machine state to sound, some twenty times a second
    const set = (h, t, dt) => {
      const m = h.cnc, r = m.rpm / 2400, teeth = { mill: 4, bore: 1, drill: 2, chamfer: 3 }[m.kind] || 2, hz = Math.max(8, m.rpm / 60), over = Math.max(0, Math.min(1, (m.feed - 1.5) / 1.5)) * m.cut, load = m.cut * Math.pow(Math.max(.1, m.feed), .45);
      to(B.cnc.lp.frequency, 1500 + m.open * 9000, t, .15); to(N.sp.gain, m.rpm > 60 ? .1 + .12 * Math.min(1.3, r) : 0, t, .3); to(N.s1.frequency, hz, t, .35); to(N.s2.frequency, hz * 6, t, .35); to(N.s3.frequency, hz * 12.05, t, .35); to(N.sb.frequency, 500 + 1300 * r, t, .35);
      to(N.cut.gain, load * { mill: .36, bore: .2, drill: .32, chamfer: .18 }[m.kind || 'mill'], t, m.cut ? .07 : .04); to(N.tooth.frequency, hz * teeth, t, .1); to(N.low.frequency, hz * teeth, t, .1); to(N.turn.frequency, hz, t, .1); to(N.c1.frequency, { mill: 1100, bore: 2300, drill: 620, chamfer: 2900 }[m.kind] || 1100, t, .1); to(N.c2.frequency, { mill: 3300, bore: 4800, drill: 2100, chamfer: 5200 }[m.kind] || 3300, t, .1); to(N.chat.gain, over * .2, t, .12);
      to(N.wet.gain, m.wet * .2, t, .12); const a = Math.min(1, m.move / 1.1); to(N.ax.gain, a > .03 ? .035 + a * .06 : 0, t, .05); to(N.a1.frequency, 170 + a * 520, t, .05); to(N.a2.frequency, 520 + a * 1500, t, .05);
      // the head runs at a steady speed along a line and only slows where it turns, so the motors hold a note and dip
      const q = h.print, go = q.park > .02 ? 0 : 1; if (t > until) { line = [{ f: 250, dip: 0, y: .5 }, { f: 415, dip: 0, y: .6 }, { f: 560, dip: 5.5, y: 1 }, { f: 330, dip: 2.6, y: .8 }][Math.floor(Math.random() * 4)]; until = t + 2.5 + Math.random() * 4; go && one.zip(t); }
      const turn = Math.min(1, Math.abs(q.x) * 4), saw = line.dip ? .35 + .65 * Math.min(1, Math.abs(Math.sin(t * line.dip * Math.PI)) * 2.2) : 1; to(N.x.gain, go * (.03 + .075 * turn * saw), t, .025); [N.x1, N.x2].forEach((o, i) => to(o.frequency, line.f * (.45 + .55 * turn * saw) * (i ? 1.002 : 1), t, .022)); to(N.y.gain, go * .035 * line.y, t, .06); to(N.y1.frequency, 120 + line.f * .3 * (1.3 - turn * .5), t, .05); to(N.fan.gain, .035 + go * .075, t, .5); to(N.z.gain, q.park > .02 && q.park < .98 ? .07 : 0, t, .1);
    };
    return { ac, out, B, one, set, to, tune };
  };
  let E = null, off = false, st = 0, level = -1, foot = 0, busy = false, phone = false, kind = '', door = false, held = spin.hold; try { off = localStorage.getItem('lab-sound') === 'off'; } catch (_) {}
  const LOUD = .8, now = () => E.ac.currentTime + .01, can = () => E && !off && E.ac.state === 'running', play = (k, a) => { if (can()) E.one[k](now(), a); };
  // how loud all of it is: silent in the game (it has its own sound) and with sound off, lower under the phone and the drawings
  const mix2 = () => { if (!E) return; const v = off || !$('#game').hidden ? 0 : view.phone || view.sheet ? .3 : 1; if (v !== level) { level = v; E.to(E.out.gain, v * LOUD, now(), v ? .5 : .12); } };
  const show = () => { const b = $('#snd'); b.setAttribute('aria-pressed', String(!off)); b.setAttribute('aria-label', off ? 'Turn sound on' : 'Turn sound off'); b.title = off ? 'Sound is off' : 'Sound is on'; $('#keym span').textContent = off ? 'Sound on' : 'Mute'; };
  const start = () => { if (off || document.hidden) return; if (!E) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { E = build(new AC()); } catch (e) { console.warn(e); off = true; return show(); } E.out.gain.value = 0; mix2(); setInterval(mix2, 200); } if (E.ac.state !== 'running') E.ac.resume().catch(() => {}); };
  const toggle = () => { off = !off; try { localStorage.setItem('lab-sound', off ? 'off' : 'on'); } catch (_) {} if (!off) start(); mix2(); show(); if (E && off) setTimeout(() => off && E.ac.suspend(), 500); };
  ['pointerup', 'click', 'keydown', 'touchend'].forEach(k => addEventListener(k, start, { passive: true, capture: true })); document.addEventListener('visibilitychange', () => { if (!E) return; document.hidden ? E.ac.suspend() : off || E.ac.resume().catch(() => {}); });
  addEventListener('click', e => { if (e.target.closest && e.target.closest('button,a,.hot') && !e.target.closest('#snd,#keym')) play('tick'); }, true); $('#snd').onclick = $('#keym').onclick = toggle; show();
  // where each machine stands, how loud it is and how far it carries
  const AT = { cnc: [P.cnc[0], 1.2, P.cnc[2] + .3, .5, 1.5], print: [P.printer[0], 1.2, P.printer[2], .32, 1.05], pc: [P.tower[0], 1, P.tower[2], .16, .9], arcade: [P.arcade[0], 1.3, P.arcade[2], .3, .85] }, r = new T.Vector3();
  const tick = dt => {
    if (view.busy !== busy) { busy = view.busy; if (busy && view.ready) play('move'); } if (!!view.phone !== phone) { phone = !!view.phone; play('move'); }
    const C = HEAR.cnc, at = view.on === 'cnc'; if (C.kind !== kind) { if (kind) play('tool'); kind = C.kind; } if (at !== door) { door = at; play('door'); } if (spin.hold !== held) { held = spin.hold; play('key'); }
    const f = Math.floor(me.bob / Math.PI / 2 + .25), sp = Math.hypot(me.vx, me.vz); if (f !== foot) { foot = f; if (!view.on && !view.busy && sp > .5) play('step', f % 2); }
    if (!can() || (st += dt) < .045) return; const d1 = st, t = now(), focus = { cnc: 'cnc', print: 'print', pc: 'pc', game: 'arcade' }[view.on]; st = 0; r.set(1, 0, 0).applyQuaternion(cam.quaternion);
    for (const k in AT) { const [x, y, z, v, ref] = AT[k], dx = x - cam.position.x, dy = y - cam.position.y, dz = z - cam.position.z, d = Math.hypot(dx, dy, dz), g = v / (1 + Math.pow(d / ref, 2.1)); if (k === 'arcade' && d < 3.4) E.tune(t); E.to(E.B[k].g.gain, g * (focus ? focus === k ? 1.25 : .35 : 1), t, .15); if (E.B[k].p.pan) E.to(E.B[k].p.pan, clamp((dx * r.x + dz * r.z) / Math.max(.6, d), -1, 1) * .65, t, .12); }
    E.set(HEAR, t, d1);
  };
  ANIM.push(tick); addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && $('#game').hidden && !/INPUT/.test(e.target.tagName)) toggle(); });
  return { build, play, toggle, get state() { return { on: !off, live: can(), E }; } };
})();
