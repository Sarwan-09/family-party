import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';

const zone = process.env.TIME_ZONE || 'Asia/Baghdad';
const place = process.env.PLACE || (zone === 'Asia/Baghdad' ? 'Erbil' : zone.split('/').pop().replaceAll('_', ' '));
if (process.env.VERCEL && (process.env.HOST_KEY || '').length < 12) {
  console.error('Set HOST_KEY to a password of at least 12 characters, then deploy again.');
  process.exit(1);
}

const local = t => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(t).map(x => [x.type, +x.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
};
const year = new Date(local(Date.now())).getUTCFullYear() + 1;
const start = Date.UTC(year, 0, 1);
let midnight = start;
for (let i = 0; i < 3; i++) midnight -= local(midnight) - start;

const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], day = new Date(start).getUTCDay();
const fill = {
  YEAR: year, LAST: year - 1, ZONE: zone, PLACE: place.replace(/[\\'"<>`$]/g, ''), MIDNIGHT: midnight,
  DAYS: JSON.stringify([0, 6, 1, 2].map(n => names[(day + n) % 7])).slice(1, -1),
  HOURS: (Date.UTC(year + 1, 0, 1) - start) / 36e5, NEWROZ: (Date.UTC(year, 2, 21) - start) / 864e5,
};

mkdirSync('public', { recursive: true });
for (const f of readdirSync('web')) writeFileSync('public/' + f, readFileSync('web/' + f, 'utf8').replace(/__([A-Z]+)__/g, (_, k) => fill[k]));
const phone = readFileSync('public/index.html', 'utf8').replace('<script src="/common.js"></script>', () => '<script>\n' + readFileSync('public/common.js', 'utf8').trimEnd() + '\n</script>');
writeFileSync('public/index.html', phone);
copyFileSync('node_modules/qrcode-generator/dist/qrcode.js', 'public/qr.js');
console.log(`Ready for ${year} in ${place}: ${new Date(midnight).toISOString()}`);
