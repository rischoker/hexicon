// Hexicon — servidor: solo sirve la página (el juego entero corre en el navegador, sin salas ni base de datos).
const express = require('express');
const compression = require('compression');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');
const app = express();
app.disable('x-powered-by');

app.get('/healthz', (_, res) => res.set('Cache-Control', 'no-store').send('ok'));   // el hub lo despierta con esto, sin bajar el juego
// Llave del Rischoker Arcade: la pantalla del juego solo abre con el pase que da el hub.
app.use(require('./arcade-pass')({ game: 'hexicon', isTeacher: p => ['/', '/index.html'].includes(p) || /^\/v\/[^/]*\/(index\.html)?$/.test(p) }));
app.use(compression());

// Archivos con versión: /v/<huella>/… El navegador los guarda un año y no los vuelve a pedir (cuida los 5 GB de Render);
// cuando algo cambia, cambia la huella y se baja lo nuevo.
const VERSION = (() => {
  const h = crypto.createHash('sha1');
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach(e => { const f = path.join(d, e.name); e.isDirectory() ? walk(f) : h.update(e.name).update(fs.readFileSync(f)); });
  walk(PUB);
  return h.digest('hex').slice(0, 10);
})();
const ROOT = '/v/' + VERSION;
const html = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8').replace('src="main.js"', `src="${ROOT}/main.js"`).replace(/url\(fonts\//g, `url(${ROOT}/fonts/`);
app.get(['/', '/index.html'], (_, res) => res.set('Cache-Control', 'no-cache').type('html').send(html));
app.use(ROOT, express.static(PUB, { maxAge: '365d', immutable: true, index: false }));
app.use('/v/:old', express.static(PUB, { maxAge: 0, index: false }));   // pestañas abiertas desde antes de una actualización

app.listen(PORT, () => console.log(`Hexicon en http://localhost:${PORT} · versión ${VERSION}`));
