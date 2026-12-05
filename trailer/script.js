/* ===== GUION DEL TRÁILER (70 s, sincronizado con «Light the Fire») ===== */
function buildScript() {
  window.__clk = true;
  /* barras de cine y fundidos */
  fade_(0, 1); fade_(0.4, 1); fade_(2.2, 0); bars(0, 0); bars(1, 0); bars(3.5, 46); bars(64, 46); bars(66, 0); bars(70, 0);
  /* ---------- 0–8: portada ---------- */
  at(0, () => { setScene("menu"); M.x = 200; M.y = 650; });
  cam(0, 880, 330, 1.35, -1.2); cam(5, 800, 330, 1.12, 0.4); cam(8, 880, 336, 1.55, 0);
  tcard(2.6, 5.4, "IES CALAGMAN SKECHERINI", { y: 600, size: 34, sp: 0.35 }); tcard(5.4, 7.7, "TIENES UN PARTE", { y: 585, size: 58, sp: 0.2 });
  at(6.6, () => { M.x = 880; M.y = 336; }); at(7.3, () => { M.down = true; }); at(7.55, () => { M.down = false; });
  flash(7.7, 0.4, 0.9);
  /* ---------- 8–22: tu primera firma ---------- */
  at(8, () => { newGame(); G.tut = null; setScene("play"); M.x = 900; M.y = 500; });
  plan(10.2, 8.8); plan(2.0, 19.6);
  cam(8.0, 640, 360, 1.0, 0.5); cam(11, 360, 330, 1.18, -0.6); cam(14, 250, 580, 1.85, 0.8); cam(17, 210, 650, 2.0, -0.6); cam(19.3, 420, 420, 1.35, 0.3); cam(21.2, 400, 380, 1.7, 0); cam(22, 400, 380, 1.1, 0);
  tcard(9.2, 12.6, "Bear ha puesto un parte…", { y: 560, size: 52, sp: 0.04 }); tcard(12.8, 16, "…y alguien tiene que firmarlo.", { y: 560, size: 52, sp: 0.04 });
  tcard(17, 20.8, "UNA FIRMA PUEDE CAMBIARLO TODO", { y: 575, size: 40, sp: 0.18 });
  flash(22, 0.7, 1, "#ffd98a"); impact(22, 2);
  /* ---------- 22–34: el ritmo explota ---------- */
  plan(2.3, 22.2); plan(2.3, 24.6); plan(2.3, 27.0); plan(2.3, 29.4); plan(2.3, 31.8);
  cam(22, 360, 400, 1.15, -1.5); cam(23.5, 230, 590, 2.0, 1.5); cam(25.2, 640, 360, 1.0, 0); cam(26.4, 250, 600, 2.1, -1.8); cam(28.2, 700, 250, 1.25, 1.2); cam(29.6, 230, 640, 2.2, 0); cam(31.2, 400, 360, 1.12, -1.4); cam(32.6, 220, 620, 2.0, 1.4); cam(34, 360, 340, 1.1, 0);
  tcard(22.4, 24.2, "FIRMA", { y: 330, size: 160, sp: 0.14 }); tcard(24.5, 26.3, "SIGUE", { y: 330, size: 160, sp: 0.14 }); tcard(26.6, 28.4, "NO PARES", { y: 330, size: 130, sp: 0.1 });
  tcard(29, 32.6, "CADA PARTE ES UNA DECISIÓN", { y: 590, size: 42, sp: 0.16 });
  [24.2, 26.4, 28.2, 30.2, 32.2].forEach(t => { impact(t, 1.1); flash(t, 0.18, 0.35, "#fff"); });
  /* ---------- 34–46: madres y Jefatura ---------- */
  at(34, () => { window.__autoDlg = true; startMother(G.queue[0] || makeParte(0)); });
  cam(34, 640, 380, 1.0, 0); cam(36.4, 600, 330, 1.35, 1.2); cam(39.4, 560, 300, 1.7, -1.0);
  tcard(34.6, 38.8, "Y LAS MADRES NO PERDONAN", { y: 600, size: 44, sp: 0.16 });
  impact(35.7, 1.6); impact(37.2, 1.4); flash(39.5, 0.5, 0.9, "#ff9a6a");
  at(39.5, () => { DLG.q = []; DLG.cur = null; DLG.done = true; startOffice(); });
  cam(39.5, 640, 400, 1.12, 0.8); cam(42.5, 560, 420, 1.35, -0.6); cam(45.8, 640, 400, 1.2, 0); tcard(40, 45, "Y SI DUDAS… A JEFATURA", { y: 600, size: 44, sp: 0.16 });
  /* ---------- 46–52: sesión de evaluación ---------- */
  at(45.8, () => { window.__autoDlg = false; DLG.q = []; DLG.cur = null; DLG.done = true; setScene("eval"); startEval(); fade = { a: 0, dir: 0, next: null, fn: null }; scene = "eval"; });
  at(46.8, () => { EV.phase = "review"; EV.t = 0; });
  [47.5, 48.2, 48.9].forEach(t => at(t, () => { const st = EV.students[EV.si]; if (EV.page < evalPages(st) - 1) EV.page++; }));
  at(50.0, () => { if (EV.phase === "review") evalDecide(EV.students[EV.si].ideal); }); at(51.4, () => { if (EV.phase === "feedback") evalNext(); });
  flash(45.8, 0.5, 0.9);
  cam(45.8, 640, 360, 1.0, 0.6); cam(49, 640, 330, 1.25, -0.5); cam(52, 700, 300, 1.5, 0);
  tcard(46.4, 51.8, "SESIÓN DE EVALUACIÓN", { y: 610, size: 40, sp: 0.2 });
  /* ---------- 52–60: clicker y combos ---------- */
  at(52, () => { setScene("clicker"); CK.coins = 3200; CK.total = 9000; CK.rank = 4; CK.lv = { tinta: 9, becario: 8, sello: 6, papel: 5, foto: 4, radar: 3 }; CK.cur = "flecha"; CK.combo = 0; });
  clicks(52.6, 54.5, 0.36); clicks(54.5, 56, 0.2); clicks(56, 58, 0.11); clicks(58, 62.5, 0.075);
  cam(52, 330, 400, 1.0, 0); cam(54.3, 330, 380, 1.45, 1.0); cam(56.4, 330, 330, 1.2, -1.2); cam(58.2, 330, 300, 1.55, 0.8); cam(60.5, 330, 320, 1.9, -1); cam(62.5, 330, 350, 1.3, 0);
  flash(52, 0.5, 0.8, "#c49aff"); tcard(52.4, 55.6, "FARMEA. COMBINA. CONQUISTA.", { y: 610, size: 36, sp: 0.2 });
  [56, 58.2, 60.4].forEach(t => flash(t, 0.3, 0.5, "#ffb84a"));
  /* ---------- 62.5–64: último golpe ---------- */
  tcard(61.2, 64, "ESTE CURSO… FIRMAS TÚ", { y: 330, size: 78, sp: 0.1 });
  flash(63.6, 0.5, 1, "#fff");
  /* ---------- 64–70: título ---------- */
  at(63.9, () => { clearSave(); setScene("menu"); M.x = 100; M.y = 700; });
  endb(63.6, 0); endb(64.6, 0.96); endb(70, 0.96);
  cam(64, 880, 300, 1.9, 0); cam(70, 760, 340, 1.05, 0);
  fade_(63.5, 0); fade_(64.2, 0); fade_(69.2, 0); fade_(70, 1);
  tcard(64.9, 70, "<img src='icon-192.png' style='height:150px;display:block;margin:0 auto 6px;filter:drop-shadow(0 8px 24px rgba(0,0,0,.8))'><div style='font-size:108px;line-height:1.0;font-family:UnifrakturCook,serif;letter-spacing:.02em;color:#ffe9a8'>Firma Tu Parte</div><div style='font-size:70px;font-family:UnifrakturCook,serif;letter-spacing:.04em;margin-top:4px;color:#ffe9a8'>de Incidencias</div><div style='font-size:22px;letter-spacing:.45em;margin-top:30px;color:#ffb84a;font-family:Special Elite,monospace'>¿FIRMAS O NO FIRMAS?</div><img src='mallionic-logo.png' style='height:54px;margin-top:26px;opacity:.9'>", { y: 90, size: 40, sp: 0, pop: 0.3 });
}
