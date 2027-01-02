# La Rueda del Saber

Trivial en español con multijugador por enlace (tableros, dado y casillas especiales) y treinta y ocho juegos de mesa, de cartas y de grupo, también por enlace.

- `index.html`: el juego y las preguntas.
- `multi.js`, `multi.css`: tablero, reglas y salas. La página de quien crea la sala lleva la partida.
- `cartas-reglas.js`, `cartas.js`: reglas y mesas de los juegos de baraja (brisca, tute, mus, chinchón, escoba, cinquillo, mentiroso, burro, siete y media, blackjack y póker).
- `grupo.js`: reglas y pantallas de El pueblo duerme, El impostor y Palabras en clave.
- `cruce.js`, `dic.js`: Cruce de letras y su diccionario, derivado de github.com/lorenbrichter/Words (CC0).
- `unicornios.js`: Unicornios revueltos, juego de cartas con mazo propio.
- `burrada.js`: Menuda burrada, de completar frases con cartas propias y comodines para escribir.
- `garabato.js`: Garabato escacharrado, de escribir, dibujar y pasar el álbum, con quince modos.
- `mimica.js`: Mímica y dibujo, de adivinar palabras por los gestos o por el dibujo en directo. Contiene las palabras y usa el lienzo de `garabato.js`.
- `monstruos.js`: Monstrobits, piedra, papel o tijera con 70 monstruos de píxeles y 3, 6 o 10 elementos.
- `isla.js`: Isla nueva, de colonizar una isla de hexágonos.
- `linea.js`: La línea del arte, de ordenar obras de arte por fecha, a solas o entre varios. Contiene también las reglas y la pantalla que comparte con las dos siguientes.
- `linea-historia.js`: La línea de la historia, 208 cartas de historia, literatura y filosofía para ordenar por fecha.
- `linea-musica.js`: La línea de la música, canciones de todos los estilos para ordenar por año oyendo 10 segundos. Las grabaciones libres están en `audio/`, con su crédito dentro del juego; las demás se oyen desde Apple con sus fragmentos de muestra, sin guardar copia.
- `audio/`: fragmentos de 10 segundos de grabaciones libres de Wikimedia Commons.
- `juegos-reglas.js`: reglas de los juegos de mesa. `juegos.js`, `juegos.css`: inicio, salas y tableros de esos juegos.
- `fiesta.js`, `fiesta-minis.js`, `fiesta3d.js`, `fiesta-minis3d.js`: El Fiestón, tablero en 3D con coronas y 31 minijuegos.
- `fiesta-vivo.js`: rivales en directo y jugarretas durante los minijuegos.
- `olimpia.js`, `olimpia-pruebas.js`: Juegos Olímpicos, torneo por rondas con 25 pruebas en 3D. Usa el escenario y las jugarretas de El Fiestón.
- `three-r188.js`: partes de three.js r188 (licencia MIT) que usan El Fiestón y Juegos Olímpicos. Se carga solo al abrir uno de ellos.
- `net.js`: conexión entre jugadores mediante los servidores MQTT públicos de EMQX y HiveMQ. Solo viajan apodos, jugadas y los dibujos y frases de cada partida.
- `mqtt.min.js`: MQTT.js 5.18.0 (licencia MIT).
- `img/`: imágenes de Wikimedia Commons; cada una lleva su autor y licencia dentro del juego.
