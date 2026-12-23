# La Rueda del Saber

Trivial en español con multijugador por enlace (tableros, dado y casillas especiales) y nueve juegos de mesa y cartas, también por enlace.

- `index.html`: el juego y las preguntas.
- `multi.js`, `multi.css`: tablero, reglas y salas. La página de quien crea la sala lleva la partida.
- `juegos-reglas.js`: reglas de los juegos de mesa. `juegos.js`, `juegos.css`: inicio, salas y tableros de esos juegos.
- `net.js`: conexión entre jugadores mediante los servidores MQTT públicos de EMQX y HiveMQ. Solo viajan apodos y jugadas.
- `mqtt.min.js`: MQTT.js 5.18.0 (licencia MIT).
- `img/`: imágenes de Wikimedia Commons; cada una lleva su autor y licencia dentro del juego.
