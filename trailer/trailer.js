/* ===== DIRECTOR DEL TRÁILER: juego real + cámara cinematográfica, tiempo determinista ===== */
const FPS = +(new URLSearchParams(location.search).get("fps") || 30), DT = 1 / FPS;
let T = 0, GT = 0;
const $ = id => document.getElementById(id), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sstep = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); }, lerp = (a, b, k) => a + (b - a) * k;
const NOCAM = new URLSearchParams(location.search).get("nocam") === "1";
const rcv = document.getElementById("c");
/* ---------- cámara ---------- */
const CAMK = []; // {t, fx, fy, z, rot}
function cam(t, fx, fy, z, rot = 0) { CAMK.push({ t, fx, fy, z, rot }); }
const IMPACTS = []; function impact(t, amp = 1) { IMPACTS.push({ t, amp }); }
const FLASHES = []; function flash(t, d = 0.35, a = 0.9, col = "#fff") { FLASHES.push({ t, d, a, col }); }
function camAt(t) {
  let a = CAMK[0], b = CAMK[CAMK.length - 1];
  for (let i = 0; i < CAMK.length - 1; i++) if (t >= CAMK[i].t && t < CAMK[i + 1].t) { a = CAMK[i]; b = CAMK[i + 1]; break; }
  if (t >= b.t) a = b;
  const k = a === b ? 0 : sstep((t - a.t) / (b.t - a.t)), fx = lerp(a.fx, b.fx, k), fy = lerp(a.fy, b.fy, k), z = lerp(a.z, b.z, k), rot = lerp(a.rot, b.rot, k);
  let sx = Math.sin(t * 1.3) * 3 + Math.sin(t * 2.9) * 1.4, sy = Math.cos(t * 1.1) * 2.5 + Math.sin(t * 3.3) * 1.2, sr = Math.sin(t * 0.7) * 0.15, sz = 0;
  for (const im of IMPACTS) { const d = t - im.t; if (d >= 0 && d < 0.6) { const e = Math.exp(-d * 7) * im.amp; sx += Math.sin(d * 90) * 18 * e; sy += Math.cos(d * 77) * 14 * e; sr += Math.sin(d * 60) * 1.1 * e; sz += e * 0.035; } }
  const zz = (z + sz) * 1.06, mx = 640 / zz, my = 360 / zz;
  return { fx: clamp(fx, mx, 1280 - mx), fy: clamp(fy, my, 720 - my), z: zz, rot: rot + sr, sx, sy };
}
/* ---------- textos y capas ---------- */
const CARDS = []; function tcard(t0, t1, html, o = {}) { CARDS.push({ t0, t1, html, y: o.y ?? 560, size: o.size ?? 64, sp: o.sp ?? 0.08, col: o.col, pop: o.pop ?? 1 }); }
const BARS = []; function bars(t, v) { BARS.push({ t, v }); }
const ENDB = []; function endb(t, v) { ENDB.push({ t, v }); }
const FADES = []; function fade_(t, v) { FADES.push({ t, v }); }
function curve(arr, t, def) { if (!arr.length) return def; let p = arr[0]; if (t <= p.t) return p.v; for (let i = 1; i < arr.length; i++) { const q = arr[i]; if (t <= q.t) return lerp(p.v, q.v, sstep((t - p.t) / Math.max(1e-6, q.t - p.t))); p = q; } return p.v; }
function overlays(t) {
  $("bt").style.height = $("bb").style.height = curve(BARS, t, 0) + "px"; $("fade").style.opacity = curve(FADES, t, 0); $("endbg").style.opacity = curve(ENDB, t, 0);
  let f = 0, col = "#fff"; for (const q of FLASHES) { const d = t - q.t; if (d >= 0 && d < q.d) { const v = q.a * (1 - d / q.d) ** 2; if (v > f) { f = v; col = q.col; } } } $("flash").style.opacity = f; $("flash").style.background = col;
  const el = $("txt"); let html = "", y = 560, size = 64, sp = 0.08, k = 1, scale = 1, c = null;
  for (const cd of CARDS) if (t >= cd.t0 && t < cd.t1) { html = cd.html; y = cd.y; size = cd.size; sp = cd.sp; c = cd.col; const a = clamp((t - cd.t0) / 0.25), b = clamp((cd.t1 - t) / 0.25); k = Math.min(a, b); scale = 1 + (1 - sstep(a)) * 0.25 * cd.pop + (t - cd.t0) * 0.012; break; }
  $("txtbg").style.opacity = html && y > 440 ? k : 0; el.innerHTML = html; el.style.top = y + "px"; el.style.fontSize = size + "px"; el.style.letterSpacing = sp + "em"; el.style.opacity = k; el.style.transform = `scale(${scale})`; el.style.color = c || "#fff2c8";
}
/* ---------- control del juego ---------- */
function setScene(name) { fade = { a: 0, dir: 0, next: null, fn: null }; scene = name; }
function ready() { return Object.values(IM).every(i => i.complete) && ICON.complete && document.fonts.status === "loaded"; }
window.__ready = ready;
const PLANS = [];
const DIG = {
  0: [[25, 8], [36, 16], [38, 32], [32, 46], [22, 48], [13, 40], [12, 22], [18, 10], [25, 8]],
  1: [[17, 18], [29, 8], [29, 48]],
  2: [[12, 18], [18, 9], [30, 9], [37, 18], [30, 30], [12, 47], [38, 47]],
  3: [[12, 12], [24, 8], [35, 14], [26, 26], [37, 35], [30, 47], [12, 44]],
  4: [[30, 8], [10, 34], [40, 34]], 5: [[36, 9], [14, 9], [13, 26], [28, 24], [38, 34], [30, 47], [12, 44]],
  6: [[34, 9], [18, 22], [12, 38], [22, 48], [36, 40], [30, 28], [16, 32]], 7: [[11, 10], [38, 10], [22, 48]],
  8: [[25, 8], [14, 16], [25, 26], [36, 36], [25, 48], [13, 38], [25, 26], [35, 16], [25, 8]], 9: [[36, 22], [26, 10], [14, 20], [26, 30], [36, 22], [34, 48]]
};
function dense(pts, step = 1.6) { const o = []; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step)); for (let k = 0; k < n; k++) o.push({ x: a[0] + (b[0] - a[0]) * k / n + (Math.random() - .5) * .6, y: a[1] + (b[1] - a[1]) * k / n + (Math.random() - .5) * .6 }); } const l = pts[pts.length - 1]; o.push({ x: l[0], y: l[1] }); return o; }
const DIG4 = { 4: [[[30, 8], [10, 34], [40, 34]], [[30, 8], [30, 48]]] };
const digStrokes = d => DIG4[d] ? DIG4[d].map(s => dense(s)) : [dense(DIG[d])];
const SIGPTS = (() => { const o = []; for (let i = 0; i <= 80; i++) { const u = i / 80; o.push([48 + u * 250, 658 + Math.sin(u * 22) * 15 * (1 - u * 0.4) - u * 6]); } return [o]; })();
function sigStrokes() { return SIGPTS.map(s => dense(s, 2.2)); }
// plan = parte que se firma sola con trazos que se van escribiendo
function plan(dur = 3, startT = T) { const P = { t0: startT, speed: 1, dur, p: null, st: [], started: false, done: false }; PLANS.push(P); return P; }
function buildSteps(P, p) {
  const e = p.expected, pl = p.player, S = P.speed; let at = 0.5 / S; const st = [];
  if (e.void) { st.push({ at: at + 0.8 / S, k: "void" }); return st; }
  st.push({ at, k: "box", i: e.box }); at += 0.55 / S;
  if (e.ask) { st.push({ at, k: "approve", v: e.approve }); at += 0.4 / S; }
  if (e.box === 1) { [e.d, e.w, e.m].forEach((v, g) => { if (!v) return; const tens = Math.floor(v / 10), un = v % 10; if (tens) { st.push({ at, k: "cell", idx: g * 2, d: tens, dur: 0.8 / S }); at += 0.9 / S; } st.push({ at, k: "cell", idx: g * 2 + 1, d: un, dur: 0.8 / S }); at += 0.9 / S; }); }
  st.push({ at, k: "sig", dur: 1.1 / S }); at += 1.25 / S; st.push({ at, k: "deliver" });
  const f = Math.max(0.25, P.dur / at); st.forEach(q => { q.at *= f; if (q.dur) q.dur *= f; }); return st;
}
function runPlans() {
  for (const P of PLANS) {
    if (P.done || T < P.t0) continue; const p = curParte(); if (!P.p) { if (!p || p.st !== "work" || PLANS.some(o => o !== P && o.p === p)) continue; P.p = p; P.st = buildSteps(P, p); P.start = T; }
    if (curParte() !== P.p && !P.p.st.match(/stamp|exit|void/)) { P.done = true; continue; }
    const pl = P.p.player, rel = T - P.start;
    for (const s of P.st) {
      if (rel < s.at) continue;
      if (s.k === "box" && !s.d) { s.d = 1; pl.boxes[s.i] = true; pl.mk = (pl.mk || 0) + 1; }
      else if (s.k === "approve" && !s.d) { s.d = 1; pl.approve = s.v; }
      else if (s.k === "void" && !s.d) { s.d = 1; voidParte(); P.done = true; }
      else if (s.k === "deliver" && !s.d) { s.d = 1; deliver(); P.done = true; impact(T, 1.3); flash(T, 0.22, 0.45, "#fff2c8"); }
      else if (s.k === "cell" || s.k === "sig") {
        const all = s.k === "cell" ? digStrokes(s.d) : sigStrokes(); if (!s.all) s.all = all; const tot = s.all.reduce((a, q) => a + q.length, 0), k = clamp((rel - s.at) / s.dur); let n = Math.round(tot * k); const out = [];
        for (const q of s.all) { if (n <= 0) break; out.push(q.slice(0, Math.max(1, n))); n -= q.length; }
        if (s.k === "cell") { const c = pl.cells[s.idx]; c.strokes = out; c.dirty = true; c.t = now + 0.2; } else pl.sig = out;
      }
    }
  }
}
/* ---------- guion ---------- */
const TEV = []; function at(t, fn) { TEV.push({ t, fn, done: false }); }
function runEvents() { for (const e of TEV) if (!e.done && T >= e.t) { e.done = true; try { e.fn(); } catch (er) { console.error("evento", e.t, er); } } }
let CLICKS = []; function clicks(t0, t1, per) { for (let t = t0; t < t1; t += per) CLICKS.push(t); }
function tbuild() { buildScript(); TEV.sort((a, b) => a.t - b.t); CAMK.sort((a, b) => a.t - b.t); }
window.__frame = function (i) {
  T = i / FPS; if (!window.__built) { window.__built = true; tbuild(); }
  runEvents(); runPlans(); runClicks(); autoDlg(); keepSafe(); GT += DT; __tick(GT * 1000); overlays(T);
  const c = NOCAM ? { fx: 640, fy: 360, z: 1, rot: 0, sx: 0, sy: 0 } : camAt(T); rcv.style.transform = `translate(${-(c.fx - 640) * c.z + c.sx}px,${-(c.fy - 360) * c.z + c.sy}px) scale(${c.z}) rotate(${c.rot}deg)`;
  return T;
};

/* ---------- piezas auxiliares ---------- */
let DLGW = 0;
function keepSafe() { if (!G || scene !== "play") return; G.stress = 0; G.over = false; if (G.queue.length < 3) spawn(false); for (const q of G.queue) { q.momChance = 0; q.insulted = false; } }
function autoDlg() { if (!window.__autoDlg) return; if (DLG.cur && DLG.done) { DLGW += DT; if (DLGW > 1.15) { DLGW = 0; dlgNext(); } } else DLGW = 0; }
function runClicks() { if (!window.__clk) return; while (CLICKS.length && CLICKS[0] <= T) { CLICKS.shift(); if (scene !== "clicker") continue; const a = T * 5; M.x = 330 + Math.cos(a) * 40; M.y = 400 + Math.sin(a * 1.3) * 60; const tb = CK.tier; ckClick(M.x, M.y); if (CK.tier > tb) { impact(T, 1.3); } } }
