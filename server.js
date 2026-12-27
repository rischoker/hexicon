// Hexicon — servidor: sirve la página y conecta la pantalla grande con los celulares (salas en rooms.js).
const express = require('express');
const compression = require('compression');
const crypto = require('crypto');
const http = require('http');
const path = require('path');
const fs = require('fs');
const QRCode = require('qrcode');

const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');
const app = express();
app.disable('x-powered-by');

app.get('/healthz', (_, res) => res.set('Cache-Control', 'no-store').send('ok'));   // el hub lo despierta con esto, sin bajar el juego
// Llave del Rischoker Arcade: la pantalla del profe solo abre con el pase que da el hub. Celulares (/play, /j/<código>) y archivos quedan abiertos.
app.use(require('./arcade-pass')({ game: 'hexicon', isTeacher: p => ['/', '/index.html'].includes(p) || /^\/v\/[^/]*\/(index\.html)?$/.test(p) }));
app.use(compression());

// Archivos con versión: /v/<huella>/… El navegador los guarda un año y no los vuelve a pedir (cuida los 5 GB de Render);
// cuando algo cambia, cambia la huella y se baja lo nuevo.
const SIO = path.join(path.dirname(require.resolve('socket.io-client/package.json')), 'dist', 'socket.io.min.js');
const VERSION = (() => {
  const h = crypto.createHash('sha1').update(fs.readFileSync(SIO));
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1)).forEach(e => { const f = path.join(d, e.name); e.isDirectory() ? walk(f) : h.update(e.name).update(fs.readFileSync(f)); });
  walk(PUB);
  return h.digest('hex').slice(0, 10);
})();
const ROOT = '/v/' + VERSION;
const page = f => { const html = fs.readFileSync(path.join(PUB, f), 'utf8').replace('src="main.js"', `src="${ROOT}/main.js"`).replace(/url\(fonts\//g, `url(${ROOT}/fonts/`).replace(/%ROOT%/g, ROOT); return (_, res) => res.set('Cache-Control', 'no-cache').type('html').send(html); };
app.get(['/', '/index.html'], page('index.html'));
app.get(['/play', '/phone.html'], page('phone.html'));
app.get('/j/:code', (req, res) => res.redirect('/play?c=' + encodeURIComponent(String(req.params.code).slice(0, 4).toUpperCase())));
app.get('/qr.svg', async (req, res) => {
  const t = String(req.query.t || '').slice(0, 200);
  if (!/^https?:\/\/[\w.:-]+\/j\/[A-Z]{4}$/.test(t)) return res.status(400).end();   // solo enlaces de sala
  res.set('Cache-Control', 'public, max-age=86400').type('image/svg+xml').send(await QRCode.toString(t, { type: 'svg', margin: 2, errorCorrectionLevel: 'M', color: { dark: '#0b2a2dff', light: '#ffffffff' } }));
});
app.get(ROOT + '/socket.io.js', (_, res) => res.set('Cache-Control', 'public, max-age=31536000, immutable').sendFile(SIO));
app.use(ROOT, express.static(PUB, { maxAge: '365d', immutable: true, index: false }));
app.get('/v/:old/socket.io.js', (_, res) => res.sendFile(SIO));
app.use('/v/:old', express.static(PUB, { maxAge: 0, index: false }));   // pestañas abiertas desde antes de una actualización

const server = http.createServer(app);
require('./rooms')(server);
server.listen(PORT, () => console.log(`Hexicon en http://localhost:${PORT} · versión ${VERSION}`));
