// Makes the web pictures from the masters in art/.
//
//   npm run pictures            only what changed
//   npm run pictures -- all     everything again
//
// Each master becomes AVIF files in a few widths, one WebP for older browsers,
// and an entry in src/content/pictures.ts, so a wrong picture name is a type error.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import sharp from 'sharp';
import { pictures as before } from '../src/content/pictures.ts';

type Entry = { width: number; height: number; widths: readonly number[]; v: string };

const FROM = 'art';
const TO = 'public/pictures';
const LIST = 'src/content/pictures.ts';

/** Widths to make, by the first word of the name. The master's own width is the upper limit. */
const WIDTHS: Record<string, number[]> = {
  portrait: [480, 860, 1000],
  ribbon: [480, 860, 1300],
  object: [240, 480, 720, 1000, 1400],
  work: [240, 480, 800, 1200, 1600],
  wide: [960, 1400, 1760],
  lab: [240, 480, 800, 1300],
  thumb: [240, 480],
  screen: [372, 720, 1280],
  shot: [480, 800, 1200, 1600, 2400],
  act: [480, 800, 1200],
  layer: [480, 800, 1200, 1600],
};
const AVIF = { quality: 58, effort: 6 };
const WEBP = { quality: 80, alphaQuality: 85, effort: 5 };

/** Pictures for shared links, 1200 by 630. Each case study has a master of its own: art/share-<name>.webp. */
const SHARE = ['homes-ph', 'pickleplay', 'homes-ph-mobile', 'fitquest'];

const again = process.argv.includes('all');
const old: Record<string, Entry | undefined> = before;
const masters = readdirSync(FROM).filter((file) => /\.(webp|png|jpg)$/.test(file) && !file.startsWith('share-'));
const list: Record<string, Entry> = {};
const jobs: (() => Promise<unknown>)[] = [];
let kept = 0;

for (const file of masters.sort()) {
  const name = file.replace(/\.\w+$/, '');
  const kind = name.split('-')[0] ?? '';
  const wanted = WIDTHS[kind];
  if (!wanted) throw new Error(`${file}: start the name with one of ${Object.keys(WIDTHS).join(', ')}`);

  const bytes = readFileSync(`${FROM}/${file}`);
  const { width, height } = await sharp(bytes).metadata();
  // The master's own width is the largest. A size just below it would be the same picture twice.
  const largest = Math.min(width, Math.max(...wanted));
  const widths = [...wanted.filter((w) => w < largest * 0.9), largest];
  const v = createHash('sha256').update(bytes).update(JSON.stringify([widths, AVIF, WEBP])).digest('hex').slice(0, 6);
  list[name] = { width, height, widths, v };

  const files = [...widths.map((w) => `${name}-${w}.avif`), `${name}.webp`];
  if (!again && old[name]?.v === v && files.every((f) => existsSync(`${TO}/${f}`))) {
    kept++;
    continue;
  }
  for (const w of widths) jobs.push(() => sharp(bytes).resize({ width: w }).avif(AVIF).toFile(`${TO}/${name}-${w}.avif`));
  const middle = widths[Math.floor(widths.length / 2)] ?? width;
  jobs.push(() => sharp(bytes).resize({ width: middle }).webp(WEBP).toFile(`${TO}/${name}.webp`));
}

for (const slug of SHARE) jobs.push(() => share(`${FROM}/share-${slug}.webp`, slug));
if (existsSync(`${FROM}/share-home.png`)) jobs.push(() => share(`${FROM}/share-home.png`, 'home'));

// The logo. In a browser tab it is tiny, so there it has thicker lines and fewer crumbs.
const icon = readFileSync(`${FROM}/icon.svg`);
writeFileSync('public/favicon.svg', icon);
jobs.push(() => sharp(icon, { density: 600 }).resize(48).png().toFile('public/favicon-48.png'));
// On the home screen of a phone it stands on the color of the page. Without one, an iPhone would make it black.
const around = { top: 20, bottom: 20, left: 20, right: 20, background: '#f1f0fa' };
jobs.push(() => sharp(`${FROM}/cookie.svg`, { density: 600 }).resize(140).flatten(around).extend(around).png().toFile('public/apple-touch-icon.png'));

// Two at a time per four cores: each encoder already uses several threads.
const queue = [...jobs];
const workers = Math.max(2, Math.floor(availableParallelism() / 2));
await Promise.all(
  Array.from({ length: workers }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await job();
  }),
);

// Files that no master asks for any more.
const wantedFiles = new Set(Object.entries(list).flatMap(([n, p]) => [...p.widths.map((w) => `${n}-${w}.avif`), `${n}.webp`]));
for (const file of readdirSync(TO)) if (!wantedFiles.has(file)) rmSync(`${TO}/${file}`);

const rows = Object.entries(list).map(([n, p]) => `  '${n}': { width: ${p.width}, height: ${p.height}, widths: [${p.widths.join(', ')}], v: '${p.v}' },`);
writeFileSync(
  LIST,
  `// Made by \`npm run pictures\` from the masters in art/. Don't edit it by hand.
// v changes with the picture, so browsers can keep a file for good.
export const pictures = {
${rows.join('\n')}
} as const;

export type PictureName = keyof typeof pictures;
`,
);

const total = [...wantedFiles].reduce((sum, file) => sum + statSync(`${TO}/${file}`).size, 0);
console.log(`${masters.length} masters: ${masters.length - kept} made, ${kept} unchanged. ${wantedFiles.size} files, ${Math.round(total / 1024)} KB.`);

async function share(from: string, name: string) {
  await sharp(from).resize({ width: 1200, height: 630, fit: 'cover' }).flatten({ background: '#f1f0fa' }).jpeg({ quality: 82, mozjpeg: true }).toFile(`public/share/${name}.jpg`);
}
