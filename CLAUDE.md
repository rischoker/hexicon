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
| `main.js` | creador de héroes y botones de los calabozos |
| `dungeon.js` | motor: salas, movimiento, enemigos, armas, compañeros, cámara, HUD. `start(party, mine, exit, {dun})` |
| `dmap.js` | mapas y textos del calabozo 1 |
| `dun2.js`, `kraken.js` | calabozo 2: mapas, textos, criaturas, lógica de salas y jefe. **Modelo para un calabozo 3** |
| `clay.js`, `toy.js`, `bake.js` | escultura (funciones de distancia → malla) y material PVC; se esculpe en workers |
| `zoo.js`, `zoo2.js` | criaturas y objetos de cada calabozo |
| `heroes.js`, `gear.js`, `models.js`, `props.js`, `dprops.js`, `voxels.js` | datos de héroes, armas, objetos y paredes |
| `engine.js`, `fx.js` | luz, sombras, piso con espejo, bloom, efectos |
| `sound.js`, `synth.js`, `sfx.js`, `music.js` | mezcla, efectos y música por zona (compases de 16) |

Partidas en `localStorage`: `hexicon-dungeon-1` y `hexicon-dungeon-2`.

## Render
- Servicio `hexicon` (srv-dco98lkipgvc73englmg, plan free, Oregon): https://hexicon-kfyn.onrender.com · autodeploy desde `main`. Salud: `/healthz`. Los archivos van en `/v/<huella>/` y se guardan un año en el navegador; no hay que subir números de versión a mano.
- Id en el hub: `hexicon`. `ARCADE_PASS_SECRET` va en Render → Environment, nunca aquí.

## Probar (`tools/qa/`)
Playwright con Chromium sin GPU. Servir `public/` en el puerto 8123 (`python3 -m http.server 8123 -d public`) y desde `tools/qa`:
- `python3 shot.py d8.py` recorre el calabozo 1 entero con un bot y `python3 shot.py d2.py` el 2. Deben terminar en `done true` sin `ERR`.
- `t_toy.html` + `opts.py` dibujan modelos sueltos (copiar `t_toy.html` a `public/` solo mientras se prueba; no subirlo).
- Con `?test` en la dirección, `window.T` y el objeto que devuelve `start` permiten manejar el juego desde la consola.

## Pendiente
- Celulares como control y salas por QR (hoy solo juega una persona y el resto son del computador).
- Sin probar: PC de la academia, iPhone, red de la academia.
