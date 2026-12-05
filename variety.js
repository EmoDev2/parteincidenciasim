/* ===== VARIEDAD: madres con nombre y carácter, temas que van rodando, llamadas de Jefatura distintas ===== */
// bolsa barajada: no repite hasta agotar todo el listado
const _bags = new WeakMap();
function nextOf(arr) {
  let b = _bags.get(arr); if (!b || !b.left.length) { const left = arr.map((_, i) => i); for (let i = left.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [left[i], left[j]] = [left[j], left[i]]; } if (b && left.length > 1 && left[left.length - 1] === b.last) left.unshift(left.pop()); b = { left, last: -1 }; _bags.set(arr, b); }
  b.last = b.left.pop(); return arr[b.last];
}
// más nombres (con apellido y apodo de barrio)
MOM_NAMES.push("Mari Paz Cuesta", "Carmen la del 3ºB", "Doña Remedios", "Isabel Sáez", "Maribel Pardo", "Lola «la Presi»", "Toñi Ramírez", "Vicenta Mora", "Gloria Expósito", "Nati la de la peluquería", "Inmaculada Roldán", "Fátima Benítez", "Reyes Domingo", "Sonia «Whatsapp»", "Candelaria Vera", "Amparo Soler", "Ascensión Pujol", "Tere la de la tienda", "Mamen Ortiz", "Nuria Casals", "Araceli Gil", "Esperanza Luján", "Felisa Cobos", "Maite Arriaga", "Marisol Quintero", "Ruth «la Abogada»", "Paqui Heredia", "Chelo Barrera", "Almudena Pastor", "Rocío Salcedo");
// arquetipos: cada madre viene con su estilo y sus frases de llegada
const MOM_ARCH = [
  { t: "presidenta del AMPA", arrive: ["¡Soy la presidenta del AMPA y esto lo voy a llevar a la asamblea!", "¡Con todos mis respetos, pero el AMPA no va a consentir este parte!", "¡Tengo a 200 padres en un grupo de WhatsApp y todos están indignados!"] },
  { t: "abogada", arrive: ["Mi abogada tiene un borrador de recurso. Pero quiero oírlo de su boca.", "Vengo acompañada de mi letrado… que está en el coche. Hablemos.", "Cito textualmente el artículo 3 del reglamento… que acabo de inventarme."] },
  { t: "abuela", arrive: ["¡Vengo yo porque mi hija trabaja, pero la abuela no se calla!", "¡Hijo mío, que a mi nieto le habéis puesto un parte y se me ha subido la tensión!", "¡Y no me cambie de tema que yo crié a seis hijos!"] },
  { t: "influencer", arrive: ["Vengo con mi live encendido, ¡saluden a mis seguidores!", "Esto va a ser trending en cuanto lo cuente.", "¡Hola, familia! Hoy toca hablar de injusticias escolares."] },
  { t: "madre llorona", arrive: ["*sollozos* Mi niño es un ángel… *sollozos*", "(entra llorando con un paquete de pañuelos) Usted no sabe lo que sufro.", "¡Ay, mi niño, mi niño! ¿Cómo han podido?"] },
  { t: "madre cotilla", arrive: ["Me lo ha contado la vecina, que se lo dijo la peluquera, que lo vio en el grupo…", "Vengo a que me confirmen lo que ya sabe todo el barrio.", "A mí me han llegado cosas, ¿eh? Y no buenas para ustedes."] },
  { t: "madre cansada", arrive: ["Vengo del turno de noche y tengo cinco minutos. Que sea rápido.", "Perdone la facha. Salgo de trabajar y me vengo directa.", "He pedido el día libre para esto. Más vale que merezca la pena."] },
  { t: "madre con tupper", arrive: ["He traído un tupper de croquetas por si esto se alarga.", "Antes de nada: ¿han comido? Tengo lentejas.", "Vengo a razonar con el estómago lleno, ¿quiere croqueta?"] },
  { t: "madre gritona", arrive: ["¡¡¡QUE ABRAN LA PUERTA, QUE ESTO SE ARREGLA HOY!!!", "¡NO ME HAGA HABLAR, QUE ME CONOCE TODO EL PUEBLO!", "¡¡DÓNDE ESTÁ EL QUE FIRMÓ ESTO!!"] },
  { t: "madre sargento", arrive: ["Firmes. Aquí se viene a hablar con razones y con papeles.", "Traigo tres folios por las dos caras. Siéntese.", "Hay cosas que en este centro no se han hecho bien. Empecemos."] }
];
MOM_ARRIVE.push("¡Buenos días! ¿Tiene un hueco? Porque lo que voy a decir va para largo.", "No he venido a pelear. He venido a ganar.", "¡Me han dicho que aquí se firman los partes! ¡Pues a firmar mi queja!", "¡Que sepan que a mi {niño} lo quiero mucho y por eso vengo!", "Vengo a poner las cosas en su sitio.", "Pido la hoja de reclamaciones. ¡Y un café!", "Me han dicho que usted es el que manda. ¡Pues mande!", "¿Dónde firmo para que se retire eso del parte?");
// motivos nuevos (válidos y falsos) para que cada madre cuente algo distinto
MOM_REASONS.push(
  { valid: false, t: "¡Mi {niño} {n} dice que fue el compañero de al lado, que él solo miraba!", stu: "Vale, fui yo. El de al lado solo se rió. No quise decírselo a mi madre." },
  { valid: true, t: "¡Ese día {n} estaba con 38 de fiebre en casa, yo misma le puse el termómetro!", stu: "Es verdad, no fui al instituto ese día. Alguien ha escrito mal el nombre." },
  { valid: false, t: "¡Eso lo hacen todos en tercero y a {n} lo han señalado porque le tienen envidia!", stu: "No es envidia, lo hice. Pero es que los demás también… y vale, no cuela." },
  { valid: true, t: "¡{n} estaba en la enfermería a esa hora, pregunte a la enfermera!", stu: "Sí, me dolía la tripa y estuve en enfermería. Ni me enteré de lo que pasó." },
  { valid: false, t: "¡Mi {hijo} no sabe hacer esas cosas, si no sabe ni atarse los cordones!", stu: "Vale, sí sé atarme los cordones. Y sí, lo hice. Perdón." },
  { valid: false, t: "¡Seguro que fue por culpa de ese profesor que va siempre con mala cara!", stu: "El profe no tiene nada que ver. Fui yo, y su cara es la de siempre." },
  { valid: true, t: "¡{n} tiene la prueba del DNI y no estaba ni en la ciudad!", stu: "Estaba de excursión con el equipo. El parte es de otro {n}, de otro curso." },
  { valid: false, t: "¡Es que el niño ha heredado el carácter de su padre y yo qué quiere que haga!", stu: "Mi padre no tiene que ver. Lo hice yo solo, y lo siento." },
  { valid: false, t: "¡En mi época esto se arreglaba con una colleja y no con un parte!", stu: "Mi madre dice que antes era peor. Pero lo hice, y lo sé." },
  { valid: true, t: "¡{n} estaba haciendo el examen de recuperación con el jefe de departamento!", stu: "Pregunte al jefe de departamento. Estaba con él toda la hora, ni salí del aula." },
  { valid: false, t: "¡Mi {hijo} lo hizo para defender a un amigo, eso es lealtad, no maldad!", stu: "Sí, defendí a un amigo, pero me pasé tres pueblos. Reconozco que lo hice mal." },
  { valid: false, t: "¡Es que los móviles los prohíben en clase y es un derecho fundamental!", stu: "Lo tenía en la mano en clase. No es derecho fundamental, es que me aburría." },
  { valid: true, t: "¡{n} se cambió de grupo hace dos semanas y el parte lo pone en el grupo antiguo!", stu: "Es cierto: ya no estoy en ese grupo desde hace dos semanas. No era yo." },
  { valid: false, t: "¡Mi {niño} no puede tener un parte, que le toca ser delegado la semana que viene!", stu: "Lo de delegado era broma. Lo del parte no, lo hice yo." },
  { valid: false, t: "¡Se lo ha inventado el profesor para quedar bien con la inspección!", stu: "No se lo ha inventado. Me pillaron con las manos en la masa. Con todo." },
  { valid: true, t: "¡{n} tiene un certificado médico: tiene prohibido hacer ese ejercicio!", stu: "Es verdad, tengo un justificante de la doctora. Lo dejé en el cajón y se les olvidó." },
  { valid: false, t: "¡Yo he visto el vídeo y mi {hijo} ni sale! (se ve clarísimo que sale)", stu: "Sí salgo en el vídeo. Es un vídeo de cuatro segundos y se me ve entero." },
  { valid: false, t: "¡Esto es culpa de las pantallas, de los videojuegos y del reguetón!", stu: "Lo hice yo, no el reguetón. Aunque el reguetón me dio la idea, la verdad." }
);
// resultados de la decisión: distintos cada vez
const MOM_RES = {
  ckeep: ["«Pues vaya… está bien, me callo.»", "«Mmm. Tiene usted razón. Ay, este niño…»", "«Vale. En casa le voy a quitar la consola. Dos semanas. Tres.»", "«Entiendo. Disculpe las formas, vengo nerviosa.»", "«Mejor me callo, que me estoy pasando. Gracias por escucharme.»", "«Tiene razón. Ya me lo temía. Le pido disculpas por el jaleo.»"],
  crel: ["«¡Gracias, gracias! ¡Es usted un santo!»", "«Sabía que se haría justicia. Gracias.»", "«¡Qué alivio! Le voy a traer unas croquetas.»", "«Por fin alguien que escucha. ¡Mil gracias!»", "«Se lo agradezco de corazón. Ya me quedo más tranquila.»", "«¡Lo sabía! Voy a ponerle una vela a la Virgen por usted.»"],
  wkeep: ["«¡Esto va a la inspección educativa! ¡Me voy a quejar al presidente!»", "«¡Qué injusticia! ¡Me lo voy a pensar mucho!»", "«¡Mi abogado oirá hablar de esto! ¡Y mi cuñado, que es concejal!»", "«¡Lo voy a subir a todas las redes! ¡Verá usted!»", "«¡Se va a enterar toda la comunidad educativa!»", "«¡Hoja de reclamaciones! ¡Y otra para mi marido!»"],
  wrel: ["«Muy amable… (y ahora a por la tarta que le prometí a mi hijo…)»", "«Gracias. (Me ha creído, ¡qué ingenua gente!)»", "«Qué bien que me entienda. (Era mentira todo, jeje.)»", "«Se lo agradezco. (Y que no mire el móvil de mi hijo…)»", "«Perfecto. (Mi hijo lo hizo, pero ahora toca fingir.)»", "«Gracias, de verdad. (Hoy invito yo al cine.)»"]
};
// Jefatura: cada interrogatorio empieza y acaba de forma distinta
const JEF_OPEN = ["Pase, siéntese en la sillita. Dirección quiere saber si fue {el} alumn{o} {n} quien hizo lo que dice el parte.", "Buenas. Cierre la puerta. Tengo aquí un parte con su nombre y algunas preguntas.", "A ver, {n}. Sin dramas: ¿qué pasó exactamente en ese pasillo?", "Siéntese, que esto va para largo. Hay una madre ahí fuera con muy mala cara.", "Mire, esto es una conversación, no una condena. Todavía. ¿Qué pasó?", "Entre usted. Me han dicho que ha habido «un malentendido». Cuénteme el malentendido.", "{n}, mírame a los ojos. ¿Qué tienes que decir sobre lo del parte?", "Té o café no hay, pero sí hay una silla y un parte. Empiece cuando quiera."];
const JEF_CLOSE = ["Gracias. Ya puede volver a su clase. Dirección, usted decide.", "Muy bien, eso es todo. A clase. Dirección tiene la última palabra.", "Pues nada más. Que nadie diga que no se le escuchó. Dirección, a usted.", "Anotado. Puede irse. Dirección decidirá lo que corresponda.", "Ya hemos terminado. Cuidado con lo que dice en el pasillo. Dirección, a usted."];
const JEF_INFO = {
  ok: ["El alumno parece decir la verdad: su historia encaja con la de la madre.", "Declaración coherente. Lo que cuenta cuadra con lo que dice la madre.", "No hay contradicciones en lo que dice. Esta vez la madre parece tener razón.", "Los datos del alumno y la madre coinciden. Algo huele a error en el parte."],
  ko: ["El alumno ha confesado, aunque con matices. La madre exagera.", "El alumno lo reconoce todo. La versión de la madre no se sostiene.", "Confiesa y pide perdón. Lo de la madre es mucho ruido.", "Hay contradicciones claras: el alumno admite los hechos, la madre no cuenta toda la verdad."]
};
const JEFA_TITLES = ["Jefa de Estudios", "Jefa de Estudios Adjunta", "Orientadora", "Coordinadora de Convivencia", "Jefa de Estudios de la ESO"];
const DAD_NAMES = ["Paco", "Julián", "Andrés", "Ramón", "Toni", "Manolo", "Javier", "Rubén", "Chema", "Fermín", "Agustín", "Quique", "Lucas el del taller", "Don Ignacio", "Sergio", "Pepe «el Pescadero»"];
