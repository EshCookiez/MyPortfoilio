// Serves the finished site the way Vercel does: clean addresses, 404.html for unknown ones,
// compressed text, and the headers from vercel.json.
//
//   npm run build
//   npm run preview             http://localhost:4173
//   npm run preview -- phone    also for a phone in the same Wi-Fi, at the address it prints
//   npm run preview -- 5000     another port
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer, type RequestListener } from 'node:http';
import { networkInterfaces } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';

const ROOT = 'dist/client';
const words = process.argv.slice(2);
const port = Number(words.find((word) => /^\d+$/.test(word)) ?? 4173);
const { headers: rules } = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
  headers: { source: string; headers: { key: string; value: string }[] }[];
};
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.pdf': 'application/pdf',
};
const TEXT = new Set(['.html', '.js', '.css', '.xml', '.txt', '.svg']);
const packed = new Map<string, Buffer>();

const answer: RequestListener = (request, response) => {
  const path = pathOf(request.url ?? '/');
  if (!path) {
    response.writeHead(400).end();
    return;
  }
  const clean = path.replace(/(\/index)?\.html$/, '').replace(/(.)\/$/, '$1') || '/';
  if (clean !== path) {
    response.writeHead(308, { location: encodeURI(clean) }).end();
    return;
  }

  const found = [path, `${path}/index.html`, `${path}.html`].map((name) => resolve(ROOT, `.${name}`)).find(isOurs);
  const file = found ?? join(ROOT, '404.html');
  const type = extname(file);
  let body: Buffer = readFileSync(file);

  response.statusCode = found ? 200 : 404;
  response.setHeader('content-type', TYPES[type] ?? 'application/octet-stream');
  for (const { source, headers } of rules) {
    if (new RegExp(`^${source}$`).test(path)) for (const { key, value } of headers) response.setHeader(key, value);
  }
  if (TEXT.has(type) && request.headers['accept-encoding']?.includes('br')) {
    const key = `${file} ${statSync(file).mtimeMs}`;
    body = packed.get(key) ?? brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 3 } });
    packed.set(key, body);
    response.setHeader('content-encoding', 'br');
  }
  response.setHeader('content-length', body.length);
  response.end(request.method === 'HEAD' ? undefined : body);
};

// Only this computer can open it, unless you ask for more. It is not for everyone on a shared network or a VPN.
createServer(answer).listen(port, '::1').on('error', () => {}); // Not every computer knows this kind of address. The next one is enough.
createServer(answer).listen(port, '127.0.0.1', () => console.log(`On this computer: http://localhost:${port}`));
if (words.includes('phone')) {
  for (const host of homeAddresses()) createServer(answer).listen(port, host, () => console.log(`On your phone, in the same Wi-Fi: http://${host}:${port}`));
}

/** Where this computer is in the network at home. The three ranges are the ones that routers give out. */
function homeAddresses() {
  const all = Object.values(networkInterfaces()).flatMap((one) => one ?? []);
  return all.filter(({ family, internal, address }) => family === 'IPv4' && !internal && /^(10|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(address)).map(({ address }) => address);
}

/** What stands before the question mark. Nothing if the address makes no sense: that must not stop the server. */
function pathOf(address: string) {
  try {
    return decodeURIComponent(new URL(address.replace(/^\/+/, '/'), 'http://localhost').pathname);
  } catch {
    return undefined;
  }
}

/** Only what is inside the finished site. With ..\\ in it, an address could lead to any file on this computer. */
function isOurs(file: string) {
  return file.startsWith(resolve(ROOT) + sep) && existsSync(file) && statSync(file).isFile();
}
