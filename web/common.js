const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const box = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const YEAR = '__YEAR__', LAST = '__LAST__', PLACE = '__PLACE__', MIDNIGHT = __MIDNIGHT__;
const HUES = ['#f4573c', '#9fdcf2', '#ffc7b8', '#2f9c95', '#c86bb0', '#ffe08a', '#8f7be8', '#7cc46a'];
const TILES = ['#e5432a', '#1f7fb8', '#c98a00', '#2b8a57'];
const SHAPES = ['M50 8L95 90H5Z', 'M50 4L96 50L50 96L4 50Z', 'M50 5A45 45 0 1 1 49.9 5Z', 'M10 10H90V90H10Z'];
const shape = i => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${SHAPES[i]}" fill="#fff"/></svg>`;
let skew = 0, bestTrip = 1e9;
const now = () => Date.now() + skew;
const erbil = t => new Date(t).toLocaleTimeString('en-GB', { timeZone: '__ZONE__', hour: '2-digit', minute: '2-digit' });
const pad = n => String(n).padStart(2, '0');
function left(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600);
  return (h ? h + ':' + pad(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + pad(s % 60);
}
function link(query, on) {
  let opened = 0, fails = 0, ws, tries = 0, wait = 400, heard = 0, out = null;
  const beat = () => ws?.readyState === 1 && ws.send(JSON.stringify({ t: 'hb', c: Date.now() }));
  function open() {
    ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/api/ws?' + query + '&n=' + tries);
    const me = ws;
    heard = Date.now();
    ws.onopen = () => { opened = 1; sessionStorage.removeItem('again'); wait = 400; beat(); setTimeout(beat, 700); if (out) ws.send(out); on.up?.(true); };
    ws.onmessage = e => {
      heard = Date.now();
      let d; try { d = JSON.parse(e.data); } catch { return; }
      if (d.t === 'hi' && d.here) tries = 0;
      if (d.t === 'hi' && bestTrip === 1e9) skew = d.now - Date.now();
      if (d.t === 'hb') { const trip = Date.now() - d.c; if (trip <= bestTrip + 20) { bestTrip = Math.min(trip, bestTrip); skew = d.now + trip / 2 - Date.now(); } return; }
      on[d.t]?.(d);
    };
    ws.onclose = e => {
      if (me !== ws) return;
      if (e.code === 4002) { tries++; setTimeout(open, 100 + Math.random() * 250); return; }
      on.up?.(false, e.code);
      if (e.code === 4001 || on.stopped) return;
      if (!opened && ++fails === 4) again();
      setTimeout(open, wait); wait = Math.min(wait * 1.7, 6000);
    };
  }
  setInterval(() => { beat(); if (Date.now() - heard > 32000 && ws.readyState < 2) ws.close(); }, 12000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) beat(); });
  open();
  return { send(o, keep) { const m = JSON.stringify(o); if (keep) out = m; if (ws.readyState === 1) ws.send(m); }, end() { on.stopped = true; ws.close(); } };
}
