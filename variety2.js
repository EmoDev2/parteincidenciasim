/* ===== VARIEDAD (llamadas): se carga después de call.js ===== */
// llamadas: saludos y aperturas nuevas
if (typeof HELLO !== "undefined") { HELLO.colabora.push("Buenas, ¿es del instituto? Diga, diga.", "Sí, estoy aquí. ¿Es por {n}?"); HELLO.defensora.push("Ya estamos… ¿qué ha hecho ahora «supuestamente» {n}?", "¿Otra vez? Dígame, que me lo sé de memoria."); HELLO.pasota.push("Sí, sí, estoy… (ruido de tele)… ¿qué decía?", "Mande. Me pilla en mitad de la compra."); HELLO.agresiva.push("¡¡¿QUÉ HA PASADO?!! ¡¡¿QUIÉN LE HA TOCADO A MI {niño}?!!", "¡¿Qué quieren ahora?! ¡Mire que ya les dije!"); }
if (typeof SAY !== "undefined") {
  SAY.seria[0].push("Buenas tardes. Le llamo por un parte de {n} que debe conocer cuanto antes.", "Soy de Dirección. Es una llamada formal para informarle del parte de {n}.");
  SAY.amable[0].push("Hola, soy de Dirección. No se preocupe, {n} está bien, pero quería comentarle una cosita.", "Buenas. Le llamo con cariño: {n} ha tenido un mal día y quería contárselo antes de que se entere por otra vía.");
  SAY.borde[0].push("Oiga, soy de Dirección y su {hijo} nos tiene hasta el gorro. A ver si hablamos.", "A ver si lo entiende usted a la primera: su {hijo}, parte, y no es el primero.");
  SAY.fuera[0].push("Mire, con todo el respeto del mundo: a tomar por culo usted, su {hijo} y su WhatsApp.");
}
