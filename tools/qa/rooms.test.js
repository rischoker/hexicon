// Prueba del servidor de salas con celulares simulados: node tools/qa/rooms.test.js [url]
const { io } = require('socket.io-client'), assert = require('assert');
const URL = process.argv[2] || 'http://localhost:8130', wait = ms => new Promise(r => setTimeout(r, ms));
const con = () => new Promise(ok => { const s = io(URL, { forceNew: true, reconnection: false }); s.got = {}; s.onAny((e, ...a) => { s.got[e] = a; (s.all ??= []).push([e, a]); }); s.on('connect', () => ok(s)); });
const ask = (s, e, ...a) => new Promise(ok => s.emit(e, ...a, ok));
(async () => {
  const H = await con(), heroes = [0, 1, 2, 3, 4, 5].map(i => ({ name: 'H' + i, look: { hair: 'Short', c1: '#ff0000', bad: 'x', hat: '<b>' } }));
  const room = await ask(H, 'host', { heroes, phase: 'lobby' }); assert(/^[A-Z]{4}$/.test(room.code));
  assert.equal((await ask(await con(), 'join', { code: 'QQQQ', name: 'x' })).err, 'room');
  const P = []; for (let i = 0; i < 6; i++) { const s = await con(), a = await ask(s, 'join', { code: room.code.toLowerCase(), name: '<Ana ' + i + '>' }); s.pid = a.pid; P.push(s); assert((await ask(s, 'take', i)).ok); }
  await wait(80); assert.equal(H.got.roster[0].length, 6); assert.equal(H.got.roster[0][2].name, 'Ana 2'); assert.equal(H.got.roster[0][2].pid, undefined);
  assert.equal(P[0].got.room[0].heroes[3].by, 'Ana 3'); assert.equal(P[0].got.room[0].look.bad, undefined); assert.equal(P[0].got.room[0].look.hat, undefined);
  assert.equal((await ask(P[0], 'take', 4)).err, 'taken');
  const X = await con(); await ask(X, 'join', { code: room.code, name: 'Late' }); assert.equal((await ask(X, 'take', 4)).err, 'taken');
  P[1].emit('look', { hair: 'Afro', c1: '#00ff00' }); await wait(50); assert.deepEqual(H.got.look, [1, { hair: 'Afro', c1: '#00ff00' }]);
  P[2].emit('m', [100, -300]); await wait(50); assert.deepEqual(H.got.m[0], [2, 100, -100]); P[2].emit('b', 0); await wait(50); assert.deepEqual(H.got.b, [2, 0]);
  H.emit('phase', 'play'); H.emit('st', 3, { hp: 2, ask: 1 }); H.emit('st', 3, { call: 'hey' }); H.emit('all', { txt: ['Read'] }); await wait(60); assert.equal(P[3].got.st[0].txt[0], 'Read'); assert(!P[0].all.some(([e, a]) => e === 'st' && a[0].hp));
  // se cae y vuelve al mismo héroe con su estado
  P[3].disconnect(); await wait(60); assert.equal(H.got.roster[0].find(p => p.slot === 3).on, false);
  const B = await con(), b = await ask(B, 'join', { code: room.code, name: 'Ana 3', pid: P[3].pid }); assert(b.back); await wait(60); assert.equal(B.got.room[0].slot, 3); const st = Object.assign({}, ...B.all.filter(([e]) => e === 'st').map(([, a]) => a[0])); assert.equal(st.hp, 2); assert.equal(st.call, undefined); assert.equal(st.txt[0], 'Read');
  // la misma persona en otra pestaña manda sobre la anterior
  const B2 = await con(); await ask(B2, 'join', { code: room.code, name: 'Ana 3', pid: P[3].pid }); await wait(60); assert.deepEqual(B.got.bye, ['moved']);
  // sacar a alguien deja libre su héroe, y alguien entra tarde
  H.emit('kick', H.got.roster[0].find(p => p.slot === 4).id); await wait(60); assert.deepEqual(P[4].got.bye, ['kick']); assert((await ask(X, 'take', 4)).ok);
  // recarga de la pantalla grande: misma sala, misma gente
  const keep = H.got.keep[0]; H.disconnect(); await wait(60); assert.equal(P[0].got.room[0].up, false);
  const H2 = await con(), r2 = await ask(H2, 'host', { code: room.code, key: room.key, heroes, roster: keep, phase: 'play' }); assert.equal(r2.code, room.code); await wait(60); assert.equal(P[0].got.room[0].up, true); assert.equal(H2.got.roster[0].filter(p => p.on).length, 6);
  // otra pantalla no puede robar la sala; un servidor reiniciado la recupera
  const H3 = await con(); assert.notEqual((await ask(H3, 'host', { code: room.code, key: 'x'.repeat(20), heroes })).code, room.code);
  H2.emit('close'); await wait(60); assert.deepEqual(P[0].got.bye, ['end']); const H4 = await con(), r4 = await ask(H4, 'host', { code: room.code, key: room.key, heroes, roster: keep }); assert.equal(r4.code, room.code);
  const A = await con(); assert((await ask(A, 'join', { code: room.code, name: 'Ana 0', pid: P[0].pid })).back); await wait(60); assert.equal(A.got.room[0].slot, 0);
  let n = 0; H4.on('m', () => n++); for (let i = 0; i < 400; i++) A.emit('m', [i % 100, 5]); await wait(300); assert(n <= 70, 'límite ' + n);
  console.log('salas: todo bien'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
