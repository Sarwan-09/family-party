import http from 'node:http';
import { WebSocketServer } from 'ws';
import { getCache } from '@vercel/functions';
import { JOIN, REMOTE, isHost, isGuest } from './_keys.js';

const cache = () => getCache({ namespace: 'party2' });
const read = async k => { try { return await cache().get(k); } catch { return null; } };
const write = async (k, v) => { try { await cache().set(k, v, { ttl: 3600 }); } catch {} };

// Every socket should share the TV's instance. Guests that land elsewhere are closed with 4002 so they retry; the cache bridges them meanwhile.
let host = null, loop = null, beat = 0, dirty = false;
const guests = new Set(), last = {}, saved = {}, pending = new Map(), seen = {};
const slot = Math.floor(Math.random() * 6), ME = Math.random().toString(36).slice(2);
let hostId = '', hostAt = 0;
const elsewhere = h => h && h.me !== ME && Date.now() - h.at < 10000;
const move = (ws, h) => { if (ws.tries < 8) ws.close(4002, 'move'); else if (ws.stay !== h.id) { if (ws.stay) ws.close(4002, 'move'); else ws.stay = h.id; } };
const up = () => host && host.readyState === 1;
const send = (ws, m) => ws.readyState === 1 && ws.send(m);
const all = m => { for (const g of guests) send(g, m); };

async function tick() {
  if (!guests.size && !host) { clearInterval(loop); loop = null; return; }
  beat++;
  if (up()) {
    for (const k of ['s', 'p']) if (last[k] && (saved[k] !== last[k] || beat % 600 === 0)) { saved[k] = last[k]; write(k, last[k]); }
    if (beat % 4 === 0) {
      const h = await read('home');
      if (h && h.id !== hostId && h.since > hostAt && up()) { send(host, '{"t":"replaced"}'); host = null; return; }
      if (up()) write('home', { me: ME, id: hostId, since: hostAt, at: Date.now() });
    }
    if (beat % 2) return;
    const flag = await read('orphans');
    if (!flag || Date.now() - flag > 30000) return;
    const boxes = await Promise.all([0, 1, 2, 3, 4, 5].map(i => read('in' + i)));
    boxes.forEach((b, i) => { if (b && b.at !== seen[i] && Date.now() - b.at < 30000) { seen[i] = b.at; for (const m of b.list) up() && host.send(m); } });
  } else {
    const h = await read('home');
    if (elsewhere(h) && !up()) for (const g of [...guests]) move(g, h);
    if (beat % 8 === 1) write('orphans', Date.now());
    if (dirty) { dirty = false; write('in' + slot, { at: Date.now() + Math.random(), list: [...pending.values()] }); }
    for (const k of beat % 5 ? ['s'] : ['s', 'p']) {
      const m = await read(k);
      if (m && m !== last[k] && !up()) { last[k] = saved[k] = m; all(m); }
    }
  }
}

const server = http.createServer((q, r) => { r.statusCode = 426; r.end('WebSocket only'); });
const wss = new WebSocketServer({ server, maxPayload: 256 * 1024 });
wss.on('connection', async (ws, req) => {
  const q = new URL(req.url, 'http://x').searchParams, boss = isHost(q.get('k'));
  if (!boss && !isGuest(q.get('j'))) { ws.close(4001, 'bad key'); return; }
  ws.on('error', () => {});
  ws.on('message', raw => {
    const m = raw.toString();
    let d; try { d = JSON.parse(m); } catch { return; }
    if (d.t === 'hb') return send(ws, JSON.stringify({ t: 'hb', c: d.c, now: Date.now() }));
    if (boss) {
      if (ws === host && (d.t === 's' || d.t === 'p')) { last[d.t] = m; all(m); }
      else if (ws === host && d.t === 'd') all(m);
    } else if (d.t === 'd' && ws.cid && d.id === ws.cid && m.length < 40000) {
      if (up()) host.send(m); else if (d.all) { pending.set('d', m); dirty = true; }
    } else if (d.t === 'c' && typeof d.id === 'string' && m.length < 40000) {
      ws.cid = d.id;
      if (up()) host.send(m); else { pending.set(d.id, m); dirty = true; }
    }
  });
  ws.on('close', () => { guests.delete(ws); if (ws === host) host = null; if (ws.cid && up() && ![...guests].some(g => g.cid === ws.cid)) host.send(JSON.stringify({ t: 'gone', id: ws.cid })); });
  if (!loop) loop = setInterval(() => tick().catch(() => {}), 1000);
  if (boss) {
    if (up()) send(host, '{"t":"replaced"}');
    host = ws; hostId = Math.random().toString(36).slice(2); hostAt = Date.now();
    write('home', { me: ME, id: hostId, since: hostAt, at: hostAt });
    send(ws, JSON.stringify({ t: 'hi', now: Date.now(), join: JOIN, remote: REMOTE }));
    for (const m of pending.values()) send(ws, m);
    pending.clear();
  } else {
    ws.tries = +q.get('n') || 0;
    if (!up()) { const h = await read('home'); if (elsewhere(h) && !up()) move(ws, h); }
    if (ws.readyState !== 1) return;
    guests.add(ws);
    send(ws, JSON.stringify({ t: 'hi', now: Date.now(), here: !!up(), at: ME }));
    for (const k of ['s', 'p']) { last[k] ??= await read(k) ?? undefined; if (last[k]) send(ws, last[k]); }
  }
});
export default server;
