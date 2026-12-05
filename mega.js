/* ===== MEGA UPDATE: parches de la versión + tráiler (se muestra al abrir el menú) ===== */
(function () {
  const VERSION = "2.0", SEEN_KEY = "ftp_trailer_seen_v" + VERSION;
  const PATCH = [
    ["📈", "Bitskech: el mercado", "Invierte en 7 activos con gráfico de velas, compra y vende, mira la cartera y cambia monedas entre el clicker, el dungeon y Bitskech. Se guarda solo."],
    ["⚔️", "Dungeon del Instituto", "Hordas cada vez más fuertes, élites, tanques, jefe cada 5 salas, 6 power-ups, autoshot, banco guardado y tienda de mejoras permanentes."],
    ["🧑", "Vestidor de avatar", "Género, cuerpo, 10 peinados, 7 expresiones (¡mala leche!), gafas, ropa y accesorios con miniaturas. Algunos objetos se compran con monedas."],
    ["🐾", "12 mascotas desbloqueables", "Gato, perro, búho, dragón, unicornio y Bear… cada una con su poder, su voz y su condición para desbloquearla."],
    ["🖱️", "Clicker de farmeo", "Combos, FRENESÍ, modos Examen y Jornada escolar, eventos raros, logros y cursores, ahora con el cursor gaming RGB."],
    ["🖼️", "Portada nueva", "Pasillo del instituto, distintivo VERSIÓN 2 y un botón de Parches en el menú para volver a ver estas notas."],
    ["⚠️", "Aviso inicial", "Tras el logo aparece una advertencia: es una parodia para reírse, con todo inventado."],
    ["📋", "Sesión de evaluaciones", "Ya puedes abrirla desde el menú cuando quieras, sin esperar a la jornada 5."],
    ["👩", "Madres con nombre y carácter", "44 nombres y 10 estilos. Los temas rotan sin repetirse; jefatura y llamadas, distintas cada vez."],
    ["✍️", "Mejor reconocimiento de números", "El 1 con rabito o inclinado ya no se confunde con un 7. Abajo del parte, vista previa de la expulsión con ✔ o ✘."]
  ];
  const css = document.createElement("style");
  css.textContent = `
  #mega,#tv{position:fixed;inset:0;z-index:20;display:none;align-items:center;justify-content:center;background:rgba(10,4,2,.86);font-family:'Lora',Georgia,serif;color:#fff2c8;-webkit-user-select:none;user-select:none;touch-action:auto}
  #mega.on,#tv.on{display:flex}
  #mega .box{width:min(760px,94vw);max-height:96vh;display:flex;flex-direction:column;background:linear-gradient(#3a1d0c,#22100a);border:4px solid #e0b25a;border-radius:20px;box-shadow:0 20px 70px #000,0 0 60px rgba(255,170,50,.35);padding:14px 24px 14px;animation:mpop .45s cubic-bezier(.2,1.4,.4,1)}
  @keyframes mpop{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}
  #mega h1{margin:0;text-align:center;font-family:'UnifrakturCook',serif;font-size:clamp(34px,min(8vw,10vh),66px);line-height:1;background:linear-gradient(90deg,#ffe9a8,#ff9a3a,#ffe9a8,#ff9a3a);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:mshine 2.6s linear infinite;filter:drop-shadow(0 3px 0 #2a0f06) drop-shadow(0 0 18px rgba(255,150,40,.7))}
  @keyframes mshine{to{background-position:300% 0}}
  #mega .ver{text-align:center;letter-spacing:.35em;font-size:13px;color:#ffb84a;margin:4px 0 8px;font-family:'Special Elite',monospace}
  #mega ul{list-style:none;margin:0;padding:0 4px 0 0;display:grid;gap:6px;overflow:auto;min-height:0}
  #mega li{display:flex;gap:12px;align-items:flex-start;background:rgba(255,240,200,.07);border-radius:12px;padding:6px 12px;animation:mrow .5s both}
  @keyframes mrow{from{transform:translateX(-18px);opacity:0}to{transform:none;opacity:1}}
  #mega li b{display:block;font-size:16px;color:#ffd98a}#mega li span{font-size:13px;color:#e8d8b0;line-height:1.35}
  #mega .ic{font-size:22px;min-width:40px;text-align:center}
  #mega .btns{display:flex;gap:14px;margin-top:12px;flex:none}
  #mega button,#tv button{flex:1;font:700 20px 'Lora',Georgia,serif;padding:11px 10px;border-radius:14px;border:3px solid #3a200a;cursor:pointer;color:#2a1505;box-shadow:0 5px 0 rgba(0,0,0,.45)}
  #mega button:active,#tv button:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.45)}
  #mega .no{background:linear-gradient(#e8dcb0,#a89860)}#mega .go{background:linear-gradient(#7ad46a,#2f8a2a);flex:1.4}
  #tv{background:#000;flex-direction:column}#tv video{max-width:100vw;max-height:100vh;width:100%;height:100%;object-fit:contain;background:#000}
  #tv .skip{position:absolute;right:18px;bottom:18px;flex:none;padding:12px 22px;background:linear-gradient(#ffe08a,#d8a03a);opacity:.92}
  #tv .tag{position:absolute;left:18px;top:14px;font-size:13px;letter-spacing:.3em;color:#ffd98a;font-family:'Special Elite',monospace;text-shadow:0 2px 8px #000}`;
  document.head.appendChild(css);
  const mega = document.createElement("div"); mega.id = "mega";
  mega.innerHTML = `<div class="box"><h1>MEGA UPDATE</h1><div class="ver">VERSIÓN ${VERSION} · NOTAS DEL PARCHE</div><ul>${PATCH.map((p, i) => `<li style="animation-delay:${0.12 + i * 0.07}s"><div class="ic">${p[0]}</div><div><b>${p[1]}</b><span>${p[2]}</span></div></li>`).join("")}</ul><div class="btns"><button class="no">Cancelar</button><button class="go">▶ Ver tráiler</button></div></div>`;
  const tv = document.createElement("div"); tv.id = "tv";
  tv.innerHTML = `<div class="tag">TRÁILER · FIRMA TU PARTE DE INCIDENCIAS</div><video playsinline preload="none"></video><button class="skip">Omitir tráiler ⏭</button>`;
  document.body.append(mega, tv);
  const vid = tv.querySelector("video"); vid.src = "trailer-web.mp4";
  let wasMuted = false, shown = false;
  const gameMute = on => { try { if (on) { wasMuted = Snd.muted; if (!Snd.muted) Snd.toggle(); } else if (!wasMuted && Snd.muted) Snd.toggle(); } catch (e) { } };
  const showPatch = () => { mega.classList.add("on"); mega.querySelectorAll("li").forEach(li => { li.style.animation = "none"; li.offsetWidth; li.style.animation = ""; }); };
  const closePatch = () => mega.classList.remove("on");
  const dressUp = () => { let made = true; try { made = !!localStorage.getItem("ftp_avatar_made"); } catch (e) { } if (!made && typeof go === "function" && typeof scene !== "undefined" && scene === "menu") go("avatar"); };
  function playTrailer() {
    closePatch(); tv.classList.add("on"); gameMute(true); vid.currentTime = 0; vid.muted = false;
    vid.play().catch(() => { vid.muted = true; vid.play().catch(() => { }); });
  }
  function endTrailer() { try { vid.pause(); } catch (e) { } tv.classList.remove("on"); gameMute(false); try { localStorage.setItem(SEEN_KEY, "1"); } catch (e) { } showPatch(); }
  vid.addEventListener("ended", endTrailer); tv.querySelector(".skip").onclick = endTrailer;
  mega.querySelector(".no").onclick = () => { closePatch(); dressUp(); }; mega.querySelector(".go").onclick = playTrailer;
  addEventListener("keydown", e => { if (e.key === "Escape") { if (tv.classList.contains("on")) endTrailer(); else if (mega.classList.contains("on")) { closePatch(); dressUp(); } } }, true);
  for (const el of [mega, tv]) for (const ev of ["pointerdown", "pointerup", "click", "touchstart"]) el.addEventListener(ev, e => e.stopPropagation());
  // al llegar al menú por primera vez en esta sesión
  const iv = setInterval(() => {
    if (shown || typeof scene === "undefined" || scene !== "menu" || (typeof fade !== "undefined" && fade.dir)) return;
    shown = true; clearInterval(iv);
    let seen = false; try { seen = localStorage.getItem(SEEN_KEY) === "1"; } catch (e) { }
    if (seen) showPatch(); else playTrailer();
  }, 250);
  window.__mega = { showPatch, playTrailer };
})();
