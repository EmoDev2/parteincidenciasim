/* ===== ADVERTENCIA INICIAL: aparece despacio, se queda y se va, con música siniestra ===== */
const WARN = { t: 0, IN: 7, HOLD: 9, OUT: 3, skip: 0, nodes: null, last: 0, beat: 0, ready: false, ptr: false };
const WARN_TEXT = "Este juego es una parodia humorística creada únicamente para echar unas risas. Todos los personajes, nombres, centros, situaciones y hechos que aparecen son ficticios y están exagerados con fines cómicos; cualquier parecido con personas, centros educativos o sucesos reales es pura coincidencia. El juego no menciona ni representa a ningún instituto real. No fomenta, promueve ni justifica ninguna conducta, y no se burla de nadie en la vida real: los vapeadores, los castigos y las expulsiones que ves son un chiste absurdo y no deben tomarse como ejemplo. Si algo te incomoda, recuerda que es solo un juego: respira, desahógate y firma. Gracias por jugar con buen humor.";
function warnStart() {
  if (scene !== "splash") return; scene = "warning"; WARN.t = 0; WARN.skip = 0; WARN.last = 0; WARN.beat = 0; WARN.ptr = !!M.down;
  const c = Snd.ctx; if (!c || !Snd.master) return;
  const out = c.createGain(); out.gain.value = 0; out.connect(Snd.master); const rv = Snd.rev ? c.createGain() : null; if (rv) { rv.gain.value = 0.5; out.connect(rv); rv.connect(Snd.rev); }
  const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 260; lp.Q.value = 6; lp.connect(out);
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 150; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
  const oscs = [lfo];
  for (const [f, type, v] of [[55, "sawtooth", 0.22], [58.27, "sawtooth", 0.2], [27.5, "sine", 0.4], [82.4, "triangle", 0.1], [116.5, "sawtooth", 0.05]]) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(lp); o.start(); oscs.push(o); }
  const hi = c.createGain(); hi.gain.value = 0.045; hi.connect(out); for (const f of [622.25, 659.25]) { const o = c.createOscillator(); o.type = "sine"; o.frequency.value = f; const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 0.4 + Math.random() * 0.3; vg.gain.value = 6; vib.connect(vg); vg.connect(o.frequency); vib.start(); o.connect(hi); o.start(); oscs.push(o, vib); }
  out.gain.linearRampToValueAtTime(0.0, c.currentTime); out.gain.linearRampToValueAtTime(0.85, c.currentTime + 6);
  WARN.nodes = { c, out, oscs };
}
function warnHit(f, dur, vol) { const n = WARN.nodes; if (!n) return; const c = n.c, o = c.createOscillator(), g = c.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.value = 0; g.gain.linearRampToValueAtTime(vol, c.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur); o.connect(g); g.connect(n.out); o.start(); o.stop(c.currentTime + dur + 0.1); }
function warnStop(fade) { const n = WARN.nodes; if (!n) return; WARN.nodes = null; const t = n.c.currentTime; n.out.gain.cancelScheduledValues(t); n.out.gain.setValueAtTime(n.out.gain.value, t); n.out.gain.linearRampToValueAtTime(0, t + fade); setTimeout(() => { for (const o of n.oscs) try { o.stop(); } catch (e) { } try { n.out.disconnect(); } catch (e) { } }, fade * 1000 + 200); }
function drawWarning(dt) {
  WARN.t += dt; const t = WARN.t, total = WARN.IN + WARN.HOLD + WARN.OUT;
  if (!M.down) WARN.ptr = false; if (!WARN.skip && t > 3 && M.down && !WARN.ptr) { WARN.skip = t; WARN.t = Math.max(t, WARN.IN + WARN.HOLD); warnStop(WARN.OUT); }
  // sonidos puntuales: latido grave y campanas disonantes
  if (WARN.nodes) { WARN.beat -= dt; if (WARN.beat <= 0) { WARN.beat = 1.25; warnHit(48, 0.5, 0.5); setTimeout(() => warnHit(44, 0.4, 0.3), 220); } WARN.last -= dt; if (WARN.last <= 0 && t > 2) { WARN.last = 2.6 + Math.random() * 2.5; const b = [311.1, 329.6, 466.2, 493.9, 740, 784][Math.floor(Math.random() * 6)]; warnHit(b, 3.2, 0.06); if (Math.random() < 0.5) warnHit(b * 1.0595, 3.2, 0.04); } }
  const a = t < WARN.IN ? t / WARN.IN : t < WARN.IN + WARN.HOLD ? 1 : Math.max(0, 1 - (t - WARN.IN - WARN.HOLD) / WARN.OUT);
  ctx.fillStyle = "#050204"; ctx.fillRect(-20, -20, W + 40, H + 40);
  const vg = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 640); vg.addColorStop(0, `rgba(70,6,10,${0.38 * a})`); vg.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  const fl = Math.random() < 0.03 ? 0.6 : 1; ctx.globalAlpha = a * fl; const jx = Math.random() < 0.04 ? rnd(-3, 3) : 0;
  txt("⚠  ADVERTENCIA  ⚠", W / 2 + jx, 138, { size: 48, font: F_TITLE, align: "center", color: "#b01818", stroke: "#1a0204", sw: 8 });
  ctx.strokeStyle = "rgba(176,24,24,.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W / 2 - 320, 164); ctx.lineTo(W / 2 + 320, 164); ctx.stroke();
  const lines = wrap(WARN_TEXT, 860, `22px ${F_UI}`); lines.forEach((l, i) => { const la = Math.max(0, Math.min(1, (t - 1.2 - i * 0.32) / 1.6)) * (t > WARN.IN + WARN.HOLD ? a : 1); ctx.globalAlpha = la * fl; txt(l, W / 2 + jx, 214 + i * 36, { size: 22, align: "center", color: "#cfc4c4" }); });
  ctx.globalAlpha = 1;
  if (t > 4 && !WARN.skip && t < WARN.IN + WARN.HOLD) txt("pulsa para continuar", W / 2, 690, { size: 15, font: F_TYPE, align: "center", color: `rgba(200,180,180,${0.35 + 0.2 * Math.sin(t * 3)})` });
  ctx.fillStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.04})`; for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
  if (t >= total) { warnStop(0.6); scene = "black"; BLACK.t = 0; }
}
