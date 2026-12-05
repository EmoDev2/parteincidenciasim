/* ===== BITSKECH: mercado ficticio (acciones y cripto de broma). Se guarda solo. ===== */
const MK_KEY = "ftp_bitskech_v1", MKF = "Consolas,'DejaVu Sans Mono',monospace", MK_FEE = 0.005, MK_STEP = 0.7;
const MK_A = [
  { s: "PRTE", n: "Partes Inc.", p: 42, v: 0.018 }, { s: "SELL", n: "Sellos & Tinta S.A.", p: 18, v: 0.013 }, { s: "VAPE", n: "VapeCorp", p: 66, v: 0.04 },
  { s: "CAFE", n: "Café del Claustro", p: 9, v: 0.011 }, { s: "BEAR", n: "Bear Holdings", p: 120, v: 0.024 }, { s: "MAMA", n: "Madres Unidas", p: 27, v: 0.03 }, { s: "BSKC", n: "Bitskech Coin", p: 250, v: 0.06 }
];
const MK_NEWS = [
  ["PRTE", 0.09, "Récord de partes firmados: PRTE se dispara"], ["PRTE", -0.08, "Inspección sorpresa en Secretaría: PRTE cae"], ["VAPE", -0.16, "Registro en los baños: VAPE se hunde"], ["VAPE", 0.13, "Moda del humo de frutas: VAPE sube"],
  ["CAFE", 0.07, "Se rompe la máquina del pasillo: CAFE sube"], ["CAFE", -0.05, "Café descafeinado por error: CAFE baja"], ["BEAR", 0.08, "Bear anuncia nueva sanción: BEAR sube"], ["BEAR", -0.09, "Bear se queda sin boli: BEAR cae"],
  ["MAMA", 0.1, "Las madres convocan reunión: MAMA sube"], ["MAMA", -0.11, "Reunión cancelada por lluvia: MAMA baja"], ["BSKC", 0.2, "Un influencer habla de BSKC: ¡a la luna!"], ["BSKC", -0.22, "Burbuja de BSKC: se desploma"],
  ["SELL", 0.07, "Pedido masivo de sellos: SELL sube"], ["SELL", -0.06, "Sello falso incautado: SELL baja"], [null, 0.04, "Fin de curso: el mercado sube"], [null, -0.04, "Vuelta al cole: el mercado cae"]
];
const mkF = n => n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }), mkK = n => Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(2) + " M" : Math.abs(n) >= 1e4 ? (n / 1e3).toFixed(1) + " k" : mkF(n);
const mkG = () => { let u = 0; for (let i = 0; i < 6; i++) u += Math.random(); return (u - 3) / 0.7; };
let MK = null;
function mkInit() {
  let sv = null; try { sv = JSON.parse(localStorage.getItem(MK_KEY)); } catch (e) { }
  MK = sv && sv.price ? sv : { cash: 0, dep: 0, real: 0, pos: {}, hist: {}, price: {}, drift: {}, shock: {}, news: [], log: [], t: Date.now(), tick: 0, sel: "PRTE", qty: 1, mood: 0 };
  MK.sh = {}; MK.acc = 0; MK.dirty = 0; MK.saveT = 0; MK.flash = {}; MK.msg = ""; MK.msgT = 0; MK.t0 = 0;
  const fresh = !sv; for (const a of MK_A) { if (!MK.price[a.s]) { MK.price[a.s] = a.p * (0.9 + Math.random() * 0.2); MK.hist[a.s] = []; MK.drift[a.s] = 0; MK.shock[a.s] = { left: 0, n: 0 }; } }
  if (fresh) for (let i = 0; i < 480; i++) mkStep(false);
  else { const n = Math.min(1500, Math.floor((Date.now() - MK.t) / (MK_STEP * 1000))); for (let i = 0; i < n; i++) mkStep(false); }
  MK.t = Date.now();
}
function mkStep(ev) {
  MK.tick++; MK.mood = MK.mood * 0.95 + mkG() * 0.0003; const roll = MK.tick % 4 === 0;
  if (Math.random() < 0.007) { const nw = MK_NEWS[Math.floor(Math.random() * MK_NEWS.length)]; for (const a of MK_A) if (!nw[0] || nw[0] === a.s) MK.shock[a.s] = { left: nw[1] * 0.6 / 6, n: 6 }; MK.news.unshift({ t: Date.now(), s: nw[0], pc: nw[1], x: nw[2] }); if (MK.news.length > 14) MK.news.pop(); }
  for (const a of MK_A) { const s = a.s, h = MK.hist[s]; let p = MK.price[s];
    MK.drift[s] = MK.drift[s] * 0.96 + mkG() * 0.0004; let r = mkG() * a.v * 0.35 + MK.mood + MK.drift[s] + (a.p - p) / a.p * 0.012; const sh = MK.shock[s]; if (sh.n > 0) { r += sh.left; sh.n--; }
    p = Math.max(0.5, p * (1 + r)); MK.price[s] = p; if (!h.length || roll) h.push({ o: h.length ? h[h.length - 1].c : p, h: p, l: p, c: p }); const c = h[h.length - 1]; c.c = p; c.h = Math.max(c.h, p); c.l = Math.min(c.l, p); if (h.length > 240) h.shift(); }
}
const mkNW = () => { let n = MK.cash; for (const s in MK.pos) n += MK.pos[s].q * MK.price[s]; return n; };
const mkSave = () => { try { MK.t = Date.now(); const { sh, acc, dirty, saveT, flash, msg, msgT, t0, ...keep } = MK; localStorage.setItem(MK_KEY, JSON.stringify(keep)); } catch (e) { } MK.dirty = 0; };
const mkSay = s => { MK.msg = s; MK.msgT = 3; };
function mkTrade(side) {
  const s = MK.sel, p = MK.price[s], pos = MK.pos[s] || { q: 0, c: 0 };
  if (side === "buy") { const px = p * 1.001, mx = Math.floor(MK.cash / (px * (1 + MK_FEE))); const q = MK.qty === "max" ? mx : Math.min(MK.qty, mx); if (q < 1) { ckSfx.denied(); return mkSay("Fondos insuficientes: cambia monedas por BSK$"); }
    const cost = q * px, fee = cost * MK_FEE; MK.cash -= cost + fee; MK.pos[s] = { q: pos.q + q, c: (pos.c * pos.q + cost + fee) / (pos.q + q) }; MK.log.unshift({ t: Date.now(), side, s, q, px, fee }); ckSfx.buy(); mkSay("Compra ejecutada: " + q + " " + s + " @ " + mkF(px)); }
  else { const q = MK.qty === "max" ? pos.q : Math.min(MK.qty, pos.q); if (q < 1) { ckSfx.denied(); return mkSay("No tienes " + s + " para vender"); }
    const px = p * 0.999, got = q * px, fee = got * MK_FEE; MK.cash += got - fee; MK.real += (px - pos.c) * q - fee; pos.q -= q; if (pos.q <= 0) delete MK.pos[s]; else MK.pos[s] = pos; MK.log.unshift({ t: Date.now(), side, s, q, px, fee }); Snd.coin(); mkSay("Venta ejecutada: " + q + " " + s + " @ " + mkF(px)); }
  if (MK.log.length > 40) MK.log.pop(); mkSave();
}
function mkSwap(kind, amt) { // kind: ck2b, b2ck, dg2b
  const fee = 0.02;
  if (kind === "ck2b") { const a = amt === "max" ? Math.floor(CK.coins) : amt; if (a < 1 || CK.coins < a) { ckSfx.denied(); return mkSay("No tienes tantas monedas del clicker"); } CK.coins -= a; const g = a * (1 - fee); MK.cash += g; MK.dep += g; ckSave(); mkSay("Cambiadas " + mkK(a) + " 🪙 por " + mkK(g) + " BSK$"); }
  else if (kind === "b2ck") { const a = amt === "max" ? Math.floor(MK.cash) : amt; if (a < 1 || MK.cash < a) { ckSfx.denied(); return mkSay("No tienes tantos BSK$"); } MK.cash -= a; MK.dep -= a; const g = Math.floor(a * (1 - fee)); CK.coins += g; CK.total += g; ckSave(); mkSay("Retirados " + mkK(a) + " BSK$ → " + mkK(g) + " 🪙 al clicker"); }
  else { const a = amt === "max" ? Math.floor(DGS.coins) : amt; if (a < 1 || DGS.coins < a) { ckSfx.denied(); return mkSay("No tienes tantas monedas del dungeon"); } DGS.coins -= a; dgSaveS(); const g = a * 5 * (1 - fee); MK.cash += g; MK.dep += g; mkSay("Cambiadas " + a + " 🏦 por " + mkK(g) + " BSK$ (x5)"); }
  Snd.coin(); mkSave();
}
function mkBtn(id, x, y, w, h, label, fn, o = {}) {
  const hov = M.x >= x && M.x <= x + w && M.y >= y && M.y <= y + h; btns.push({ id, x, y, w, h, fn });
  ctx.fillStyle = o.on ? (o.bg || "#26c281") : hov ? "#243049" : (o.off || "#182236"); rr(x, y, w, h, 5); ctx.fill(); ctx.strokeStyle = o.on ? "rgba(255,255,255,.5)" : hov ? "#4a6a9a" : "#2a3a58"; ctx.lineWidth = 1.5; ctx.stroke();
  txt(label, x + w / 2, y + h / 2 + (o.size || 14) * 0.35, { size: o.size || 14, font: MKF, weight: "bold", align: "center", color: o.on ? (o.fg || "#06130c") : (o.tc || "#c8d4e8") });
}
function mkPanel(x, y, w, h, title) { ctx.fillStyle = "#0f1522"; rr(x, y, w, h, 6); ctx.fill(); ctx.strokeStyle = "#1e2a40"; ctx.lineWidth = 1.5; ctx.stroke(); if (title) txt(title, x + 12, y + 20, { size: 12, font: MKF, weight: "bold", color: "#7a8cae" }); }
const MK_UP = "#26c281", MK_DN = "#ef4b5b";
function mkOpen() { if (!MK) mkInit(); else { const n = Math.min(900, Math.floor((Date.now() - MK.t) / (MK_STEP * 1000))); for (let i = 0; i < n; i++) mkStep(false); MK.t = Date.now(); } }
function mkExit() { mkSave(); go("menu", () => Snd.music("menu")); }
function mkDraw(dt) {
  if (!MK) mkInit(); MK.acc += dt; let n = 0; while (MK.acc >= MK_STEP && n++ < 5) { MK.acc -= MK_STEP; mkStep(true); } MK.saveT += dt; if (MK.saveT > 5) { MK.saveT = 0; mkSave(); } MK.msgT = Math.max(0, MK.msgT - dt);
  const t = performance.now() / 1000, sel = MK.sel, a0 = MK_A.find(a => a.s === sel), p = MK.price[sel], h = MK.hist[sel], ps = MK.pos[sel];
  ctx.fillStyle = "#080c14"; ctx.fillRect(0, 0, W, H);
  // barra superior
  ctx.fillStyle = "#0d1320"; ctx.fillRect(0, 0, W, 56); ctx.fillStyle = "#1e2a40"; ctx.fillRect(0, 55, W, 1);
  txt("📈", 16, 38, { size: 28 }); txt("BITSKECH", 54, 30, { size: 22, font: MKF, weight: "bold", color: "#e8f0ff" }); txt("MERCADO DE INVERSIÓN", 54, 47, { size: 10, font: MKF, color: "#5a6c8e" });
  const nw = mkNW(), pl = nw - MK.dep, kv = [["PATRIMONIO", mkK(nw) + " BSK$", "#e8f0ff"], ["EFECTIVO", mkK(MK.cash) + " BSK$", "#9fb4d8"], ["P/L TOTAL", (pl >= 0 ? "+" : "") + mkK(pl), pl >= 0 ? MK_UP : MK_DN], ["REALIZADO", (MK.real >= 0 ? "+" : "") + mkK(MK.real), MK.real >= 0 ? MK_UP : MK_DN]];
  kv.forEach(([k, v, c], i) => { const x = 330 + i * 190; txt(k, x, 24, { size: 10, font: MKF, color: "#5a6c8e" }); txt(v, x, 46, { size: 19, font: MKF, weight: "bold", color: c }); });
  const open = (Math.floor(t * 1.7) % 2) ? "#26c281" : "#1c7a55"; ctx.fillStyle = open; ctx.beginPath(); ctx.arc(1112, 18, 5, 0, 7); ctx.fill(); txt("MERCADO ABIERTO 24/7", 1124, 22, { size: 10, font: MKF, color: "#7a8cae" });
  mkBtn("mkexit", 1130, 30, 138, 22, "◀ Menú", () => { Snd.click(); mkExit(); }, { size: 12 });
  // lista de seguimiento
  mkPanel(12, 66, 296, 412, "LISTA DE SEGUIMIENTO");
  MK_A.forEach((a, i) => { const x = 18, y = 90 + i * 55, hh = MK.hist[a.s], pr = MK.price[a.s], ref = hh.length > 60 ? hh[hh.length - 60].o : hh[0].o, ch = (pr / ref - 1) * 100, up = ch >= 0, on = a.s === sel;
    btns.push({ id: "mkw" + a.s, x, y, w: 284, h: 50, fn: () => { Snd.click(); MK.sel = a.s; } }); if (on || (M.x > x && M.x < x + 284 && M.y > y && M.y < y + 50)) { ctx.fillStyle = on ? "#1a2640" : "#131c2e"; rr(x, y, 284, 50, 5); ctx.fill(); if (on) { ctx.fillStyle = "#4a8aff"; ctx.fillRect(x, y + 6, 3, 38); } }
    txt(a.s, x + 12, y + 22, { size: 16, font: MKF, weight: "bold", color: "#e8f0ff" }); txt(a.n, x + 12, y + 40, { size: 10, font: MKF, color: "#5a6c8e" });
    const sp = hh.slice(-30); const mn = Math.min(...sp.map(c => c.c)), mxv = Math.max(...sp.map(c => c.c)); ctx.strokeStyle = up ? MK_UP : MK_DN; ctx.lineWidth = 1.6; ctx.beginPath(); sp.forEach((c, k) => { const px = x + 110 + k * 2.4, py = y + 40 - (c.c - mn) / (mxv - mn || 1) * 28; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke();
    txt(mkF(pr), x + 276, y + 22, { size: 15, font: MKF, weight: "bold", align: "right", color: "#e8f0ff" }); txt((up ? "▲ +" : "▼ ") + ch.toFixed(2) + "%", x + 276, y + 40, { size: 12, font: MKF, weight: "bold", align: "right", color: up ? MK_UP : MK_DN }); });
  // gráfico de velas
  mkPanel(318, 66, 586, 412, ""); const N = 60, vis = h.slice(-N), cx0 = 330, cy0 = 128, cw = 500, chh = 316; const refH = h.length > 60 ? h[h.length - 60].o : h[0].o, chg = (p / refH - 1) * 100;
  txt(sel, 332, 92, { size: 22, font: MKF, weight: "bold", color: "#e8f0ff" }); txt(a0.n, 400, 92, { size: 12, font: MKF, color: "#5a6c8e" }); txt(mkF(p), 332, 118, { size: 22, font: MKF, weight: "bold", color: chg >= 0 ? MK_UP : MK_DN }); txt((chg >= 0 ? "+" : "") + chg.toFixed(2) + "%  ·  velas de 2,8 s", 450, 118, { size: 12, font: MKF, color: chg >= 0 ? MK_UP : MK_DN });
  let lo = Math.min(...vis.map(c => c.l)), hi = Math.max(...vis.map(c => c.h)); const pad = (hi - lo) * 0.12 || 1; lo -= pad; hi += pad; const Y = v => cy0 + (hi - v) / (hi - lo) * chh, bw = cw / N;
  ctx.strokeStyle = "#16203a"; ctx.lineWidth = 1; for (let i = 0; i <= 5; i++) { const y = cy0 + chh * i / 5; ctx.beginPath(); ctx.moveTo(cx0, y); ctx.lineTo(cx0 + cw, y); ctx.stroke(); txt(mkF(hi - (hi - lo) * i / 5), cx0 + cw + 6, y + 4, { size: 10, font: MKF, color: "#5a6c8e" }); }
  vis.forEach((c, i) => { const x = cx0 + i * bw + bw / 2, up = c.c >= c.o, col = up ? MK_UP : MK_DN; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, Y(c.h)); ctx.lineTo(x, Y(c.l)); ctx.stroke(); const y1 = Y(Math.max(c.o, c.c)), y2 = Y(Math.min(c.o, c.c)); ctx.fillRect(x - bw * 0.34, y1, bw * 0.68, Math.max(1.5, y2 - y1)); });
  ctx.strokeStyle = "#f0c040"; ctx.lineWidth = 1.5; ctx.beginPath(); let st = 0; vis.forEach((c, i) => { const k = h.length - vis.length + i; if (k < 9) return; let m = 0; for (let j = 0; j < 10; j++) m += h[k - j].c; m /= 10; const x = cx0 + i * bw + bw / 2; st++ ? ctx.lineTo(x, Y(m)) : ctx.moveTo(x, Y(m)); }); ctx.stroke(); txt("— MM10", cx0 + 4, cy0 + chh + 16, { size: 10, font: MKF, color: "#f0c040" });
  const ly = Y(p); ctx.setLineDash([4, 4]); ctx.strokeStyle = chg >= 0 ? MK_UP : MK_DN; ctx.beginPath(); ctx.moveTo(cx0, ly); ctx.lineTo(cx0 + cw, ly); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = chg >= 0 ? MK_UP : MK_DN; rr(cx0 + cw + 2, ly - 9, 62, 18, 3); ctx.fill(); txt(mkF(p), cx0 + cw + 33, ly + 4, { size: 11, font: MKF, weight: "bold", align: "center", color: "#06130c" });
  if (ps) { const yc = Y(ps.c); if (yc > cy0 && yc < cy0 + chh) { ctx.setLineDash([2, 5]); ctx.strokeStyle = "#4a8aff"; ctx.beginPath(); ctx.moveTo(cx0, yc); ctx.lineTo(cx0 + cw, yc); ctx.stroke(); ctx.setLineDash([]); txt("TU PRECIO MEDIO " + mkF(ps.c), cx0 + 6, yc - 4, { size: 10, font: MKF, color: "#4a8aff" }); } }
  if (M.x > cx0 && M.x < cx0 + cw && M.y > cy0 && M.y < cy0 + chh) { const i = Math.min(vis.length - 1, Math.floor((M.x - cx0) / bw)), c = vis[i]; ctx.strokeStyle = "rgba(160,180,220,.45)"; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(cx0 + i * bw + bw / 2, cy0); ctx.lineTo(cx0 + i * bw + bw / 2, cy0 + chh); ctx.moveTo(cx0, M.y); ctx.lineTo(cx0 + cw, M.y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = "#243049"; rr(cx0 + cw + 2, M.y - 9, 62, 18, 3); ctx.fill(); txt(mkF(hi - (M.y - cy0) / chh * (hi - lo)), cx0 + cw + 33, M.y + 4, { size: 11, font: MKF, align: "center", color: "#e8f0ff" }); txt(`A ${mkF(c.o)}  M ${mkF(c.h)}  m ${mkF(c.l)}  C ${mkF(c.c)}`, 600, 92, { size: 12, font: MKF, color: "#9fb4d8" }); }
  // panel de órdenes
  mkPanel(914, 66, 354, 412, "ORDEN DE MERCADO"); const q0 = MK.qty, mxB = Math.floor(MK.cash / (p * 1.006)), mxS = ps ? ps.q : 0, qn = q0 === "max" ? Math.max(mxB, 0) : q0;
  txt(sel + " · " + a0.n, 928, 50 + 66, { size: 13, font: MKF, weight: "bold", color: "#e8f0ff" }); txt("Precio  " + mkF(p), 928, 138, { size: 13, font: MKF, color: "#9fb4d8" }); txt("Comisión " + (MK_FEE * 100).toFixed(1) + "%  ·  deslizamiento 0,1%", 928, 156, { size: 11, font: MKF, color: "#5a6c8e" });
  txt("CANTIDAD", 928, 184, { size: 11, font: MKF, color: "#7a8cae" }); [1, 5, 10, 50, "max"].forEach((v, i) => mkBtn("mkq" + i, 928 + i * 64, 192, 58, 28, v === "max" ? "MÁX" : String(v), () => { Snd.click(); MK.qty = v; }, { on: MK.qty === v, bg: "#4a8aff", fg: "#fff", size: 13 }));
  const sh = q0 === "max" ? "(máx)" : ""; txt(`Coste compra ≈ ${mkK((q0 === "max" ? mxB : q0) * p * (1 + MK_FEE))}  ·  Venta ≈ ${mkK((q0 === "max" ? mxS : Math.min(q0, mxS)) * p * (1 - MK_FEE))} ${sh}`, 928, 244, { size: 11, font: MKF, color: "#9fb4d8" });
  mkBtn("mkbuy", 928, 256, 156, 46, "COMPRAR", () => mkTrade("buy"), { on: true, bg: MK_UP, size: 17 }); mkBtn("mksell", 1096, 256, 156, 46, "VENDER", () => mkTrade("sell"), { on: true, bg: MK_DN, fg: "#fff", size: 17 });
  mkBtn("mkall", 928, 308, 324, 20, "VENDER TODA LA POSICIÓN DE " + sel, () => { const q = MK.qty; MK.qty = "max"; mkTrade("sell"); MK.qty = q; }, { size: 11, tc: "#ef8a94" });
  txt("TU POSICIÓN", 928, 340, { size: 11, font: MKF, color: "#7a8cae" });
  if (ps) { const v = ps.q * p, gl = v - ps.q * ps.c, gp = (p / ps.c - 1) * 100; [["Cantidad", String(ps.q)], ["Precio medio", mkF(ps.c)], ["Valor", mkF(v) + " BSK$"]].forEach(([k, val], i) => { txt(k, 928, 362 + i * 19, { size: 12, font: MKF, color: "#7a8cae" }); txt(val, 1252, 362 + i * 19, { size: 12, font: MKF, align: "right", color: "#e8f0ff" }); }); txt("P/L latente", 928, 424, { size: 12, font: MKF, color: "#7a8cae" }); txt((gl >= 0 ? "+" : "") + mkF(gl) + "  (" + (gp >= 0 ? "+" : "") + gp.toFixed(2) + "%)", 1252, 424, { size: 13, font: MKF, weight: "bold", align: "right", color: gl >= 0 ? MK_UP : MK_DN }); }
  else txt("Sin posición abierta en " + sel, 928, 368, { size: 12, font: MKF, color: "#5a6c8e" });
  if (MK.msgT > 0) { ctx.globalAlpha = Math.min(1, MK.msgT); txt(MK.msg, 1090, 462, { size: 11, font: MKF, align: "center", color: "#f0c040" }); ctx.globalAlpha = 1; }
  // cartera
  mkPanel(12, 488, 600, 198, "CARTERA"); const keys = Object.keys(MK.pos); ["ACTIVO", "CANT.", "P. MEDIO", "PRECIO", "VALOR", "P/L"].forEach((c, i) => txt(c, [26, 150, 232, 330, 428, 596][i], 534, { size: 10, font: MKF, color: "#5a6c8e", align: i === 5 ? "right" : "left" }));
  if (!keys.length) { txt("Aún no tienes posiciones.", 312, 580, { size: 14, font: MKF, align: "center", color: "#7a8cae" }); txt("Cambia monedas por BSK$ en el panel CAMBIO y compra tu primera acción.", 312, 604, { size: 12, font: MKF, align: "center", color: "#5a6c8e" }); }
  keys.slice(0, 5).forEach((k, i) => { const q = MK.pos[k], pr = MK.price[k], y = 558 + i * 22, gl = (pr - q.c) * q.q, gp = (pr / q.c - 1) * 100; btns.push({ id: "mkp" + k, x: 16, y: y - 16, w: 592, h: 22, fn: () => { Snd.click(); MK.sel = k; } });
    txt(k, 26, y, { size: 13, font: MKF, weight: "bold", color: "#e8f0ff" }); txt(String(q.q), 150, y, { size: 13, font: MKF, color: "#c8d4e8" }); txt(mkF(q.c), 232, y, { size: 13, font: MKF, color: "#c8d4e8" }); txt(mkF(pr), 330, y, { size: 13, font: MKF, color: "#c8d4e8" }); txt(mkK(q.q * pr), 428, y, { size: 13, font: MKF, color: "#c8d4e8" }); txt((gl >= 0 ? "+" : "") + mkK(gl) + " " + (gp >= 0 ? "▲" : "▼") + Math.abs(gp).toFixed(1) + "%", 596, y, { size: 12, font: MKF, weight: "bold", align: "right", color: gl >= 0 ? MK_UP : MK_DN }); });
  // cambio de monedas
  mkPanel(622, 488, 330, 198, "CAMBIO DE MONEDAS (comisión 2%)"); txt("🪙 Clicker " + mkK(Math.floor(CK.coins)), 636, 530, { size: 12, font: MKF, color: "#e8f0ff" }); txt("🏦 Dungeon " + mkK(Math.floor(DGS.coins)), 790, 530, { size: 12, font: MKF, color: "#e8f0ff" });
  const rows = [["🪙→BSK$", "ck2b", [100, 1000, 10000, "max"]], ["BSK$→🪙", "b2ck", [100, 1000, 10000, "max"]], ["🏦→BSK$ ×5", "dg2b", [10, 100, 1000, "max"]]];
  rows.forEach(([lb, kd, am], r) => { const y = 544 + r * 46; txt(lb, 636, y + 24, { size: 11, font: MKF, weight: "bold", color: "#9fb4d8" }); am.forEach((v, i) => mkBtn("mks" + r + i, 722 + i * 56, y + 4, 52, 30, v === "max" ? "TODO" : v >= 1000 ? v / 1000 + "k" : String(v), () => mkSwap(kd, v), { size: 12 })); });
  // noticias
  mkPanel(962, 488, 306, 198, ""); [["NOTICIAS", 0], ["ÓRDENES", 1]].forEach(([l, v], i) => mkBtn("mknt" + v, 972 + i * 88, 494, 84, 20, l, () => { Snd.click(); MK.ntab = v; }, { on: (MK.ntab || 0) === v, bg: "#4a8aff", fg: "#fff", size: 11 }));
  if ((MK.ntab || 0) === 0) { if (!MK.news.length) txt("Sin noticias por ahora…", 976, 540, { size: 12, font: MKF, color: "#5a6c8e" });
    MK.news.slice(0, 6).forEach((nw2, i) => { const y = 524 + i * 25, up = nw2.pc >= 0, hh = new Date(nw2.t).toLocaleTimeString("es-ES"); txt(hh, 976, y + 10, { size: 10, font: MKF, color: "#5a6c8e" }); txt(up ? "▲" : "▼", 1042, y + 11, { size: 12, font: MKF, color: up ? MK_UP : MK_DN }); const l = wrap(nw2.x, 200, `11px ${MKF}`)[0]; txt(l.length < nw2.x.length ? l + "…" : l, 1058, y + 10, { size: 11, font: MKF, color: "#c8d4e8" }); }); }
  else { if (!MK.log.length) txt("Aún no has operado.", 976, 540, { size: 12, font: MKF, color: "#5a6c8e" });
    MK.log.slice(0, 6).forEach((o, i) => { const y = 524 + i * 25, bu = o.side === "buy"; txt(new Date(o.t).toLocaleTimeString("es-ES"), 976, y + 10, { size: 10, font: MKF, color: "#5a6c8e" }); txt(bu ? "COMPRA" : "VENTA", 1042, y + 10, { size: 11, font: MKF, weight: "bold", color: bu ? MK_UP : MK_DN }); txt(o.q + " " + o.s + " @ " + mkF(o.px), 1100, y + 10, { size: 11, font: MKF, color: "#c8d4e8" }); }); }
  // cinta inferior
  ctx.fillStyle = "#0d1320"; ctx.fillRect(0, 692, W, 28); ctx.fillStyle = "#1e2a40"; ctx.fillRect(0, 692, W, 1);
  let tk = ""; for (const a of MK_A) { const hh = MK.hist[a.s], ref = hh.length > 60 ? hh[hh.length - 60].o : hh[0].o, c = (MK.price[a.s] / ref - 1) * 100; tk += `${a.s} ${mkF(MK.price[a.s])} ${c >= 0 ? "▲" : "▼"}${Math.abs(c).toFixed(2)}%      `; } tk += "·  Bitskech: invierte, vende y cambia tus monedas  ·      ";
  ctx.save(); ctx.beginPath(); ctx.rect(0, 692, W, 28); ctx.clip(); ctx.font = `13px ${MKF}`; const tw = ctx.measureText(tk).width; ctx.fillStyle = "#9fb4d8"; ctx.textAlign = "left"; const off = (t * 50) % tw; for (let x = -off; x < W; x += tw) ctx.fillText(tk, x, 711); ctx.restore();
}
addEventListener("pagehide", () => { if (MK) mkSave(); });
