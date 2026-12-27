// Salas de Hexicon. El juego corre en la pantalla grande; aquí solo se sabe quién está, con qué héroe, y se pasan los mensajes.
// Pantalla: host {code?,key?,roster?}  ·  Celular: join {code,pid,name}. Todo lo que llega se limpia antes de reenviarse.
const crypto = require('crypto');
const { Server } = require('socket.io');
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const GRACE = 60e3;          // un héroe sin conexión se puede volver a tomar después de este tiempo
const EMPTY = 45 * 60e3;     // una sala sin pantalla se borra
const id = n => crypto.randomBytes(n).toString('base64url');
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
const int = (v, a, b) => { v = Math.round(+v); return v >= a && v <= b ? v : v > b ? b : a; };

module.exports = function rooms(server, log = console.log) {
  const io = new Server(server, { serveClient: false, perMessageDeflate: false, httpCompression: true, pingInterval: 8000, pingTimeout: 9000, maxHttpBufferSize: 2e5, cors: { origin: false } });
  const R = new Map();
  const code4 = () => { for (;;) { let c = ''; for (let i = 0; i < 4; i++) c += LETTERS[crypto.randomInt(LETTERS.length)]; if (!R.has(c)) return c; } };
  const list = r => [...r.pl.values()].map(p => ({ slot: p.slot, id: p.id, name: p.name, on: !!p.sock && !p.mute, ready: p.ready, ms: p.ms, ua: p.ua }));
  const heroes = r => r.heroes.map((h, i) => { const p = [...r.pl.values()].find(p => p.slot === i); return { ...h, by: p ? p.name : null, off: !!p && !p.sock && Date.now() - p.seen > GRACE }; });
  const tell = r => { r.host && r.host.emit('roster', list(r)); for (const p of r.pl.values()) p.sock && p.sock.emit('room', view(r, p)); };
  const view = (r, p) => ({ phase: r.phase, up: !!r.host, slot: p.slot, name: p.name, ready: p.ready, heroes: heroes(r), look: p.slot >= 0 ? r.heroes[p.slot].look : null });
  const count = r => [...r.pl.values()].filter(p => p.sock).length;
  const free = (r, i, me) => { const p = [...r.pl.values()].find(p => p.slot === i && p !== me); if (!p) return true; if (!p.sock && Date.now() - p.seen > GRACE) { r.pl.delete(p.pid); return true; } return false; };
  const drop = (r, p, why) => { p.sock && (p.sock.emit('bye', why), p.sock.data = {}); r.pl.delete(p.pid); tell(r); };

  io.on('connection', s => {
    s.data = {}; let n = 0, t0 = Date.now();
    const ua = str(s.handshake.headers['user-agent'], 200), phone = /iPhone|iPad/.test(ua) ? 'iPhone' : /Android ([\d.]+)/.test(ua) ? 'Android ' + RegExp.$1 : 'PC';
    s.use((_, next) => { const now = Date.now(); if (now - t0 > 1000) { t0 = now; n = 0; } if (++n <= 70) { const p = me(); if (p) { p.heard = now; if (p.mute) { p.mute = false; tell(room()); } } next(); } });   // un celular loco no tumba la sala
    const room = () => R.get(s.data.code), me = () => { const r = room(); return r && r.pl.get(s.data.pid); }, isHost = () => { const r = room(); return r && r.host === s ? r : null; };
    const on = (e, f) => s.on(e, (...a) => { try { f(...a); } catch (x) { log('[sala]', e, x.message); } });
    const ok = (cb, v) => typeof cb === 'function' && cb(v);

    /* ---------- pantalla grande ---------- */
    on('host', (d, cb) => { d = d || {}; let r = R.get(str(d.code, 4));
      if (r && r.key !== d.key) r = null;
      if (!r) { const old = /^[A-Z]{4}$/.test(d.code || '') && !R.has(d.code) && /^[\w-]{16,40}$/.test(d.key || '');   // el servidor se reinició: la pantalla trae la sala de vuelta
        r = { code: old ? d.code : code4(), key: old ? d.key : id(15), host: null, pl: new Map(), phase: 'lobby', heroes: [], pics: [], last: {}, gone: 0 };
        for (const p of old && Array.isArray(d.roster) ? d.roster.slice(0, 6) : []) if (/^[\w-]{8,40}$/.test(p.pid || '')) r.pl.set(p.pid, { pid: p.pid, id: id(5), name: str(p.name, 12), slot: int(p.slot, -1, 5), ready: !!p.ready, sock: null, seen: Date.now(), ms: 0, ua: '' });
        R.set(r.code, r); }
      if (r.host && r.host !== s) { r.host.emit('taken'); r.host.data = {}; }
      r.host = s; r.gone = 0; s.data = { code: r.code, host: 1 };
      r.heroes = Array.from({ length: 6 }, (_, i) => { const h = (Array.isArray(d.heroes) && d.heroes[i]) || {}; return { name: str(h.name, 12), look: look(h.look) }; });
      r.phase = d.phase === 'play' ? 'play' : 'lobby'; ok(cb, { code: r.code, key: r.key }); tell(r); keep(r); });
    /* la pantalla guarda quién es quién por si el servidor se reinicia */
    const keep = r => r.host && r.host.emit('keep', [...r.pl.values()].map(p => ({ pid: p.pid, name: p.name, slot: p.slot, ready: p.ready })));
    on('phase', v => { const r = isHost(); if (!r) return; r.phase = v === 'play' ? 'play' : 'lobby'; r.last = {}; r.lastAll = {}; tell(r); });
    on('looks', a => { const r = isHost(); if (!r || !Array.isArray(a)) return; r.heroes = r.heroes.map((h, i) => ({ name: str(a[i] && a[i].name, 12) || h.name, look: look(a[i] && a[i].look) })); tell(r); });
    on('pic', (i, u) => { const r = isHost(); i = int(i, 0, 5); if (!r || typeof u !== 'string' || u.length > 4e4 || !u.startsWith('data:image/')) return; r.pics[i] = u; for (const p of r.pl.values()) p.sock && (p.slot === i || p.slot < 0) && p.sock.emit('pic', i, u); });
    on('st', (i, v) => { const r = isHost(); if (!r || !v || typeof v !== 'object') return; i = int(i, 0, 5); const { call, ...k } = v; r.last[i] = { ...r.last[i], ...k }; for (const p of r.pl.values()) if (p.slot === i && p.sock) p.sock.emit('st', v); });
    on('all', v => { const r = isHost(); if (!r || !v) return; r.lastAll = { ...r.lastAll, ...v }; for (const p of r.pl.values()) p.sock && p.sock.emit('st', v); });
    on('kick', k => { const r = isHost(); if (!r) return; const p = [...r.pl.values()].find(p => p.id === k); if (p) { drop(r, p, 'kick'); keep(r); } });
    on('close', () => { const r = isHost(); if (!r) return; for (const p of r.pl.values()) p.sock && p.sock.emit('bye', 'end'); R.delete(r.code); s.data = {}; });

    /* ---------- celulares ---------- */
    on('join', (d, cb) => { d = d || {}; const r = R.get(str(d.code, 4).toUpperCase()); if (!r) return ok(cb, { err: 'room' });
      let p = /^[\w-]{8,40}$/.test(d.pid || '') ? r.pl.get(d.pid) : null; const back = !!p;
      if (!p) { if (r.pl.size >= 12) for (const k of [...r.pl.values()]) if (!k.sock && Date.now() - k.seen > GRACE) r.pl.delete(k.pid); if (r.pl.size >= 12) return ok(cb, { err: 'full' });
        p = { pid: /^[\w-]{16,40}$/.test(d.pid || '') ? d.pid : id(15), id: id(5), slot: -1, ready: false, ms: 0 }; r.pl.set(p.pid, p); }
      if (p.sock && p.sock !== s) { p.sock.emit('bye', 'moved'); p.sock.data = {}; }
      p.name = str(d.name, 12) || p.name || 'Player'; p.sock = s; p.mute = false; p.seen = p.heard = Date.now(); p.ua = phone; s.data = { code: r.code, pid: p.pid };
      ok(cb, { pid: p.pid, back }); log(`[sala ${r.code}] ${back ? 'vuelve' : 'entra'} ${phone} ${s.conn.transport.name}`);
      r.pics.forEach((u, i) => u && (p.slot < 0 || p.slot === i) && s.emit('pic', i, u)); if (r.phase === 'play') s.emit('st', { ...r.lastAll, ...(r.last[p.slot] || {}) }); tell(r); keep(r); });
    on('take', (i, cb) => { const r = room(), p = me(); if (!p) return; i = int(i, -1, 5); if (i >= 0 && !free(r, i, p)) return ok(cb, { err: 'taken' }); p.slot = i; p.ready = i >= 0 && r.phase === 'play'; ok(cb, { ok: 1 }); if (i >= 0) { r.pics[i] && s.emit('pic', i, r.pics[i]); if (r.phase === 'play') s.emit('st', { ...r.lastAll, ...(r.last[i] || {}) }); } else r.pics.forEach((u, k) => u && s.emit('pic', k, u)); tell(r); keep(r); });
    on('look', v => { const r = room(), p = me(); if (!p || p.slot < 0 || r.phase !== 'lobby') return; r.heroes[p.slot].look = look(v); r.host && r.host.emit('look', p.slot, r.heroes[p.slot].look); });
    on('ready', v => { const r = room(), p = me(); if (!p || p.slot < 0) return; p.ready = !!v; tell(r); keep(r); });
    on('m', a => { const r = room(), p = me(); if (!p || p.slot < 0 || !r.host || !Array.isArray(a)) return; const m = [p.slot, int(a[0], -100, 100), int(a[1], -100, 100)]; (m[1] || m[2] ? r.host.volatile : r.host).emit('m', m); });
    on('b', k => { const r = room(), p = me(); if (!p || p.slot < 0 || !r.host) return; r.host.emit('b', p.slot, int(k, 0, 3)); });
    on('p', (ms, cb) => { const p = me(); if (p) { const v = int(ms, 0, 9999), big = Math.abs(v - (p.ms || 0)) > 40; p.ms = v; const r = room(); if (big && r.host) r.host.emit('ms', p.slot, v); } ok(cb, 1); });
    on('leave', () => { const r = room(), p = me(); if (p) { r.pl.delete(p.pid); s.data = {}; tell(r); keep(r); } });

    s.on('disconnect', why => { const r = room(); if (!r) return; if (r.host === s) { r.host = null; r.gone = Date.now(); for (const p of r.pl.values()) p.sock && p.sock.emit('room', view(r, p)); return; }
      const p = me(); if (p && p.sock === s) { p.sock = null; p.seen = Date.now(); log(`[sala ${r.code}] se cae ${phone}: ${why}`); tell(r); } });
  });
  /* el aspecto de un héroe: solo palabras y colores conocidos por su forma, nunca texto libre */
  function look(v) { const o = {}; if (v && typeof v === 'object') for (const k of ['sex', 'skin', 'eye', 'eyes', 'hair', 'hairC', 'fit', 'c1', 'c2', 'c3', 'hat', 'hatC', 'face', 'faceC', 'back', 'backC', 'neck', 'neckC']) if (typeof v[k] === 'string' && /^(#[0-9a-f]{6}|[A-Za-z ]{1,16})$/.test(v[k])) o[k] = v[k]; return o; }
  /* un celular que deja de hablar 6 s (sin internet, pantalla bloqueada) pasa a la computadora sin esperar a que se cierre la conexión */
  setInterval(() => { for (const r of R.values()) { let c = 0; for (const p of r.pl.values()) if (p.sock && !p.mute && Date.now() - p.heard > 6000) p.mute = c = true; if (c) tell(r); } }, 1000).unref();
  setInterval(() => { for (const r of R.values()) if (!r.host && Date.now() - r.gone > EMPTY) { for (const p of r.pl.values()) p.sock && p.sock.emit('bye', 'end'); R.delete(r.code); } }, 60e3).unref();
  return { io, R, count };
};
