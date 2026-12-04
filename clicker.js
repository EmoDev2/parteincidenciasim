/* ---------- CLICKER DE FARMEO ---------- */
const CK_KEY = "ftp_clicker_v1";
const CK_UP = [
  { id: "tinta", name: "Bolígrafo gel", desc: "+1 moneda por clic", base: 10, mul: 1.5, max: 50 },
  { id: "becario", name: "Becario de Jefatura", desc: "+0,5 monedas / seg", base: 25, mul: 1.6, max: 50 },
  { id: "sello", name: "Sello de oro", desc: "+4 % de golpe crítico (x5)", base: 60, mul: 1.8, max: 10 },
  { id: "papel", name: "Papel reciclado", desc: "+10 % a todo lo que ganes", base: 120, mul: 2, max: 10 }
];
let CK = (() => { let d = {}; try { d = JSON.parse(localStorage.getItem(CK_KEY)) || {}; } catch (e) { } return { coins: d.coins || 0, total: d.total || 0, clicks: d.clicks || 0, lv: d.lv || {}, auto: 0, saveT: 0, pop: [], bits: [], rain: [], bump: 0, spin: 0, flash: 0, coinPulse: 0, buyFx: {}, autoT: 0, shk: 0, msg: "", msgT: 0 }; })();
const ckLv = id => CK.lv[id] || 0;
const ckCost = u => Math.ceil(u.base * Math.pow(u.mul, ckLv(u.id)));
const ckMult = () => 1 + 0.1 * ckLv("papel");
const ckPerClick = () => (1 + ckLv("tinta")) * ckMult();
const ckPerSec = () => 0.5 * ckLv("becario") * ckMult();
function ckSave() { try { localStorage.setItem(CK_KEY, JSON.stringify({ coins: CK.coins, total: CK.total, clicks: CK.clicks, lv: CK.lv })); } catch (e) { } }
function ckGain(n) { CK.coins += n; CK.total += n; }
function ckClick(x, y) {
  let n = ckPerClick(), crit = Math.random() < 0.04 * ckLv("sello"); if (crit) n *= 5;
  ckGain(n); CK.clicks++; CK.bump = 1; Snd.stamp && Snd.stamp(); 
  CK.pop.push({ x: x + rnd(-20, 20), y, t: 0, s: (crit ? "¡x5! +" : "+") + (Math.round(n * 10) / 10), crit });
  if (CK.pop.length > 30) CK.pop.shift();
  const k = crit ? 26 : 10; for (let i = 0; i < k; i++) { const a = rnd(0, 6.28), v = rnd(150, crit ? 650 : 420); CK.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, r: rnd(0, 6), vr: rnd(-10, 10), t: 0, life: rnd(0.6, 1.1), coin: Math.random() < 0.5, c: pick(["#fffdf0", "#ffe08a", "#ff8a6a"]) }); }
  if (crit) { CK.flash = 1; CK.shk = 1; CK.spin = 1; } CK.coinPulse = 1;
}
function ckAutoFx() { const x = rnd(120, 540); CK.rain.push({ x, y: -40, v: rnd(260, 380), r: rnd(-0.5, 0.5), vr: rnd(-3, 3), tx: 330 }); }
function ckBuy(u) {
  const c = ckCost(u); if (ckLv(u.id) >= u.max) return; if (CK.coins < c) { Snd.bad(); CK.msg = "Te faltan monedas"; CK.msgT = 1.5; return; }
  CK.coins -= c; CK.lv[u.id] = ckLv(u.id) + 1; Snd.coin(); ckSave(); CK.buyFx[u.id] = 1;
}
function drawClicker(dt) {
  ctx.save(); CK.shk = Math.max(0, CK.shk - dt * 3); if (CK.shk > 0) ctx.translate(rnd(-1, 1) * CK.shk * 8, rnd(-1, 1) * CK.shk * 8);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2a1208"); g.addColorStop(1, "#5a2a12"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  CK.auto += ckPerSec() * dt; if (CK.auto >= 1) { const n = Math.floor(CK.auto); CK.auto -= n; ckGain(n); } 
  CK.saveT += dt; if (CK.saveT > 3) { CK.saveT = 0; ckSave(); }
  CK.bump = Math.max(0, CK.bump - dt * 6); CK.spin = Math.max(0, CK.spin - dt * 2.2); CK.flash = Math.max(0, CK.flash - dt * 4); CK.coinPulse = Math.max(0, CK.coinPulse - dt * 5);
  if (ckLv('becario') > 0) { CK.autoT += dt * Math.min(6, ckLv('becario') * 0.8 + 0.5); if (CK.autoT > 1) { CK.autoT = 0; ckAutoFx(); } }
  for (const q of CK.rain) { q.y += q.v * dt; q.x += (q.tx - q.x) * dt * 1.5; q.r += q.vr * dt; ctx.globalAlpha = 0.45; drawPaperSprite(q.x, q.y, 0.7, q.r, 1); ctx.globalAlpha = 1; } CK.rain = CK.rain.filter(q => q.y < 420); CK.msgT -= dt;
  txt("Clicker de farmeo", 40, 60, { size: 40, weight: "bold", color: "#ffd98a", stroke: "#2a0f06", sw: 6 });
  ctx.save(); ctx.translate(60, 110); ctx.scale(1 + CK.coinPulse * 0.3, 1 + CK.coinPulse * 0.3); ctx.rotate(Math.sin(now * 3) * 0.12 + CK.coinPulse * 0.4); drawCoin(0, 0, 20); ctx.restore(); txt(String(Math.floor(CK.coins)), 90, 122, { size: 38, weight: "bold", color: "#ffd75e" });
  txt("+" + (Math.round(ckPerClick() * 10) / 10) + " por clic · +" + (Math.round(ckPerSec() * 10) / 10) + " por seg · " + CK.clicks + " clics", 40, 160, { size: 16, font: F_TYPE, color: "#c9a870" });
  // parte gigante clicable
  const cx = 330, cy = 410, s = 4.2 + CK.bump * 0.35;
  ctx.save(); ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(cx, cy + 190, 130, 22, 0, 0, 7); ctx.fill(); ctx.restore();
  if (CK.flash > 0) { const rg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 300); rg.addColorStop(0, `rgba(255,200,80,${CK.flash * 0.7})`); rg.addColorStop(1, "rgba(255,200,80,0)"); ctx.fillStyle = rg; ctx.fillRect(0, 0, 700, H); }
  drawPaperSprite(cx, cy + Math.sin(now * 2) * 5 - CK.bump * 14, s, Math.sin(now * 1.3) * 0.05 + (CK.bump * 0.06 + Math.sin(CK.spin * 12.5) * CK.spin * 0.5), 1);
  btns.push({ id: "ckparte", x: cx - 150, y: cy - 190, w: 300, h: 380, fn: () => ckClick(M.x, M.y - 20) });
  txt("¡Haz clic en el parte!", cx, 640, { size: 22, align: "center", color: "#fff2b0", stroke: "#2a0f06", sw: 5 });
  for (let i = CK.pop.length - 1; i >= 0; i--) { const p = CK.pop[i]; p.t += dt; if (p.t > 0.9) { CK.pop.splice(i, 1); continue; } ctx.globalAlpha = 1 - p.t / 0.9; txt(p.s, p.x, p.y - p.t * 90, { size: p.crit ? 30 : 22, weight: "bold", align: "center", color: p.crit ? "#ff7a3a" : "#ffd75e", stroke: "#2a0f06", sw: 4 }); ctx.globalAlpha = 1; }
  for (let i = CK.bits.length - 1; i >= 0; i--) { const b = CK.bits[i]; b.t += dt; if (b.t > b.life) { CK.bits.splice(i, 1); continue; } b.vy += 1100 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; ctx.globalAlpha = 1 - b.t / b.life;
    if (b.coin) drawCoin(b.x, b.y, 8); else { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c; ctx.fillRect(-6, -4, 12, 8); ctx.restore(); } ctx.globalAlpha = 1; }
  // mejoras
  const x0 = 640; txt("Mejoras", x0, 60, { size: 28, weight: "bold", color: "#ffd98a" });
  CK_UP.forEach((u, i) => {
    const y = 80 + i * 118, lv = ckLv(u.id), maxed = lv >= u.max, c = ckCost(u);
    ctx.fillStyle = "rgba(255,240,200,.1)"; rr(x0, y, 580, 104, 14); ctx.fill();
    const bf = CK.buyFx[u.id] || 0; if (bf > 0) { CK.buyFx[u.id] = Math.max(0, bf - dt * 2.5); ctx.fillStyle = `rgba(122,212,106,${bf * 0.45})`; rr(x0, y, 580, 104, 14); ctx.fill(); }
    txt(u.name + "  (nv " + lv + ")", x0 + 18, y + 34, { size: 22, weight: "bold", color: "#fff2b0" });
    txt(u.desc, x0 + 18, y + 64, { size: 17, font: F_TYPE, color: "#c9a870" });
    button("ckup" + u.id, x0 + 400, y + 22, 160, 60, maxed ? "MAX" : c + " €", () => ckBuy(u), { size: 24, disabled: maxed || CK.coins < c, color: ["#7ad46a", "#2f8a2a"] });
  });
  if (CK.msgT > 0) txt(CK.msg, x0 + 290, 568, { size: 18, align: "center", color: "#ff9a8a" });
  button("ckback", 40, 660, 200, 46, "◀ Menú", () => { Snd.click(); ckSave(); go("menu", () => Snd.music("menu")); }, { size: 22, color: ["#9ab8e8", "#4a68a8"] });
  ctx.restore();
}
