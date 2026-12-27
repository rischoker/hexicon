# Hexicon — mapa del proyecto

Juego de Leonardo (Teacher Leo, GitHub `rischoker`). Háblale en **español**, claro y breve; los textos del juego van en inglés. Es visual: muéstrale capturas. El mapa de todo el arcade está en `rischoker/arcaderender` (CLAUDE.md).

## Decisiones suyas (no cambiarlas sin preguntar)
- 6 héroes personalizables; las **armas no cambian** y deben reconocerse: arco, antorcha, gancho, martillo, escudo, campana.
- Acabado tipo figura de **PVC**; cuerpo cabezón, brazos cortos; ojos de color sólido sin brillo; pestañas negras redondeadas; cejas y boca dibujadas, sin relieve; pelo por mechones definidos.
- Salas grandes, que se sientan a explorar. Mecánicas variadas, no "elige la respuesta". Le encantan los reflejos.
- Recuerda a los clásicos del género **sin copiar** ningún personaje, objeto ni nombre de otros juegos.

## Archivos (`public/`, módulos ES sin compilar, todo por código: no hay modelos ni audios)
| Archivo | Qué es |
|---|---|
| `main.js` | creador de héroes, lobby y botones de los calabozos |
| `net.js` | la sala vista desde la pantalla grande: quién está, palancas, QR ampliable, mensajes a cada celular |
| `phone.html` | el celular entero en un archivo. **JavaScript ES5 a propósito** (celulares viejos), sin 3D; ~10 KB comprimido |
| `../rooms.js` | salas en el servidor (Socket.IO): solo pasa mensajes y recuerda quién es quién |
| `dungeon.js` | motor: salas, movimiento, enemigos, armas, compañeros, cámara, HUD. `start(party, mine, exit, {dun})` |
| `dmap.js` | mapas y textos del calabozo 1 |
| `dun2.js`, `kraken.js` | calabozo 2: mapas, textos, criaturas, lógica de salas y jefe. **Modelo para un calabozo 3** |
| `clay.js`, `toy.js`, `bake.js` | escultura (funciones de distancia → malla) y material PVC; se esculpe en workers |
| `zoo.js`, `zoo2.js` | criaturas y objetos de cada calabozo |
| `heroes.js`, `gear.js`, `models.js`, `props.js`, `dprops.js`, `voxels.js` | datos de héroes, armas, objetos y paredes |
| `engine.js`, `fx.js` | luz, sombras, piso con espejo, bloom, efectos |
| `sound.js`, `synth.js`, `sfx.js`, `music.js` | mezcla, efectos y música por zona (compases de 16) |

Partidas en `localStorage`: `hexicon-dungeon-1` y `hexicon-dungeon-2`.

## Varias personas (celulares)
- El juego corre **solo en la pantalla grande**. `dungeon.js` recibe `net` (de `net.js`): `hu(h)` dice si a ese héroe lo mueve una persona, `hums()` son todas, `me` es solo el héroe que siguen la cámara y los del computador. Al programar una sala nueva usa `K.hums()`, `K.any(f)`, `K.hu(h)`, nunca `K.me` para saber quién actuó.
- Rutas abiertas (sin llave): `/play`, `/j/<código>`, `/qr.svg`, `/socket.io`, archivos. La llave solo protege `/`, `/index.html` y `/v/*/index.html`.
- Reconexión: el celular guarda su `pid` y vuelve a su héroe; si deja de hablar 6 s lo mueve el computador; a los 60 s otra persona puede tomar ese héroe. Si se recarga la pantalla grande (o se reinicia el servidor) la sala vuelve con el mismo código.
- Puertas en grupo: todos juntos pasan ya; la mayoría, a los 5 s; la mitad, a los 8 s. No cuentan los petrificados, desconectados ni quien lleva 15 s quieto.
- Cámara: se abre hasta 1,45; quien queda fuera ve su placa en el borde y a los 5 s vuelve en una burbuja.
- Al final, la pizarra muestra lo del grupo y cada celular lo suyo en privado (`tally`, `tips`).
- Partidas en grupo guardadas aparte: `hexicon-dungeon-N-party`.

## Rendimiento (dic 2026)
- El peso está en la tarjeta gráfica, no en el procesador (<1 ms de lógica y ~5 ms de órdenes de dibujo por cuadro).
- **Formas guardadas:** `disk` en `toy.js` guarda lo esculpido en IndexedDB (`hexicon-shapes`, ~30 MB). La primera visita esculpe; las siguientes abren casi al instante. Cada deploy cambia la huella y borra lo viejo, así que conviene no publicar justo antes de una clase.
- **Calidad automática:** `lower()` en `dungeon.js` baja por pasos (1: sombras y reflejos por turnos y suavizado 2x; 2: sin suavizado; 3-4: menos resolución; 5: sin bloom; 6: sin reflejos). El nivel se recuerda 7 días en `hexicon-quality`.
- **Telón:** `curtain()` prepara los efectos antes de mostrar el calabozo. Un efecto nuevo con shader propio debe sumarse ahí.

## Render
- Servicio `hexicon-game` (srv-dcobgh7lk1mc73ecs6e0, plan free, **Virginia**, más cerca de Colombia que Oregon: menos retraso en los celulares): https://hexicon-game.onrender.com · autodeploy desde `main`. Salud: `/healthz`. Los archivos van en `/v/<huella>/` y se guardan un año en el navegador; no hay que subir números de versión a mano.
- El primer servicio, `hexicon` (srv-dco98lkipgvc73englmg, Oregon, hexicon-kfyn.onrender.com), quedó de respaldo; Leo decide si se suspende.
- Id en el hub: `hexicon`. `ARCADE_PASS_SECRET` va en Render → Environment, nunca aquí.

## Probar (`tools/qa/`)
Playwright con Chromium sin GPU. Servir `public/` en el puerto 8123 (`python3 -m http.server 8123 -d public`) y desde `tools/qa`:
- `python3 shot.py d8.py` recorre el calabozo 1 entero con un bot y `python3 shot.py d2.py` el 2. Deben terminar en `done true` sin `ERR`.
- `t_toy.html` + `opts.py` dibujan modelos sueltos (copiar `t_toy.html` a `public/` solo mientras se prueba; no subirlo).
- Con `?test` en la dirección, `window.T` y el objeto que devuelve `start` permiten manejar el juego desde la consola.

- Celulares: `node tools/qa/rooms.test.js <url>` (salas), `lobby.py` y `e2e.py` (páginas móviles de verdad contra el servidor), y `python3 party.py 6` genera `d8p.py`/`d2p.py`: los dos calabozos completos con 6 personas simuladas (también 1 y 3).

## Pendiente
- Sin probar con aparatos reales: PC de la academia, iPhone, red de la academia.
