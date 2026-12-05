/* ===== EDITOR DE AVATAR (se guarda en localStorage) ===== */
const AV_KEY = "ftp_avatar_v1";
const AV_DEF = { g: 0, skin: "#f4d0a8", hair: "#2a1c14", hs: 0, shirt: "#4f86d9", pants: "#2f3a55", shoes: "#222222", top: 0, bot: 0, glasses: 0, ex: 0, acc: 0, accC: "#d94f4f", build: 1, hgt: 1 };
const AV_SKIN = ["#f8dcc0", "#f4d0a8", "#e7b88a", "#c98f62", "#9a6a47", "#6f4a31", "#4a3022", "#d9e8c8", "#b8d8f0"];
const AV_HAIRC = ["#2a1c14", "#5a3a22", "#a8641f", "#d7b25a", "#151515", "#7a2a2a", "#3d3d52", "#b8b8b8", "#3a8ad9", "#d94fa0", "#4fd96a", "#9b59b6"];
const AV_PANTS = ["#2f3a55", "#3b3b3b", "#4a3a2a", "#2a4a45", "#8a2a5a", "#c9b27a", "#d94f4f", "#4f86d9"];
const AV_SHOES = ["#222222", "#ffffff", "#d94f4f", "#4f86d9", "#f1c40f", "#4fb06a"];
const AV_ACCC = ["#d94f4f", "#4f86d9", "#4fb06a", "#f1c40f", "#9b59b6", "#222222", "#ffffff"];
const AV_TABS = ["Cuerpo", "Pelo", "Cara", "Ropa", "Extras"];
let AV = (() => { try { return Object.assign({}, AV_DEF, JSON.parse(localStorage.getItem(AV_KEY) || "{}")); } catch (e) { return Object.assign({}, AV_DEF); } })();
const avSave = () => { try { localStorage.setItem(AV_KEY, JSON.stringify(AV)); } catch (e) { } };
const avMade = () => { try { localStorage.setItem("ftp_avatar_made", "1"); } catch (e) { } };
const avLook = extra => Object.assign({}, AV, { fem: AV.g === 1 ? 1 : 0 }, extra);
const AVE = { tab: 0, t: 0, saved: 0, spin: 0 };
function avRandom() {
  const g = Math.floor(Math.random() * 3); AV = { g, skin: pick(AV_SKIN), hair: pick(AV_HAIRC), hs: Math.floor(Math.random() * 10), shirt: pick(SHIRTS), pants: pick(AV_PANTS), shoes: pick(AV_SHOES), top: Math.floor(Math.random() * 4), bot: Math.floor(Math.random() * 3), glasses: Math.floor(Math.random() * 4), ex: Math.floor(Math.random() * 7), acc: Math.floor(Math.random() * 7), accC: pick(AV_ACCC), build: pick([0.9, 1, 1.15]), hgt: pick([0.9, 1, 1.1]) }; avSave();
}
/* ---- precios (monedas del clicker) y propiedad ---- */
const AV_PRICE = { hs: { 2: 200, 3: 200, 5: 400, 6: 600, 7: 600, 8: 500, 9: 400 }, ex: { 3: 150, 4: 150, 5: 150, 6: 150 }, glasses: { 2: 300, 3: 250 }, top: { 1: 250, 2: 350, 3: 200 }, bot: { 1: 150, 2: 200 }, acc: { 1: 200, 2: 120, 3: 400, 4: 200, 5: 1500, 6: 100 } };
const AV_COLP = { hair: { 8: 300, 9: 300, 10: 300, 11: 300 }, skin: { 7: 500, 8: 500 } };
let AVO = (() => { try { return JSON.parse(localStorage.getItem("ftp_avatar_owned") || "{}"); } catch (e) { return {}; } })();
const avOwnSave = () => { try { localStorage.setItem("ftp_avatar_owned", JSON.stringify(AVO)); } catch (e) { } };
const avPriceOf = (key, val, idx) => AV_PRICE[key] ? (AV_PRICE[key][val] || 0) : (AV_COLP[key] ? (AV_COLP[key][idx] || 0) : 0);
const avOwned = (key, val, idx) => !avPriceOf(key, val, idx) || !!AVO[key + ":" + val];
function avPick(key, val, idx) {
  const pr = avPriceOf(key, val, idx);
  if (pr && !AVO[key + ":" + val]) { if (typeof CK === "undefined" || CK.coins < pr) { ckSfx.denied(); AVE.msg = "Te faltan monedas (" + pr + " 🪙). Consíguelas en el Clicker o en Bitskech"; AVE.msgT = 3; return; } CK.coins -= pr; AVO[key + ":" + val] = 1; avOwnSave(); ckSave(); ckSfx.unlock(); AVE.msg = "¡Comprado y equipado!"; AVE.msgT = 2; }
  else Snd.click();
  AV[key] = val; avSave();
}
const AV_CROP = { hs: 1, ex: 1, glasses: 1, acc: 1, g: 0, build: 0, hgt: 0, top: 0, bot: 0 };
function avCards(y, label, key, opts, per = 5) { // opts: [[etiqueta, valor], ...]
  txt(label, 650, y + 16, { size: 16, weight: "bold", color: "#ffd98a" }); const bw = (590 - (per - 1) * 6) / per, ch = 86; y += 22;
  opts.forEach(([l, v], i) => { const col = i % per, row = Math.floor(i / per), x = 645 + col * (bw + 6), yy = y + row * (ch + 6), on = AV[key] === v, own = avOwned(key, v), pr = avPriceOf(key, v);
    btns.push({ id: "avc" + key + i, x, y: yy, w: bw, h: ch, fn: () => avPick(key, v) }); const hov = M.x > x && M.x < x + bw && M.y > yy && M.y < yy + ch;
    ctx.fillStyle = on ? "rgba(122,212,106,.28)" : hov ? "rgba(255,255,255,.14)" : "rgba(255,255,255,.07)"; rr(x, yy, bw, ch, 10); ctx.fill(); ctx.strokeStyle = on ? "#7ad46a" : "rgba(255,217,138,.35)"; ctx.lineWidth = on ? 3 : 1.5; ctx.stroke();
    ctx.save(); rr(x + 2, yy + 2, bw - 4, ch - 16, 8); ctx.clip(); const head = AV_CROP[key], sc = head ? 1.3 : 0.62; ctx.globalAlpha = own ? 1 : 0.55; person(x + bw / 2, head ? yy + 40 + 102 * sc : yy + ch - 18, sc, avLook({ [key]: v, flip: 1, ex: key === "ex" ? v : (AV.ex === 2 ? 0 : AV.ex), bob: 0 })); ctx.restore();
    txt(l, x + bw / 2, yy + ch - 4, { size: 11, align: "center", font: F_TYPE, color: "#fff2c8" });
    if (!own) { ctx.fillStyle = "rgba(10,4,16,.8)"; rr(x + bw - 46, yy + 4, 42, 18, 6); ctx.fill(); txt("🪙" + pr, x + bw - 25, yy + 17, { size: 11, align: "center", font: F_TYPE, color: "#ffd75e" }); } });
  return y + Math.ceil(opts.length / per) * (ch + 6) + 6;
}
function avSw(y, label, key, cols) {
  txt(label, 650, y + 16, { size: 16, weight: "bold", color: "#ffd98a" }); const per = 12, sz = 40; y += 22;
  cols.forEach((c, i) => { const col = i % per, row = Math.floor(i / per), x = 648 + col * (sz + 4), yy = y + row * (sz + 4), on = AV[key] === c, own = avOwned(key, c, i), pr = avPriceOf(key, c, i);
    btns.push({ id: "avs" + key + i, x, y: yy, w: sz, h: sz, fn: () => avPick(key, c, i) }); ctx.fillStyle = c; rr(x, yy, sz, sz, 9); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 2; ctx.stroke();
    if (!own) { ctx.fillStyle = "rgba(10,4,16,.62)"; rr(x, yy, sz, sz, 9); ctx.fill(); txt("🔒", x + sz / 2, yy + 20, { size: 14, align: "center" }); txt(String(pr), x + sz / 2, yy + 35, { size: 10, align: "center", font: F_TYPE, color: "#ffd75e" }); }
    if (on) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 3.5; rr(x - 2, yy - 2, sz + 4, sz + 4, 10); ctx.stroke(); } });
  return y + Math.ceil(cols.length / per) * (sz + 4) + 6;
}
function avDraw(dt) {
  AVE.t += dt; AVE.msgT = Math.max(0, (AVE.msgT || 0) - dt); const t = AVE.t;
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#241446"); g.addColorStop(1, "#5a2a50"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 14; i++) { const a = i * 0.45 + t * 0.05; ctx.beginPath(); ctx.moveTo(310, 560); ctx.arc(310, 560, 700, a, a + 0.12); ctx.fill(); }
  txt("Vestidor", 40, 64, { size: 46, font: F_TITLE, color: "#ffe9a0", stroke: "#1a0a04", sw: 8 }); txt("Se guarda solo · sale en el menú y en el Dungeon", 44, 94, { size: 16, font: F_TYPE, color: "rgba(255,242,200,.8)" });
  ctx.fillStyle = "rgba(0,0,0,.45)"; rr(40, 108, 190, 38, 12); ctx.fill(); txt("🪙 " + Math.floor(typeof CK !== "undefined" ? CK.coins : 0), 56, 134, { size: 22, weight: "bold", color: "#ffd75e" });
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(310, 600, 130, 24, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 3; ctx.stroke();
  const wave = M.down && M.x < 600 ? 1 : 0;
  person(310, 598, 3.5, avLook({ flip: M.x < 310 - 40 ? -1 : 1, bob: Math.sin(t * 2.4) * 1.6, arm: wave ? t : 0, phase: 0 }));
  txt("Pulsa en el muñeco para saludar", 310, 664, { size: 15, font: F_TYPE, align: "center", color: "rgba(255,242,200,.65)" });
  ctx.fillStyle = "rgba(14,6,20,.82)"; rr(630, 40, 620, 590, 18); ctx.fill(); ctx.strokeStyle = "#c79a4a"; ctx.lineWidth = 3; ctx.stroke();
  const tw = 120; AV_TABS.forEach((n, i) => button("avtab" + i, 640 + i * (tw + 4), 48, tw, 38, n, () => { Snd.click(); AVE.tab = i; }, { size: 18, color: AVE.tab === i ? ["#ffd75e", "#c08a1a"] : ["#b8a888", "#6a5a42"] }));
  let y = 92;
  if (AVE.tab === 0) { y = avCards(y, "Género", "g", [["♂ Chico", 0], ["♀ Chica", 1], ["⚧ Neutro", 2]], 3); y = avCards(y, "Complexión", "build", [["Delgado", 0.9], ["Normal", 1], ["Fuerte", 1.15]], 3); y = avCards(y, "Altura", "hgt", [["Bajo", 0.9], ["Medio", 1], ["Alto", 1.1]], 3); avSw(y, "Color de piel", "skin", AV_SKIN); }
  else if (AVE.tab === 1) { y = avCards(y, "Peinado", "hs", [["Corto", 0], ["Largo", 1], ["Moño", 2], ["Coleta", 3], ["Rapado", 4], ["Pinchos", 5], ["Cresta", 6], ["Afro", 7], ["Trenzas", 8], ["Melena", 9]]); avSw(y, "Color de pelo", "hair", AV_HAIRC); }
  else if (AVE.tab === 2) { y = avCards(y, "Expresión", "ex", [["Normal", 0], ["Feliz", 1], ["Mala leche", 2], ["Sorpresa", 3], ["Guiño", 4], ["Triste", 5], ["Pícaro", 6]], 4); avCards(y, "Gafas", "glasses", [["Ninguna", 0], ["Redondas", 1], ["De sol", 2], ["Cuadradas", 3]], 4); }
  else if (AVE.tab === 3) { y = avCards(y, "Parte de arriba", "top", [["Camiseta", 0], ["Sudadera", 1], ["Camisa", 2], ["Rayas", 3]], 4); y = avSw(y, "Color de arriba", "shirt", SHIRTS); y = avCards(y, "Parte de abajo", "bot", [["Pantalón", 0], ["Corto", 1], ["Falda", 2]], 4); y = avSw(y, "Color de abajo", "pants", AV_PANTS); avSw(y, "Zapatillas", "shoes", AV_SHOES); }
  else { y = avCards(y, "Accesorio", "acc", [["Ninguno", 0], ["Gorra", 1], ["Cinta", 2], ["Auriculares", 3], ["Lazo", 4], ["Corona", 5], ["Mascarilla", 6]], 4); avSw(y, "Color del accesorio", "accC", AV_ACCC); }
  if (AVE.msgT > 0) txt(AVE.msg, 940, 622, { size: 15, align: "center", color: "#ffd75e", stroke: "#1a0a04", sw: 4 });
  button("avrnd", 640, 640, 190, 50, "🎲 Aleatorio", () => { Snd.click(); const k = Object.assign({}, AV); avRandom(); for (const [kk, tb] of Object.entries(AV_PRICE)) if (!avOwned(kk, AV[kk])) AV[kk] = k[kk]; AV.skin = avOwned("skin", AV.skin, AV_SKIN.indexOf(AV.skin)) ? AV.skin : k.skin; AV.hair = avOwned("hair", AV.hair, AV_HAIRC.indexOf(AV.hair)) ? AV.hair : k.hair; avSave(); ckSfx.jingle(4); }, { size: 20, color: ["#9ab8e8", "#4a68a8"] });
  button("avrst", 838, 640, 170, 50, "↺ Restablecer", () => { Snd.click(); AV = Object.assign({}, AV_DEF); avSave(); }, { size: 18, color: ["#c9c9d8", "#6a6a8a"] });
  button("avok", 1016, 640, 224, 50, "✔ Guardar y volver", () => { Snd.click(); avSave(); avMade(); AVE.saved = 1; go("menu"); }, { size: 19, color: ["#7ad46a", "#2f8a2a"] });
}
/* distintivo VERSIÓN 2 (menú y carga) */
function verBadge(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.16 + Math.sin(t * 2) * 0.03); const k = s * (1 + Math.sin(t * 4) * 0.04); ctx.scale(k, k);
  ctx.shadowColor = "rgba(255,200,60,.9)"; ctx.shadowBlur = 20 + Math.sin(t * 4) * 8;
  ctx.fillStyle = "#c0281c"; ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 62 : 74; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.62); } ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 4; ctx.strokeStyle = "#ffe9a0"; ctx.stroke();
  txt("VERSIÓN", 0, -6, { size: 22, font: F_TITLE, align: "center", color: "#fff2c8", stroke: "#4a0a06", sw: 5 }); txt("2", 0, 28, { size: 40, font: F_TITLE, align: "center", color: "#ffd75e", stroke: "#4a0a06", sw: 7 });
  ctx.restore();
}

function verRibbon(x, y, t, w = 270, h = 30, fs = 20) {
  ctx.save(); ctx.translate(x, y); const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#e8402c"); g.addColorStop(1, "#8a1208");
  ctx.shadowColor = "rgba(255,180,60,.8)"; ctx.shadowBlur = 14 + Math.sin(t * 4) * 6; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w / 2 - 16, 0); ctx.lineTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2 + 16, 0); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 3; ctx.strokeStyle = "#ffe9a0"; ctx.stroke(); ctx.save(); ctx.clip(); ctx.fillStyle = "rgba(255,255,255,.35)"; const sx = ((t * 0.5) % 1.6 - 0.3) * (w + 60) - w / 2 - 30; ctx.beginPath(); ctx.moveTo(sx, -h); ctx.lineTo(sx + 26, -h); ctx.lineTo(sx + 6, h); ctx.lineTo(sx - 20, h); ctx.fill(); ctx.restore();
  txt("★  VERSIÓN 2  ★", 0, fs * 0.36, { size: fs, font: F_TITLE, align: "center", color: "#fff2c8", stroke: "#3a0a04", sw: 5 }); ctx.restore();
}
