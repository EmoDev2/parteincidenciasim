/* ---------- CLICKER DE FARMEO v2 ---------- */
const CK_COIN = (() => { const c = document.createElement("canvas"); c.width = c.height = 20; const x = c.getContext("2d"), g = x.createRadialGradient(7, 7, 2, 10, 10, 9); g.addColorStop(0, "#fff2a8"); g.addColorStop(0.6, "#eab52c"); g.addColorStop(1, "#a86e10"); x.fillStyle = g; x.beginPath(); x.arc(10, 10, 9, 0, 7); x.fill(); x.lineWidth = 1.5; x.strokeStyle = "#6a4208"; x.stroke(); x.fillStyle = "#7a4c08"; x.font = "bold 12px serif"; x.textAlign = "center"; x.fillText("€", 10, 14.5); return c; })();
const CK_KEY = "ftp_clicker_v1";
const CK_UP = [
  { id: "tinta", name: "Bolígrafo gel", desc: "+1 moneda por clic", base: 10, mul: 1.5, max: 50, ic: "🖊️" },
  { id: "becario", name: "Becario de Jefatura", desc: "+0,5 monedas / seg", base: 25, mul: 1.6, max: 50, ic: "🧑‍💼" },
  { id: "sello", name: "Sello de oro", desc: "+4 % golpe crítico (x5)", base: 60, mul: 1.8, max: 10, ic: "🔱" },
  { id: "papel", name: "Papel reciclado", desc: "+10 % a todo lo que ganes", base: 120, mul: 2, max: 10, ic: "♻️" },
  { id: "foto", name: "Fotocopiadora", desc: "Ráfaga de partes cada pocos seg", base: 200, mul: 1.9, max: 10, ic: "🖨️" },
  { id: "radar", name: "Radar dorado", desc: "Partes dorados más a menudo", base: 150, mul: 1.9, max: 8, ic: "📡" },
  { id: "cafe", name: "Cafetera de la sala de profes", desc: "+0,15 s de ventana de combo por nivel", base: 90, mul: 1.7, max: 8, ic: "☕", lockText: "Alcanza el rango Becario", lock: s => s.rank >= 1 },
  { id: "ampa", name: "Subvención del AMPA", desc: "+8 % a todo lo que ganes por nivel", base: 400, mul: 2.1, max: 10, ic: "💶", lockText: "Gana 1.500 monedas en total", lock: s => s.total >= 1500 },
  { id: "hacker", name: "Hacker de Secretaría", desc: "+1,5 monedas / seg por nivel", base: 900, mul: 1.9, max: 15, ic: "💻", lockText: "Consigue un combo x50", lock: s => s.best >= 50 },
  { id: "sindicato", name: "Sindicato de profes", desc: "Partes dorados valen +15 % y Bear multa menos", base: 1500, mul: 2.3, max: 6, ic: "✊", lockText: "Alcanza el rango Subdirector", lock: s => s.rank >= 3 }
];
const CK_CUR = [
  { id: "flecha", name: "Flecha blanca", ic: "↖", cost: 0, col: ["#ffffff", "#e8f0ff", "#c9d8ff"], desc: "Elegante y limpio" },
  { id: "mano", name: "Mano", ic: "👆", cost: 0, col: ["#fffdf0", "#ffe08a", "#ff8a6a", "#9fe"], desc: "El clásico" },
  { id: "boli", name: "Bolígrafo azul", ic: "🖊️", cost: 50, col: ["#6aa8ff", "#2a4ab8", "#9fe", "#fff"], desc: "Salpica tinta" },
  { id: "lupa", name: "Lupa de inspector", ic: "🔍", cost: 150, col: ["#c9f0ff", "#9ab8e8", "#fff"], desc: "Ondas más grandes" },
  { id: "martillo", name: "Martillo de Jefatura", ic: "🔨", cost: 300, col: ["#aaa", "#ff9a5a", "#ffd75e"], desc: "Cada clic hace temblar" },
  { id: "estrella", name: "Estrella dorada", ic: "⭐", cost: 600, col: ["#ffd75e", "#fff2b0", "#ffb84a"], desc: "Lluvia de oro" },
  { id: "bear", name: "Garra de Bear", ic: "🐻", cost: 1000, col: ["#ff6a5a", "#ffb84a", "#8a3a1a"], desc: "Rastro de fuego" },
  { id: "gaming", name: "Cursor gaming RGB", ic: "🎮", cost: 800, col: ["#ff2a6d", "#ffd02a", "#2aff7a", "#2ad4ff", "#a02aff"], desc: "Neón arcoíris y estela RGB" }
];
const CK_RANKS = [[0, "Alumno en prácticas"], [100, "Becario"], [400, "Profe interino"], [1200, "Jefe de estudios"], [3500, "Subdirector"], [10000, "Director"], [30000, "Inspector de Educación"], [100000, "Ministro del Parte"]];
const CK_ACH = [
  ["c100", "100 clics", "Tienes mano de sello", s => s.clicks >= 100], ["c1000", "1000 clics", "¡Tendinitis!", s => s.clicks >= 1000], ["c10000", "10.000 clics", "El ratón pide vacaciones", s => s.clicks >= 10000],
  ["k25", "Combo x25", "¡Ritmo!", s => s.best >= 25], ["k50", "¡FRENESÍ!", "Combo x50", s => s.best >= 50], ["k100", "Combo x100", "Imparable", s => s.best >= 100], ["k200", "Combo x200", "Dedos de acero", s => s.best >= 200],
  ["crit", "Primer crítico", "¡x5!", s => s.crits >= 1], ["crit50", "50 críticos", "Sello de la suerte", s => s.crits >= 50],
  ["gold", "Parte dorado", "Qué suerte", s => s.golds >= 1], ["gold10", "10 partes dorados", "Cazador de oro", s => s.golds >= 10],
  ["rich1", "1.000 monedas", "Ya eres rico", s => s.total >= 1000], ["rich2", "100.000 monedas", "Magnate del papeleo", s => s.total >= 100000],
  ["rank5", "Director", "Mandas tú", s => s.rank >= 5], ["rank7", "Ministro del Parte", "Rango máximo", s => s.rank >= 7],
  ["exam1", "Aprobado", "Examen ≥ 500", s => s.examBest >= 500], ["exam2", "Matrícula de honor", "Examen ≥ 5.000", s => s.examBest >= 5000],
  ["day1", "Primera jornada", "Sobreviviste de 8 a 15", s => s.days >= 1], ["day7", "Una semana", "7 jornadas completas", s => s.days >= 7],
  ["fire", "Simulacro superado", "Saliste a tiempo", s => s.st.fires >= 1], ["insp", "Sin tocar nada", "Inspector engañado x3", s => s.st.insp >= 3],
  ["tel", "Atención a familias", "Cogiste el teléfono x5", s => s.st.tels >= 5], ["cafe", "Cafeinado", "Café x5", s => s.st.cafes >= 5],
  ["raton", "Cazarratones", "Atrapaste al ratón", s => s.st.ratones >= 1], ["fantasma", "¿Quién ve fantasmas?", "Hablaste con el expulsado", s => s.st.fantasmas >= 1], ["ovni", "Contacto alienígena", "Repeliste al OVNI", s => s.st.ovnis >= 1],
  ["ups", "Equipado", "Todas las mejoras", s => CK_UP.every(u => (s.lv[u.id] || 0) >= 1)], ["maxed", "¡Al máximo!", "Una mejora a tope", s => CK_UP.some(u => (s.lv[u.id] || 0) >= u.max)],
  ["egg", "🥚 Huevo de pascua", "Secreto de Mallionic", s => s.st.egg >= 1]
];
let CK = (() => { let d = {}; try { d = JSON.parse(localStorage.getItem(CK_KEY)) || {}; } catch (e) { } const o = { coins: d.coins || 0, total: d.total || 0, clicks: d.clicks || 0, lv: d.lv || {}, best: d.best || 0, crits: d.crits || 0, golds: d.golds || 0, ach: d.ach || {}, examBest: d.examBest || 0, days: d.days || 0, cur: d.cur || "flecha", pets: d.pets || {}, seenUnl: d.seenUnl || {}, curOwned: Object.assign({ flecha: 1, mano: 1 }, d.curOwned), trail: [], st: Object.assign({ fires: 0, insp: 0, tels: 0, cafes: 0, ratones: 0, fantasmas: 0, ovnis: 0, egg: 0 }, d.st), mode: d.mode || 0, clockSave: d.clock || 480, dayEarnSave: d.dayEarn || 0, ts: d.ts || 0 };
  Object.assign(o, { auto: 0, saveT: 0, pop: [], bits: [], rain: [], rings: [], flames: [], bgp: Array.from({ length: 14 }, () => ({ x: rnd(0, 1280), y: rnd(0, 720), v: rnd(10, 40), r: rnd(0, 6), s: rnd(0.4, 0.9) })), sp: null, spT: rnd(12, 20), ban: [], banT: 0, bump: 0, spin: 0, flash: 0, coinPulse: 0, buyFx: {}, shk: 0, combo: 0, comboT: 0, comboPulse: 0, frenzy: 0, fotoT: 0, msg: "", msgT: 0, rank: 0, press: 0, scroll: 0, showPets: false, tipN: null, petW: [], petT: 0, rabT: 0, mode: o.mode, showAch: false, showCur: false, eggN: 0, ev: null, evT: rnd(40, 70), clock: o.clockSave, per: "", dayEarn: o.dayEarnSave, exam: "idle", examT: 60, examScore: 0, dark: 0, pen: 0, jam: 0, coffee: 0, rush: 0, comboMax: 1.3, kids: [], rushT: 0, tier: -1, word: null, brk: null, mile: null, conf: [], shards: [], zaps: [], zapT: 0 });
  o.rank = CK_RANKS.reduce((r, x, i) => o.total >= x[0] ? i : r, 0); return o; })();
const ckLv = id => CK.lv[id] || 0;
const ckPet = id => !!CK.pets[id];
const ckCost = u => Math.ceil(u.base * Math.pow(u.mul, ckLv(u.id)));
const ckMult = () => 1 + 0.1 * ckLv("papel") + 0.08 * ckLv("ampa") + (ckPet("dragon") ? 0.25 : 0);
const ckComboMult = () => 1 + Math.min(3, Math.floor(CK.combo / 10) * 0.25);
const ckPerClick = () => (1 + (CK.pen > 0 ? Math.floor(ckLv("tinta") / 2) : ckLv("tinta"))) * ckMult() * (ckPet("perro") ? 1.1 : 1);
const CK_PER = [[480, "Clase", 1], [630, "Recreo", 1.5], [660, "Clase", 1], [780, "Claustro", 0.5], [810, "Clase", 1]];
const ckPeriod = () => { let r = CK_PER[0]; for (const p of CK_PER) if (CK.clock >= p[0]) r = p; return r; };
const ckModeMult = () => (CK.mode === 1 ? 2 : 1) * (CK.mode === 2 ? ckPeriod()[2] : 1) * (CK.rush > 0 ? 3 : 1) * (CK.dark > 0 ? 1.5 : 1) * (CK.coffee > 0 ? 1.5 : 1);
const ckPerSec = () => (0.5 * ckLv("becario") + 1.5 * ckLv("hacker") + (ckPet("gato") ? 1 : 0)) * ckMult() * (ckPet("unicornio") ? 1.5 : 1);
const ckWindow = () => 1.3 + 0.15 * ckLv("cafe") + (ckPet("buho") ? 0.4 : 0);
const ckCritP = () => 0.04 * ckLv("sello") + (ckPet("pinguino") ? 0.05 : 0), ckCritM = () => ckPet("bear") ? 8 : 5;
function ckSave() { try { localStorage.setItem(CK_KEY, JSON.stringify({ coins: CK.coins, total: CK.total, clicks: CK.clicks, lv: CK.lv, best: CK.best, crits: CK.crits, golds: CK.golds, ach: CK.ach, examBest: CK.examBest, days: CK.days, cur: CK.cur, curOwned: CK.curOwned, pets: CK.pets, seenUnl: CK.seenUnl, st: CK.st, mode: CK.mode, clock: CK.clock, dayEarn: CK.dayEarn, ts: Date.now() })); } catch (e) { } }
function ckBanner(t, s, c) { CK.ban.push({ t, s, c: c || "#ffd75e", age: 0 }); }
function ckGain(n) {
  CK.coins += n; CK.total += n; CK.dayEarn += n; if (CK.mode === 1 && CK.exam === "run") CK.examScore += n;
  while (CK.rank + 1 < CK_RANKS.length && CK.total >= CK_RANKS[CK.rank + 1][0]) { CK.rank++; const r = Math.max(5, Math.floor(CK_RANKS[CK.rank][0] * 0.05)); CK.coins += r; ckBanner("¡ASCENSO! " + CK_RANKS[CK.rank][1], "Bonus +" + r + " monedas", "#7ad46a"); ckEpic(); CK.shk = 1; CK.flash = 1; }
}
function ckEpic() {
  Snd.fanfare(); Snd.tone(55, 0.7, "sine", 0.45, -15); Snd.noise(0.6, 1800, 0.8, 0.12, "bandpass", 3000);
  [261, 329, 392, 523].forEach(f => Snd.tone(f, 0.9, "triangle", 0.14, 0, 0.05)); [523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) => { Snd.tone(f, 0.35, "square", 0.07, 0, 0.18 + i * 0.07); Snd.tone(f * 2, 0.3, "sine", 0.05, 0, 0.2 + i * 0.07); });
  [1046, 1318, 1568, 2093].forEach(f => Snd.tone(f, 1.1, "triangle", 0.1, 0, 0.72)); Snd.tone(65, 0.9, "sine", 0.3, 0, 0.72); Snd.ding();
}
function ckAch() { for (const a of CK_ACH) if (!CK.ach[a[0]] && a[3](CK)) { CK.ach[a[0]] = 1; CK.ban.push({ t: "🏆 LOGRO: " + a[1], s: a[2], c: "#ffd75e", age: 0, big: true, dur: 3.4 }); ckEpic(); CK.flash = 1; CK.shk = 1; ckBurst(640, 120, 80, 900, 0.8); CK.rings.push({ x: 640, y: 120, t: 0, c: "#ffd75e" }); ckSave(); } }
// nota que sube con el combo (escala pentatónica)
function ckNote(c, big) {
  const sc = [0, 2, 4, 7, 9], i = Math.min(c, 44), semi = sc[i % 5] + 12 * Math.floor(i / 5), f = Math.min(2600, 330 * Math.pow(2, semi / 12));
  Snd.tone(f, 0.16, "triangle", 0.2); Snd.tone(f * 2, 0.12, "sine", 0.07, 0, 0.01); if (big) Snd.tone(f * 1.5, 0.2, "sine", 0.1, 0, 0.04);
  Snd.noise(0.04, 2400 + c * 40, 1.2, 0.08, "bandpass");
  if (c >= 15) Snd.tone(f / 2, 0.14, "sine", 0.12); if (c >= 30) Snd.tone(f * 1.25, 0.14, "triangle", 0.08, 0, 0.02); if (c >= 60) Snd.tone(f * 3, 0.1, "square", 0.04, 0, 0.03); if (c >= 100 && c % 2) Snd.tone(f * 4, 0.08, "sine", 0.05, 0, 0.05);
}
function ckBurst(x, y, k, power, coins) { if (CK.bits.length > 90) k = Math.ceil(k / 3); k = Math.min(k, 45); for (let i = 0; i < k; i++) { const a = rnd(0, 6.28), v = rnd(150, power); CK.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, r: rnd(0, 6), vr: rnd(-10, 10), t: 0, life: rnd(0.6, 1.2), coin: Math.random() < coins, c: pick((CK_CUR.find(c => c.id === CK.cur) || CK_CUR[0]).col) }); } if (CK.bits.length > 140) CK.bits.splice(0, CK.bits.length - 140); }
function ckClick(x, y) {
  if (CK.mode === 1 && CK.exam !== "run") { CK.msg = "Pulsa EMPEZAR EXAMEN"; CK.msgT = 1.5; return; }
  if (CK.ev && CK.ev.id === "inspector") { const l = Math.floor(CK.coins * 0.12); CK.coins -= l; CK.combo = 0; CK.shk = 1; Snd.bad(); ckBanner("🕵️ ¡Te ha pillado!", "−" + l + " monedas", "#ff6a5a"); CK.ev = null; CK.evT = rnd(20, 40); return; }
  CK.combo++; CK.comboT = CK.comboMax = CK.coffee > 0 ? 3 + ckWindow() - 1.3 : ckWindow(); CK.comboPulse = 1; if (CK.combo > CK.best) CK.best = CK.combo;
  const crit = Math.random() < ckCritP(); let n = ckPerClick() * ckComboMult() * ckModeMult() * (CK.frenzy > 0 ? 2 : 1) * (crit ? ckCritM() : 1) * (ckPet("raton") && Math.random() < 0.03 ? 2 : 1);
  ckGain(n); CK.clicks++; CK.bump = 1; CK.press = 1; if (crit) CK.crits++;
  ckNote(CK.combo, crit); if (crit) { Snd.ok(); Snd.stamp(); }
  if (CK.combo % 10 === 0) { Snd.ding(); CK.rings.push({ x: 330, y: 240, t: 0, c: "#ffb84a" }); CK.rings.push({ x: 330, y: 410, t: 0, c: "#fff" }); CK.shk = Math.max(CK.shk, 0.6); ckBurst(330, 300, 30, 700, 0.5); CK.mile = { t: 0, s: "x" + ckComboMult().toFixed(2) }; }
  const ti = ckTier(); if (ti > (CK.tier === undefined ? -1 : CK.tier)) { CK.tier = ti; ckTierUp(ti); } CK.tier = ti;
  if (CK.combo === 50 && CK.frenzy <= 0) { CK.frenzyMax = CK.frenzy = 8 + (ckPet("panda") ? 3 : 0); ckBanner("🔥 ¡¡FRENESÍ!! 🔥", "x2 monedas durante " + CK.frenzy + " s", "#ff7a3a"); Snd.fanfare(); CK.flash = 1; CK.shk = 1; }
  const hue = (CK.combo * 9) % 360;
  CK.pop.push({ x: x + rnd(-25, 25), y, t: 0, s: (crit ? "¡CRÍTICO x5! +" : "+") + (Math.round(n * 10) / 10), crit, col: crit ? "#ff7a3a" : CK.combo >= 20 ? `hsl(${hue},95%,65%)` : "#ffd75e" });
  if (CK.pop.length > 12) CK.pop.shift();
  CK.rings.push({ x, y, t: 0, c: crit ? "#ff7a3a" : "#fff2b0" });
  const cu = CK_CUR.find(c => c.id === CK.cur) || CK_CUR[0]; if (cu.id === "martillo") { CK.shk = Math.max(CK.shk, 0.55); Snd.tone(70, 0.2, "sine", 0.35, -30); } if (cu.id === "lupa") CK.rings.push({ x, y, t: 0, c: "#c9f0ff" }); if (cu.id === "estrella") ckBurst(x, y, 8, 500, 1); if (cu.id === "bear") for (let i = 0; i < 6; i++) CK.flames.push({ x: x + rnd(-30, 30), y, v: rnd(150, 300), s: rnd(8, 16), t: 0 });
  ckBurst(x, y, crit ? 34 : 10 + Math.min(14, CK.combo >> 2), crit ? 700 : 450, 0.5);
  CK.coinPulse = 1; if (crit) { CK.flash = 1; CK.shk = Math.max(CK.shk, 0.9); CK.spin = 1; }
  CK.shk = Math.max(CK.shk, Math.min(0.5, CK.combo / 150)); ckAch();
}
function ckBuy(u) {
  const c = ckCost(u); if (ckLv(u.id) >= u.max) return; if (CK.coins < c) { ckSfx.denied(); CK.msg = "Te faltan monedas"; CK.msgT = 1.5; return; }
  CK.coins -= c; CK.lv[u.id] = ckLv(u.id) + 1; ckSfx.buy(); ckSave(); CK.buyFx[u.id] = 1; ckBanner(u.ic + " " + u.name, "nivel " + CK.lv[u.id], "#7ad46a");
}
function ckSpawn() {
  const bear = CK.total > 300 && Math.random() < 0.38; CK.sp = { kind: bear ? "bear" : "gold", x: -50, y: rnd(190, 480), ph: rnd(0, 6), t: 0, v: rnd(130, 190) };
  Snd.tone(bear ? 140 : 1568, 0.25, bear ? "sawtooth" : "sine", 0.12, bear ? -40 : 400); if (!bear) Snd.tone(2093, 0.3, "sine", 0.07, 0, 0.12);
}
function ckSpecial() {
  const s = CK.sp; if (!s) return; const x = M.x, y = M.y;
  if (s.kind === "gold") { const n = Math.max(25, ckPerClick() * 20 + CK.coins * 0.03) * (CK.frenzy > 0 ? 2 : 1) * (1 + 0.15 * ckLv("sindicato")); ckGain(n); CK.golds++; Snd.ok(); Snd.coin(); Snd.fanfare(); ckBanner("⭐ ¡PARTE DORADO! ⭐", "+" + Math.floor(n) + " monedas", "#ffd75e"); ckBurst(x, y, 60, 800, 0.9); CK.flash = 1; CK.shk = 0.8; CK.rings.push({ x, y, t: 0, c: "#ffd75e" }); ckAch(); }
  else { const l = Math.floor(CK.coins * 0.08 * (1 - 0.12 * ckLv("sindicato"))); CK.coins -= l; Snd.bad(); Snd.scream && Snd.scream(); ckBanner("🐻 ¡Bear te multa!", "−" + l + " monedas", "#ff6a5a"); CK.shk = 1; CK.combo = 0; ckBurst(x, y, 24, 500, 0); }
  CK.sp = null; CK.spT = Math.max(5, (rnd(14, 24) - ckLv("radar") * 2) * (ckPet("zorro") ? 0.8 : 1));
}
function ckEvInterval() { return CK.mode === 2 ? rnd(14, 28) : rnd(45, 80); }
function ckEvSpawn() {
  const W_ = [["fire", 3], ["inspector", 3], ["apagon", 2], ["cafe", 3], ["tel", 3], ["huelga", 2], ["atasco", ckLv("foto") ? 2 : 0], ["avalancha", 1], ["raton", 1.2], ["fantasma", 1], ["ovni", 1]], tot = W_.reduce((a, b) => a + b[1], 0); let r = Math.random() * tot, id = "cafe"; for (const w of W_) { r -= w[1]; if (r < 0) { id = w[0]; break; } }
  const at = () => ({ x: rnd(100, 540), y: rnd(300, 520) });
  if (id === "fire") { CK.ev = { id, t: 5, max: 5, ...at() }; Snd.alarm(); }
  else if (id === "inspector") { CK.ev = { id, t: 4.5, max: 4.5 }; Snd.knock(); }
  else if (id === "cafe") { CK.ev = { id, t: 9, max: 9, ...at() }; Snd.ding(); }
  else if (id === "tel") { CK.ev = { id, t: 6, max: 6, ...at() }; Snd.ring(); }
  else if (id === "raton") { CK.ev = { id, t: 8, max: 8, x: -30, y: rnd(540, 580) }; Snd.tone(1800, 0.08, "square", 0.1); Snd.tone(2200, 0.08, "square", 0.1, 0, 0.1); }
  else if (id === "fantasma") { CK.ev = { id, t: 9, max: 9, x: 330, y: 330 }; Snd.tone(220, 1.2, "sine", 0.18, -120); Snd.tone(233, 1.2, "sine", 0.14, -120, 0.05); }
  else if (id === "ovni") { CK.ev = { id, t: 8, max: 8, x: 330, y: 260 }; for (let i = 0; i < 6; i++) Snd.tone(500 + i * 90, 0.14, "sine", 0.1, 120, i * 0.08); }
  else if (id === "apagon") { CK.dark = 12; ckBanner("💡 ¡APAGÓN!", "Clics a ciegas valen x1,5", "#9ab8e8"); Snd.tone(90, 0.8, "sawtooth", 0.15, -60); }
  else if (id === "huelga") { CK.pen = 15; ckBanner("🖊️ ¡Se acaban los bolis!", "Bolígrafo a la mitad 15 s", "#ff9a8a"); Snd.bad(); }
  else if (id === "atasco") { CK.jam = 20; ckBanner("🖨️ ¡Fotocopiadora atascada!", "Parada 20 s", "#ff9a8a"); Snd.bad(); }
  else if (id === "avalancha") { CK.rush = 10; ckBanner("📄 ¡¡AVALANCHA DE PARTES!!", "x3 monedas durante 10 s", "#ffd75e"); Snd.fanfare(); CK.flash = 1; CK.shk = 1; }
  if (!CK.ev) CK.evT = ckEvInterval();
}
function ckEvEnd(ok, msg, sub) { if (msg) ckBanner(msg, sub || "", ok ? "#7ad46a" : "#ff6a5a"); CK.ev = null; CK.evT = ckEvInterval(); }
function ckEvClick() {
  const e = CK.ev; if (!e) return; const pc = ckPerClick();
  if (e.id === "fire") { const n = pc * 30 + 20; ckGain(n); CK.st.fires++; Snd.ok(); ckBurst(M.x, M.y, 30, 600, 0.6); ckAch(); ckEvEnd(true, "🚪 ¡Evacuados a tiempo!", "+" + Math.floor(n) + " monedas"); }
  else if (e.id === "raton") { const n = pc * 35 + 20; ckGain(n); CK.st.ratones++; Snd.tone(2400, 0.05, "square", 0.12); Snd.coin(); ckBurst(M.x, M.y, 24, 500, 0.4); ckAch(); ckEvEnd(true, "🐭 ¡Ratón atrapado!", "+" + Math.floor(n) + " monedas"); }
  else if (e.id === "fantasma") { const n = Math.max(50, CK.coins * 0.05 + pc * 20); ckGain(n); CK.st.fantasmas++; Snd.ok(); Snd.tone(660, 1, "sine", 0.1, 200); ckBurst(M.x, M.y, 40, 600, 0.5); ckAch(); ckEvEnd(true, "👻 El alumno expulsado te da las gracias", "+" + Math.floor(n) + " monedas"); }
  else if (e.id === "ovni") { const n = pc * 60 + 40; ckGain(n); CK.st.ovnis++; Snd.fanfare(); Snd.tone(1500, 0.4, "sawtooth", 0.1, -1000); ckBurst(M.x, M.y, 50, 700, 0.7); ckAch(); ckEvEnd(true, "🛸 ¡OVNI repelido!", "+" + Math.floor(n) + " monedas"); }
  else if (e.id === "cafe") { CK.st.cafes++; ckAch(); CK.coffee = 12; Snd.ok(); ckEvEnd(true, "☕ ¡Café de la sala de profes!", "Combo dura más y x1,5 12 s"); }
  else if (e.id === "tel") { const n = pc * 25 + 15; ckGain(n); CK.st.tels++; ckAch(); Snd.hang && Snd.hang(); Snd.coin(); ckEvEnd(true, "📞 Padre agradecido", "+" + Math.floor(n) + " monedas"); }
}
function ckEvTick(dt) {
  if (CK.mode === 1) { CK.ev = null; return; }
  if (!CK.ev) { CK.evT -= dt; if (CK.evT <= 0) ckEvSpawn(); return; }
  const e = CK.ev; e.t -= dt;
  if (e.id === "raton") { e.x += 270 * dt; e.y += Math.sin(now * 14) * 40 * dt; if (e.x > 670) { ckEvEnd(false, "🐭 El ratón escapó", ""); return; } }
  else if (e.id === "fantasma") { e.x = 330 + Math.sin(now * 1.5) * 190; e.y = 330 + Math.cos(now * 2.3) * 100; }
  else if (e.id === "ovni") { e.x = 330 + Math.sin(now * 1.1) * 200; e.y = 250 + Math.sin(now * 3) * 25; }
  if (e.t > 0) return;
  if (e.id === "ovni") { const l = Math.floor(CK.coins * 0.06); CK.coins -= l; CK.combo = 0; CK.shk = 1; Snd.bad(); ckEvEnd(false, "👽 Se han llevado un parte", "−" + l + " monedas"); return; }
  if (e.id === "fantasma") { ckEvEnd(false, "👻 Se desvaneció…", ""); return; }
  if (e.id === "fire") { const l = Math.floor(CK.coins * 0.08); CK.coins -= l; CK.shk = 1; ckEvEnd(false, "🔥 ¡Se ha quemado papeleo!", "−" + l + " monedas"); }
  else if (e.id === "inspector") { const n = ckPerClick() * 40 + 30; ckGain(n); CK.st.insp++; ckAch(); Snd.fanfare(); ckEvEnd(true, "🕵️ El inspector se va satisfecho", "+" + Math.floor(n) + " monedas por no tocar nada"); }
  else if (e.id === "tel") { CK.combo = 0; Snd.bad(); ckEvEnd(false, "📞 No lo has cogido…", "Pierdes el combo"); }
  else ckEvEnd(false);
}
function ckPeriodTick(dt) {
  if (CK.mode !== 2) return; const before = ckPeriod()[1] + ckPeriod()[0]; CK.clock += dt * 4;
  if (CK.clock >= 900) { const b = Math.floor(CK.dayEarn * 0.1); CK.days++; ckAch(); ckBanner("🌇 Fin de jornada " + CK.days, "Ganado hoy " + Math.floor(CK.dayEarn) + " + bonus " + b, "#ffb84a"); Snd.fanfare(); Snd.bell(); ckGain(b); CK.dayEarn = 0; CK.clock = 480; ckSave(); return; }
  const pr = ckPeriod(); if (pr[1] + pr[0] !== before) { Snd.bell(); ckBanner(pr[1] === "Recreo" ? "🔔 ¡RECREO!" : pr[1] === "Claustro" ? "📋 CLAUSTRO" : "🔔 A clase", pr[2] > 1 ? "monedas x" + pr[2] : pr[2] < 1 ? "monedas x" + pr[2] + " (reunión eterna)" : "", pr[2] > 1 ? "#7ad46a" : pr[2] < 1 ? "#ff9a8a" : "#ffd98a"); }
}
function ckSetMode(m) { CK.mode = m; CK.ev = null; CK.evT = ckEvInterval(); CK.exam = "idle"; CK.examT = 60; CK.examScore = 0; CK.clock = 480; CK.dayEarn = 0; CK.combo = 0; CK.dark = CK.pen = CK.jam = CK.coffee = CK.rush = 0; CK.per = ""; Snd.click(); ckBanner(["Modo Libre", "Modo Examen", "Modo Jornada escolar"][m], ["Farmea sin límite. Eventos raros.", "60 s para sacar la mejor nota. Monedas x2.", "De 8:00 a 15:00. Recreos, claustros y muchos sucesos."][m], "#c49aff"); }
function ckExamTick(dt) {
  if (CK.mode !== 1 || CK.exam !== "run") return; CK.examT -= dt; if (CK.examT > 0) return;
  CK.exam = "done"; CK.combo = 0; ckAch(); const sc = Math.floor(CK.examScore), rec = sc > CK.examBest; if (rec) CK.examBest = sc; ckSave(); Snd.fanfare();
  ckBanner("📝 Nota: " + sc + " monedas", rec ? "¡NUEVO RÉCORD!" : "Récord " + CK.examBest, rec ? "#ffd75e" : "#9fe");
}
function ckFoto() {
  const l = ckLv("foto"), n = ckPerClick() * 6 * l; ckGain(n); Snd.paper(); Snd.tone(220, 0.1, "square", 0.08); Snd.tone(330, 0.1, "square", 0.08, 0, 0.1); Snd.coin();
  for (let i = 0; i < 10; i++) CK.rain.push({ x: rnd(40, 600), y: -40 - i * 25, v: rnd(500, 700), r: rnd(-0.5, 0.5), vr: rnd(-6, 6), tx: 330 });
  CK.pop.push({ x: 330, y: 300, t: 0, s: "🖨️ +" + Math.floor(n), crit: true, col: "#9fe" });
}
function drawClicker(dt) {
  FASTBTN = true; try { ckFrame(dt); } finally { FASTBTN = false; }
}
function ckFrame(dt) {
  const fr = CK.frenzy > 0;
  ctx.save(); CK.shk = Math.max(0, CK.shk - dt * 3); if (CK.shk > 0) ctx.translate(rnd(-1, 1) * CK.shk * 10, rnd(-1, 1) * CK.shk * 10);
  if (CK.comboPulse > 0.02 || CK.word) { const z = 1 + CK.comboPulse * 0.008 * Math.max(0, ckTier() + 1) + (CK.word ? Math.max(0, 0.5 - CK.word.t) * 0.04 : 0); ctx.translate(640, 360); ctx.scale(z, z); ctx.translate(-640, -360); }
  const g = ctx.createLinearGradient(0, 0, 0, H); if (fr) { g.addColorStop(0, "#4a0a08"); g.addColorStop(1, "#c0501a"); } else { g.addColorStop(0, "#2a1208"); g.addColorStop(1, "#5a2a12"); } ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
  // papeles de fondo
  for (const p of CK.bgp) { p.y -= p.v * dt * (fr ? 4 : 1); p.r += dt; if (p.y < -50) { p.y = H + 40; p.x = rnd(0, W); } ctx.globalAlpha = 0.12; drawPaperSprite(p.x, p.y, p.s, p.r, 1); ctx.globalAlpha = 1; }
  if (fr && Math.random() < 0.8) CK.flames.push({ x: rnd(0, W), y: H + 10, v: rnd(120, 300), s: rnd(8, 22), t: 0 });
  for (let i = CK.flames.length - 1; i >= 0; i--) { const f = CK.flames[i]; f.t += dt; f.y -= f.v * dt; const lim = f.up ? 120 : 250; if (f.y < (f.up ? 190 : 250) || f.t > 1.5) { CK.flames.splice(i, 1); continue; } ctx.globalAlpha = f.up ? 0.55 * Math.max(0, 1 - f.t / 1.2) : 0.4 * (1 - (H - f.y) / 480); ctx.fillStyle = f.t % 0.2 < 0.1 ? "#ffb84a" : "#ff5a1a"; ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  if (CK.flames.length > 70) CK.flames.splice(0, CK.flames.length - 70);
  // lógica
  CK.auto += ckPerSec() * dt; if (CK.auto >= 1) { const n = Math.floor(CK.auto); CK.auto -= n; ckGain(n); }
  CK.saveT += dt; if (CK.saveT > 3) { CK.saveT = 0; ckSave(); }
  CK.bump = Math.max(0, CK.bump - dt * 6); CK.spin = Math.max(0, CK.spin - dt * 2.2); CK.flash = Math.max(0, CK.flash - dt * 4); CK.coinPulse = Math.max(0, CK.coinPulse - dt * 5); CK.comboPulse = Math.max(0, CK.comboPulse - dt * 6); CK.press = Math.max(0, CK.press - dt * 8); CK.msgT -= dt;
  if (CK.frenzy > 0) { CK.frenzy -= dt; if (CK.frenzy <= 0) { CK.combo = 0; ckBanner("Fin del frenesí", "", "#c9a870"); } }
  else if (CK.combo > 0) { CK.comboT -= dt; if (CK.comboT <= 0) { if (CK.combo >= 10) ckBreak(); CK.combo = 0; CK.tier = -1; } }
  const lb = ckLv("becario"); if (lb > 0 && (CK.mode !== 1 || CK.exam === "run")) { CK.autoFxT = (CK.autoFxT || 0) + dt * Math.min(6, lb * 0.8 + 0.5); if (CK.autoFxT > 1) { CK.autoFxT = 0; CK.rain.push({ x: rnd(120, 540), y: -40, v: rnd(260, 380), r: rnd(-0.5, 0.5), vr: rnd(-3, 3), tx: 330 }); } }
  if (ckLv("foto") > 0 && CK.jam <= 0) { CK.fotoT += dt; if (CK.fotoT > Math.max(3, 10 - ckLv("foto") * 0.7)) { CK.fotoT = 0; ckFoto(); } }
  if (!CK.sp) { CK.spT -= dt; if (CK.spT <= 0) ckSpawn(); } else { const s = CK.sp; s.t += dt; s.x += s.v * dt; s.y += Math.sin(s.t * 3 + s.ph) * 70 * dt; if (s.x > 650) { CK.sp = null; CK.spT = rnd(10, 18); } }
  ckEvTick(dt); ckPeriodTick(dt); ckExamTick(dt);
  CK.dark = Math.max(0, CK.dark - dt); CK.pen = Math.max(0, CK.pen - dt); CK.jam = Math.max(0, CK.jam - dt); CK.coffee = Math.max(0, CK.coffee - dt);
  if (CK.rush > 0) { CK.rush -= dt; CK.rushT += dt; if (CK.rushT > 0.05) { CK.rushT = 0; if (CK.rain.length < 30) CK.rain.push({ x: rnd(40, 620), y: -40, v: rnd(500, 800), r: rnd(-1, 1), vr: rnd(-8, 8), tx: 330 }); } }
  // cabecera
  txt("Clicker de farmeo", 40, 56, { size: 38, weight: "bold", color: "#ffd98a", stroke: "#2a0f06", sw: 6 });
  ctx.save(); ctx.translate(60, 106); ctx.scale(1 + CK.coinPulse * 0.35, 1 + CK.coinPulse * 0.35); ctx.rotate(Math.sin(now * 3) * 0.12 + CK.coinPulse * 0.4); drawCoin(0, 0, 20); ctx.restore();
  txt(String(Math.floor(CK.coins)), 90, 119, { size: 38 + CK.coinPulse * 6, weight: "bold", color: "#ffd75e", stroke: "#2a0f06", sw: 5 });
  const nr = CK_RANKS[CK.rank + 1], pr = nr ? (CK.total - CK_RANKS[CK.rank][0]) / (nr[0] - CK_RANKS[CK.rank][0]) : 1;
  txt("🎓 " + CK_RANKS[CK.rank][1], 40, 156, { size: 18, weight: "bold", color: "#ffb84a" });
  ctx.fillStyle = "#1a0d06"; rr(300, 142, 220, 12, 6); ctx.fill(); ctx.fillStyle = "#7ad46a"; rr(300, 142, Math.max(8, 220 * pr), 12, 6); ctx.fill();
  txt("+" + (Math.round(ckPerClick() * ckComboMult() * 10) / 10) + "/clic · +" + (Math.round(ckPerSec() * 10) / 10) + "/seg · récord combo " + CK.best, 40, 182, { size: 14, font: F_TYPE, color: "#c9a870" });
  btns.push({ id: "ckegg", x: 40, y: 20, w: 330, h: 44, fn: () => { CK.eggN++; Snd.tone(400 + CK.eggN * 80, 0.1, "square", 0.1); if (CK.eggN >= 7 && !CK.st.egg) { CK.st.egg = 1; ckGain(500); ckBanner("🥚 SECRETO", "Mallionic Inc. te patrocina: +500", "#c49aff"); ckAch(); } } });
  button("ckcur", 486, 104, 64, 40, (CK_CUR.find(c => c.id === CK.cur) || CK_CUR[0]).ic, () => { Snd.click(); CK.showCur = true; }, { size: 22, color: ["#9fe0b0", "#3a8a5a"] });
  button("ckpet", 416, 104, 64, 40, "🐾", () => { Snd.click(); CK.showPets = true; }, { size: 22, color: ["#ffb8d8", "#b04a80"] }); ckTip(416, 104, 64, 40, "🐾 Mascotas", ["Compañeros con poderes.", "Algunos están bloqueados:", "¡cumple su condición para desbloquearlos!", Object.keys(CK.pets).length + " / " + CK_PETS.length + " conseguidas"], 3);
  ckTip(486, 104, 64, 40, "🎨 Cursores", ["Cambia el estilo de tu cursor."], 5); ckTip(556, 104, 64, 40, "🏆 Logros", [Object.keys(CK.ach).length + " de " + CK_ACH.length + " conseguidos"], 7);
  button("ckach", 556, 104, 64, 40, "🏆", () => { Snd.click(); CK.showAch = true; }, { size: 22, color: ["#ffd75e", "#c08a1a"] });
  txt(Object.keys(CK.ach).length + "/" + CK_ACH.length, 588, 160, { size: 13, font: F_TYPE, align: "center", color: "#ffd98a" });
  // info de modo
  const mi = ["Libre · eventos raros", "Examen · 60 s · monedas x2", "Jornada escolar"][CK.mode]; txt(mi, 40, 206, { size: 13, font: F_TYPE, color: "#9ab8e8" });
  { let cx2 = 300; for (const [ic, v, mx] of [["☕", CK.coffee], ["💡", CK.dark], ["🖊️", CK.pen], ["🖨️", CK.jam], ["📄", CK.rush]]) if (v > 0) { txt(ic + " " + Math.ceil(v) + "s", cx2, 206, { size: 14, weight: "bold", color: "#ffd98a" }); cx2 += 62; } }
  if (CK.mode === 2) { const h = Math.floor(CK.clock / 60), m = Math.floor(CK.clock % 60 / 5) * 5, pr = ckPeriod(); txt("🕗 " + String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + " · " + pr[1], 620, 56, { size: 24, weight: "bold", align: "right", color: pr[2] > 1 ? "#7ad46a" : pr[2] < 1 ? "#ff9a8a" : "#fff2b0", stroke: "#2a0f06", sw: 5 }); ctx.fillStyle = "#1a0d06"; rr(420, 68, 200, 8, 4); ctx.fill(); ctx.fillStyle = "#ffb84a"; rr(420, 68, Math.max(6, 200 * (CK.clock - 480) / 420), 8, 4); ctx.fill(); }
  if (CK.mode === 1) { txt("⏱ " + (CK.exam === "run" ? Math.ceil(CK.examT) + " s" : "60 s"), 620, 56, { size: 28, weight: "bold", align: "right", color: CK.exam === "run" && CK.examT < 10 ? "#ff6a5a" : "#fff2b0", stroke: "#2a0f06", sw: 5 }); txt("Nota " + Math.floor(CK.examScore) + " · récord " + CK.examBest, 620, 84, { size: 16, align: "right", font: F_TYPE, color: "#ffd98a" }); }
  // parte
  const cx = 330, cy = 410, s = 4.2 + CK.bump * 0.4 - CK.press * 0.25;
  ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(cx, cy + 190, 130, 22, 0, 0, 7); ctx.fill();
  if (CK.flash > 0) { const rg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 320); rg.addColorStop(0, `rgba(255,200,80,${CK.flash * 0.75})`); rg.addColorStop(1, "rgba(255,200,80,0)"); ctx.fillStyle = rg; ctx.fillRect(0, 0, 700, H); }
  ckComboBg(cx, cy, dt);
  if (CK.combo >= 10) { ctx.save(); ctx.globalAlpha = 0.35 + 0.15 * Math.sin(now * 8); ctx.strokeStyle = `hsl(${(now * 120) % 360},90%,60%)`; ctx.lineWidth = 6 + Math.min(10, CK.combo / 8); ctx.beginPath(); ctx.arc(cx, cy, 175 + Math.sin(now * 6) * 6, 0, 7); ctx.stroke(); ctx.restore(); }
  drawPaperSprite(cx, cy + Math.sin(now * 2) * 5 - CK.bump * 16, s, Math.sin(now * 1.3) * 0.05 + CK.bump * 0.06 * (CK.clicks % 2 ? 1 : -1) + Math.sin(CK.spin * 12.5) * CK.spin * 0.5, 1);
  btns.push({ id: "ckparte", x: cx - 150, y: cy - 190, w: 300, h: 380, fn: () => ckClick(M.x, M.y - 20) });
  if (CK.mode === 2 && ckPeriod()[1] === "Recreo" && typeof person === "function") { if (CK.kids.length < 6) CK.kids.push({ x: rnd(-60, 700), y: rnd(560, 620), v: rnd(120, 260) * (Math.random() < 0.5 ? 1 : -1), ph: rnd(0, 6), look: look(Math.random() < 0.5) }); for (const k of CK.kids) { k.x += k.v * dt; k.ph += dt * Math.abs(k.v) * 0.05; if (k.x > 720) k.x = -60; if (k.x < -60) k.x = 720; person(k.x, k.y, 0.45, Object.assign({}, k.look, { phase: k.ph, flip: k.v > 0 ? 1 : -1 })); } } else if (CK.kids.length) CK.kids.length = 0;
  // lluvia de partes
  for (let i = CK.rain.length - 1; i >= 0; i--) { const q = CK.rain[i]; q.y += q.v * dt; q.x += (q.tx - q.x) * dt * 1.5; q.r += q.vr * dt; if (q.y > 400) { CK.rain.splice(i, 1); CK.coinPulse = Math.max(CK.coinPulse, 0.5); continue; } ctx.globalAlpha = 0.5; drawPaperSprite(q.x, q.y, 0.7, q.r, 1); ctx.globalAlpha = 1; }
  // ondas
  for (let i = CK.rings.length - 1; i >= 0; i--) { const r = CK.rings[i]; r.t += dt; if (r.t < 0) continue; if (r.t > 0.5) { CK.rings.splice(i, 1); continue; } ctx.globalAlpha = 1 - r.t / 0.5; ctx.strokeStyle = r.c; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(r.x, r.y, 10 + r.t * 280, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  // especial volador
  if (CK.sp) { const sp = CK.sp, gold = sp.kind === "gold", sc = 1.4 + Math.sin(now * 8) * 0.12;
    ctx.save(); const rg = ctx.createRadialGradient(sp.x, sp.y, 5, sp.x, sp.y, 70); rg.addColorStop(0, gold ? "rgba(255,230,100,.8)" : "rgba(255,60,40,.7)"); rg.addColorStop(1, "rgba(255,200,0,0)"); ctx.fillStyle = rg; ctx.fillRect(sp.x - 80, sp.y - 80, 160, 160);
    drawPaperSprite(sp.x, sp.y, sc, Math.sin(now * 5) * 0.3, 1); txt(gold ? "⭐" : "🐻", sp.x, sp.y + 10, { size: 34, align: "center" }); ctx.restore();
    btns.push({ id: "cksp", x: sp.x - 50, y: sp.y - 60, w: 100, h: 120, fn: ckSpecial }); }
  // partículas
  for (let i = CK.bits.length - 1; i >= 0; i--) { const b = CK.bits[i]; b.t += dt; if (b.t > b.life) { CK.bits.splice(i, 1); continue; } b.vy += 1100 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; ctx.globalAlpha = 1 - b.t / b.life; if (b.coin) ctx.drawImage(CK_COIN, b.x - 8, b.y - 8, 16, 16); else { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c; ctx.fillRect(-6, -4, 12, 8); ctx.restore(); } ctx.globalAlpha = 1; }
  for (let i = CK.pop.length - 1; i >= 0; i--) { const p = CK.pop[i]; p.t += dt; if (p.t > 0.95) { CK.pop.splice(i, 1); continue; } ctx.globalAlpha = 1 - p.t / 0.95; txt(p.s, p.x, p.y - p.t * 100, { size: (p.crit ? 32 : 22) * (1 + Math.max(0, 0.3 - p.t) * 2), weight: "bold", align: "center", color: p.col, stroke: "#2a0f06", sw: 5 }); ctx.globalAlpha = 1; }
  // combo
  ckDrawCombo(cx, fr, dt);

  // evento activo
  if (CK.ev) { const e = CK.ev, tt = { fire: "🚨 SIMULACRO DE INCENDIO: ¡pulsa la SALIDA!", inspector: "🕵️ INSPECTOR EN LA SALA: ¡NO PULSES NADA!", cafe: "☕ Café gratis: ¡pulsa antes de que se enfríe!", tel: "📞 Llaman los padres: ¡coge el teléfono!", raton: "🐭 ¡UN RATÓN EN EL AULA! ¡Atrápalo!", fantasma: "👻 El fantasma del alumno expulsado… ¡pulsa!", ovni: "🛸 ¡OVNI abduciendo partes! ¡Ahuyéntalo!" }[e.id], red = e.id === "fire" || e.id === "inspector";
    if (red) { ctx.fillStyle = `rgba(255,30,20,${0.12 + 0.12 * Math.sin(now * 14)})`; ctx.fillRect(0, 0, 640, H); }
    ctx.fillStyle = "rgba(20,8,4,.88)"; rr(40, 596, 580, 44, 12); ctx.fill(); ctx.strokeStyle = red ? "#ff6a5a" : "#ffd75e"; ctx.lineWidth = 3; ctx.stroke(); txt(tt, 330, 624, { size: 18, weight: "bold", align: "center", color: "#fff2b0" });
    ctx.fillStyle = red ? "#ff6a5a" : "#ffd75e"; rr(46, 634, Math.max(4, 568 * e.t / e.max), 5, 2); ctx.fill();
    if (e.id !== "inspector") { ctx.globalAlpha = e.id === "fantasma" ? 0.55 + 0.35 * Math.sin(now * 5) : 1; if (e.id === "ovni") { const bg = ctx.createLinearGradient(0, e.y, 0, 420); bg.addColorStop(0, "rgba(160,255,160,.5)"); bg.addColorStop(1, "rgba(160,255,160,0)"); ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(e.x - 30, e.y); ctx.lineTo(e.x + 30, e.y); ctx.lineTo(e.x + 120, 420); ctx.lineTo(e.x - 120, 420); ctx.fill(); } const ic = { fire: "🚪", cafe: "☕", tel: "📞", raton: "🐭", fantasma: "👻", ovni: "🛸" }[e.id], wob = Math.sin(now * 18) * (e.id === "tel" ? 0.25 : 0.05); ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(wob); ctx.scale(1 + Math.sin(now * 6) * 0.08, 1 + Math.sin(now * 6) * 0.08); ctx.fillStyle = e.id === "fire" ? "rgba(60,200,80,.9)" : ["raton", "fantasma", "ovni"].includes(e.id) ? "rgba(190,150,255,.85)" : "rgba(255,215,90,.9)"; ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fill(); ctx.strokeStyle = "#2a0f06"; ctx.lineWidth = 4; ctx.stroke(); txt(ic, 0, 14, { size: 44, align: "center" }); if (e.id === "fire") txt("SALIDA", 0, 70, { size: 16, weight: "bold", align: "center", color: "#fff", stroke: "#2a0f06", sw: 4 }); ctx.globalAlpha = 1; ctx.restore(); btns.push({ id: "ckev", x: e.x - 50, y: e.y - 50, w: 100, h: 100, fn: ckEvClick }); } }
  txt("¡Haz clic en el parte!  Clics seguidos = combo", cx, 668, { size: 20, align: "center", color: "#fff2b0", stroke: "#2a0f06", sw: 5 });
  // mejoras
  const x0 = 640; txt("Mejoras", x0, 40, { size: 26, weight: "bold", color: "#ffd98a" });
  { const maxS = Math.max(0, CK_UP.length * 100 - 600); CK.scroll = Math.max(0, Math.min(maxS, CK.scroll || 0)); ctx.save(); ctx.beginPath(); ctx.rect(x0 - 6, 46, 620, 612); ctx.clip();
  CK_UP.forEach((u, i) => {
    const y = 52 + i * 100 - CK.scroll, lv = ckLv(u.id), maxed = lv >= u.max, c = ckCost(u), locked = u.lock && !u.lock(CK), can = !locked && !maxed && CK.coins >= c, vis = y > 44 && y + 90 < 660;
    if (y < -100 || y > 700) return;
    ctx.fillStyle = locked ? "rgba(0,0,0,.35)" : can ? "rgba(160,255,150,.16)" : "rgba(255,240,200,.09)"; rr(x0, y, 600, 90, 14); ctx.fill();
    if (can) { ctx.strokeStyle = `rgba(160,255,150,${0.35 + 0.25 * Math.sin(now * 6)})`; ctx.lineWidth = 3; rr(x0, y, 600, 90, 14); ctx.stroke(); }
    const bf = CK.buyFx[u.id] || 0; if (bf > 0) { CK.buyFx[u.id] = Math.max(0, bf - dt * 2.5); ctx.fillStyle = `rgba(122,212,106,${bf * 0.5})`; rr(x0, y, 600, 90, 14); ctx.fill(); }
    ctx.globalAlpha = locked ? 0.45 : 1; txt(locked ? "🔒" : u.ic, x0 + 38, y + 56, { size: 38, align: "center" });
    txt(locked ? "???  " + u.name : u.name + "  (nv " + lv + ")", x0 + 76, y + 36, { size: 21, weight: "bold", color: "#fff2b0" });
    txt(locked ? u.lockText : u.desc, x0 + 76, y + 64, { size: 15, font: F_TYPE, color: locked ? "#ff9a8a" : "#c9a870" }); ctx.globalAlpha = 1;
    if (vis) { button("ckup" + u.id, x0 + 440, y + 15, 145, 60, locked ? "🔒" : maxed ? "MAX" : c + " €", () => ckBuy(u), { size: 24, disabled: !can, color: ["#7ad46a", "#2f8a2a"] });
      ckTip(x0, y, 430, 90, locked ? "🔒 " + u.name : u.ic + " " + u.name, locked ? ["Bloqueado.", "Para desbloquearlo: " + u.lockText] : [u.desc, "Nivel " + lv + " de " + u.max, maxed ? "¡Nivel máximo!" : "Siguiente nivel: " + c + " monedas", can ? "Pulsa el botón verde para comprarlo" : "Te faltan " + Math.max(0, Math.ceil(c - CK.coins)) + " monedas"], i + 1); }
  });
  ctx.restore(); if (maxS > 0) { ctx.fillStyle = "rgba(255,255,255,.12)"; rr(x0 + 604, 52, 6, 596, 3); ctx.fill(); ctx.fillStyle = "#ffd98a"; rr(x0 + 604, 52 + 596 * CK.scroll / (maxS + 600), 6, 596 * 600 / (maxS + 600), 3); ctx.fill(); txt("🖱 rueda para ver más", x0 + 300, 672, { size: 13, font: F_TYPE, align: "center", color: "rgba(255,217,138,.7)" }); } }
  if (CK.msgT > 0) txt(CK.msg, x0 + 300, 668, { size: 18, align: "center", color: "#ff9a8a" });
  button("ckmode", 230, 662, 200, 44, ["Modo: Libre", "Modo: Examen", "Modo: Jornada"][CK.mode], () => ckSetMode((CK.mode + 1) % 3), { size: 18, color: ["#c49aff", "#6a3aa8"] });
  if (CK.mode === 1 && CK.exam !== "run") button("ckexam", 440, 662, 180, 44, CK.exam === "done" ? "↻ Repetir" : "▶ EMPEZAR", () => { CK.exam = "run"; CK.examT = 60; CK.examScore = 0; CK.combo = 0; Snd.bell(); ckBanner("📝 ¡Empieza el examen!", "60 segundos", "#ffd75e"); }, { size: 18, color: ["#7ad46a", "#2f8a2a"] });
  button("ckback", 40, 662, 180, 44, "◀ Menú", () => { Snd.click(); ckSave(); if (typeof cv !== "undefined") cv.style.cursor = ""; go("menu", () => Snd.music("menu")); }, { size: 20, color: ["#9ab8e8", "#4a68a8"] });
  ckPetsDraw(dt);
  if (CK.showPets) ckPetsPanel(dt);
  if (CK.showCur) {
    btns.push({ id: "ckblock2", x: 0, y: 0, w: W, h: H, fn: () => { } }); ctx.fillStyle = "rgba(10,4,2,.95)"; rr(140, 40, 1000, 640, 20); ctx.fill(); ctx.strokeStyle = "#9fe0b0"; ctx.lineWidth = 4; ctx.stroke();
    txt("🎨 Personalizar cursor", W / 2, 96, { size: 34, weight: "bold", align: "center", color: "#9fe0b0" }); txt("Monedas: " + Math.floor(CK.coins), W / 2, 128, { size: 18, align: "center", font: F_TYPE, color: "#ffd75e" });
    CK_CUR.forEach((c, i) => { const col = i % 4, row = Math.floor(i / 4), x = 150 + col * 245, y = 150 + row * 220, own = CK.curOwned[c.id], sel = CK.cur === c.id;
      ctx.fillStyle = sel ? "rgba(122,212,106,.25)" : "rgba(255,255,255,.07)"; rr(x, y, 230, 200, 16); ctx.fill(); if (sel) { ctx.strokeStyle = "#7ad46a"; ctx.lineWidth = 4; rr(x, y, 230, 200, 16); ctx.stroke(); }
      txt(c.ic, x + 115, y + 70 + Math.sin(now * 3 + i) * 5, { size: 56, align: "center" }); txt(c.name, x + 115, y + 110, { size: 19, weight: "bold", align: "center", color: "#fff2b0" }); txt(c.desc, x + 115, y + 132, { size: 14, align: "center", font: F_TYPE, color: "#c9a870" });
      button("ckc" + c.id, x + 18, y + 144, 194, 44, sel ? "✔ En uso" : own ? "Usar" : c.cost + " €", () => { if (own) { CK.cur = c.id; Snd.click(); ckSave(); } else if (CK.coins >= c.cost) { CK.coins -= c.cost; CK.curOwned[c.id] = 1; CK.cur = c.id; Snd.coin(); Snd.ok(); ckBanner(c.ic + " " + c.name, "Cursor desbloqueado", "#9fe0b0"); ckSave(); } else { Snd.bad(); CK.msg = "Te faltan monedas"; CK.msgT = 1.5; } }, { size: 20, disabled: sel, color: own ? ["#7ad46a", "#2f8a2a"] : CK.coins >= c.cost ? ["#ffd75e", "#c08a1a"] : ["#8a8a8a", "#5a5a5a"] }); });
    button("ckcurx", W / 2 - 90, 626, 180, 44, "Cerrar", () => { Snd.click(); CK.showCur = false; }, { size: 22, color: ["#ff9a8a", "#b0402a"] }); }
  if (CK.showAch) {
    btns.push({ id: "ckblock", x: 0, y: 0, w: W, h: H, fn: () => { } }); ctx.fillStyle = "rgba(10,4,2,.94)"; rr(90, 30, 1100, 660, 20); ctx.fill(); ctx.strokeStyle = "#ffd75e"; ctx.lineWidth = 4; ctx.stroke();
    txt("🏆 Logros  " + Object.keys(CK.ach).length + "/" + CK_ACH.length, W / 2, 84, { size: 34, weight: "bold", align: "center", color: "#ffd75e" });
    CK_ACH.forEach((a, i) => { const col = i % 2, row = Math.floor(i / 2), x = 120 + col * 540, y = 104 + row * 36, got = CK.ach[a[0]]; ctx.fillStyle = got ? "rgba(255,215,90,.18)" : "rgba(255,255,255,.05)"; rr(x, y, 520, 32, 8); ctx.fill(); txt((got ? "✅ " : "🔒 ") + a[1], x + 12, y + 22, { size: 17, weight: "bold", color: got ? "#ffd75e" : "#6a5a4a" }); txt(got ? a[2] : "???", x + 508, y + 22, { size: 14, font: F_TYPE, align: "right", color: got ? "#fff2b0" : "#5a4a3a" }); });
    button("ckachx", W / 2 - 90, 636, 180, 44, "Cerrar", () => { Snd.click(); CK.showAch = false; }, { size: 22, color: ["#ff9a8a", "#b0402a"] }); }
  if (CK.dark > 0) { const a = Math.min(1, CK.dark, 12 - CK.dark + 0.3), rg = ctx.createRadialGradient(M.x, M.y, 40, M.x, M.y, 190); rg.addColorStop(0, "rgba(0,0,0,0)"); rg.addColorStop(1, `rgba(0,0,0,${0.94 * a})`); ctx.fillStyle = rg; ctx.fillRect(-20, -20, W + 40, H + 40); }
  { if (typeof cv !== "undefined") cv.style.cursor = (fade.dir > 0 && fade.next !== "clicker") ? "" : "none"; const cu = CK_CUR.find(c => c.id === CK.cur) || CK_CUR[0];
    CK.trail.push({ x: M.x, y: M.y }); if (CK.trail.length > 10) CK.trail.shift();
    CK.trail.forEach((t, i) => { ctx.globalAlpha = i / CK.trail.length * 0.4; ctx.fillStyle = cu.id === "gaming" ? `hsl(${(now * 220 + i * 28) % 360},100%,60%)` : cu.col[i % cu.col.length]; ctx.beginPath(); ctx.arc(t.x, t.y, 2 + i * 0.7, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1;
    if (cu.id === "flecha") ckArrow(M.x, M.y, 1 - CK.press * 0.2); else if (cu.id === "gaming") { ctx.save(); ctx.translate(M.x, M.y); const k = 1.2 - CK.press * 0.2, hu = (now * 220) % 360; ctx.scale(k, k); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.lineTo(5.5, 17); ctx.lineTo(9.5, 26); ctx.lineTo(13, 24.5); ctx.lineTo(9, 16); ctx.lineTo(16, 16); ctx.closePath(); ctx.shadowColor = `hsl(${hu},100%,60%)`; ctx.shadowBlur = 16; ctx.fillStyle = "#0b0b14"; ctx.fill(); ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.strokeStyle = `hsl(${hu},100%,62%)`; ctx.stroke(); ctx.shadowBlur = 0; ctx.lineWidth = 1.2; ctx.strokeStyle = `hsl(${(hu + 120) % 360},100%,70%)`; ctx.stroke(); ctx.restore(); } else { ctx.save(); ctx.translate(M.x, M.y); ctx.rotate(-0.25 + CK.press * (cu.id === "martillo" ? -0.9 : 0.3)); const sc = 1 - CK.press * 0.25 + (M.down ? -0.1 : 0); ctx.scale(sc, sc); txt(cu.ic, 0, 10, { size: 34, align: "center" }); ctx.restore(); }
    if (cu.id !== "flecha" && cu.id !== "gaming") { ctx.fillStyle = "#fff"; ctx.strokeStyle = "#2a0f06"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(M.x, M.y, 3, 0, 7); ctx.fill(); ctx.stroke(); } }
  ckTipDraw();
  // banners
  if (CK.ban.length) { const b = CK.ban[0]; b.age += dt; const dur = b.dur || 2.2, k = Math.min(1, b.age * 5, (dur - b.age) * 5); ctx.save(); ctx.globalAlpha = Math.max(0, k); ctx.translate(W / 2, 90 - (1 - Math.max(0, k)) * 40); ctx.scale(0.8 + 0.2 * Math.max(0, k), 0.8 + 0.2 * Math.max(0, k));
    if (b.big) { ctx.scale(1.25, 1.25); const gl = ctx.createRadialGradient(0, 0, 10, 0, 0, 300); gl.addColorStop(0, `rgba(255,215,90,${0.5 + 0.2 * Math.sin(now * 10)})`); gl.addColorStop(1, "rgba(255,215,90,0)"); ctx.fillStyle = gl; ctx.fillRect(-320, -120, 640, 240); }
    ctx.fillStyle = "rgba(20,8,4,.9)"; rr(-260, -34, 520, 76, 16); ctx.fill(); ctx.strokeStyle = b.c; ctx.lineWidth = 4; ctx.stroke(); txt(b.t, 0, -2, { size: 28, weight: "bold", align: "center", color: b.c }); if (b.s) txt(b.s, 0, 28, { size: 16, align: "center", color: "#fff2b0", font: F_TYPE }); ctx.restore(); if (b.age > (b.dur || 2.2)) CK.ban.shift(); }
  ctx.restore();
}

/* ganancias sin conexión (50 %, máx. 1 h) y guardado al salir */
(function () { const secs = CK.ts ? Math.min(3600, (Date.now() - CK.ts) / 1000) : 0, n = Math.floor(ckPerSec() * secs * 0.5); if (n > 0 && secs > 30) { ckGain(n); CK.dayEarn = CK.dayEarnSave; ckBanner("💤 Mientras no estabas", "Tus becarios ganaron +" + n + " monedas", "#9fe"); } })();
window.addEventListener("beforeunload", ckSave); window.addEventListener("pagehide", ckSave);
document.addEventListener("visibilitychange", () => { if (document.hidden) ckSave(); });

/* ====== SISTEMA DE COMBO ANIMADO ====== */
const CK_TIERS = [[10, "¡BIEN!", "#9fe"], [25, "¡GENIAL!", "#7ad46a"], [50, "¡ÉPICO!", "#ffb84a"], [75, "¡INCREÍBLE!", "#ff7a3a"], [100, "¡LEGENDARIO!", "#ff4aa8"], [150, "¡¡DIVINO!!", "#c49aff"], [200, "¡¡¡DIOS DEL PARTE!!!", "#ffffff"]];
const ckTier = () => CK_TIERS.reduce((r, t, i) => CK.combo >= t[0] ? i : r, -1);
function ckTierUp(i) {
  const t = CK_TIERS[i]; CK.word = { t: 0, s: t[1], c: t[2], i }; CK.flash = 1; CK.shk = Math.min(1, 0.6 + i * 0.1); CK.spin = Math.max(CK.spin, 0.6);
  for (let k = 0; k < 3 + i; k++) CK.rings.push({ x: 330, y: 330, t: -k * 0.08, c: t[2] });
  ckBurst(330, 330, 50 + i * 20, 900 + i * 100, 0.7);
  for (let k = 0; k < 14 + i * 4; k++) CK.conf.push({ x: rnd(0, 660), y: rnd(-200, 0), vx: rnd(-60, 60), vy: rnd(150, 380), r: rnd(0, 6), vr: rnd(-8, 8), c: `hsl(${rnd(0, 360)},90%,60%)`, t: 0 });
  Snd.tone(55, 0.6, "sine", 0.4, -15); Snd.noise(0.5, 1500, 0.8, 0.12, "bandpass", 2500 + i * 300);
  const sc = [0, 4, 7, 12, 16, 19, 24, 28]; for (let k = 0; k < 4 + i; k++) { const f = 392 * Math.pow(2, sc[k % 8] / 12); Snd.tone(f, 0.3, "square", 0.07, 0, 0.06 + k * 0.06); Snd.tone(f * 2, 0.25, "sine", 0.05, 0, 0.08 + k * 0.06); }
  if (i >= 2) Snd.fanfare(); if (i >= 4) Snd.ding();
}
function ckBreak() {
  const n = CK.combo; CK.brk = { t: 0, n }; Snd.tone(300, 0.4, "sawtooth", 0.12, -240); Snd.tone(150, 0.5, "sine", 0.2, -90, 0.05); Snd.noise(0.3, 900, 1, 0.14, "lowpass", -600);
  for (let k = 0; k < Math.min(40, 8 + n / 3); k++) CK.shards.push({ x: 330 + rnd(-90, 90), y: 232 + rnd(-20, 20), vx: rnd(-200, 200), vy: rnd(-250, 50), r: rnd(0, 6), vr: rnd(-10, 10), t: 0, c: CK.tier >= 0 ? CK_TIERS[CK.tier][2] : "#fff" });
}
function ckComboBg(cx, cy, dt) {
  const ti = ckTier(); if (ti < 0) return; const col = CK_TIERS[ti][2], I = 0.4 + 0.15 * ti;
  // viñeta de borde pulsante
  ctx.save(); ctx.globalAlpha = (0.25 + 0.15 * Math.sin(now * 6)) * Math.min(1, I); ctx.strokeStyle = col; ctx.lineWidth = 14 + ti * 4; rr(8, 8, 624, 704, 24); ctx.stroke(); ctx.restore();
  // líneas de velocidad
  if (ti >= 1) { ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = col; ctx.lineWidth = 2; const n = 14 + ti * 6; for (let k = 0; k < n; k++) { const a = k / n * 6.283 + now * 0.4, r0 = 200 + ((now * 500 + k * 53) % 160), r1 = r0 + 40 + ti * 10; ctx.globalAlpha = 0.35 * (1 - (r0 - 200) / 160); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); } ctx.restore(); }
  // estrellas orbitando
  if (ti >= 2) { for (let k = 0; k < 3 + ti; k++) { const a = now * (1 + ti * 0.3) + k * 6.283 / (3 + ti), x = cx + Math.cos(a) * 210, y = cy + Math.sin(a) * 90 - 20; ctx.globalAlpha = 0.9; txt("✦", x, y + 8, { size: 22 + ti * 2, align: "center", color: col }); ctx.globalAlpha = 1; } }
  // rayos
  if (ti >= 4) { CK.zapT = (CK.zapT || 0) - dt; if (CK.zapT <= 0) { CK.zapT = rnd(0.25, 0.7); const bx = rnd(60, 600); if (CK.zaps.length < 3) CK.zaps.push({ x: bx, t: 0, pts: Array.from({ length: 8 }, (_, k) => ({ x: bx + rnd(-40, 40) + (cx - bx) * k / 8 * 0.5, y: k * 50 })) }); if (Math.random() < 0.5) Snd.tone(rnd(900, 1800), 0.12, "sawtooth", 0.06, -800); } }
  for (let i = CK.zaps.length - 1; i >= 0; i--) { const z = CK.zaps[i]; z.t += dt; if (z.t > 0.18) { CK.zaps.splice(i, 1); continue; } ctx.save(); ctx.globalAlpha = 1 - z.t / 0.18; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); z.pts.forEach((p, k) => k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.restore(); }
}
function ckDrawCombo(cx, fr, dt) {
  // confeti, esquirlas y palabra de tier (siempre se animan)
  for (let i = CK.conf.length - 1; i >= 0; i--) { const c = CK.conf[i]; c.t += dt; c.x += c.vx * dt + Math.sin(c.t * 5) * 30 * dt; c.y += c.vy * dt; c.r += c.vr * dt; if (c.y > 740) { CK.conf.splice(i, 1); continue; } ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = c.c; ctx.fillRect(-5, -3, 10, 6); ctx.restore(); }
  for (let i = CK.shards.length - 1; i >= 0; i--) { const c = CK.shards[i]; c.t += dt; c.vy += 1200 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt; if (c.t > 1) { CK.shards.splice(i, 1); continue; } ctx.save(); ctx.globalAlpha = 1 - c.t; ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = c.c; ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(10, 0); ctx.lineTo(-4, 9); ctx.fill(); ctx.restore(); }
  if (CK.brk) { const b = CK.brk; b.t += dt; if (b.t > 1.2) CK.brk = null; else { ctx.save(); ctx.globalAlpha = 1 - b.t / 1.2; txt("💔 COMBO ROTO x" + b.n, cx + Math.sin(b.t * 40) * (1 - b.t) * 8, 232 + b.t * 40, { size: 28, weight: "bold", align: "center", color: "#ff6a5a", stroke: "#2a0f06", sw: 6 }); ctx.restore(); } }
  if (CK.mile) { const m = CK.mile; m.t += dt; if (m.t > 0.9) CK.mile = null; else { ctx.save(); ctx.globalAlpha = 1 - m.t / 0.9; ctx.translate(cx + 150, 232 - m.t * 40); ctx.scale(1 + Math.max(0, 0.25 - m.t) * 6, 1 + Math.max(0, 0.25 - m.t) * 6); txt("MULT " + m.s, 0, 0, { size: 26, weight: "bold", align: "center", color: "#7ad46a", stroke: "#2a0f06", sw: 6 }); ctx.restore(); } }
  if (CK.word) { const w = CK.word; w.t += dt; if (w.t > 1.6) CK.word = null; else { const k = w.t < 0.25 ? 3 - 2 * (w.t / 0.25) : 1 + Math.sin((w.t - 0.25) * 6) * 0.04, a = Math.min(1, (1.6 - w.t) * 3); ctx.save(); ctx.globalAlpha = a; ctx.translate(330 + Math.sin(w.t * 50) * Math.max(0, 0.4 - w.t) * 14, 330); ctx.rotate(-0.08 + Math.sin(w.t * 3) * 0.02); ctx.scale(k, k);
    ctx.font = `bold ${54 + w.i * 4}px ${F_UI}`; ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.lineWidth = 14; ctx.strokeStyle = "#2a0f06"; ctx.shadowColor = w.c; ctx.shadowBlur = 12; ctx.strokeText(w.s, 0, 0); ctx.shadowBlur = 0; const gr = ctx.createLinearGradient(0, -50, 0, 10); gr.addColorStop(0, "#fff"); gr.addColorStop(1, w.c); ctx.fillStyle = w.i >= 5 ? `hsl(${(now * 300) % 360},95%,65%)` : gr; ctx.fillText(w.s, 0, 0); ctx.restore(); } }
  if (CK.combo < 2) return;
  const ti = ckTier(), col = ti >= 0 ? CK_TIERS[ti][2] : "#fff2b0", rainbow = ti >= 3, k = 1 + CK.comboPulse * (0.3 + ti * 0.05), size = 34 + Math.min(34, CK.combo / 3), wob = Math.sin(now * (10 + ti * 3)) * Math.min(0.12, 0.02 + ti * 0.015);
  // llamas detrás del contador
  if (ti >= 1) { CK.flames.push({ x: cx + rnd(-90, 90), y: 250, v: rnd(80, 200) + ti * 30, s: rnd(6, 14), t: 0, up: 1 }); }
  // número con "pop"
  ctx.save(); ctx.translate(cx, 232); ctx.scale(k, k); ctx.rotate(wob);
  ctx.font = `bold ${size}px ${F_UI}`; ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.lineWidth = 9; ctx.strokeStyle = "#2a0f06"; ctx.shadowColor = col; ctx.shadowBlur = ti >= 3 ? 10 : 0;
  const label = "COMBO x" + CK.combo; ctx.strokeText(label, 0, 0); ctx.shadowBlur = 0; const g = ctx.createLinearGradient(0, -size, 0, 6); g.addColorStop(0, "#fff"); g.addColorStop(1, rainbow ? `hsl(${(now * 300) % 360},95%,60%)` : col); ctx.fillStyle = g; ctx.fillText(label, 0, 0);
  ctx.restore();
  // nombre del tier + multiplicador
  if (ti >= 0) txt(CK_TIERS[ti][1] + "  ·  x" + ckComboMult().toFixed(2), cx, 262 + Math.sin(now * 5) * 2, { size: 17, weight: "bold", align: "center", color: col, stroke: "#2a0f06", sw: 5 });
  // barra segmentada
  const segs = 12, bw = 240 / segs, fill = fr ? CK.frenzy / (CK.frenzyMax || 8) : CK.comboT / CK.comboMax, low = !fr && CK.comboT < 0.4;
  for (let i = 0; i < segs; i++) { const on = (i + 1) / segs <= fill + 0.001; ctx.fillStyle = on ? (fr ? "#ff7a3a" : low ? (Math.sin(now * 40) > 0 ? "#ff6a5a" : "#7a2a22") : `hsl(${100 - i * 4},80%,55%)`) : "rgba(0,0,0,.5)"; rr(cx - 120 + i * bw + 1, 272, bw - 3, 11, 3); ctx.fill(); }
  const nx = CK_TIERS.find(t => t[0] > CK.combo); if (nx && !fr) txt("siguiente: " + nx[1] + " en " + (nx[0] - CK.combo), cx, 300, { size: 12, font: F_TYPE, align: "center", color: "rgba(255,242,176,.75)" });
  if (fr) txt("🔥 FRENESÍ x2 🔥", cx, 306, { size: 22, weight: "bold", align: "center", color: "#ffb84a", stroke: "#2a0f06", sw: 5 });
}

// flecha blanca con borde y sombra suave
function ckArrow(x, y, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k * 1.15, k * 1.15);
  const path = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 22); ctx.lineTo(5.5, 17); ctx.lineTo(9.5, 26); ctx.lineTo(13, 24.5); ctx.lineTo(9, 16); ctx.lineTo(16, 16); ctx.closePath(); };
  ctx.translate(1.5, 2); ctx.fillStyle = "rgba(0,0,0,.28)"; path(); ctx.fill(); ctx.translate(-1.5, -2);
  path(); ctx.lineJoin = "round"; ctx.lineWidth = 3; ctx.strokeStyle = "#1a1a24"; ctx.stroke(); const g = ctx.createLinearGradient(0, 0, 0, 26); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#d8e4ff"); ctx.fillStyle = g; ctx.fill(); ctx.restore();
}

/* ====== MASCOTAS, DESBLOQUEOS, TOOLTIPS (hover) Y BANCO DE SONIDOS ====== */
const CK_PETS = [
  { id: "gato", ic: "🐱", name: "Gato de Jefatura", cost: 80, desc: "+1 moneda por segundo.", lockText: "Gana 50 monedas en total", lock: s => s.total >= 50, snd: "meow", say: ["¡Miau!", "Prrr…", "Ñam"] },
  { id: "perro", ic: "🐶", name: "Perro del conserje", cost: 200, desc: "+10 % a las monedas por clic.", lockText: "Haz 100 clics", lock: s => s.clicks >= 100, snd: "bark", say: ["¡Guau!", "¡Guau guau!", "(mueve la cola)"] },
  { id: "raton", ic: "🐭", name: "Ratón de biblioteca", cost: 300, desc: "3 % de probabilidad de que un clic valga el doble.", lockText: "Gana 300 monedas en total", lock: s => s.total >= 300, snd: "squeak", say: ["¡Iiik!", "Queso…", "*roe un parte*"] },
  { id: "buho", ic: "🦉", name: "Búho vigilante", cost: 600, desc: "El combo dura 0,4 s más.", lockText: "Alcanza el rango Becario", lock: s => s.rank >= 1, snd: "hoot", say: ["¡Uuuh!", "Todo lo veo.", "Silencio en clase"] },
  { id: "conejo", ic: "🐰", name: "Conejo fotocopiador", cost: 900, desc: "Cada 15 s lanza una ráfaga de partes y monedas.", lockText: "Consigue el logro «100 clics»", lock: s => !!s.ach.c100, snd: "squeak", say: ["¡Plof!", "Copia, copia…", "Saltito"] },
  { id: "loro", ic: "🦜", name: "Loro repetidor", cost: 1200, desc: "10 % de probabilidad de repetir tu clic.", lockText: "Consigue un combo x25", lock: s => s.best >= 25, snd: "chirp", say: ["¡Parte! ¡Parte!", "¡Firma, firma!", "Rawk"] },
  { id: "zorro", ic: "🦊", name: "Zorro astuto", cost: 2000, desc: "Los partes dorados aparecen antes.", lockText: "Alcanza el rango Profe interino", lock: s => s.rank >= 2, snd: "bark", say: ["Jejeje…", "Huelo oro", "Psst"] },
  { id: "panda", ic: "🐼", name: "Panda zen", cost: 3500, desc: "El frenesí dura 3 s más.", lockText: "Consigue un combo x50", lock: s => s.best >= 50, snd: "hoot", say: ["Ommm…", "Mmm, bambú", "Calma"] },
  { id: "pinguino", ic: "🐧", name: "Pingüino ejecutivo", cost: 5000, desc: "+5 % de golpe crítico.", lockText: "Alcanza el rango Jefe de estudios", lock: s => s.rank >= 3, snd: "chirp", say: ["Noot noot", "Reunión a las 9", "*aplaude con las aletas*"] },
  { id: "dragon", ic: "🐉", name: "Dragón del claustro", cost: 12000, desc: "+25 % a todo lo que ganes.", lockText: "Alcanza el rango Director", lock: s => s.rank >= 5, snd: "roar", say: ["¡ROAAAR!", "Fuego a los partes", "Grrr"] },
  { id: "unicornio", ic: "🦄", name: "Unicornio del AMPA", cost: 25000, desc: "x1,5 a los ingresos pasivos.", lockText: "Consigue «Una semana» (7 jornadas)", lock: s => s.days >= 7 || !!s.ach.day7, snd: "chirp", say: ["✨", "Brillitos", "¡Magia!"] },
  { id: "bear", ic: "🐻", name: "Bear el Jefazo", cost: 50000, desc: "Los críticos valen x8 en vez de x5.", lockText: "Rango Ministro del Parte y combo x100", lock: s => s.rank >= 7 && s.best >= 100, snd: "roar", say: ["Otro parte…", "¡Bear manda!", "Grrr… ¡firmad!"] }
];
const ckClampN = (x, a, b) => Math.max(a, Math.min(b, x));
/* ---- sonidos: generadores paramétricos (cada llamada suena distinta → miles de variantes) ---- */
const ckSfx = {
  sc: [0, 2, 4, 7, 9, 12, 14, 16], pr: (r, k) => r * Math.pow(2, k / 12),
  jingle(n = 5, up = true) { const root = rnd(260, 440), wf = pick(["sine", "triangle", "square"]), sw = pick([[0, 2, 4, 7, 9], [0, 3, 5, 7, 10], [0, 4, 7, 11, 14]]); for (let i = 0; i < n; i++) { const k = sw[(up ? i : n - i) % sw.length] + (i >= sw.length ? 12 : 0), f = root * Math.pow(2, k / 12); Snd.tone(f, 0.22, wf, 0.09, 0, i * 0.075); Snd.tone(f * 2, 0.16, "sine", 0.04, 0, i * 0.075 + 0.01); } },
  hover(i = 0) { const f = 420 + (i % 8) * 55 + rnd(-8, 8); Snd.tone(f, 0.05, "sine", 0.05); Snd.tone(f * 1.5, 0.05, "sine", 0.025, 0, 0.02); },
  meow() { const r = rnd(0.9, 1.15); Snd.tone(520 * r, 0.12, "triangle", 0.12, 380 * r); Snd.tone(900 * r, 0.3, "triangle", 0.1, -520 * r, 0.1); },
  bark() { const r = rnd(0.85, 1.2); for (let i = 0; i < (Math.random() < 0.5 ? 1 : 2); i++) { Snd.noise(0.07, 900, 1, 0.12, "bandpass", 0, i * 0.18); Snd.tone(240 * r, 0.12, "sawtooth", 0.16, -110, i * 0.18); } },
  squeak() { const r = rnd(0.9, 1.3); for (let i = 0; i < 2 + (Math.random() * 2 | 0); i++) Snd.tone(1900 * r, 0.05, "square", 0.05, 700, i * 0.07); },
  hoot() { const r = rnd(0.9, 1.1); Snd.tone(340 * r, 0.3, "sine", 0.13, -40); Snd.tone(300 * r, 0.42, "sine", 0.13, -30, 0.36); },
  chirp() { for (let i = 0; i < 3 + (Math.random() * 3 | 0); i++) Snd.tone(rnd(1200, 2600), 0.07, "sine", 0.07, rnd(-600, 900), i * 0.08); },
  roar() { Snd.noise(0.7, 500, 0.7, 0.2, "lowpass", -250); Snd.tone(85, 0.7, "sawtooth", 0.2, -35); Snd.tone(130, 0.5, "square", 0.08, -60, 0.05); },
  unlock() { this.jingle(7, true); Snd.tone(1568, 0.5, "sine", 0.08, 0, 0.5); Snd.ding(); },
  buy() { this.jingle(3 + (Math.random() * 3 | 0), true); Snd.coin(); },
  denied() { Snd.tone(220, 0.12, "square", 0.1, -60); Snd.tone(170, 0.18, "square", 0.1, -60, 0.1); },
  pet(kind) { (this[kind] || this.chirp).call(this); }
};
/* ---- tooltips ---- */
function ckTip(x, y, w, h, title, lines, id) {
  if (CK.showCur || CK.showAch) return;
  if (M.x >= x && M.x <= x + w && M.y >= y && M.y <= y + h) { CK.tipN = { x, y, w, h, title, lines }; if (CK.tipId !== title) { CK.tipId = title; ckSfx.hover(id || 0); } }
}
function ckTipDraw() {
  const t = CK.tipN; if (!t) { CK.tipId = null; return; } CK.tipN = null;
  ctx.save(); const fl = `15px ${F_TYPE}`; ctx.font = `bold 18px ${F_UI}`; let tw = ctx.measureText(t.title).width; ctx.font = fl;
  const lines = []; for (const l of t.lines) { const words = l.split(" "); let cur = ""; for (const wd of words) { const nx = cur ? cur + " " + wd : wd; if (ctx.measureText(nx).width > 330 && cur) { lines.push(cur); cur = wd; } else cur = nx; } lines.push(cur); }
  for (const l of lines) tw = Math.max(tw, ctx.measureText(l).width); tw = Math.min(380, tw) + 28; const th = 40 + lines.length * 20;
  let tx = ckClampN(t.x + t.w / 2 - tw / 2, 6, W - tw - 6), ty = t.y - th - 10; if (ty < 6) ty = t.y + t.h + 10; ty = ckClampN(ty, 6, H - th - 6);
  ctx.fillStyle = "rgba(20,8,4,.96)"; rr(tx, ty, tw, th, 12); ctx.fill(); ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 2; ctx.stroke();
  txt(t.title, tx + 14, ty + 27, { size: 18, weight: "bold", color: "#ffd98a" }); lines.forEach((l, i) => txt(l, tx + 14, ty + 50 + i * 20, { size: 15, font: F_TYPE, color: "#fff2c8" })); ctx.restore();
}
/* ---- mascotas ---- */
function ckPetsDraw(dt) {
  const own = CK_PETS.filter(p => ckPet(p.id));
  while (CK.petW.length < own.length) { const p = own[CK.petW.length]; CK.petW.push({ id: p.id, x: rnd(60, 580), dir: Math.random() < 0.5 ? 1 : -1, v: rnd(18, 42), ph: rnd(0, 6), say: "", sayT: 0, nextT: rnd(4, 12), jump: 0 }); }
  own.forEach((p, i) => { const w = CK.petW[i]; if (!w) return; w.x += w.dir * w.v * dt; w.ph += dt * 6; if (w.x > 590) w.dir = -1; if (w.x < 50) w.dir = 1; w.jump = Math.max(0, w.jump - dt * 3);
    w.nextT -= dt; if (w.nextT <= 0) { w.nextT = rnd(7, 18); w.say = pick(p.say); w.sayT = 2.4; w.jump = 1; ckSfx.pet(p.snd); }
    const y = 592 - Math.abs(Math.sin(w.ph)) * 6 - Math.sin(w.jump * 3.14) * 24; ctx.save(); ctx.translate(w.x, y); if (w.dir < 0) ctx.scale(-1, 1); ctx.font = "34px sans-serif"; ctx.textAlign = "center"; ctx.fillText(p.ic, 0, 0); ctx.restore();
    if (w.sayT > 0) { w.sayT -= dt; ctx.globalAlpha = Math.min(1, w.sayT * 2); const tw = Math.max(50, w.say.length * 9 + 18); ctx.fillStyle = "#fffdf0"; rr(w.x - tw / 2, y - 62, tw, 26, 8); ctx.fill(); ctx.strokeStyle = "#3a200a"; ctx.lineWidth = 2; ctx.stroke(); txt(w.say, w.x, y - 43, { size: 14, align: "center", color: "#2a1505", font: F_HAND }); ctx.globalAlpha = 1; }
    ckTip(w.x - 22, y - 34, 44, 44, p.ic + " " + p.name, [p.desc], i + 2);
  });
  // conejo fotocopiador
  if (ckPet("conejo")) { CK.rabT += dt; if (CK.rabT > 15) { CK.rabT = 0; const n = ckPerClick() * 12; ckGain(n); CK.pop.push({ x: 330, y: 300, t: 0, s: "🐰 +" + Math.floor(n), crit: true, col: "#ffb8d8" }); for (let i = 0; i < 8; i++) CK.rain.push({ x: rnd(60, 600), y: -40 - i * 20, v: rnd(400, 600), r: rnd(-0.5, 0.5), vr: rnd(-5, 5), tx: 330 }); ckSfx.squeak(); ckSfx.jingle(4); } }
  // avisos de desbloqueo (una vez)
  CK.unT = (CK.unT || 0) + dt; if (CK.unT > 0.7) { CK.unT = 0; for (const p of CK_PETS) if (p.lock(CK) && !CK.seenUnl[p.id] && !ckPet(p.id)) { CK.seenUnl[p.id] = 1; ckBanner("🔓 Mascota desbloqueada", p.ic + " " + p.name, "#ffb8d8"); ckSfx.unlock(); ckSave(); break; }
    for (const u of CK_UP) if (u.lock && u.lock(CK) && !CK.seenUnl["u_" + u.id]) { CK.seenUnl["u_" + u.id] = 1; ckBanner("🔓 Mejora desbloqueada", u.ic + " " + u.name, "#7ad46a"); ckSfx.unlock(); ckSave(); break; } }
}
function ckPetsPanel(dt) {
  btns.push({ id: "ckblock3", x: 0, y: 0, w: W, h: H, fn: () => { } }); ctx.fillStyle = "rgba(10,4,2,.95)"; rr(90, 36, 1100, 650, 20); ctx.fill(); ctx.strokeStyle = "#ffb8d8"; ctx.lineWidth = 4; ctx.stroke();
  txt("🐾 Mascotas  " + Object.keys(CK.pets).length + "/" + CK_PETS.length, W / 2, 92, { size: 34, weight: "bold", align: "center", color: "#ffb8d8" }); txt("Monedas: " + Math.floor(CK.coins) + "  ·  pasa el ratón por encima para ver detalles", W / 2, 122, { size: 16, align: "center", font: F_TYPE, color: "#ffd75e" });
  CK_PETS.forEach((p, i) => { const col = i % 4, row = Math.floor(i / 4), x = 120 + col * 265, y = 142 + row * 168, own = ckPet(p.id), locked = !p.lock(CK) && !own, can = !own && !locked && CK.coins >= p.cost;
    ctx.fillStyle = own ? "rgba(122,212,106,.2)" : locked ? "rgba(0,0,0,.4)" : "rgba(255,255,255,.08)"; rr(x, y, 245, 152, 14); ctx.fill(); if (own) { ctx.strokeStyle = "#7ad46a"; ctx.lineWidth = 3; rr(x, y, 245, 152, 14); ctx.stroke(); }
    ctx.globalAlpha = locked ? 0.4 : 1; txt(locked ? "🔒" : p.ic, x + 122, y + 56 + Math.sin(now * 3 + i) * (own ? 4 : 0), { size: 46, align: "center" }); txt(locked ? "???" : p.name, x + 122, y + 84, { size: 16, weight: "bold", align: "center", color: "#fff2b0" }); ctx.globalAlpha = 1;
    button("ckpt" + p.id, x + 35, y + 98, 175, 42, own ? "✔ Tuya" : locked ? "🔒 Bloqueada" : p.cost + " €", () => { if (can) { CK.coins -= p.cost; CK.pets[p.id] = 1; ckSfx.unlock(); ckSfx.pet(p.snd); ckBanner(p.ic + " " + p.name, "¡Nueva mascota!", "#ffb8d8"); ckSave(); } else { ckSfx.denied(); CK.msg = locked ? "Mascota bloqueada" : "Te faltan monedas"; CK.msgT = 1.5; } }, { size: 18, disabled: own, color: own ? ["#7ad46a", "#2f8a2a"] : can ? ["#ffd75e", "#c08a1a"] : ["#8a8a8a", "#5a5a5a"] });
    ckTip(x, y, 245, 152, locked ? "🔒 Mascota bloqueada" : p.ic + " " + p.name, locked ? ["Para desbloquearla:", p.lockText] : [p.desc, own ? "Ya la tienes: te acompaña por la pantalla." : "Cuesta " + p.cost + " monedas."], i + 1); });
  if (CK.msgT > 0) txt(CK.msg, W / 2, 664, { size: 18, align: "center", color: "#ff9a8a" });
  button("ckpetx", W / 2 - 90, 640, 180, 40, "Cerrar", () => { Snd.click(); CK.showPets = false; }, { size: 20, color: ["#ff9a8a", "#b0402a"] });
}
// rueda del ratón para la lista de mejoras
addEventListener("wheel", e => { if (typeof scene === "undefined" || scene !== "clicker" || CK.showPets || CK.showCur || CK.showAch) return; if (M.x > 630) { CK.scroll = (CK.scroll || 0) + e.deltaY * 0.6; e.preventDefault(); } }, { passive: false });
