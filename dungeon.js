/* ===== DUNGEON DEL INSTITUTO: salas, vapeadores y humo. Dispara pergaminos (autoshot incluido) ===== */
const DG_BEST_KEY = "ftp_dg_best";
const DG_ROOMS = [["Pasillo de 1º", "#3d3a5c", "#2e2b4a"], ["Baños del patio", "#2f5a5a", "#234646"], ["Gimnasio", "#5a4a2f", "#463a23"], ["Cafetería", "#5a3a3a", "#462a2a"], ["Laboratorio", "#2f5a3a", "#234628"], ["Biblioteca", "#4a3a5a", "#382a46"], ["Sala de profes", "#5a553a", "#46422a"], ["Azotea", "#3a4a5a", "#2a3846"]];
const DG_UPS = [
  { id: "rate", ic: "📜", name: "Pergamino veloz", desc: "+25 % cadencia de disparo", fn: s => s.rate *= 1.25 },
  { id: "dmg", ic: "🖋️", name: "Tinta fuerte", desc: "+1 de daño", fn: s => s.dmg += 1 },
  { id: "pierce", ic: "🪡", name: "Pergamino perforante", desc: "Atraviesa 1 enemigo más", fn: s => s.pierce += 1 },
  { id: "multi", ic: "🔱", name: "Triple pergamino", desc: "+1 pergamino por disparo", fn: s => s.multi += 1 },
  { id: "speed", ic: "👟", name: "Zapatillas veloces", desc: "+12 % de velocidad", fn: s => s.speed *= 1.12 },
  { id: "hp", ic: "☕", name: "Café de sala de profes", desc: "+1 corazón máximo y te cura", fn: (s, g) => { g.maxHp += 1; g.hp = g.maxHp; } },
  { id: "shield", ic: "🗂️", name: "Escudo de carpeta", desc: "Bloquea 1 golpe cada sala", fn: s => s.shield += 1 },
  { id: "magnet", ic: "🧲", name: "Imán de monedas", desc: "Atrae monedas desde más lejos", fn: s => s.magnet += 70 }
];
let DG = null; const dgKeys = {};
const DG_SAVE = "ftp_dg_save_v1", DG_PERM = [
  { id: "hp", ic: "❤️", name: "Corazón extra", desc: "+1 corazón al empezar", base: 60, mul: 1.8, max: 5 },
  { id: "dmg", ic: "🖋️", name: "Tinta reforzada", desc: "+1 de daño al empezar", base: 150, mul: 2.4, max: 3 },
  { id: "rate", ic: "📜", name: "Pergaminos ligeros", desc: "+10 % de cadencia", base: 50, mul: 1.6, max: 8 },
  { id: "speed", ic: "👟", name: "Suela de goma", desc: "+5 % de velocidad", base: 40, mul: 1.6, max: 6 },
  { id: "magnet", ic: "🧲", name: "Imán de bolsillo", desc: "Las monedas vienen de más lejos", base: 30, mul: 1.5, max: 5 },
  { id: "multi", ic: "🔱", name: "Pergamino doble", desc: "+1 pergamino por disparo", base: 700, mul: 1, max: 1 },
  { id: "luck", ic: "🍀", name: "Suerte de delegado", desc: "+25 % de power-ups", base: 120, mul: 1.9, max: 4 }
];
let DGS = (() => { try { return Object.assign({ coins: 0, lv: {}, runs: 0, kills: 0 }, JSON.parse(localStorage.getItem(DG_SAVE) || "{}")); } catch (e) { return { coins: 0, lv: {}, runs: 0, kills: 0 }; } })();
let dgDirty = 0; const dgSaveS = () => { try { localStorage.setItem(DG_SAVE, JSON.stringify(DGS)); } catch (e) { } dgDirty = 0; };
const dgPl = id => DGS.lv[id] || 0, dgPCost = u => Math.round(u.base * Math.pow(u.mul, dgPl(u.id)));
const dgBest = () => { try { return +localStorage.getItem(DG_BEST_KEY) || 0; } catch (e) { return 0; } };
function dgStart() {
  DG = { t: 0, room: 0, hp: 5, maxHp: 5, score: 0, coins: 0, kills: 0, st: { rate: 3.2, dmg: 1, pierce: 0, multi: 1, speed: 1, shield: 0, magnet: 60 }, shieldLeft: 1, p: { x: 640, y: 480, vx: 0, vy: 0, face: 1, inv: 0, ph: 0, cd: 0 }, fx: { rapid: 0, dmg: 0, speed: 0, shield: 0, freeze: 0 }, magAll: 0, bul: [], foes: [], shots: [], parts: [], pick: [], txt: [], q: [], state: "intro", stT: 0, cards: [], auto: true, shake: 0, paused: false, hint: 7, look: look(false), floor: null, banner: "", bossMax: 0 };
  DG.p.look = avLook(); DG.floor = dgFloor(0); DG.state = "shop"; DG.stT = 0; DGS.runs++; dgSaveS();
}
const DGM_KEY = "ftp_dg_main";
function dgPend() { try { return +localStorage.getItem(DGM_KEY) || 0; } catch (e) { return 0; } }
function dgToMain(n) { if (n > 0) try { localStorage.setItem(DGM_KEY, String(dgPend() + n)); } catch (e) { } }
function dgMainTotal() { return dgPend() + (typeof saveCache !== "undefined" && saveCache ? saveCache.coins || 0 : 0) + (typeof G !== "undefined" && G && !G.over ? 0 : 0); }
function dgBegin() { const g = DG, st = g.st; g.maxHp = 5 + dgPl("hp"); g.hp = g.maxHp; st.dmg += dgPl("dmg"); st.rate *= 1 + 0.1 * dgPl("rate"); st.speed *= 1 + 0.05 * dgPl("speed"); st.magnet += 25 * dgPl("magnet"); st.multi += dgPl("multi"); dgRoomStart(); }
function dgFloor(i) { const r = DG_ROOMS[i % DG_ROOMS.length], c = document.createElement("canvas"); c.width = 1280; c.height = 720; const x = c.getContext("2d");
  x.fillStyle = r[2]; x.fillRect(0, 0, 1280, 720); for (let j = 0; j < 18; j++) for (let k = 0; k < 10; k++) { x.fillStyle = (j + k) % 2 ? r[1] : r[2]; x.fillRect(40 + j * 68, 100 + k * 58, 68, 58); }
  x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(0, 0, 1280, 100); x.fillStyle = "#1a1018"; x.fillRect(0, 96, 1280, 8);
  for (let k = 0; k < 14; k++) { x.fillStyle = k % 3 ? "#4a6a8a" : "#8a5a3a"; x.fillRect(30 + k * 88, 30, 66, 62); x.strokeStyle = "#111"; x.lineWidth = 3; x.strokeRect(30 + k * 88, 30, 66, 62); x.fillStyle = "#ccc"; x.fillRect(58 + k * 88, 58, 8, 14); }
  x.fillStyle = "rgba(0,0,0,.4)"; x.fillRect(0, 100, 40, 620); x.fillRect(1240, 100, 40, 620); x.fillRect(0, 696, 1280, 24);
  x.strokeStyle = "#0a0610"; x.lineWidth = 6; x.strokeRect(40, 100, 1200, 596); return c; }
function dgRoomStart() {
  const g = DG, i = g.room, boss = (i + 1) % 5 === 0, n = boss ? 5 + Math.floor(i / 5) * 2 : Math.min(70, 5 + Math.floor(i * 3)), gap = Math.max(0.22, 0.7 - i * 0.025); g.floor = dgFloor(i); g.foes = []; g.shots = []; g.q = []; g.banner = DG_ROOMS[i % DG_ROOMS.length][0]; g.shieldLeft = g.st.shield; g.bossMax = 0;
  const types = ["vape", "vape", "run"]; if (i >= 1) types.push("nube"); if (i >= 3) types.push("nube", "vape", "run"); if (i >= 5) types.push("tank", "tank"); if (i >= 8) types.push("run", "vape", "tank");
  if (boss) g.q.push({ at: 0.8, type: "boss" }); for (let k = 0; k < n; k++) g.q.push({ at: 1.2 + k * (boss ? Math.max(0.8, 1.6 - i * 0.03) : gap), type: pick(types) });
  if (!boss && i >= 2) for (let k = 0; k < Math.floor(i / 3); k++) g.q.push({ at: 1.6 + k * 3.2 + rnd(0, 1), type: pick(["run", "run", "vape"]), pack: 3 + Math.floor(i / 6) });
  g.state = "intro"; g.stT = 0; Snd.bell(); ckSfx.jingle(4, true);
}
function dgSpawn(type) {
  const side = DG.sideForce != null ? DG.sideForce : Math.floor(Math.random() * 4), x = side === 0 ? 80 : side === 1 ? 1200 : rnd(120, 1160), y = side === 2 ? 130 : side === 3 ? 660 : rnd(150, 650), lk = look(Math.random() < 0.5), r = DG.room;
  const base = { type, x, y, lk, ph: rnd(0, 6), t: rnd(0, 1), hp: 3, max: 3, cd: rnd(1, 2.4), r: 22, sp: 70, flash: 0, tele: 0.6, dir: Math.random() < 0.5 ? 1 : -1 };
  if (type === "vape") Object.assign(base, { hp: 3 + Math.floor(r / 3), sp: 85 }); if (type === "run") Object.assign(base, { hp: 2 + Math.floor(r / 4), sp: 150 + r * 6, r: 20 }); if (type === "nube") Object.assign(base, { hp: 6 + Math.floor(r / 2), sp: 55, r: 26 });
  const hm = 1 + r * 0.2, sm = 1 + Math.min(0.9, r * 0.045); base.hp *= hm; base.sp *= sm;
  if (type === "tank") Object.assign(base, { hp: (14 + r * 2) * 1, sp: 38 * sm, r: 30 });
  if (type !== "boss" && r >= 3 && Math.random() < Math.min(0.35, 0.06 + r * 0.025)) { base.elite = 1; base.hp *= 2.6; base.r += 4; base.sp *= 0.9; base.cd *= 0.6; }
  base.hp = Math.round(base.hp);
  if (type === "boss") Object.assign(base, { hp: 55 + r * 14, sp: 45, r: 46, cd: 1.6, x: 640, y: 190, phase: 0 }); base.max = base.hp; if (type === "boss") DG.bossMax = base.hp; DG.foes.push(base);
  for (let k = 0; k < 8; k++) DG.parts.push({ x, y, vx: rnd(-90, 90), vy: rnd(-90, 90), t: 0, life: 0.5, c: "#cfd8e8", r: 4 });
}
const dgNear = () => { let b = null, bd = 1e9; for (const f of DG.foes) if (f.tele <= 0) { const d = Math.hypot(f.x - DG.p.x, f.y - DG.p.y); if (d < bd) { bd = d; b = f; } } return b; };
function dgFire(ax, ay) {
  const g = DG, p = g.p, n = g.st.multi, base = Math.atan2(ay - p.y, ax - p.x);
  for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * 0.16; g.bul.push({ x: p.x, y: p.y - 24, vx: Math.cos(a) * 680, vy: Math.sin(a) * 680, a, life: 1.0, dmg: g.st.dmg * (g.fx.dmg > 0 ? 2 : 1), pierce: g.st.pierce + (g.fx.dmg > 0 ? 1 : 0), hit: new Set() }); }
  p.cd = 1 / (g.st.rate * (g.fx.rapid > 0 ? 2 : 1)); Snd.tone(rnd(520, 760), 0.05, "square", 0.04, -240); Snd.noise(0.03, 3000, 1, 0.04, "highpass");
}
function dgHurt(dmg = 1) {
  const g = DG, p = g.p; if (p.inv > 0 || g.fx.shield > 0 || g.state === "dead") return;
  if (g.shieldLeft > 0) { g.shieldLeft--; p.inv = 0.8; g.txt.push({ x: p.x, y: p.y - 60, t: 0, s: "🗂️ ¡bloqueado!", c: "#9fe" }); Snd.tone(900, 0.1, "triangle", 0.1); return; }
  g.hp -= dmg; p.inv = 1.1; g.shake = 0.7; Snd.bad(); Snd.tone(160, 0.2, "sawtooth", 0.12, -60); g.txt.push({ x: p.x, y: p.y - 60, t: 0, s: "¡Cof!", c: "#ff8a6a" });
  if (g.hp <= 0) { g.state = "dead"; DGS.kills += g.kills; dgSaveS(); g.stT = 0; const best = dgBest(); if (g.room + 1 > best) try { localStorage.setItem(DG_BEST_KEY, String(g.room + 1)); } catch (e) { } dgToMain(g.coins); Snd.scream && Snd.scream(); }
}
function dgKill(f) {
  const g = DG; g.kills++; g.score += f.type === "boss" ? 500 : 20 + g.room * 3; Snd.tone(rnd(300, 420), 0.15, "triangle", 0.1, -150); Snd.noise(0.12, 1200, 1, 0.08, "bandpass");
  for (let k = 0; k < 14; k++) g.parts.push({ x: f.x, y: f.y - 20, vx: rnd(-200, 200), vy: rnd(-260, 40), t: 0, life: rnd(0.5, 1), c: pick(["#fffdf0", "#cfd8e8", "#ffd75e"]), r: rnd(3, 6), paper: k < 5, g: 600 });
  const nc = f.type === "boss" ? 12 : 1 + (Math.random() < 0.4 ? 1 : 0); for (let k = 0; k < nc; k++) g.pick.push({ k: "coin", x: f.x + rnd(-20, 20), y: f.y + rnd(-10, 10), t: 0 });
  const lk = 1 + 0.25 * dgPl("luck"); if (Math.random() < (f.type === "boss" ? 1 : f.elite ? 0.7 : 0.12 * lk)) g.pick.push({ k: pick(["heart", "rapid", "rapid", "shield", "bomb", "freeze", "dmg", "speed", "magnet"]), x: f.x, y: f.y, t: 0 });
  if (f.elite) for (let k = 0; k < 4; k++) g.pick.push({ k: "coin", x: f.x + rnd(-30, 30), y: f.y + rnd(-20, 20), t: 0 });
}
function dgUpdate(dt) {
  const g = DG, p = g.p; g.t += dt; g.stT += dt; g.hint = Math.max(0, g.hint - dt); g.shake = Math.max(0, g.shake - dt * 2.5); p.inv = Math.max(0, p.inv - dt);
  if (g.state === "intro") { if (g.stT > 1.6) g.state = "fight"; }
  if (g.state === "fight" || g.state === "intro") {
    // movimiento
    let mx = (dgKeys.KeyD || dgKeys.ArrowRight ? 1 : 0) - (dgKeys.KeyA || dgKeys.ArrowLeft ? 1 : 0), my = (dgKeys.KeyS || dgKeys.ArrowDown ? 1 : 0) - (dgKeys.KeyW || dgKeys.ArrowUp ? 1 : 0), L = Math.hypot(mx, my) || 1, sp = 270 * g.st.speed * (g.fx.speed > 0 ? 1.4 : 1);
    p.vx += (mx / L * sp - p.vx) * Math.min(1, dt * 12); p.vy += (my / L * sp - p.vy) * Math.min(1, dt * 12); p.x = Math.max(70, Math.min(1210, p.x + p.vx * dt)); p.y = Math.max(130, Math.min(670, p.y + p.vy * dt)); p.ph += Math.hypot(p.vx, p.vy) * dt * 0.05; if (Math.abs(p.vx) > 20) p.face = p.vx > 0 ? 1 : -1;
    // disparo: manual con clic, o autoshot al enemigo más cercano
    p.cd -= dt; if (g.state === "fight" && p.cd <= 0) { const nr = dgNear(); if (M.down && !btnUnder()) dgFire(M.x, M.y); else if (g.auto && nr) dgFire(nr.x, nr.y - 20); }
    // enemigos de la cola
    if (g.state === "fight") { while (g.q.length && g.q[0].at <= g.stT - 1.6 + 0.0) { const e = g.q.shift(); if (e.pack) { g.sideForce = Math.floor(Math.random() * 4); for (let k = 0; k < e.pack; k++) dgSpawn(e.type); g.sideForce = null; } else dgSpawn(e.type); } }
    for (const f of g.foes) {
      f.t += dt; f.ph += dt * 5; f.flash = Math.max(0, f.flash - dt * 6); if (f.tele > 0) { f.tele -= dt; continue; } if (g.fx.freeze > 0) { f.hit0 = 1; if (Math.hypot(p.x - f.x, p.y - f.y) < f.r + 18 && (f.type === "run" || f.type === "tank")) dgHurt(1); continue; }
      const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d; f.cd -= dt;
      if (f.type === "run" || f.type === "tank") { f.x += ux * f.sp * dt; f.y += uy * f.sp * dt; }
      else if (f.type === "vape") { const want = d > 360 ? 1 : d < 230 ? -1 : 0; f.x += (ux * want - uy * f.dir * 0.6) * f.sp * dt; f.y += (uy * want + ux * f.dir * 0.6) * f.sp * dt; if (f.cd <= 0) { f.cd = rnd(1.5, 2.5) - Math.min(0.6, DG.room * 0.05); const vs = 230 + g.room * 8; g.shots.push({ k: "vape", x: f.x, y: f.y - 24, vx: ux * vs, vy: uy * vs, r: 10, rot: 0, life: 4 }); if (f.elite || g.room >= 6) for (const da of [-0.25, 0.25]) g.shots.push({ k: "vape", x: f.x, y: f.y - 24, vx: Math.cos(Math.atan2(uy, ux) + da) * vs, vy: Math.sin(Math.atan2(uy, ux) + da) * vs, r: 10, rot: 0, life: 4 }); Snd.tone(rnd(300, 380), 0.06, "triangle", 0.05); } }
      else if (f.type === "nube") { f.x += ux * f.sp * dt; f.y += uy * f.sp * dt; if (f.cd <= 0) { f.cd = rnd(2.4, 3.4); for (let k = -1; k <= 1; k++) { const a = Math.atan2(uy, ux) + k * 0.4; g.shots.push({ k: "smoke", x: f.x, y: f.y - 20, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, r: 22, life: 5 }); } Snd.noise(0.25, 700, 1, 0.07, "lowpass"); } }
      else if (f.type === "boss") { f.x = 640 + Math.sin(f.t * 0.5) * 320; f.y = 190 + Math.sin(f.t * 0.8) * 40; if (f.cd <= 0) { f.phase = (f.phase + 1) % 3; f.cd = f.phase === 1 ? 2.4 : 1.2;
          if (f.phase === 0) for (let k = 0; k < 14; k++) { const a = f.t + k * 0.44; g.shots.push({ k: "vape", x: f.x, y: f.y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, r: 10, rot: 0, life: 5 }); }
          else if (f.phase === 1) for (let k = -3; k <= 3; k++) { const a = Math.atan2(uy, ux) + k * 0.18; g.shots.push({ k: "smoke", x: f.x, y: f.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, r: 26, life: 6 }); }
          else { for (let k = 0; k < 2; k++) g.q.push({ at: g.stT - 1.6, type: "run" }); for (let k = 0; k < 8; k++) g.shots.push({ k: "vape", x: f.x, y: f.y, vx: Math.cos(k * 0.785) * 260, vy: Math.sin(k * 0.785) * 260, r: 10, rot: 0, life: 4 }); }
          Snd.noise(0.3, 600, 1, 0.1, "lowpass"); g.shake = Math.max(g.shake, 0.3); } }
      for (const o of g.foes) if (o !== f && o.tele <= 0 && f.type !== "boss") { const ox = f.x - o.x, oy = f.y - o.y, od = Math.hypot(ox, oy); if (od < 34 && od > 0) { f.x += ox / od * 60 * dt; f.y += oy / od * 60 * dt; } }
      f.x = Math.max(70, Math.min(1210, f.x)); f.y = Math.max(130, Math.min(670, f.y));
      if ((f.type === "run" || f.type === "boss" || f.type === "nube" || f.type === "tank") && d < f.r + 18) dgHurt(1);
    }
    // pergaminos
    for (let i = g.bul.length - 1; i >= 0; i--) { const b = g.bul[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; let dead = b.life <= 0 || b.x < 40 || b.x > 1240 || b.y < 100 || b.y > 696;
      for (const f of g.foes) { if (f.tele > 0 || b.hit.has(f)) continue; if (Math.hypot(f.x - b.x, f.y - 20 - b.y) < f.r + 10) { b.hit.add(f); f.hp -= b.dmg; f.flash = 1; Snd.tone(rnd(200, 280), 0.05, "square", 0.05); g.txt.push({ x: f.x, y: f.y - 40, t: 0, s: "-" + b.dmg, c: "#fff" }); if (b.pierce-- <= 0) { dead = true; break; } } }
      if (dead) g.bul.splice(i, 1); }
    for (let i = g.foes.length - 1; i >= 0; i--) if (g.foes[i].hp <= 0) { dgKill(g.foes[i]); g.foes.splice(i, 1); }
    // proyectiles enemigos
    for (let i = g.shots.length - 1; i >= 0; i--) { const s = g.shots[i]; const fz = g.fx.freeze > 0 ? 0.15 : 1; s.x += s.vx * dt * fz; s.y += s.vy * dt * fz; s.life -= dt; if (s.k === "vape") s.rot += dt * 12; if (s.k === "smoke") s.r += dt * 6;
      let dead = s.life <= 0 || s.x < 30 || s.x > 1250 || s.y < 96 || s.y > 700; if (Math.hypot(s.x - p.x, s.y - (p.y - 20)) < s.r + 14) { dgHurt(1); if (s.k === "vape") dead = true; } if (dead) g.shots.splice(i, 1); }
    // recogibles
    for (let i = g.pick.length - 1; i >= 0; i--) { const o = g.pick[i]; o.t += dt; const d = Math.hypot(o.x - p.x, o.y - p.y); if ((d < g.st.magnet || (g.magAll > 0 && o.k === "coin")) && o.t > 0.25) { o.x += (p.x - o.x) * dt * 7; o.y += (p.y - o.y) * dt * 7; }
      if (d < 26) { if (o.k === "coin") { g.coins++; DGS.coins++; dgDirty = 1; g.score += 2; Snd.tone(1200 + Math.random() * 400, 0.05, "sine", 0.06); } else { dgPower(o.k); } g.pick.splice(i, 1); } }
    for (const k in g.fx) g.fx[k] = Math.max(0, g.fx[k] - dt); g.magAll = Math.max(0, g.magAll - dt); if (dgDirty && Math.floor(g.t * 2) % 2 === 0 && g.t % 1 < dt) dgSaveS();
    // sala completada
    if (g.state === "fight" && !g.foes.length && !g.q.length && g.stT > 2) { g.state = "clear"; g.stT = 0; g.shots.length = 0; g.score += 100 + g.room * 20; ckSfx.unlock(); g.cards = DG_UPS.slice().sort(() => Math.random() - 0.5).slice(0, 3); }
  }
  for (let i = g.parts.length - 1; i >= 0; i--) { const q = g.parts[i]; q.t += dt; if (q.g) q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > q.life) g.parts.splice(i, 1); } if (g.parts.length > 160) g.parts.splice(0, 40);
  for (let i = g.txt.length - 1; i >= 0; i--) { g.txt[i].t += dt; if (g.txt[i].t > 0.9) g.txt.splice(i, 1); }
}
const DG_PW = { heart: ["❤️", "Vida"], rapid: ["⚡", "Cadencia x2"], shield: ["🛡️", "Escudo"], bomb: ["💣", "Bomba"], freeze: ["❄️", "Hielo"], dmg: ["🔥", "Daño x2"], speed: ["👟", "Velocidad"], magnet: ["🧲", "Imán"] };
function dgPower(k) {
  const g = DG, p = g.p, nm = DG_PW[k]; g.txt.push({ x: p.x, y: p.y - 60, t: 0, s: nm[0] + " " + nm[1], c: "#ffd75e" }); ckSfx.jingle(4);
  if (k === "heart") { g.hp = Math.min(g.maxHp, g.hp + 1); } else if (k === "rapid") g.fx.rapid = 8; else if (k === "shield") g.fx.shield = 5; else if (k === "freeze") g.fx.freeze = 4; else if (k === "dmg") g.fx.dmg = 9; else if (k === "speed") g.fx.speed = 9; else if (k === "magnet") g.magAll = 4;
  else if (k === "bomb") { g.shake = 1; ckSfx.roar(); for (const f of g.foes) { if (f.type === "boss") f.hp -= Math.max(8, g.bossMax * 0.08); else f.hp -= 10 + g.room * 2; f.flash = 1; } g.shots.length = 0; for (let i = 0; i < 40; i++) g.parts.push({ x: p.x, y: p.y, vx: Math.cos(i) * rnd(150, 520), vy: Math.sin(i) * rnd(150, 520), t: 0, life: 0.7, c: pick(["#ffd75e", "#ff8a3a", "#fff"]), r: rnd(4, 9) }); }
}
const btnUnder = () => btns.some(b => !b.disabled && M.x >= b.x && M.x <= b.x + b.w && M.y >= b.y && M.y <= b.y + b.h);
function dgScroll(x, y, a, s) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.fillStyle = "#f4e6bd"; ctx.strokeStyle = "#5a3a18"; ctx.lineWidth = 2; ctx.fillRect(-14, -5, 28, 10); ctx.strokeRect(-14, -5, 28, 10); ctx.fillStyle = "#c9a870"; ctx.beginPath(); ctx.ellipse(-14, 0, 3, 6, 0, 0, 7); ctx.ellipse(14, 0, 3, 6, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#c01818"; ctx.fillRect(-2, -5, 4, 10); ctx.restore(); }
function dgDraw(dt) {
  const g = DG; if (!g) return; if (!g.paused && g.state !== "shop") dgUpdate(dt);
  ctx.save(); if (g.shake > 0) ctx.translate(rnd(-1, 1) * g.shake * 9, rnd(-1, 1) * g.shake * 9); ctx.drawImage(g.floor, 0, 0);
  // sombras + entidades ordenadas por y
  const ents = []; for (const f of g.foes) ents.push({ y: f.y, d: () => dgFoe(f) }); ents.push({ y: g.p.y, d: () => dgPlayer() }); ents.sort((a, b) => a.y - b.y); for (const e of ents) e.d();
  for (const o of g.pick) { const bob = Math.sin(o.t * 6) * 3; if (o.k === "coin") drawCoin(o.x, o.y + bob - 8, 9); else txt((DG_PW[o.k] || ["❔"])[0], o.x, o.y + bob, { size: 28, align: "center" }); }
  for (const b of g.bul) dgScroll(b.x, b.y, b.a, 1);
  for (const s of g.shots) { if (s.k === "vape") { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.fillStyle = "#6a3aa8"; ctx.fillRect(-12, -4, 24, 8); ctx.fillStyle = "#c49aff"; ctx.fillRect(-12, -4, 8, 8); ctx.fillStyle = "#fff"; ctx.fillRect(10, -2, 3, 4); ctx.restore(); } else { const gr = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.r); gr.addColorStop(0, "rgba(220,230,220,.75)"); gr.addColorStop(1, "rgba(180,200,190,0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); } }
  for (const q of g.parts) { ctx.globalAlpha = 1 - q.t / q.life; if (q.paper) drawPaperSprite(q.x, q.y, 0.3, q.t * 6, 1); else { ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  for (const t of g.txt) { ctx.globalAlpha = 1 - t.t / 0.9; txt(t.s, t.x, t.y - t.t * 40, { size: 20, weight: "bold", align: "center", color: t.c, stroke: "#1a0a04", sw: 4 }); ctx.globalAlpha = 1; }
  // niebla de humo
  ctx.fillStyle = `rgba(190,205,200,${0.04 + Math.min(0.08, g.shots.filter(s => s.k === "smoke").length * 0.01)})`; ctx.fillRect(0, 100, W, 620);
  const vg = ctx.createRadialGradient(640, 400, 280, 640, 400, 760); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.6)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (g.p.inv > 0 && g.hp > 0) { ctx.fillStyle = `rgba(255,60,40,${Math.min(0.25, g.p.inv * 0.2)})`; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
  // HUD
  ctx.fillStyle = "rgba(10,4,12,.72)"; ctx.fillRect(0, 0, W, 92);
  for (let i = 0; i < g.maxHp; i++) txt(i < g.hp ? "❤️" : "🖤", 24 + i * 38, 46, { size: 30 }); if (g.st.shield) txt("🗂️".repeat(g.shieldLeft), 24, 82, { size: 18 });
  txt("Sala " + (g.room + 1) + " · " + DG_ROOMS[g.room % DG_ROOMS.length][0], W / 2, 38, { size: 28, font: F_TITLE, align: "center", color: "#ffd98a", stroke: "#1a0a04", sw: 6 }); txt("Puntos " + g.score + "   ·   🏆 mejor sala " + Math.max(dgBest(), 0) + "   ·   🪙 sala " + g.coins + "   ·   🏦 banco " + DGS.coins + "   ·   📋 partes " + (dgMainTotal() + (g.state === "dead" ? 0 : g.coins)), W / 2, 70, { size: 17, font: F_TYPE, align: "center", color: "#fff2c8" });
  { let hy2 = 108; for (const k in g.fx) if (g.fx[k] > 0) { const ic = { rapid: "⚡", dmg: "🔥", speed: "👟", shield: "🛡️", freeze: "❄️" }[k]; ctx.fillStyle = "rgba(0,0,0,.55)"; rr(14, hy2 - 20, 92, 28, 8); ctx.fill(); txt(ic, 20, hy2, { size: 18 }); ctx.fillStyle = "#ffd75e"; ctx.fillRect(46, hy2 - 8, 54 * Math.min(1, g.fx[k] / 9), 6); hy2 += 32; } if (g.magAll > 0) txt("🧲", 20, hy2, { size: 18 }); }
  const boss = g.foes.find(f => f.type === "boss"); if (boss) { ctx.fillStyle = "rgba(0,0,0,.6)"; rr(340, 100, 600, 18, 8); ctx.fill(); ctx.fillStyle = "#d03a2a"; rr(340, 100, 600 * Math.max(0, boss.hp) / g.bossMax, 18, 8); ctx.fill(); txt("BEAR · EL JEFE DE LA VAPEADORA", 640, 114, { size: 12, font: F_TYPE, align: "center", color: "#fff" }); }
  button("dgauto", W - 290, 14, 130, 36, g.auto ? "AUTO: SÍ" : "AUTO: NO", () => { g.auto = !g.auto; Snd.click(); }, { size: 18, color: g.auto ? ["#7ad46a", "#2f8a2a"] : ["#c9c9d8", "#6a6a8a"] });
  button("dgpause", W - 150, 14, 60, 36, g.paused ? "▶" : "⏸", () => { g.paused = !g.paused; Snd.click(); }, { size: 20, color: ["#9ab8e8", "#4a68a8"] }); button("dgexit", W - 80, 14, 64, 36, "✕", () => { Snd.click(); dgExit(); }, { size: 20, color: ["#ff9a8a", "#b0402a"] });
  if (g.hint > 0) { ctx.globalAlpha = Math.min(1, g.hint); txt("WASD / flechas: moverte   ·   Ratón: apuntar y disparar   ·   F: autoshot", W / 2, 690, { size: 20, align: "center", color: "#fff2c8", stroke: "#1a0a04", sw: 5 }); ctx.globalAlpha = 1; }
  if (g.state === "shop") { ctx.fillStyle = "rgba(10,4,16,.92)"; ctx.fillRect(0, 92, W, 628); txt("🏦 Tienda del Dungeon", W / 2, 150, { size: 52, font: F_TITLE, align: "center", color: "#ffe9a0", stroke: "#1a0a04", sw: 9 }); txt("Banco: 🪙 " + DGS.coins + "   ·   se guarda solo   ·   las monedas que ganes al jugar se suman aquí", W / 2, 186, { size: 18, font: F_TYPE, align: "center", color: "#ffd75e" });
    DG_PERM.forEach((u, i) => { const col = i % 2, row = Math.floor(i / 2), x = 150 + col * 500, y = 210 + row * 96, lv = dgPl(u.id), mx = lv >= u.max, c = dgPCost(u), can = !mx && DGS.coins >= c;
      ctx.fillStyle = can ? "rgba(160,255,150,.14)" : "rgba(255,240,200,.08)"; rr(x, y, 480, 86, 14); ctx.fill(); txt(u.ic, x + 34, y + 54, { size: 36, align: "center" }); txt(u.name + "  nv " + lv + "/" + u.max, x + 70, y + 34, { size: 19, weight: "bold", color: "#fff2b0" }); txt(u.desc, x + 70, y + 62, { size: 14, font: F_TYPE, color: "#c9a870" });
      button("dgp" + u.id, x + 350, y + 16, 120, 54, mx ? "MAX" : c + " 🪙", () => { if (can) { DGS.coins -= c; DGS.lv[u.id] = lv + 1; dgSaveS(); ckSfx.buy(); } else ckSfx.denied(); }, { size: 19, disabled: mx, color: can ? ["#7ad46a", "#2f8a2a"] : ["#9a9a9a", "#5a5a5a"] }); });
    button("dgstart", W / 2 - 170, 596, 340, 68, "⚔ ¡EMPEZAR!", () => { Snd.click(); dgBegin(); }, { size: 34, color: ["#ff8a6a", "#a8321a"] }); txt("Récord: sala " + dgBest(), W / 2, 692, { size: 18, align: "center", font: F_TYPE, color: "#fff2c8" }); }
  if (g.state === "intro") { const a = Math.min(1, g.stT * 3, (1.6 - g.stT) * 3); ctx.globalAlpha = Math.max(0, a); txt("SALA " + (g.room + 1), W / 2, 330, { size: 96, font: F_TITLE, align: "center", color: "#ffe9a0", stroke: "#1a0a04", sw: 12 }); txt(g.banner + ((g.room + 1) % 5 === 0 ? "  ·  ¡JEFE!" : ""), W / 2, 390, { size: 34, align: "center", color: "#ff9a6a", stroke: "#1a0a04", sw: 7 }); ctx.globalAlpha = 1; }
  if (g.state === "clear") { ctx.fillStyle = "rgba(8,4,14,.8)"; ctx.fillRect(0, 92, W, 628); txt("¡SALA SUPERADA!", W / 2, 190, { size: 62, font: F_TITLE, align: "center", color: "#ffe9a0", stroke: "#1a0a04", sw: 10 }); txt("Elige una mejora", W / 2, 232, { size: 24, align: "center", color: "#fff2c8" });
    g.cards.forEach((c, i) => { const x = 160 + i * 340, y = 270; ctx.fillStyle = "rgba(255,240,200,.1)"; rr(x, y, 320, 300, 18); ctx.fill(); ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 3; ctx.stroke(); txt(c.ic, x + 160, y + 110, { size: 70, align: "center" }); txt(c.name, x + 160, y + 160, { size: 22, weight: "bold", align: "center", color: "#ffd98a" }); txt(c.desc, x + 160, y + 192, { size: 16, font: F_TYPE, align: "center", color: "#fff2c8" });
      button("dgc" + i, x + 60, y + 220, 200, 56, "Elegir", () => { c.fn(g.st, g); Snd.coin(); ckSfx.buy(); g.room++; g.p.x = 640; g.p.y = 480; g.bul.length = 0; g.pick = g.pick.filter(o => o.k === "coin"); dgRoomStart(); }, { size: 24, color: ["#7ad46a", "#2f8a2a"] }); }); }
  if (g.state === "dead") { const a = Math.min(1, g.stT * 1.5); ctx.fillStyle = `rgba(30,0,0,${a * 0.78})`; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a; txt("¡TE HAN EXPULSADO!", W / 2, 230, { size: 80, font: F_TITLE, align: "center", color: "#ff6a5a", stroke: "#1a0a04", sw: 12 }); txt("Llegaste a la sala " + (g.room + 1) + " · " + g.kills + " vapeadores derrotados · " + g.score + " puntos", W / 2, 290, { size: 24, align: "center", color: "#fff2c8" }); txt("🪙 +" + g.coins + " monedas enviadas al clicker", W / 2, 330, { size: 22, align: "center", color: "#ffd75e" }); ctx.globalAlpha = 1;
    if (g.stT > 0.8) { button("dgretry", W / 2 - 330, 400, 300, 70, "↻ Reintentar", () => { Snd.click(); dgStart(); }, { size: 28, color: ["#7ad46a", "#2f8a2a"] }); button("dgmenu", W / 2 + 30, 400, 300, 70, "Menú principal", () => { Snd.click(); dgExit(true); }, { size: 26 }); } }
  if (g.paused) { ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(0, 92, W, 628); txt("PAUSA", W / 2, 360, { size: 90, font: F_TITLE, align: "center", color: "#ffe9a0", stroke: "#1a0a04", sw: 12 }); }
  // mira
  if (typeof cv !== "undefined") cv.style.cursor = (fade.dir > 0 && fade.next !== "dungeon") ? "" : "none";
  if (g.state !== "dead") { ctx.strokeStyle = (typeof CK !== "undefined" && CK.cur === "gaming") ? `hsl(${(performance.now() / 4) % 360},100%,62%)` : g.auto ? "#9fe" : "#fff"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(M.x, M.y, 11 + (M.down ? -3 : 0), 0, 7); ctx.moveTo(M.x - 18, M.y); ctx.lineTo(M.x - 6, M.y); ctx.moveTo(M.x + 6, M.y); ctx.lineTo(M.x + 18, M.y); ctx.moveTo(M.x, M.y - 18); ctx.lineTo(M.x, M.y - 6); ctx.moveTo(M.x, M.y + 6); ctx.lineTo(M.x, M.y + 18); ctx.stroke(); } else if (typeof ckArrow === "function") ckArrow(M.x, M.y, 1);
}
function dgPlayer() { const g = DG, p = g.p; ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 20, 7, 0, 0, 7); ctx.fill(); if (p.inv > 0 && Math.floor(g.t * 18) % 2) ctx.globalAlpha = 0.4; if (g.fx.shield > 0) { ctx.strokeStyle = `rgba(120,220,255,${0.5 + 0.3 * Math.sin(g.t * 10)})`; ctx.fillStyle = "rgba(120,220,255,.15)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y - 30, 42, 0, 7); ctx.fill(); ctx.stroke(); }
  person(p.x, p.y, 0.62, Object.assign({}, p.look, { phase: p.ph, flip: M.x < p.x ? -1 : 1, arm: 0, happy: 0 })); ctx.globalAlpha = 1; }
function dgFoe(f) {
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(f.x, f.y + 2, f.r, f.r * 0.35, 0, 0, 7); ctx.fill();
  if (f.tele > 0) { ctx.globalAlpha = 0.5 + 0.4 * Math.sin(f.tele * 30); ctx.strokeStyle = "#ff8a6a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, 26 * (1 - f.tele / 0.6) + 8, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; return; }
  const sc = f.type === "boss" ? 1.4 : f.type === "tank" ? 0.95 : f.type === "nube" ? 0.75 : 0.58 * (f.elite ? 1.2 : 1), shirt = f.type === "tank" ? "#4a4a5a" : f.type === "vape" ? "#6a3aa8" : f.type === "nube" ? "#8a9a9a" : f.type === "boss" ? "#c01818" : "#2a8a4a";
  ctx.save(); if (f.flash > 0) ctx.filter = "brightness(2.2)"; person(f.x, f.y, sc, Object.assign({}, f.lk, { shirt, angry: 1, phase: f.ph, flip: DG.p.x < f.x ? -1 : 1, mouth: f.type === "vape" ? 0.4 : 0 })); ctx.restore();
  if (f.elite) { ctx.strokeStyle = `rgba(255,215,60,${0.6 + 0.4 * Math.sin(f.t * 8)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(f.x, f.y - 30 * sc, f.r + 6, f.r * 1.7, 0, 0, 7); ctx.stroke(); }
  if (f.type === "vape" || f.type === "boss") txt("💨", f.x + (DG.p.x < f.x ? -22 : 22) * sc * 1.4, f.y - 34 * sc * 1.4 + Math.sin(f.t * 5) * 3, { size: 18 * sc * 1.3, align: "center" });
  if (f.type === "boss") txt("🐻", f.x, f.y - 120, { size: 40, align: "center" });
  if (f.elite) txt("★", f.x, f.y - 64 * sc * 1.6 - 8, { size: 16, align: "center", color: "#ffd75e" });
  if (f.hp < f.max && f.type !== "boss") { ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(f.x - 16, f.y - 64 * sc * 1.6, 32, 5); ctx.fillStyle = "#e84a3a"; ctx.fillRect(f.x - 16, f.y - 64 * sc * 1.6, 32 * f.hp / f.max, 5); }
}
function dgExit(toMenu) { dgSaveS(); if (DG && DG.state !== "dead") dgToMain(DG.coins); if (typeof cv !== "undefined") cv.style.cursor = ""; DG = null; go("menu", () => Snd.music("menu")); }
addEventListener("keydown", e => { if (typeof scene === "undefined" || scene !== "dungeon" || !DG) return; dgKeys[e.code] = true; if (e.code === "KeyF") { DG.auto = !DG.auto; Snd.click(); } if (e.code === "Escape" || e.code === "KeyP") DG.paused = !DG.paused; if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault(); });
addEventListener("keyup", e => { dgKeys[e.code] = false; });
addEventListener("blur", () => { for (const k in dgKeys) dgKeys[k] = false; });
