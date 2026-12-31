import { put, list, del } from '@vercel/blob';
import { isHost, isGuest, isOwner, photoKey } from './_keys.js';

const no = (s, m) => Response.json({ error: m }, { status: s });
const parse = b => {
  const [, ts, who] = b.pathname.match(/^photos\/(\d+)~([\w-]*)~/) || [];
  return ts && { url: b.url, ts: +ts, by: Buffer.from(who, 'base64url').toString() };
};
export async function POST(req) {
  const q = new URL(req.url).searchParams;
  if (!isGuest(q.get('j')) && !isHost(q.get('k'))) return no(403, 'Scan the QR code on the TV again.');
  const b = Buffer.from(await req.arrayBuffer());
  if (b.length > 4e6) return no(413, 'That photo is too big.');
  if (b[0] !== 0xff || b[1] !== 0xd8) return no(415, 'That is not a photo.');
  const who = Buffer.from((q.get('by') || '').slice(0, 16)).toString('base64url');
  const r = await put(`photos/${Date.now()}~${who}~.jpg`, b, { access: 'public', addRandomSuffix: true, contentType: 'image/jpeg', cacheControlMaxAge: 604800 });
  return Response.json({ ...parse(r), key: photoKey(r.url) });
}
export async function GET(req) {
  if (!isHost(new URL(req.url).searchParams.get('k'))) return no(403, 'Host only');
  const r = await list({ prefix: 'photos/', limit: 1000 });
  return Response.json(r.blobs.map(parse).filter(Boolean));
}
export async function DELETE(req) {
  const q = new URL(req.url).searchParams;
  if (!isHost(q.get('k')) && !isOwner(q.get('url'), q.get('t'))) return no(403, 'Only the sender can remove that photo.');
  await del(q.get('url'));
  return Response.json({ ok: true });
}
